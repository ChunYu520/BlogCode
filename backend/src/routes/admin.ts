import { Router, Request, Response } from 'express';
import { body, validationResult } from 'express-validator';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';
import prisma from '../lib/prisma.js';
import { authMiddleware } from '../middleware/auth.js';
import { generateToken, comparePassword, hashPassword } from '../lib/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const storage = multer.diskStorage({
  destination: path.join(__dirname, '../../uploads'),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${uuidv4()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('不支持的文件类型'));
    }
  },
});

const router = Router();

router.post(
  '/login',
  [
    body('username').trim().notEmpty().withMessage('用户名不能为空'),
    body('password').notEmpty().withMessage('密码不能为空'),
  ],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
      }

      const { username, password } = req.body;

      const user = await prisma.user.findUnique({
        where: { username },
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

      const token = generateToken({
        userId: user.id,
        username: user.username,
      });

      res.json({
        token,
        user: {
          id: user.id,
          username: user.username,
          avatar: user.avatar,
        },
      });
    } catch (error) {
      console.error('登录失败:', error);
      res.status(500).json({ error: '登录失败' });
    }
  }
);

router.post('/upload', authMiddleware, upload.single('file'), (req: Request, res: Response) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: '没有上传文件' });
      return;
    }

    const url = `/uploads/${req.file.filename}`;
    res.json({ url, filename: req.file.filename });
  } catch (error) {
    console.error('上传失败:', error);
    res.status(500).json({ error: '上传失败' });
  }
});

router.get('/stats', authMiddleware, async (_req: Request, res: Response) => {
  try {
    const [postCount, publishedCount, commentCount, pendingComments, viewTotal] = await Promise.all([
      prisma.post.count(),
      prisma.post.count({ where: { published: true } }),
      prisma.comment.count({ where: { status: 1 } }),
      prisma.comment.count({ where: { status: 0 } }),
      prisma.post.aggregate({
        _sum: { views: true },
      }),
    ]);

    res.json({
      postCount,
      publishedCount,
      commentCount,
      pendingComments,
      viewTotal: viewTotal._sum.views || 0,
    });
  } catch (error) {
    console.error('获取统计失败:', error);
    res.status(500).json({ error: '获取统计失败' });
  }
});

router.get('/posts', authMiddleware, async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const search = req.query.search as string;
    const status = req.query.status as string;

    const where: any = {};

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (status === 'published') {
      where.published = true;
    } else if (status === 'draft') {
      where.published = false;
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

router.post(
  '/posts',
  authMiddleware,
  [
    body('title').trim().notEmpty().withMessage('标题不能为空'),
    body('content').notEmpty().withMessage('内容不能为空'),
  ],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
      }

      const { title, content, summary, cover, published, categoryId, tags } = req.body;

      const post = await prisma.post.create({
        data: {
          title,
          content,
          summary,
          cover,
          published: published || false,
          categoryId: categoryId || null,
          tags: tags
            ? {
                create: tags.map((tagId: string) => ({
                  tag: { connect: { id: tagId } },
                })),
              }
            : undefined,
        },
        include: {
          category: true,
          tags: { include: { tag: true } },
        },
      });

      res.status(201).json(post);
    } catch (error) {
      console.error('创建文章失败:', error);
      res.status(500).json({ error: '创建文章失败' });
    }
  }
);

router.put(
  '/posts/:id',
  authMiddleware,
  [
    body('title').trim().notEmpty().withMessage('标题不能为空'),
    body('content').notEmpty().withMessage('内容不能为空'),
  ],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
      }

      const { id } = req.params;
      const { title, content, summary, cover, published, categoryId, tags } = req.body;

      const existingPost = await prisma.post.findUnique({
        where: { id },
        include: { tags: true },
      });

      if (!existingPost) {
        res.status(404).json({ error: '文章不存在' });
        return;
      }

      await prisma.postTag.deleteMany({
        where: { postId: id },
      });

      const post = await prisma.post.update({
        where: { id },
        data: {
          title,
          content,
          summary,
          cover,
          published,
          categoryId: categoryId || null,
          tags: tags
            ? {
                create: tags.map((tagId: string) => ({
                  tag: { connect: { id: tagId } },
                })),
              }
            : undefined,
        },
        include: {
          category: true,
          tags: { include: { tag: true } },
        },
      });

      res.json(post);
    } catch (error) {
      console.error('更新文章失败:', error);
      res.status(500).json({ error: '更新文章失败' });
    }
  }
);

router.delete('/posts/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    await prisma.post.delete({
      where: { id },
    });

    res.json({ message: '删除成功' });
  } catch (error) {
    console.error('删除文章失败:', error);
    res.status(500).json({ error: '删除文章失败' });
  }
});

router.get('/categories', authMiddleware, async (_req: Request, res: Response) => {
  try {
    const categories = await prisma.category.findMany({
      include: {
        _count: {
          select: { posts: true },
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

router.post(
  '/categories',
  authMiddleware,
  [
    body('name').trim().notEmpty().withMessage('名称不能为空'),
    body('slug').trim().notEmpty().withMessage('别名不能为空'),
  ],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
      }

      const { name, slug, description } = req.body;

      const category = await prisma.category.create({
        data: { name, slug, description },
      });

      res.status(201).json(category);
    } catch (error) {
      console.error('创建分类失败:', error);
      res.status(500).json({ error: '创建分类失败' });
    }
  }
);

router.put(
  '/categories/:id',
  authMiddleware,
  [
    body('name').trim().notEmpty().withMessage('名称不能为空'),
    body('slug').trim().notEmpty().withMessage('别名不能为空'),
  ],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
      }

      const { id } = req.params;
      const { name, slug, description } = req.body;

      const category = await prisma.category.update({
        where: { id },
        data: { name, slug, description },
      });

      res.json(category);
    } catch (error) {
      console.error('更新分类失败:', error);
      res.status(500).json({ error: '更新分类失败' });
    }
  }
);

router.delete('/categories/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    await prisma.category.delete({
      where: { id },
    });

    res.json({ message: '删除成功' });
  } catch (error) {
    console.error('删除分类失败:', error);
    res.status(500).json({ error: '删除分类失败' });
  }
});

router.get('/tags', authMiddleware, async (_req: Request, res: Response) => {
  try {
    const tags = await prisma.tag.findMany({
      include: {
        _count: {
          select: { posts: true },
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

router.post(
  '/tags',
  authMiddleware,
  [
    body('name').trim().notEmpty().withMessage('名称不能为空'),
    body('slug').trim().notEmpty().withMessage('别名不能为空'),
  ],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
      }

      const { name, slug } = req.body;

      const tag = await prisma.tag.create({
        data: { name, slug },
      });

      res.status(201).json(tag);
    } catch (error) {
      console.error('创建标签失败:', error);
      res.status(500).json({ error: '创建标签失败' });
    }
  }
);

router.put(
  '/tags/:id',
  authMiddleware,
  [
    body('name').trim().notEmpty().withMessage('名称不能为空'),
    body('slug').trim().notEmpty().withMessage('别名不能为空'),
  ],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
      }

      const { id } = req.params;
      const { name, slug } = req.body;

      const tag = await prisma.tag.update({
        where: { id },
        data: { name, slug },
      });

      res.json(tag);
    } catch (error) {
      console.error('更新标签失败:', error);
      res.status(500).json({ error: '更新标签失败' });
    }
  }
);

router.delete('/tags/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    await prisma.tag.delete({
      where: { id },
    });

    res.json({ message: '删除成功' });
  } catch (error) {
    console.error('删除标签失败:', error);
    res.status(500).json({ error: '删除标签失败' });
  }
});

router.get('/comments', authMiddleware, async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const status = req.query.status as string;

    const where: any = {};
    if (status !== undefined) {
      where.status = parseInt(status);
    }

    const [comments, total] = await Promise.all([
      prisma.comment.findMany({
        where,
        include: {
          post: {
            select: { id: true, title: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.comment.count({ where }),
    ]);

    res.json({
      comments,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('获取评论列表失败:', error);
    res.status(500).json({ error: '获取评论列表失败' });
  }
});

router.put('/comments/:id/approve', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const comment = await prisma.comment.update({
      where: { id },
      data: { status: 1 },
    });

    res.json(comment);
  } catch (error) {
    console.error('审核评论失败:', error);
    res.status(500).json({ error: '审核评论失败' });
  }
});

router.delete('/comments/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    await prisma.comment.delete({
      where: { id },
    });

    res.json({ message: '删除成功' });
  } catch (error) {
    console.error('删除评论失败:', error);
    res.status(500).json({ error: '删除评论失败' });
  }
});

router.post(
  '/comments/batch-approve',
  authMiddleware,
  [body('ids').isArray({ min: 1 }).withMessage('请选择要审核的评论')],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
      }

      const { ids } = req.body;

      await prisma.comment.updateMany({
        where: { id: { in: ids } },
        data: { status: 1 },
      });

      res.json({ message: '批量审核成功' });
    } catch (error) {
      console.error('批量审核失败:', error);
      res.status(500).json({ error: '批量审核失败' });
    }
  }
);

router.post(
  '/comments/batch-delete',
  authMiddleware,
  [body('ids').isArray({ min: 1 }).withMessage('请选择要删除的评论')],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
      }

      const { ids } = req.body;

      await prisma.comment.deleteMany({
        where: { id: { in: ids } },
      });

      res.json({ message: '批量删除成功' });
    } catch (error) {
      console.error('批量删除失败:', error);
      res.status(500).json({ error: '批量删除失败' });
    }
  }
);

router.get('/settings', authMiddleware, async (_req: Request, res: Response) => {
  try {
    const settings = await prisma.setting.findMany();
    const result: Record<string, string> = {};
    settings.forEach(s => {
      result[s.key] = s.value;
    });
    res.json(result);
  } catch (error) {
    console.error('获取设置失败:', error);
    res.status(500).json({ error: '获取设置失败' });
  }
});

router.put('/settings', authMiddleware, async (req: Request, res: Response) => {
  try {
    const settings = req.body;

    for (const [key, value] of Object.entries(settings)) {
      await prisma.setting.upsert({
        where: { key },
        update: { value: String(value) },
        create: { key, value: String(value) },
      });
    }

    res.json({ message: '保存成功' });
  } catch (error) {
    console.error('保存设置失败:', error);
    res.status(500).json({ error: '保存设置失败' });
  }
});

router.put(
  '/password',
  authMiddleware,
  [
    body('oldPassword').notEmpty().withMessage('旧密码不能为空'),
    body('newPassword').isLength({ min: 6 }).withMessage('新密码至少6位'),
  ],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
      }

      const { oldPassword, newPassword } = req.body;
      const userId = req.user!.userId;

      const user = await prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        res.status(404).json({ error: '用户不存在' });
        return;
      }

      const isValid = await comparePassword(oldPassword, user.password);
      if (!isValid) {
        res.status(400).json({ error: '旧密码错误' });
        return;
      }

      const hashedPassword = await hashPassword(newPassword);
      await prisma.user.update({
        where: { id: userId },
        data: { password: hashedPassword },
      });

      res.json({ message: '密码修改成功' });
    } catch (error) {
      console.error('修改密码失败:', error);
      res.status(500).json({ error: '修改密码失败' });
    }
  }
);

export default router;
