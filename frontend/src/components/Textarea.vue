<script setup lang="ts">
import { ref, computed } from 'vue'

const props = defineProps<{
  modelValue?: string
  placeholder?: string
  rows?: number
  disabled?: boolean
  error?: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const isFocused = ref(false)

const textareaClasses = computed(() => [
  'textarea-wrapper',
  { 'is-focused': isFocused.value, 'has-error': props.error }
])

function handleInput(event: Event) {
  emit('update:modelValue', (event.target as HTMLTextAreaElement).value)
}
</script>

<template>
  <div :class="textareaClasses">
    <div class="textarea-glow"></div>
    <textarea
      :value="modelValue"
      :placeholder="placeholder"
      :rows="rows || 4"
      :disabled="disabled"
      class="textarea-field"
      @input="handleInput"
      @focus="isFocused = true"
      @blur="isFocused = false"
    />
    <transition name="fade">
      <span v-if="error" class="textarea-error">{{ error }}</span>
    </transition>
  </div>
</template>

<style scoped>
.textarea-wrapper {
  position: relative;
}

.textarea-glow {
  position: absolute;
  inset: -2px;
  background: linear-gradient(135deg, var(--color-primary), var(--color-accent));
  border-radius: calc(var(--radius-md) + 2px);
  opacity: 0;
  transition: opacity var(--transition-fast);
  pointer-events: none;
}

.is-focused .textarea-glow {
  opacity: 0.15;
}

.textarea-field {
  position: relative;
  width: 100%;
  padding: 14px 18px;
  font-size: 0.9375rem;
  font-family: var(--font-sans);
  line-height: 1.6;
  background: var(--color-surface);
  backdrop-filter: blur(var(--blur-amount));
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  color: var(--color-text);
  resize: vertical;
  min-height: 120px;
  transition: all var(--transition-fast);
}

.textarea-field::placeholder {
  color: var(--color-text-muted);
}

.textarea-field:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
}

.has-error .textarea-field {
  border-color: #ef4444;
}

.textarea-error {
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
