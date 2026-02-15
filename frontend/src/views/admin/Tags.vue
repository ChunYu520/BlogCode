<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Icon } from '@iconify/vue'
import Button from '@/components/Button.vue'
import Input from '@/components/Input.vue'

interface Tag {
  id: string
  name: string
  slug: string
  postCount: number
}

const tags = ref<Tag[]>([])
const loading = ref(true)
const editing = ref<Tag | null>(null)
const form = ref({
  name: '',
  slug: '',
})

async function fetchTags() {
  loading.value = true
  try {
    const res = await fetch('/api/admin/tags', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    })
    tags.value = await res.json()
  } catch (error) {
    console.error('获取标签失败:', error)
  } finally {
    loading.value = false
  }
}

function resetForm() {
  editing.value = null
  form.value = { name: '', slug: '' }
}

function editTag(tag: Tag) {
  editing.value = tag
  form.value = { name: tag.name, slug: tag.slug }
}

async function saveTag() {
  if (!form.value.name || !form.value.slug) {
    alert('请填写名称和别名')
    return
  }

  try {
    const url = editing.value
      ? `/api/admin/tags/${editing.value.id}`
      : '/api/admin/tags'
    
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
      fetchTags()
    }
  } catch (error) {
    console.error('保存标签失败:', error)
  }
}

async function deleteTag(id: string) {
  if (!confirm('确定要删除这个标签吗？')) return
  
  try {
    const res = await fetch(`/api/admin/tags/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    })
    
    if (res.ok) {
      fetchTags()
    }
  } catch (error) {
    console.error('删除标签失败:', error)
  }
}

onMounted(fetchTags)
</script>

<template>
  <div class="tags-page">
    <h1 class="page-title">标签管理</h1>

    <div class="page-grid">
      <div class="form-card">
        <h2 class="card-title">
          {{ editing ? '编辑标签' : '新建标签' }}
        </h2>
        <form class="tag-form" @submit.prevent="saveTag">
          <div class="form-group">
            <label class="form-label">名称</label>
            <Input v-model="form.name" placeholder="标签名称" />
          </div>
          <div class="form-group">
            <label class="form-label">别名</label>
            <Input v-model="form.slug" placeholder="url-slug" />
          </div>
          <div class="form-actions">
            <Button v-if="editing" variant="ghost" @click="resetForm">
              取消
            </Button>
            <Button type="submit" variant="primary">
              {{ editing ? '保存' : '创建' }}
            </Button>
          </div>
        </form>
      </div>

      <div class="list-card">
        <div v-if="loading" class="loading">
          <Icon icon="mdi:loading" class="spin" />
        </div>
        <div v-else-if="tags.length === 0" class="empty">
          暂无标签
        </div>
        <div v-else class="tag-cloud">
          <div
            v-for="tag in tags"
            :key="tag.id"
            class="tag-item"
          >
            <span class="tag-name">{{ tag.name }}</span>
            <span class="tag-count">{{ tag.postCount }}</span>
            <div class="tag-actions">
              <button class="action-btn" @click="editTag(tag)">
                <Icon icon="mdi:pencil" />
              </button>
              <button class="action-btn delete" @click="deleteTag(tag.id)">
                <Icon icon="mdi:delete" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.tags-page {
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

.tag-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-label {
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--color-text-secondary);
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

.tag-cloud {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.tag-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  background: var(--color-bg-secondary);
  border-radius: 20px;
  transition: all var(--transition-fast);
}

.tag-item:hover {
  background: rgba(16, 185, 129, 0.1);
}

.tag-name {
  font-weight: 500;
}

.tag-count {
  padding: 2px 8px;
  font-size: 0.75rem;
  font-weight: 600;
  background: rgba(16, 185, 129, 0.2);
  color: var(--color-primary-dark);
  border-radius: 10px;
}

.tag-actions {
  display: flex;
  gap: 2px;
  margin-left: 4px;
}

.action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  font-size: 0.875rem;
  color: var(--color-text-muted);
  border-radius: 50%;
  transition: all var(--transition-fast);
}

.action-btn:hover {
  background: rgba(16, 185, 129, 0.2);
  color: var(--color-primary);
}

.action-btn.delete:hover {
  background: rgba(239, 68, 68, 0.2);
  color: #ef4444;
}

@media (max-width: 768px) {
  .page-grid {
    grid-template-columns: 1fr;
  }
}
</style>
