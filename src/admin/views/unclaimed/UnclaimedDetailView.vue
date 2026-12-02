<template>
  <div class="p-4 lg:p-6">
    <!-- 헤더 -->
    <div class="mb-6 flex items-center gap-3">
      <button class="p-1.5 hover:bg-[#F5F5F5] rounded-lg transition-colors" @click="router.push('/unclaimed')">
        <svg class="w-5 h-5 text-[#333]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/></svg>
      </button>
      <div>
        <h1 class="text-[20px] lg:text-[22px] font-bold text-[#333]">숨은 보험금 상세</h1>
        <p class="text-[13px] text-[#999] mt-0.5">세션 #{{ sessionId }}</p>
      </div>
    </div>

    <!-- 로딩 -->
    <div v-if="loading" class="text-center py-10">
      <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-[#FF7B22] mx-auto"></div>
    </div>

    <template v-else-if="session">
      <div class="grid lg:grid-cols-3 gap-4">
        <!-- 고객 정보 -->
        <div class="bg-white rounded-[14px] border border-[#E8E8E8] p-5">
          <h2 class="text-[15px] font-bold text-[#333] mb-4">고객 정보</h2>
          <dl class="space-y-3 text-[14px]">
            <div class="flex justify-between">
              <dt class="text-[#999]">이름</dt>
              <dd class="font-medium text-[#333]">{{ session.customer_name }}</dd>
            </div>
            <div class="flex justify-between">
              <dt class="text-[#999]">전화번호</dt>
              <dd class="text-[#333]">{{ formatPhone(session.customer_phone) }}</dd>
            </div>
            <div class="flex justify-between">
              <dt class="text-[#999]">생년월일</dt>
              <dd class="text-[#333]">{{ session.customer_birth_date }}</dd>
            </div>
            <div v-if="session.customer_address" class="flex justify-between">
              <dt class="text-[#999]">주소</dt>
              <dd class="text-[#333]">{{ session.customer_address }}</dd>
            </div>
          </dl>
        </div>

        <!-- 세션 정보 -->
        <div class="bg-white rounded-[14px] border border-[#E8E8E8] p-5">
          <h2 class="text-[15px] font-bold text-[#333] mb-4">세션 정보</h2>
          <dl class="space-y-3 text-[14px]">
            <div class="flex justify-between">
              <dt class="text-[#999]">상태</dt>
              <dd><span :class="statusBadgeClass(session.status)">{{ statusLabel(session.status) }}</span></dd>
            </div>
            <div class="flex justify-between">
              <dt class="text-[#999]">생성일</dt>
              <dd class="text-[#333]">{{ formatDateTime(session.created_at) }}</dd>
            </div>
            <div v-if="session.analyzed_at" class="flex justify-between">
              <dt class="text-[#999]">분석완료</dt>
              <dd class="text-[#333]">{{ formatDateTime(session.analyzed_at) }}</dd>
            </div>
            <div class="flex justify-between">
              <dt class="text-[#999]">총 미청구액</dt>
              <dd class="font-bold text-[#FF7B22]">{{ formatMoney(Number(session.total_unclaimed_amount ?? 0)) }}</dd>
            </div>
          </dl>
        </div>

        <!-- 담당설계사 지정 -->
        <div class="bg-white rounded-[14px] border border-[#E8E8E8] p-5">
          <h2 class="text-[15px] font-bold text-[#333] mb-4">담당 설계사</h2>
          <div v-if="session.agent" class="mb-3 p-3 bg-[#F9F9F9] rounded-[10px]">
            <p class="text-[14px] font-medium text-[#333]">{{ session.agent.name }}</p>
            <p class="text-[12px] text-[#999]">{{ session.agent_id }}</p>
          </div>
          <div v-else class="mb-3 text-[14px] text-[#999]">미지정</div>

          <div class="flex gap-2">
            <select
              v-model="selectedAgentId"
              class="flex-1 px-3 py-2.5 border border-[#E0E0E0] rounded-[10px] text-[14px] bg-white focus:outline-none focus:border-[#FF7B22]"
            >
              <option value="">설계사 선택</option>
              <option v-for="a in agentList" :key="a.agent_id" :value="a.agent_id">{{ a.name }}</option>
            </select>
            <button
              class="px-4 py-2.5 bg-[#FF7B22] text-white text-[13px] font-medium rounded-[10px] hover:bg-[#E56D1E] transition-colors disabled:opacity-40"
              :disabled="!selectedAgentId || assigning"
              @click="doAssignAgent"
            >
              {{ assigning ? '...' : '지정' }}
            </button>
          </div>
        </div>
      </div>

      <!-- 제출 서류 (신분증/서명) -->
      <div v-if="session.id_card_url || session.signature_url" class="mt-6 bg-white rounded-[14px] border border-[#E8E8E8] p-5">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-[15px] font-bold text-[#333]">제출 서류</h2>
          <div v-if="session.signature_url && session.status === 'completed'" class="flex gap-2">
            <button
              class="px-4 py-2 bg-[#FF7B22] text-white text-[13px] font-medium rounded-[10px] hover:bg-[#E56D1E] transition-colors flex items-center gap-1.5"
              @click="printProxyForm"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"/></svg>
              위임장 출력
            </button>
            <button
              class="px-4 py-2 border border-[#E0E0E0] text-[#666] text-[13px] font-medium rounded-[10px] hover:bg-[#F5F5F5] transition-colors flex items-center gap-1.5"
              @click="printConsentForm"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"/></svg>
              동의서 출력
            </button>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div v-if="session.id_card_url">
            <p class="text-[13px] text-[#999] mb-2">주민등록증</p>
            <img :src="session.id_card_url" alt="주민등록증" class="w-full max-w-[400px] rounded-lg border border-[#E8E8E8] cursor-pointer" @click="openImage(session.id_card_url)" />
          </div>
          <div v-if="session.signature_url">
            <p class="text-[13px] text-[#999] mb-2">서명</p>
            <img :src="session.signature_url" alt="서명" class="max-w-[300px] h-auto rounded-lg border border-[#E8E8E8] bg-white p-2" />
          </div>
        </div>
      </div>

      <!-- 분석 결과 -->
      <div class="mt-6 bg-white rounded-[14px] border border-[#E8E8E8] overflow-hidden">
        <div class="px-5 py-4 border-b border-[#E8E8E8] flex items-center justify-between">
          <h2 class="text-[15px] font-bold text-[#333]">분석 결과 ({{ session.results?.length ?? 0 }}건)</h2>
        </div>

        <div v-if="session.results && session.results.length > 0" class="overflow-x-auto">
          <table class="min-w-full divide-y divide-[#E8E8E8]">
            <thead class="bg-[#FAFAFA]">
              <tr>
                <th class="px-5 py-3 text-left text-[12px] font-medium text-[#999] uppercase">진료일</th>
                <th class="px-5 py-3 text-left text-[12px] font-medium text-[#999] uppercase">병원</th>
                <th class="px-5 py-3 text-left text-[12px] font-medium text-[#999] uppercase">진단</th>
                <th class="px-5 py-3 text-left text-[12px] font-medium text-[#999] uppercase">구분</th>
                <th class="px-5 py-3 text-right text-[12px] font-medium text-[#999] uppercase">진료비</th>
                <th class="px-5 py-3 text-right text-[12px] font-medium text-[#999] uppercase">예상청구액</th>
                <th class="px-5 py-3 text-left text-[12px] font-medium text-[#999] uppercase">매칭 보험</th>
                <th class="px-5 py-3 text-left text-[12px] font-medium text-[#999] uppercase">청구 상태</th>
                <th class="px-5 py-3 text-center text-[12px] font-medium text-[#999] uppercase">액션</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#F0F0F0]">
              <tr v-for="r in session.results" :key="r.result_id" class="hover:bg-[#FAFAFA]">
                <td class="px-5 py-4 text-[14px] text-[#333]">{{ r.visit_date ?? '-' }}</td>
                <td class="px-5 py-4 text-[14px] text-[#333]">{{ r.hospital_name ?? '-' }}</td>
                <td class="px-5 py-4 text-[14px] text-[#333] max-w-[200px] truncate">{{ r.diagnosis ?? '-' }}</td>
                <td class="px-5 py-4 text-[14px] text-[#999]">{{ r.treatment_type ?? '-' }}</td>
                <td class="px-5 py-4 text-[14px] text-right text-[#333]">{{ formatMoney(Number(r.total_cost ?? 0)) }}</td>
                <td class="px-5 py-4 text-[14px] text-right font-medium text-[#FF7B22]">{{ formatMoney(Number(r.estimated_claim_amount ?? 0)) }}</td>
                <td class="px-5 py-4 text-[14px] text-[#999]">{{ r.matched_insurance_product ?? '-' }}</td>
                <td class="px-5 py-4">
                  <span :class="claimStatusClass(r.claim_status)">{{ claimStatusLabel(r.claim_status) }}</span>
                </td>
                <td class="px-5 py-4 text-center">
                  <select
                    :value="r.claim_status"
                    class="px-2 py-1.5 border border-[#E0E0E0] rounded-lg text-[13px] bg-white focus:outline-none focus:border-[#FF7B22]"
                    @change="changeResultStatus(r.result_id, ($event.target as HTMLSelectElement).value)"
                  >
                    <option value="unclaimed">미청구</option>
                    <option value="claiming">청구중</option>
                    <option value="claimed">청구완료</option>
                    <option value="not_applicable">해당없음</option>
                  </select>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-else class="px-5 py-10 text-center text-[#999]">
          분석 결과가 없습니다.
        </div>
      </div>

      <!-- 국세청 연말정산간소화 데이터 -->
      <div v-if="ntsData.length > 0" class="mt-6 space-y-4">
        <template v-for="(group, gIdx) in ntsData" :key="gIdx">
          <!-- 보험료 (공제항목 2) -->
          <div v-if="group.resDeductibleItem === '2'" class="bg-white rounded-[14px] border border-[#E8E8E8] overflow-hidden">
            <div class="px-5 py-4 border-b border-[#E8E8E8] bg-blue-50/50">
              <h2 class="text-[15px] font-bold text-[#333]">
                <svg class="w-4 h-4 inline-block mr-1 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>
                국세청 보험료 공제자료
              </h2>
              <p class="text-[12px] text-[#999] mt-0.5">고객이 가입한 보험 목록 (연말정산간소화)</p>
            </div>
            <div v-if="group.resBasicList && group.resBasicList.length > 0" class="overflow-x-auto">
              <table class="min-w-full divide-y divide-[#E8E8E8]">
                <thead class="bg-[#FAFAFA]">
                  <tr>
                    <th class="px-5 py-3 text-left text-[12px] font-medium text-[#999]">보험사</th>
                    <th class="px-5 py-3 text-left text-[12px] font-medium text-[#999]">보험종류</th>
                    <th class="px-5 py-3 text-left text-[12px] font-medium text-[#999]">주피보험자</th>
                    <th class="px-5 py-3 text-left text-[12px] font-medium text-[#999]">계약자</th>
                    <th class="px-5 py-3 text-left text-[12px] font-medium text-[#999]">납입방법</th>
                    <th class="px-5 py-3 text-right text-[12px] font-medium text-[#999]">납입금액</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-[#F0F0F0]">
                  <tr v-for="(item, idx) in group.resBasicList" :key="idx" class="hover:bg-[#FAFAFA]">
                    <td class="px-5 py-3 text-[14px] text-[#333]">{{ item.resCompanyNm ?? '-' }}</td>
                    <td class="px-5 py-3 text-[14px] text-[#333]">{{ item.resInsureType ?? '-' }}</td>
                    <td class="px-5 py-3 text-[14px] text-[#333]">{{ item.resInsuredPerson ?? '-' }}</td>
                    <td class="px-5 py-3 text-[14px] text-[#333]">{{ item.resContractor ?? '-' }}</td>
                    <td class="px-5 py-3 text-[14px] text-[#999]">{{ item.resPaymentMethods ?? '-' }}</td>
                    <td class="px-5 py-3 text-[14px] text-right font-medium text-[#333]">{{ formatMoney(Number(String(item.resAmountPayment ?? '0').replace(/,/g, ''))) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div v-else class="px-5 py-6 text-center text-[#999] text-[14px]">보험료 공제 내역이 없습니다.</div>
          </div>

          <!-- 의료비 (공제항목 3) -->
          <div v-if="group.resDeductibleItem === '3'" class="bg-white rounded-[14px] border border-[#E8E8E8] overflow-hidden">
            <div class="px-5 py-4 border-b border-[#E8E8E8] bg-green-50/50">
              <h2 class="text-[15px] font-bold text-[#333]">
                <svg class="w-4 h-4 inline-block mr-1 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
                국세청 의료비 공제자료
              </h2>
              <p class="text-[12px] text-[#999] mt-0.5">의료비 지출 및 실손보험금 수령 내역</p>
            </div>
            <div v-if="group.resBasicList && group.resBasicList.length > 0" class="overflow-x-auto">
              <table class="min-w-full divide-y divide-[#E8E8E8]">
                <thead class="bg-[#FAFAFA]">
                  <tr>
                    <th class="px-5 py-3 text-left text-[12px] font-medium text-[#999]">의료기관/보험사</th>
                    <th class="px-5 py-3 text-left text-[12px] font-medium text-[#999]">구분</th>
                    <th class="px-5 py-3 text-left text-[12px] font-medium text-[#999]">대상자</th>
                    <th class="px-5 py-3 text-right text-[12px] font-medium text-[#999]">금액</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-[#F0F0F0]">
                  <tr v-for="(item, idx) in group.resBasicList" :key="idx" class="hover:bg-[#FAFAFA]">
                    <td class="px-5 py-3 text-[14px] text-[#333]">{{ item.resCompanyNm ?? '-' }}</td>
                    <td class="px-5 py-3 text-[14px] text-[#333]">{{ item.resType ?? '-' }}</td>
                    <td class="px-5 py-3 text-[14px] text-[#333]">{{ item.resUserNm ?? '-' }}</td>
                    <td class="px-5 py-3 text-[14px] text-right font-medium text-[#333]">{{ formatMoney(Number(String(item.resAmount ?? '0').replace(/,/g, ''))) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- 월별 상세 내역 -->
            <div v-if="group.resDetailList && group.resDetailList.length > 0">
              <div class="px-5 py-3 border-t border-[#E8E8E8] bg-[#FAFAFA]">
                <p class="text-[13px] font-medium text-[#666]">월별 상세 내역</p>
              </div>
              <div class="overflow-x-auto">
                <table class="min-w-full divide-y divide-[#E8E8E8]">
                  <thead class="bg-[#F8F8F8]">
                    <tr>
                      <th class="px-5 py-2.5 text-left text-[12px] font-medium text-[#999]">월분</th>
                      <th class="px-5 py-2.5 text-left text-[12px] font-medium text-[#999]">납부일자</th>
                      <th class="px-5 py-2.5 text-right text-[12px] font-medium text-[#999]">금액</th>
                      <th class="px-5 py-2.5 text-right text-[12px] font-medium text-[#999]">합계</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-[#F5F5F5]">
                    <tr v-for="(d, dIdx) in group.resDetailList" :key="dIdx">
                      <td class="px-5 py-2.5 text-[13px] text-[#333]">{{ d.resMonth ?? '-' }}</td>
                      <td class="px-5 py-2.5 text-[13px] text-[#999]">{{ d.resDatePayment ?? '-' }}</td>
                      <td class="px-5 py-2.5 text-[13px] text-right text-[#333]">{{ formatMoney(Number(String(d.resAmount ?? '0').replace(/,/g, ''))) }}</td>
                      <td class="px-5 py-2.5 text-[13px] text-right text-[#333]">{{ formatMoney(Number(String(d.resTotalAmount ?? '0').replace(/,/g, ''))) }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div v-if="!group.resBasicList?.length && !group.resDetailList?.length" class="px-5 py-6 text-center text-[#999] text-[14px]">의료비 공제 내역이 없습니다.</div>
          </div>
        </template>

        <!-- 기타 공제항목 (보험료/의료비 외) -->
        <template v-for="(group, gIdx) in ntsData" :key="'other-' + gIdx">
          <div v-if="group.resDeductibleItem !== '2' && group.resDeductibleItem !== '3'" class="bg-white rounded-[14px] border border-[#E8E8E8] overflow-hidden">
            <div class="px-5 py-4 border-b border-[#E8E8E8]">
              <h2 class="text-[15px] font-bold text-[#333]">국세청 공제항목 {{ group.resDeductibleItem }}</h2>
            </div>
            <div v-if="group.resBasicList && group.resBasicList.length > 0" class="p-5">
              <pre class="text-[12px] text-[#666] whitespace-pre-wrap break-all">{{ JSON.stringify(group.resBasicList, null, 2) }}</pre>
            </div>
          </div>
        </template>
      </div>

      <!-- NTS 데이터 없을 때 안내 -->
      <div v-else-if="session.status === 'completed' && !session.nts_fetched_at" class="mt-6 bg-[#FFF8F3] rounded-[14px] border border-[#FFE0C4] p-5 text-center">
        <p class="text-[14px] text-[#999]">국세청 연말정산간소화 데이터가 조회되지 않았습니다.</p>
        <p class="text-[12px] text-[#BBB] mt-1">심평원 진료내역만으로 분석되었습니다.</p>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { AdminUnclaimedSession, AdminAgent } from '../../types'
import { fetchUnclaimedSessionDetail, assignUnclaimedAgent, updateUnclaimedResultStatus, fetchAgents } from '../../services/adminApi'

const route = useRoute()
const router = useRouter()
const sessionId = Number(route.params.id)

const session = ref<AdminUnclaimedSession | null>(null)
const loading = ref(true)
const agentList = ref<AdminAgent[]>([])
const selectedAgentId = ref('')
const assigning = ref(false)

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

function statusBadgeClass(s: string): string {
  const base = 'inline-flex items-center px-2.5 py-1 text-[12px] font-medium rounded-full'
  if (s === 'completed') return `${base} bg-green-50 text-green-600`
  if (s === 'cancelled') return `${base} bg-gray-100 text-gray-500`
  if (s === 'analyzing' || s === 'fetching') return `${base} bg-blue-50 text-blue-600`
  return `${base} bg-[#FFF3ED] text-[#FF7B22]`
}

function claimStatusLabel(s: string): string {
  const map: Record<string, string> = {
    unclaimed: '미청구', claiming: '청구중', claimed: '청구완료', not_applicable: '해당없음',
  }
  return map[s] ?? s
}

function claimStatusClass(s: string): string {
  const base = 'inline-flex items-center px-2.5 py-1 text-[12px] font-medium rounded-full'
  if (s === 'claimed') return `${base} bg-green-50 text-green-600`
  if (s === 'claiming') return `${base} bg-blue-50 text-blue-600`
  if (s === 'not_applicable') return `${base} bg-gray-100 text-gray-500`
  return `${base} bg-[#FFF3ED] text-[#FF7B22]`
}

function formatPhone(phone?: string): string {
  if (!phone) return '-'
  const cleaned = phone.replace(/\D/g, '')
  if (cleaned.length === 11) return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 7)}-${cleaned.slice(7)}`
  return phone
}

function formatDateTime(d?: string): string {
  if (!d) return '-'
  return d.replace('T', ' ').slice(0, 16)
}

function formatMoney(amount: number): string {
  if (!amount) return '0원'
  return amount.toLocaleString('ko-KR') + '원'
}

function openImage(url?: string | null) {
  if (url) window.open(url, '_blank')
}

async function doAssignAgent() {
  if (!selectedAgentId.value) return
  assigning.value = true
  try {
    await assignUnclaimedAgent(sessionId, selectedAgentId.value)
    await loadDetail()
    selectedAgentId.value = ''
  } catch {
    // 실패
  } finally {
    assigning.value = false
  }
}

async function changeResultStatus(resultId: number, newStatus: string) {
  try {
    await updateUnclaimedResultStatus(resultId, { claim_status: newStatus })
    await loadDetail()
  } catch {
    // 실패
  }
}

function buildPrintPage(title: string, body: string): void {
  const s = session.value
  if (!s) return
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
  const body = `
    <h1>진료기록 열람 및 사본발급 위임장</h1>
    <p class="subtitle">(의료법 시행규칙 별지 제9호의3서식)</p>

    <p>본인은 아래 대리인에게 본인의 진료기록 열람 및 사본 발급을 위임합니다.</p>

    <h3 style="margin-top:24px; font-size:15px;">환자(위임인) 정보</h3>
    <table class="info">
      <tr><th>성명</th><td>${s.customer_name}</td></tr>
      <tr><th>생년월일</th><td>${birthDate}</td></tr>
      <tr><th>연락처</th><td>${formatPhone(s.customer_phone)}</td></tr>
      <tr><th>주소</th><td>${s.customer_address ?? ''} ${s.customer_detailed_address ?? ''}</td></tr>
    </table>

    <h3 style="margin-top:24px; font-size:15px;">대리인(수임인) 정보</h3>
    <table class="info">
      <tr><th>소속</th><td>(주)케어온 / 보험ON</td></tr>
      <tr><th>담당 설계사</th><td>${s.agent?.name ?? '-'}</td></tr>
      <tr><th>환자와의 관계</th><td>보험 설계사 (보험금 청구 대행)</td></tr>
    </table>

    <h3 style="margin-top:24px; font-size:15px;">위임 범위</h3>
    <table class="info">
      <tr><th>요청 서류</th><td>진료기록부, 진료비 계산서·영수증, 진료비 세부산정내역, 처방전, 진단서 등 보험금 청구에 필요한 일체의 의료기록</td></tr>
      <tr><th>사용 목적</th><td>보험금 청구</td></tr>
      <tr><th>유효기간</th><td>작성일로부터 90일</td></tr>
    </table>

    <p class="legal">
      「의료법」 제21조 및 같은 법 시행규칙 제13조의3에 따라 위 대리인에게 본인의 진료기록 열람 및 사본 발급 권한을 위임합니다.
    </p>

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
  const body = `
    <h1>진료기록 열람 및 사본 발급 동의서</h1>
    <p class="subtitle">(의료법 시행규칙 별지 제9호의2서식)</p>

    <p>본인은 아래의 진료기록에 대하여 열람 또는 사본 발급에 동의합니다.</p>

    <h3 style="margin-top:24px; font-size:15px;">환자 정보</h3>
    <table class="info">
      <tr><th>성명</th><td>${s.customer_name}</td></tr>
      <tr><th>생년월일</th><td>${birthDate}</td></tr>
      <tr><th>연락처</th><td>${formatPhone(s.customer_phone)}</td></tr>
      <tr><th>주소</th><td>${s.customer_address ?? ''} ${s.customer_detailed_address ?? ''}</td></tr>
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

async function loadDetail() {
  try {
    const res = await fetchUnclaimedSessionDetail(sessionId)
    session.value = res.data.data
  } catch {
    session.value = null
  }
}

async function loadAgents() {
  try {
    const res = await fetchAgents({ per_page: 100, is_active: 1 })
    agentList.value = res.data.data.data
  } catch {
    agentList.value = []
  }
}

onMounted(async () => {
  loading.value = true
  await Promise.all([loadDetail(), loadAgents()])
  loading.value = false
})
</script>
