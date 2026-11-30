<template>
  <div class="min-h-screen bg-[#E8E9EB] flex justify-center">
    <div class="w-full max-w-[402px] h-screen relative bg-[#F4F5F7]">
      <header class="flex items-center h-[56px] px-5">
        <button class="mr-2 -ml-1 p-1" @click="router.back()">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path d="M15 18l-6-6 6-6" stroke="#333" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
        <span class="text-[18px] font-bold text-[#1c1c1c]">상담 신청</span>
      </header>

      <main class="px-4 py-3 pb-24 overflow-y-auto" style="height: calc(100dvh - 56px);">
        <!-- 유형 선택 -->
        <template v-if="step === 'select'">
          <p class="text-[15px] text-[#555] mb-4">사고 유형을 선택해주세요</p>
          <div class="flex flex-col gap-3">
            <button
              v-for="cat in categories"
              :key="cat.value"
              class="bg-white rounded-[14px] p-5 shadow-[0_2px_8px_rgba(0,0,0,0.06)] border border-[#E8E8E8] flex items-center gap-4 active:scale-[0.98] transition-transform text-left"
              @click="selectCategory(cat.value)"
            >
              <div class="w-[48px] h-[48px] rounded-full flex items-center justify-center flex-shrink-0" :class="cat.bgClass">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" v-html="cat.icon" />
              </div>
              <div>
                <p class="text-[16px] font-bold text-[#333]">{{ cat.label }}</p>
                <p class="text-[12px] text-[#999] mt-0.5">{{ cat.desc }}</p>
              </div>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" class="ml-auto flex-shrink-0">
                <path d="M9 6l6 6-6 6" stroke="#CCC" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
          </div>
        </template>

        <!-- 입력 폼 -->
        <template v-else-if="step === 'form'">
          <div class="flex items-center gap-2 mb-4">
            <button class="p-1 -ml-1" @click="step = 'select'">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M15 18l-6-6 6-6" stroke="#666" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
            <span class="text-[15px] font-bold text-[#333]">{{ selectedCategoryLabel }}</span>
          </div>

          <div class="flex flex-col gap-3">
            <!-- 공통: 담당 설계사 -->
            <div class="bg-white rounded-[12px] p-4 shadow-[0_1px_4px_rgba(0,0,0,0.04)]">
              <label class="text-[13px] font-medium text-[#555] mb-1.5 block">담당 설계사</label>
              <input v-model="formCommon.agent_name" type="text" class="form-input" placeholder="설계사명" />
            </div>
            <div class="bg-white rounded-[12px] p-4 shadow-[0_1px_4px_rgba(0,0,0,0.04)]">
              <label class="text-[13px] font-medium text-[#555] mb-1.5 block">연락처</label>
              <input v-model="formCommon.agent_phone" type="tel" class="form-input" placeholder="010-0000-0000" />
            </div>

            <div class="h-px bg-[#E8E8E8] my-1" />

            <!-- 교통사고 필드 -->
            <template v-if="selectedCategory === '교통사고'">
              <FormField v-model="formData.accident_date" label="사고일" type="date" />
              <FormField v-model="formData.our_insurance" label="우리측 보험사" />
              <FormField v-model="formData.other_insurance" label="상대측 보험사" />
              <FormField v-model="formData.accident_detail" label="사고 상황" type="textarea" />
              <FormToggle v-model="formData.has_blackbox" label="블랙박스 유무" />
              <FormField v-model="formData.injury_name" label="부상명" />
              <FormToggle v-model="formData.is_hospitalized" label="입원 유무" />
              <FormToggle v-model="formData.has_surgery" label="수술 유무" />
              <FormField v-model="formData.diagnosis_weeks" label="진단주수" type="number" suffix="주" />
              <FormToggle v-model="formData.has_police_report" label="경찰 사고접수 유무" />
            </template>

            <!-- 산재사고 필드 -->
            <template v-if="selectedCategory === '산재사고'">
              <FormField v-model="formData.accident_date" label="사고일" type="date" />
              <FormField v-model="formData.accident_detail" label="사고 정황" type="textarea" />
              <FormToggle v-model="formData.is_hospitalized" label="입원 유무" />
              <FormToggle v-model="formData.has_surgery" label="수술 유무" />
              <FormField v-model="formData.diagnosis_weeks" label="진단주수" type="number" suffix="주" />
              <FormToggle v-model="formData.has_industrial_approval" label="산재 요양승인 유무" />
            </template>

            <!-- 상해 필드 -->
            <template v-if="selectedCategory === '상해'">
              <FormField v-model="formData.accident_date" label="사고일" type="date" />
              <FormField v-model="formData.accident_detail" label="사고 정황" type="textarea" />
              <FormToggle v-model="formData.is_hospitalized" label="입원 유무" />
              <FormToggle v-model="formData.has_surgery" label="수술 유무" />
              <FormField v-model="formData.diagnosis_weeks" label="진단주수" type="number" suffix="주" />
            </template>

            <!-- 질병 필드 -->
            <template v-if="selectedCategory === '질병'">
              <FormField v-model="formData.disease_name" label="질병명" />
              <FormToggle v-model="formData.has_preexisting" label="기왕증 유무" />
              <FormToggle v-model="formData.is_hospitalized" label="입원 유무" />
              <FormToggle v-model="formData.has_surgery" label="수술 유무" />
            </template>
          </div>

          <button
            class="w-full mt-6 py-3.5 rounded-[12px] bg-[#FF6B2D] text-white text-[16px] font-bold active:scale-[0.98] transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
            :disabled="submitting || !isFormValid"
            @click="handleSubmit"
          >
            {{ submitting ? '제출 중...' : '제출' }}
          </button>
        </template>

        <!-- 완료 -->
        <template v-else-if="step === 'done'">
          <div class="flex flex-col items-center justify-center py-20">
            <div class="w-[72px] h-[72px] rounded-full bg-[#FF6B2D]/10 flex items-center justify-center mb-5">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
                <path d="M20 6L9 17l-5-5" stroke="#FF6B2D" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </div>
            <p class="text-[20px] font-bold text-[#333] mb-2">상담 신청이 완료되었습니다</p>
            <p class="text-[14px] text-[#888] mb-8">빠른 시일 내에 연락드리겠습니다</p>

            <a
              v-if="callbackPhone"
              :href="`tel:${callbackPhone}`"
              class="flex items-center gap-3 bg-[#FF6B2D] text-white px-6 py-3.5 rounded-full shadow-[0_4px_12px_rgba(255,107,45,0.3)] active:scale-[0.97] transition-transform"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              <span class="text-[15px] font-bold">전화 상담 연결</span>
            </a>

            <button
              class="mt-4 text-[14px] text-[#999] underline"
              @click="router.push({ name: 'agent-home' })"
            >
              홈으로 돌아가기
            </button>
          </div>
        </template>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAgentAuthStore } from '../../stores/agentAuthStore'
import { submitBannerForm } from '../../services/agentApi'
import type { BannerCategory } from '../../types'
import FormField from '../../components/ui/FormField.vue'
import FormToggle from '../../components/ui/FormToggle.vue'

const route = useRoute()
const router = useRouter()
const agentAuth = useAgentAuthStore()

const bannerId = computed(() => Number(route.params.bannerId))
const callbackPhone = ref(route.query.callbackPhone as string || '')

const step = ref<'select' | 'form' | 'done'>('select')
const selectedCategory = ref<BannerCategory | ''>('')
const submitting = ref(false)

const categories = [
  {
    value: '교통사고' as BannerCategory,
    label: '교통사고',
    desc: '차량 사고, 교통사고 관련',
    bgClass: 'bg-red-50',
    icon: '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9L18 10l-2.7-3.6A2 2 0 0013.7 5H10.3a2 2 0 00-1.6.9L6 9l-2.5 1.1C2.7 10.3 2 11.1 2 12v4c0 .6.4 1 1 1h2" stroke="#EF4444" stroke-width="1.5" stroke-linecap="round"/><circle cx="7" cy="17" r="2" stroke="#EF4444" stroke-width="1.5"/><circle cx="17" cy="17" r="2" stroke="#EF4444" stroke-width="1.5"/>',
  },
  {
    value: '산재사고' as BannerCategory,
    label: '산재사고',
    desc: '업무 중 발생한 사고',
    bgClass: 'bg-orange-50',
    icon: '<path d="M2 20h20M5 20V9l7-5 7 5v11M9 20v-6h6v6" stroke="#F97316" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
  },
  {
    value: '상해' as BannerCategory,
    label: '상해',
    desc: '일상 생활 중 부상',
    bgClass: 'bg-amber-50',
    icon: '<path d="M4.8 2.3A.3.3 0 105 2H4a2 2 0 00-2 2v5a6 6 0 006 6 6 6 0 006-6V4a2 2 0 00-2-2h-1a.2.2 0 10.3.3" stroke="#F59E0B" stroke-width="1.5" stroke-linecap="round"/><path d="M8 15v5M16 15v5M12 15v5" stroke="#F59E0B" stroke-width="1.5" stroke-linecap="round"/>',
  },
  {
    value: '질병' as BannerCategory,
    label: '질병',
    desc: '질병 진단 관련',
    bgClass: 'bg-blue-50',
    icon: '<path d="M22 12h-4l-3 9L9 3l-3 9H2" stroke="#3B82F6" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
  },
]

const selectedCategoryLabel = computed(() => {
  const cat = categories.find(c => c.value === selectedCategory.value)
  return cat?.label ?? ''
})

const formCommon = reactive({
  agent_name: agentAuth.agentName || '',
  agent_phone: agentAuth.agentPhone || '',
})

const formData = reactive<Record<string, unknown>>({})

function selectCategory(cat: BannerCategory) {
  selectedCategory.value = cat
  Object.keys(formData).forEach(k => delete formData[k])

  if (cat === '교통사고') {
    Object.assign(formData, {
      accident_date: '', our_insurance: '', other_insurance: '',
      accident_detail: '', has_blackbox: false, injury_name: '',
      is_hospitalized: false, has_surgery: false, diagnosis_weeks: '',
      has_police_report: false,
    })
  } else if (cat === '산재사고') {
    Object.assign(formData, {
      accident_date: '', accident_detail: '',
      is_hospitalized: false, has_surgery: false, diagnosis_weeks: '',
      has_industrial_approval: false,
    })
  } else if (cat === '상해') {
    Object.assign(formData, {
      accident_date: '', accident_detail: '',
      is_hospitalized: false, has_surgery: false, diagnosis_weeks: '',
    })
  } else if (cat === '질병') {
    Object.assign(formData, {
      disease_name: '', has_preexisting: false,
      is_hospitalized: false, has_surgery: false,
    })
  }

  step.value = 'form'
}

const isFormValid = computed(() => {
  if (!formCommon.agent_name.trim() || !formCommon.agent_phone.trim()) return false
  if (!selectedCategory.value) return false
  return true
})

async function handleSubmit() {
  if (!isFormValid.value || submitting.value) return
  submitting.value = true

  try {
    const res = await submitBannerForm({
      partner_banner_id: bannerId.value,
      agent_name: formCommon.agent_name,
      agent_phone: formCommon.agent_phone,
      category: selectedCategory.value as string,
      form_data: { ...formData },
    })
    callbackPhone.value = res.data?.callback_phone || callbackPhone.value
    step.value = 'done'
  } catch {
    alert('제출에 실패했습니다. 다시 시도해주세요.')
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.form-input {
  width: 100%;
  border: 1px solid #E8E8E8;
  border-radius: 8px;
  padding: 10px 12px;
  font-size: 14px;
  color: #333;
  outline: none;
  transition: border-color 0.2s;
}
.form-input:focus {
  border-color: #FF6B2D;
}
</style>
