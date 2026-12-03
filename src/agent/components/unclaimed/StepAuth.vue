<template>
  <div class="space-y-5">
    <div class="text-center mb-2">
      <h3 class="text-[20px] font-bold text-[#222]">본인인증</h3>
      <p class="text-[14px] text-[#888] mt-1">고객님의 휴대폰 간편인증으로 본인확인을 진행합니다</p>
    </div>

    <!-- 인증 방식 선택 -->
    <div v-if="authStatus === 'idle'" class="space-y-5">
      <div class="bg-white rounded-[16px] border border-[#E8E8E8] p-5 shadow-sm space-y-4">
        <div>
          <label class="block text-[13px] text-[#888] mb-2 font-medium">통신사 선택</label>
          <div class="grid grid-cols-3 gap-2">
            <button
              v-for="t in telecomCodes"
              :key="t.value"
              :class="[
                'py-3 rounded-[12px] text-[14px] font-medium border-2 transition-all',
                telecom === t.value
                  ? 'border-[#FF6B2D] bg-[#FFF3ED] text-[#FF6B2D]'
                  : 'border-[#E0E0E0] text-[#888] active:border-[#CCC]'
              ]"
              @click="telecom = t.value"
            >
              {{ t.label }}
            </button>
          </div>
        </div>

        <div>
          <label class="block text-[13px] text-[#888] mb-2 font-medium">인증 방식 선택</label>
          <div class="grid grid-cols-2 gap-3">
            <button
              v-for="m in authMethods"
              :key="m.value"
              :class="[
                'py-4 rounded-[14px] text-[15px] font-medium border-2 transition-all',
                loginTypeLevel === m.value
                  ? 'border-[#FF6B2D] bg-[#FFF3ED] text-[#FF6B2D] shadow-sm'
                  : 'border-[#E0E0E0] text-[#666] active:border-[#CCC]'
              ]"
              @click="loginTypeLevel = m.value"
            >
              {{ m.label }}
            </button>
          </div>
        </div>
      </div>

      <button
        class="w-full py-4 bg-[#FF6B2D] text-white text-[16px] font-bold rounded-[14px] active:scale-[0.98] transition-all disabled:opacity-40 shadow-lg shadow-[#FF6B2D]/20"
        :disabled="!canRequest"
        @click="requestAuth"
      >
        인증 요청
      </button>
    </div>

    <!-- 인증 요청 중 -->
    <div v-else-if="authStatus === 'requesting'" class="bg-white rounded-[16px] border border-[#E8E8E8] p-10 text-center shadow-sm">
      <div class="animate-spin rounded-full h-14 w-14 border-4 border-[#FFE0C4] border-t-[#FF6B2D] mx-auto mb-5" />
      <p class="text-[16px] text-[#333] font-bold">인증 요청 중...</p>
      <p class="text-[13px] text-[#999] mt-2">잠시만 기다려주세요</p>
    </div>

    <!-- 인증 대기 -->
    <div v-else-if="authStatus === 'waiting'" class="bg-white rounded-[16px] border-2 border-[#FF6B2D] p-8 text-center shadow-sm">
      <template v-if="!confirming">
        <div class="w-20 h-20 bg-[#FFF3ED] rounded-full flex items-center justify-center mx-auto mb-5">
          <svg class="w-10 h-10 text-[#FF6B2D]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"/></svg>
        </div>
        <p class="text-[18px] text-[#222] font-bold">간편인증 앱을 확인해주세요</p>
        <p class="text-[14px] text-[#888] mt-2">고객님 휴대폰의 인증 앱에서<br/>인증을 완료해주세요</p>
        <div class="mt-4 inline-flex items-center gap-1.5 bg-[#FFF3ED] rounded-full px-4 py-1.5">
          <svg class="w-4 h-4 text-[#FF6B2D]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
          <span class="text-[13px] text-[#FF6B2D] font-bold">제한시간 3분</span>
        </div>
      </template>
      <template v-else>
        <div class="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-5">
          <svg class="w-10 h-10 text-[#34C759]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
        </div>
        <p class="text-[18px] text-[#222] font-bold">인증 완료</p>
        <p class="text-[14px] text-[#888] mt-2">진료 데이터를 가져오는 중입니다...</p>
        <div class="mt-4">
          <div class="animate-spin rounded-full h-8 w-8 border-4 border-[#FFE0C4] border-t-[#FF6B2D] mx-auto" />
        </div>
      </template>

      <p v-if="errorMsg && !confirming" class="mt-3 text-[13px] text-[#FF6B2D]">{{ errorMsg }}</p>

      <button
        v-if="!confirming"
        class="mt-6 w-full py-4 bg-[#FF6B2D] text-white text-[16px] font-bold rounded-[14px] active:scale-[0.98] transition-all disabled:opacity-40 shadow-lg shadow-[#FF6B2D]/20"
        @click="confirmAuth"
      >
        인증 완료 확인
      </button>
    </div>

    <!-- 인증 완료 -->
    <div v-else-if="authStatus === 'completed'" class="bg-white rounded-[16px] border-2 border-[#34C759] p-10 text-center shadow-sm">
      <div class="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-5">
        <svg class="w-10 h-10 text-[#34C759]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
      </div>
      <p class="text-[18px] text-[#222] font-bold">인증 완료</p>
      <p class="text-[14px] text-[#888] mt-2">본인인증이 정상적으로 완료되었습니다</p>
    </div>

    <!-- 인증 실패 -->
    <div v-else-if="authStatus === 'failed'" class="bg-white rounded-[16px] border-2 border-red-300 p-8 text-center shadow-sm">
      <div class="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-5">
        <svg class="w-10 h-10 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
      </div>
      <p class="text-[18px] text-[#222] font-bold">인증 실패</p>
      <p class="text-[14px] text-red-500 mt-2">{{ errorMsg }}</p>
      <button
        class="mt-6 w-full py-3.5 border-2 border-[#FF6B2D] text-[#FF6B2D] text-[15px] font-bold rounded-[14px] active:bg-[#FFF8F3] transition-colors"
        @click="resetAuth"
      >
        다시 시도
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { startUnclaimedFetch, confirmUnclaimedFetch } from '../../services/agentApi'

const props = defineProps<{
  sessionId: number
  defaultTelecom?: string
}>()

const emit = defineEmits<{
  'auth-completed': []
}>()

const telecom = ref(props.defaultTelecom ?? '')
const loginTypeLevel = ref('1')
const authStatus = ref<'idle' | 'requesting' | 'waiting' | 'completed' | 'failed'>('idle')
const confirming = ref(false)
const errorMsg = ref('')

const telecomCodes = [
  { value: '0', label: 'SKT' },
  { value: '1', label: 'KT' },
  { value: '2', label: 'LGU+' },
  { value: '3', label: 'SKT 알뜰폰' },
  { value: '4', label: 'KT 알뜰폰' },
  { value: '5', label: 'LGU+ 알뜰폰' },
]

const authMethods = [
  { value: '1', label: '카카오톡' },
  { value: '5', label: 'PASS' },
  { value: '6', label: '네이버' },
  { value: '4', label: 'PAYCO' },
]

const canRequest = computed(() => telecom.value !== '' && loginTypeLevel.value !== '')

async function requestAuth() {
  authStatus.value = 'requesting'
  errorMsg.value = ''
  try {
    const res = await startUnclaimedFetch(props.sessionId, {
      loginTypeLevel: loginTypeLevel.value,
      telecom: telecom.value,
    })
    const body = res.data as unknown as Record<string, unknown>
    if (body.two_way) {
      authStatus.value = 'waiting'
    } else if (body.success) {
      authStatus.value = 'completed'
      emit('auth-completed')
    } else {
      authStatus.value = 'failed'
      errorMsg.value = (body.message as string) || '인증 요청에 실패했습니다.'
    }
  } catch (e: unknown) {
    authStatus.value = 'failed'
    const err = e as { response?: { data?: { message?: string } } }
    errorMsg.value = err.response?.data?.message ?? '인증 요청에 실패했습니다.'
  }
}

async function confirmAuth() {
  confirming.value = true
  errorMsg.value = ''
  try {
    const res = await confirmUnclaimedFetch(props.sessionId, {})
    const body = res.data as unknown as Record<string, unknown>
    if (body.success) {
      authStatus.value = 'completed'
      emit('auth-completed')
    } else if (body.two_way) {
      authStatus.value = 'waiting'
      errorMsg.value = '아직 인증이 완료되지 않았습니다. 고객님의 인증 완료 후 다시 확인해주세요.'
    } else {
      authStatus.value = 'failed'
      errorMsg.value = (body.message as string) || '인증 확인에 실패했습니다.'
    }
  } catch (e: unknown) {
    authStatus.value = 'failed'
    const err = e as { response?: { data?: { message?: string; two_way?: boolean } } }
    errorMsg.value = err.response?.data?.message ?? '인증 확인에 실패했습니다.'
  } finally {
    confirming.value = false
  }
}

function resetAuth() {
  authStatus.value = 'idle'
  errorMsg.value = ''
}
</script>
