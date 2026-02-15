<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'

const canvas = ref<HTMLCanvasElement | null>(null)
let animationId: number
let particles: Particle[] = []

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  opacity: number
  targetOpacity: number
  hue: number
}

function initParticles() {
  if (!canvas.value) return
  const ctx = canvas.value.getContext('2d')
  if (!ctx) return

  const particleCount = Math.min(80, Math.floor(window.innerWidth / 20))
  particles = []

  for (let i = 0; i < particleCount; i++) {
    particles.push({
      x: Math.random() * canvas.value.width,
      y: Math.random() * canvas.value.height,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      radius: Math.random() * 2 + 1,
      opacity: Math.random() * 0.5,
      targetOpacity: Math.random() * 0.5 + 0.2,
      hue: Math.random() * 60 + 150,
    })
  }
}

function animate() {
  if (!canvas.value) return
  const ctx = canvas.value.getContext('2d')
  if (!ctx) return

  ctx.clearRect(0, 0, canvas.value.width, canvas.value.height)

  particles.forEach(p => {
    p.x += p.vx
    p.y += p.vy

    if (p.x < 0) p.x = canvas.value!.width
    if (p.x > canvas.value!.width) p.x = 0
    if (p.y < 0) p.y = canvas.value!.height
    if (p.y > canvas.value!.height) p.y = 0

    const opacityDiff = p.targetOpacity - p.opacity
    p.opacity += opacityDiff * 0.02

    if (Math.abs(opacityDiff) < 0.01) {
      p.targetOpacity = Math.random() * 0.5 + 0.1
    }

    const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 3)
    gradient.addColorStop(0, `hsla(${p.hue}, 70%, 60%, ${p.opacity})`)
    gradient.addColorStop(1, `hsla(${p.hue}, 70%, 60%, 0)`)

    ctx.beginPath()
    ctx.arc(p.x, p.y, p.radius * 3, 0, Math.PI * 2)
    ctx.fillStyle = gradient
    ctx.fill()
  })

  animationId = requestAnimationFrame(animate)
}

function handleResize() {
  if (!canvas.value) return
  canvas.value.width = window.innerWidth
  canvas.value.height = window.innerHeight
  initParticles()
}

onMounted(() => {
  if (canvas.value) {
    canvas.value.width = window.innerWidth
    canvas.value.height = window.innerHeight
    initParticles()
    animate()
  }
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  cancelAnimationFrame(animationId)
  window.removeEventListener('resize', handleResize)
})
</script>

<template>
  <canvas ref="canvas" class="particle-canvas"></canvas>
</template>

<style scoped>
.particle-canvas {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
  opacity: 0.6;
}
</style>
