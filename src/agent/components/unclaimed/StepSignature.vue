<template>
  <div class="space-y-5">
    <div class="text-center mb-2">
      <h3 class="text-[20px] font-bold text-[#222]">서명</h3>
      <p class="text-[14px] text-[#888] mt-1">아래 서명란에 직접 서명해주세요</p>
    </div>

    <div class="bg-white rounded-[16px] border border-[#E8E8E8] p-5 shadow-sm">
      <div class="relative">
        <canvas
          ref="canvasRef"
          class="w-full rounded-[12px] border-2 border-dashed border-[#DDD] bg-[#FCFCFC] touch-none"
          :style="{ height: canvasDisplayHeight + 'px' }"
          @pointerdown="startDraw"
          @pointermove="draw"
          @pointerup="endDraw"
          @pointerleave="endDraw"
        />
        <div v-if="!hasDrawn" class="absolute inset-0 flex items-center justify-center pointer-events-none">
          <span class="text-[16px] text-[#CCC] font-medium">여기에 서명해주세요</span>
        </div>
      </div>

      <div class="flex gap-3 mt-4">
        <button
          class="flex-1 py-3.5 border-2 border-[#E0E0E0] text-[#888] text-[15px] font-medium rounded-[12px] active:bg-[#F8F8F8] transition-colors"
          @click="clearCanvas"
        >
          다시 쓰기
        </button>
        <button
          class="flex-1 py-3.5 bg-[#FF6B2D] text-white text-[15px] font-bold rounded-[12px] active:scale-[0.98] transition-all disabled:opacity-40 shadow-sm"
          :disabled="!hasDrawn || uploading"
          @click="submit"
        >
          {{ uploading ? '저장 중...' : '서명 완료' }}
        </button>
      </div>
    </div>

    <div v-if="uploaded" class="bg-green-50 rounded-[14px] p-4 flex items-center gap-3">
      <svg class="w-5 h-5 text-[#34C759] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
      <p class="text-[14px] text-green-700 font-medium">서명이 저장되었습니다</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { uploadUnclaimedSignature } from '../../services/agentApi'

const props = defineProps<{
  sessionId: number
}>()

const emit = defineEmits<{
  'uploaded': []
}>()

const canvasRef = ref<HTMLCanvasElement | null>(null)
const hasDrawn = ref(false)
const uploading = ref(false)
const uploaded = ref(false)
const canvasDisplayHeight = ref(320)
let ctx: CanvasRenderingContext2D | null = null
let isDrawing = false

onMounted(() => {
  initCanvas()
  window.addEventListener('resize', initCanvas)
})

onUnmounted(() => {
  window.removeEventListener('resize', initCanvas)
})

function initCanvas() {
  const canvas = canvasRef.value
  if (!canvas) return

  const rect = canvas.getBoundingClientRect()
  const dpr = window.devicePixelRatio || 2
  canvasDisplayHeight.value = Math.round(rect.width * 0.5)
  canvas.width = Math.round(rect.width * dpr)
  canvas.height = Math.round(canvasDisplayHeight.value * dpr)

  ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.scale(dpr, dpr)
  ctx.strokeStyle = '#222'
  ctx.lineWidth = 2.5
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
}

function getPos(e: PointerEvent) {
  const canvas = canvasRef.value
  if (!canvas) return { x: 0, y: 0 }
  const rect = canvas.getBoundingClientRect()
  return {
    x: e.clientX - rect.left,
    y: e.clientY - rect.top,
  }
}

function startDraw(e: PointerEvent) {
  isDrawing = true
  hasDrawn.value = true
  uploaded.value = false
  const pos = getPos(e)
  ctx?.beginPath()
  ctx?.moveTo(pos.x, pos.y)
  const target = e.target as HTMLElement | null
  target?.setPointerCapture(e.pointerId)
}

function draw(e: PointerEvent) {
  if (!isDrawing || !ctx) return
  e.preventDefault()
  const pos = getPos(e)
  ctx.lineTo(pos.x, pos.y)
  ctx.stroke()
}

function endDraw() {
  isDrawing = false
}

function clearCanvas() {
  const canvas = canvasRef.value
  if (!canvas || !ctx) return
  const dpr = window.devicePixelRatio || 2
  ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr)
  hasDrawn.value = false
  uploaded.value = false
}

async function submit() {
  const canvas = canvasRef.value
  if (!canvas) return

  uploading.value = true
  try {
    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, 'image/png')
    })
    if (!blob) return

    await uploadUnclaimedSignature(props.sessionId, blob)
    uploaded.value = true
    emit('uploaded')
  } catch {
    // 에러는 상위에서 처리
  } finally {
    uploading.value = false
  }
}
</script>
