<template>
  <div class="min-h-screen bg-[#E8E9EB] flex justify-center">
    <div class="w-full max-w-[402px] h-screen relative bg-[#F4F5F7]">
      <BackHeader title="제휴 병원" />

      <main class="px-5 py-3 pb-24 overflow-y-auto" style="height: calc(100dvh - 56px);">
        <!-- Search -->
        <div class="relative mb-4">
          <input
            v-model="searchQuery"
            type="text"
            placeholder="병원명, 주소, 진료과목 검색"
            class="w-full h-[42px] pl-10 pr-4 rounded-[12px] bg-white border border-[#E8E8E8] text-[14px] text-[#333] placeholder:text-[#BBB] focus:outline-none focus:border-[#FF6B2D]"
            @input="debouncedSearch"
          />
          <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#BBB]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
        </div>

        <!-- Loading -->
        <div v-if="loading" class="flex justify-center py-12">
          <p class="text-[13px] text-[#BBB]">불러오는 중...</p>
        </div>

        <!-- Hospital List -->
        <div v-else-if="hospitals.length > 0" class="flex flex-col gap-3">
          <button
            v-for="h in hospitals"
            :key="h.hospital_id"
            class="bg-white rounded-[12px] shadow-[0_0_10px_rgba(0,0,0,0.06)] p-4 text-left active:scale-[0.98] transition-transform"
            @click="goDetail(h.hospital_id)"
          >
            <div class="flex gap-3">
              <div
                v-if="h.thumbnail_path"
                class="w-[64px] h-[64px] rounded-[8px] overflow-hidden flex-shrink-0 bg-[#F4F5F7]"
              >
                <img :src="h.thumbnail_path" :alt="h.hospital_name" class="w-full h-full object-cover" />
              </div>
              <div
                v-else
                class="w-[64px] h-[64px] rounded-[8px] flex-shrink-0 bg-[#F0F4FF] flex items-center justify-center"
              >
                <svg class="w-7 h-7 text-[#5B8DEF]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>
              </div>
              <div class="flex-1 min-w-0">
                <p class="text-[15px] font-semibold text-[#222] truncate">{{ h.hospital_name }}</p>
                <p v-if="h.specialties" class="text-[12px] text-[#FF6B2D] mt-0.5">{{ h.specialties }}</p>
                <p class="text-[12px] text-[#999] mt-1 truncate">{{ h.address }}</p>
                <p v-if="h.contact_phone" class="text-[12px] text-[#999]">{{ h.contact_phone }}</p>
              </div>
            </div>
          </button>
        </div>

        <!-- Empty -->
        <div v-else class="bg-white rounded-[12px] shadow-[0_0_10px_rgba(0,0,0,0.06)] p-8 text-center">
          <svg class="w-12 h-12 mx-auto mb-3 text-[#DDD]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>
          <p class="text-[14px] text-[#999]">제휴 병원이 없습니다</p>
        </div>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import BackHeader from '@user/components/layout/BackHeader.vue'
import { fetchHospitals } from '../../services/agentApi'

const router = useRouter()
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

function goDetail(id: number) {
  router.push(`/hospitals/${id}`)
}

onMounted(() => loadHospitals())
</script>
