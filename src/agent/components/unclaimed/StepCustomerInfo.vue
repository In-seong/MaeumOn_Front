<template>
  <div class="space-y-5">
    <div class="text-center mb-2">
      <h3 class="text-[20px] font-bold text-[#222]">고객 정보 입력</h3>
      <p class="text-[14px] text-[#888] mt-1">숨은 보험금을 조회할 고객의 정보를 입력해주세요</p>
    </div>

    <!-- 기존 고객 검색 -->
    <div class="bg-white rounded-[16px] border border-[#E8E8E8] p-5 shadow-sm">
      <label class="block text-[13px] text-[#888] mb-2 font-medium">기존 고객 검색</label>
      <div class="relative">
        <input
          v-model="searchQuery"
          type="text"
          placeholder="이름 또는 전화번호로 검색"
          class="w-full px-4 py-3.5 border border-[#E0E0E0] rounded-[12px] text-[15px] focus:outline-none focus:border-[#FF6B2D] focus:ring-2 focus:ring-[#FF6B2D]/10 pr-11 transition-all"
          @input="onSearch"
        />
        <svg class="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#BBB]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
      </div>
      <div v-if="searchResults.length > 0" class="mt-2 border border-[#E8E8E8] rounded-[12px] max-h-[240px] overflow-y-auto">
        <button
          v-for="c in searchResults"
          :key="c.customer_id"
          class="w-full text-left px-4 py-3.5 border-b border-[#F0F0F0] last:border-b-0 active:bg-[#FFF8F3] transition-colors"
          @click="selectCustomer(c)"
        >
          <span class="text-[15px] text-[#333] font-medium">{{ c.name }}</span>
          <span class="text-[13px] text-[#999] ml-3">{{ c.phone }}</span>
        </button>
      </div>
    </div>

    <!-- 구분선 -->
    <div class="flex items-center gap-4 py-1">
      <div class="flex-1 h-px bg-[#E8E8E8]" />
      <span class="text-[13px] text-[#BBB] font-medium">또는 직접 입력</span>
      <div class="flex-1 h-px bg-[#E8E8E8]" />
    </div>

    <!-- 직접 입력 폼 -->
    <div class="bg-white rounded-[16px] border border-[#E8E8E8] p-5 shadow-sm space-y-4">
      <!-- 이름 + 생년월일 (2열) -->
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-[13px] text-[#888] mb-1.5 font-medium">이름 <span class="text-[#FF6B2D]">*</span></label>
          <input
            v-model="form.customer_name"
            type="text"
            placeholder="홍길동"
            class="w-full px-4 py-3.5 border border-[#E0E0E0] rounded-[12px] text-[15px] focus:outline-none focus:border-[#FF6B2D] focus:ring-2 focus:ring-[#FF6B2D]/10 transition-all"
          />
        </div>
        <div>
          <label class="block text-[13px] text-[#888] mb-1.5 font-medium">생년월일 <span class="text-[#FF6B2D]">*</span></label>
          <input
            v-model="form.customer_birth_date"
            type="date"
            class="w-full px-4 py-3.5 border border-[#E0E0E0] rounded-[12px] text-[15px] focus:outline-none focus:border-[#FF6B2D] focus:ring-2 focus:ring-[#FF6B2D]/10 transition-all"
          />
        </div>
      </div>

      <!-- 주민등록번호 -->
      <div>
        <label class="block text-[13px] text-[#888] mb-1.5 font-medium">주민등록번호 <span class="text-[#FF6B2D]">*</span></label>
        <input
          v-model="form.customer_resident_number"
          type="text"
          inputmode="numeric"
          maxlength="14"
          placeholder="000000-0000000"
          class="w-full px-4 py-3.5 border border-[#E0E0E0] rounded-[12px] text-[15px] focus:outline-none focus:border-[#FF6B2D] focus:ring-2 focus:ring-[#FF6B2D]/10 transition-all tracking-wider"
          @input="formatResidentNumber"
        />
        <p class="text-[11px] text-[#BBB] mt-1">본인인증에 필요한 정보입니다. 암호화 저장됩니다.</p>
      </div>

      <!-- 전화번호 -->
      <div>
        <label class="block text-[13px] text-[#888] mb-1.5 font-medium">전화번호 <span class="text-[#FF6B2D]">*</span></label>
        <input
          v-model="form.customer_phone"
          type="tel"
          placeholder="010-0000-0000"
          class="w-full px-4 py-3.5 border border-[#E0E0E0] rounded-[12px] text-[15px] focus:outline-none focus:border-[#FF6B2D] focus:ring-2 focus:ring-[#FF6B2D]/10 transition-all"
        />
      </div>

      <!-- 성별 + 통신사 (2열) -->
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-[13px] text-[#888] mb-1.5 font-medium">성별</label>
          <div class="flex gap-2">
            <button
              v-for="g in genderOptions"
              :key="g.value"
              :class="[
                'flex-1 py-3 rounded-[12px] text-[14px] font-medium border-2 transition-all',
                form.customer_gender === g.value
                  ? 'border-[#FF6B2D] bg-[#FFF3ED] text-[#FF6B2D]'
                  : 'border-[#E0E0E0] text-[#888] active:border-[#CCC]'
              ]"
              @click="form.customer_gender = g.value"
            >
              {{ g.label }}
            </button>
          </div>
        </div>
        <div>
          <label class="block text-[13px] text-[#888] mb-1.5 font-medium">통신사</label>
          <select
            v-model="form.customer_telecom"
            class="w-full px-4 py-3 border border-[#E0E0E0] rounded-[12px] text-[15px] focus:outline-none focus:border-[#FF6B2D] bg-white transition-all"
          >
            <option value="">선택</option>
            <option v-for="t in telecomOptions" :key="t.value" :value="t.value">{{ t.label }}</option>
          </select>
        </div>
      </div>

      <!-- 주소 -->
      <div>
        <label class="block text-[13px] text-[#888] mb-1.5 font-medium">주소</label>
        <input
          v-model="form.customer_address"
          type="text"
          placeholder="주소"
          class="w-full px-4 py-3.5 border border-[#E0E0E0] rounded-[12px] text-[15px] focus:outline-none focus:border-[#FF6B2D] focus:ring-2 focus:ring-[#FF6B2D]/10 mb-2 transition-all"
        />
        <input
          v-model="form.customer_detailed_address"
          type="text"
          placeholder="상세주소"
          class="w-full px-4 py-3.5 border border-[#E0E0E0] rounded-[12px] text-[15px] focus:outline-none focus:border-[#FF6B2D] focus:ring-2 focus:ring-[#FF6B2D]/10 transition-all"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch } from 'vue'
import type { Customer } from '../../types'
import { fetchCustomers } from '../../services/agentApi'

interface CustomerForm {
  customer_id?: string
  customer_name: string
  customer_phone: string
  customer_birth_date: string
  customer_resident_number: string
  customer_gender: string
  customer_telecom: string
  customer_address: string
  customer_detailed_address: string
}

const props = defineProps<{
  modelValue: CustomerForm
}>()

const emit = defineEmits<{
  'update:modelValue': [value: CustomerForm]
}>()

const form = reactive<CustomerForm>({ ...props.modelValue })

watch(form, (val) => {
  emit('update:modelValue', { ...val })
}, { deep: true })

watch(() => props.modelValue, (val) => {
  Object.assign(form, val)
}, { deep: true })

const searchQuery = ref('')
const searchResults = ref<Customer[]>([])
let searchTimer: ReturnType<typeof setTimeout> | null = null

const genderOptions = [
  { value: 'M', label: '남성' },
  { value: 'F', label: '여성' },
]

const telecomOptions = [
  { value: '0', label: 'SKT' },
  { value: '1', label: 'KT' },
  { value: '2', label: 'LGU+' },
  { value: '3', label: 'SKT 알뜰폰' },
  { value: '4', label: 'KT 알뜰폰' },
  { value: '5', label: 'LGU+ 알뜰폰' },
]

function onSearch() {
  if (searchTimer) clearTimeout(searchTimer)
  if (!searchQuery.value || searchQuery.value.length < 2) {
    searchResults.value = []
    return
  }
  searchTimer = setTimeout(async () => {
    try {
      const res = await fetchCustomers({ search: searchQuery.value, per_page: 10 })
      searchResults.value = res.data.data.data
    } catch {
      searchResults.value = []
    }
  }, 300)
}

function selectCustomer(c: Customer) {
  form.customer_id = c.customer_id
  form.customer_name = c.name
  form.customer_phone = c.phone
  form.customer_birth_date = c.birth_date ?? ''
  form.customer_resident_number = c.resident_number ?? ''
  form.customer_gender = c.gender ?? ''
  form.customer_telecom = c.telecom ?? ''
  form.customer_address = c.address ?? ''
  form.customer_detailed_address = c.detailed_address ?? ''
  searchQuery.value = ''
  searchResults.value = []
}

function formatResidentNumber() {
  let val = form.customer_resident_number.replace(/[^0-9]/g, '')
  if (val.length > 13) val = val.slice(0, 13)
  if (val.length > 6) {
    form.customer_resident_number = val.slice(0, 6) + '-' + val.slice(6)
  } else {
    form.customer_resident_number = val
  }
}
</script>
