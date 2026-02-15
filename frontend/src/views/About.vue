<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { Icon } from '@iconify/vue'
import MarkdownIt from 'markdown-it'
import Header from '@/components/Header.vue'
import Footer from '@/components/Footer.vue'
import BackTop from '@/components/BackTop.vue'
import { useSettingsStore } from '@/stores/settings'

const settingsStore = useSettingsStore()
const md = new MarkdownIt()

const renderedContent = computed(() => {
  return md.render(settingsStore.settings.aboutContent || '')
})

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
                src="https://picsum.photos/seed/avatar/200/200"
                alt="头像"
                class="avatar"
              />
              <div class="avatar-glow"></div>
            </div>
            <h1 class="name">清风</h1>
            <p class="bio">热爱编程，热爱生活</p>
          </div>

          <div class="about-content prose" v-html="renderedContent"></div>

          <div class="about-illustration">
            <img
              src="https://undraw.co/api/illustrations/svg?components=developer-activity"
              alt="开发者插画"
              class="illustration"
            />
          </div>

          <div class="contact-section">
            <h2 class="section-title">
              <Icon icon="mdi:link-variant" />
              联系我
            </h2>
            <div class="contact-links">
              <a href="https://github.com" target="_blank" rel="noopener" class="contact-item">
                <Icon icon="mdi:github" class="contact-icon" />
                <span>GitHub</span>
              </a>
              <a href="mailto:hello@example.com" class="contact-item">
                <Icon icon="mdi:email" class="contact-icon" />
                <span>Email</span>
              </a>
              <a href="#" class="contact-item">
                <Icon icon="mdi:twitter" class="contact-icon" />
                <span>Twitter</span>
              </a>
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

.about-illustration {
  display: flex;
  justify-content: center;
  margin-bottom: 48px;
}

.illustration {
  max-width: 400px;
  height: auto;
  opacity: 0.9;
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

@media (max-width: 768px) {
  .name {
    font-size: 1.5rem;
  }

  .about-content {
    padding: 24px;
  }

  .contact-links {
    flex-direction: column;
  }
}
</style>
