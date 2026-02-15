<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { Icon } from '@iconify/vue'
import Button from '@/components/Button.vue'
import Input from '@/components/Input.vue'

const router = useRouter()
const route = useRoute()

interface Post {
  id: string
  title: string
  summary?: string
  cover?: string
  published: boolean
  views: number
  createdAt: string
  category?: { name: string }
  tags: { name: string }[]
}

const posts = ref<Post[]>([])
const loading = ref(true)
const searchQuery = ref('')
const statusFilter = ref('')
const pagination = ref({ page: 1, limit: 10, total: 0, totalPages: 0 })

async function fetchPosts() {
  loading.value = true
  try {
    const params = new URLSearchParams({
      page: String(pagination.value.page),
      limit: String(pagination.value.limit),
    })
    
    if (searchQuery.value) params.set('search', searchQuery.value)
    if (statusFilter.value) params.set('status', statusFilter.value)

    const res = await fetch(`/api/admin/posts?${params}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
    })
    
    if (res.ok) {
      const data = await res.json()
      posts.value = data.posts
      pagination.value = data.pagination
    }
  } catch (error) {
    console.error('获取文章失败:', error)
  } finally {
    loading.value = false
  }
}

async function deletePost(id: string) {
  if (!confirm('确定要删除这篇文章吗？')) return
  
  try {
    const res = await fetch(`/api/admin/posts/${id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
    })
    
    if (res.ok) {
      fetchPosts()
    }
  } catch (error) {
    console.error('删除文章失败:', error)
  }
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('zh-CN')
}

onMounted(fetchPosts)
watch([searchQuery, statusFilter], () => {
  pagination.value.page = 1
  fetchPosts()
})
</script>

<template>
  <div class="posts-page">
    <div class="page-header">
      <h1 class="page-title">文章管理</h1>
      <Button to="/admin/posts/new" variant="primary">
        <Icon icon="mdi:plus" />
        写文章
      </Button>
    </div>

    <div class="filters">
      <Input
        v-model="searchQuery"
        placeholder="搜索文章..."
        class="search-input"
      />
      <select v-model="statusFilter" class="status-select">
        <option value="">全部状态</option>
        <option value="published">已发布</option>
        <option value="draft">草稿</option>
      </select>
    </div>

    <div class="posts-table-wrapper">
      <table class="posts-table">
        <thead>
          <tr>
            <th>标题</th>
            <th>分类</th>
            <th>状态</th>
            <th>浏览</th>
            <th>创建时间</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="loading">
            <td colspan="6" class="loading-cell">
              <Icon icon="mdi:loading" class="spin" />
              加载中...
            </td>
          </tr>
          <tr v-else-if="posts.length === 0">
            <td colspan="6" class="empty-cell">暂无文章</td>
          </tr>
          <tr v-else v-for="post in posts" :key="post.id">
            <td class="title-cell">
              <div class="post-info">
                <img v-if="post.cover" :src="post.cover" class="post-thumb" />
                <div class="post-thumb-placeholder" v-else>
                  <Icon icon="mdi:file-document" />
                </div>
                <div class="post-meta">
                  <span class="post-title">{{ post.title }}</span>
                  <span v-if="post.summary" class="post-summary">{{ post.summary }}</span>
                </div>
              </div>
            </td>
            <td>{{ post.category?.name || '-' }}</td>
            <td>
              <span class="status-badge" :class="post.published ? 'published' : 'draft'">
                {{ post.published ? '已发布' : '草稿' }}
              </span>
            </td>
            <td>{{ post.views }}</td>
            <td>{{ formatDate(post.createdAt) }}</td>
            <td>
              <div class="actions">
                <router-link :to="`/admin/posts/${post.id}`" class="action-btn edit">
                  <Icon icon="mdi:pencil" />
                </router-link>
                <button class="action-btn delete" @click="deletePost(post.id)">
                  <Icon icon="mdi:delete" />
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="pagination.totalPages > 1" class="pagination">
      <Button
        variant="ghost"
        size="sm"
        :disabled="pagination.page === 1"
        @click="pagination.page--; fetchPosts()"
      >
        上一页
      </Button>
      <span class="page-info">
        {{ pagination.page }} / {{ pagination.totalPages }}
      </span>
      <Button
        variant="ghost"
        size="sm"
        :disabled="pagination.page === pagination.totalPages"
        @click="pagination.page++; fetchPosts()"
      >
        下一页
      </Button>
    </div>
  </div>
</template>

<style scoped>
.posts-page {
  max-width: 1200px;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
}

.page-title {
  font-size: 1.5rem;
  font-weight: 700;
}

.filters {
  display: flex;
  gap: 16px;
  margin-bottom: 24px;
}

.search-input {
  flex: 1;
  max-width: 300px;
}

.status-select {
  padding: 12px 16px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: 0.9375rem;
  color: var(--color-text);
  cursor: pointer;
}

.posts-table-wrapper {
  background: var(--color-surface);
  backdrop-filter: blur(var(--blur-amount));
  -webkit-backdrop-filter: blur(var(--blur-amount));
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  overflow: hidden;
}

.posts-table {
  width: 100%;
  border-collapse: collapse;
}

.posts-table th,
.posts-table td {
  padding: 16px 20px;
  text-align: left;
  border-bottom: 1px solid var(--color-border);
}

.posts-table th {
  font-size: 0.8125rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--color-text-secondary);
  background: var(--color-bg-secondary);
}

.posts-table tbody tr:last-child td {
  border-bottom: none;
}

.posts-table tbody tr:hover {
  background: rgba(16, 185, 129, 0.03);
}

.title-cell {
  min-width: 300px;
}

.post-info {
  display: flex;
  align-items: center;
  gap: 16px;
}

.post-thumb,
.post-thumb-placeholder {
  width: 60px;
  height: 45px;
  border-radius: var(--radius-sm);
  object-fit: cover;
  flex-shrink: 0;
}

.post-thumb-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-bg-secondary);
  color: var(--color-text-muted);
}

.post-meta {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.post-title {
  font-weight: 500;
  color: var(--color-text);
}

.post-summary {
  font-size: 0.8125rem;
  color: var(--color-text-muted);
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.status-badge {
  display: inline-flex;
  padding: 4px 12px;
  font-size: 0.75rem;
  font-weight: 600;
  border-radius: 20px;
}

.status-badge.published {
  background: rgba(16, 185, 129, 0.1);
  color: var(--color-primary-dark);
}

.status-badge.draft {
  background: rgba(239, 68, 68, 0.1);
  color: #dc2626;
}

.actions {
  display: flex;
  gap: 8px;
}

.action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: var(--radius-sm);
  transition: all var(--transition-fast);
}

.action-btn.edit {
  color: var(--color-primary);
}

.action-btn.edit:hover {
  background: rgba(16, 185, 129, 0.1);
}

.action-btn.delete {
  color: #ef4444;
}

.action-btn.delete:hover {
  background: rgba(239, 68, 68, 0.1);
}

.loading-cell,
.empty-cell {
  text-align: center;
  color: var(--color-text-muted);
  padding: 40px !important;
}

.spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  margin-top: 24px;
}

.page-info {
  font-size: 0.875rem;
  color: var(--color-text-secondary);
}

@media (max-width: 768px) {
  .filters {
    flex-direction: column;
  }

  .search-input {
    max-width: none;
  }

  .posts-table-wrapper {
    overflow-x: auto;
  }

  .posts-table {
    min-width: 600px;
  }
}
</style>
