<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Icon } from '@iconify/vue'
import { useSettingsStore } from '@/stores/settings'

interface FriendLink {
  id: string
  name: string
  url: string
  avatar?: string
  description?: string
}

const settingsStore = useSettingsStore()
const friendLinks = ref<FriendLink[]>([])

function formatUrl(url: string): string {
  if (!url) return '#'
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }
  return 'https://' + url
}

async function fetchFriendLinks() {
  try {
    const res = await fetch('/api/friend-links')
    friendLinks.value = await res.json()
  } catch (error) {
    console.error('获取友站链接失败:', error)
  }
}

onMounted(() => {
  fetchFriendLinks()
})
</script>

<template>
  <footer class="footer">
    <div class="footer-inner">
      <div class="footer-content">
        <div class="footer-brand">
          <div class="brand-icon" :style="settingsStore.settings.avatar ? { backgroundImage: `url(${settingsStore.settings.avatar})`, backgroundSize: 'cover' } : {}">
            <Icon v-if="!settingsStore.settings.avatar" icon="mdi:leaf" />
          </div>
          <div class="brand-info">
            <span class="brand-name">{{ settingsStore.settings.nickname || settingsStore.settings.siteTitle }}</span>
            <span v-if="settingsStore.settings.bio" class="brand-bio">{{ settingsStore.settings.bio }}</span>
          </div>
        </div>
        <p class="footer-desc">{{ settingsStore.settings.siteDescription }}</p>
      </div>

      <div class="footer-links">
        <router-link to="/" class="footer-link">首页</router-link>
        <router-link to="/archives" class="footer-link">归档</router-link>
        <router-link to="/about" class="footer-link">关于</router-link>
      </div>

      <div v-if="friendLinks.length > 0" class="friend-links">
        <h3 class="friend-title">
          <Icon icon="mdi:link-variant" />
          友站链接
        </h3>
        <div class="friend-list">
          <a
            v-for="link in friendLinks"
            :key="link.id"
            :href="formatUrl(link.url)"
            target="_blank"
            rel="noopener noreferrer"
            class="friend-item"
          >
            <img
              v-if="link.avatar"
              :src="link.avatar"
              :alt="link.name"
              class="friend-avatar"
            />
            <div v-else class="friend-avatar-placeholder">
              <Icon icon="mdi:web" />
            </div>
            <div class="friend-info">
              <span class="friend-name">{{ link.name }}</span>
              <span v-if="link.description" class="friend-desc">
                {{ link.description }}
              </span>
            </div>
          </a>
        </div>
      </div>

      <div class="footer-bottom">
        <p class="copyright">{{ settingsStore.settings.footerText }}</p>
        <div class="footer-social">
          <a v-if="settingsStore.settings.github" :href="formatUrl(settingsStore.settings.github)" target="_blank" rel="noopener" class="social-link">
            <Icon icon="mdi:github" />
          </a>
          <a v-if="settingsStore.settings.email" :href="'mailto:' + settingsStore.settings.email" class="social-link">
            <Icon icon="mdi:email" />
          </a>
          <a v-if="settingsStore.settings.wechat" href="javascript:void(0)" class="social-link" :title="'微信: ' + settingsStore.settings.wechat">
            <Icon icon="mdi:wechat" />
          </a>
          <a v-if="settingsStore.settings.qq" :href="'https://wpa.qq.com/msgrd?v=3&uin=' + settingsStore.settings.qq + '&site=qq&menu=yes'" target="_blank" class="social-link">
            <Icon icon="mdi:qqchat" />
          </a>
        </div>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  margin-top: 80px;
  padding: 60px 0 30px;
  background: var(--color-surface);
  backdrop-filter: blur(var(--blur-amount));
  -webkit-backdrop-filter: blur(var(--blur-amount));
  border-top: 1px solid var(--color-border);
}

.footer-inner {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 24px;
}

.footer-content {
  margin-bottom: 40px;
}

.footer-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.brand-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  background: linear-gradient(135deg, var(--color-primary), var(--color-accent));
  border-radius: 50%;
  color: white;
  font-size: 1.25rem;
  flex-shrink: 0;
}

.brand-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.brand-name {
  font-size: 1.125rem;
  font-weight: 600;
}

.brand-bio {
  font-size: 0.8125rem;
  color: var(--color-text-muted);
}

.footer-desc {
  color: var(--color-text-secondary);
  font-size: 0.9375rem;
  max-width: 400px;
}

.footer-links {
  display: flex;
  gap: 24px;
  margin-bottom: 40px;
}

.footer-link {
  color: var(--color-text-secondary);
  font-size: 0.9375rem;
  transition: color var(--transition-fast);
}

.footer-link:hover {
  color: var(--color-primary);
}

.friend-links {
  margin-bottom: 40px;
  padding: 24px;
  background: var(--color-bg-secondary);
  border-radius: var(--radius-lg);
}

.friend-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.9375rem;
  font-weight: 600;
  margin-bottom: 20px;
  color: var(--color-text);
}

.friend-title svg {
  color: var(--color-primary);
}

.friend-list {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.friend-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: var(--color-surface);
  border-radius: var(--radius-md);
  transition: all var(--transition-fast);
}

.friend-item:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-glass);
}

.friend-avatar,
.friend-avatar-placeholder {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
}

.friend-avatar-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, var(--color-primary), var(--color-accent));
  color: white;
  font-size: 1rem;
}

.friend-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.friend-name {
  font-weight: 500;
  font-size: 0.875rem;
  color: var(--color-text);
}

.friend-desc {
  font-size: 0.75rem;
  color: var(--color-text-muted);
}

.footer-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 30px;
  border-top: 1px solid var(--color-border);
}

.copyright {
  color: var(--color-text-muted);
  font-size: 0.875rem;
}

.footer-social {
  display: flex;
  gap: 12px;
}

.social-link {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  color: var(--color-text-secondary);
  border-radius: var(--radius-sm);
  transition: all var(--transition-fast);
}

.social-link:hover {
  color: var(--color-primary);
  background: rgba(16, 185, 129, 0.1);
}

@media (max-width: 768px) {
  .footer {
    padding: 40px 0 20px;
  }

  .footer-bottom {
    flex-direction: column;
    gap: 16px;
    text-align: center;
  }

  .friend-list {
    flex-direction: column;
  }

  .friend-item {
    width: 100%;
  }
}
</style>
