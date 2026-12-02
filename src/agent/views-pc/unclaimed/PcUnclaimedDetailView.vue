<template>
  <div class="max-w-[1200px] mx-auto p-6">
    <!-- 헤더 -->
    <div class="flex items-center gap-3 mb-6">
      <button class="p-1.5 hover:bg-[#F5F5F5] rounded-lg transition-colors" @click="router.back()">
        <svg class="w-5 h-5 text-[#333]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/></svg>
      </button>
      <h1 class="text-[22px] font-bold text-[#333]">숨은 보험금 상세</h1>
      <span v-if="session" :class="statusClass(session.status)">{{ statusLabel(session.status) }}</span>
    </div>

    <div v-if="loading" class="text-center py-16">
      <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-[#FF6B2D] mx-auto"></div>
    </div>

    <div v-else-if="session" class="space-y-6">
      <!-- 상단 2열 그리드: 고객정보 + 조회정보 -->
      <div class="grid grid-cols-2 gap-6">
        <!-- 고객 정보 -->
        <div class="bg-white rounded-[14px] border border-[#E8E8E8] p-5">
          <h2 class="text-[15px] font-bold text-[#333] mb-4">고객 정보</h2>
          <dl class="space-y-3 text-[14px]">
            <div class="flex justify-between"><dt class="text-[#999]">이름</dt><dd class="text-[#333] font-medium">{{ session.customer_name }}</dd></div>
            <div class="flex justify-between"><dt class="text-[#999]">전화번호</dt><dd class="text-[#333]">{{ formatPhone(session.customer_phone) }}</dd></div>
            <div class="flex justify-between"><dt class="text-[#999]">생년월일</dt><dd class="text-[#333]">{{ session.customer_birth_date }}</dd></div>
            <div v-if="session.customer_address" class="flex justify-between"><dt class="text-[#999]">주소</dt><dd class="text-[#333]">{{ session.customer_address }}</dd></div>
          </dl>
        </div>

        <!-- 조회 정보 -->
        <div class="bg-white rounded-[14px] border border-[#E8E8E8] p-5">
          <h2 class="text-[15px] font-bold text-[#333] mb-4">조회 정보</h2>
          <dl class="space-y-3 text-[14px]">
            <div class="flex justify-between"><dt class="text-[#999]">조회일</dt><dd class="text-[#333]">{{ formatDate(session.created_at) }}</dd></div>
            <div v-if="session.analyzed_at" class="flex justify-between"><dt class="text-[#999]">분석완료</dt><dd class="text-[#333]">{{ formatDate(session.analyzed_at) }}</dd></div>
            <div class="flex justify-between">
              <dt class="text-[#999]">총 미청구 예상액</dt>
              <dd class="text-[18px] font-bold text-[#FF6B2D]">{{ formatMoney(Number(session.total_unclaimed_amount ?? 0)) }}</dd>
            </div>
          </dl>
        </div>
      </div>

      <!-- 제출 서류 -->
      <div v-if="session.id_card_url || session.signature_url" class="bg-white rounded-[14px] border border-[#E8E8E8] p-5">
        <h2 class="text-[15px] font-bold text-[#333] mb-4">제출 서류</h2>
        <div class="grid grid-cols-2 gap-6">
          <div v-if="session.id_card_url">
            <p class="text-[13px] text-[#999] mb-2">주민등록증</p>
            <img :src="session.id_card_url" alt="주민등록증" class="w-full max-w-[400px] rounded-lg border border-[#E8E8E8] cursor-pointer hover:opacity-90 transition-opacity" @click="openImage(session.id_card_url)" />
          </div>
          <div v-if="session.signature_url">
            <p class="text-[13px] text-[#999] mb-2">서명</p>
            <img :src="session.signature_url" alt="서명" class="max-w-[300px] h-auto rounded-lg border border-[#E8E8E8] bg-white p-3" />
          </div>
        </div>
      </div>

      <!-- 분석 결과 -->
      <div v-if="results.length > 0" class="bg-white rounded-[14px] border border-[#E8E8E8] overflow-hidden">
        <div class="px-5 py-4 border-b border-[#E8E8E8]">
          <h2 class="text-[15px] font-bold text-[#333]">분석 결과 ({{ results.length }}건)</h2>
        </div>
        <table class="min-w-full divide-y divide-[#E8E8E8]">
          <thead class="bg-[#FAFAFA]">
            <tr>
              <th class="px-5 py-3 text-left text-[12px] font-medium text-[#999]">병원명</th>
              <th class="px-5 py-3 text-left text-[12px] font-medium text-[#999]">진료일</th>
              <th class="px-5 py-3 text-left text-[12px] font-medium text-[#999]">진단명</th>
              <th class="px-5 py-3 text-left text-[12px] font-medium text-[#999]">진료유형</th>
              <th class="px-5 py-3 text-right text-[12px] font-medium text-[#999]">예상 청구액</th>
              <th class="px-5 py-3 text-left text-[12px] font-medium text-[#999]">상태</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#F0F0F0]">
            <tr v-for="r in results" :key="r.result_id">
              <td class="px-5 py-3 text-[14px] font-medium text-[#333]">{{ r.hospital_name ?? '-' }}</td>
              <td class="px-5 py-3 text-[14px] text-[#666]">{{ r.visit_date ?? '-' }}</td>
              <td class="px-5 py-3 text-[14px] text-[#666] max-w-[200px] truncate">{{ r.diagnosis ?? '-' }}</td>
              <td class="px-5 py-3 text-[14px] text-[#666]">{{ r.treatment_type ?? '-' }}</td>
              <td class="px-5 py-3 text-[14px] text-right font-medium text-[#FF6B2D]">{{ formatMoney(Number(r.estimated_claim_amount ?? 0)) }}</td>
              <td class="px-5 py-3"><span :class="claimStatusClass(r.claim_status)">{{ claimStatusLabel(r.claim_status) }}</span></td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- NTS 데이터 -->
      <template v-for="(group, gIdx) in ntsData" :key="gIdx">
        <div v-if="group.resDeductibleItem === '2' && group.resBasicList?.length" class="bg-white rounded-[14px] border border-[#E8E8E8] overflow-hidden">
          <div class="px-5 py-4 border-b border-[#E8E8E8] bg-blue-50/50">
            <h2 class="text-[15px] font-bold text-[#333]">
              <svg class="w-4 h-4 inline-block mr-1 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>
              국세청 보험료 공제자료
            </h2>
          </div>
          <table class="min-w-full divide-y divide-[#E8E8E8]">
            <thead class="bg-[#FAFAFA]">
              <tr>
                <th class="px-5 py-3 text-left text-[12px] font-medium text-[#999]">보험사</th>
                <th class="px-5 py-3 text-left text-[12px] font-medium text-[#999]">보험종류</th>
                <th class="px-5 py-3 text-left text-[12px] font-medium text-[#999]">피보험자</th>
                <th class="px-5 py-3 text-right text-[12px] font-medium text-[#999]">납입보험료</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#F0F0F0]">
              <tr v-for="(item, idx) in group.resBasicList" :key="idx">
                <td class="px-5 py-3 text-[14px] font-medium text-[#333]">{{ item.resCompanyNm ?? '-' }}</td>
                <td class="px-5 py-3 text-[14px] text-[#666]">{{ item.resInsureType ?? '-' }}</td>
                <td class="px-5 py-3 text-[14px] text-[#666]">{{ item.resInsuredPerson ?? '-' }}</td>
                <td class="px-5 py-3 text-[14px] text-right font-medium text-[#333]">{{ formatMoney(Number(String(item.resAmountPayment ?? '0').replace(/,/g, ''))) }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="group.resDeductibleItem === '3' && group.resBasicList?.length" class="bg-white rounded-[14px] border border-[#E8E8E8] overflow-hidden">
          <div class="px-5 py-4 border-b border-[#E8E8E8] bg-green-50/50">
            <h2 class="text-[15px] font-bold text-[#333]">
              <svg class="w-4 h-4 inline-block mr-1 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
              국세청 의료비 공제자료
            </h2>
          </div>
          <table class="min-w-full divide-y divide-[#E8E8E8]">
            <thead class="bg-[#FAFAFA]">
              <tr>
                <th class="px-5 py-3 text-left text-[12px] font-medium text-[#999]">의료기관</th>
                <th class="px-5 py-3 text-left text-[12px] font-medium text-[#999]">구분</th>
                <th class="px-5 py-3 text-left text-[12px] font-medium text-[#999]">이용자</th>
                <th class="px-5 py-3 text-right text-[12px] font-medium text-[#999]">금액</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#F0F0F0]">
              <tr v-for="(item, idx) in group.resBasicList" :key="idx">
                <td class="px-5 py-3 text-[14px] font-medium text-[#333]">{{ item.resCompanyNm ?? '-' }}</td>
                <td class="px-5 py-3 text-[14px] text-[#666]">{{ item.resType ?? '-' }}</td>
                <td class="px-5 py-3 text-[14px] text-[#666]">{{ item.resUserNm ?? '-' }}</td>
                <td class="px-5 py-3 text-[14px] text-right font-medium text-[#333]">{{ formatMoney(Number(String(item.resAmount ?? '0').replace(/,/g, ''))) }}</td>
              </tr>
            </tbody>
          </table>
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
  const base = 'text-[13px] font-medium px-3 py-1 rounded-full'
  if (s === 'completed') return `${base} bg-green-50 text-green-600`
  if (s === 'cancelled') return `${base} bg-gray-100 text-gray-500`
  return `${base} bg-[#FFF3ED] text-[#FF6B2D]`
}

function claimStatusLabel(s: string): string {
  const map: Record<string, string> = { unclaimed: '미청구', claiming: '청구중', claimed: '청구완료', not_applicable: '해당없음' }
  return map[s] ?? s
}

function claimStatusClass(s: string): string {
  const base = 'text-[12px] font-medium px-2.5 py-1 rounded-full'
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
