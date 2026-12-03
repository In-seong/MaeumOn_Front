<template>
  <div class="p-4 lg:p-6">
    <div class="mb-6 flex items-center justify-between">
      <div>
        <h1 class="text-[20px] lg:text-[22px] font-bold text-[#333]">숨은 보험금 관리</h1>
        <p class="text-[13px] text-[#999] mt-1">설계사가 태블릿에서 진행한 숨은 보험금 조회 세션을 관리합니다.</p>
      </div>
      <!-- 통계 카드 -->
      <div v-if="stats" class="hidden lg:flex gap-3">
        <div class="bg-white rounded-[12px] border border-[#E8E8E8] px-4 py-2.5 text-center">
          <p class="text-[11px] text-[#999]">전체</p>
          <p class="text-[18px] font-bold text-[#333]">{{ stats.total_sessions }}</p>
        </div>
        <div class="bg-white rounded-[12px] border border-[#E8E8E8] px-4 py-2.5 text-center">
          <p class="text-[11px] text-[#999]">완료</p>
          <p class="text-[18px] font-bold text-[#34C759]">{{ stats.completed_sessions }}</p>
        </div>
        <div class="bg-white rounded-[12px] border border-[#E8E8E8] px-4 py-2.5 text-center">
          <p class="text-[11px] text-[#999]">총 미청구액</p>
          <p class="text-[18px] font-bold text-[#FF7B22]">{{ formatMoney(stats.total_unclaimed_amount) }}</p>
        </div>
      </div>
    </div>

    <!-- 필터 -->
    <div class="bg-white rounded-[14px] border border-[#E8E8E8] p-4 mb-4 flex flex-wrap gap-3 items-end">
      <div class="flex-1 min-w-[200px]">
        <label class="block text-[12px] text-[#999] mb-1">검색</label>
        <input
          v-model="searchQuery"
          type="text"
          placeholder="고객명 또는 전화번호"
          class="w-full px-3 py-2.5 border border-[#E0E0E0] rounded-[10px] text-[14px] focus:outline-none focus:border-[#FF7B22]"
          @keydown.enter="fetchData()"
        />
      </div>
      <div class="w-[140px]">
        <label class="block text-[12px] text-[#999] mb-1">상태</label>
        <select
          v-model="statusFilter"
          class="w-full px-3 py-2.5 border border-[#E0E0E0] rounded-[10px] text-[14px] focus:outline-none focus:border-[#FF7B22] bg-white"
          @change="fetchData()"
        >
          <option value="">전체</option>
          <option v-for="s in statusOptions" :key="s.value" :value="s.value">{{ s.label }}</option>
        </select>
      </div>
      <button
        class="px-5 py-2.5 bg-[#FF7B22] text-white text-[14px] font-medium rounded-[10px] hover:bg-[#E56D1E] transition-colors"
        @click="fetchData()"
      >
        조회
      </button>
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
            <th class="px-5 py-3 text-left text-[12px] font-medium text-[#999] uppercase w-[50px]">No.</th>
            <th class="px-5 py-3 text-left text-[12px] font-medium text-[#999] uppercase">고객명</th>
            <th class="px-5 py-3 text-left text-[12px] font-medium text-[#999] uppercase">전화번호</th>
            <th class="px-5 py-3 text-left text-[12px] font-medium text-[#999] uppercase">담당설계사</th>
            <th class="px-5 py-3 text-left text-[12px] font-medium text-[#999] uppercase">상태</th>
            <th class="px-5 py-3 text-right text-[12px] font-medium text-[#999] uppercase">미청구액</th>
            <th class="px-5 py-3 text-left text-[12px] font-medium text-[#999] uppercase">생성일</th>
            <th class="px-5 py-3 text-right text-[12px] font-medium text-[#999] uppercase">상세</th>
            <th class="px-5 py-3 text-center text-[12px] font-medium text-[#999] uppercase w-[60px]">삭제</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-[#F0F0F0]">
          <tr
            v-for="(item, index) in sessions"
            :key="item.session_id"
            class="hover:bg-[#FAFAFA] transition-colors cursor-pointer"
            @click="goDetail(item.session_id)"
          >
            <td class="px-5 py-4 text-[14px] text-[#999]">{{ rowNum(index) }}</td>
            <td class="px-5 py-4 text-[14px] font-medium text-[#333]">{{ item.customer_name }}</td>
            <td class="px-5 py-4 text-[14px] text-[#999]">{{ formatPhone(item.customer_phone) }}</td>
            <td class="px-5 py-4 text-[14px] text-[#999]">{{ item.agent?.name || '-' }}</td>
            <td class="px-5 py-4">
              <span :class="statusBadgeClass(item.status)">{{ statusLabel(item.status) }}</span>
            </td>
            <td class="px-5 py-4 text-[14px] text-right font-medium text-[#FF7B22]">
              {{ item.total_unclaimed_amount && Number(item.total_unclaimed_amount) > 0 ? formatMoney(Number(item.total_unclaimed_amount)) : '-' }}
            </td>
            <td class="px-5 py-4 text-[14px] text-[#999]">{{ formatDate(item.created_at) }}</td>
            <td class="px-5 py-4 text-right">
              <span class="text-[14px] text-[#FF7B22] font-medium">상세보기</span>
            </td>
            <td class="px-5 py-4 text-center" @click.stop>
              <button
                class="w-7 h-7 rounded-lg flex items-center justify-center text-[#999] hover:bg-red-50 hover:text-red-500 transition-colors"
                @click="confirmDelete(item)"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="3 6 5 6 21 6"/>
                  <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
                  <line x1="10" y1="11" x2="10" y2="17"/>
                  <line x1="14" y1="11" x2="14" y2="17"/>
                </svg>
              </button>
            </td>
          </tr>
          <tr v-if="sessions.length === 0">
            <td colspan="9" class="px-5 py-10 text-center text-[#999]">조회 결과가 없습니다.</td>
          </tr>
        </tbody>
      </table>

      <div v-if="pagination && pagination.last_page > 1" class="flex items-center justify-center gap-1 py-4 border-t border-[#F0F0F0]">
        <button
          v-for="p in pagination.last_page"
          :key="p"
          :class="[
            'w-8 h-8 rounded-lg text-[13px] font-medium transition-colors',
            p === pagination.current_page ? 'bg-[#FF7B22] text-white' : 'text-[#999] hover:bg-[#F5F5F5]'
          ]"
          @click="fetchData(p)"
        >
          {{ p }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import type { AdminUnclaimedSession, AdminUnclaimedStatistics } from '../../types'
import { fetchUnclaimedSessions, fetchUnclaimedStatistics, deleteUnclaimedSession } from '../../services/adminApi'

const router = useRouter()

const sessions = ref<AdminUnclaimedSession[]>([])
const pagination = ref<{ current_page: number; last_page: number; per_page: number } | null>(null)
const stats = ref<AdminUnclaimedStatistics | null>(null)
const loading = ref(false)
const searchQuery = ref('')
const statusFilter = ref('')

const statusOptions = [
  { value: 'consent', label: '동의서' },
  { value: 'identity_verify', label: '본인인증' },
  { value: 'fetching', label: '조회중' },
  { value: 'analyzing', label: '분석중' },
  { value: 'completed', label: '완료' },
  { value: 'cancelled', label: '취소' },
]

function statusLabel(s: string): string {
  const map: Record<string, string> = {
    consent: '동의서',
    identity_verify: '본인인증',
    id_upload: '신분증',
    signature: '서명',
    fetching: '조회중',
    analyzing: '분석중',
    completed: '완료',
    cancelled: '취소',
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

function rowNum(index: number): number {
  return ((pagination.value?.current_page ?? 1) - 1) * (pagination.value?.per_page ?? 15) + index + 1
}

function formatPhone(phone?: string): string {
  if (!phone) return '-'
  const cleaned = phone.replace(/\D/g, '')
  if (cleaned.length === 11) return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 7)}-${cleaned.slice(7)}`
  return phone
}

function formatDate(d?: string): string {
  if (!d) return '-'
  return d.slice(0, 10)
}

function formatMoney(amount: number): string {
  if (!amount) return '0원'
  return amount.toLocaleString('ko-KR') + '원'
}

function goDetail(sessionId: number) {
  router.push(`/unclaimed/${sessionId}`)
}

async function fetchData(page = 1) {
  loading.value = true
  try {
    const params: Record<string, unknown> = { page, per_page: 15 }
    if (searchQuery.value) params.search = searchQuery.value
    if (statusFilter.value) params.status = statusFilter.value
    const res = await fetchUnclaimedSessions(params)
    const data = res.data.data
    sessions.value = data.data
    pagination.value = {
      current_page: data.current_page,
      last_page: data.last_page,
      per_page: data.per_page,
    }
  } catch {
    sessions.value = []
  } finally {
    loading.value = false
  }
}

async function loadStats() {
  try {
    const res = await fetchUnclaimedStatistics()
    stats.value = res.data.data
  } catch {
    // 통계 실패해도 목록은 보여준다
  }
}

const deleting = ref(false)

async function confirmDelete(item: AdminUnclaimedSession) {
  const name = item.customer_name || '알 수 없음'
  const ok = window.confirm(`"${name}" 세션을 삭제하시겠습니까?\n관련 조회 결과·동의서도 함께 삭제됩니다.`)
  if (!ok) return
  deleting.value = true
  try {
    await deleteUnclaimedSession(item.session_id)
    await fetchData(pagination.value?.current_page ?? 1)
    await loadStats()
  } catch {
    window.alert('삭제에 실패했습니다.')
  } finally {
    deleting.value = false
  }
}

onMounted(() => {
  fetchData()
  loadStats()
})
</script>
