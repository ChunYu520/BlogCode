<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { Icon } from '@iconify/vue'
import { useSettingsStore } from '@/stores/settings'
import { useAuthStore } from '@/stores/auth'
import ThemeSwitcher from '@/components/ThemeSwitcher.vue'

const router = useRouter()
const route = useRoute()
const settingsStore = useSettingsStore()
const authStore = useAuthStore()

const searchQuery = ref('')
const isSearchOpen = ref(false)
const isScrolled = ref(false)
const isMobileMenuOpen = ref(false)

const navItems = [
  { path: '/', label: '首页', icon: 'mdi:home' },
  { path: '/archives', label: '归档', icon: 'mdi:archive' },
  { path: '/about', label: '关于', icon: 'mdi:account' },
]

function handleSearch() {
  if (searchQuery.value.trim()) {
    router.push({ name: 'Search', query: { q: searchQuery.value.trim() } })
    searchQuery.value = ''
    isSearchOpen.value = false
    isMobileMenuOpen.value = false
  }
}

function handleScroll() {
  isScrolled.value = window.scrollY > 20
}

function closeMobileMenu() {
  isMobileMenuOpen.value = false
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll)
  settingsStore.fetchSettings()
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})

const isActive = (path: string) => {
  if (path === '/') return route.path === '/'
  return route.path.startsWith(path)
}
</script>

<template>
  <header class="header" :class="{ 'is-scrolled': isScrolled }">
    <div class="header-inner">
      <router-link to="/" class="header-logo" @click="closeMobileMenu">
        <div class="logo-icon" :style="settingsStore.settings.avatar ? { backgroundImage: `url(${settingsStore.settings.avatar})`, backgroundSize: 'cover' } : {}">
          <Icon v-if="!settingsStore.settings.avatar" icon="mdi:leaf" />
        </div>
        <span class="logo-text">{{ settingsStore.settings.siteTitle }}</span>
      </router-link>

      <nav class="header-nav">
        <router-link
          v-for="item in navItems"
          :key="item.path"
          :to="item.path"
          class="nav-item"
          :class="{ 'is-active': isActive(item.path) }"
        >
          <Icon :icon="item.icon" class="nav-icon" />
          <span>{{ item.label }}</span>
        </router-link>
      </nav>

      <div class="header-actions">
        <transition name="search">
          <div v-if="isSearchOpen" class="search-box">
            <input
              v-model="searchQuery"
              type="text"
              placeholder="搜索文章..."
              class="search-input"
              @keyup.enter="handleSearch"
              @keyup.esc="isSearchOpen = false"
            />
          </div>
        </transition>
        
        <button class="action-btn" @click="isSearchOpen = !isSearchOpen">
          <Icon :icon="isSearchOpen ? 'mdi:close' : 'mdi:magnify'" />
        </button>

        <ThemeSwitcher />

        <template v-if="authStore.isAuthenticated">
          <router-link to="/admin" class="action-btn desktop-only">
            <Icon icon="mdi:cog" />
          </router-link>
        </template>
        <template v-else>
          <router-link to="/login" class="action-btn desktop-only">
            <Icon icon="mdi:login" />
          </router-link>
          <router-link to="/register" class="register-btn desktop-only">
            注册
          </router-link>
        </template>

        <button class="mobile-menu-btn" @click="isMobileMenuOpen = !isMobileMenuOpen">
          <Icon :icon="isMobileMenuOpen ? 'mdi:close' : 'mdi:menu'" />
        </button>
      </div>
    </div>

    <transition name="mobile-menu">
      <div v-if="isMobileMenuOpen" class="mobile-menu">
        <nav class="mobile-nav">
          <router-link
            v-for="item in navItems"
            :key="item.path"
            :to="item.path"
            class="mobile-nav-item"
            :class="{ 'is-active': isActive(item.path) }"
            @click="closeMobileMenu"
          >
            <Icon :icon="item.icon" class="mobile-nav-icon" />
            <span>{{ item.label }}</span>
          </router-link>
        </nav>

        <div class="mobile-actions">
          <template v-if="authStore.isAuthenticated">
            <router-link to="/admin" class="mobile-action-btn" @click="closeMobileMenu">
              <Icon icon="mdi:cog" />
              <span>管理后台</span>
            </router-link>
          </template>
          <template v-else>
            <router-link to="/login" class="mobile-action-btn" @click="closeMobileMenu">
              <Icon icon="mdi:login" />
              <span>登录</span>
            </router-link>
            <router-link to="/register" class="mobile-action-btn primary" @click="closeMobileMenu">
              <Icon icon="mdi:account-plus" />
              <span>注册</span>
            </router-link>
          </template>
        </div>
      </div>
    </transition>

    <div v-if="isMobileMenuOpen" class="mobile-backdrop" @click="closeMobileMenu"></div>
  </header>
</template>

<style scoped>
.header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  padding: 16px 0;
  transition: all var(--transition-gas);
}

.header.is-scrolled {
  background: var(--color-surface);
  backdrop-filter: blur(var(--blur-amount));
  -webkit-backdrop-filter: blur(var(--blur-amount));
  border-bottom: 1px solid var(--color-border);
  padding: 12px 0;
}

.header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 24px;
}

.header-logo {
  display: flex;
  align-items: center;
  gap: 12px;
  color: var(--color-text);
  transition: opacity var(--transition-fast);
}

.header-logo:hover {
  opacity: 0.8;
}

.logo-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, var(--color-primary), var(--color-accent));
  border-radius: 50%;
  color: white;
  font-size: 1.25rem;
  transition: all var(--transition-gas);
}

.logo-text {
  font-size: 1.25rem;
  font-weight: 600;
  letter-spacing: -0.02em;
}

.header-nav {
  display: flex;
  align-items: center;
  gap: 8px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 16px;
  color: var(--color-text-secondary);
  font-size: 0.9375rem;
  font-weight: 500;
  border-radius: var(--radius-md);
  transition: all var(--transition-fast);
}

.nav-item:hover {
  color: var(--color-text);
  background: rgba(16, 185, 129, 0.08);
}

.nav-item.is-active {
  color: var(--color-primary);
  background: rgba(16, 185, 129, 0.1);
}

.nav-icon {
  font-size: 1.1rem;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.search-box {
  overflow: hidden;
}

.search-input {
  width: 200px;
  padding: 10px 16px;
  background: var(--color-surface);
  backdrop-filter: blur(var(--blur-amount));
  -webkit-backdrop-filter: blur(var(--blur-amount));
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: 0.875rem;
  color: var(--color-text);
  transition: all var(--transition-fast);
}

.search-input:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
}

.search-enter-active,
.search-leave-active {
  transition: all var(--transition-gas);
}

.search-enter-from,
.search-leave-to {
  width: 0;
  opacity: 0;
}

.action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  color: var(--color-text-secondary);
  border-radius: var(--radius-md);
  transition: all var(--transition-fast);
}

.action-btn:hover {
  color: var(--color-primary);
  background: rgba(16, 185, 129, 0.08);
}

.register-btn {
  padding: 10px 20px;
  font-size: 0.875rem;
  font-weight: 500;
  color: white;
  background: linear-gradient(135deg, var(--color-primary), var(--color-primary-dark));
  border-radius: var(--radius-md);
  transition: all var(--transition-gas);
}

.register-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(16, 185, 129, 0.3);
}

.mobile-menu-btn {
  display: none;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  color: var(--color-text-secondary);
  border-radius: var(--radius-md);
  transition: all var(--transition-fast);
}

.mobile-menu-btn:hover {
  color: var(--color-primary);
  background: rgba(16, 185, 129, 0.08);
}

.mobile-menu {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: var(--color-surface);
  backdrop-filter: blur(var(--blur-amount));
  -webkit-backdrop-filter: blur(var(--blur-amount));
  border-bottom: 1px solid var(--color-border);
  padding: 16px 24px 24px;
  z-index: 99;
}

.mobile-nav {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 16px;
}

.mobile-nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  color: var(--color-text-secondary);
  font-size: 1rem;
  font-weight: 500;
  border-radius: var(--radius-md);
  transition: all var(--transition-fast);
}

.mobile-nav-item:hover,
.mobile-nav-item.is-active {
  color: var(--color-primary);
  background: rgba(16, 185, 129, 0.1);
}

.mobile-nav-icon {
  font-size: 1.25rem;
}

.mobile-actions {
  display: flex;
  gap: 12px;
  padding-top: 16px;
  border-top: 1px solid var(--color-border);
}

.mobile-action-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 16px;
  background: var(--color-bg-secondary);
  border-radius: var(--radius-md);
  color: var(--color-text-secondary);
  font-weight: 500;
  transition: all var(--transition-fast);
}

.mobile-action-btn:hover {
  background: rgba(16, 185, 129, 0.1);
  color: var(--color-primary);
}

.mobile-action-btn.primary {
  background: linear-gradient(135deg, var(--color-primary), var(--color-primary-dark));
  color: white;
}

.mobile-action-btn.primary:hover {
  opacity: 0.9;
}

.mobile-backdrop {
  position: fixed;
  inset: 0;
  z-index: 98;
}

.mobile-menu-enter-active,
.mobile-menu-leave-active {
  transition: all var(--transition-gas);
}

.mobile-menu-enter-from,
.mobile-menu-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

.desktop-only {
  display: flex;
}

@media (max-width: 768px) {
  .header-nav {
    display: none;
  }

  .logo-text {
    display: none;
  }

  .search-input {
    width: 140px;
  }

  .desktop-only {
    display: none;
  }

  .mobile-menu-btn {
    display: flex;
  }
}

@media (max-width: 480px) {
  .search-input {
    width: 120px;
  }

  .search-box {
    display: none;
  }

  .is-search-open .search-box {
    display: block;
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    padding: 16px;
    background: var(--color-surface);
    border-bottom: 1px solid var(--color-border);
  }

  .is-search-open .search-input {
    width: 100%;
  }
}
</style>
