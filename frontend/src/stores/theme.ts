import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

export type ThemeMode = 'light' | 'dark'
export type ThemeColor = 'green' | 'blue' | 'orange' | 'pink'

export const useThemeStore = defineStore('theme', () => {
  const mode = ref<ThemeMode>(
    (localStorage.getItem('theme-mode') as ThemeMode) || 'light'
  )
  const color = ref<ThemeColor>(
    (localStorage.getItem('theme-color') as ThemeColor) || 'green'
  )

  const colorValues: Record<ThemeColor, { primary: string; primaryLight: string; primaryDark: string }> = {
    green: { primary: '#10b981', primaryLight: '#34d399', primaryDark: '#059669' },
    blue: { primary: '#0ea5e9', primaryLight: '#38bdf8', primaryDark: '#0284c7' },
    orange: { primary: '#f97316', primaryLight: '#fb923c', primaryDark: '#ea580c' },
    pink: { primary: '#ec4899', primaryLight: '#f472b6', primaryDark: '#db2777' },
  }

  function applyTheme() {
    const root = document.documentElement
    const colors = colorValues[color.value]

    if (mode.value === 'dark') {
      root.style.setProperty('--color-bg', '#0f172a')
      root.style.setProperty('--color-bg-secondary', '#1e293b')
      root.style.setProperty('--color-surface', 'rgba(30, 41, 59, 0.8)')
      root.style.setProperty('--color-surface-solid', '#1e293b')
      root.style.setProperty('--color-text', '#f1f5f9')
      root.style.setProperty('--color-text-secondary', '#94a3b8')
      root.style.setProperty('--color-text-muted', '#64748b')
      root.style.setProperty('--color-border', 'rgba(148, 163, 184, 0.1)')
      root.classList.add('dark')
    } else {
      root.style.setProperty('--color-bg', '#f8fafb')
      root.style.setProperty('--color-bg-secondary', '#eef2f5')
      root.style.setProperty('--color-surface', 'rgba(255, 255, 255, 0.7)')
      root.style.setProperty('--color-surface-solid', '#ffffff')
      root.style.setProperty('--color-text', '#1a2a3a')
      root.style.setProperty('--color-text-secondary', '#5a6a7a')
      root.style.setProperty('--color-text-muted', '#8a9aaa')
      root.style.setProperty('--color-border', 'rgba(26, 42, 58, 0.08)')
      root.classList.remove('dark')
    }

    root.style.setProperty('--color-primary', colors.primary)
    root.style.setProperty('--color-primary-light', colors.primaryLight)
    root.style.setProperty('--color-primary-dark', colors.primaryDark)
  }

  async function setMode(newMode: ThemeMode) {
    const root = document.documentElement
    
    if (document.startViewTransition) {
      const transition = document.startViewTransition(() => {
        mode.value = newMode
        localStorage.setItem('theme-mode', newMode)
        applyTheme()
      })
      
      await transition.finished
    } else {
      root.classList.add('theme-transition')
      mode.value = newMode
      localStorage.setItem('theme-mode', newMode)
      applyTheme()
      
      setTimeout(() => {
        root.classList.remove('theme-transition')
      }, 500)
    }
  }

  function setColor(newColor: ThemeColor) {
    color.value = newColor
    localStorage.setItem('theme-color', newColor)
    applyTheme()
  }

  watch([mode, color], applyTheme, { immediate: true })

  return {
    mode,
    color,
    colorValues,
    setMode,
    setColor,
    applyTheme,
  }
})
