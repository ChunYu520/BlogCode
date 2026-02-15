import { Router, Request, Response } from 'express';
import prisma from '../lib/prisma.js';

const router = Router();

router.get('/', async (_req: Request, res: Response) => {
  try {
    const categories = await prisma.category.findMany({
      include: {
        _count: {
          select: { posts: { where: { published: true } } },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    res.json(categories.map(cat => ({
      ...cat,
      postCount: cat._count.posts,
    })));
  } catch (error) {
    console.error('获取分类列表失败:', error);
    res.status(500).json({ error: '获取分类列表失败' });
  }
});

router.get('/:slug', async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;

    const category = await prisma.category.findUnique({
      where: { slug },
      include: {
        _count: {
          select: { posts: { where: { published: true } } },
        },
      },
    });

    if (!category) {
      res.status(404).json({ error: '分类不存在' });
      return;
    }

    res.json({
      ...category,
      postCount: category._count.posts,
    });
  } catch (error) {
    console.error('获取分类详情失败:', error);
    res.status(500).json({ error: '获取分类详情失败' });
  }
});

export default router;
