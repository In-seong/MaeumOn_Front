<template>
  <div class="p-4 lg:p-6">
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-[20px] lg:text-[22px] font-bold text-[#333]">미팅 활동 관리</h1>
        <p class="text-[13px] text-[#999] mt-1">설계사별 미팅 활동을 조회하고 엑셀로 다운로드합니다.</p>
      </div>
      <button
        @click="handleExport"
        :disabled="loading || rows.length === 0"
        class="px-5 py-2.5 bg-green-600 text-white rounded-[10px] hover:bg-green-700 transition-colors text-[13px] font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
      >
        <span class="material-symbols-outlined text-[18px]">download</span>
        엑셀 다운로드
      </button>
    </div>

    <!-- 필터 -->
    <div class="flex flex-wrap gap-3 mb-4">
      <select
        v-model="filterAgent"
        class="bg-white border border-[#E0E0E0] rounded-[8px] px-3 py-2 text-[13px] text-[#333] outline-none focus:border-[#FF6B2D]"
      >
        <option value="">전체 설계사</option>
        <option v-for="agent in agents" :key="agent.agent_id" :value="agent.agent_id">
          {{ agent.name }}
        </option>
      </select>
      <select
        v-model="filterRound"
        class="bg-white border border-[#E0E0E0] rounded-[8px] px-3 py-2 text-[13px] text-[#333] outline-none focus:border-[#FF6B2D]"
      >
        <option value="">전체 차수</option>
        <option value="1">1차</option>
        <option value="2">2차</option>
        <option value="3">3차</option>
        <option value="4">4차</option>
      </select>
      <div class="flex items-center gap-1.5">
        <input
          v-model="filterDateFrom"
          type="date"
          class="bg-white border border-[#E0E0E0] rounded-[8px] px-3 py-2 text-[13px] text-[#333] outline-none focus:border-[#FF6B2D]"
        />
        <span class="text-[13px] text-[#999]">~</span>
        <input
          v-model="filterDateTo"
          type="date"
          class="bg-white border border-[#E0E0E0] rounded-[8px] px-3 py-2 text-[13px] text-[#333] outline-none focus:border-[#FF6B2D]"
        />
      </div>
      <button
        @click="loadData"
        class="px-4 py-2 bg-[#FF6B2D] text-white rounded-[8px] text-[13px] font-medium hover:bg-[#E55D1E] transition-colors"
      >조회</button>
    </div>

    <!-- 로딩 -->
    <div v-if="loading" class="text-center py-10">
      <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-[#FF7B22] mx-auto"></div>
      <p class="mt-2 text-[14px] text-[#999]">로딩 중...</p>
    </div>

    <!-- 테이블 -->
    <div v-else class="bg-white rounded-[16px] shadow-[0_0_10px_rgba(0,0,0,0.06)] overflow-x-auto">
      <table class="min-w-full divide-y divide-[#E8E8E8]">
        <thead class="bg-[#FAFAFA]">
          <tr>
            <th class="px-4 py-3 text-left text-[12px] font-medium text-[#999] uppercase tracking-wider w-[50px]">No.</th>
            <th class="px-4 py-3 text-left text-[12px] font-medium text-[#999] uppercase tracking-wider">고객명</th>
            <th class="px-4 py-3 text-left text-[12px] font-medium text-[#999] uppercase tracking-wider">설계사</th>
            <th class="px-4 py-3 text-center text-[12px] font-medium text-[#999] uppercase tracking-wider">차수</th>
            <th class="px-4 py-3 text-left text-[12px] font-medium text-[#999] uppercase tracking-wider">미팅 일시</th>
            <th class="px-4 py-3 text-left text-[12px] font-medium text-[#999] uppercase tracking-wider">장소</th>
            <th class="px-4 py-3 text-right text-[12px] font-medium text-[#999] uppercase tracking-wider">기존 보험료</th>
            <th class="px-4 py-3 text-right text-[12px] font-medium text-[#999] uppercase tracking-wider">예상 계약금액</th>
            <th class="px-4 py-3 text-right text-[12px] font-medium text-[#999] uppercase tracking-wider">계약 금액</th>
            <th class="px-4 py-3 text-center text-[12px] font-medium text-[#999] uppercase tracking-wider">가입 의사</th>
            <th class="px-4 py-3 text-left text-[12px] font-medium text-[#999] uppercase tracking-wider">다음 미팅</th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-[#F0F0F0]">
          <tr v-if="rows.length === 0">
            <td colspan="11" class="px-6 py-10 text-center text-[14px] text-[#999]">미팅 데이터가 없습니다.</td>
          </tr>
          <tr
            v-for="(row, idx) in rows"
            :key="idx"
            class="hover:bg-[#FAFAFA] transition-colors cursor-pointer"
            @click="goToCustomer(row.customer_id)"
          >
            <td class="px-4 py-3 whitespace-nowrap text-[13px] text-[#999]">{{ idx + 1 }}</td>
            <td class="px-4 py-3 whitespace-nowrap text-[14px] text-[#333] font-medium">{{ row.customer_name }}</td>
            <td class="px-4 py-3 whitespace-nowrap text-[13px] text-[#555]">{{ row.agent_name }}</td>
            <td class="px-4 py-3 whitespace-nowrap text-center">
              <span
                class="inline-block px-2.5 py-0.5 rounded-full text-[12px] font-medium text-white"
                :style="{ backgroundColor: roundColors[Number(row.meeting_round?.replace('차','')) - 1] || '#999' }"
              >{{ row.meeting_round }}</span>
            </td>
            <td class="px-4 py-3 whitespace-nowrap text-[13px] text-[#555]">{{ formatDt(row.meeting_datetime) }}</td>
            <td class="px-4 py-3 whitespace-nowrap text-[13px] text-[#555]">{{ row.meeting_place || '-' }}</td>
            <td class="px-4 py-3 whitespace-nowrap text-[13px] text-[#555] text-right">{{ formatMoney(row.existing_premium) }}</td>
            <td class="px-4 py-3 whitespace-nowrap text-[13px] text-[#555] text-right">{{ formatMoney(row.expected_amount) }}</td>
            <td class="px-4 py-3 whitespace-nowrap text-[13px] text-[#555] text-right">{{ formatMoney(row.final_contract_amount) }}</td>
            <td class="px-4 py-3 whitespace-nowrap text-center text-[13px]">
              <span v-if="row.intent_to_join === 'O'" class="text-green-600 font-medium">O</span>
              <span v-else-if="row.intent_to_join === 'X'" class="text-red-500">X</span>
              <span v-else class="text-[#999]">-</span>
            </td>
            <td class="px-4 py-3 whitespace-nowrap text-[13px] text-[#555]">{{ formatDt(row.next_meeting_date) }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="!loading && rows.length > 0" class="mt-3 text-right text-[12px] text-[#999]">
      총 {{ rows.length }}건
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { exportMeetings } from '../../services/adminApi'
import { exportToExcel } from '@shared/utils/exportExcel'
import api from '@shared/api'

const router = useRouter()

const loading = ref(false)
const rows = ref<Record<string, any>[]>([])
const agents = ref<{ agent_id: string; name: string }[]>([])
const filterAgent = ref('')
const filterRound = ref('')
const filterDateFrom = ref('')
const filterDateTo = ref('')

const roundColors = ['#FFD4B8', '#FFB380', '#FF8C40', '#FF6B2D']

function formatDt(val: any): string {
  if (!val) return '-'
  const d = new Date(val)
  if (isNaN(d.getTime())) return String(val)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

function formatMoney(val: any): string {
  if (val == null || val === '' || val === '-') return '-'
  const n = Number(val)
  if (isNaN(n)) return String(val)
  return n.toLocaleString() + '원'
}

function goToCustomer(customerId: string) {
  if (!customerId) return
  const row = rows.value.find(r => r.customer_id === customerId)
  if (row) {
    router.push(`/customers/${customerId}?tab=meetings`)
  }
}

async function loadAgents() {
  try {
    const res = await api.get('/admin/agents', { params: { per_page: 200 } })
    agents.value = (res.data.data?.data || res.data.data || []).map((a: any) => ({
      agent_id: a.agent_id,
      name: a.name,
    }))
  } catch { /* ignore */ }
}

async function loadData() {
  loading.value = true
  try {
    const params: Record<string, any> = {}
    if (filterAgent.value) params.agent_id = filterAgent.value
    if (filterDateFrom.value) params.date_from = filterDateFrom.value
    if (filterDateTo.value) params.date_to = filterDateTo.value
    const res = await exportMeetings(params)
    let data = res.data.data || []
    if (filterRound.value) {
      data = data.filter((r: any) => r.meeting_round === filterRound.value + '차')
    }
    rows.value = data.map((r: any) => ({ ...r, customer_id: r.customer_id }))
  } catch {
    rows.value = []
  } finally {
    loading.value = false
  }
}

async function handleExport() {
  const data = rows.value
  if (!data.length) { alert('다운로드할 데이터가 없습니다.'); return }
  const excelHeaders = [
    { key: 'customer_name', label: '고객명' },
    { key: 'resident_number', label: '주민번호' },
    { key: 'phone', label: '연락처' },
    { key: 'telecom', label: '통신사' },
    { key: 'address', label: '주소' },
    { key: 'acquisition_channel', label: '고객유입경로' },
    { key: 'monthly_premium', label: '월납보험료' },
    { key: 'agent_name', label: '설계사명' },
    { key: 'meeting_round', label: '미팅차수' },
    { key: 'meeting_datetime', label: '일시' },
    { key: 'meeting_place', label: '장소' },
    { key: 'companion', label: '동반자' },
    { key: 'insurance_check_agreed', label: '보험조회동의' },
    { key: 'existing_premium', label: '기존보험료' },
    { key: 'customer_needs', label: '고객니즈' },
    { key: 'expected_amount', label: '예상계약금액' },
    { key: 'proposed_company', label: '제안보험사' },
    { key: 'rejection_reason', label: '거절사유' },
    { key: 'final_contract_amount', label: '계약금액' },
    { key: 'non_contract_reason', label: '미계약사유' },
    { key: 'family_additional', label: '가족추가계약' },
    { key: 'referral_secured', label: '소개확보' },
    { key: 'next_meeting_date', label: '다음미팅' },
    { key: 'notes', label: '메모' },
  ]
  exportToExcel(data as Record<string, unknown>[], excelHeaders, '미팅활동_전체')
}

onMounted(() => {
  loadAgents()
  loadData()
})
</script>
