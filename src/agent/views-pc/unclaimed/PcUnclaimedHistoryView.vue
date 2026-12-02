<template>
  <div class="max-w-[1200px] mx-auto p-6">
    <div class="flex items-center justify-between mb-6">
      <div class="flex items-center gap-3">
        <button class="p-1.5 hover:bg-[#F5F5F5] rounded-lg transition-colors" @click="router.back()">
          <svg class="w-5 h-5 text-[#333]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/></svg>
        </button>
        <h1 class="text-[22px] font-bold text-[#333]">숨은 보험금 내역</h1>
      </div>
      <button
        class="px-5 py-2.5 bg-[#FF6B2D] text-white text-[14px] font-medium rounded-[10px] hover:bg-[#E55D22] transition-colors"
        @click="router.push('/unclaimed')"
      >새로 조회하기</button>
    </div>

    <div v-if="loading" class="text-center py-16">
      <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-[#FF6B2D] mx-auto"></div>
    </div>

    <div v-else-if="sessions.length === 0" class="text-center py-20 bg-white rounded-[14px] border border-[#E8E8E8]">
      <svg class="w-14 h-14 mx-auto text-[#DDD] mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/></svg>
      <p class="text-[15px] text-[#999]">조회 내역이 없습니다</p>
    </div>

    <div v-else class="bg-white rounded-[14px] border border-[#E8E8E8] overflow-hidden">
      <table class="min-w-full divide-y divide-[#E8E8E8]">
        <thead class="bg-[#FAFAFA]">
          <tr>
            <th class="px-5 py-3 text-left text-[12px] font-medium text-[#999] uppercase">고객명</th>
            <th class="px-5 py-3 text-left text-[12px] font-medium text-[#999] uppercase">전화번호</th>
            <th class="px-5 py-3 text-left text-[12px] font-medium text-[#999] uppercase">상태</th>
            <th class="px-5 py-3 text-right text-[12px] font-medium text-[#999] uppercase">미청구 예상액</th>
            <th class="px-5 py-3 text-left text-[12px] font-medium text-[#999] uppercase">조회일</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-[#F0F0F0]">
          <tr
            v-for="s in sessions"
            :key="s.session_id"
            class="hover:bg-[#FAFAFA] cursor-pointer transition-colors"
            @click="router.push(`/unclaimed-history/${s.session_id}`)"
          >
            <td class="px-5 py-4 text-[14px] font-medium text-[#333]">{{ s.customer_name }}</td>
            <td class="px-5 py-4 text-[14px] text-[#666]">{{ formatPhone(s.customer_phone) }}</td>
            <td class="px-5 py-4"><span :class="statusClass(s.status)">{{ statusLabel(s.status) }}</span></td>
            <td class="px-5 py-4 text-[14px] text-right font-bold text-[#FF6B2D]">{{ formatMoney(Number(s.total_unclaimed_amount ?? 0)) }}</td>
            <td class="px-5 py-4 text-[14px] text-[#999]">{{ formatDate(s.created_at) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import type { UnclaimedSession } from '../../types'
import { fetchUnclaimedSessions } from '../../services/agentApi'

const router = useRouter()
const sessions = ref<UnclaimedSession[]>([])
const loading = ref(true)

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

onMounted(async () => {
  try {
    const res = await fetchUnclaimedSessions({ per_page: 50 })
    sessions.value = res.data.data.data
  } catch {
    sessions.value = []
  } finally {
    loading.value = false
  }
})
</script>
