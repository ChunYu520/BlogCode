<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { Icon } from '@iconify/vue'
import Header from '@/components/Header.vue'
import Footer from '@/components/Footer.vue'
import BackTop from '@/components/BackTop.vue'
import PostCard from '@/components/PostCard.vue'

const route = useRoute()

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

const posts = ref<Post[]>([])
const category = ref<{ name: string; description?: string } | null>(null)
const loading = ref(true)

async function fetchPosts() {
  loading.value = true
  try {
    const res = await fetch(`/api/posts?category=${route.params.slug}`)
    const data = await res.json()
    posts.value = data.posts
    
    if (posts.value.length > 0 && posts.value[0].category) {
      category.value = posts.value[0].category
    }
  } catch (error) {
    console.error('获取文章失败:', error)
  } finally {
    loading.value = false
  }
}

watch(() => route.params.slug, fetchPosts, { immediate: true })
</script>

<template>
  <div class="layout">
    <Header />
    
    <main class="main">
      <div class="container">
        <div class="page-header">
          <div class="header-icon">
            <Icon icon="mdi:folder" />
          </div>
          <h1 class="page-title">{{ category?.name || '分类' }}</h1>
          <p v-if="category?.description" class="page-desc">
            {{ category.description }}
          </p>
        </div>

        <div v-if="loading" class="loading-grid">
          <div v-for="i in 4" :key="i" class="skeleton-card">
            <div class="skeleton skeleton-cover"></div>
            <div class="skeleton-content">
              <div class="skeleton skeleton-title"></div>
              <div class="skeleton skeleton-text"></div>
            </div>
          </div>
        </div>

        <div v-else-if="posts.length > 0" class="posts-grid">
          <PostCard v-for="post in posts" :key="post.id" :post="post" />
        </div>

        <div v-else class="empty">
          <Icon icon="mdi:folder-open" class="empty-icon" />
          <p>该分类下暂无文章</p>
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

.page-header {
  text-align: center;
  margin-bottom: 48px;
}

.header-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 64px;
  height: 64px;
  background: linear-gradient(135deg, var(--color-primary), var(--color-accent));
  color: white;
  font-size: 1.75rem;
  border-radius: var(--radius-lg);
  margin-bottom: 20px;
}

.page-title {
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 12px;
}

.page-desc {
  color: var(--color-text-secondary);
  font-size: 1.0625rem;
}

.loading-grid,
.posts-grid {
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
  margin-bottom: 12px;
  width: 70%;
}

.skeleton-text {
  height: 14px;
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

@media (max-width: 768px) {
  .loading-grid,
  .posts-grid {
    grid-template-columns: 1fr;
  }

  .page-title {
    font-size: 1.5rem;
  }
}
</style>
