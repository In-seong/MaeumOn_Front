<template>
  <div class="p-6">
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-[20px] font-bold text-[#333]">내 예약 관리</h1>
      <button
        class="h-[38px] px-4 rounded-[8px] bg-[#FF6B2D] text-white text-[13px] font-medium hover:bg-[#E5551A] transition-colors"
        @click="$router.push('/hospitals')"
      >
        병원 목록
      </button>
    </div>

    <!-- Filter Tabs -->
    <div class="flex gap-2 mb-5">
      <button
        v-for="tab in filterTabs"
        :key="tab.value"
        :class="[
          'px-4 py-2 rounded-full text-[13px] font-medium transition-colors',
          filterStatus === tab.value
            ? 'bg-[#FF6B2D] text-white'
            : 'bg-white text-[#888] border border-[#E8E8E8] hover:border-[#FF6B2D] hover:text-[#FF6B2D]',
        ]"
        @click="setFilter(tab.value)"
      >
        {{ tab.label }}
      </button>
    </div>

    <div v-if="loading" class="flex justify-center py-16">
      <p class="text-[14px] text-[#BBB]">불러오는 중...</p>
    </div>

    <div v-else-if="reservations.length === 0" class="flex flex-col items-center py-16">
      <p class="text-[14px] text-[#999]">예약 내역이 없습니다</p>
    </div>

    <!-- Table -->
    <div v-else class="bg-white rounded-[12px] border border-[#E8E8E8] overflow-hidden">
      <table class="w-full">
        <thead class="bg-[#FAFAFA] border-b border-[#E8E8E8]">
          <tr>
            <th class="px-4 py-3 text-left text-[12px] font-semibold text-[#888]">병원명</th>
            <th class="px-4 py-3 text-left text-[12px] font-semibold text-[#888]">환자명</th>
            <th class="px-4 py-3 text-left text-[12px] font-semibold text-[#888]">연락처</th>
            <th class="px-4 py-3 text-left text-[12px] font-semibold text-[#888]">예약일</th>
            <th class="px-4 py-3 text-left text-[12px] font-semibold text-[#888]">시간</th>
            <th class="px-4 py-3 text-left text-[12px] font-semibold text-[#888]">상태</th>
            <th class="px-4 py-3 text-left text-[12px] font-semibold text-[#888]">메모</th>
            <th class="px-4 py-3 text-center text-[12px] font-semibold text-[#888]">관리</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in reservations" :key="r.reservation_id" class="border-b border-[#F0F0F0] hover:bg-[#FAFAFA]">
            <td class="px-4 py-3 text-[13px] text-[#333]">{{ r.hospital?.hospital_name ?? '-' }}</td>
            <td class="px-4 py-3 text-[13px] text-[#333]">{{ r.patient_name }}</td>
            <td class="px-4 py-3 text-[13px] text-[#555]">{{ r.patient_phone }}</td>
            <td class="px-4 py-3 text-[13px] text-[#555]">{{ r.reservation_date }}</td>
            <td class="px-4 py-3 text-[13px] text-[#555]">{{ r.reservation_time }}</td>
            <td class="px-4 py-3">
              <span :class="statusClass(r.status)" class="px-2 py-0.5 rounded-full text-[11px] font-medium">
                {{ statusLabel(r.status) }}
              </span>
            </td>
            <td class="px-4 py-3 text-[12px] text-[#999] max-w-[200px] truncate">{{ r.memo ?? '-' }}</td>
            <td class="px-4 py-3 text-center">
              <button
                v-if="r.status === 'pending' || r.status === 'confirmed'"
                class="text-[12px] text-[#FF4444] font-medium hover:underline"
                @click="handleCancel(r.reservation_id)"
              >
                취소
              </button>
              <span v-else class="text-[12px] text-[#CCC]">-</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="hasMore && !loading" class="mt-4 flex justify-center">
      <button
        class="px-4 py-2 text-[13px] text-[#FF6B2D] font-medium hover:underline"
        @click="loadMore"
      >
        더 보기
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { fetchMyReservations, cancelReservation } from '../../services/agentApi'

const loading = ref(true)
const reservations = ref<any[]>([])
const filterStatus = ref('')
const page = ref(1)
const hasMore = ref(false)

const filterTabs = [
  { label: '전체', value: '' },
  { label: '대기', value: 'pending' },
  { label: '확정', value: 'confirmed' },
  { label: '완료', value: 'completed' },
  { label: '취소', value: 'cancelled' },
]

function statusLabel(s: string) {
  const map: Record<string, string> = { pending: '대기', confirmed: '확정', completed: '완료', cancelled: '취소', no_show: '노쇼' }
  return map[s] ?? s
}

function statusClass(s: string) {
  const map: Record<string, string> = {
    pending: 'bg-[#FFF3E0] text-[#F57C00]',
    confirmed: 'bg-[#E8F5E9] text-[#388E3C]',
    completed: 'bg-[#E3F2FD] text-[#1976D2]',
    cancelled: 'bg-[#F5F5F5] text-[#999]',
    no_show: 'bg-[#FFEBEE] text-[#D32F2F]',
  }
  return map[s] ?? 'bg-[#F5F5F5] text-[#999]'
}

async function loadReservations(reset = true) {
  if (reset) { page.value = 1; reservations.value = [] }
  loading.value = true
  try {
    const params: Record<string, any> = { per_page: 20, page: page.value }
    if (filterStatus.value) params.status = filterStatus.value
    const res = await fetchMyReservations(params)
    const data = res.data?.data
    if (data?.data) {
      if (reset) reservations.value = data.data
      else reservations.value.push(...data.data)
      hasMore.value = data.current_page < data.last_page
    }
  } catch {
    // ignore
  } finally {
    loading.value = false
  }
}

function setFilter(val: string) {
  filterStatus.value = val
  loadReservations()
}

function loadMore() {
  page.value++
  loadReservations(false)
}

async function handleCancel(id: number) {
  if (!confirm('예약을 취소하시겠습니까?')) return
  try {
    await cancelReservation(id)
    loadReservations()
  } catch {
    alert('취소에 실패했습니다.')
  }
}

onMounted(() => loadReservations())
</script>
