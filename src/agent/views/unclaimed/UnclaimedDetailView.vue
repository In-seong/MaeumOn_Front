<template>
  <div class="min-h-screen bg-[#F5F5F5]">
    <!-- 헤더 -->
    <div class="bg-white border-b border-[#E8E8E8] px-4 py-3 flex items-center gap-3">
      <button class="p-1" @click="router.back()">
        <svg class="w-5 h-5 text-[#333]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/></svg>
      </button>
      <h1 class="text-[17px] font-bold text-[#333]">숨은 보험금 상세</h1>
    </div>

    <div v-if="loading" class="text-center py-10">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-[#FF6B2D] mx-auto"></div>
    </div>

    <div v-else-if="session" class="p-4 space-y-4 pb-20">
      <!-- 고객 정보 -->
      <div class="bg-white rounded-[14px] border border-[#E8E8E8] p-4">
        <h2 class="text-[14px] font-bold text-[#333] mb-3">고객 정보</h2>
        <dl class="space-y-2 text-[14px]">
          <div class="flex justify-between"><dt class="text-[#999]">이름</dt><dd class="text-[#333] font-medium">{{ session.customer_name }}</dd></div>
          <div class="flex justify-between"><dt class="text-[#999]">전화번호</dt><dd class="text-[#333]">{{ formatPhone(session.customer_phone) }}</dd></div>
          <div class="flex justify-between"><dt class="text-[#999]">생년월일</dt><dd class="text-[#333]">{{ session.customer_birth_date }}</dd></div>
          <div v-if="session.customer_address" class="flex justify-between"><dt class="text-[#999]">주소</dt><dd class="text-[#333]">{{ session.customer_address }}</dd></div>
        </dl>
      </div>

      <!-- 세션 상태 -->
      <div class="bg-white rounded-[14px] border border-[#E8E8E8] p-4">
        <div class="flex justify-between items-center mb-3">
          <h2 class="text-[14px] font-bold text-[#333]">조회 정보</h2>
          <span :class="statusClass(session.status)">{{ statusLabel(session.status) }}</span>
        </div>
        <dl class="space-y-2 text-[14px]">
          <div class="flex justify-between"><dt class="text-[#999]">조회일</dt><dd class="text-[#333]">{{ formatDate(session.created_at) }}</dd></div>
          <div v-if="session.analyzed_at" class="flex justify-between"><dt class="text-[#999]">분석완료</dt><dd class="text-[#333]">{{ formatDate(session.analyzed_at) }}</dd></div>
          <div class="flex justify-between">
            <dt class="text-[#999]">총 미청구 예상액</dt>
            <dd class="font-bold text-[#FF6B2D]">{{ formatMoney(Number(session.total_unclaimed_amount ?? 0)) }}</dd>
          </div>
        </dl>
      </div>

      <!-- 제출 서류 -->
      <div v-if="session.id_card_url || session.signature_url" class="bg-white rounded-[14px] border border-[#E8E8E8] p-4">
        <h2 class="text-[14px] font-bold text-[#333] mb-3">제출 서류</h2>
        <div class="space-y-3">
          <div v-if="session.id_card_url">
            <p class="text-[12px] text-[#999] mb-1.5">주민등록증</p>
            <img :src="session.id_card_url" alt="주민등록증" class="w-full max-w-[300px] rounded-lg border border-[#E8E8E8]" @click="openImage(session.id_card_url)" />
          </div>
          <div v-if="session.signature_url">
            <p class="text-[12px] text-[#999] mb-1.5">서명</p>
            <img :src="session.signature_url" alt="서명" class="max-w-[200px] rounded-lg border border-[#E8E8E8] bg-white p-2" />
          </div>
        </div>
      </div>

      <!-- 분석 결과 -->
      <div v-if="results.length > 0" class="bg-white rounded-[14px] border border-[#E8E8E8] overflow-hidden">
        <div class="px-4 py-3 border-b border-[#E8E8E8]">
          <h2 class="text-[14px] font-bold text-[#333]">분석 결과 ({{ results.length }}건)</h2>
        </div>
        <div class="divide-y divide-[#F0F0F0]">
          <div v-for="r in results" :key="r.result_id" class="px-4 py-3">
            <div class="flex justify-between items-start mb-1">
              <span class="text-[14px] font-medium text-[#333]">{{ r.hospital_name ?? '-' }}</span>
              <span :class="claimStatusClass(r.claim_status)">{{ claimStatusLabel(r.claim_status) }}</span>
            </div>
            <div class="flex justify-between text-[13px]">
              <span class="text-[#999]">{{ r.visit_date ?? '-' }} / {{ r.treatment_type ?? '-' }}</span>
              <span class="font-medium text-[#FF6B2D]">{{ formatMoney(Number(r.estimated_claim_amount ?? 0)) }}</span>
            </div>
            <div v-if="r.diagnosis" class="text-[12px] text-[#BBB] mt-0.5 truncate">{{ r.diagnosis }}</div>
          </div>
        </div>
      </div>

      <!-- NTS 보험료 데이터 -->
      <template v-for="(group, gIdx) in ntsData" :key="gIdx">
        <div v-if="group.resDeductibleItem === '2' && group.resBasicList?.length" class="bg-white rounded-[14px] border border-[#E8E8E8] overflow-hidden">
          <div class="px-4 py-3 border-b border-[#E8E8E8] bg-blue-50/50">
            <h2 class="text-[14px] font-bold text-[#333]">
              <svg class="w-4 h-4 inline-block mr-1 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>
              국세청 보험료 공제자료
            </h2>
          </div>
          <div class="divide-y divide-[#F0F0F0]">
            <div v-for="(item, idx) in group.resBasicList" :key="idx" class="px-4 py-3">
              <div class="flex justify-between items-start">
                <span class="text-[14px] font-medium text-[#333]">{{ item.resCompanyNm ?? '-' }}</span>
                <span class="text-[14px] font-medium text-[#333]">{{ formatMoney(Number(String(item.resAmountPayment ?? '0').replace(/,/g, ''))) }}</span>
              </div>
              <div class="text-[12px] text-[#999] mt-0.5">{{ item.resInsureType ?? '-' }} / {{ item.resInsuredPerson ?? '-' }}</div>
            </div>
          </div>
        </div>

        <!-- NTS 의료비 데이터 -->
        <div v-if="group.resDeductibleItem === '3' && group.resBasicList?.length" class="bg-white rounded-[14px] border border-[#E8E8E8] overflow-hidden">
          <div class="px-4 py-3 border-b border-[#E8E8E8] bg-green-50/50">
            <h2 class="text-[14px] font-bold text-[#333]">
              <svg class="w-4 h-4 inline-block mr-1 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
              국세청 의료비 공제자료
            </h2>
          </div>
          <div class="divide-y divide-[#F0F0F0]">
            <div v-for="(item, idx) in group.resBasicList" :key="idx" class="px-4 py-3">
              <div class="flex justify-between items-start">
                <span class="text-[14px] font-medium text-[#333]">{{ item.resCompanyNm ?? '-' }}</span>
                <span class="text-[14px] font-medium text-[#333]">{{ formatMoney(Number(String(item.resAmount ?? '0').replace(/,/g, ''))) }}</span>
              </div>
              <div class="text-[12px] text-[#999] mt-0.5">{{ item.resType ?? '-' }} / {{ item.resUserNm ?? '-' }}</div>
            </div>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { UnclaimedSession, UnclaimedResult } from '../../types'
import { fetchUnclaimedSession, fetchUnclaimedResults } from '../../services/agentApi'

const route = useRoute()
const router = useRouter()
const sessionId = Number(route.params.sessionId)

const session = ref<UnclaimedSession | null>(null)
const results = ref<UnclaimedResult[]>([])
const loading = ref(true)

interface NtsItem {
  resDeductibleItem?: string
  resBasicList?: Record<string, string>[]
  resDetailList?: Record<string, string>[]
}

const ntsData = computed<NtsItem[]>(() => {
  if (!session.value) return []
  const raw = session.value.nts_insurance_data
  if (!raw || !Array.isArray(raw)) return []
  return raw as NtsItem[]
})

function statusLabel(s: string): string {
  const map: Record<string, string> = {
    consent: '동의서', identity_verify: '본인인증', id_upload: '신분증',
    signature: '서명', fetching: '조회중', analyzing: '분석중',
    completed: '완료', cancelled: '취소',
  }
  return map[s] ?? s
}

function statusClass(s: string): string {
  const base = 'text-[12px] font-medium px-2.5 py-1 rounded-full'
  if (s === 'completed') return `${base} bg-green-50 text-green-600`
  if (s === 'cancelled') return `${base} bg-gray-100 text-gray-500`
  return `${base} bg-[#FFF3ED] text-[#FF6B2D]`
}

function claimStatusLabel(s: string): string {
  const map: Record<string, string> = { unclaimed: '미청구', claiming: '청구중', claimed: '청구완료', not_applicable: '해당없음' }
  return map[s] ?? s
}

function claimStatusClass(s: string): string {
  const base = 'text-[11px] font-medium px-2 py-0.5 rounded-full'
  if (s === 'claimed') return `${base} bg-green-50 text-green-600`
  if (s === 'claiming') return `${base} bg-blue-50 text-blue-600`
  if (s === 'not_applicable') return `${base} bg-gray-100 text-gray-500`
  return `${base} bg-[#FFF3ED] text-[#FF6B2D]`
}

function formatDate(d: string): string { return d.replace('T', ' ').slice(0, 16) }
function formatPhone(p: string): string {
  const c = p.replace(/\D/g, '')
  if (c.length === 11) return `${c.slice(0, 3)}-****-${c.slice(7)}`
  return p
}
function formatMoney(n: number): string {
  if (!n) return '0원'
  return n.toLocaleString('ko-KR') + '원'
}

function openImage(url?: string | null) {
  if (url) window.open(url, '_blank')
}

onMounted(async () => {
  try {
    const [sRes, rRes] = await Promise.all([
      fetchUnclaimedSession(sessionId),
      fetchUnclaimedResults(sessionId),
    ])
    session.value = sRes.data.data
    results.value = rRes.data.data
  } catch {
    session.value = null
  } finally {
    loading.value = false
  }
})
</script>
