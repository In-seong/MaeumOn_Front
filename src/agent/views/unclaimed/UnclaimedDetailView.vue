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
        <div class="flex items-center justify-between mb-3">
          <h2 class="text-[14px] font-bold text-[#333]">제출 서류</h2>
          <div v-if="session.signature_url && session.status === 'completed'" class="flex gap-2">
            <button
              class="px-3 py-1.5 bg-[#FF6B2D] text-white text-[12px] font-medium rounded-[8px] active:scale-[0.97] transition-all flex items-center gap-1"
              @click="printProxyForm"
            >
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"/></svg>
              위임장
            </button>
            <button
              class="px-3 py-1.5 border border-[#E0E0E0] text-[#666] text-[12px] font-medium rounded-[8px] active:scale-[0.97] transition-all flex items-center gap-1"
              @click="printConsentForm"
            >
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"/></svg>
              동의서
            </button>
          </div>
        </div>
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

function buildPrintPage(title: string, body: string): void {
  const win = window.open('', '_blank')
  if (!win) return
  win.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${title}</title>
<style>
  @page { size: A4; margin: 20mm; }
  body { font-family: 'Malgun Gothic', '맑은 고딕', sans-serif; font-size: 14px; line-height: 1.8; color: #111; padding: 20px; }
  h1 { font-size: 22px; text-align: center; margin-bottom: 4px; }
  .subtitle { text-align: center; font-size: 12px; color: #666; margin-bottom: 30px; }
  table.info { width: 100%; border-collapse: collapse; margin: 16px 0; }
  table.info th, table.info td { border: 1px solid #333; padding: 8px 12px; font-size: 13px; }
  table.info th { background: #f5f5f5; width: 120px; text-align: left; font-weight: 600; }
  .legal { font-size: 12px; color: #444; margin-top: 24px; line-height: 1.6; }
  .sig-area { margin-top: 40px; text-align: right; padding-right: 40px; }
  .sig-area .date { font-size: 14px; margin-bottom: 20px; text-align: center; }
  .sig-line { display: inline-block; position: relative; font-size: 14px; }
  .sig-line .seal-mark { display: inline-block; position: relative; width: 60px; text-align: center; }
  .sig-line .seal-mark img { position: absolute; top: -30px; left: -10px; width: 80px; height: 60px; object-fit: contain; opacity: 0.85; }
  .sig-line .seal-text { color: #ccc; font-size: 13px; }
  .footer { margin-top: 40px; font-size: 11px; color: #999; text-align: center; }
  @media print { body { padding: 0; } }
</style></head><body>${body}
<div class="footer">본 서류는 보험ON 시스템에서 전자적으로 생성되었습니다.</div>
</body></html>`)
  win.document.close()
  setTimeout(() => win.print(), 500)
}

function printProxyForm(): void {
  const s = session.value
  if (!s) return
  const createdDate = s.created_at ? s.created_at.slice(0, 10).replace(/-/g, '.') : ''
  const birthDate = s.customer_birth_date ?? ''
  const phone = s.customer_phone ? formatPhone(s.customer_phone) : ''
  const body = `
    <h1>진료기록 열람 및 사본발급 위임장</h1>
    <p class="subtitle">(의료법 시행규칙 별지 제9호의3서식)</p>
    <p>본인은 아래 대리인에게 본인의 진료기록 열람 및 사본 발급을 위임합니다.</p>
    <h3 style="margin-top:24px; font-size:15px;">환자(위임인) 정보</h3>
    <table class="info">
      <tr><th>성명</th><td>${s.customer_name}</td></tr>
      <tr><th>생년월일</th><td>${birthDate}</td></tr>
      <tr><th>연락처</th><td>${phone}</td></tr>
      <tr><th>주소</th><td>${s.customer_address ?? ''} ${(s as Record<string, unknown>).customer_detailed_address ?? ''}</td></tr>
    </table>
    <h3 style="margin-top:24px; font-size:15px;">대리인(수임인) 정보</h3>
    <table class="info">
      <tr><th>소속</th><td>(주)케어온 / 보험ON</td></tr>
      <tr><th>담당 설계사</th><td>-</td></tr>
      <tr><th>환자와의 관계</th><td>보험 설계사 (보험금 청구 대행)</td></tr>
    </table>
    <h3 style="margin-top:24px; font-size:15px;">위임 범위</h3>
    <table class="info">
      <tr><th>요청 서류</th><td>진료기록부, 진료비 계산서·영수증, 진료비 세부산정내역, 처방전, 진단서 등 보험금 청구에 필요한 일체의 의료기록</td></tr>
      <tr><th>사용 목적</th><td>보험금 청구</td></tr>
      <tr><th>유효기간</th><td>작성일로부터 90일</td></tr>
    </table>
    <p class="legal">「의료법」 제21조 및 같은 법 시행규칙 제13조의3에 따라 위 대리인에게 본인의 진료기록 열람 및 사본 발급 권한을 위임합니다.</p>
    <div class="sig-area">
      <p class="date">${createdDate}</p>
      <span class="sig-line">위임인(환자): ${s.customer_name} <span class="seal-mark">${s.signature_url ? `<img src="${s.signature_url}" alt="서명" />` : ''}<span class="seal-text">(인)</span></span></span>
    </div>`
  buildPrintPage('위임장 - ' + s.customer_name, body)
}

function printConsentForm(): void {
  const s = session.value
  if (!s) return
  const createdDate = s.created_at ? s.created_at.slice(0, 10).replace(/-/g, '.') : ''
  const birthDate = s.customer_birth_date ?? ''
  const phone = s.customer_phone ? formatPhone(s.customer_phone) : ''
  const body = `
    <h1>진료기록 열람 및 사본 발급 동의서</h1>
    <p class="subtitle">(의료법 시행규칙 별지 제9호의2서식)</p>
    <p>본인은 아래의 진료기록에 대하여 열람 또는 사본 발급에 동의합니다.</p>
    <h3 style="margin-top:24px; font-size:15px;">환자 정보</h3>
    <table class="info">
      <tr><th>성명</th><td>${s.customer_name}</td></tr>
      <tr><th>생년월일</th><td>${birthDate}</td></tr>
      <tr><th>연락처</th><td>${phone}</td></tr>
      <tr><th>주소</th><td>${s.customer_address ?? ''} ${(s as Record<string, unknown>).customer_detailed_address ?? ''}</td></tr>
    </table>
    <h3 style="margin-top:24px; font-size:15px;">요청 내용</h3>
    <table class="info">
      <tr><th>요청 서류</th><td>진료기록부, 진료비 계산서·영수증, 진료비 세부산정내역, 처방전, 진단서 등 제증명 서류</td></tr>
      <tr><th>사용 목적</th><td>보험금 청구</td></tr>
    </table>
    <p class="legal">
      「의료법」 제21조 및 같은 법 시행규칙 제13조의3에 따라 위 진료기록의 열람 또는 사본 발급에 동의합니다.<br>
      ※ 본 동의서는 전자적 방법으로 작성되었으며, 자필 서명과 동등한 효력을 가집니다.
    </p>
    <div class="sig-area">
      <p class="date">${createdDate}</p>
      <span class="sig-line">환자: ${s.customer_name} <span class="seal-mark">${s.signature_url ? `<img src="${s.signature_url}" alt="서명" />` : ''}<span class="seal-text">(인)</span></span></span>
    </div>`
  buildPrintPage('동의서 - ' + s.customer_name, body)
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
