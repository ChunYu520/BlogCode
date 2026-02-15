<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Icon } from '@iconify/vue'
import Button from '@/components/Button.vue'
import Input from '@/components/Input.vue'
import Textarea from '@/components/Textarea.vue'
import { useSettingsStore } from '@/stores/settings'

const settingsStore = useSettingsStore()

const settings = ref({
  siteTitle: '',
  siteDescription: '',
  siteKeywords: '',
  footerText: '',
  aboutContent: '',
  avatar: '',
  nickname: '',
  bio: '',
  favicon: '',
  github: '',
  email: '',
  wechat: '',
  qq: '',
})

const passwordForm = ref({
  oldPassword: '',
  newPassword: '',
  confirmPassword: '',
})

const loading = ref(true)
const saving = ref(false)
const passwordSaving = ref(false)
const message = ref('')
const passwordMessage = ref('')

async function fetchSettings() {
  loading.value = true
  try {
    const res = await fetch('/api/admin/settings', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    })
    if (res.ok) {
      const data = await res.json()
      settings.value = {
        siteTitle: data.siteTitle || '',
        siteDescription: data.siteDescription || '',
        siteKeywords: data.siteKeywords || '',
        footerText: data.footerText || '',
        aboutContent: data.aboutContent || '',
        avatar: data.avatar || '',
        nickname: data.nickname || '',
        bio: data.bio || '',
        favicon: data.favicon || '',
        github: data.github || '',
        email: data.email || '',
        wechat: data.wechat || '',
        qq: data.qq || '',
      }
    }
  } catch (error) {
    console.error('获取设置失败:', error)
  } finally {
    loading.value = false
  }
}

async function saveSettings() {
  saving.value = true
  message.value = ''
  
  try {
    const res = await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      body: JSON.stringify(settings.value),
    })
    
    if (res.ok) {
      message.value = '保存成功'
      settingsStore.settings = { ...settingsStore.settings, ...settings.value }
      settingsStore.applySiteMeta()
      setTimeout(() => { message.value = '' }, 3000)
    }
  } catch (error) {
    console.error('保存设置失败:', error)
    message.value = '保存失败'
  } finally {
    saving.value = false
  }
}

async function changePassword() {
  if (passwordForm.value.newPassword !== passwordForm.value.confirmPassword) {
    passwordMessage.value = '两次输入的密码不一致'
    return
  }
  
  if (passwordForm.value.newPassword.length < 6) {
    passwordMessage.value = '新密码至少6位'
    return
  }
  
  passwordSaving.value = true
  passwordMessage.value = ''
  
  try {
    const res = await fetch('/api/admin/password', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      body: JSON.stringify({
        oldPassword: passwordForm.value.oldPassword,
        newPassword: passwordForm.value.newPassword,
      }),
    })
    
    const data = await res.json()
    
    if (res.ok) {
      passwordMessage.value = '密码修改成功'
      passwordForm.value = { oldPassword: '', newPassword: '', confirmPassword: '' }
    } else {
      passwordMessage.value = data.error || '修改失败'
    }
  } catch (error) {
    console.error('修改密码失败:', error)
    passwordMessage.value = '修改失败'
  } finally {
    passwordSaving.value = false
  }
  
  setTimeout(() => { passwordMessage.value = '' }, 3000)
}

async function handleImageUpload(event: Event, field: 'avatar' | 'favicon') {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  const formData = new FormData()
  formData.append('file', file)

  try {
    const res = await fetch('/api/admin/upload', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      body: formData,
    })

    if (res.ok) {
      const data = await res.json()
      settings.value[field] = data.url
    }
  } catch (error) {
    console.error('上传失败:', error)
  }
}

onMounted(fetchSettings)
</script>

<template>
  <div class="settings-page">
    <h1 class="page-title">系统设置</h1>

    <div v-if="loading" class="loading">
      <Icon icon="mdi:loading" class="spin" />
      加载中...
    </div>

    <div v-else class="settings-grid">
      <div class="settings-card">
        <h2 class="card-title">
          <Icon icon="mdi:account-circle" />
          个人资料
        </h2>
        
        <form class="settings-form" @submit.prevent="saveSettings">
          <div class="form-row">
            <div class="avatar-upload">
              <div class="avatar-preview" :style="{ backgroundImage: settings.avatar ? `url(${settings.avatar})` : 'none' }">
                <Icon v-if="!settings.avatar" icon="mdi:account" class="placeholder-icon" />
              </div>
              <label class="upload-btn">
                <Icon icon="mdi:camera" />
                <span>更换头像</span>
                <input type="file" accept="image/*" hidden @change="handleImageUpload($event, 'avatar')" />
              </label>
            </div>
            
            <div class="form-fields">
              <div class="form-group">
                <label class="form-label">昵称</label>
                <Input v-model="settings.nickname" placeholder="显示在网站的昵称" />
              </div>
              
              <div class="form-group">
                <label class="form-label">个人简介</label>
                <Textarea
                  v-model="settings.bio"
                  placeholder="一句话介绍自己"
                  :rows="3"
                />
              </div>
            </div>
          </div>
          
          <div class="form-actions">
            <transition name="fade">
              <span v-if="message" class="message">{{ message }}</span>
            </transition>
            <Button type="submit" variant="primary" :loading="saving">
              保存设置
            </Button>
          </div>
        </form>
      </div>

      <div class="settings-card">
        <h2 class="card-title">
          <Icon icon="mdi:link-variant" />
          联系方式
        </h2>
        
        <form class="settings-form" @submit.prevent="saveSettings">
          <div class="form-row two-col">
            <div class="form-group">
              <label class="form-label">
                <Icon icon="mdi:github" class="label-icon" />
                GitHub
              </label>
              <Input v-model="settings.github" placeholder="GitHub 用户名或链接" />
            </div>
            
            <div class="form-group">
              <label class="form-label">
                <Icon icon="mdi:email" class="label-icon" />
                邮箱
              </label>
              <Input v-model="settings.email" placeholder="联系邮箱" type="email" />
            </div>
          </div>
          
          <div class="form-row two-col">
            <div class="form-group">
              <label class="form-label">
                <Icon icon="mdi:wechat" class="label-icon" />
                微信
              </label>
              <Input v-model="settings.wechat" placeholder="微信号" />
            </div>
            
            <div class="form-group">
              <label class="form-label">
                <Icon icon="mdi:qqchat" class="label-icon" />
                QQ
              </label>
              <Input v-model="settings.qq" placeholder="QQ号" />
            </div>
          </div>
          
          <div class="form-actions">
            <transition name="fade">
              <span v-if="message" class="message">{{ message }}</span>
            </transition>
            <Button type="submit" variant="primary" :loading="saving">
              保存设置
            </Button>
          </div>
        </form>
      </div>

      <div class="settings-card">
        <h2 class="card-title">
          <Icon icon="mdi:web" />
          网站设置
        </h2>
        
        <form class="settings-form" @submit.prevent="saveSettings">
          <div class="form-row">
            <div class="favicon-upload">
              <div class="favicon-preview" :style="{ backgroundImage: settings.favicon ? `url(${settings.favicon})` : 'none' }">
                <Icon v-if="!settings.favicon" icon="mdi:image" class="placeholder-icon" />
              </div>
              <label class="upload-btn small">
                <Icon icon="mdi:upload" />
                <span>上传图标</span>
                <input type="file" accept="image/*" hidden @change="handleImageUpload($event, 'favicon')" />
              </label>
            </div>
            
            <div class="form-fields">
              <div class="form-group">
                <label class="form-label">网站标题</label>
                <Input v-model="settings.siteTitle" placeholder="网站标题" />
              </div>
            </div>
          </div>
          
          <div class="form-group">
            <label class="form-label">网站描述</label>
            <Input v-model="settings.siteDescription" placeholder="网站描述" />
          </div>
          
          <div class="form-group">
            <label class="form-label">SEO 关键词</label>
            <Input v-model="settings.siteKeywords" placeholder="关键词，用逗号分隔" />
          </div>
          
          <div class="form-group">
            <label class="form-label">页脚文字</label>
            <Input v-model="settings.footerText" placeholder="页脚版权信息" />
          </div>
          
          <div class="form-group">
            <label class="form-label">关于页面内容 (Markdown)</label>
            <Textarea
              v-model="settings.aboutContent"
              placeholder="使用 Markdown 格式编写关于页面内容"
              :rows="6"
            />
          </div>
          
          <div class="form-actions">
            <transition name="fade">
              <span v-if="message" class="message">{{ message }}</span>
            </transition>
            <Button type="submit" variant="primary" :loading="saving">
              保存设置
            </Button>
          </div>
        </form>
      </div>

      <div class="settings-card">
        <h2 class="card-title">
          <Icon icon="mdi:shield-lock" />
          修改密码
        </h2>
        
        <form class="settings-form" @submit.prevent="changePassword">
          <div class="form-group">
            <label class="form-label">当前密码</label>
            <Input
              v-model="passwordForm.oldPassword"
              type="password"
              placeholder="当前密码"
            />
          </div>
          
          <div class="form-group">
            <label class="form-label">新密码</label>
            <Input
              v-model="passwordForm.newPassword"
              type="password"
              placeholder="新密码（至少6位）"
            />
          </div>
          
          <div class="form-group">
            <label class="form-label">确认新密码</label>
            <Input
              v-model="passwordForm.confirmPassword"
              type="password"
              placeholder="再次输入新密码"
            />
          </div>
          
          <div class="form-actions">
            <transition name="fade">
              <span v-if="passwordMessage" class="message">{{ passwordMessage }}</span>
            </transition>
            <Button type="submit" variant="primary" :loading="passwordSaving">
              修改密码
            </Button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<style scoped>
.settings-page {
  max-width: 800px;
}

.page-title {
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 24px;
}

.loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 60px;
  color: var(--color-text-muted);
}

.spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.settings-grid {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.settings-card {
  padding: 24px;
  background: var(--color-surface);
  backdrop-filter: blur(var(--blur-amount));
  -webkit-backdrop-filter: blur(var(--blur-amount));
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
}

.card-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 1rem;
  font-weight: 600;
  margin-bottom: 24px;
}

.card-title svg {
  color: var(--color-primary);
}

.settings-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-row {
  display: flex;
  gap: 24px;
  align-items: flex-start;
}

.form-row.two-col {
  gap: 16px;
}

.form-row.two-col .form-group {
  flex: 1;
}

.avatar-upload,
.favicon-upload {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}

.avatar-preview {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  background: var(--color-bg-secondary);
  background-size: cover;
  background-position: center;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid var(--color-border);
  transition: all var(--transition-gas);
}

.avatar-preview:hover {
  border-color: var(--color-primary);
}

.favicon-preview {
  width: 48px;
  height: 48px;
  border-radius: var(--radius-md);
  background: var(--color-bg-secondary);
  background-size: cover;
  background-position: center;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid var(--color-border);
  transition: all var(--transition-gas);
}

.favicon-preview:hover {
  border-color: var(--color-primary);
}

.placeholder-icon {
  font-size: 2rem;
  color: var(--color-text-muted);
}

.favicon-preview .placeholder-icon {
  font-size: 1.25rem;
}

.upload-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  background: var(--color-bg-secondary);
  border-radius: var(--radius-md);
  font-size: 0.8125rem;
  color: var(--color-text-secondary);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.upload-btn:hover {
  background: rgba(16, 185, 129, 0.1);
  color: var(--color-primary);
}

.upload-btn.small {
  padding: 6px 12px;
  font-size: 0.75rem;
}

.form-fields {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--color-text-secondary);
}

.label-icon {
  font-size: 1rem;
  color: var(--color-primary);
}

.form-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 16px;
  margin-top: 8px;
}

.message {
  font-size: 0.875rem;
  color: var(--color-primary);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity var(--transition-fast);
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@media (max-width: 640px) {
  .form-row {
    flex-direction: column;
    align-items: center;
  }
  
  .form-row.two-col {
    align-items: stretch;
  }
  
  .form-fields {
    width: 100%;
  }
}
</style>
