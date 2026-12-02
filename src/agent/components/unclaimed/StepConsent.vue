<template>
  <div class="space-y-5">
    <div class="text-center mb-2">
      <h3 class="text-[20px] font-bold text-[#222]">동의서 확인</h3>
      <p class="text-[14px] text-[#888] mt-1">서비스 이용을 위해 아래 동의서를 확인해주세요</p>
    </div>

    <!-- 전체 동의 -->
    <button
      class="w-full flex items-center gap-4 bg-gradient-to-r from-[#FF6B2D] to-[#FF8F5A] rounded-[16px] p-5 shadow-lg shadow-[#FF6B2D]/15 active:scale-[0.99] transition-transform"
      @click="toggleAll"
    >
      <div
        :class="[
          'w-7 h-7 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors',
          allAgreed ? 'border-white bg-white' : 'border-white/50'
        ]"
      >
        <svg v-if="allAgreed" class="w-4 h-4 text-[#FF6B2D]" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/></svg>
      </div>
      <span class="text-[16px] font-bold text-white">전체 동의하기</span>
    </button>

    <!-- 로딩 -->
    <div v-if="loading" class="flex justify-center py-12">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-[#FF6B2D]" />
    </div>

    <!-- 개별 동의서 -->
    <div v-else class="space-y-3">
      <div
        v-for="(item, idx) in consentItems"
        :key="item.consent_template_id"
        class="bg-white rounded-[16px] border border-[#E8E8E8] overflow-hidden shadow-sm"
      >
        <div class="flex items-center gap-4 p-5">
          <button
            class="flex items-center gap-4 flex-1 text-left"
            @click="toggleItem(idx)"
          >
            <div
              :class="[
                'w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 transition-all',
                item.agreed ? 'border-[#FF6B2D] bg-[#FF6B2D]' : 'border-[#DDD]'
              ]"
            >
              <svg v-if="item.agreed" class="w-3.5 h-3.5 text-white" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/></svg>
            </div>
            <span class="text-[14px] text-[#333] font-medium">
              <span class="text-[#FF6B2D] font-bold">[필수]</span> {{ item.title }}
            </span>
          </button>
          <button
            class="text-[13px] text-[#999] font-medium px-3 py-1.5 rounded-lg active:bg-[#F5F5F5] shrink-0 transition-colors"
            @click="toggleExpand(idx)"
          >
            {{ expandedIdx === idx ? '접기' : '내용보기' }}
          </button>
        </div>
        <Transition name="expand">
          <div v-if="expandedIdx === idx" class="px-5 pb-5 border-t border-[#F0F0F0]">
            <div class="text-[13px] text-[#666] leading-relaxed mt-4 max-h-[350px] overflow-y-auto consent-content" v-html="item.content" />
          </div>
        </Transition>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { ConsentTemplateItem } from '../../types'
import { fetchUnclaimedConsentTemplates } from '../../services/agentApi'

interface ConsentItem extends ConsentTemplateItem {
  agreed: boolean
}

const emit = defineEmits<{
  'update:templateIds': [ids: number[]]
  'update:allAgreed': [agreed: boolean]
}>()

const consentItems = ref<ConsentItem[]>([])
const loading = ref(true)
const expandedIdx = ref<number | null>(null)

const allAgreed = computed(() =>
  consentItems.value.length > 0 && consentItems.value.every(i => i.agreed)
)

onMounted(async () => {
  try {
    const res = await fetchUnclaimedConsentTemplates()
    consentItems.value = res.data.data.map(t => ({ ...t, agreed: false }))
  } catch {
    // 로딩 실패 시 빈 배열
  } finally {
    loading.value = false
  }
})

function toggleItem(idx: number) {
  const item = consentItems.value[idx]
  if (!item) return
  item.agreed = !item.agreed
  emitState()
}

function toggleAll() {
  const newVal = !allAgreed.value
  consentItems.value.forEach(i => { i.agreed = newVal })
  emitState()
}

function toggleExpand(idx: number) {
  expandedIdx.value = expandedIdx.value === idx ? null : idx
}

function emitState() {
  const ids = consentItems.value.filter(i => i.agreed).map(i => i.consent_template_id)
  emit('update:templateIds', ids)
  emit('update:allAgreed', allAgreed.value)
}
</script>

<style scoped>
.consent-content :deep(h3) { font-size: 15px; font-weight: 700; margin-bottom: 8px; }
.consent-content :deep(h4) { font-size: 14px; font-weight: 600; margin-top: 12px; margin-bottom: 4px; }
.consent-content :deep(ul) { padding-left: 16px; list-style: disc; }
.consent-content :deep(li) { margin-bottom: 2px; }
.consent-content :deep(ol) { padding-left: 16px; list-style: decimal; }
.consent-content :deep(p) { margin-bottom: 6px; }
.expand-enter-active, .expand-leave-active { transition: all 0.2s ease; }
.expand-enter-from, .expand-leave-to { opacity: 0; max-height: 0; }
</style>
