<template>
  <div class="bg-white rounded-[14px] shadow-[0_4px_16px_rgba(0,0,0,0.08),0_1px_3px_rgba(0,0,0,0.06)] border border-white/80 p-4">
    <div class="flex items-center justify-between mb-3">
      <h3 class="text-[15px] font-bold text-[#333]">즐겨찾기</h3>
      <button class="text-[13px] text-[#FF6B2D] font-medium" @click="showEditModal = true">
        수정하기
        <svg class="inline-block ml-0.5 -mt-0.5" width="12" height="12" viewBox="0 0 24 24" fill="none">
          <path d="M9 6l6 6-6 6" stroke="#FF6B2D" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>
    </div>

    <div v-if="selectedItems.length === 0" class="text-[13px] text-[#999] py-4 text-center">
      수정하기를 눌러 즐겨찾기를 추가하세요
    </div>
    <div v-else class="grid grid-cols-4 gap-2">
      <button
        v-for="item in selectedItems"
        :key="item.key"
        class="flex flex-col items-center gap-1.5 py-2 rounded-[10px] active:bg-[#F5F5F5] transition-colors"
        @click="router.push(item.path)"
      >
        <img
          :src="`${baseUrl}icons/3d/fav/${item.image}`"
          :alt="item.label"
          class="w-[48px] h-[48px] object-contain"
          loading="lazy"
        />
        <span class="text-[11px] text-[#666] text-center leading-tight">{{ item.label }}</span>
      </button>
    </div>
  </div>

  <Teleport to="body">
    <Transition name="slide-up">
      <div
        v-if="showEditModal"
        class="fixed inset-0 z-[100] flex items-end justify-center"
        @click.self="showEditModal = false"
      >
        <div class="absolute inset-0 bg-black/40" @click="showEditModal = false" />
        <div class="relative w-full max-w-[402px] bg-white rounded-t-[20px] p-5 pb-8 z-10 max-h-[70vh] overflow-y-auto">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-[17px] font-bold text-[#333]">즐겨찾기 수정</h3>
            <button
              class="w-8 h-8 flex items-center justify-center rounded-full active:bg-[#F5F5F5]"
              @click="showEditModal = false"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#666" stroke-width="2" stroke-linecap="round"><path d="M18 6L6 18"/><path d="M6 6l12 12"/></svg>
            </button>
          </div>
          <p class="text-[13px] text-[#999] mb-4">최대 {{ MAX_FAVORITES }}개까지 선택할 수 있습니다</p>

          <div class="grid grid-cols-4 gap-3">
            <button
              v-for="item in ALL_MENU_OPTIONS"
              :key="item.key"
              class="flex flex-col items-center gap-1.5 py-3 rounded-[12px] border-2 transition-all"
              :class="isSelected(item.key) ? 'border-[#FF6B2D] bg-[#FFF8F5]' : 'border-transparent bg-[#F8F8F8]'"
              @click="toggleItem(item.key)"
            >
              <img
                :src="`${baseUrl}icons/3d/fav/${item.image}`"
                :alt="item.label"
                class="w-[40px] h-[40px] object-contain"
                loading="lazy"
              />
              <span class="text-[11px] text-center leading-tight" :class="isSelected(item.key) ? 'text-[#FF6B2D] font-medium' : 'text-[#666]'">{{ item.label }}</span>
              <div
                class="w-[18px] h-[18px] rounded-full flex items-center justify-center"
                :class="isSelected(item.key) ? 'bg-[#FF6B2D]' : 'bg-[#E0E0E0]'"
              >
                <svg v-if="isSelected(item.key)" width="10" height="10" viewBox="0 0 24 24" fill="none">
                  <path d="M5 12l5 5L20 7" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </div>
            </button>
          </div>

          <button
            class="w-full mt-5 py-3 rounded-[12px] bg-[#FF6B2D] text-white text-[14px] font-semibold active:bg-[#E56A1A]"
            @click="saveAndClose"
          >
            저장
          </button>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const baseUrl = import.meta.env.BASE_URL

const MAX_FAVORITES = 4

interface FavoriteMenuItem {
  key: string
  label: string
  path: string
  image: string
}

const ALL_MENU_OPTIONS: FavoriteMenuItem[] = [
  { key: 'schedule', label: '일정', path: '/schedule', image: 'fav_schedule.png' },
  { key: 'qna', label: 'Q&A', path: '/inquiry', image: 'fav_qna.png' },
  { key: 'new-claim', label: '신규 청구', path: '/claims/new', image: 'fav_new_claim.png' },
  { key: 'existing-claim', label: '기고객 청구', path: '/customers?from=claim', image: 'fav_existing_claim.png' },
  { key: 'customer-add', label: '고객 등록', path: '/customers/add', image: 'fav_customer_add.png' },
  { key: 'batch-claim', label: '임시저장 청구서', path: '/batch-claims/new', image: 'fav_batch_claim.png' },
  { key: 'existing-insurance', label: '기고객 보험 조회', path: '/codef', image: 'fav_existing_insurance.png' },
  { key: 'new-insurance', label: '신규 보험 조회', path: '/unclaimed', image: 'fav_new_insurance.png' },
  { key: 'claim-form', label: '청구서 양식', path: '/forms', image: 'fav_claim_form.png' },
  { key: 'awards', label: '시상안', path: '/statistics', image: 'fav_awards.png' },
  { key: 'statistics', label: '통계', path: '/statistics', image: 'fav_dashboard.png' },
]

const DEFAULT_KEYS = ['schedule', 'qna', 'new-claim', 'existing-claim']
const STORAGE_KEY = 'agent_favorites'

function loadFavorites(): string[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved) as string[]
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
    }
  } catch { /* silent */ }
  return DEFAULT_KEYS
}

function saveFavorites(keys: string[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(keys))
  } catch { /* silent */ }
}

const selectedKeys = ref<string[]>(loadFavorites())
const showEditModal = ref(false)
const editKeys = ref<string[]>([])

const selectedItems = computed(() =>
  selectedKeys.value
    .map(key => ALL_MENU_OPTIONS.find(o => o.key === key))
    .filter((o): o is FavoriteMenuItem => !!o)
)

function isSelected(key: string): boolean {
  return editKeys.value.includes(key)
}

function toggleItem(key: string) {
  const idx = editKeys.value.indexOf(key)
  if (idx >= 0) {
    editKeys.value.splice(idx, 1)
  } else if (editKeys.value.length < MAX_FAVORITES) {
    editKeys.value.push(key)
  }
}

function saveAndClose() {
  selectedKeys.value = [...editKeys.value]
  saveFavorites(editKeys.value)
  showEditModal.value = false
}

watch(showEditModal, (val) => {
  if (val) editKeys.value = [...selectedKeys.value]
})
</script>

<style scoped>
.slide-up-enter-active,
.slide-up-leave-active {
  transition: all 0.3s ease;
}
.slide-up-enter-active > div:last-child,
.slide-up-leave-active > div:last-child {
  transition: transform 0.3s ease;
}
.slide-up-enter-from,
.slide-up-leave-to {
  opacity: 0;
}
.slide-up-enter-from > div:last-child,
.slide-up-leave-to > div:last-child {
  transform: translateY(100%);
}
</style>
