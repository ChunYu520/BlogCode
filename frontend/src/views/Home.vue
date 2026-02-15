<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Icon } from '@iconify/vue'
import Header from '@/components/Header.vue'
import Footer from '@/components/Footer.vue'
import BackTop from '@/components/BackTop.vue'
import PostCard from '@/components/PostCard.vue'
import Button from '@/components/Button.vue'

interface Post {
  id: string
  title: string
  summary?: string
  cover?: string
  views: number
  likes: number
  createdAt: string
  category?: { name: string; slug: string }
  tags: { name: string; slug: string }[]
}

interface Category {
  id: string
  name: string
  slug: string
  postCount: number
}

interface Tag {
  id: string
  name: string
  slug: string
  postCount: number
}

const posts = ref<Post[]>([])
const categories = ref<Category[]>([])
const tags = ref<Tag[]>([])
const loading = ref(true)
const page = ref(1)
const hasMore = ref(true)
const pagination = ref({ total: 0, totalPages: 0 })

async function fetchPosts(loadMore = false) {
  if (loadMore) {
    page.value++
  }
  
  try {
    const res = await fetch(`/api/posts?page=${page.value}&limit=8`)
    const data = await res.json()
    
    if (loadMore) {
      posts.value = [...posts.value, ...data.posts]
    } else {
      posts.value = data.posts
    }
    
    pagination.value = data.pagination
    hasMore.value = page.value < data.pagination.totalPages
  } catch (error) {
    console.error('获取文章失败:', error)
  } finally {
    loading.value = false
  }
}

async function fetchSidebar() {
  try {
    const [catRes, tagRes] = await Promise.all([
      fetch('/api/categories'),
      fetch('/api/tags'),
    ])
    categories.value = await catRes.json()
    tags.value = await tagRes.json()
  } catch (error) {
    console.error('获取侧边栏数据失败:', error)
  }
}

onMounted(() => {
  fetchPosts()
  fetchSidebar()
})
</script>

<template>
  <div class="layout">
    <Header />
    
    <main class="main">
      <div class="container">
        <div class="content-grid">
          <div class="posts-section">
            <div v-if="loading" class="loading-grid">
              <div v-for="i in 4" :key="i" class="skeleton-card">
                <div class="skeleton skeleton-cover"></div>
                <div class="skeleton-content">
                  <div class="skeleton skeleton-title"></div>
                  <div class="skeleton skeleton-text"></div>
                  <div class="skeleton skeleton-text"></div>
                </div>
              </div>
            </div>

            <template v-else>
              <div class="posts-grid">
                <PostCard
                  v-for="(post, index) in posts"
                  :key="post.id"
                  :post="post"
                  :featured="index === 0"
                />
              </div>

              <div v-if="hasMore" class="load-more">
                <Button
                  variant="secondary"
                  :loading="loading"
                  @click="fetchPosts(true)"
                >
                  <Icon icon="mdi:refresh" />
                  加载更多
                </Button>
              </div>

              <div v-else-if="posts.length === 0" class="empty">
                <Icon icon="mdi:file-document-outline" class="empty-icon" />
                <p>暂无文章</p>
              </div>
            </template>
          </div>

          <aside class="sidebar">
            <div class="sidebar-card">
              <h3 class="sidebar-title">
                <Icon icon="mdi:folder" />
                分类
              </h3>
              <div class="category-list">
                <router-link
                  v-for="cat in categories"
                  :key="cat.id"
                  :to="`/category/${cat.slug}`"
                  class="category-item"
                >
                  <span class="category-name">{{ cat.name }}</span>
                  <span class="category-count">{{ cat.postCount }}</span>
                </router-link>
              </div>
            </div>

            <div class="sidebar-card">
              <h3 class="sidebar-title">
                <Icon icon="mdi:tag" />
                标签
              </h3>
              <div class="tag-cloud">
                <router-link
                  v-for="tag in tags"
                  :key="tag.id"
                  :to="`/tag/${tag.slug}`"
                  class="tag-item"
                >
                  {{ tag.name }}
                </router-link>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>

    <Footer />
    <BackTop />
  </div>
</template>

<style scoped>
.layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.main {
  flex: 1;
  padding-top: 100px;
  padding-bottom: 40px;
}

.content-grid {
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: 40px;
  align-items: start;
}

.posts-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
}

.loading-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
}

.skeleton-card {
  background: var(--color-surface);
  border-radius: var(--radius-lg);
  overflow: hidden;
  border: 1px solid var(--color-border);
}

.skeleton-cover {
  aspect-ratio: 16 / 9;
}

.skeleton-content {
  padding: 24px;
}

.skeleton-title {
  height: 24px;
  margin-bottom: 16px;
  width: 70%;
}

.skeleton-text {
  height: 14px;
  margin-bottom: 8px;
}

.skeleton-text:last-child {
  width: 50%;
}

.load-more {
  display: flex;
  justify-content: center;
  margin-top: 40px;
}

.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  color: var(--color-text-muted);
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 16px;
  opacity: 0.5;
}

.sidebar {
  position: sticky;
  top: 100px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.sidebar-card {
  background: var(--color-surface);
  backdrop-filter: blur(var(--blur-amount));
  -webkit-backdrop-filter: blur(var(--blur-amount));
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: 24px;
  box-shadow: var(--shadow-glass);
}

.sidebar-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 1rem;
  font-weight: 600;
  margin-bottom: 20px;
  color: var(--color-text);
}

.sidebar-title svg {
  color: var(--color-primary);
}

.category-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.category-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: var(--color-bg-secondary);
  border-radius: var(--radius-sm);
  color: var(--color-text-secondary);
  font-size: 0.9375rem;
  transition: all var(--transition-fast);
}

.category-item:hover {
  background: rgba(16, 185, 129, 0.1);
  color: var(--color-primary-dark);
}

.category-count {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--color-text-muted);
}

.tag-cloud {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag-item {
  padding: 6px 14px;
  font-size: 0.8125rem;
  font-weight: 500;
  background: var(--color-bg-secondary);
  color: var(--color-text-secondary);
  border-radius: 20px;
  transition: all var(--transition-fast);
}

.tag-item:hover {
  background: rgba(16, 185, 129, 0.1);
  color: var(--color-primary-dark);
}

@media (max-width: 1024px) {
  .content-grid {
    grid-template-columns: 1fr;
  }

  .sidebar {
    position: static;
    flex-direction: row;
    flex-wrap: wrap;
  }

  .sidebar-card {
    flex: 1;
    min-width: 280px;
  }
}

@media (max-width: 768px) {
  .posts-grid,
  .loading-grid {
    grid-template-columns: 1fr;
  }
}
</style>
