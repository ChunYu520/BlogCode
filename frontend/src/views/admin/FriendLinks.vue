<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Icon } from '@iconify/vue'
import Button from '@/components/Button.vue'
import Input from '@/components/Input.vue'

interface FriendLink {
  id: string
  name: string
  url: string
  avatar?: string
  description?: string
  status: number
  order: number
}

const links = ref<FriendLink[]>([])
const loading = ref(true)
const editing = ref<FriendLink | null>(null)
const form = ref({
  name: '',
  url: '',
  avatar: '',
  description: '',
  status: 1,
  order: 0,
})

async function fetchLinks() {
  loading.value = true
  try {
    const res = await fetch('/api/friend-links/admin', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    })
    links.value = await res.json()
  } catch (error) {
    console.error('获取友站链接失败:', error)
  } finally {
    loading.value = false
  }
}

function resetForm() {
  editing.value = null
  form.value = { name: '', url: '', avatar: '', description: '', status: 1, order: 0 }
}

function editLink(link: FriendLink) {
  editing.value = link
  form.value = {
    name: link.name,
    url: link.url,
    avatar: link.avatar || '',
    description: link.description || '',
    status: link.status,
    order: link.order,
  }
}

async function saveLink() {
  if (!form.value.name || !form.value.url) {
    alert('请填写名称和网址')
    return
  }

  try {
    const url = editing.value
      ? `/api/friend-links/${editing.value.id}`
      : '/api/friend-links'
    
    const res = await fetch(url, {
      method: editing.value ? 'PUT' : 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      body: JSON.stringify(form.value),
    })

    if (res.ok) {
      resetForm()
      fetchLinks()
    }
  } catch (error) {
    console.error('保存友站链接失败:', error)
  }
}

async function deleteLink(id: string) {
  if (!confirm('确定要删除这个友站链接吗？')) return
  
  try {
    const res = await fetch(`/api/friend-links/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    })
    
    if (res.ok) {
      fetchLinks()
    }
  } catch (error) {
    console.error('删除友站链接失败:', error)
  }
}

onMounted(fetchLinks)
</script>

<template>
  <div class="friend-links-page">
    <h1 class="page-title">友站链接管理</h1>

    <div class="page-grid">
      <div class="form-card">
        <h2 class="card-title">
          {{ editing ? '编辑链接' : '添加链接' }}
        </h2>
        <form class="link-form" @submit.prevent="saveLink">
          <div class="form-group">
            <label class="form-label">名称</label>
            <Input v-model="form.name" placeholder="网站名称" />
          </div>
          <div class="form-group">
            <label class="form-label">网址</label>
            <Input v-model="form.url" placeholder="https://example.com" />
          </div>
          <div class="form-group">
            <label class="form-label">头像 URL</label>
            <Input v-model="form.avatar" placeholder="头像图片地址（可选）" />
          </div>
          <div class="form-group">
            <label class="form-label">描述</label>
            <Input v-model="form.description" placeholder="网站描述（可选）" />
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">排序</label>
              <Input v-model.number="form.order" type="number" placeholder="0" />
            </div>
            <div class="form-group">
              <label class="form-label">状态</label>
              <select v-model="form.status" class="form-select">
                <option :value="1">显示</option>
                <option :value="0">隐藏</option>
              </select>
            </div>
          </div>
          <div class="form-actions">
            <Button v-if="editing" variant="ghost" @click="resetForm">
              取消
            </Button>
            <Button type="submit" variant="primary">
              {{ editing ? '保存' : '添加' }}
            </Button>
          </div>
        </form>
      </div>

      <div class="list-card">
        <div v-if="loading" class="loading">
          <Icon icon="mdi:loading" class="spin" />
        </div>
        <div v-else-if="links.length === 0" class="empty">
          暂无友站链接
        </div>
        <div v-else class="link-list">
          <div
            v-for="link in links"
            :key="link.id"
            class="link-item"
          >
            <div class="link-info">
              <img
                v-if="link.avatar"
                :src="link.avatar"
                :alt="link.name"
                class="link-avatar"
              />
              <div v-else class="link-avatar-placeholder">
                <Icon icon="mdi:web" />
              </div>
              <div class="link-details">
                <a :href="link.url" target="_blank" rel="noopener" class="link-name">
                  {{ link.name }}
                </a>
                <span class="link-url">{{ link.url }}</span>
              </div>
            </div>
            <div class="link-meta">
              <span class="link-status" :class="{ active: link.status === 1 }">
                {{ link.status === 1 ? '显示' : '隐藏' }}
              </span>
              <div class="actions">
                <button class="action-btn" @click="editLink(link)">
                  <Icon icon="mdi:pencil" />
                </button>
                <button class="action-btn delete" @click="deleteLink(link.id)">
                  <Icon icon="mdi:delete" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.friend-links-page {
  max-width: 1000px;
}

.page-title {
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 24px;
}

.page-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}

.form-card,
.list-card {
  padding: 24px;
  background: var(--color-surface);
  backdrop-filter: blur(var(--blur-amount));
  -webkit-backdrop-filter: blur(var(--blur-amount));
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
}

.card-title {
  font-size: 1rem;
  font-weight: 600;
  margin-bottom: 20px;
}

.link-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.form-label {
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--color-text-secondary);
}

.form-select {
  width: 100%;
  padding: 12px 16px;
  background: var(--color-bg-secondary);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: 0.9375rem;
  color: var(--color-text);
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 8px;
}

.loading,
.empty {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
  color: var(--color-text-muted);
}

.spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.link-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.link-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  background: var(--color-bg-secondary);
  border-radius: var(--radius-md);
  transition: all var(--transition-fast);
}

.link-item:hover {
  background: rgba(16, 185, 129, 0.05);
}

.link-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.link-avatar,
.link-avatar-placeholder {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
}

.link-avatar-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, var(--color-primary), var(--color-accent));
  color: white;
  font-size: 1rem;
}

.link-details {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.link-name {
  font-weight: 500;
  color: var(--color-text);
}

.link-name:hover {
  color: var(--color-primary);
}

.link-url {
  font-size: 0.75rem;
  color: var(--color-text-muted);
}

.link-meta {
  display: flex;
  align-items: center;
  gap: 12px;
}

.link-status {
  padding: 4px 10px;
  font-size: 0.75rem;
  font-weight: 500;
  background: rgba(239, 68, 68, 0.1);
  color: #dc2626;
  border-radius: 4px;
}

.link-status.active {
  background: rgba(16, 185, 129, 0.1);
  color: var(--color-primary-dark);
}

.actions {
  display: flex;
  gap: 4px;
}

.action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  color: var(--color-text-secondary);
  border-radius: var(--radius-sm);
  transition: all var(--transition-fast);
}

.action-btn:hover {
  background: rgba(16, 185, 129, 0.1);
  color: var(--color-primary);
}

.action-btn.delete:hover {
  background: rgba(239, 68, 68, 0.1);
  color: #ef4444;
}

@media (max-width: 768px) {
  .page-grid {
    grid-template-columns: 1fr;
  }

  .form-row {
    grid-template-columns: 1fr;
  }
}
</style>
