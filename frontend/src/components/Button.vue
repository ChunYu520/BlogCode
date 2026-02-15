<script setup lang="ts">
import { computed } from 'vue'
import { Icon } from '@iconify/vue'

const props = defineProps<{
  icon?: string
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
  disabled?: boolean
  to?: string
  href?: string
}>()

const emit = defineEmits<{
  click: [event: MouseEvent]
}>()

const componentTag = computed(() => {
  if (props.to) return 'router-link'
  if (props.href) return 'a'
  return 'button'
})

const classes = computed(() => [
  'btn',
  `btn-${props.variant || 'primary'}`,
  `btn-${props.size || 'md'}`,
  { 'is-loading': props.loading, 'is-disabled': props.disabled }
])
</script>

<template>
  <component
    :is="componentTag"
    :to="to"
    :href="href"
    :class="classes"
    :disabled="disabled || loading"
    @click="emit('click', $event)"
  >
    <span class="btn-ripple"></span>
    <span v-if="loading" class="btn-spinner">
      <Icon icon="mdi:loading" />
    </span>
    <Icon v-else-if="icon" :icon="icon" class="btn-icon" />
    <span class="btn-content">
      <slot />
    </span>
  </component>
</template>

<style scoped>
.btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-family: var(--font-sans);
  font-weight: 500;
  border: none;
  cursor: pointer;
  overflow: hidden;
  transition: all var(--transition-gas);
}

.btn:active {
  transform: scale(0.98);
}

.btn-md {
  padding: 12px 24px;
  font-size: 0.9375rem;
  border-radius: var(--radius-md);
}

.btn-sm {
  padding: 8px 16px;
  font-size: 0.875rem;
  border-radius: var(--radius-sm);
}

.btn-lg {
  padding: 16px 32px;
  font-size: 1rem;
  border-radius: var(--radius-lg);
}

.btn-primary {
  background: linear-gradient(135deg, var(--color-primary), var(--color-primary-dark));
  color: white;
  box-shadow: 0 4px 16px rgba(16, 185, 129, 0.3);
}

.btn-primary:hover:not(:disabled) {
  box-shadow: 0 6px 24px rgba(16, 185, 129, 0.4);
  transform: translateY(-2px);
}

.btn-secondary {
  background: var(--color-surface);
  backdrop-filter: blur(var(--blur-amount));
  color: var(--color-text);
  border: 1px solid var(--color-border);
  box-shadow: var(--shadow-glass);
}

.btn-secondary:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.9);
  border-color: var(--color-primary);
}

.btn-ghost {
  background: transparent;
  color: var(--color-text-secondary);
}

.btn-ghost:hover:not(:disabled) {
  color: var(--color-primary);
  background: rgba(16, 185, 129, 0.08);
}

.btn-danger {
  background: linear-gradient(135deg, #ef4444, #dc2626);
  color: white;
  box-shadow: 0 4px 16px rgba(239, 68, 68, 0.3);
}

.btn-danger:hover:not(:disabled) {
  box-shadow: 0 6px 24px rgba(239, 68, 68, 0.4);
  transform: translateY(-2px);
}

.btn-ripple {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 0;
  height: 0;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  transform: translate(-50%, -50%);
  pointer-events: none;
}

.btn:active .btn-ripple {
  animation: ripple 0.6s ease-out;
}

@keyframes ripple {
  to {
    width: 300px;
    height: 300px;
    opacity: 0;
  }
}

.btn-spinner {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.btn-icon {
  font-size: 1.2em;
}

.btn-content {
  position: relative;
}

.is-loading .btn-content {
  opacity: 0.7;
}

.is-disabled {
  opacity: 0.5;
  cursor: not-allowed;
  pointer-events: none;
}
</style>
