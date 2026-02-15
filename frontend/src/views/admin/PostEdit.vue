<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { Icon } from '@iconify/vue'
import Button from '@/components/Button.vue'
import Input from '@/components/Input.vue'
import Textarea from '@/components/Textarea.vue'

const router = useRouter()
const route = useRoute()

const isNew = route.name === 'AdminPostNew'

interface Category {
  id: string
  name: string
}

interface Tag {
  id: string
  name: string
}

const form = ref({
  title: '',
  content: '',
  summary: '',
  cover: '',
  published: false,
  categoryId: '',
  tags: [] as string[],
})

const categories = ref<Category[]>([])
const tags = ref<Tag[]>([])
const loading = ref(false)
const saving = ref(false)

async function fetchData() {
  loading.value = true
  try {
    const [catRes, tagRes] = await Promise.all([
      fetch('/api/admin/categories', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      }),
      fetch('/api/admin/tags', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      }),
    ])
    
    categories.value = await catRes.json()
    tags.value = await tagRes.json()

    if (!isNew && route.params.id) {
      const postRes = await fetch(`/api/posts/${route.params.id}`)
      if (postRes.ok) {
        const post = await postRes.json()
        form.value = {
          title: post.title,
          content: post.content,
          summary: post.summary || '',
          cover: post.cover || '',
          published: post.published,
          categoryId: post.categoryId || '',
          tags: post.tags.map((t: Tag) => t.id),
        }
      }
    }
  } catch (error) {
    console.error('获取数据失败:', error)
  } finally {
    loading.value = false
  }
}

async function savePost(publish = false) {
  if (!form.value.title || !form.value.content) {
    alert('请填写标题和内容')
    return
  }

  saving.value = true
  
  try {
    const url = isNew
      ? '/api/admin/posts'
      : `/api/admin/posts/${route.params.id}`
    
    const res = await fetch(url, {
      method: isNew ? 'POST' : 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      body: JSON.stringify({
        ...form.value,
        published: publish,
      }),
    })

    if (res.ok) {
      router.push('/admin/posts')
    } else {
      const data = await res.json()
      alert(data.error || '保存失败')
    }
  } catch (error) {
    console.error('保存文章失败:', error)
    alert('保存失败')
  } finally {
    saving.value = false
  }
}

function insertMarkdown(type: string) {
  const textarea = document.querySelector('textarea') as HTMLTextAreaElement
  if (!textarea) return
  
  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  const selected = form.value.content.substring(start, end)
  
  let insert = ''
  switch (type) {
    case 'bold':
      insert = `**${selected || '粗体'}**`
      break
    case 'italic':
      insert = `*${selected || '斜体'}*`
      break
    case 'heading':
      insert = `\n## ${selected || '标题'}\n`
      break
    case 'link':
      insert = `[${selected || '链接文字'}](url)`
      break
    case 'image':
      insert = `![${selected || '图片描述'}](url)`
      break
    case 'code':
      insert = `\n\`\`\`\n${selected || '代码'}\n\`\`\`\n`
      break
    case 'quote':
      insert = `\n> ${selected || '引用'}\n`
      break
  }
  
  form.value.content =
    form.value.content.substring(0, start) +
    insert +
    form.value.content.substring(end)
}

onMounted(fetchData)
</script>

<template>
  <div class="post-edit">
    <div class="page-header">
      <h1 class="page-title">{{ isNew ? '写文章' : '编辑文章' }}</h1>
      <div class="header-actions">
        <Button variant="ghost" to="/admin/posts">取消</Button>
        <Button
          variant="secondary"
          :loading="saving"
          @click="savePost(false)"
        >
          保存草稿
        </Button>
        <Button
          variant="primary"
          :loading="saving"
          @click="savePost(true)"
        >
          发布
        </Button>
      </div>
    </div>

    <div v-if="loading" class="loading">
      <Icon icon="mdi:loading" class="spin" />
      加载中...
    </div>

    <div v-else class="edit-form">
      <div class="main-content">
        <div class="form-group">
          <Input
            v-model="form.title"
            placeholder="文章标题"
            class="title-input"
          />
        </div>

        <div class="editor-toolbar">
          <button class="toolbar-btn" @click="insertMarkdown('heading')" title="标题">
            <Icon icon="mdi:format-header-pound" />
          </button>
          <button class="toolbar-btn" @click="insertMarkdown('bold')" title="粗体">
            <Icon icon="mdi:format-bold" />
          </button>
          <button class="toolbar-btn" @click="insertMarkdown('italic')" title="斜体">
            <Icon icon="mdi:format-italic" />
          </button>
          <button class="toolbar-btn" @click="insertMarkdown('link')" title="链接">
            <Icon icon="mdi:link" />
          </button>
          <button class="toolbar-btn" @click="insertMarkdown('image')" title="图片">
            <Icon icon="mdi:image" />
          </button>
          <button class="toolbar-btn" @click="insertMarkdown('code')" title="代码">
            <Icon icon="mdi:code-tags" />
          </button>
          <button class="toolbar-btn" @click="insertMarkdown('quote')" title="引用">
            <Icon icon="mdi:format-quote-close" />
          </button>
        </div>

        <Textarea
          v-model="form.content"
          placeholder="使用 Markdown 格式编写文章内容..."
          :rows="20"
          class="content-editor"
        />
      </div>

      <aside class="sidebar">
        <div class="sidebar-card">
          <h3 class="card-title">文章摘要</h3>
          <Textarea
            v-model="form.summary"
            placeholder="文章摘要（可选）"
            :rows="3"
          />
        </div>

        <div class="sidebar-card">
          <h3 class="card-title">封面图片</h3>
          <Input
            v-model="form.cover"
            placeholder="图片 URL"
          />
          <div v-if="form.cover" class="cover-preview">
            <img :src="form.cover" alt="封面预览" />
          </div>
        </div>

        <div class="sidebar-card">
          <h3 class="card-title">分类</h3>
          <select v-model="form.categoryId" class="form-select">
            <option value="">无分类</option>
            <option v-for="cat in categories" :key="cat.id" :value="cat.id">
              {{ cat.name }}
            </option>
          </select>
        </div>

        <div class="sidebar-card">
          <h3 class="card-title">标签</h3>
          <div class="tags-list">
            <label
              v-for="tag in tags"
              :key="tag.id"
              class="tag-checkbox"
            >
              <input
                type="checkbox"
                :value="tag.id"
                v-model="form.tags"
              />
              <span>{{ tag.name }}</span>
            </label>
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.post-edit {
  max-width: 1400px;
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

.header-actions {
  display: flex;
  gap: 12px;
}

.loading {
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

.edit-form {
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: 24px;
  align-items: start;
}

.main-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.title-input {
  font-size: 1.25rem !important;
  font-weight: 600;
}

.editor-toolbar {
  display: flex;
  gap: 4px;
  padding: 12px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}

.toolbar-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  color: var(--color-text-secondary);
  border-radius: var(--radius-sm);
  transition: all var(--transition-fast);
}

.toolbar-btn:hover {
  background: var(--color-bg-secondary);
  color: var(--color-text);
}

.content-editor {
  font-family: 'SF Mono', 'Fira Code', monospace;
  font-size: 0.9375rem;
  line-height: 1.7;
}

.sidebar {
  position: sticky;
  top: 100px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.sidebar-card {
  padding: 20px;
  background: var(--color-surface);
  backdrop-filter: blur(var(--blur-amount));
  -webkit-backdrop-filter: blur(var(--blur-amount));
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
}

.card-title {
  font-size: 0.875rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--color-text-secondary);
  margin-bottom: 12px;
}

.form-select {
  width: 100%;
  padding: 12px 16px;
  background: var(--color-bg-secondary);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: 0.9375rem;
  color: var(--color-text);
  cursor: pointer;
}

.cover-preview {
  margin-top: 12px;
  border-radius: var(--radius-md);
  overflow: hidden;
}

.cover-preview img {
  width: 100%;
  height: auto;
}

.tags-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag-checkbox {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: var(--color-bg-secondary);
  border-radius: var(--radius-sm);
  font-size: 0.875rem;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.tag-checkbox:has(input:checked) {
  background: rgba(16, 185, 129, 0.1);
  color: var(--color-primary-dark);
}

.tag-checkbox input {
  display: none;
}

@media (max-width: 1024px) {
  .edit-form {
    grid-template-columns: 1fr;
  }

  .sidebar {
    position: static;
    flex-direction: row;
    flex-wrap: wrap;
  }

  .sidebar-card {
    flex: 1;
    min-width: 250px;
  }
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    gap: 16px;
    align-items: stretch;
  }

  .header-actions {
    justify-content: flex-end;
  }
}
</style>
