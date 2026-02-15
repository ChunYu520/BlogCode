<script setup lang="ts">
import { ref } from 'vue'
import { Icon } from '@iconify/vue'
import { useThemeStore, type ThemeMode, type ThemeColor } from '@/stores/theme'

const themeStore = useThemeStore()
const isOpen = ref(false)

const modes: { value: ThemeMode; label: string; icon: string }[] = [
  { value: 'light', label: '浅色', icon: 'mdi:white-balance-sunny' },
  { value: 'dark', label: '深色', icon: 'mdi:moon-waning-crescent' },
]

const colors: { value: ThemeColor; label: string }[] = [
  { value: 'green', label: '翠绿' },
  { value: 'blue', label: '天蓝' },
  { value: 'orange', label: '暖橙' },
  { value: 'pink', label: '粉红' },
]

async function toggleTheme(newMode: ThemeMode, event: MouseEvent) {
  const button = event.currentTarget as HTMLElement
  const rect = button.getBoundingClientRect()
  const x = rect.left + rect.width / 2
  const y = rect.top + rect.height / 2
  
  const endRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  )
  
  if (document.startViewTransition) {
    const transition = document.startViewTransition(() => {
      themeStore.setMode(newMode)
    })
    
    transition.ready.then(() => {
      const clipPath = [
        `circle(0px at ${x}px ${y}px)`,
        `circle(${endRadius}px at ${x}px ${y}px)`
      ]
      document.documentElement.animate(
        { clipPath: newMode === 'dark' ? clipPath : clipPath.reverse() },
        {
          duration: 500,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          pseudoElement: newMode === 'dark' 
            ? '::view-transition-new(root)' 
            : '::view-transition-old(root)',
        }
      )
    })
  } else {
    themeStore.setMode(newMode)
  }
}
</script>

<template>
  <div class="theme-switcher">
    <button class="trigger" @click="isOpen = !isOpen">
      <Icon :icon="themeStore.mode === 'dark' ? 'mdi:moon-waning-crescent' : 'mdi:white-balance-sunny'" />
    </button>

    <transition name="dropdown">
      <div v-if="isOpen" class="dropdown">
        <div class="dropdown-section">
          <div class="section-title">主题模式</div>
          <div class="mode-options">
            <button
              v-for="m in modes"
              :key="m.value"
              class="mode-btn"
              :class="{ active: themeStore.mode === m.value }"
              @click="toggleTheme(m.value, $event)"
            >
              <Icon :icon="m.icon" />
              <span>{{ m.label }}</span>
            </button>
          </div>
        </div>

        <div class="dropdown-section">
          <div class="section-title">主题颜色</div>
          <div class="color-options">
            <button
              v-for="c in colors"
              :key="c.value"
              class="color-btn"
              :class="{ active: themeStore.color === c.value }"
              :style="{ '--theme-color': themeStore.colorValues[c.value].primary }"
              @click="themeStore.setColor(c.value)"
            >
              <span class="color-dot"></span>
              <span class="color-label">{{ c.label }}</span>
            </button>
          </div>
        </div>
      </div>
    </transition>

    <div v-if="isOpen" class="backdrop" @click="isOpen = false"></div>
  </div>
</template>

<style scoped>
.theme-switcher {
  position: relative;
}

.trigger {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  color: var(--color-text-secondary);
  border-radius: var(--radius-md);
  transition: all var(--transition-fast);
}

.trigger:hover {
  color: var(--color-primary);
  background: rgba(16, 185, 129, 0.08);
}

.dropdown {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  width: 240px;
  padding: 16px;
  background: var(--color-surface);
  backdrop-filter: blur(var(--blur-amount));
  -webkit-backdrop-filter: blur(var(--blur-amount));
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-glass-hover);
  z-index: 100;
}

.dropdown-section {
  margin-bottom: 16px;
}

.dropdown-section:last-child {
  margin-bottom: 0;
}

.section-title {
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--color-text-muted);
  margin-bottom: 12px;
}

.mode-options {
  display: flex;
  gap: 8px;
}

.mode-btn {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 12px;
  background: var(--color-bg-secondary);
  border-radius: var(--radius-md);
  color: var(--color-text-secondary);
  font-size: 0.8125rem;
  transition: all var(--transition-fast);
}

.mode-btn:hover {
  background: rgba(16, 185, 129, 0.1);
  color: var(--color-text);
}

.mode-btn.active {
  background: rgba(16, 185, 129, 0.15);
  color: var(--color-primary);
}

.mode-btn svg {
  font-size: 1.25rem;
}

.color-options {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}

.color-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  background: var(--color-bg-secondary);
  border-radius: var(--radius-md);
  font-size: 0.8125rem;
  color: var(--color-text-secondary);
  transition: all var(--transition-fast);
}

.color-btn:hover {
  background: rgba(16, 185, 129, 0.1);
  color: var(--color-text);
}

.color-btn.active {
  background: rgba(16, 185, 129, 0.15);
  color: var(--color-text);
}

.color-dot {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--theme-color);
}

.backdrop {
  position: fixed;
  inset: 0;
  z-index: 99;
}

.dropdown-enter-active,
.dropdown-leave-active {
  transition: all var(--transition-gas);
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>
