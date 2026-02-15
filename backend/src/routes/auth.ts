import { Router, Request, Response } from 'express';
import { body, validationResult } from 'express-validator';
import prisma from '../lib/prisma.js';
import { hashPassword, comparePassword, generateToken } from '../lib/auth.js';
import { sendVerifyCode } from '../lib/email.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

function generateCode(): string {
  return Math.random().toString().slice(2, 8);
}

router.post(
  '/send-code',
  [body('email').isEmail().withMessage('请输入有效的邮箱地址')],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
      }

      const { email } = req.body;

      const existing = await prisma.user.findUnique({
        where: { email },
      });

      if (existing) {
        res.status(400).json({ error: '该邮箱已被注册' });
        return;
      }

      const code = generateCode();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

      await prisma.verifyCode.create({
        data: { email, code, type: 'register', expiresAt },
      });

      const sent = await sendVerifyCode(email, code);
      if (!sent) {
        res.status(500).json({ error: '发送验证码失败，请检查邮件配置' });
        return;
      }

      res.json({ message: '验证码已发送' });
    } catch (error) {
      console.error('发送验证码失败:', error);
      res.status(500).json({ error: '发送验证码失败' });
    }
  }
);

router.post(
  '/register',
  [
    body('username').trim().isLength({ min: 3, max: 20 }).withMessage('用户名长度为3-20个字符'),
    body('email').isEmail().withMessage('请输入有效的邮箱地址'),
    body('password').isLength({ min: 6 }).withMessage('密码至少6个字符'),
    body('code').trim().isLength({ min: 6, max: 6 }).withMessage('请输入6位验证码'),
  ],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
      }

      const { username, email, password, code } = req.body;

      const verifyRecord = await prisma.verifyCode.findFirst({
        where: {
          email,
          type: 'register',
          code,
          used: false,
          expiresAt: { gt: new Date() },
        },
      });

      if (!verifyRecord) {
        res.status(400).json({ error: '验证码无效或已过期' });
        return;
      }

      const existingUser = await prisma.user.findFirst({
        where: {
          OR: [{ username }, { email }],
        },
      });

      if (existingUser) {
        res.status(400).json({ error: '用户名或邮箱已被使用' });
        return;
      }

      const hashedPassword = await hashPassword(password);

      const user = await prisma.user.create({
        data: {
          username,
          email,
          password: hashedPassword,
          isVerified: true,
          role: 'user',
        },
      });

      await prisma.verifyCode.update({
        where: { id: verifyRecord.id },
        data: { used: true },
      });

      const token = generateToken({ userId: user.id, username: user.username });

      res.status(201).json({
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          avatar: user.avatar,
        },
      });
    } catch (error) {
      console.error('注册失败:', error);
      res.status(500).json({ error: '注册失败' });
    }
  }
);

router.post(
  '/login',
  [
    body('username').trim().notEmpty().withMessage('请输入用户名'),
    body('password').notEmpty().withMessage('请输入密码'),
  ],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
      }

      const { username, password } = req.body;

      const user = await prisma.user.findFirst({
        where: {
          OR: [{ username }, { email: username }],
        },
      });

      if (!user) {
        res.status(401).json({ error: '用户名或密码错误' });
        return;
      }

      const isValid = await comparePassword(password, user.password);
      if (!isValid) {
        res.status(401).json({ error: '用户名或密码错误' });
        return;
      }

      const token = generateToken({ userId: user.id, username: user.username });

      res.json({
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          avatar: user.avatar,
          role: user.role,
        },
      });
    } catch (error) {
      console.error('登录失败:', error);
      res.status(500).json({ error: '登录失败' });
    }
  }
);

router.get('/me', authMiddleware, async (req: Request, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.userId },
      select: {
        id: true,
        username: true,
        email: true,
        avatar: true,
        role: true,
        createdAt: true,
      },
    });

    if (!user) {
      res.status(404).json({ error: '用户不存在' });
      return;
    }

    res.json(user);
  } catch (error) {
    console.error('获取用户信息失败:', error);
    res.status(500).json({ error: '获取用户信息失败' });
  }
});

export default router;
