<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { Icon } from '@iconify/vue'
import { useAuthStore } from '@/stores/auth'
import { useThemeStore } from '@/stores/theme'

const router = useRouter()
const authStore = useAuthStore()
const themeStore = useThemeStore()

const sidebarCollapsed = ref(false)

const menuItems = [
  { path: '/admin', label: '仪表盘', icon: 'mdi:view-dashboard' },
  { path: '/admin/posts', label: '文章管理', icon: 'mdi:file-document-multiple' },
  { path: '/admin/categories', label: '分类管理', icon: 'mdi:folder' },
  { path: '/admin/tags', label: '标签管理', icon: 'mdi:tag' },
  { path: '/admin/comments', label: '评论管理', icon: 'mdi:comment' },
  { path: '/admin/friend-links', label: '友站链接', icon: 'mdi:link-variant' },
  { path: '/admin/settings', label: '系统设置', icon: 'mdi:cog' },
]

const currentPath = computed(() => router.currentRoute.value.path)

function isActive(path: string) {
  if (path === '/admin') {
    return currentPath.value === '/admin'
  }
  return currentPath.value.startsWith(path)
}

function handleLogout() {
  authStore.logout()
  router.push('/login')
}

themeStore.applyTheme()
</script>

<template>
  <div class="admin-layout" :class="{ 'sidebar-collapsed': sidebarCollapsed }">
    <aside class="sidebar">
      <div class="sidebar-header">
        <router-link to="/admin" class="sidebar-logo">
          <div class="logo-icon">
            <Icon icon="mdi:leaf" />
          </div>
          <span class="logo-text">管理后台</span>
        </router-link>
        <button class="collapse-btn" @click="sidebarCollapsed = !sidebarCollapsed">
          <Icon :icon="sidebarCollapsed ? 'mdi:chevron-right' : 'mdi:chevron-left'" />
        </button>
      </div>

      <nav class="sidebar-nav">
        <router-link
          v-for="item in menuItems"
          :key="item.path"
          :to="item.path"
          class="nav-item"
          :class="{ 'is-active': isActive(item.path) }"
        >
          <Icon :icon="item.icon" class="nav-icon" />
          <span class="nav-label">{{ item.label }}</span>
        </router-link>
      </nav>

      <div class="sidebar-footer">
        <router-link to="/" class="nav-item">
          <Icon icon="mdi:home" class="nav-icon" />
          <span class="nav-label">访问前台</span>
        </router-link>
        <button class="nav-item" @click="handleLogout">
          <Icon icon="mdi:logout" class="nav-icon" />
          <span class="nav-label">退出登录</span>
        </button>
      </div>
    </aside>

    <main class="main-content">
      <header class="topbar">
        <div class="topbar-left">
          <button class="menu-btn" @click="sidebarCollapsed = !sidebarCollapsed">
            <Icon icon="mdi:menu" />
          </button>
        </div>
        <div class="topbar-right">
          <div class="user-info">
            <span class="user-name">{{ authStore.user?.username || '管理员' }}</span>
            <div class="user-avatar">
              <Icon icon="mdi:account" />
            </div>
          </div>
        </div>
      </header>

      <div class="page-content">
        <router-view />
      </div>
    </main>
  </div>
</template>

<style scoped>
.admin-layout {
  display: flex;
  min-height: 100vh;
}

.sidebar {
  position: fixed;
  left: 0;
  top: 0;
  bottom: 0;
  width: 260px;
  background: var(--color-surface);
  backdrop-filter: blur(var(--blur-amount));
  -webkit-backdrop-filter: blur(var(--blur-amount));
  border-right: 1px solid var(--color-border);
  display: flex;
  flex-direction: column;
  z-index: 100;
  transition: width var(--transition-gas);
}

.sidebar-collapsed .sidebar {
  width: 72px;
}

.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px;
  border-bottom: 1px solid var(--color-border);
}

.sidebar-logo {
  display: flex;
  align-items: center;
  gap: 12px;
  color: var(--color-text);
}

.logo-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  background: linear-gradient(135deg, var(--color-primary), var(--color-accent));
  color: white;
  font-size: 1.125rem;
  border-radius: var(--radius-sm);
}

.logo-text {
  font-size: 1rem;
  font-weight: 600;
  white-space: nowrap;
  transition: opacity var(--transition-fast);
}

.sidebar-collapsed .logo-text {
  opacity: 0;
  width: 0;
}

.collapse-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  color: var(--color-text-secondary);
  border-radius: var(--radius-sm);
  transition: all var(--transition-fast);
}

.collapse-btn:hover {
  background: var(--color-bg-secondary);
  color: var(--color-text);
}

.sidebar-collapsed .collapse-btn {
  display: none;
}

.sidebar-nav {
  flex: 1;
  padding: 16px 12px;
  overflow-y: auto;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  color: var(--color-text-secondary);
  font-size: 0.9375rem;
  font-weight: 500;
  border-radius: var(--radius-md);
  margin-bottom: 4px;
  transition: all var(--transition-fast);
  cursor: pointer;
  width: 100%;
  text-align: left;
}

.nav-item:hover {
  background: rgba(16, 185, 129, 0.08);
  color: var(--color-text);
}

.nav-item.is-active {
  background: rgba(16, 185, 129, 0.12);
  color: var(--color-primary-dark);
}

.nav-icon {
  font-size: 1.25rem;
  flex-shrink: 0;
}

.nav-label {
  white-space: nowrap;
  transition: opacity var(--transition-fast);
}

.sidebar-collapsed .nav-label {
  opacity: 0;
  width: 0;
}

.sidebar-footer {
  padding: 12px;
  border-top: 1px solid var(--color-border);
}

.main-content {
  flex: 1;
  margin-left: 260px;
  transition: margin-left var(--transition-gas);
}

.sidebar-collapsed .main-content {
  margin-left: 72px;
}

.topbar {
  position: sticky;
  top: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 24px;
  background: var(--color-surface);
  backdrop-filter: blur(var(--blur-amount));
  -webkit-backdrop-filter: blur(var(--blur-amount));
  border-bottom: 1px solid var(--color-border);
  z-index: 50;
}

.menu-btn {
  display: none;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  color: var(--color-text-secondary);
  border-radius: var(--radius-md);
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-name {
  font-size: 0.9375rem;
  font-weight: 500;
  color: var(--color-text);
}

.user-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  background: linear-gradient(135deg, var(--color-primary), var(--color-accent));
  color: white;
  font-size: 1.125rem;
  border-radius: 50%;
}

.page-content {
  padding: 24px;
}

@media (max-width: 768px) {
  .sidebar {
    transform: translateX(-100%);
  }

  .sidebar-collapsed .sidebar {
    transform: translateX(-100%);
  }

  .admin-layout:not(.sidebar-collapsed) .sidebar {
    transform: translateX(0);
  }

  .main-content {
    margin-left: 0;
  }

  .sidebar-collapsed .main-content {
    margin-left: 0;
  }

  .menu-btn {
    display: flex;
  }
}
</style>
