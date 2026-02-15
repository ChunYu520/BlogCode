import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

export interface Settings {
  siteTitle: string
  siteDescription: string
  siteKeywords: string
  footerText: string
  aboutContent: string
  avatar: string
  nickname: string
  bio: string
  favicon: string
  github: string
  email: string
  wechat: string
  qq: string
}

export const useSettingsStore = defineStore('settings', () => {
  const settings = ref<Settings>({
    siteTitle: '清风博客',
    siteDescription: '一个简单的个人博客',
    siteKeywords: '博客,技术',
    footerText: '© 2024 清风博客',
    aboutContent: '',
    avatar: '',
    nickname: '清风',
    bio: '',
    favicon: '',
    github: '',
    email: '',
    wechat: '',
    qq: '',
  })

  function applySiteMeta() {
    if (settings.value.siteTitle) {
      document.title = settings.value.siteTitle
    }
    if (settings.value.favicon) {
      let link: HTMLLinkElement | null = document.querySelector("link[rel*='icon']")
      if (!link) {
        link = document.createElement('link')
        link.rel = 'icon'
        document.head.appendChild(link)
      }
      link.href = settings.value.favicon
    }
  }

  async function fetchSettings() {
    try {
      const res = await fetch('/api/settings')
      if (res.ok) {
        const data = await res.json()
        settings.value = { ...settings.value, ...data }
        applySiteMeta()
      }
    } catch (error) {
      console.error('获取设置失败:', error)
    }
  }

  watch(() => settings.value.siteTitle, applySiteMeta)
  watch(() => settings.value.favicon, applySiteMeta)

  return {
    settings,
    fetchSettings,
    applySiteMeta,
  }
})
