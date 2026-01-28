<script setup lang="ts">
interface Props {
  currentTool: 'pen' | 'eraser'
  currentSize: number
}

interface Emits {
  (e: 'setTool', tool: 'pen' | 'eraser'): void
  (e: 'setPenSize', size: number): void
  (e: 'clear'): void
}

defineProps<Props>()
const emit = defineEmits<Emits>()

const penSizes = [
  { value: 2, label: 'Small', icon: 'i-lucide-circle', size: 'sm' as const },
  { value: 4, label: 'Medium', icon: 'i-lucide-circle', size: 'md' as const },
  { value: 8, label: 'Large', icon: 'i-lucide-circle', size: 'lg' as const }
]
</script>

<template>
  <div
    class="fixed left-1/2 top-4 -translate-x-1/2 z-50 flex items-center gap-2 p-2 bg-white dark:bg-default border border-gray-200 dark:border-neutral-800 rounded-xl shadow-lg"
  >
    <!-- Tool Selection - Separate Buttons -->
    <div
      class="flex items-center gap-1 pr-2 border-r border-gray-200 dark:border-gray-700"
    >
      <UButton
        icon="i-lucide-pencil"
        :variant="currentTool === 'pen' ? 'soft' : 'ghost'"
        color="neutral"
        size="md"
        title="Pen"
        @click="emit('setTool', 'pen')"
      />
      <UButton
        icon="i-lucide-eraser"
        :variant="currentTool === 'eraser' ? 'soft' : 'ghost'"
        color="neutral"
        size="md"
        title="Eraser"
        @click="emit('setTool', 'eraser')"
      />
    </div>

    <!-- Pen Sizes -->
    <div
      class="flex items-center gap-1 pr-2 border-r border-gray-200 dark:border-gray-700"
    >
      <UButton
        v-for="size in penSizes"
        :key="size.value"
        :icon="size.icon"
        :variant="currentSize === size.value ? 'soft' : 'ghost'"
        color="neutral"
        :size="size.size"
        :title="size.label"
        @click="emit('setPenSize', size.value)"
      />
    </div>

    <!-- Clear Button -->
    <UButton
      icon="i-lucide-trash-2"
      variant="ghost"
      color="error"
      size="md"
      title="Clear Canvas"
      @click="emit('clear')"
    />
  </div>
</template>
