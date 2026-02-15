<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Icon } from '@iconify/vue'

interface Stats {
  postCount: number
  publishedCount: number
  commentCount: number
  pendingComments: number
  viewTotal: number
}

const stats = ref<Stats>({
  postCount: 0,
  publishedCount: 0,
  commentCount: 0,
  pendingComments: 0,
  viewTotal: 0,
})
const loading = ref(true)

async function fetchStats() {
  try {
    const res = await fetch('/api/admin/stats', {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
    })
    if (res.ok) {
      stats.value = await res.json()
    }
  } catch (error) {
    console.error('获取统计失败:', error)
  } finally {
    loading.value = false
  }
}

onMounted(fetchStats)

const statCards = [
  { key: 'postCount', label: '文章总数', icon: 'mdi:file-document-multiple', color: '#10b981' },
  { key: 'publishedCount', label: '已发布', icon: 'mdi:check-circle', color: '#06b6d4' },
  { key: 'commentCount', label: '评论数', icon: 'mdi:comment', color: '#f59e0b' },
  { key: 'pendingComments', label: '待审核', icon: 'mdi:clock', color: '#ef4444' },
  { key: 'viewTotal', label: '总浏览', icon: 'mdi:eye', color: '#8b5cf6' },
]
</script>

<template>
  <div class="dashboard">
    <h1 class="page-title">仪表盘</h1>

    <div class="stats-grid">
      <div
        v-for="card in statCards"
        :key="card.key"
        class="stat-card"
        :style="{ '--card-color': card.color }"
      >
        <div class="stat-icon">
          <Icon :icon="card.icon" />
        </div>
        <div class="stat-info">
          <span class="stat-value">
            <template v-if="loading">
              <span class="skeleton"></span>
            </template>
            <template v-else>
              {{ stats[card.key as keyof Stats].toLocaleString() }}
            </template>
          </span>
          <span class="stat-label">{{ card.label }}</span>
        </div>
      </div>
    </div>

    <div class="dashboard-grid">
      <div class="dashboard-card quick-actions">
        <h2 class="card-title">
          <Icon icon="mdi:lightning-bolt" />
          快捷操作
        </h2>
        <div class="actions-list">
          <router-link to="/admin/posts/new" class="action-item">
            <Icon icon="mdi:plus" />
            写新文章
          </router-link>
          <router-link to="/admin/comments" class="action-item">
            <Icon icon="mdi:comment-check" />
            审核评论
            <span v-if="stats.pendingComments > 0" class="badge">
              {{ stats.pendingComments }}
            </span>
          </router-link>
          <router-link to="/admin/settings" class="action-item">
            <Icon icon="mdi:cog" />
            系统设置
          </router-link>
        </div>
      </div>

      <div class="dashboard-card welcome-card">
        <h2 class="card-title">
          <Icon icon="mdi:hand-wave" />
          欢迎回来
        </h2>
        <p class="welcome-text">
          这是您的博客管理后台。在这里，您可以管理文章、分类、标签和评论。
        </p>
        <p class="welcome-tip">
          <Icon icon="mdi:lightbulb" />
          提示：定期备份数据库是个好习惯
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.dashboard {
  max-width: 1200px;
}

.page-title {
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 24px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background: var(--color-surface);
  backdrop-filter: blur(var(--blur-amount));
  -webkit-backdrop-filter: blur(var(--blur-amount));
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-glass);
  transition: all var(--transition-gas);
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-glass-hover);
}

.stat-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  background: linear-gradient(135deg, var(--card-color), color-mix(in srgb, var(--card-color) 70%, white));
  color: white;
  font-size: 1.5rem;
  border-radius: var(--radius-md);
}

.stat-info {
  display: flex;
  flex-direction: column;
}

.stat-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--color-text);
}

.stat-value .skeleton {
  display: inline-block;
  width: 60px;
  height: 28px;
}

.stat-label {
  font-size: 0.8125rem;
  color: var(--color-text-secondary);
}

.dashboard-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}

.dashboard-card {
  padding: 24px;
  background: var(--color-surface);
  backdrop-filter: blur(var(--blur-amount));
  -webkit-backdrop-filter: blur(var(--blur-amount));
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-glass);
}

.card-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 1rem;
  font-weight: 600;
  margin-bottom: 20px;
}

.card-title svg {
  color: var(--color-primary);
}

.actions-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.action-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 18px;
  background: var(--color-bg-secondary);
  border-radius: var(--radius-md);
  color: var(--color-text);
  font-weight: 500;
  transition: all var(--transition-fast);
}

.action-item:hover {
  background: rgba(16, 185, 129, 0.1);
  color: var(--color-primary-dark);
}

.action-item svg {
  font-size: 1.25rem;
  color: var(--color-primary);
}

.badge {
  margin-left: auto;
  padding: 2px 8px;
  font-size: 0.75rem;
  font-weight: 600;
  background: #ef4444;
  color: white;
  border-radius: 10px;
}

.welcome-text {
  color: var(--color-text-secondary);
  line-height: 1.7;
  margin-bottom: 16px;
}

.welcome-tip {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background: rgba(16, 185, 129, 0.08);
  border-radius: var(--radius-md);
  color: var(--color-primary-dark);
  font-size: 0.875rem;
}

.welcome-tip svg {
  color: var(--color-primary);
}

@media (max-width: 1024px) {
  .stats-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .dashboard-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 480px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
}
</style>
