<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { Icon } from '@iconify/vue'
import { useAuthStore } from '@/stores/auth'
import Button from '@/components/Button.vue'
import Input from '@/components/Input.vue'

const router = useRouter()
const authStore = useAuthStore()

const form = ref({
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
  code: '',
})

const step = ref(1)
const loading = ref(false)
const sendingCode = ref(false)
const countdown = ref(0)
const error = ref('')
const codeSent = ref(false)

const canSendCode = computed(() => {
  return form.value.email && countdown.value === 0 && !sendingCode.value
})

async function sendCode() {
  if (!canSendCode.value) return
  
  sendingCode.value = true
  error.value = ''
  
  try {
    const res = await fetch('/api/auth/send-code', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: form.value.email }),
    })
    
    const data = await res.json()
    
    if (res.ok) {
      codeSent.value = true
      countdown.value = 60
      const timer = setInterval(() => {
        countdown.value--
        if (countdown.value <= 0) {
          clearInterval(timer)
        }
      }, 1000)
    } else {
      error.value = data.error || '发送验证码失败'
    }
  } catch (err) {
    error.value = '网络错误'
  } finally {
    sendingCode.value = false
  }
}

async function handleRegister() {
  if (form.value.password !== form.value.confirmPassword) {
    error.value = '两次输入的密码不一致'
    return
  }
  
  if (form.value.password.length < 6) {
    error.value = '密码至少6个字符'
    return
  }
  
  loading.value = true
  error.value = ''
  
  try {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: form.value.username,
        email: form.value.email,
        password: form.value.password,
        code: form.value.code,
      }),
    })
    
    const data = await res.json()
    
    if (res.ok) {
      authStore.setToken(data.token)
      authStore.setUser(data.user)
      router.push('/')
    } else {
      error.value = data.error || '注册失败'
    }
  } catch (err) {
    error.value = '网络错误'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="register-page">
    <div class="register-bg">
      <div class="bg-shape bg-shape-1"></div>
      <div class="bg-shape bg-shape-2"></div>
    </div>

    <div class="register-card">
      <div class="register-header">
        <div class="register-icon">
          <Icon icon="mdi:account-plus" />
        </div>
        <h1 class="register-title">注册账号</h1>
        <p class="register-desc">加入我们，开启您的博客之旅</p>
      </div>

      <form class="register-form" @submit.prevent="handleRegister">
        <div class="form-group">
          <label class="form-label">
            <Icon icon="mdi:account" />
            用户名
          </label>
          <input
            v-model="form.username"
            type="text"
            class="form-input"
            placeholder="3-20个字符"
          />
        </div>

        <div class="form-group">
          <label class="form-label">
            <Icon icon="mdi:email" />
            邮箱
          </label>
          <div class="input-with-btn">
            <input
              v-model="form.email"
              type="email"
              class="form-input"
              placeholder="your@email.com"
            />
            <button
              type="button"
              class="send-btn"
              :disabled="!canSendCode"
              @click="sendCode"
            >
              <Icon v-if="sendingCode" icon="mdi:loading" class="spin" />
              <template v-else-if="countdown > 0">{{ countdown }}s</template>
              <template v-else>发送验证码</template>
            </button>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">
            <Icon icon="mdi:shield-check" />
            验证码
          </label>
          <input
            v-model="form.code"
            type="text"
            class="form-input"
            placeholder="请输入6位验证码"
            maxlength="6"
          />
          <p v-if="codeSent" class="form-hint">
            <Icon icon="mdi:check-circle" />
            验证码已发送到您的邮箱
          </p>
        </div>

        <div class="form-group">
          <label class="form-label">
            <Icon icon="mdi:lock" />
            密码
          </label>
          <input
            v-model="form.password"
            type="password"
            class="form-input"
            placeholder="至少6个字符"
          />
        </div>

        <div class="form-group">
          <label class="form-label">
            <Icon icon="mdi:lock-check" />
            确认密码
          </label>
          <input
            v-model="form.confirmPassword"
            type="password"
            class="form-input"
            placeholder="再次输入密码"
          />
        </div>

        <transition name="fade">
          <div v-if="error" class="error-message">
            <Icon icon="mdi:alert-circle" />
            {{ error }}
          </div>
        </transition>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          :loading="loading"
          class="register-btn"
        >
          注册
        </Button>
      </form>

      <div class="register-footer">
        <router-link to="/login" class="footer-link">
          已有账号？立即登录
        </router-link>
        <router-link to="/" class="back-link">
          <Icon icon="mdi:arrow-left" />
          返回首页
        </router-link>
      </div>
    </div>
  </div>
</template>

<style scoped>
.register-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  position: relative;
  overflow: hidden;
}

.register-bg {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.bg-shape {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.4;
  animation: float 20s ease-in-out infinite;
}

.bg-shape-1 {
  width: 400px;
  height: 400px;
  background: linear-gradient(135deg, var(--color-primary), var(--color-accent));
  top: -100px;
  right: -100px;
}

.bg-shape-2 {
  width: 300px;
  height: 300px;
  background: linear-gradient(135deg, var(--color-accent), #f0fdfa);
  bottom: -50px;
  left: -50px;
  animation-delay: -5s;
}

@keyframes float {
  0%, 100% { transform: translate(0, 0) scale(1); }
  50% { transform: translate(30px, -30px) scale(1.1); }
}

.register-card {
  position: relative;
  width: 100%;
  max-width: 420px;
  padding: 40px;
  background: var(--color-surface);
  backdrop-filter: blur(var(--blur-amount));
  -webkit-backdrop-filter: blur(var(--blur-amount));
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-glass);
}

.register-header {
  text-align: center;
  margin-bottom: 28px;
}

.register-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  background: linear-gradient(135deg, var(--color-primary), var(--color-accent));
  color: white;
  font-size: 1.5rem;
  border-radius: var(--radius-lg);
  margin-bottom: 16px;
}

.register-title {
  font-size: 1.375rem;
  font-weight: 700;
  margin-bottom: 6px;
}

.register-desc {
  color: var(--color-text-secondary);
  font-size: 0.875rem;
}

.register-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.8125rem;
  font-weight: 500;
  color: var(--color-text-secondary);
}

.form-label svg {
  font-size: 0.9375rem;
  color: var(--color-primary);
}

.form-input {
  width: 100%;
  padding: 12px 16px;
  font-size: 0.9375rem;
  background: var(--color-bg-secondary);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  color: var(--color-text);
  transition: all var(--transition-fast);
}

.form-input:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
  background: var(--color-surface);
}

.form-input::placeholder {
  color: var(--color-text-muted);
}

.input-with-btn {
  display: flex;
  gap: 8px;
}

.input-with-btn .form-input {
  flex: 1;
}

.send-btn {
  flex-shrink: 0;
  padding: 0 16px;
  font-size: 0.8125rem;
  font-weight: 500;
  color: var(--color-primary);
  background: rgba(16, 185, 129, 0.1);
  border-radius: var(--radius-md);
  transition: all var(--transition-fast);
}

.send-btn:hover:not(:disabled) {
  background: rgba(16, 185, 129, 0.2);
}

.send-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.form-hint {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 0.75rem;
  color: var(--color-primary);
}

.error-message {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background: rgba(239, 68, 68, 0.1);
  color: #dc2626;
  font-size: 0.8125rem;
  border-radius: var(--radius-md);
}

.register-btn {
  width: 100%;
  margin-top: 8px;
}

.register-footer {
  margin-top: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.footer-link {
  color: var(--color-primary);
  font-size: 0.875rem;
  font-weight: 500;
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--color-text-secondary);
  font-size: 0.875rem;
}

.back-link:hover {
  color: var(--color-primary);
}

.spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity var(--transition-fast);
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@media (max-width: 480px) {
  .register-card {
    padding: 28px 20px;
  }

  .input-with-btn {
    flex-direction: column;
  }

  .send-btn {
    padding: 12px 16px;
  }
}
</style>
