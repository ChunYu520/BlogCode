# 清风博客 - 个人博客系统

一个现代化的个人博客系统，采用华为鸿蒙「气态玻璃效果」设计风格，具有通透质感、灵动粒子和气态动效。

## 技术栈

### 后端
- Node.js + Express
- Prisma ORM
- MySQL 8.0
- JWT 认证

### 前端
- Vue 3 + Vite
- Pinia 状态管理
- Vue Router
- TypeScript
- Iconify 图标库

### 部署
- Docker + docker-compose
- Nginx 反向代理

## 功能特性

### 前台功能
- 首页文章列表（不对称布局、无限滚动）
- 文章详情页（Markdown 渲染、代码高亮）
- 分类/标签筛选
- 时间轴归档
- 关于页面
- 搜索功能
- 评论系统（需审核）
- 点赞功能（IP 限制）

### 后台功能
- 管理员登录
- 仪表盘统计
- 文章管理（Markdown 编辑器）
- 分类管理
- 标签管理
- 评论审核
- 系统设置
- 个人资料设置（头像、昵称、简介）
- 网站设置（标题、favicon、描述）
- 友站链接管理
- 用户注册系统（邮箱验证）

### 主题系统
- 深色/浅色模式切换（圆形扩散动画）
- 4 种主题颜色：翠绿、天蓝、暖橙、粉红

## 快速部署

### 方式一：从 GitHub 拉取部署

```bash
# 克隆仓库
git clone https://github.com/你的用户名/你的仓库名.git
cd 你的仓库名

# 复制环境变量配置
cp .env.example .env

# 编辑 .env 文件，修改以下配置
# JWT_SECRET=你的密钥
# ADMIN_USERNAME=管理员用户名
# ADMIN_PASSWORD=管理员密码

# 一键启动
docker-compose up -d
```

部署完成后访问 http://localhost 即可。

### 方式二：本地开发

#### 环境要求
- Node.js 18+
- MySQL 8.0
- npm 或 pnpm

#### 安装依赖

```bash
# 安装后端依赖
cd backend
npm install

# 安装前端依赖
cd ../frontend
npm install
```

#### 配置环境变量

```bash
# 复制后端环境变量模板
cd backend
cp .env.example .env

# 编辑 .env 文件，配置数据库连接等信息
# DATABASE_URL="mysql://用户名:密码@localhost:3306/blog"
```

#### 初始化数据库

```bash
cd backend

# 生成 Prisma Client
npm run db:generate

# 运行数据库迁移
npm run db:migrate

# 填充示例数据
npm run db:seed
```

#### 启动开发服务器

```bash
# 启动后端服务（在 backend 目录）
npm run dev

# 启动前端服务（在 frontend 目录，新终端）
npm run dev
```

访问：
- 前台：http://localhost:5173
- 后台：http://localhost:5173/admin
- 默认账号：admin / admin123

## Docker 部署详解

### 环境变量配置

创建 `.env` 文件配置生产环境变量：

```env
# 必填
JWT_SECRET=your-super-secret-jwt-key

# 管理员账号
ADMIN_USERNAME=admin
ADMIN_PASSWORD=your-secure-password

# 邮箱配置（可选，用于用户注册验证）
SMTP_HOST=smtp.office365.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@example.com
SMTP_PASS=your-email-password
SITE_URL=https://your-domain.com
```

### Docker 常用命令

```bash
# 启动服务
docker-compose up -d

# 查看日志
docker-compose logs -f

# 停止服务
docker-compose down

# 重新构建
docker-compose up -d --build

# 查看容器状态
docker-compose ps
```

## 项目结构

```
web/
├── backend/                # 后端代码
│   ├── prisma/            # 数据库模型
│   │   └── schema.prisma
│   ├── src/
│   │   ├── index.ts       # 入口文件
│   │   ├── lib/           # 工具库
│   │   ├── middleware/    # 中间件
│   │   ├── routes/        # 路由
│   │   └── seed.ts        # 示例数据
│   ├── uploads/           # 上传文件
│   └── package.json
│
├── frontend/              # 前端代码
│   ├── public/           # 静态资源
│   ├── src/
│   │   ├── components/   # 公共组件
│   │   ├── router/       # 路由配置
│   │   ├── stores/       # Pinia 状态
│   │   ├── styles/       # 全局样式
│   │   └── views/        # 页面组件
│   │       ├── admin/    # 后台页面
│   │       └── ...       # 前台页面
│   ├── index.html
│   └── package.json
│
├── docker-compose.yml     # Docker 编排
└── README.md
```

## API 接口

### 前台接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/posts | 获取文章列表 |
| GET | /api/posts/:id | 获取文章详情 |
| GET | /api/posts/archives | 获取归档数据 |
| POST | /api/posts/:id/like | 点赞文章 |
| GET | /api/categories | 获取分类列表 |
| GET | /api/tags | 获取标签列表 |
| POST | /api/comments | 提交评论 |
| GET | /api/settings | 获取站点设置 |
| GET | /api/friend-links | 获取友站链接 |
| POST | /api/auth/register | 用户注册 |
| POST | /api/auth/verify-code | 发送验证码 |

### 后台接口（需 JWT 认证）

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/admin/login | 管理员登录 |
| GET | /api/admin/stats | 获取统计数据 |
| GET/POST/PUT/DELETE | /api/admin/posts | 文章管理 |
| GET/POST/PUT/DELETE | /api/admin/categories | 分类管理 |
| GET/POST/PUT/DELETE | /api/admin/tags | 标签管理 |
| GET/PUT | /api/admin/comments | 评论管理 |
| GET/PUT | /api/admin/settings | 系统设置 |
| PUT | /api/admin/password | 修改密码 |
| POST | /api/admin/upload | 上传文件 |

## 设计规范

### 视觉风格
- 气态玻璃效果：半透明背景 + 模糊滤镜
- 灵动粒子：Canvas 实现的背景粒子动画
- 气态动效：自定义贝塞尔曲线的流畅过渡

### 配色方案
- 主色：#10b981（翠绿）
- 强调色：#06b6d4（青色）
- 背景：带噪点纹理的浅灰
- 文字：深灰色系

### 组件规范
- 所有组件手写 CSS，不使用组件库
- 图标使用 Iconify 图标库
- 图片使用 Picsum Photos 和 Pexels

## 许可证

MIT License
