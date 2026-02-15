<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { Icon } from '@iconify/vue'
import MarkdownIt from 'markdown-it'
import hljs from 'markdown-it-highlightjs'
import Header from '@/components/Header.vue'
import Footer from '@/components/Footer.vue'
import BackTop from '@/components/BackTop.vue'
import Button from '@/components/Button.vue'
import Input from '@/components/Input.vue'
import Textarea from '@/components/Textarea.vue'

const route = useRoute()
const md = new MarkdownIt().use(hljs)

interface Post {
  id: string
  title: string
  content: string
  summary?: string
  cover?: string
  views: number
  likes: number
  createdAt: string
  category?: { name: string; slug: string }
  tags: { name: string; slug: string }[]
  comments: Comment[]
}

interface Comment {
  id: string
  nickname: string
  email: string
  content: string
  createdAt: string
}

const post = ref<Post | null>(null)
const loading = ref(true)
const likeLoading = ref(false)
const commentLoading = ref(false)
const commentForm = ref({
  nickname: '',
  email: '',
  content: '',
})
const commentSubmitted = ref(false)

const renderedContent = computed(() => {
  if (!post.value) return ''
  return md.render(post.value.content)
})

const formattedDate = computed(() => {
  if (!post.value) return ''
  return new Date(post.value.createdAt).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
})

async function fetchPost() {
  loading.value = true
  try {
    const res = await fetch(`/api/posts/${route.params.id}`)
    if (res.ok) {
      post.value = await res.json()
    }
  } catch (error) {
    console.error('获取文章失败:', error)
  } finally {
    loading.value = false
  }
}

async function handleLike() {
  if (likeLoading.value || !post.value) return
  likeLoading.value = true
  
  try {
    const res = await fetch(`/api/posts/${post.value.id}/like`, { method: 'POST' })
    if (res.ok) {
      const data = await res.json()
      post.value.likes = data.likes
    }
  } catch (error) {
    console.error('点赞失败:', error)
  } finally {
    likeLoading.value = false
  }
}

async function submitComment() {
  if (!commentForm.value.nickname || !commentForm.value.email || !commentForm.value.content) {
    return
  }
  
  commentLoading.value = true
  try {
    const res = await fetch('/api/comments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...commentForm.value,
        postId: post.value?.id,
      }),
    })
    
    if (res.ok) {
      commentSubmitted.value = true
      commentForm.value = { nickname: '', email: '', content: '' }
    }
  } catch (error) {
    console.error('提交评论失败:', error)
  } finally {
    commentLoading.value = false
  }
}

watch(() => route.params.id, fetchPost, { immediate: true })
</script>

<template>
  <div class="layout">
    <Header />
    
    <main class="main">
      <div class="container">
        <div v-if="loading" class="loading">
          <div class="skeleton skeleton-cover"></div>
          <div class="skeleton skeleton-title"></div>
          <div class="skeleton skeleton-meta"></div>
          <div class="skeleton skeleton-content"></div>
        </div>

        <article v-else-if="post" class="post">
          <header class="post-header">
            <div v-if="post.cover" class="post-cover">
              <img :src="post.cover" :alt="post.title" />
            </div>
            
            <div class="post-info">
              <div class="post-meta">
                <span v-if="post.category" class="post-category">
                  {{ post.category.name }}
                </span>
                <time class="post-date">{{ formattedDate }}</time>
              </div>
              
              <h1 class="post-title">{{ post.title }}</h1>
              
              <div class="post-stats">
                <span class="stat">
                  <Icon icon="mdi:eye" />
                  {{ post.views }} 阅读
                </span>
                <span class="stat">
                  <Icon icon="mdi:heart" />
                  {{ post.likes }} 喜欢
                </span>
              </div>
            </div>
          </header>

          <div class="post-content prose" v-html="renderedContent"></div>

          <div class="post-tags">
            <router-link
              v-for="tag in post.tags"
              :key="tag.slug"
              :to="`/tag/${tag.slug}`"
              class="tag"
            >
              <Icon icon="mdi:tag" />
              {{ tag.name }}
            </router-link>
          </div>

          <div class="post-actions">
            <Button
              variant="primary"
              :loading="likeLoading"
              @click="handleLike"
            >
              <Icon icon="mdi:thumb-up" />
              点赞
            </Button>
          </div>

          <section class="comments-section">
            <h2 class="section-title">
              <Icon icon="mdi:comment" />
              评论 ({{ post.comments.length }})
            </h2>

            <div v-if="commentSubmitted" class="comment-success">
              <Icon icon="mdi:check-circle" />
              评论已提交，等待审核
            </div>

            <form v-else class="comment-form" @submit.prevent="submitComment">
              <div class="form-row">
                <Input
                  v-model="commentForm.nickname"
                  placeholder="昵称"
                  class="form-input"
                />
                <Input
                  v-model="commentForm.email"
                  type="email"
                  placeholder="邮箱"
                  class="form-input"
                />
              </div>
              <Textarea
                v-model="commentForm.content"
                placeholder="写下你的评论..."
                :rows="4"
              />
              <Button
                type="submit"
                variant="primary"
                :loading="commentLoading"
                :disabled="!commentForm.nickname || !commentForm.email || !commentForm.content"
              >
                提交评论
              </Button>
            </form>

            <div class="comments-list">
              <div
                v-for="comment in post.comments"
                :key="comment.id"
                class="comment-item"
              >
                <div class="comment-avatar">
                  {{ comment.nickname.charAt(0).toUpperCase() }}
                </div>
                <div class="comment-content">
                  <div class="comment-header">
                    <span class="comment-author">{{ comment.nickname }}</span>
                    <time class="comment-date">
                      {{ new Date(comment.createdAt).toLocaleDateString('zh-CN') }}
                    </time>
                  </div>
                  <p class="comment-text">{{ comment.content }}</p>
                </div>
              </div>

              <div v-if="post.comments.length === 0" class="no-comments">
                暂无评论，来抢沙发吧~
              </div>
            </div>
          </section>
        </article>

        <div v-else class="not-found">
          <Icon icon="mdi:file-document-remove" class="not-found-icon" />
          <p>文章不存在</p>
          <Button to="/" variant="primary">返回首页</Button>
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

.loading {
  max-width: 800px;
  margin: 0 auto;
}

.skeleton-cover {
  height: 400px;
  margin-bottom: 32px;
  border-radius: var(--radius-lg);
}

.skeleton-title {
  height: 48px;
  width: 70%;
  margin-bottom: 16px;
}

.skeleton-meta {
  height: 20px;
  width: 40%;
  margin-bottom: 32px;
}

.skeleton-content {
  height: 600px;
}

.post {
  max-width: 800px;
  margin: 0 auto;
}

.post-header {
  margin-bottom: 40px;
}

.post-cover {
  margin-bottom: 32px;
  border-radius: var(--radius-xl);
  overflow: hidden;
  box-shadow: var(--shadow-glass);
}

.post-cover img {
  width: 100%;
  height: auto;
  display: block;
}

.post-info {
  text-align: center;
}

.post-meta {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  margin-bottom: 16px;
}

.post-category {
  padding: 6px 16px;
  font-size: 0.8125rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  background: rgba(16, 185, 129, 0.1);
  color: var(--color-primary-dark);
  border-radius: 4px;
}

.post-date {
  font-size: 0.9375rem;
  color: var(--color-text-muted);
}

.post-title {
  font-size: 2.5rem;
  font-weight: 700;
  line-height: 1.2;
  margin-bottom: 16px;
}

.post-stats {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 24px;
}

.stat {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.9375rem;
  color: var(--color-text-muted);
}

.post-content {
  padding: 40px;
  background: var(--color-surface);
  backdrop-filter: blur(var(--blur-amount));
  -webkit-backdrop-filter: blur(var(--blur-amount));
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-glass);
}

.post-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 32px;
  justify-content: center;
}

.tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  font-size: 0.875rem;
  font-weight: 500;
  background: var(--color-bg-secondary);
  color: var(--color-text-secondary);
  border-radius: 20px;
  transition: all var(--transition-fast);
}

.tag:hover {
  background: rgba(16, 185, 129, 0.1);
  color: var(--color-primary-dark);
}

.post-actions {
  display: flex;
  justify-content: center;
  margin-top: 40px;
}

.comments-section {
  margin-top: 60px;
  padding: 40px;
  background: var(--color-surface);
  backdrop-filter: blur(var(--blur-amount));
  -webkit-backdrop-filter: blur(var(--blur-amount));
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-glass);
}

.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 1.25rem;
  font-weight: 600;
  margin-bottom: 24px;
}

.section-title svg {
  color: var(--color-primary);
}

.comment-success {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 16px;
  background: rgba(16, 185, 129, 0.1);
  color: var(--color-primary-dark);
  border-radius: var(--radius-md);
  margin-bottom: 24px;
}

.comment-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 32px;
  padding-bottom: 32px;
  border-bottom: 1px solid var(--color-border);
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.comments-list {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.comment-item {
  display: flex;
  gap: 16px;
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
}

.comment-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

.comment-author {
  font-weight: 600;
  color: var(--color-text);
}

.comment-date {
  font-size: 0.8125rem;
  color: var(--color-text-muted);
}

.comment-text {
  color: var(--color-text-secondary);
  line-height: 1.6;
}

.no-comments {
  text-align: center;
  color: var(--color-text-muted);
  padding: 40px 0;
}

.not-found {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  text-align: center;
}

.not-found-icon {
  font-size: 5rem;
  color: var(--color-text-muted);
  margin-bottom: 24px;
  opacity: 0.5;
}

.not-found p {
  font-size: 1.25rem;
  color: var(--color-text-secondary);
  margin-bottom: 24px;
}

@media (max-width: 768px) {
  .post-title {
    font-size: 1.75rem;
  }

  .post-content {
    padding: 24px;
  }

  .form-row {
    grid-template-columns: 1fr;
  }

  .comments-section {
    padding: 24px;
  }
}
</style>
