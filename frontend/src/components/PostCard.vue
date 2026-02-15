<script setup lang="ts">
import { computed } from 'vue'
import { Icon } from '@iconify/vue'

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

const props = defineProps<{
  post: Post
  featured?: boolean
}>()

const formattedDate = computed(() => {
  return new Date(props.post.createdAt).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
})
</script>

<template>
  <router-link
    :to="`/post/${post.id}`"
    class="post-card"
    :class="{ 'is-featured': featured }"
  >
    <div v-if="post.cover" class="post-cover">
      <img :src="post.cover" :alt="post.title" loading="lazy" />
      <div class="cover-overlay"></div>
    </div>
    
    <div class="post-content">
      <div class="post-meta">
        <span v-if="post.category" class="post-category">
          {{ post.category.name }}
        </span>
        <time class="post-date">{{ formattedDate }}</time>
      </div>

      <h3 class="post-title">{{ post.title }}</h3>
      
      <p v-if="post.summary" class="post-summary">
        {{ post.summary }}
      </p>

      <div class="post-footer">
        <div class="post-tags">
          <span
            v-for="tag in post.tags.slice(0, 3)"
            :key="tag.slug"
            class="tag"
            @click.prevent.stop="$router.push(`/tag/${tag.slug}`)"
          >
            {{ tag.name }}
          </span>
        </div>

        <div class="post-stats">
          <span class="stat">
            <Icon icon="mdi:eye" />
            {{ post.views }}
          </span>
          <span class="stat">
            <Icon icon="mdi:heart" />
            {{ post.likes }}
          </span>
        </div>
      </div>
    </div>
  </router-link>
</template>

<style scoped>
.post-card {
  display: flex;
  flex-direction: column;
  background: var(--color-surface);
  backdrop-filter: blur(var(--blur-amount));
  -webkit-backdrop-filter: blur(var(--blur-amount));
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: var(--shadow-glass);
  transition: all var(--transition-gas);
}

.post-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-glass-hover);
}

.post-card.is-featured {
  grid-column: span 2;
}

.post-cover {
  position: relative;
  aspect-ratio: 16 / 9;
  overflow: hidden;
}

.is-featured .post-cover {
  aspect-ratio: 21 / 9;
}

.post-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform var(--transition-slow);
}

.post-card:hover .post-cover img {
  transform: scale(1.05);
}

.cover-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to bottom,
    transparent 50%,
    rgba(0, 0, 0, 0.3) 100%
  );
}

.post-content {
  display: flex;
  flex-direction: column;
  flex: 1;
  padding: 24px;
}

.post-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.post-category {
  padding: 4px 12px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  background: rgba(16, 185, 129, 0.1);
  color: var(--color-primary-dark);
  border-radius: 4px;
}

.post-date {
  font-size: 0.8125rem;
  color: var(--color-text-muted);
}

.post-title {
  font-size: 1.25rem;
  font-weight: 600;
  line-height: 1.4;
  margin-bottom: 12px;
  color: var(--color-text);
  transition: color var(--transition-fast);
}

.post-card:hover .post-title {
  color: var(--color-primary);
}

.is-featured .post-title {
  font-size: 1.5rem;
}

.post-summary {
  flex: 1;
  font-size: 0.9375rem;
  line-height: 1.7;
  color: var(--color-text-secondary);
  margin-bottom: 16px;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.post-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-top: auto;
}

.post-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag {
  padding: 4px 10px;
  font-size: 0.75rem;
  font-weight: 500;
  background: var(--color-bg-secondary);
  color: var(--color-text-secondary);
  border-radius: 4px;
  transition: all var(--transition-fast);
  cursor: pointer;
}

.tag:hover {
  background: rgba(16, 185, 129, 0.1);
  color: var(--color-primary-dark);
}

.post-stats {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 0.8125rem;
  color: var(--color-text-muted);
}

.stat svg {
  font-size: 1rem;
}

@media (max-width: 768px) {
  .post-card.is-featured {
    grid-column: span 1;
  }

  .is-featured .post-cover {
    aspect-ratio: 16 / 9;
  }

  .is-featured .post-title {
    font-size: 1.25rem;
  }
}
</style>
