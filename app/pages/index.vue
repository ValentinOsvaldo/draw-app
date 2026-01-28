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
  startDrawing,
  draw,
  stopDrawing,
  clearCanvas,
  setTool,
  setPenSize,
  undo,
  redo
} = useWhiteboard(canvasRef)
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

    <!-- Color Picker -->
    <div class="fixed bottom-4 right-4 z-50">
      <ColorPicker v-model="penColor" />
    </div>

    <!-- Canvas Area -->
    <canvas
      ref="canvasRef"
      class="cursor-crosshair w-full h-full"
      :style="{ backgroundColor: canvasBackgroundColor }"
      @mousedown="startDrawing"
      @mousemove="draw"
      @mouseup="stopDrawing"
      @mouseleave="stopDrawing"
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
