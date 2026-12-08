<template>
  <CardSection>
    <button
      class="w-full flex items-center gap-3 text-left"
      @click="$emit('click', customer)"
    >
      <!-- 진도 배지 -->
      <div
        :class="[
          'min-w-[40px] h-[26px] rounded-full flex items-center justify-center flex-shrink-0 px-2',
          progressStyle.bg,
        ]"
      >
        <span v-if="progressLabel" :class="['text-[11px] font-bold leading-tight whitespace-nowrap', progressStyle.text]">
          {{ progressLabel }}
        </span>
      </div>

      <!-- Info -->
      <div class="flex-1 min-w-0">
        <div class="flex items-center gap-1.5">
          <span class="text-[15px] font-semibold text-[#222] truncate">
            {{ customer.name }}
          </span>
          <span v-if="ageAndPhone" class="text-[12px] text-[#999] truncate">
            {{ ageAndPhone }}
          </span>
        </div>
        <p v-if="fullAddress" class="text-[12px] text-[#888] mt-0.5 truncate">
          {{ fullAddress }}
        </p>
      </div>

      <!-- Chevron -->
      <ChevronRightIcon class="flex-shrink-0" />
    </button>
  </CardSection>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Customer } from '../../types'
import CardSection from '@user/components/ui/CardSection.vue'
import ChevronRightIcon from '@user/components/icons/ChevronRightIcon.vue'

interface Props {
  customer: Customer
}

const props = defineProps<Props>()

defineEmits<{
  click: [customer: Customer]
}>()

const progressLabel = computed(() => {
  return props.customer.latest_memo?.progress || ''
})

const progressStyle = computed(() => {
  const p = progressLabel.value
  if (!p) return { bg: 'bg-[#F0F0F0]', text: 'text-[#999]' }
  if (p === '미체결') return { bg: 'bg-white border border-[#CCCCCC]', text: 'text-[#888]' }
  if (p === '체결') return { bg: 'bg-[#3B82F6]', text: 'text-white' }
  if (p === '반리') return { bg: 'bg-[#E85D3A]', text: 'text-white' }
  return { bg: 'bg-[#FF6B2D]', text: 'text-white' }
})

const ageAndPhone = computed(() => {
  const parts: string[] = []
  const age = calcAge(props.customer.birth_date)
  if (age) parts.push(age)
  if (props.customer.phone) parts.push(formatPhone(props.customer.phone))
  return parts.join(' · ')
})

const fullAddress = computed(() => {
  return [props.customer.address, props.customer.detailed_address].filter(Boolean).join(' ')
})

function calcAge(bd?: string): string {
  if (!bd) return ''
  const birth = new Date(bd)
  if (isNaN(birth.getTime())) return ''
  const today = new Date()
  let age = today.getFullYear() - birth.getFullYear()
  const m = today.getMonth() - birth.getMonth()
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--
  return `${age}세`
}

function formatPhone(phone: string): string {
  const c = phone.replace(/\D/g, '')
  if (c.length === 11) return `${c.slice(0, 3)}-${c.slice(3, 7)}-${c.slice(7)}`
  if (c.length === 10) return `${c.slice(0, 3)}-${c.slice(3, 6)}-${c.slice(6)}`
  return phone
}
</script>
