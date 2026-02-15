<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Icon } from '@iconify/vue'
import Header from '@/components/Header.vue'
import Footer from '@/components/Footer.vue'
import BackTop from '@/components/BackTop.vue'

interface ArchiveData {
  [year: string]: {
    [month: string]: { id: string; title: string; createdAt: string }[]
  }
}

const archives = ref<ArchiveData>({})
const loading = ref(true)
const expandedYears = ref<string[]>([])

async function fetchArchives() {
  try {
    const res = await fetch('/api/posts/archives')
    archives.value = await res.json()
    
    const years = Object.keys(archives.value)
    if (years.length > 0) {
      expandedYears.value = [years[0]]
    }
  } catch (error) {
    console.error('获取归档失败:', error)
  } finally {
    loading.value = false
  }
}

function toggleYear(year: string) {
  const index = expandedYears.value.indexOf(year)
  if (index > -1) {
    expandedYears.value.splice(index, 1)
  } else {
    expandedYears.value.push(year)
  }
}

function formatMonth(month: string) {
  const months = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月']
  return months[parseInt(month) - 1]
}

function formatDate(dateStr: string) {
  const date = new Date(dateStr)
  return `${date.getDate()}日`
}

onMounted(fetchArchives)
</script>

<template>
  <div class="layout">
    <Header />
    
    <main class="main">
      <div class="container">
        <div class="page-header">
          <div class="header-icon">
            <Icon icon="mdi:archive" />
          </div>
          <h1 class="page-title">文章归档</h1>
          <p class="page-desc">按时间浏览所有文章</p>
        </div>

        <div v-if="loading" class="loading">
          <div class="skeleton skeleton-year"></div>
          <div class="skeleton skeleton-month"></div>
          <div class="skeleton skeleton-post"></div>
        </div>

        <div v-else class="archives">
          <div
            v-for="(months, year) in archives"
            :key="year"
            class="archive-year"
          >
            <button
              class="year-header"
              :class="{ 'is-expanded': expandedYears.includes(year) }"
              @click="toggleYear(year)"
            >
              <Icon icon="mdi:chevron-right" class="year-icon" />
              <span class="year-text">{{ year }} 年</span>
              <span class="year-count">
                {{ Object.values(months).flat().length }} 篇
              </span>
            </button>

            <transition name="expand">
              <div v-show="expandedYears.includes(year)" class="year-content">
                <div
                  v-for="(posts, month) in months"
                  :key="month"
                  class="archive-month"
                >
                  <div class="month-header">
                    <span class="month-text">{{ formatMonth(month) }}</span>
                    <span class="month-count">{{ posts.length }} 篇</span>
                  </div>

                  <div class="month-posts">
                    <router-link
                      v-for="post in posts"
                      :key="post.id"
                      :to="`/post/${post.id}`"
                      class="post-item"
                    >
                      <span class="post-date">{{ formatDate(post.createdAt) }}</span>
                      <span class="post-title">{{ post.title }}</span>
                    </router-link>
                  </div>
                </div>
              </div>
            </transition>
          </div>

          <div v-if="Object.keys(archives).length === 0" class="empty">
            <Icon icon="mdi:archive-off" class="empty-icon" />
            <p>暂无文章</p>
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

.loading {
  max-width: 600px;
  margin: 0 auto;
}

.skeleton-year {
  height: 48px;
  margin-bottom: 16px;
}

.skeleton-month {
  height: 32px;
  margin-bottom: 12px;
  width: 60%;
}

.skeleton-post {
  height: 24px;
  margin-bottom: 8px;
  width: 80%;
}

.archives {
  max-width: 800px;
  margin: 0 auto;
}

.archive-year {
  margin-bottom: 24px;
}

.year-header {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 16px 24px;
  background: var(--color-surface);
  backdrop-filter: blur(var(--blur-amount));
  -webkit-backdrop-filter: blur(var(--blur-amount));
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--color-text);
  transition: all var(--transition-fast);
}

.year-header:hover {
  background: rgba(255, 255, 255, 0.9);
}

.year-icon {
  transition: transform var(--transition-gas);
}

.year-header.is-expanded .year-icon {
  transform: rotate(90deg);
}

.year-text {
  flex: 1;
}

.year-count {
  font-size: 0.875rem;
  font-weight: 400;
  color: var(--color-text-muted);
}

.year-content {
  padding-left: 24px;
  margin-top: 16px;
}

.archive-month {
  margin-bottom: 24px;
}

.month-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
  padding-left: 12px;
  border-left: 3px solid var(--color-primary);
}

.month-text {
  font-size: 1rem;
  font-weight: 600;
  color: var(--color-text);
}

.month-count {
  font-size: 0.8125rem;
  color: var(--color-text-muted);
}

.month-posts {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.post-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px 20px;
  background: var(--color-surface);
  backdrop-filter: blur(var(--blur-amount));
  -webkit-backdrop-filter: blur(var(--blur-amount));
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  transition: all var(--transition-fast);
}

.post-item:hover {
  background: rgba(255, 255, 255, 0.9);
  border-color: var(--color-primary);
  transform: translateX(8px);
}

.post-date {
  flex-shrink: 0;
  font-size: 0.8125rem;
  font-weight: 500;
  color: var(--color-primary);
  min-width: 40px;
}

.post-title {
  color: var(--color-text);
  font-size: 0.9375rem;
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

.expand-enter-active,
.expand-leave-active {
  transition: all var(--transition-gas);
  overflow: hidden;
}

.expand-enter-from,
.expand-leave-to {
  opacity: 0;
  max-height: 0;
}

.expand-enter-to,
.expand-leave-from {
  max-height: 2000px;
}

@media (max-width: 768px) {
  .page-title {
    font-size: 1.5rem;
  }

  .year-header {
    padding: 12px 16px;
  }

  .year-content {
    padding-left: 12px;
  }

  .post-item {
    padding: 10px 16px;
  }
}
</style>
