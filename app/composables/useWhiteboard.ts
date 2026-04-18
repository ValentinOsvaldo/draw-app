interface DrawingPath {
  points: { x: number, y: number }[]
  lineWidth: number
  tool: 'pen' | 'eraser'
  color: string
}

export function useWhiteboard(canvasRef: Ref<HTMLCanvasElement | null>) {
  const colorMode = useColorMode()

  const ctx = ref<CanvasRenderingContext2D | null>(null)
  const isDrawing = ref(false)
  const isPanning = ref(false)
  const currentTool = ref<'pen' | 'eraser'>('pen')
  const lineWidth = ref(4)
  const penColor = ref('#000000')

  // Zoom and pan state
  const scale = ref(1)
  const offsetX = ref(0)
  const offsetY = ref(0)
  const minScale = 0.1
  const maxScale = 10
  const lastPanPoint = ref<{ x: number, y: number } | null>(null)

  // Store all drawing paths
  const drawingPaths = ref<DrawingPath[]>([])
  const currentPath = ref<DrawingPath | null>(null)

  // Store canvas image data to preserve drawings
  const savedImageData = ref<ImageData | null>(null)

  // History management for undo/redo
  const history = ref<ImageData[]>([])
  const historyIndex = ref(-1)
  const maxHistorySize = 50

  const canUndo = computed(() => historyIndex.value > 0)
  const canRedo = computed(() => historyIndex.value < history.value.length - 1)
  const zoomPercentage = computed(() => Math.round(scale.value * 100))

  // Color based on theme
  const canvasBackgroundColor = computed(() => {
    return colorMode.value === 'dark' ? '#000000' : '#ffffff'
  })

  const strokeColor = computed(() => {
    // If in dark mode and pen color is black, use white instead
    if (colorMode.value === 'dark' && penColor.value === '#000000') {
      return '#ffffff'
    }
    // If in light mode and pen color is white, use black instead
    if (colorMode.value === 'light' && penColor.value === '#ffffff') {
      return '#000000'
    }
    return penColor.value
  })

  const isDark = computed(() => colorMode.value === 'dark')

  // Initialize canvas
  onMounted(() => {
    if (!canvasRef.value) return

    const canvas = canvasRef.value
    ctx.value = canvas.getContext('2d', {
      alpha: false,
      desynchronized: true
    })

    if (ctx.value) {
      // Enable smoothing for better line quality
      ctx.value.imageSmoothingEnabled = true
      ctx.value.imageSmoothingQuality = 'high'
    }

    // Set canvas size to window size
    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)

    // Set initial background
    clearCanvasBackground()

    // Save initial state to history
    saveToHistory()

    onUnmounted(() => {
      window.removeEventListener('resize', resizeCanvas)
    })
  })

  // Keyboard shortcuts for undo/redo
  defineShortcuts({
    meta_z: {
      usingInput: true,
      handler: () => {
        undo()
      }
    },
    ctrl_z: {
      usingInput: true,
      handler: () => {
        undo()
      }
    },
    meta_shift_z: {
      usingInput: true,
      handler: () => {
        redo()
      }
    },
    ctrl_shift_z: {
      usingInput: true,
      handler: () => {
        redo()
      }
    },
    meta_y: {
      usingInput: true,
      handler: () => {
        redo()
      }
    },
    ctrl_y: {
      usingInput: true,
      handler: () => {
        redo()
      }
    }
  })

  // Watch for color mode changes and redraw with inverted colors
  watch(colorMode, () => {
    redrawCanvas()
  })

  const resizeCanvas = () => {
    if (!canvasRef.value || !ctx.value) return

    const canvas = canvasRef.value
    const container = canvas.parentElement

    if (container) {
      // Save current drawing before resize
      const oldImageData = savedImageData.value

      canvas.width = container.clientWidth
      canvas.height = container.clientHeight

      // Re-enable smoothing after resize
      ctx.value.imageSmoothingEnabled = true
      ctx.value.imageSmoothingQuality = 'high'

      clearCanvasBackground()

      // Restore previous drawing if it exists
      if (oldImageData) {
        ctx.value.putImageData(oldImageData, 0, 0)
      }

      // Reapply transform
      applyTransform()
    }
  }

  const applyTransform = () => {
    if (!ctx.value) return

    // Reset transform
    ctx.value.setTransform(1, 0, 0, 1, 0, 0)

    // Apply zoom and pan
    ctx.value.translate(offsetX.value, offsetY.value)
    ctx.value.scale(scale.value, scale.value)
  }

  const screenToCanvas = (screenX: number, screenY: number) => {
    return {
      x: (screenX - offsetX.value) / scale.value,
      y: (screenY - offsetY.value) / scale.value
    }
  }

  const clearCanvasBackground = () => {
    if (!ctx.value || !canvasRef.value) return

    ctx.value.fillStyle = canvasBackgroundColor.value
    ctx.value.fillRect(0, 0, canvasRef.value.width, canvasRef.value.height)
  }

  const saveCanvasState = () => {
    if (!ctx.value || !canvasRef.value) return

    const imageData = ctx.value.getImageData(
      0,
      0,
      canvasRef.value.width,
      canvasRef.value.height
    )

    savedImageData.value = imageData
  }

  const saveToHistory = () => {
    if (!ctx.value || !canvasRef.value) return

    const imageData = ctx.value.getImageData(
      0,
      0,
      canvasRef.value.width,
      canvasRef.value.height
    )

    // Remove any redo history when new action is performed
    if (historyIndex.value < history.value.length - 1) {
      history.value = history.value.slice(0, historyIndex.value + 1)
    }

    // Add new state to history
    history.value.push(imageData)

    // Limit history size
    if (history.value.length > maxHistorySize) {
      history.value.shift()
    } else {
      historyIndex.value++
    }

    saveCanvasState()
  }

  const undo = () => {
    if (!canUndo.value || !ctx.value || !canvasRef.value) return

    historyIndex.value--

    const imageData = history.value[historyIndex.value]
    if (imageData) {
      ctx.value.putImageData(imageData, 0, 0)
      saveCanvasState()
    }
  }

  const redo = () => {
    if (!canRedo.value || !ctx.value || !canvasRef.value) return

    historyIndex.value++

    const imageData = history.value[historyIndex.value]
    if (imageData) {
      ctx.value.putImageData(imageData, 0, 0)
      saveCanvasState()
    }
  }

  const invertCanvasColors = () => {
    if (!ctx.value || !canvasRef.value || !savedImageData.value) return

    const imageData = ctx.value.getImageData(
      0,
      0,
      canvasRef.value.width,
      canvasRef.value.height
    )
    const data = imageData.data

    // Get background colors
    const darkBg = { r: 0, g: 0, b: 0 } // #000000
    const lightBg = { r: 255, g: 255, b: 255 } // #ffffff
    const oldBg = isDark.value ? lightBg : darkBg
    const newBg = isDark.value ? darkBg : lightBg

    // Invert pixels
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i] ?? 0
      const g = data[i + 1] ?? 0
      const b = data[i + 2] ?? 0
      const a = data[i + 3] ?? 0

      // Check if pixel is background color (with some tolerance)
      const isBg = Math.abs(r - oldBg.r) < 10 &&
                   Math.abs(g - oldBg.g) < 10 &&
                   Math.abs(b - oldBg.b) < 10

      if (isBg) {
        // Replace with new background
        data[i] = newBg.r
        data[i + 1] = newBg.g
        data[i + 2] = newBg.b
      } else if (a > 0) {
        // Check if pixel is black or white (with some tolerance)
        const isBlack = r < 30 && g < 30 && b < 30
        const isWhite = r > 225 && g > 225 && b > 225

        if (isBlack) {
          // Black -> White
          data[i] = 255
          data[i + 1] = 255
          data[i + 2] = 255
        } else if (isWhite) {
          // White -> Black
          data[i] = 0
          data[i + 1] = 0
          data[i + 2] = 0
        }
        // Keep all other colors as they are
      }
    }

    ctx.value.putImageData(imageData, 0, 0)
    saveCanvasState()
  }

  const redrawCanvas = () => {
    if (!ctx.value || !canvasRef.value) return

    // Save current state before redrawing
    const tempImageData = savedImageData.value

    // Reset transform for background
    ctx.value.setTransform(1, 0, 0, 1, 0, 0)
    clearCanvasBackground()

    if (tempImageData) {
      ctx.value.putImageData(tempImageData, 0, 0)
      invertCanvasColors()
    }

    // Reapply transform for drawing
    applyTransform()
  }

  const handleWheel = (e: WheelEvent) => {
    if (!canvasRef.value) return

    e.preventDefault()

    const rect = canvasRef.value.getBoundingClientRect()
    const mouseX = e.clientX - rect.left
    const mouseY = e.clientY - rect.top

    // Get mouse position in canvas coordinates before zoom
    const beforeZoom = screenToCanvas(mouseX, mouseY)

    // Calculate new scale
    const zoomIntensity = 0.1
    const delta = e.deltaY > 0 ? -zoomIntensity : zoomIntensity
    const newScale = Math.max(minScale, Math.min(maxScale, scale.value * (1 + delta)))

    // Update scale
    scale.value = newScale

    // Get mouse position in canvas coordinates after zoom
    const afterZoom = screenToCanvas(mouseX, mouseY)

    // Adjust offset to zoom towards mouse position
    offsetX.value += (afterZoom.x - beforeZoom.x) * scale.value
    offsetY.value += (afterZoom.y - beforeZoom.y) * scale.value

    redrawCanvas()
  }

  const zoomIn = () => {
    if (!canvasRef.value) return

    const centerX = canvasRef.value.width / 2
    const centerY = canvasRef.value.height / 2

    const beforeZoom = screenToCanvas(centerX, centerY)
    scale.value = Math.min(maxScale, scale.value * 1.2)
    const afterZoom = screenToCanvas(centerX, centerY)

    offsetX.value += (afterZoom.x - beforeZoom.x) * scale.value
    offsetY.value += (afterZoom.y - beforeZoom.y) * scale.value

    redrawCanvas()
  }

  const zoomOut = () => {
    if (!canvasRef.value) return

    const centerX = canvasRef.value.width / 2
    const centerY = canvasRef.value.height / 2

    const beforeZoom = screenToCanvas(centerX, centerY)
    scale.value = Math.max(minScale, scale.value / 1.2)
    const afterZoom = screenToCanvas(centerX, centerY)

    offsetX.value += (afterZoom.x - beforeZoom.x) * scale.value
    offsetY.value += (afterZoom.y - beforeZoom.y) * scale.value

    redrawCanvas()
  }

  const resetZoom = () => {
    scale.value = 1
    offsetX.value = 0
    offsetY.value = 0
    redrawCanvas()
  }

  const handleMouseDown = (e: MouseEvent) => {
    if (!canvasRef.value) return

    const rect = canvasRef.value.getBoundingClientRect()
    const screenX = e.clientX - rect.left
    const screenY = e.clientY - rect.top

    // Middle mouse button or space+left button for panning
    if (e.button === 1 || (e.button === 0 && e.shiftKey)) {
      e.preventDefault()
      isPanning.value = true
      lastPanPoint.value = { x: e.clientX, y: e.clientY }
      return
    }

    // Left button for drawing
    if (e.button === 0 && !e.shiftKey) {
      startDrawing(screenX, screenY)
    }
  }

  const handleMouseMove = (e: MouseEvent) => {
    if (!canvasRef.value) return

    if (isPanning.value && lastPanPoint.value) {
      const dx = e.clientX - lastPanPoint.value.x
      const dy = e.clientY - lastPanPoint.value.y

      offsetX.value += dx
      offsetY.value += dy

      lastPanPoint.value = { x: e.clientX, y: e.clientY }

      redrawCanvas()
      return
    }

    if (isDrawing.value) {
      const rect = canvasRef.value.getBoundingClientRect()
      const screenX = e.clientX - rect.left
      const screenY = e.clientY - rect.top
      draw(screenX, screenY)
    }
  }

  const handleMouseUp = () => {
    if (isPanning.value) {
      isPanning.value = false
      lastPanPoint.value = null
      return
    }

    if (isDrawing.value) {
      stopDrawing()
    }
  }

  const startDrawing = (screenX: number, screenY: number) => {
    if (!ctx.value || !canvasRef.value) return

    const { x, y } = screenToCanvas(screenX, screenY)

    isDrawing.value = true

    currentPath.value = {
      points: [{ x, y }],
      lineWidth: lineWidth.value,
      tool: currentTool.value,
      color: strokeColor.value
    }

    // Set rendering quality
    ctx.value.imageSmoothingEnabled = true
    ctx.value.imageSmoothingQuality = 'high'
    ctx.value.lineWidth = lineWidth.value
    ctx.value.lineCap = 'round'
    ctx.value.lineJoin = 'round'

    if (currentTool.value === 'pen') {
      ctx.value.globalCompositeOperation = 'source-over'
      ctx.value.strokeStyle = strokeColor.value
    } else {
      ctx.value.globalCompositeOperation = 'destination-out'
      ctx.value.lineWidth = lineWidth.value * 3
    }

    ctx.value.beginPath()
    ctx.value.moveTo(x, y)
  }

  const draw = (screenX: number, screenY: number) => {
    if (!isDrawing.value || !ctx.value || !canvasRef.value || !currentPath.value) return

    const { x, y } = screenToCanvas(screenX, screenY)

    currentPath.value.points.push({ x, y })

    // Ensure smooth rendering
    ctx.value.imageSmoothingEnabled = true
    ctx.value.imageSmoothingQuality = 'high'

    ctx.value.lineWidth = lineWidth.value
    ctx.value.lineCap = 'round'
    ctx.value.lineJoin = 'round'

    if (currentTool.value === 'pen') {
      ctx.value.globalCompositeOperation = 'source-over'
      ctx.value.strokeStyle = strokeColor.value
    } else {
      ctx.value.globalCompositeOperation = 'destination-out'
      ctx.value.lineWidth = lineWidth.value * 3
    }

    ctx.value.lineTo(x, y)
    ctx.value.stroke()
  }

  const stopDrawing = () => {
    if (currentPath.value && currentPath.value.points.length > 0) {
      drawingPaths.value.push(currentPath.value)
      currentPath.value = null
      // Save to history after drawing
      saveToHistory()
    }
    isDrawing.value = false
  }

  const clearCanvas = () => {
    drawingPaths.value = []
    savedImageData.value = null
    clearCanvasBackground()
    // Save clear action to history
    saveToHistory()
  }

  const setTool = (tool: 'pen' | 'eraser') => {
    currentTool.value = tool
  }

  const toggleColorMode = () => {
    colorMode.preference = colorMode.value === 'dark' ? 'light' : 'dark'
  }

  const setPenSize = (size: number) => {
    lineWidth.value = size
    currentTool.value = 'pen'
  }

  return {
    // State
    currentTool,
    lineWidth,
    penColor,
    isDark,
    canvasBackgroundColor,
    canUndo,
    canRedo,
    scale,
    zoomPercentage,

    // Methods
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleWheel,
    clearCanvas,
    setTool,
    toggleColorMode,
    setPenSize,
    undo,
    redo,
    zoomIn,
    zoomOut,
    resetZoom
  }
}
