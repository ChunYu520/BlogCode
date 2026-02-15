<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Icon } from '@iconify/vue'
import Button from '@/components/Button.vue'
import Input from '@/components/Input.vue'

interface Category {
  id: string
  name: string
  slug: string
  description?: string
  postCount: number
}

const categories = ref<Category[]>([])
const loading = ref(true)
const editing = ref<Category | null>(null)
const form = ref({
  name: '',
  slug: '',
  description: '',
})

async function fetchCategories() {
  loading.value = true
  try {
    const res = await fetch('/api/admin/categories', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    })
    categories.value = await res.json()
  } catch (error) {
    console.error('获取分类失败:', error)
  } finally {
    loading.value = false
  }
}

function resetForm() {
  editing.value = null
  form.value = { name: '', slug: '', description: '' }
}

function editCategory(cat: Category) {
  editing.value = cat
  form.value = {
    name: cat.name,
    slug: cat.slug,
    description: cat.description || '',
  }
}

async function saveCategory() {
  if (!form.value.name || !form.value.slug) {
    alert('请填写名称和别名')
    return
  }

  try {
    const url = editing.value
      ? `/api/admin/categories/${editing.value.id}`
      : '/api/admin/categories'
    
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
      fetchCategories()
    }
  } catch (error) {
    console.error('保存分类失败:', error)
  }
}

async function deleteCategory(id: string) {
  if (!confirm('确定要删除这个分类吗？')) return
  
  try {
    const res = await fetch(`/api/admin/categories/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    })
    
    if (res.ok) {
      fetchCategories()
    }
  } catch (error) {
    console.error('删除分类失败:', error)
  }
}

onMounted(fetchCategories)
</script>

<template>
  <div class="categories-page">
    <h1 class="page-title">分类管理</h1>

    <div class="page-grid">
      <div class="form-card">
        <h2 class="card-title">
          {{ editing ? '编辑分类' : '新建分类' }}
        </h2>
        <form class="category-form" @submit.prevent="saveCategory">
          <div class="form-group">
            <label class="form-label">名称</label>
            <Input v-model="form.name" placeholder="分类名称" />
          </div>
          <div class="form-group">
            <label class="form-label">别名</label>
            <Input v-model="form.slug" placeholder="url-slug" />
          </div>
          <div class="form-group">
            <label class="form-label">描述</label>
            <Input v-model="form.description" placeholder="分类描述（可选）" />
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
        <div v-else-if="categories.length === 0" class="empty">
          暂无分类
        </div>
        <div v-else class="category-list">
          <div
            v-for="cat in categories"
            :key="cat.id"
            class="category-item"
          >
            <div class="category-info">
              <span class="category-name">{{ cat.name }}</span>
              <span class="category-slug">{{ cat.slug }}</span>
            </div>
            <div class="category-meta">
              <span class="post-count">{{ cat.postCount }} 篇文章</span>
              <div class="actions">
                <button class="action-btn" @click="editCategory(cat)">
                  <Icon icon="mdi:pencil" />
                </button>
                <button class="action-btn delete" @click="deleteCategory(cat.id)">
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
.categories-page {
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

.category-form {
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

.category-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.category-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  background: var(--color-bg-secondary);
  border-radius: var(--radius-md);
  transition: all var(--transition-fast);
}

.category-item:hover {
  background: rgba(16, 185, 129, 0.05);
}

.category-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.category-name {
  font-weight: 500;
}

.category-slug {
  font-size: 0.8125rem;
  color: var(--color-text-muted);
}

.category-meta {
  display: flex;
  align-items: center;
  gap: 16px;
}

.post-count {
  font-size: 0.8125rem;
  color: var(--color-text-secondary);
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
}
</style>
