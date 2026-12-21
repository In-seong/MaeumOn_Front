<template>
  <div class="p-6">
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-[20px] font-bold text-[#333]">제휴 병원</h1>
      <div class="flex items-center gap-3">
        <div class="relative">
          <input
            v-model="searchQuery"
            type="text"
            placeholder="병원명, 주소, 진료과목"
            class="w-[260px] h-[38px] pl-9 pr-3 rounded-[8px] border border-[#E0E0E0] text-[13px] focus:outline-none focus:border-[#FF6B2D]"
            @input="debouncedSearch"
          />
          <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#BBB]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
        </div>
        <button
          class="h-[38px] px-4 rounded-[8px] bg-[#FF6B2D] text-white text-[13px] font-medium hover:bg-[#E5551A] transition-colors"
          @click="$router.push('/my-reservations')"
        >
          내 예약 관리
        </button>
      </div>
    </div>

    <div v-if="loading" class="flex justify-center py-16">
      <p class="text-[14px] text-[#BBB]">불러오는 중...</p>
    </div>

    <div v-else-if="hospitals.length === 0" class="flex flex-col items-center py-16">
      <svg class="w-16 h-16 mb-4 text-[#DDD]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>
      <p class="text-[14px] text-[#999]">제휴 병원이 없습니다</p>
    </div>

    <div v-else class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      <button
        v-for="h in hospitals"
        :key="h.hospital_id"
        class="bg-white rounded-[12px] border border-[#E8E8E8] p-5 text-left hover:border-[#FF6B2D] hover:shadow-md transition-all"
        @click="$router.push(`/hospitals/${h.hospital_id}`)"
      >
        <div class="flex gap-4">
          <div
            v-if="h.thumbnail_path"
            class="w-[72px] h-[72px] rounded-[8px] overflow-hidden flex-shrink-0 bg-[#F4F5F7]"
          >
            <img :src="h.thumbnail_path" :alt="h.hospital_name" class="w-full h-full object-cover" />
          </div>
          <div
            v-else
            class="w-[72px] h-[72px] rounded-[8px] flex-shrink-0 bg-[#F0F4FF] flex items-center justify-center"
          >
            <svg class="w-8 h-8 text-[#5B8DEF]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-[15px] font-semibold text-[#222] truncate">{{ h.hospital_name }}</p>
            <p v-if="h.specialties" class="text-[12px] text-[#FF6B2D] mt-0.5">{{ h.specialties }}</p>
            <p class="text-[12px] text-[#999] mt-1 truncate">{{ h.address }}</p>
            <p v-if="h.contact_phone" class="text-[12px] text-[#999] mt-0.5">{{ h.contact_phone }}</p>
            <p v-if="h.business_hours" class="text-[12px] text-[#BBB] mt-0.5">{{ h.business_hours }}</p>
          </div>
        </div>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { fetchHospitals } from '../../services/agentApi'

const loading = ref(true)
const searchQuery = ref('')
const hospitals = ref<any[]>([])

let timer: ReturnType<typeof setTimeout> | null = null

async function loadHospitals(search?: string) {
  loading.value = true
  try {
    const res = await fetchHospitals(search ? { search } : undefined)
    hospitals.value = res.data?.data ?? []
  } catch {
    hospitals.value = []
  } finally {
    loading.value = false
  }
}

function debouncedSearch() {
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => loadHospitals(searchQuery.value), 300)
}

onMounted(() => loadHospitals())
</script>
