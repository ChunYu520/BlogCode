import 'dotenv/config';
import prisma from './lib/prisma.js';
import { hashPassword } from './lib/auth.js';

async function main() {
  console.log('开始填充数据...');

  await prisma.postLike.deleteMany();
  await prisma.verifyCode.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.postTag.deleteMany();
  await prisma.post.deleteMany();
  await prisma.friendLink.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();
  await prisma.setting.deleteMany();

  const hashedPassword = await hashPassword(process.env.ADMIN_PASSWORD || 'admin123');
  const user = await prisma.user.create({
    data: {
      username: process.env.ADMIN_USERNAME || 'admin',
      password: hashedPassword,
      avatar: 'https://picsum.photos/seed/admin/200/200',
      role: 'admin',
      isVerified: true,
    },
  });
  console.log('创建管理员用户:', user.username);

  const categories = await Promise.all([
    prisma.category.create({
      data: {
        name: '技术笔记',
        slug: 'tech',
        description: '记录开发过程中遇到的技术问题和解决方案',
      },
    }),
    prisma.category.create({
      data: {
        name: '生活随笔',
        slug: 'life',
        description: '记录生活中的点滴感悟',
      },
    }),
    prisma.category.create({
      data: {
        name: '项目实战',
        slug: 'project',
        description: '分享实际项目的开发经验',
      },
    }),
  ]);
  console.log('创建分类:', categories.length, '个');

  const tags = await Promise.all([
    prisma.tag.create({ data: { name: 'Vue', slug: 'vue' } }),
    prisma.tag.create({ data: { name: 'React', slug: 'react' } }),
    prisma.tag.create({ data: { name: 'Node.js', slug: 'nodejs' } }),
    prisma.tag.create({ data: { name: 'TypeScript', slug: 'typescript' } }),
    prisma.tag.create({ data: { name: 'CSS', slug: 'css' } }),
    prisma.tag.create({ data: { name: '数据库', slug: 'database' } }),
    prisma.tag.create({ data: { name: 'Docker', slug: 'docker' } }),
    prisma.tag.create({ data: { name: '随笔', slug: 'essay' } }),
  ]);
  console.log('创建标签:', tags.length, '个');

  const friendLinks = await Promise.all([
    prisma.friendLink.create({
      data: {
        name: '阮一峰的网络日志',
        url: 'https://www.ruanyifeng.com/blog/',
        avatar: 'https://www.ruanyifeng.com/images/ruanyifeng.jpg',
        description: '知名技术博客',
        status: 1,
        order: 1,
      },
    }),
    prisma.friendLink.create({
      data: {
        name: '张鑫旭博客',
        url: 'https://www.zhangxinxu.com/',
        description: '前端开发博客',
        status: 1,
        order: 2,
      },
    }),
    prisma.friendLink.create({
      data: {
        name: '廖雪峰的官方网站',
        url: 'https://www.liaoxuefeng.com/',
        description: 'Python、Git 等教程',
        status: 1,
        order: 3,
      },
    }),
  ]);
  console.log('创建友站链接:', friendLinks.length, '个');

  const posts = [
    {
      title: 'Vue 3 组合式 API 入门指南',
      content: `## 什么是组合式 API

Vue 3 引入了组合式 API，这是一种全新的组织组件逻辑的方式。相比选项式 API，组合式 API 让代码更加灵活、可复用。

### 基本用法

\`\`\`vue
<script setup>
import { ref, computed } from 'vue'

const count = ref(0)
const doubleCount = computed(() => count.value * 2)

function increment() {
  count.value++
}
</script>

<template>
  <div>
    <p>计数: {{ count }}</p>
    <p>双倍: {{ doubleCount }}</p>
    <button @click="increment">增加</button>
  </div>
</template>
\`\`\`

### 为什么选择组合式 API

1. **更好的逻辑复用** - 可以轻松提取和复用组件逻辑
2. **更灵活的代码组织** - 相关的代码可以放在一起
3. **更好的类型推导** - TypeScript 支持更加完善

组合式 API 是 Vue 3 最重要的特性之一，掌握它能让你的开发效率大大提升。`,
      summary: 'Vue 3 组合式 API 是一种全新的组件逻辑组织方式，本文介绍其基本用法和优势。',
      cover: 'https://picsum.photos/seed/vue3/800/400',
      published: true,
      categoryId: categories[0].id,
      tags: [tags[0].id, tags[3].id],
    },
    {
      title: 'TypeScript 类型体操实战技巧',
      content: `## 类型体操是什么

TypeScript 的类型系统非常强大，我们可以通过类型运算实现复杂的类型推导。

### 常用技巧

#### 1. 条件类型

\`\`\`typescript
type IsString<T> = T extends string ? true : false

type A = IsString<string> // true
type B = IsString<number> // false
\`\`\`

#### 2. 映射类型

\`\`\`typescript
type Readonly<T> = {
  readonly [P in keyof T]: T[P]
}

interface User {
  name: string
  age: number
}

type ReadonlyUser = Readonly<User>
// { readonly name: string; readonly age: number }
\`\`\`

掌握这些技巧，你就能写出更加健壮的类型定义。`,
      summary: '分享 TypeScript 类型体操的实战技巧，包括条件类型、映射类型和模板字面量类型。',
      cover: 'https://picsum.photos/seed/typescript/800/400',
      published: true,
      categoryId: categories[0].id,
      tags: [tags[3].id],
    },
    {
      title: 'Node.js 性能优化实践',
      content: `## 为什么需要性能优化

Node.js 虽然性能不错，但在高并发场景下仍需要优化。

### 常见优化手段

#### 1. 使用集群模式

\`\`\`javascript
const cluster = require('cluster')
const os = require('os')

if (cluster.isMaster) {
  const cpuCount = os.cpus().length
  for (let i = 0; i < cpuCount; i++) {
    cluster.fork()
  }
} else {
  // 启动服务器
  require('./server')
}
\`\`\`

性能优化是一个持续的过程，需要不断监控和调整。`,
      summary: '介绍 Node.js 性能优化的常见手段，包括集群模式、缓存和异步处理。',
      cover: 'https://picsum.photos/seed/nodejs/800/400',
      published: true,
      categoryId: categories[0].id,
      tags: [tags[2].id, tags[5].id],
    },
    {
      title: 'Docker 容器化部署指南',
      content: `## Docker 简介

Docker 让应用的部署变得简单可靠。通过容器化，我们可以确保应用在任何环境中都能一致运行。

### 编写 Dockerfile

\`\`\`dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3000
CMD ["node", "dist/index.js"]
\`\`\`

Docker 是现代开发运维的必备技能。`,
      summary: 'Docker 容器化部署的完整指南，包括 Dockerfile 编写和 docker-compose 使用。',
      cover: 'https://picsum.photos/seed/docker/800/400',
      published: true,
      categoryId: categories[2].id,
      tags: [tags[6].id],
    },
    {
      title: '春日骑行记',
      content: `## 周末的骑行

上周天气不错，决定骑车出去转转。春天的风带着花香，让人心情舒畅。

### 路线选择

从家出发，沿着河边一直往东。这条路人少车少，非常适合骑行。

> 生活不只有代码，还有诗和远方。

下次准备挑战更远的路线。`,
      summary: '记录一次春日骑行的经历，感受生活中的简单快乐。',
      cover: 'https://picsum.photos/seed/spring/800/400',
      published: true,
      categoryId: categories[1].id,
      tags: [tags[7].id],
    },
  ];

  for (const postData of posts) {
    const { tags: tagIds, ...rest } = postData;
    await prisma.post.create({
      data: {
        ...rest,
        views: Math.floor(Math.random() * 500) + 100,
        likes: Math.floor(Math.random() * 50) + 10,
        tags: {
          create: tagIds.map(tagId => ({
            tag: { connect: { id: tagId } },
          })),
        },
      },
    });
  }
  console.log('创建文章:', posts.length, '篇');

  await prisma.setting.createMany({
    data: [
      { key: 'siteTitle', value: '清风博客' },
      { key: 'siteDescription', value: '一个简单的个人博客，记录技术与生活' },
      { key: 'siteKeywords', value: '博客,技术,前端,后端,Vue,React,Node.js' },
      { key: 'footerText', value: '© 2024 清风博客. All rights reserved.' },
      { key: 'aboutContent', value: `## 关于我

一名热爱编程的开发者，喜欢探索新技术，也喜欢记录生活中的点滴。

### 技术栈

- 前端：Vue、React、TypeScript
- 后端：Node.js、Python
- 数据库：PostgreSQL、MongoDB
- 运维：Docker、Linux

> 热爱生活，热爱代码。` },
    ],
  });
  console.log('创建设置项');

  console.log('数据填充完成！');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
