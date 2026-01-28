<script setup lang="ts">
interface Props {
  modelValue: string
}

interface Emits {
  (e: 'update:modelValue', color: string): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const isOpen = ref(false)
const pickerRef = ref<HTMLElement | null>(null)

const predefinedColors = [
  '#000000', // Black
  '#ffffff', // White
  '#ef4444', // Red
  '#f97316', // Orange
  '#eab308', // Yellow
  '#22c55e', // Green
  '#06b6d4', // Cyan
  '#3b82f6', // Blue
  '#8b5cf6', // Purple
  '#ec4899' // Pink
]

const selectColor = (color: string) => {
  emit('update:modelValue', color)
  isOpen.value = false
}

// Close dropdown when clicking outside
onMounted(() => {
  const handleClickOutside = (event: MouseEvent) => {
    if (pickerRef.value && !pickerRef.value.contains(event.target as Node)) {
      isOpen.value = false
    }
  }

  document.addEventListener('mousedown', handleClickOutside)

  onUnmounted(() => {
    document.removeEventListener('mousedown', handleClickOutside)
  })
})
</script>

<template>
  <div ref="pickerRef" class="relative">
    <UButton
      icon="i-lucide-palette"
      variant="soft"
      color="neutral"
      size="lg"
      title="Pick Color"
      @click="isOpen = !isOpen"
    >
      <template #trailing>
        <div
          class="w-4 h-4 rounded border border-gray-300 dark:border-gray-600"
          :style="{ backgroundColor: modelValue }"
        />
      </template>
    </UButton>

    <!-- Color Picker Dropdown -->
    <div
      v-if="isOpen"
      class="absolute bottom-full mb-2 right-0 p-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg z-50"
    >
      <div class="grid grid-cols-5 gap-2 mb-3">
        <button
          v-for="color in predefinedColors"
          :key="color"
          class="w-8 h-8 rounded border-2 transition-all hover:scale-110"
          :class="modelValue === color ? 'border-blue-500 scale-110' : 'border-gray-300 dark:border-gray-600'"
          :style="{ backgroundColor: color }"
          :title="color"
          @click="selectColor(color)"
        />
      </div>

      <!-- Custom Color Input -->
      <div class="flex items-center gap-2 pt-2 border-t border-gray-200 dark:border-gray-700">
        <input
          type="color"
          :value="modelValue"
          class="w-8 h-8 rounded cursor-pointer"
          @input="(e) => emit('update:modelValue', (e.target as HTMLInputElement).value)"
        >
        <input
          type="text"
          :value="modelValue"
          class="flex-1 px-2 py-1 text-xs bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded"
          @input="(e) => emit('update:modelValue', (e.target as HTMLInputElement).value)"
        >
      </div>
    </div>
  </div>
</template>
