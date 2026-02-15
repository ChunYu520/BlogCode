<script setup lang="ts">
import { RouterView } from 'vue-router'
import ParticleBackground from '@/components/ParticleBackground.vue'
</script>

<template>
  <ParticleBackground />
  <RouterView v-slot="{ Component }">
    <transition name="gas" mode="out-in">
      <component :is="Component" />
    </transition>
  </RouterView>
</template>

<style>
.gas-enter-active,
.gas-leave-active {
  transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);
}

.gas-enter-from {
  opacity: 0;
  filter: blur(10px);
  transform: translateY(20px);
}

.gas-leave-to {
  opacity: 0;
  filter: blur(10px);
  transform: translateY(-20px);
}
</style>
