<script setup lang="ts">
defineProps<{
  to?: string
  hoverable?: boolean
}>()
</script>

<template>
  <component
    :is="to ? 'router-link' : 'div'"
    :to="to"
    class="glass-card-wrapper"
    :class="{ 'is-hoverable': hoverable, 'is-link': to }"
  >
    <div class="glass-card-inner">
      <div class="glass-card-shine"></div>
      <slot />
    </div>
  </component>
</template>

<style scoped>
.glass-card-wrapper {
  display: block;
  position: relative;
  border-radius: var(--radius-lg);
  overflow: hidden;
}

.glass-card-inner {
  position: relative;
  background: var(--color-surface);
  backdrop-filter: blur(var(--blur-amount));
  -webkit-backdrop-filter: blur(var(--blur-amount));
  border: 1px solid var(--color-border);
  border-radius: inherit;
  box-shadow: var(--shadow-glass);
  overflow: hidden;
  transition: 
    transform var(--transition-gas),
    box-shadow var(--transition-gas);
}

.glass-card-shine {
  position: absolute;
  top: 0;
  left: -100%;
  width: 50%;
  height: 100%;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(255, 255, 255, 0.1),
    transparent
  );
  transform: skewX(-20deg);
  transition: left 0.8s cubic-bezier(0.22, 1, 0.36, 1);
  pointer-events: none;
}

.is-hoverable:hover .glass-card-inner,
.is-link:hover .glass-card-inner {
  transform: translateY(-4px);
  box-shadow: var(--shadow-glass-hover);
}

.is-hoverable:hover .glass-card-shine,
.is-link:hover .glass-card-shine {
  left: 150%;
}
</style>
