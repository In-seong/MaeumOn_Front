<template>
  <div class="min-h-screen bg-[#F5F5F5]">
    <!-- 헤더 -->
    <div class="bg-white border-b border-[#E8E8E8] px-4 py-3 flex items-center gap-3">
      <button class="p-1" @click="router.back()">
        <svg class="w-5 h-5 text-[#333]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/></svg>
      </button>
      <h1 class="text-[17px] font-bold text-[#333]">숨은 보험금 내역</h1>
    </div>

    <!-- 목록 -->
    <div class="p-4 space-y-3">
      <div v-if="loading" class="text-center py-10">
        <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-[#FF6B2D] mx-auto"></div>
      </div>

      <div v-else-if="sessions.length === 0" class="text-center py-16">
        <svg class="w-12 h-12 mx-auto text-[#DDD] mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/></svg>
        <p class="text-[14px] text-[#999]">조회 내역이 없습니다</p>
      </div>

      <div
        v-else
        v-for="s in sessions"
        :key="s.session_id"
        class="bg-white rounded-[14px] border border-[#E8E8E8] p-4 active:bg-[#FAFAFA] transition-colors"
        @click="router.push(`/unclaimed-history/${s.session_id}`)"
      >
        <div class="flex justify-between items-start mb-2">
          <div>
            <span class="text-[15px] font-bold text-[#333]">{{ s.customer_name }}</span>
            <span class="ml-2 text-[12px] text-[#999]">{{ formatDate(s.created_at) }}</span>
          </div>
          <span :class="statusClass(s.status)">{{ statusLabel(s.status) }}</span>
        </div>
        <div class="flex justify-between items-center">
          <span class="text-[13px] text-[#999]">{{ formatPhone(s.customer_phone) }}</span>
          <span v-if="s.total_unclaimed_amount && Number(s.total_unclaimed_amount) > 0" class="text-[14px] font-bold text-[#FF6B2D]">
            {{ formatMoney(Number(s.total_unclaimed_amount)) }}
          </span>
        </div>
      </div>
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
  if (s === 'analyzing' || s === 'fetching') return `${base} bg-blue-50 text-blue-600`
  return `${base} bg-[#FFF3ED] text-[#FF6B2D]`
}

function formatDate(d: string): string {
  return d.replace('T', ' ').slice(0, 16)
}

function formatPhone(phone: string): string {
  const c = phone.replace(/\D/g, '')
  if (c.length === 11) return `${c.slice(0, 3)}-****-${c.slice(7)}`
  return phone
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
