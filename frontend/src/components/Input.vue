<script setup lang="ts">
import { ref, computed } from 'vue'

const props = defineProps<{
  modelValue?: string
  type?: string
  placeholder?: string
  disabled?: boolean
  error?: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const isFocused = ref(false)
const inputRef = ref<HTMLInputElement | null>(null)

const inputClasses = computed(() => [
  'input-wrapper',
  { 'is-focused': isFocused.value, 'has-error': props.error }
])

function handleInput(event: Event) {
  emit('update:modelValue', (event.target as HTMLInputElement).value)
}

function focus() {
  inputRef.value?.focus()
}

defineExpose({ focus })
</script>

<template>
  <div :class="inputClasses">
    <div class="input-glow"></div>
    <input
      ref="inputRef"
      :type="type || 'text'"
      :value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      class="input-field"
      @input="handleInput"
      @focus="isFocused = true"
      @blur="isFocused = false"
    />
    <transition name="fade">
      <span v-if="error" class="input-error">{{ error }}</span>
    </transition>
  </div>
</template>

<style scoped>
.input-wrapper {
  position: relative;
}

.input-glow {
  position: absolute;
  inset: -2px;
  background: linear-gradient(135deg, var(--color-primary), var(--color-accent));
  border-radius: calc(var(--radius-md) + 2px);
  opacity: 0;
  transition: opacity var(--transition-fast);
  pointer-events: none;
}

.is-focused .input-glow {
  opacity: 0.15;
}

.input-field {
  position: relative;
  width: 100%;
  padding: 14px 18px;
  font-size: 0.9375rem;
  background: var(--color-surface);
  backdrop-filter: blur(var(--blur-amount));
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  color: var(--color-text);
  transition: all var(--transition-fast);
}

.input-field::placeholder {
  color: var(--color-text-muted);
}

.input-field:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
}

.is-focused .input-field {
  border-color: var(--color-primary);
}

.has-error .input-field {
  border-color: #ef4444;
}

.has-error .input-field:focus {
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
}

.input-error {
  display: block;
  margin-top: 6px;
  font-size: 0.8125rem;
  color: #ef4444;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity var(--transition-fast);
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
