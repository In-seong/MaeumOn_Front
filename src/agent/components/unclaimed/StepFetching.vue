<template>
  <div class="py-10 text-center space-y-8">
    <!-- 메인 로딩 애니메이션 -->
    <div class="relative mx-auto w-24 h-24">
      <div class="absolute inset-0 rounded-full border-4 border-[#FFE0C4] animate-ping opacity-30" />
      <div class="absolute inset-0 rounded-full border-4 border-[#FFE0C4] border-t-[#FF6B2D] animate-spin" />
      <div class="absolute inset-3 rounded-full bg-[#FFF3ED] flex items-center justify-center">
        <svg class="w-8 h-8 text-[#FF6B2D]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"/></svg>
      </div>
    </div>

    <div>
      <h3 class="text-[20px] font-bold text-[#222]">{{ statusText }}</h3>
      <p class="text-[14px] text-[#888] mt-2">잠시만 기다려주세요. 최대 2~3분 소요될 수 있습니다.</p>
    </div>

    <!-- 진행 단계 -->
    <div class="bg-white rounded-[16px] border border-[#E8E8E8] p-6 text-left max-w-[480px] mx-auto shadow-sm">
      <div class="space-y-1">
        <div
          v-for="(step, idx) in steps"
          :key="idx"
          class="flex items-center gap-4 py-3"
        >
          <div
            :class="[
              'w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-300',
              idx < currentStepIdx ? 'bg-[#34C759]' :
              idx === currentStepIdx ? 'bg-[#FFF3ED] ring-2 ring-[#FF6B2D]/30' :
              'bg-[#F5F5F5]'
            ]"
          >
            <svg v-if="idx < currentStepIdx" class="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/></svg>
            <div v-else-if="idx === currentStepIdx" class="w-2.5 h-2.5 rounded-full bg-[#FF6B2D] animate-pulse" />
            <div v-else class="w-2 h-2 rounded-full bg-[#DDD]" />
          </div>
          <span
            :class="[
              'text-[14px] transition-colors',
              idx < currentStepIdx ? 'text-[#34C759] font-medium' :
              idx === currentStepIdx ? 'text-[#FF6B2D] font-bold' :
              'text-[#CCC]'
            ]"
          >{{ step }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { analyzeUnclaimed } from '../../services/agentApi'

const props = defineProps<{
  sessionId: number
}>()

const emit = defineEmits<{
  'completed': []
  'failed': [msg: string]
}>()

const steps = [
  '심평원 진료내역 수신 중...',
  '보험계약 정보 수신 중...',
  '미청구 보험금 분석 중...',
  '결과 정리 중...',
]

const currentStepIdx = ref(0)
let stepTimer: ReturnType<typeof setInterval> | null = null

const statusText = computed(() => {
  const step = steps[currentStepIdx.value]
  return step ?? '처리 중...'
})

onMounted(() => {
  stepTimer = setInterval(() => {
    if (currentStepIdx.value < steps.length - 1) {
      currentStepIdx.value++
    }
  }, 3000)

  runAnalysis()
})

onUnmounted(() => {
  if (stepTimer) clearInterval(stepTimer)
})

async function runAnalysis() {
  try {
    await analyzeUnclaimed(props.sessionId)
    currentStepIdx.value = steps.length
    if (stepTimer) clearInterval(stepTimer)
    emit('completed')
  } catch (e: unknown) {
    if (stepTimer) clearInterval(stepTimer)
    const err = e as { response?: { data?: { message?: string } } }
    emit('failed', err.response?.data?.message ?? '분석에 실패했습니다.')
  }
}
</script>
