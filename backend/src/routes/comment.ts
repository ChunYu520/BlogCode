import { Router, Request, Response } from 'express';
import { body, validationResult } from 'express-validator';
import prisma from '../lib/prisma.js';
import { getClientIp } from '../lib/auth.js';

const router = Router();

router.post(
  '/',
  [
    body('nickname').trim().notEmpty().withMessage('昵称不能为空'),
    body('email').isEmail().withMessage('邮箱格式不正确'),
    body('content').trim().notEmpty().withMessage('评论内容不能为空'),
    body('postId').notEmpty().withMessage('文章ID不能为空'),
  ],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
      }

      const { nickname, email, content, postId } = req.body;
      const ip = getClientIp(req);

      const post = await prisma.post.findUnique({
        where: { id: postId },
      });

      if (!post) {
        res.status(404).json({ error: '文章不存在' });
        return;
      }

      const comment = await prisma.comment.create({
        data: {
          nickname,
          email,
          content,
          postId,
          ip,
          status: 0,
        },
      });

      res.status(201).json({
        ...comment,
        message: '评论已提交，等待审核',
      });
    } catch (error) {
      console.error('提交评论失败:', error);
      res.status(500).json({ error: '提交评论失败' });
    }
  }
);

export default router;
