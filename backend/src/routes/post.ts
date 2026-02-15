import { Router, Request, Response } from 'express';
import prisma from '../lib/prisma.js';
import { getClientIp } from '../lib/auth.js';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const category = req.query.category as string;
    const tag = req.query.tag as string;
    const search = req.query.search as string;

    const where: any = { published: true };

    if (category) {
      const cat = await prisma.category.findUnique({ where: { slug: category } });
      if (cat) where.categoryId = cat.id;
    }

    if (tag) {
      const tagRecord = await prisma.tag.findUnique({ where: { slug: tag } });
      if (tagRecord) {
        where.tags = { some: { tagId: tagRecord.id } };
      }
    }

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { content: { contains: search } },
        { summary: { contains: search } },
      ];
    }

    const [posts, total] = await Promise.all([
      prisma.post.findMany({
        where,
        include: {
          category: true,
          tags: { include: { tag: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.post.count({ where }),
    ]);

    res.json({
      posts: posts.map(post => ({
        ...post,
        content: undefined,
        tags: post.tags.map(t => t.tag),
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('获取文章列表失败:', error);
    res.status(500).json({ error: '获取文章列表失败' });
  }
});

router.get('/archives', async (_req: Request, res: Response) => {
  try {
    const posts = await prisma.post.findMany({
      where: { published: true },
      select: {
        id: true,
        title: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    const archives: Record<string, Record<string, typeof posts>> = {};

    posts.forEach(post => {
      const year = post.createdAt.getFullYear().toString();
      const month = (post.createdAt.getMonth() + 1).toString().padStart(2, '0');
      
      if (!archives[year]) archives[year] = {};
      if (!archives[year][month]) archives[year][month] = [];
      archives[year][month].push(post);
    });

    res.json(archives);
  } catch (error) {
    console.error('获取归档失败:', error);
    res.status(500).json({ error: '获取归档失败' });
  }
});

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const post = await prisma.post.findUnique({
      where: { id },
      include: {
        category: true,
        tags: { include: { tag: true } },
        comments: {
          where: { status: 1 },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!post) {
      res.status(404).json({ error: '文章不存在' });
      return;
    }

    await prisma.post.update({
      where: { id },
      data: { views: { increment: 1 } },
    });

    res.json({
      ...post,
      views: post.views + 1,
      tags: post.tags.map(t => t.tag),
    });
  } catch (error) {
    console.error('获取文章详情失败:', error);
    res.status(500).json({ error: '获取文章详情失败' });
  }
});

router.post('/:id/like', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const ip = getClientIp(req);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const existingLike = await prisma.postLike.findFirst({
      where: {
        postId: id,
        ip,
        createdAt: { gte: today },
      },
    });

    if (existingLike) {
      res.status(400).json({ error: '今天已经点赞过了' });
      return;
    }

    await prisma.$transaction([
      prisma.postLike.create({
        data: { postId: id, ip },
      }),
      prisma.post.update({
        where: { id },
        data: { likes: { increment: 1 } },
      }),
    ]);

    const post = await prisma.post.findUnique({
      where: { id },
      select: { likes: true },
    });

    res.json({ likes: post?.likes || 0 });
  } catch (error) {
    console.error('点赞失败:', error);
    res.status(500).json({ error: '点赞失败' });
  }
});

export default router;
