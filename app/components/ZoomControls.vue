<script setup lang="ts">
interface Props {
  zoomPercentage: number
}

interface Emits {
  (e: 'zoomIn'): void
  (e: 'zoomOut'): void
  (e: 'resetZoom'): void
}

defineProps<Props>()
const emit = defineEmits<Emits>()
</script>

<template>
  <div
    class="fixed bottom-4 left-4 z-50 flex flex-col gap-2 p-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg"
  >
    <!-- Zoom In -->
    <UButton
      icon="i-lucide-zoom-in"
      variant="ghost"
      color="neutral"
      size="md"
      title="Zoom In"
      @click="emit('zoomIn')"
    />

    <!-- Zoom Percentage -->
    <div class="px-2 py-1 text-xs font-medium text-center text-gray-600 dark:text-gray-400 min-w-[60px]">
      {{ zoomPercentage }}%
    </div>

    <!-- Zoom Out -->
    <UButton
      icon="i-lucide-zoom-out"
      variant="ghost"
      color="neutral"
      size="md"
      title="Zoom Out"
      @click="emit('zoomOut')"
    />

    <!-- Reset Zoom -->
    <UButton
      icon="i-lucide-maximize-2"
      variant="ghost"
      color="neutral"
      size="md"
      title="Reset Zoom"
      @click="emit('resetZoom')"
    />
  </div>
</template>
