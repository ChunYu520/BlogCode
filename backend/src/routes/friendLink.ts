import { Router, Request, Response } from 'express';
import { body, validationResult } from 'express-validator';
import prisma from '../lib/prisma.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.get('/', async (_req: Request, res: Response) => {
  try {
    const links = await prisma.friendLink.findMany({
      where: { status: 1 },
      orderBy: { order: 'asc' },
    });
    res.json(links);
  } catch (error) {
    console.error('获取友站链接失败:', error);
    res.status(500).json({ error: '获取友站链接失败' });
  }
});

router.get('/admin', authMiddleware, async (_req: Request, res: Response) => {
  try {
    const links = await prisma.friendLink.findMany({
      orderBy: { order: 'asc' },
    });
    res.json(links);
  } catch (error) {
    console.error('获取友站链接失败:', error);
    res.status(500).json({ error: '获取友站链接失败' });
  }
});

router.post(
  '/',
  authMiddleware,
  [
    body('name').trim().notEmpty().withMessage('名称不能为空'),
    body('url').isURL().withMessage('请输入有效的网址'),
  ],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
      }

      const { name, url, avatar, description, status, order } = req.body;

      const link = await prisma.friendLink.create({
        data: { name, url, avatar, description, status: status ?? 1, order: order ?? 0 },
      });

      res.status(201).json(link);
    } catch (error) {
      console.error('创建友站链接失败:', error);
      res.status(500).json({ error: '创建友站链接失败' });
    }
  }
);

router.put(
  '/:id',
  authMiddleware,
  [
    body('name').trim().notEmpty().withMessage('名称不能为空'),
    body('url').isURL().withMessage('请输入有效的网址'),
  ],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
      }

      const { id } = req.params;
      const { name, url, avatar, description, status, order } = req.body;

      const link = await prisma.friendLink.update({
        where: { id },
        data: { name, url, avatar, description, status, order },
      });

      res.json(link);
    } catch (error) {
      console.error('更新友站链接失败:', error);
      res.status(500).json({ error: '更新友站链接失败' });
    }
  }
);

router.delete('/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.friendLink.delete({ where: { id } });
    res.json({ message: '删除成功' });
  } catch (error) {
    console.error('删除友站链接失败:', error);
    res.status(500).json({ error: '删除友站链接失败' });
  }
});

export default router;
