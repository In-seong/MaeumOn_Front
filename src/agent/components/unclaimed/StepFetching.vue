<template>
  <div class="py-10 text-center space-y-8">
    <!-- NTS 인증 대기 상태 -->
    <template v-if="ntsAuthStatus === 'waiting'">
      <div class="w-20 h-20 bg-[#FFF3ED] rounded-full flex items-center justify-center mx-auto">
        <svg class="w-10 h-10 text-[#FF6B2D]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2 2v14a2 2 0 002 2z"/></svg>
      </div>

      <div>
        <h3 class="text-[20px] font-bold text-[#222]">국세청 간편인증을 진행해주세요</h3>
        <p class="text-[14px] text-[#888] mt-2">
          보험 가입/의료비 내역 조회를 위해<br/>한 번 더 간편인증이 필요합니다
        </p>
        <div class="mt-3 inline-flex items-center gap-1.5 bg-[#FFF3ED] rounded-full px-4 py-1.5">
          <svg class="w-4 h-4 text-[#FF6B2D]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
          <span class="text-[13px] text-[#FF6B2D] font-bold">제한시간 3분</span>
        </div>
      </div>

      <button
        class="w-full max-w-[320px] mx-auto py-4 bg-[#FF6B2D] text-white text-[16px] font-bold rounded-[14px] active:scale-[0.98] transition-all disabled:opacity-40 shadow-lg shadow-[#FF6B2D]/20"
        :disabled="ntsConfirming"
        @click="confirmNtsAuth"
      >
        {{ ntsConfirming ? '확인 중...' : '인증 완료 확인' }}
      </button>
    </template>

    <!-- 로딩/분석 중 상태 -->
    <template v-else>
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
        <p class="text-[12px] text-[#BBB] mt-1">국세청 및 보험사 데이터를 조회하고 분석하는 과정이므로<br/>시간이 다소 걸릴 수 있습니다.</p>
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
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { startNtsFetch, confirmNtsFetch, analyzeUnclaimed } from '../../services/agentApi'

const props = defineProps<{
  sessionId: number
}>()

const emit = defineEmits<{
  'completed': []
  'failed': [msg: string]
}>()

const steps = [
  '국세청 보험/의료비 데이터 요청 중...',
  '국세청 간편인증 대기...',
  '보험/의료비 데이터 수신 중...',
  '미청구 보험금 분석 중...',
  '결과 정리 중...',
]

const currentStepIdx = ref(0)
const ntsAuthStatus = ref<'idle' | 'requesting' | 'waiting' | 'confirmed' | 'skipped'>('idle')
const ntsConfirming = ref(false)
let stepTimer: ReturnType<typeof setInterval> | null = null

const statusText = computed(() => {
  const step = steps[currentStepIdx.value]
  return step ?? '처리 중...'
})

onMounted(() => {
  runNtsThenAnalysis()
})

onUnmounted(() => {
  if (stepTimer) clearInterval(stepTimer)
})

async function runNtsThenAnalysis() {
  currentStepIdx.value = 0
  ntsAuthStatus.value = 'requesting'

  try {
    const res = await startNtsFetch(props.sessionId)
    const body = res.data as unknown as Record<string, unknown>

    if (body.two_way) {
      currentStepIdx.value = 1
      ntsAuthStatus.value = 'waiting'
      return
    }

    if (body.success) {
      ntsAuthStatus.value = 'confirmed'
      currentStepIdx.value = 2
      await proceedToAnalysis()
    } else {
      ntsAuthStatus.value = 'skipped'
      currentStepIdx.value = 3
      await proceedToAnalysis()
    }
  } catch {
    ntsAuthStatus.value = 'skipped'
    currentStepIdx.value = 3
    await proceedToAnalysis()
  }
}

async function confirmNtsAuth() {
  ntsConfirming.value = true
  try {
    const res = await confirmNtsFetch(props.sessionId, {})
    const body = res.data as unknown as Record<string, unknown>

    if (body.success) {
      ntsAuthStatus.value = 'confirmed'
      currentStepIdx.value = 2
      await proceedToAnalysis()
    } else {
      ntsAuthStatus.value = 'skipped'
      currentStepIdx.value = 3
      await proceedToAnalysis()
    }
  } catch {
    ntsAuthStatus.value = 'skipped'
    currentStepIdx.value = 3
    await proceedToAnalysis()
  } finally {
    ntsConfirming.value = false
  }
}

async function proceedToAnalysis() {
  ntsAuthStatus.value = 'confirmed'
  currentStepIdx.value = 3

  stepTimer = setInterval(() => {
    if (currentStepIdx.value < steps.length - 1) {
      currentStepIdx.value++
    }
  }, 3000)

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
