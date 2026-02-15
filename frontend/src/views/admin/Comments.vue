<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Icon } from '@iconify/vue'
import Button from '@/components/Button.vue'

interface Comment {
  id: string
  nickname: string
  email: string
  content: string
  status: number
  createdAt: string
  post: { id: string; title: string }
}

const comments = ref<Comment[]>([])
const loading = ref(true)
const statusFilter = ref('')
const selectedIds = ref<string[]>([])
const pagination = ref({ page: 1, limit: 10, total: 0, totalPages: 0 })

async function fetchComments() {
  loading.value = true
  try {
    const params = new URLSearchParams({
      page: String(pagination.value.page),
      limit: String(pagination.value.limit),
    })
    
    if (statusFilter.value) params.set('status', statusFilter.value)

    const res = await fetch(`/api/admin/comments?${params}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    })
    
    if (res.ok) {
      const data = await res.json()
      comments.value = data.comments
      pagination.value = data.pagination
    }
  } catch (error) {
    console.error('获取评论失败:', error)
  } finally {
    loading.value = false
  }
}

async function approveComment(id: string) {
  try {
    const res = await fetch(`/api/admin/comments/${id}/approve`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    })
    
    if (res.ok) {
      fetchComments()
    }
  } catch (error) {
    console.error('审核评论失败:', error)
  }
}

async function deleteComment(id: string) {
  if (!confirm('确定要删除这条评论吗？')) return
  
  try {
    const res = await fetch(`/api/admin/comments/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    })
    
    if (res.ok) {
      fetchComments()
    }
  } catch (error) {
    console.error('删除评论失败:', error)
  }
}

async function batchApprove() {
  if (selectedIds.value.length === 0) return
  
  try {
    const res = await fetch('/api/admin/comments/batch-approve', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      body: JSON.stringify({ ids: selectedIds.value }),
    })
    
    if (res.ok) {
      selectedIds.value = []
      fetchComments()
    }
  } catch (error) {
    console.error('批量审核失败:', error)
  }
}

async function batchDelete() {
  if (selectedIds.value.length === 0) return
  if (!confirm(`确定要删除选中的 ${selectedIds.value.length} 条评论吗？`)) return
  
  try {
    const res = await fetch('/api/admin/comments/batch-delete', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      body: JSON.stringify({ ids: selectedIds.value }),
    })
    
    if (res.ok) {
      selectedIds.value = []
      fetchComments()
    }
  } catch (error) {
    console.error('批量删除失败:', error)
  }
}

function toggleSelectAll() {
  if (selectedIds.value.length === comments.value.length) {
    selectedIds.value = []
  } else {
    selectedIds.value = comments.value.map(c => c.id)
  }
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleString('zh-CN')
}

onMounted(fetchComments)
</script>

<template>
  <div class="comments-page">
    <h1 class="page-title">评论管理</h1>

    <div class="toolbar">
      <select v-model="statusFilter" class="status-select" @change="fetchComments">
        <option value="">全部状态</option>
        <option value="0">待审核</option>
        <option value="1">已通过</option>
      </select>
      
      <div class="batch-actions">
        <Button
          v-if="selectedIds.length > 0"
          variant="secondary"
          size="sm"
          @click="batchApprove"
        >
          批量通过 ({{ selectedIds.length }})
        </Button>
        <Button
          v-if="selectedIds.length > 0"
          variant="danger"
          size="sm"
          @click="batchDelete"
        >
          批量删除
        </Button>
      </div>
    </div>

    <div class="comments-list">
      <div v-if="loading" class="loading">
        <Icon icon="mdi:loading" class="spin" />
        加载中...
      </div>

      <div v-else-if="comments.length === 0" class="empty">
        暂无评论
      </div>

      <div v-else class="comments-wrapper">
        <div class="select-all">
          <label class="checkbox">
            <input
              type="checkbox"
              :checked="selectedIds.length === comments.length"
              @change="toggleSelectAll"
            />
            <span>全选</span>
          </label>
        </div>

        <div
          v-for="comment in comments"
          :key="comment.id"
          class="comment-item"
        >
          <div class="comment-checkbox">
            <input
              type="checkbox"
              :value="comment.id"
              v-model="selectedIds"
            />
          </div>
          
          <div class="comment-avatar">
            {{ comment.nickname.charAt(0).toUpperCase() }}
          </div>
          
          <div class="comment-content">
            <div class="comment-header">
              <span class="comment-author">{{ comment.nickname }}</span>
              <span class="comment-email">{{ comment.email }}</span>
              <span class="comment-status" :class="{ pending: comment.status === 0 }">
                {{ comment.status === 0 ? '待审核' : '已通过' }}
              </span>
            </div>
            <p class="comment-text">{{ comment.content }}</p>
            <div class="comment-meta">
              <router-link :to="`/post/${comment.post.id}`" class="post-link">
                {{ comment.post.title }}
              </router-link>
              <span class="comment-date">{{ formatDate(comment.createdAt) }}</span>
            </div>
          </div>
          
          <div class="comment-actions">
            <Button
              v-if="comment.status === 0"
              variant="ghost"
              size="sm"
              @click="approveComment(comment.id)"
            >
              <Icon icon="mdi:check" />
              通过
            </Button>
            <Button
              variant="ghost"
              size="sm"
              @click="deleteComment(comment.id)"
            >
              <Icon icon="mdi:delete" />
              删除
            </Button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="pagination.totalPages > 1" class="pagination">
      <Button
        variant="ghost"
        size="sm"
        :disabled="pagination.page === 1"
        @click="pagination.page--; fetchComments()"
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
        @click="pagination.page++; fetchComments()"
      >
        下一页
      </Button>
    </div>
  </div>
</template>

<style scoped>
.comments-page {
  max-width: 1000px;
}

.page-title {
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 24px;
}

.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
}

.status-select {
  padding: 10px 16px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: 0.9375rem;
  color: var(--color-text);
  cursor: pointer;
}

.batch-actions {
  display: flex;
  gap: 12px;
}

.comments-list {
  background: var(--color-surface);
  backdrop-filter: blur(var(--blur-amount));
  -webkit-backdrop-filter: blur(var(--blur-amount));
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  overflow: hidden;
}

.loading,
.empty {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 60px;
  color: var(--color-text-muted);
}

.spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.select-all {
  padding: 12px 20px;
  background: var(--color-bg-secondary);
  border-bottom: 1px solid var(--color-border);
}

.checkbox {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.comment-item {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 20px;
  border-bottom: 1px solid var(--color-border);
  transition: background var(--transition-fast);
}

.comment-item:last-child {
  border-bottom: none;
}

.comment-item:hover {
  background: rgba(16, 185, 129, 0.03);
}

.comment-checkbox {
  padding-top: 8px;
}

.comment-avatar {
  flex-shrink: 0;
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, var(--color-primary), var(--color-accent));
  color: white;
  font-weight: 600;
  border-radius: 50%;
}

.comment-content {
  flex: 1;
  min-width: 0;
}

.comment-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

.comment-author {
  font-weight: 600;
}

.comment-email {
  font-size: 0.8125rem;
  color: var(--color-text-muted);
}

.comment-status {
  padding: 2px 8px;
  font-size: 0.75rem;
  font-weight: 600;
  background: rgba(16, 185, 129, 0.1);
  color: var(--color-primary-dark);
  border-radius: 4px;
}

.comment-status.pending {
  background: rgba(245, 158, 11, 0.1);
  color: #d97706;
}

.comment-text {
  color: var(--color-text-secondary);
  line-height: 1.6;
  margin-bottom: 12px;
}

.comment-meta {
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 0.8125rem;
}

.post-link {
  color: var(--color-primary);
  transition: opacity var(--transition-fast);
}

.post-link:hover {
  opacity: 0.8;
}

.comment-date {
  color: var(--color-text-muted);
}

.comment-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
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
  .toolbar {
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
  }

  .comment-item {
    flex-wrap: wrap;
  }

  .comment-actions {
    flex-direction: row;
    width: 100%;
    margin-left: 60px;
  }
}
</style>
