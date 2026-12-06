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
            <td class="px-4 py-3 whitespace-nowrap text-[13px] text-[#555] text-right">{{ formatMoney(row.contract_amount || row.final_contract_amount) }}</td>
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
import api from '@shared/api'

const router = useRouter()

const loading = ref(false)
const rows = ref<Record<string, any>[]>([])
const agents = ref<{ agent_id: string; name: string }[]>([])
const filterAgent = ref('')
const filterRound = ref('')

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
    router.push(`/customers/${customerId}`)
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
  const headers = ['고객명','설계사명','미팅차수','일시','장소','동반자','보험조회동의','기존보험료','고객니즈','보장분석요청','예상계약금액','보장분석완료','제안보험사','제안보험료','고객반응','거절사유','최종제안보험료','가입의사','심사착수','계약금액','미계약사유','최종계약금액','증권전달','가족추가계약','소개확보','후속일정','최종결과','다음미팅','메모']
  const keys = ['customer_name','agent_name','meeting_round','meeting_datetime','meeting_place','companion','insurance_check_agreed','existing_premium','customer_needs','analysis_requested','expected_amount','analysis_completed','proposed_company','proposed_premium','customer_reaction','rejection_reason','final_proposed_premium','intent_to_join','underwriting_started','contract_amount','non_contract_reason','final_contract_amount','policy_delivered','family_additional','referral_secured','followup_schedule','final_result','next_meeting_date','notes']
  const BOM = '﻿'
  const csvRows = [headers.join(',')]
  for (const row of data) {
    csvRows.push(keys.map(k => {
      const v = row[k]
      const s = v == null ? '' : String(v)
      return `"${s.replace(/"/g, '""')}"`
    }).join(','))
  }
  const blob = new Blob([BOM + csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `미팅활동_전체_${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

onMounted(() => {
  loadAgents()
  loadData()
})
</script>
