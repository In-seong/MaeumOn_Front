<template>
  <div class="min-h-screen bg-[#E8E9EB] flex justify-center">
    <div class="w-full max-w-[402px] h-screen relative bg-[#F4F5F7]">
      <BackHeader title="내 예약 관리" />

      <main class="px-5 py-3 pb-24 overflow-y-auto" style="height: calc(100dvh - 56px);">
        <!-- Filter Tabs -->
        <div class="flex gap-2 mb-4 overflow-x-auto scrollbar-hide">
          <button
            v-for="tab in filterTabs"
            :key="tab.value"
            :class="[
              'flex-shrink-0 px-3.5 py-2 rounded-full text-[13px] font-medium transition-all',
              filterStatus === tab.value
                ? 'bg-[#FF6B2D] text-white'
                : 'bg-white text-[#888] border border-[#E8E8E8]',
            ]"
            @click="setFilter(tab.value)"
          >
            {{ tab.label }}
          </button>
        </div>

        <!-- Loading -->
        <div v-if="loading" class="flex justify-center py-12">
          <p class="text-[13px] text-[#BBB]">불러오는 중...</p>
        </div>

        <!-- Reservation List -->
        <div v-else-if="reservations.length > 0" class="flex flex-col gap-3">
          <div
            v-for="r in reservations"
            :key="r.reservation_id"
            class="bg-white rounded-[12px] shadow-[0_0_10px_rgba(0,0,0,0.06)] p-4"
          >
            <div class="flex items-start justify-between">
              <div class="flex-1 min-w-0">
                <p class="text-[15px] font-semibold text-[#222]">
                  {{ r.hospital?.hospital_name ?? '병원' }}
                </p>
                <p class="text-[13px] text-[#666] mt-1">
                  {{ r.reservation_date }} {{ r.reservation_time }}
                </p>
                <p class="text-[12px] text-[#999] mt-0.5">
                  {{ r.patient_name }} / {{ r.patient_phone }}
                </p>
                <p v-if="r.memo" class="text-[12px] text-[#999] mt-1 truncate">{{ r.memo }}</p>
              </div>
              <span :class="statusClass(r.status)" class="flex-shrink-0 px-2 py-0.5 rounded-full text-[11px] font-medium">
                {{ statusLabel(r.status) }}
              </span>
            </div>

            <div v-if="r.status === 'pending' || r.status === 'confirmed'" class="mt-3 pt-3 border-t border-[#F0F0F0]">
              <button
                class="text-[13px] text-[#FF4444] font-medium"
                @click="handleCancel(r.reservation_id)"
              >
                예약 취소
              </button>
            </div>
          </div>
        </div>

        <!-- Empty -->
        <div v-else class="bg-white rounded-[12px] shadow-[0_0_10px_rgba(0,0,0,0.06)] p-8 text-center">
          <p class="text-[14px] text-[#999]">예약 내역이 없습니다</p>
        </div>

        <!-- Load more -->
        <div v-if="hasMore && !loading" class="mt-4 flex justify-center">
          <button
            class="px-4 py-2 text-[13px] text-[#FF6B2D] font-medium"
            @click="loadMore"
          >
            더 보기
          </button>
        </div>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import BackHeader from '@user/components/layout/BackHeader.vue'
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
