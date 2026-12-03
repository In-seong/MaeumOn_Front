<template>
  <div class="min-h-screen bg-[#F5F5F5]">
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
    <div class="bg-white border-b border-[#E8E8E8]">
      <div class="max-w-5xl mx-auto flex items-center h-[56px] px-6">
        <button class="p-1 -ml-1 hover:bg-[#F5F5F5] rounded-lg transition-colors" @click="handleBack">
          <svg class="w-5 h-5 text-[#333]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/></svg>
        </button>
        <h1 class="text-[18px] font-bold text-[#222] ml-3">숨은 보험금 찾기</h1>
      </div>
    </div>

    <!-- 메인 컨텐츠 -->
    <div class="max-w-5xl mx-auto flex gap-6 px-6 py-6">
      <!-- 좌측: 스텝 네비게이션 -->
      <div class="w-[240px] shrink-0">
        <div class="bg-white rounded-[14px] border border-[#E8E8E8] p-4 sticky top-[80px]">
          <div
            v-for="(label, idx) in stepLabels"
            :key="idx"
            :class="[
              'flex items-center gap-3 py-3',
              idx > 0 ? 'border-t border-[#F0F0F0]' : ''
            ]"
          >
            <div
              :class="[
                'w-7 h-7 rounded-full flex items-center justify-center text-[12px] font-bold shrink-0',
                idx + 1 < currentStep ? 'bg-green-100 text-green-600' :
                idx + 1 === currentStep ? 'bg-[#FF6B2D] text-white' :
                'bg-[#F0F0F0] text-[#BBB]'
              ]"
            >
              <svg v-if="idx + 1 < currentStep" class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/></svg>
              <span v-else>{{ idx + 1 }}</span>
            </div>
            <span
              :class="[
                'text-[13px]',
                idx + 1 === currentStep ? 'text-[#222] font-bold' :
                idx + 1 < currentStep ? 'text-green-600' : 'text-[#BBB]'
              ]"
            >{{ label }}</span>
          </div>
        </div>
      </div>

      <!-- 우측: 현재 스텝 컨텐츠 -->
      <div class="flex-1 min-w-0">
        <!-- 에러 메시지 -->
        <div v-if="errorMessage" class="mb-4 bg-red-50 rounded-[14px] p-4 flex items-start gap-3">
          <svg class="w-5 h-5 text-red-400 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
          <div class="flex-1">
            <p class="text-[14px] text-red-700">{{ errorMessage }}</p>
            <button class="text-[12px] text-red-400 mt-1 underline" @click="errorMessage = ''">닫기</button>
          </div>
        </div>

        <div class="bg-white rounded-[14px] border border-[#E8E8E8] p-6">
          <StepCustomerInfo
            v-if="currentStep === 1"
            v-model="customerForm"
          />

          <StepConsent
            v-else-if="currentStep === 2"
            @update:template-ids="consentTemplateIds = $event"
            @update:all-agreed="allConsentsAgreed = $event"
          />

          <StepAuth
            v-else-if="currentStep === 3"
            :session-id="sessionId"
            :default-telecom="customerForm.customer_telecom"
            @auth-completed="onAuthCompleted"
          />

          <StepIdCard
            v-else-if="currentStep === 4"
            :session-id="sessionId"
            @uploaded="onIdCardUploaded"
          />

          <StepSignature
            v-else-if="currentStep === 5"
            :session-id="sessionId"
            @uploaded="onSignatureUploaded"
          />

          <StepFetching
            v-else-if="currentStep === 6"
            :session-id="sessionId"
            @completed="onAnalysisCompleted"
            @failed="onAnalysisFailed"
          />

          <StepResult
            v-else-if="currentStep === 7"
            :results="results"
            :total-amount="totalAmount"
            @start-claim="startClaim"
            @new-session="resetWizard"
          />
        </div>

        <!-- 하단 버튼 -->
        <div v-if="showBottomBtn" class="flex justify-end gap-3 mt-4">
          <button
            v-if="currentStep > 1 && currentStep < 6"
            class="px-6 py-2.5 border border-[#E0E0E0] text-[#888] text-[14px] font-medium rounded-[10px] hover:bg-[#F8F8F8] transition-colors"
            @click="currentStep--"
          >
            이전
          </button>
          <button
            class="px-8 py-2.5 bg-[#FF6B2D] text-white text-[14px] font-bold rounded-[10px] hover:bg-[#E86B15] transition-colors disabled:opacity-40"
            :disabled="!canNext"
            @click="nextStep"
          >
            {{ nextBtnText }}
          </button>
        </div>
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

const stepLabels = ['고객 정보', '동의서', '본인인증', '신분증', '전자서명', '조회/분석', '결과']
const currentStep = ref(1)
const sessionId = ref(0)
const loading = ref(false)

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
const errorMessage = ref('')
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
    // fallback
  }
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
  if (currentStep.value === 1) return '다음'
  if (currentStep.value === 2) return '동의하고 진행'
  if (currentStep.value === 4) return '다음'
  if (currentStep.value === 5) return '조회 시작'
  return '다음'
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
      currentStep.value = 2
    } else if (currentStep.value === 2) {
      await submitUnclaimedConsents(sessionId.value, {
        consent_template_ids: consentTemplateIds.value,
      })
      currentStep.value = 3
    } else if (currentStep.value === 4) {
      currentStep.value = 5
    } else if (currentStep.value === 5) {
      currentStep.value = 6
    }
  } catch (e: unknown) {
    const err = e as { response?: { data?: { message?: string } } }
    errorMessage.value = err.response?.data?.message ?? '처리 중 오류가 발생했습니다.'
  } finally {
    loading.value = false
  }
}

function onAuthCompleted() {
  currentStep.value = 4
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
  currentStep.value = 7
}

function onAnalysisFailed(msg: string) {
  errorMessage.value = msg
  currentStep.value = 3
}

function startClaim() {
  router.push({ name: 'agent-claim-select' })
}

function resetWizard() {
  currentStep.value = 1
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
  idCardUploaded.value = false
  signatureUploaded.value = false
  results.value = []
  totalAmount.value = 0
}

function handleBack() {
  if (currentStep.value > 1 && currentStep.value < 6) {
    currentStep.value--
  } else {
    router.back()
  }
}
</script>
