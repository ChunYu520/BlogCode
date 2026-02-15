<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Icon } from '@iconify/vue'
import Header from '@/components/Header.vue'
import Footer from '@/components/Footer.vue'
import BackTop from '@/components/BackTop.vue'
import PostCard from '@/components/PostCard.vue'
import Input from '@/components/Input.vue'

const route = useRoute()
const router = useRouter()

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

const query = ref('')
const posts = ref<Post[]>([])
const loading = ref(false)
const searched = ref(false)

async function search() {
  if (!query.value.trim()) return
  
  loading.value = true
  searched.value = true
  
  try {
    router.push({ query: { q: query.value } })
    
    const res = await fetch(`/api/posts?search=${encodeURIComponent(query.value)}`)
    const data = await res.json()
    posts.value = data.posts
  } catch (error) {
    console.error('搜索失败:', error)
  } finally {
    loading.value = false
  }
}

watch(() => route.query.q, (newQuery) => {
  if (newQuery && typeof newQuery === 'string') {
    query.value = newQuery
    search()
  }
}, { immediate: true })

onMounted(() => {
  if (route.query.q && typeof route.query.q === 'string') {
    query.value = route.query.q
  }
})
</script>

<template>
  <div class="layout">
    <Header />
    
    <main class="main">
      <div class="container">
        <div class="search-page">
          <div class="search-header">
            <h1 class="page-title">搜索文章</h1>
            <form class="search-form" @submit.prevent="search">
              <Input
                v-model="query"
                placeholder="输入关键词搜索..."
                class="search-input"
              />
              <button type="submit" class="search-btn">
                <Icon icon="mdi:magnify" />
              </button>
            </form>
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

          <template v-else-if="searched">
            <div v-if="posts.length > 0" class="results-info">
              找到 <strong>{{ posts.length }}</strong> 篇相关文章
            </div>

            <div v-if="posts.length > 0" class="posts-grid">
              <PostCard v-for="post in posts" :key="post.id" :post="post" />
            </div>

            <div v-else class="empty">
              <Icon icon="mdi:file-search" class="empty-icon" />
              <p>没有找到相关文章</p>
              <p class="empty-hint">试试其他关键词？</p>
            </div>
          </template>

          <div v-else class="placeholder">
            <Icon icon="mdi:text-search" class="placeholder-icon" />
            <p>输入关键词开始搜索</p>
          </div>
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

.search-page {
  max-width: 1000px;
  margin: 0 auto;
}

.search-header {
  text-align: center;
  margin-bottom: 48px;
}

.page-title {
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 24px;
}

.search-form {
  display: flex;
  gap: 12px;
  max-width: 500px;
  margin: 0 auto;
}

.search-input {
  flex: 1;
}

.search-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 52px;
  height: 52px;
  background: linear-gradient(135deg, var(--color-primary), var(--color-primary-dark));
  color: white;
  font-size: 1.25rem;
  border-radius: var(--radius-md);
  box-shadow: 0 4px 16px rgba(16, 185, 129, 0.3);
  transition: all var(--transition-gas);
}

.search-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 24px rgba(16, 185, 129, 0.4);
}

.results-info {
  margin-bottom: 24px;
  color: var(--color-text-secondary);
  font-size: 0.9375rem;
}

.results-info strong {
  color: var(--color-primary);
  font-weight: 600;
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

.empty,
.placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  color: var(--color-text-muted);
}

.empty-icon,
.placeholder-icon {
  font-size: 4rem;
  margin-bottom: 16px;
  opacity: 0.5;
}

.empty-hint {
  font-size: 0.875rem;
  margin-top: 8px;
}

@media (max-width: 768px) {
  .page-title {
    font-size: 1.5rem;
  }

  .loading-grid,
  .posts-grid {
    grid-template-columns: 1fr;
  }

  .search-form {
    flex-direction: column;
  }

  .search-btn {
    width: 100%;
    height: 48px;
  }
}
</style>
