<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { Icon } from '@iconify/vue'
import MarkdownIt from 'markdown-it'
import Header from '@/components/Header.vue'
import Footer from '@/components/Footer.vue'
import BackTop from '@/components/BackTop.vue'
import { useSettingsStore } from '@/stores/settings'

const settingsStore = useSettingsStore()
const md = new MarkdownIt()

const renderedContent = computed(() => {
  return md.render(settingsStore.settings.aboutContent || '暂无关于内容')
})

function formatUrl(url: string): string {
  if (!url) return '#'
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }
  return 'https://' + url
}

onMounted(() => {
  settingsStore.fetchSettings()
})
</script>

<template>
  <div class="layout">
    <Header />
    
    <main class="main">
      <div class="container">
        <div class="about-page">
          <div class="about-header">
            <div class="avatar-wrapper">
              <img
                v-if="settingsStore.settings.avatar"
                :src="settingsStore.settings.avatar"
                alt="头像"
                class="avatar"
              />
              <div v-else class="avatar-placeholder">
                <Icon icon="mdi:account" />
              </div>
              <div class="avatar-glow"></div>
            </div>
            <h1 class="name">{{ settingsStore.settings.nickname || '博主' }}</h1>
            <p v-if="settingsStore.settings.bio" class="bio">{{ settingsStore.settings.bio }}</p>
          </div>

          <div class="about-content prose" v-html="renderedContent"></div>

          <div class="contact-section">
            <h2 class="section-title">
              <Icon icon="mdi:link-variant" />
              联系我
            </h2>
            <div class="contact-links">
              <a
                v-if="settingsStore.settings.github"
                :href="formatUrl(settingsStore.settings.github)"
                target="_blank"
                rel="noopener"
                class="contact-item"
              >
                <Icon icon="mdi:github" class="contact-icon" />
                <span>GitHub</span>
              </a>
              <a
                v-if="settingsStore.settings.email"
                :href="'mailto:' + settingsStore.settings.email"
                class="contact-item"
              >
                <Icon icon="mdi:email" class="contact-icon" />
                <span>Email</span>
              </a>
              <a
                v-if="settingsStore.settings.wechat"
                href="javascript:void(0)"
                class="contact-item"
                :title="'微信: ' + settingsStore.settings.wechat"
              >
                <Icon icon="mdi:wechat" class="contact-icon" />
                <span>微信</span>
              </a>
              <a
                v-if="settingsStore.settings.qq"
                :href="'https://wpa.qq.com/msgrd?v=3&uin=' + settingsStore.settings.qq + '&site=qq&menu=yes'"
                target="_blank"
                class="contact-item"
              >
                <Icon icon="mdi:qqchat" class="contact-icon" />
                <span>QQ</span>
              </a>
            </div>
            <div
              v-if="!settingsStore.settings.github && !settingsStore.settings.email && !settingsStore.settings.wechat && !settingsStore.settings.qq"
              class="no-contact"
            >
              暂未设置联系方式
            </div>
          </div>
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

.about-page {
  max-width: 800px;
  margin: 0 auto;
}

.about-header {
  text-align: center;
  margin-bottom: 48px;
}

.avatar-wrapper {
  position: relative;
  display: inline-block;
  margin-bottom: 24px;
}

.avatar {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  object-fit: cover;
  border: 4px solid var(--color-surface);
  box-shadow: var(--shadow-glass);
}

.avatar-placeholder {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--color-primary), var(--color-accent));
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 3rem;
  border: 4px solid var(--color-surface);
  box-shadow: var(--shadow-glass);
}

.avatar-glow {
  position: absolute;
  inset: -8px;
  background: linear-gradient(135deg, var(--color-primary), var(--color-accent));
  border-radius: 50%;
  opacity: 0.2;
  animation: pulse 3s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); opacity: 0.2; }
  50% { transform: scale(1.1); opacity: 0.3; }
}

.name {
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 8px;
}

.bio {
  color: var(--color-text-secondary);
  font-size: 1.125rem;
}

.about-content {
  padding: 40px;
  background: var(--color-surface);
  backdrop-filter: blur(var(--blur-amount));
  -webkit-backdrop-filter: blur(var(--blur-amount));
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-glass);
  margin-bottom: 48px;
}

.contact-section {
  padding: 32px;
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
  font-size: 1.125rem;
  font-weight: 600;
  margin-bottom: 24px;
}

.section-title svg {
  color: var(--color-primary);
}

.contact-links {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.contact-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  background: var(--color-bg-secondary);
  border-radius: var(--radius-md);
  color: var(--color-text-secondary);
  font-weight: 500;
  transition: all var(--transition-fast);
}

.contact-item:hover {
  background: rgba(16, 185, 129, 0.1);
  color: var(--color-primary-dark);
}

.contact-icon {
  font-size: 1.25rem;
}

.no-contact {
  color: var(--color-text-muted);
  font-size: 0.875rem;
}

@media (max-width: 768px) {
  .main {
    padding-top: 80px;
  }

  .name {
    font-size: 1.5rem;
  }

  .about-content {
    padding: 24px;
  }

  .contact-links {
    flex-direction: column;
  }

  .contact-item {
    width: 100%;
    justify-content: center;
  }
}

@media (max-width: 480px) {
  .avatar,
  .avatar-placeholder {
    width: 100px;
    height: 100px;
  }

  .avatar-placeholder {
    font-size: 2.5rem;
  }

  .about-content {
    padding: 16px;
  }

  .contact-section {
    padding: 20px;
  }
}
</style>
