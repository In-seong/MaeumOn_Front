<template>
  <div class="min-h-screen bg-[#E8E9EB] flex justify-center">
    <div class="w-full max-w-[402px] h-screen relative bg-[#F4F5F7]">
      <AgentAppHeader :unread-count="unreadCount" />

      <main class="px-4 py-3 pb-24 overflow-y-auto" style="height: calc(100dvh - 56px);">
        <!-- 인사말 -->
        <section class="mb-3">
          <h2 class="text-[20px] font-bold text-[#1c1c1c]">안녕하세요 {{ agentName }}님</h2>
          <p class="text-[13px] text-[#888] mt-0.5 flex items-center gap-0.5">오늘도 건강하고 행복한 하루 되세요<span class="material-symbols-outlined text-[14px] text-[#FF6B2D]" style="font-variation-settings: 'FILL' 1;">favorite</span></p>
        </section>

        <!-- 상태바 -->
        <section class="mb-4">
          <div class="flex items-center bg-[#FF6B2D] rounded-xl px-5 py-[16px]">
            <div class="flex items-center gap-1 text-white text-[14px] font-medium">
              <span>상주</span>
              <span class="font-extrabold">{{ statusCounts.assigned }}건</span>
              <span class="mx-2 opacity-70 font-extrabold">|</span>
              <span>배분</span>
              <span class="font-extrabold">{{ statusCounts.distributed }}건</span>
              <span class="mx-2 opacity-70 font-extrabold">|</span>
              <span>반려</span>
              <span class="font-extrabold">{{ statusCounts.rejected }}건</span>
            </div>
          </div>
        </section>

        <!-- 퀵 메뉴 -->
        <section class="mb-4">
          <AgentQuickMenu />
        </section>

        <!-- 숨은 보험금 찾기 -->
        <section class="mb-4">
          <button
            class="w-full bg-[#FFF0E6] rounded-[14px] shadow-[0_4px_16px_rgba(0,0,0,0.08),0_1px_3px_rgba(0,0,0,0.06)] border border-white/80 p-4 flex items-center gap-4 text-left active:scale-[0.98] transition-transform"
            @click="router.push('/unclaimed')"
          >
            <div class="flex-1">
              <h3 class="text-[16px] font-bold text-[#333]">숨은 보험금</h3>
              <p class="text-[12px] text-[#888] mt-0.5">미청구 의료비 찾기</p>
            </div>
            <img
              :src="`${baseUrl}icons/3d/07_find_insurance_money.png`"
              alt="숨은 보험금"
              class="w-[64px] h-[64px] object-contain"
              loading="lazy"
            />
          </button>
        </section>

        <!-- 협력업체 배너 캐러셀 -->
        <section v-if="partnerBanners.length > 0" class="mb-4">
          <div class="relative overflow-hidden rounded-[14px] shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
            <div
              class="flex transition-transform duration-300 ease-out"
              :style="{ transform: `translateX(-${bannerIndex * 100}%)` }"
              @touchstart="onBannerTouchStart"
              @touchend="onBannerTouchEnd"
            >
              <div
                v-for="banner in partnerBanners"
                :key="banner.partner_banner_id"
                class="w-full flex-shrink-0 cursor-pointer"
                @click="goToBannerSubmission(banner)"
              >
                <img
                  v-if="banner.image_url"
                  :src="banner.image_url"
                  :alt="banner.title"
                  class="w-full block rounded-[14px]"
                  style="aspect-ratio: 720/320;"
                />
                <div v-else class="w-full h-[100px] bg-gradient-to-r from-[#FF6B2D] to-[#FF9B6B] flex items-center justify-center">
                  <span class="text-white text-[14px] font-bold">{{ banner.title }}</span>
                </div>
              </div>
            </div>
            <div v-if="partnerBanners.length > 1" class="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5">
              <span
                v-for="(_, i) in partnerBanners"
                :key="i"
                class="w-[6px] h-[6px] rounded-full transition-colors"
                :class="i === bannerIndex ? 'bg-white' : 'bg-white/50'"
              />
            </div>
          </div>
        </section>

        <!-- 즐겨찾기 -->
        <section class="mb-4">
          <AgentFavorites />
        </section>

        <!-- DB 배분 고객 -->
        <section v-if="dbDistributions.length > 0" class="mb-4">
          <div class="bg-white rounded-[14px] shadow-[0_4px_16px_rgba(0,0,0,0.08),0_1px_3px_rgba(0,0,0,0.06)] border border-white/80 p-4">
            <div class="flex items-center justify-between mb-3">
              <h3 class="text-[16px] font-bold text-[#333]">DB 배분 고객</h3>
              <span class="text-[16px] font-bold text-[#FF6B2D]">{{ dbDistributions.length }}명</span>
            </div>
            <div class="flex flex-col divide-y divide-[#F0F0F0]">
              <button
                v-for="item in dbDistributions.slice(0, 10)"
                :key="item.assignment_id"
                class="flex items-center gap-3 py-3 first:pt-0 last:pb-0 text-left active:bg-[#FAFAFA] transition-colors"
                @click="goToCustomer(item.customer_id)"
              >
                <div class="w-10 h-10 flex items-center justify-center flex-shrink-0">
                  <img :src="`${baseUrl}icons/nav/message.svg`" alt="" class="w-7 h-7" />
                </div>
                <div class="flex-1 min-w-0">
                  <p class="text-[14px] font-bold text-[#333] truncate">
                    {{ item.customer_name }}
                    <span class="text-[14px] text-[#333] font-bold ml-1">청구 신청 배정</span>
                  </p>
                  <p class="text-[12px] text-[#999] mt-0.5">
                    {{ formatDate(item.assignment_date) }} · {{ formatPhone(item.customer_phone) }}
                  </p>
                </div>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" class="flex-shrink-0">
                  <path d="M9 6l6 6-6 6" stroke="#CCC" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </button>
            </div>
          </div>
        </section>
      </main>

      <!-- 팝업 공지 모달 -->
      <div
        v-if="currentPopup"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/85"
        @click.self="dismissPopup(false)"
      >
        <div class="relative w-[85vw] max-w-[360px]">
          <button
            class="absolute -top-10 right-0 w-8 h-8 flex items-center justify-center"
            @click="dismissPopup(false)"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M18 6L6 18M6 6l12 12" stroke="white" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </button>
          <img
            v-if="currentPopup.image_url"
            :src="currentPopup.image_url"
            :alt="currentPopup.title"
            class="w-full rounded-2xl cursor-pointer"
            @click="openPopupLink"
          />
          <button
            class="w-full mt-3 py-2.5 text-[13px] text-white/80 bg-black/30 rounded-xl backdrop-blur-sm"
            @click="dismissPopup(true)"
          >
            오늘 하루 안보기
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import AgentAppHeader from '../components/layout/AgentAppHeader.vue'
import AgentQuickMenu from '../components/ui/AgentQuickMenu.vue'
import AgentFavorites from '../components/ui/AgentFavorites.vue'
import { useAgentAuthStore } from '../stores/agentAuthStore'
import { useNotificationStore } from '../stores/notificationStore'
import { fetchDashboardFull, registerFcmToken, fetchActivePopupNotices, fetchActivePartnerBanners } from '../services/agentApi'
import type { DashboardFullData, PopupNoticeItem } from '../services/agentApi'
import type { PartnerBanner } from '../types'

const router = useRouter()
const baseUrl = import.meta.env.BASE_URL
const agentAuthStore = useAgentAuthStore()
const notificationStore = useNotificationStore()
const unreadCount = computed(() => notificationStore.unreadCount)
const agentName = computed(() => agentAuthStore.agentName)

const statusCounts = ref({ assigned: 0, distributed: 0, rejected: 0 })
const dbDistributions = ref<DashboardFullData['db_distributions']>([])

const partnerBanners = ref<PartnerBanner[]>([])
const bannerIndex = ref(0)
let bannerTimer: ReturnType<typeof setInterval> | null = null
let bannerTouchX = 0

function startBannerAutoSlide() {
  if (bannerTimer) clearInterval(bannerTimer)
  if (partnerBanners.value.length <= 1) return
  bannerTimer = setInterval(() => {
    bannerIndex.value = (bannerIndex.value + 1) % partnerBanners.value.length
  }, 3000)
}

function onBannerTouchStart(e: TouchEvent) {
  const touch = e.touches[0]
  if (!touch) return
  bannerTouchX = touch.clientX
}

function onBannerTouchEnd(e: TouchEvent) {
  const touch = e.changedTouches[0]
  if (!touch) return
  const diff = bannerTouchX - touch.clientX
  const len = partnerBanners.value.length
  if (Math.abs(diff) > 50 && len > 1) {
    if (diff > 0) {
      bannerIndex.value = (bannerIndex.value + 1) % len
    } else {
      bannerIndex.value = (bannerIndex.value - 1 + len) % len
    }
    startBannerAutoSlide()
  }
}

function goToBannerSubmission(banner: PartnerBanner) {
  const cbPhone = (banner as PartnerBanner & { partner?: { callback_phone?: string } }).partner?.callback_phone || ''
  router.push({ name: 'banner-submission', params: { bannerId: String(banner.partner_banner_id) }, query: cbPhone ? { callbackPhone: cbPhone } : undefined })
}

async function loadPartnerBanners() {
  try {
    const res = await fetchActivePartnerBanners()
    partnerBanners.value = res.data?.data ?? []
    startBannerAutoSlide()
  } catch { /* silent */ }
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return '-'
  const parts = dateStr.split('-')
  const m = parts[1]
  const d = parts[2]
  if (!m || !d) return '-'
  return `${parseInt(m)}/${parseInt(d)}`
}

function formatPhone(phone: string): string {
  if (!phone) return '-'
  const digits = phone.replace(/\D/g, '')
  if (digits.length === 11) {
    return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`
  }
  if (digits.length === 10) {
    return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`
  }
  return phone
}

function goToCustomer(customerId: string) {
  router.push(`/customers/${customerId}`)
}

// 팝업 공지
const popupNotices = ref<PopupNoticeItem[]>([])
const popupIndex = ref(0)
const currentPopup = computed(() => {
  const item = popupNotices.value[popupIndex.value]
  return item ?? null
})

function isDismissedToday(id: number): boolean {
  try {
    const today = new Date().toISOString().slice(0, 10)
    return localStorage.getItem(`popup_dismissed_${id}_${today}`) === '1'
  } catch {
    return false
  }
}

function dismissPopup(hideToday: boolean) {
  const popup = currentPopup.value
  if (popup && hideToday) {
    try {
      const today = new Date().toISOString().slice(0, 10)
      localStorage.setItem(`popup_dismissed_${popup.popup_notice_id}_${today}`, '1')
    } catch { /* silent */ }
  }
  popupIndex.value++
}

function openPopupLink() {
  const popup = currentPopup.value
  if (popup?.link_url) {
    window.open(popup.link_url, '_blank', 'noopener')
  }
}

async function loadPopupNotices() {
  try {
    const res = await fetchActivePopupNotices()
    const all: PopupNoticeItem[] = res.data?.data ?? []
    popupNotices.value = all.filter(p => !isDismissedToday(p.popup_notice_id))
    popupIndex.value = 0
  } catch { /* silent */ }
}

function setupFcmTokenHandler() {
  const win = window as unknown as Record<string, unknown>
  win.__handleFCMToken__ = async (token: string) => {
    if (!token) return
    win.__fcmToken__ = token
    try {
      await registerFcmToken({ fcm_token: token })
    } catch { /* silent */ }
  }

  const android = (window as unknown as Record<string, { sendFCMToken?: () => void }>).Android
  if (android?.sendFCMToken) {
    android.sendFCMToken()
  }

  const savedToken = win.__fcmToken__ as string | undefined
  if (savedToken) {
    ;(win.__handleFCMToken__ as (token: string) => void)(savedToken)
  }
}

onMounted(async () => {
  setupFcmTokenHandler()

  await Promise.all([
    notificationStore.refreshUnreadCount(),
    loadPartnerBanners(),
    fetchDashboardFull().then(res => {
      const data = res.data?.data
      if (data) {
        statusCounts.value = {
          assigned: data.checklist.unregistered_db,
          distributed: data.checklist.unconfirmed_assignments,
          rejected: data.checklist.incomplete_claims,
        }
        dbDistributions.value = data.db_distributions
      }
    }).catch(() => { /* silent */ }),
    loadPopupNotices(),
  ])
})

onUnmounted(() => {
  if (bannerTimer) clearInterval(bannerTimer)
})
</script>
