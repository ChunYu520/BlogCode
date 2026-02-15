import { Router, Request, Response } from 'express';
import prisma from '../lib/prisma.js';

const router = Router();

router.get('/', async (_req: Request, res: Response) => {
  try {
    const tags = await prisma.tag.findMany({
      include: {
        _count: {
          select: { posts: { where: { post: { published: true } } } },
        },
      },
      orderBy: { name: 'asc' },
    });

    res.json(tags.map(tag => ({
      ...tag,
      postCount: tag._count.posts,
    })));
  } catch (error) {
    console.error('获取标签列表失败:', error);
    res.status(500).json({ error: '获取标签列表失败' });
  }
});

export default router;
