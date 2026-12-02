<template>
  <div class="space-y-5">
    <!-- 총 금액 헤더 -->
    <div class="bg-gradient-to-br from-[#FF6B2D] to-[#FF9F5A] rounded-[16px] p-7 text-center text-white shadow-lg shadow-[#FF6B2D]/20">
      <p class="text-[14px] opacity-80">총 숨은 보험금 (추정)</p>
      <p class="text-[36px] font-black mt-1 tracking-tight">{{ formatCurrency(totalAmount) }}</p>
      <p class="text-[13px] opacity-70 mt-2">{{ results.length }}건의 미청구 항목이 발견되었습니다</p>
    </div>

    <!-- 결과 없음 -->
    <div v-if="results.length === 0" class="bg-white rounded-[16px] border border-[#E8E8E8] p-10 text-center shadow-sm">
      <div class="w-20 h-20 bg-[#E8F5E9] rounded-full flex items-center justify-center mx-auto mb-4">
        <svg class="w-10 h-10 text-[#4CAF50]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
      </div>
      <p class="text-[18px] text-[#333] font-bold">청구내역이 확인되지 않은 의료비가 없습니다</p>
      <p class="text-[13px] text-[#999] mt-2">보험금이 모두 정상적으로 청구된 것으로 확인됩니다.</p>
      <p class="text-[12px] text-[#BBB] mt-1">추가 의료 이용 내역이 있으면 다시 조회해 주세요.</p>
    </div>

    <!-- 결과 리스트 -->
    <div v-else class="space-y-3">
      <h3 class="text-[16px] font-bold text-[#222]">미청구 항목</h3>
      <div
        v-for="r in results"
        :key="r.result_id"
        class="bg-white rounded-[16px] border border-[#E8E8E8] p-5 shadow-sm"
      >
        <div class="flex items-start justify-between mb-3">
          <div class="min-w-0 flex-1">
            <p class="text-[16px] font-bold text-[#222]">{{ r.hospital_name || '-' }}</p>
            <p class="text-[13px] text-[#999] mt-0.5">{{ r.visit_date || '-' }}</p>
          </div>
          <span
            :class="statusClass(r.claim_status)"
            class="px-3 py-1 rounded-full text-[12px] font-bold shrink-0"
          >{{ statusLabel(r.claim_status) }}</span>
        </div>

        <div class="grid grid-cols-2 gap-3 text-[13px]">
          <div class="bg-[#FAFAFA] rounded-[10px] p-3">
            <span class="text-[#999] text-[11px]">진단명</span>
            <p class="text-[#333] font-medium mt-0.5">{{ r.diagnosis || '-' }}</p>
          </div>
          <div class="bg-[#FAFAFA] rounded-[10px] p-3">
            <span class="text-[#999] text-[11px]">진료구분</span>
            <p class="text-[#333] font-medium mt-0.5">{{ r.treatment_type || '-' }}</p>
          </div>
          <div class="bg-[#FAFAFA] rounded-[10px] p-3">
            <span class="text-[#999] text-[11px]">진료비</span>
            <p class="text-[#333] font-medium mt-0.5">{{ formatCurrency(r.total_cost) }}</p>
          </div>
          <div class="bg-[#FFF3ED] rounded-[10px] p-3">
            <span class="text-[#FF6B2D] text-[11px]">추정 청구액</span>
            <p class="text-[#FF6B2D] font-bold mt-0.5">{{ formatCurrency(r.estimated_claim_amount) }}</p>
          </div>
        </div>

        <div v-if="r.matched_insurance_product" class="mt-3 pt-3 border-t border-[#F0F0F0]">
          <p class="text-[12px] text-[#999]">
            매칭 보험: <span class="text-[#555] font-medium">{{ r.matched_insurance_product }}</span>
          </p>
        </div>
      </div>
    </div>

    <!-- 면책 고지문 -->
    <div class="bg-[#F8F8F8] rounded-[12px] p-4 border border-[#E8E8E8]">
      <p class="text-[12px] text-[#999] leading-relaxed">
        * 표시된 금액은 보험금 예상액이 아니라, 보험금 청구내역이 확인되지 않은 의료비입니다.
        실제 보험금 지급 여부 및 금액은 보험상품, 약관, 자기부담금, 면책사항 및 보험회사 심사 결과 등에 따라 달라질 수 있습니다.
      </p>
    </div>

    <!-- 액션 버튼 -->
    <div class="space-y-3 pt-2 pb-4">
      <button
        v-if="results.length > 0"
        class="w-full py-4 bg-[#FF6B2D] text-white text-[16px] font-bold rounded-[14px] active:scale-[0.98] transition-all shadow-lg shadow-[#FF6B2D]/20"
        @click="emit('start-claim')"
      >
        보험금 청구하기
      </button>
      <button
        class="w-full py-3.5 border-2 border-[#E0E0E0] text-[#888] text-[15px] font-medium rounded-[14px] active:bg-[#F8F8F8] transition-colors"
        @click="emit('new-session')"
      >
        새로 조회하기
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { UnclaimedResult } from '../../types'

defineProps<{
  results: UnclaimedResult[]
  totalAmount: number
}>()

const emit = defineEmits<{
  'start-claim': []
  'new-session': []
}>()

function formatCurrency(val?: number | string): string {
  const n = Number(val)
  if (!n || isNaN(n)) return '0원'
  return new Intl.NumberFormat('ko-KR').format(Math.round(n)) + '원'
}

function statusLabel(s: string): string {
  const map: Record<string, string> = {
    unclaimed: '미청구',
    claiming: '청구중',
    claimed: '청구완료',
    not_applicable: '해당없음',
  }
  return map[s] ?? s
}

function statusClass(s: string): string {
  const map: Record<string, string> = {
    unclaimed: 'bg-orange-50 text-[#FF6B2D]',
    claiming: 'bg-blue-50 text-blue-600',
    claimed: 'bg-green-50 text-green-600',
    not_applicable: 'bg-gray-100 text-[#999]',
  }
  return map[s] ?? 'bg-gray-100 text-[#999]'
}
</script>
