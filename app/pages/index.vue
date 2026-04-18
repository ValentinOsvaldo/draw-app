<script setup lang="ts">
definePageMeta({
  layout: 'default'
})

useHead({
  title: 'Draw App'
})

const canvasRef = ref<HTMLCanvasElement | null>(null)

const {
  currentTool,
  lineWidth,
  penColor,
  canvasBackgroundColor,
  canUndo,
  canRedo,
  zoomPercentage,
  handleMouseDown,
  handleMouseMove,
  handleMouseUp,
  handleWheel,
  clearCanvas,
  setTool,
  setPenSize,
  undo,
  redo,
  zoomIn,
  zoomOut,
  resetZoom
} = useWhiteboard(canvasRef)

const isPanning = ref(false)
const cursorStyle = computed(() => {
  if (isPanning.value) return 'grabbing'
  if (currentTool.value === 'eraser') return 'cell'
  return 'crosshair'
})

const onMouseDown = (e: MouseEvent) => {
  if (e.button === 1 || (e.button === 0 && e.shiftKey)) {
    isPanning.value = true
  }
  handleMouseDown(e)
}

const onMouseUp = (e: MouseEvent) => {
  isPanning.value = false
  handleMouseUp()
}

const onMouseLeave = () => {
  isPanning.value = false
  handleMouseUp()
}
</script>

<template>
  <div class="h-screen w-screen relative overflow-hidden">
    <!-- Floating Toolbar -->
    <FloatingToolbar
      :current-tool="currentTool"
      :current-size="lineWidth"
      :can-undo="canUndo"
      :can-redo="canRedo"
      @set-tool="setTool"
      @set-pen-size="setPenSize"
      @clear="clearCanvas"
      @undo="undo"
      @redo="redo"
    />

    <!-- Zoom Controls -->
    <ZoomControls
      :zoom-percentage="zoomPercentage"
      @zoom-in="zoomIn"
      @zoom-out="zoomOut"
      @reset-zoom="resetZoom"
    />

    <!-- Color Picker -->
    <div class="fixed bottom-4 right-4 z-50">
      <ColorPicker v-model="penColor" />
    </div>

    <!-- Canvas Area -->
    <canvas
      ref="canvasRef"
      class="w-full h-full"
      :class="[`cursor-${cursorStyle}`]"
      :style="{ backgroundColor: canvasBackgroundColor }"
      @mousedown="onMouseDown"
      @mousemove="handleMouseMove"
      @mouseup="onMouseUp"
      @mouseleave="onMouseLeave"
      @wheel="handleWheel"
      @contextmenu.prevent
    />
  </div>
</template>

<style scoped>
canvas {
  display: block;
  width: 100%;
  height: 100%;
  touch-action: none;
}
</style>
