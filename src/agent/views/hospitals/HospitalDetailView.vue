<template>
  <div class="min-h-screen bg-[#E8E9EB] flex justify-center">
    <div class="w-full max-w-[402px] h-screen relative bg-[#F4F5F7]">
      <BackHeader :title="hospital?.hospital_name ?? '병원 상세'" />

      <main class="pb-24 overflow-y-auto" style="height: calc(100dvh - 56px);">
        <div v-if="loading" class="flex justify-center py-12">
          <p class="text-[13px] text-[#BBB]">불러오는 중...</p>
        </div>

        <template v-else-if="hospital">
          <!-- Image -->
          <div
            v-if="hospital.image_path"
            class="w-full h-[200px] bg-[#F0F4FF] overflow-hidden"
          >
            <img :src="hospital.image_path" :alt="hospital.hospital_name" class="w-full h-full object-cover" />
          </div>
          <div v-else class="w-full h-[140px] bg-[#F0F4FF] flex items-center justify-center">
            <svg class="w-16 h-16 text-[#5B8DEF]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>
          </div>

          <!-- Info -->
          <div class="px-5 py-4">
            <h2 class="text-[18px] font-bold text-[#222]">{{ hospital.hospital_name }}</h2>
            <p v-if="hospital.specialties" class="text-[13px] text-[#FF6B2D] mt-1">{{ hospital.specialties }}</p>

            <div class="mt-4 flex flex-col gap-2.5">
              <div class="flex items-start gap-2">
                <svg class="w-4 h-4 text-[#999] mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                <span class="text-[13px] text-[#555]">{{ hospital.address }} {{ hospital.detailed_address ?? '' }}</span>
              </div>
              <div v-if="hospital.contact_phone" class="flex items-center gap-2">
                <svg class="w-4 h-4 text-[#999] flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>
                <a :href="`tel:${hospital.contact_phone}`" class="text-[13px] text-[#5B8DEF]">{{ hospital.contact_phone }}</a>
              </div>
              <div v-if="hospital.business_hours" class="flex items-start gap-2">
                <svg class="w-4 h-4 text-[#999] mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                <span class="text-[13px] text-[#555]">{{ hospital.business_hours }}</span>
              </div>
            </div>

            <p v-if="hospital.introduction" class="mt-4 text-[13px] text-[#666] leading-relaxed whitespace-pre-line">{{ hospital.introduction }}</p>
          </div>

          <!-- Reservation Form -->
          <div class="px-5 py-4 border-t border-[#E8E8E8]">
            <h3 class="text-[16px] font-bold text-[#222] mb-3">예약 신청</h3>

            <div class="flex flex-col gap-3">
              <!-- Patient Name -->
              <div>
                <label class="block text-[12px] text-[#888] mb-1">환자명</label>
                <input
                  v-model="form.patient_name"
                  type="text"
                  placeholder="환자 이름"
                  class="w-full h-[42px] px-3 rounded-[8px] border border-[#E0E0E0] text-[14px] focus:outline-none focus:border-[#FF6B2D]"
                />
              </div>

              <!-- Patient Phone -->
              <div>
                <label class="block text-[12px] text-[#888] mb-1">연락처</label>
                <input
                  v-model="form.patient_phone"
                  type="tel"
                  placeholder="010-0000-0000"
                  class="w-full h-[42px] px-3 rounded-[8px] border border-[#E0E0E0] text-[14px] focus:outline-none focus:border-[#FF6B2D]"
                />
              </div>

              <!-- Date -->
              <div>
                <label class="block text-[12px] text-[#888] mb-1">예약 날짜</label>
                <input
                  v-model="form.reservation_date"
                  type="date"
                  :min="today"
                  class="w-full h-[42px] px-3 rounded-[8px] border border-[#E0E0E0] text-[14px] focus:outline-none focus:border-[#FF6B2D]"
                  @change="loadSlots"
                />
              </div>

              <!-- Time Slots -->
              <div v-if="form.reservation_date">
                <label class="block text-[12px] text-[#888] mb-1">예약 시간</label>
                <div v-if="slotsLoading" class="text-[13px] text-[#BBB] py-2">시간 조회 중...</div>
                <div v-else-if="slots.length === 0" class="text-[13px] text-[#999] py-2">선택 가능한 시간이 없습니다</div>
                <div v-else class="grid grid-cols-4 gap-2">
                  <button
                    v-for="slot in slots"
                    :key="slot"
                    :class="[
                      'h-[36px] rounded-[8px] text-[13px] font-medium transition-all border',
                      form.reservation_time === slot
                        ? 'bg-[#FF6B2D] text-white border-[#FF6B2D]'
                        : 'bg-white text-[#555] border-[#E0E0E0]',
                    ]"
                    @click="form.reservation_time = slot"
                  >
                    {{ slot }}
                  </button>
                </div>
              </div>

              <!-- Memo -->
              <div>
                <label class="block text-[12px] text-[#888] mb-1">메모 (선택)</label>
                <textarea
                  v-model="form.memo"
                  rows="2"
                  placeholder="증상이나 요청사항"
                  class="w-full px-3 py-2 rounded-[8px] border border-[#E0E0E0] text-[14px] resize-none focus:outline-none focus:border-[#FF6B2D]"
                />
              </div>

              <!-- Submit -->
              <button
                :disabled="!canSubmit || submitting"
                :class="[
                  'w-full h-[48px] rounded-[12px] text-[15px] font-semibold transition-all',
                  canSubmit && !submitting
                    ? 'bg-[#FF6B2D] text-white active:scale-[0.98]'
                    : 'bg-[#E0E0E0] text-[#999] cursor-not-allowed',
                ]"
                @click="submitReservation"
              >
                {{ submitting ? '예약 중...' : '예약 신청' }}
              </button>
            </div>
          </div>
        </template>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BackHeader from '@user/components/layout/BackHeader.vue'
import { fetchHospitalDetail, fetchAvailableSlots, createReservation } from '../../services/agentApi'

const route = useRoute()
const router = useRouter()
const loading = ref(true)
const hospital = ref<any>(null)
const slotsLoading = ref(false)
const slots = ref<string[]>([])
const submitting = ref(false)

const today = new Date().toISOString().slice(0, 10)

const form = ref({
  patient_name: '',
  patient_phone: '',
  reservation_date: '',
  reservation_time: '',
  memo: '',
})

const canSubmit = computed(() =>
  form.value.patient_name.trim() !== '' &&
  form.value.patient_phone.trim() !== '' &&
  form.value.reservation_date !== '' &&
  form.value.reservation_time !== ''
)

async function loadSlots() {
  if (!form.value.reservation_date) return
  form.value.reservation_time = ''
  slotsLoading.value = true
  try {
    const res = await fetchAvailableSlots(Number(route.params.id), form.value.reservation_date)
    slots.value = res.data?.data ?? []
  } catch {
    slots.value = []
  } finally {
    slotsLoading.value = false
  }
}

async function submitReservation() {
  if (!canSubmit.value || submitting.value) return
  submitting.value = true
  try {
    await createReservation({
      hospital_id: Number(route.params.id),
      patient_name: form.value.patient_name,
      patient_phone: form.value.patient_phone,
      reservation_date: form.value.reservation_date,
      reservation_time: form.value.reservation_time,
      memo: form.value.memo || undefined,
    })
    alert('예약이 접수되었습니다.')
    router.push('/my-reservations')
  } catch (e: any) {
    alert(e.response?.data?.message ?? '예약에 실패했습니다.')
  } finally {
    submitting.value = false
  }
}

onMounted(async () => {
  try {
    const res = await fetchHospitalDetail(Number(route.params.id))
    hospital.value = res.data?.data ?? null
  } catch {
    hospital.value = null
  } finally {
    loading.value = false
  }
})
</script>
