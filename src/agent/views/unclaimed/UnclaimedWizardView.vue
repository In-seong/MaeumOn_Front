<template>
  <div class="min-h-screen bg-gradient-to-b from-[#FFF8F3] to-[#F4F5F7]">
    <!-- 진행 중 세션 복원 팝업 -->
    <Teleport to="body">
      <Transition name="fade">
        <div v-if="resumePrompt" class="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40">
          <div class="bg-white rounded-[20px] mx-6 w-full max-w-[340px] overflow-hidden shadow-xl">
            <div class="p-6 text-center">
              <div class="w-14 h-14 mx-auto mb-4 rounded-full bg-[#FFF3ED] flex items-center justify-center">
                <svg class="w-7 h-7 text-[#FF6B2D]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              </div>
              <h3 class="text-[17px] font-bold text-[#222] mb-2">진행 중인 조회가 있습니다</h3>
              <p class="text-[14px] text-[#888]">
                <span class="font-semibold text-[#333]">{{ resumeSession?.customer_name }}</span>
                님의 조회를 이어서 하시겠습니까?
              </p>
            </div>
            <div class="flex border-t border-[#F0F0F0]">
              <button class="flex-1 py-4 text-[15px] text-[#999] font-medium" @click="startNew">새로 시작</button>
              <div class="w-px bg-[#F0F0F0]" />
              <button class="flex-1 py-4 text-[15px] text-[#FF6B2D] font-bold" @click="resumeExisting">이어서 하기</button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- 헤더 -->
    <div class="sticky top-0 z-10 bg-white/95 backdrop-blur-sm border-b border-[#E8E8E8]">
      <div class="max-w-[720px] mx-auto flex items-center h-[60px] px-6">
        <button class="p-2 -ml-2 rounded-xl active:bg-[#F5F5F5] transition-colors" @click="handleBack">
          <svg class="w-6 h-6 text-[#333]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/></svg>
        </button>
        <h1 class="flex-1 text-center text-[18px] font-bold text-[#222]">숨은 보험금 찾기</h1>
        <div class="w-10" />
      </div>

      <!-- 스텝 인디케이터 -->
      <div class="max-w-[720px] mx-auto px-6 pb-4">
        <div class="flex items-center">
          <template v-for="(label, idx) in stepLabels" :key="idx">
            <div class="flex flex-col items-center" :class="idx === 0 || idx === stepLabels.length - 1 ? 'w-auto' : 'w-auto'">
              <div
                :class="[
                  'w-8 h-8 rounded-full flex items-center justify-center text-[12px] font-bold transition-all duration-300',
                  idx + 1 < currentStep ? 'bg-[#34C759] text-white' :
                  idx + 1 === currentStep ? 'bg-[#FF6B2D] text-white shadow-lg shadow-[#FF6B2D]/30' :
                  'bg-[#E8E8E8] text-[#BBB]'
                ]"
              >
                <svg v-if="idx + 1 < currentStep" class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/></svg>
                <span v-else>{{ idx + 1 }}</span>
              </div>
              <span
                :class="[
                  'text-[10px] mt-1 whitespace-nowrap transition-colors',
                  idx + 1 === currentStep ? 'text-[#FF6B2D] font-bold' :
                  idx + 1 < currentStep ? 'text-[#34C759]' : 'text-[#BBB]'
                ]"
              >{{ label }}</span>
            </div>
            <div
              v-if="idx < stepLabels.length - 1"
              :class="[
                'flex-1 h-[2px] mx-1 mt-[-14px] transition-colors duration-300',
                idx + 1 < currentStep ? 'bg-[#34C759]' : 'bg-[#E8E8E8]'
              ]"
            />
          </template>
        </div>
      </div>
    </div>

    <!-- 컨텐츠 -->
    <div class="max-w-[680px] mx-auto px-6 pt-6 pb-28">
      <!-- 에러 메시지 -->
      <div v-if="errorMessage" class="mb-4 bg-red-50 rounded-[14px] p-4 flex items-start gap-3">
        <svg class="w-5 h-5 text-red-400 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
        <div class="flex-1">
          <p class="text-[14px] text-red-700">{{ errorMessage }}</p>
          <button class="text-[12px] text-red-400 mt-1 underline" @click="errorMessage = ''">닫기</button>
        </div>
      </div>

      <Transition :name="transitionName" mode="out-in">
        <StepCustomerInfo
          v-if="currentStep === 1"
          :key="1"
          v-model="customerForm"
        />

        <StepConsent
          v-else-if="currentStep === 2"
          :key="2"
          @update:template-ids="consentTemplateIds = $event"
          @update:all-agreed="allConsentsAgreed = $event"
        />

        <StepAuth
          v-else-if="currentStep === 3"
          :key="3"
          :session-id="sessionId"
          :default-telecom="customerForm.customer_telecom"
          @auth-completed="onAuthCompleted"
        />

        <StepIdCard
          v-else-if="currentStep === 4"
          :key="4"
          :session-id="sessionId"
          @uploaded="onIdCardUploaded"
        />

        <StepSignature
          v-else-if="currentStep === 5"
          :key="5"
          :session-id="sessionId"
          @uploaded="onSignatureUploaded"
        />

        <StepFetching
          v-else-if="currentStep === 6"
          :key="6"
          :session-id="sessionId"
          @completed="onAnalysisCompleted"
          @failed="onAnalysisFailed"
        />

        <StepResult
          v-else-if="currentStep === 7"
          :key="7"
          :results="results"
          :total-amount="totalAmount"
          @start-claim="startClaim"
          @new-session="resetWizard"
        />
      </Transition>

      <!-- 하단 버튼 -->
      <div v-if="showBottomBtn" class="mt-6 pb-8">
        <button
          class="w-full py-4 bg-[#FF6B2D] text-white text-[16px] font-bold rounded-[14px] active:scale-[0.98] transition-all duration-150 disabled:opacity-40 disabled:active:scale-100 shadow-lg shadow-[#FF6B2D]/20"
          :disabled="!canNext || loading"
          @click="nextStep"
        >
          <span v-if="loading" class="flex items-center justify-center gap-2">
            <svg class="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
            처리 중...
          </span>
          <span v-else>{{ nextBtnText }}</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { UnclaimedResult } from '../../types'
import {
  createUnclaimedSession,
  fetchUnclaimedSession,
  submitUnclaimedConsents,
  fetchUnclaimedResults,
  fetchUnclaimedInProgress,
} from '../../services/agentApi'
import StepCustomerInfo from '../../components/unclaimed/StepCustomerInfo.vue'
import StepConsent from '../../components/unclaimed/StepConsent.vue'
import StepAuth from '../../components/unclaimed/StepAuth.vue'
import StepIdCard from '../../components/unclaimed/StepIdCard.vue'
import StepSignature from '../../components/unclaimed/StepSignature.vue'
import StepFetching from '../../components/unclaimed/StepFetching.vue'
import StepResult from '../../components/unclaimed/StepResult.vue'

const route = useRoute()
const router = useRouter()

const stepLabels = ['고객정보', '동의서', '본인인증', '신분증', '서명', '분석', '결과']
const currentStep = ref(1)
const prevStep = ref(1)
const sessionId = ref(0)
const loading = ref(false)

const transitionName = computed(() =>
  currentStep.value > prevStep.value ? 'slide-left' : 'slide-right'
)

const customerForm = ref({
  customer_id: undefined as string | undefined,
  customer_name: '',
  customer_phone: '',
  customer_birth_date: '',
  customer_resident_number: '',
  customer_gender: '',
  customer_telecom: '',
  customer_address: '',
  customer_detailed_address: '',
})

const consentTemplateIds = ref<number[]>([])
const allConsentsAgreed = ref(false)
const authCompleted = ref(false)
const idCardUploaded = ref(false)
const signatureUploaded = ref(false)
const results = ref<UnclaimedResult[]>([])
const totalAmount = ref(0)

const resumePrompt = ref(false)
const resumeSession = ref<{ session_id: number; customer_name: string; status: string } | null>(null)

const existingSessionId = route.params.sessionId
if (existingSessionId) {
  sessionId.value = Number(existingSessionId)
  loadExistingSession()
}

onMounted(async () => {
  if (existingSessionId) return
  try {
    const res = await fetchUnclaimedInProgress()
    const s = res.data.data
    if (s) {
      resumeSession.value = { session_id: s.session_id, customer_name: s.customer_name, status: s.status }
      resumePrompt.value = true
    }
  } catch {
    // 무시
  }
})

function resumeExisting() {
  if (!resumeSession.value) return
  resumePrompt.value = false
  router.replace(`/unclaimed/${resumeSession.value.session_id}`)
}

function startNew() {
  resumePrompt.value = false
  resumeSession.value = null
}

async function loadExistingSession() {
  try {
    const res = await fetchUnclaimedSession(sessionId.value)
    const s = res.data.data
    const statusStep: Record<string, number> = {
      consent: 2,
      identity_verify: 3,
      fetching: 3,
      signature: 5,
      analyzing: 6,
      completed: 7,
    }
    currentStep.value = statusStep[s.status] ?? 1
    customerForm.value.customer_name = s.customer_name
    customerForm.value.customer_phone = s.customer_phone

    if (s.status === 'completed' && s.results) {
      results.value = s.results
      totalAmount.value = Number(s.total_unclaimed_amount) || 0
    }
  } catch {
    // 세션 로드 실패 시 처음부터
  }
}

function goToStep(step: number) {
  prevStep.value = currentStep.value
  currentStep.value = step
}

const showBottomBtn = computed(() => {
  return currentStep.value <= 2 || currentStep.value === 4 || currentStep.value === 5
})

const canNext = computed(() => {
  if (currentStep.value === 1) {
    return !!(customerForm.value.customer_name && customerForm.value.customer_phone && customerForm.value.customer_birth_date && customerForm.value.customer_resident_number.replace(/\D/g, '').length === 13)
  }
  if (currentStep.value === 2) return allConsentsAgreed.value
  if (currentStep.value === 4) return idCardUploaded.value
  if (currentStep.value === 5) return signatureUploaded.value
  return true
})

const nextBtnText = computed(() => {
  if (currentStep.value === 1) return '다음 단계로'
  if (currentStep.value === 2) return '동의하고 진행'
  if (currentStep.value === 4) return '다음 단계로'
  if (currentStep.value === 5) return '조회 시작'
  return '다음 단계로'
})

async function nextStep() {
  if (loading.value) return
  loading.value = true

  try {
    if (currentStep.value === 1) {
      const res = await createUnclaimedSession({
        customer_id: customerForm.value.customer_id,
        customer_name: customerForm.value.customer_name,
        customer_phone: customerForm.value.customer_phone,
        customer_birth_date: customerForm.value.customer_birth_date,
        customer_resident_number: customerForm.value.customer_resident_number.replace(/\D/g, ''),
        customer_gender: customerForm.value.customer_gender || undefined,
        customer_telecom: customerForm.value.customer_telecom || undefined,
        customer_address: customerForm.value.customer_address || undefined,
        customer_detailed_address: customerForm.value.customer_detailed_address || undefined,
      })
      sessionId.value = res.data.data.session_id
      goToStep(2)
    } else if (currentStep.value === 2) {
      await submitUnclaimedConsents(sessionId.value, {
        consent_template_ids: consentTemplateIds.value,
      })
      goToStep(3)
    } else if (currentStep.value === 4) {
      goToStep(5)
    } else if (currentStep.value === 5) {
      goToStep(6)
    }
  } catch (e: unknown) {
    const err = e as { response?: { data?: { message?: string } } }
    errorMessage.value = err.response?.data?.message ?? '처리 중 오류가 발생했습니다.'
  } finally {
    loading.value = false
  }
}

function onAuthCompleted() {
  authCompleted.value = true
  goToStep(4)
}

function onIdCardUploaded() {
  idCardUploaded.value = true
}

function onSignatureUploaded() {
  signatureUploaded.value = true
}

async function onAnalysisCompleted() {
  try {
    const res = await fetchUnclaimedResults(sessionId.value)
    results.value = res.data.data
    totalAmount.value = results.value.reduce((sum, r) => sum + (Number(r.estimated_claim_amount) || 0), 0)
  } catch {
    // fallback
  }
  goToStep(7)
}

const errorMessage = ref('')

function onAnalysisFailed(msg: string) {
  errorMessage.value = msg
  goToStep(3)
}

function startClaim() {
  router.push({ name: 'agent-claim-select' })
}

function resetWizard() {
  currentStep.value = 1
  prevStep.value = 1
  sessionId.value = 0
  customerForm.value = {
    customer_id: undefined,
    customer_name: '',
    customer_phone: '',
    customer_birth_date: '',
    customer_resident_number: '',
    customer_gender: '',
    customer_telecom: '',
    customer_address: '',
    customer_detailed_address: '',
  }
  errorMessage.value = ''
  consentTemplateIds.value = []
  allConsentsAgreed.value = false
  authCompleted.value = false
  idCardUploaded.value = false
  signatureUploaded.value = false
  results.value = []
  totalAmount.value = 0
}

function handleBack() {
  if (currentStep.value > 1 && currentStep.value < 6) {
    goToStep(currentStep.value - 1)
  } else {
    router.back()
  }
}
</script>

<style scoped>
.slide-left-enter-active,
.slide-left-leave-active,
.slide-right-enter-active,
.slide-right-leave-active {
  transition: all 0.25s ease-out;
}
.slide-left-enter-from { opacity: 0; transform: translateX(30px); }
.slide-left-leave-to { opacity: 0; transform: translateX(-30px); }
.slide-right-enter-from { opacity: 0; transform: translateX(-30px); }
.slide-right-leave-to { opacity: 0; transform: translateX(30px); }
</style>
