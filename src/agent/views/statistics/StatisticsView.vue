<template>
  <div class="min-h-screen bg-[#F4F5F7] flex justify-center">
    <div class="w-full max-w-[402px] h-screen relative bg-[#F4F5F7]">
      <AgentAppHeader :unread-count="unreadCount" />

      <main class="px-4 py-3 pb-24 overflow-y-auto scrollbar-hide" style="height: calc(100dvh - 56px);">

        <!-- 인사 헤더 -->
        <section class="mb-3">
          <h2 class="text-[18px] font-bold text-[#1c1c1c] leading-tight">
            {{ dashboard?.header.agent_name ?? '' }} FC님 오늘도 화이팅!
          </h2>
          <p class="text-[12px] text-[#999] mt-1">
            {{ formattedFullDate }} 기준 · {{ dashboard?.header.branch_name ?? '' }} 지점
          </p>
        </section>

        <!-- 기간 선택 -->
        <section class="mb-4">
          <div class="flex items-center gap-2 bg-white rounded-2xl px-3 py-2.5 shadow-[0_2px_8px_rgba(0,0,0,0.06)]">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#999" stroke-width="1.5" stroke-linecap="round">
              <rect x="3" y="4" width="18" height="18" rx="2"/>
              <path d="M16 2v4M8 2v4M3 10h18"/>
            </svg>
            <span class="text-[13px] text-[#555]">{{ monthRange }}</span>
          </div>
        </section>

        <!-- 실적 카드 -->
        <section class="mb-4">
          <div class="px-1">
            <p class="text-[16px] font-bold text-[#191C24] mb-1">{{ currentMonth }}월의 실적</p>
            <p class="text-[40px] font-bold leading-none tracking-tight text-[#B9531A]">{{ formatWon(perf.contracts_amount) }}</p>
            <div class="flex items-center justify-between mt-3 text-[14px] font-medium text-[#8E3D10]">
              <span>DB {{ perf.db_count }}건 중 계약 {{ perf.contracts_count }}건</span>
              <span>체결률 {{ perf.conversion_rate }}%</span>
            </div>
            <div class="mt-2 h-2 rounded-full bg-[#8E3D10] overflow-hidden">
              <div
                class="h-full rounded-full bg-[#EDB83D] transition-all duration-500"
                :style="{ width: Math.min(perf.conversion_rate, 100) + '%' }"
              />
            </div>
          </div>
        </section>

        <!-- 실적 요약 3열 -->
        <section class="mb-5">
          <div class="flex gap-2">
            <div class="flex-1 bg-white rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.06)] p-3 text-center">
              <p class="text-[14px] text-[#626A79] mb-1">DB</p>
              <p class="text-[24px] font-bold text-[#191C24]">{{ perf.db_count }}<span class="text-[14px] font-bold text-[#626A79]">건</span></p>
            </div>
            <div class="flex-1 bg-white rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.06)] p-3 text-center">
              <p class="text-[14px] text-[#626A79] mb-1">신규 고객</p>
              <p class="text-[24px] font-bold text-[#191C24]">{{ perf.new_customers }}<span class="text-[14px] font-bold text-[#626A79]">명</span></p>
            </div>
            <div class="flex-1 bg-white rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.06)] p-3 text-center">
              <p class="text-[14px] text-[#626A79] mb-1">지점 순위</p>
              <template v-if="perf.branch_rank != null && perf.branch_total != null">
                <p class="text-[11px] text-[#626A79]">{{ perf.branch_total }}명 중</p>
                <p class="text-[24px] font-bold text-[#191C24]">{{ perf.branch_rank }}<span class="text-[14px] font-bold text-[#626A79]">위</span></p>
              </template>
              <p v-else class="text-[16px] font-bold text-[#CCC] mt-1">-</p>
            </div>
          </div>
        </section>

        <!-- 업무 현황 -->
        <section class="mb-5">
          <h3 class="text-[16px] font-bold text-[#191C24] mb-3">업무 현황</h3>

          <!-- 미등록 DB (강조 배너) -->
          <button
            class="w-full flex items-center gap-3 bg-[#C43D2E] rounded-2xl px-4 py-4 mb-3 shadow-[0_2px_8px_rgba(0,0,0,0.06)] active:opacity-90"
            @click="router.push('/db-distribution')"
          >
            <div class="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <ellipse cx="12" cy="6" rx="8" ry="3" fill="#FFD080"/>
                <path d="M4 6v4c0 1.657 3.582 3 8 3s8-1.343 8-3V6" stroke="#FFD080" stroke-width="1.5"/>
                <path d="M4 10v4c0 1.657 3.582 3 8 3s8-1.343 8-3V10" stroke="#FFD080" stroke-width="1.5"/>
                <path d="M4 14v4c0 1.657 3.582 3 8 3s8-1.343 8-3V14" stroke="#FFD080" stroke-width="1.5"/>
              </svg>
            </div>
            <div class="flex-1 text-left">
              <p class="text-[14px] font-bold text-white">미등록 DB</p>
              <p class="text-[11px] text-white/70">24시간 내 등록 필요</p>
            </div>
            <span class="text-[20px] font-extrabold text-white">{{ checklist.unregistered_db }}건</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round"><path d="M9 18l6-6-6-6"/></svg>
          </button>

          <!-- 업무 현황 2x2 그리드 -->
          <div class="grid grid-cols-2 gap-2.5">
            <!-- 미완료 청구 -->
            <button
              class="bg-white rounded-2xl p-4 text-left shadow-[0_2px_8px_rgba(0,0,0,0.06)] active:bg-[#FAFAFA]"
              @click="router.push('/claims')"
            >
              <div class="flex items-center gap-1.5 mb-2">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FF6B2D" stroke-width="2" stroke-linecap="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>
                </svg>
                <span class="text-[13px] font-bold text-[#333]">미완료 청구</span>
              </div>
              <div class="flex items-end justify-between">
                <p class="text-[11px] text-[#999]">청구 서류 확인</p>
                <p class="text-[20px] font-extrabold text-[#222] leading-none">{{ checklist.incomplete_claims }}<span class="text-[13px] font-bold text-[#999]">건</span></p>
              </div>
            </button>

            <!-- 병원 예약 -->
            <button
              class="bg-white rounded-2xl p-4 text-left shadow-[0_2px_8px_rgba(0,0,0,0.06)] active:bg-[#FAFAFA]"
              @click="router.push('/schedule')"
            >
              <div class="flex items-center gap-1.5 mb-2">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FF6B2D" stroke-width="2" stroke-linecap="round">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>
                </svg>
                <span class="text-[13px] font-bold text-[#333]">병원 예약</span>
              </div>
              <div class="flex items-end justify-between">
                <p class="text-[11px] text-[#999]">신규 예약 고객</p>
                <p class="text-[20px] font-extrabold text-[#222] leading-none">{{ checklist.hospital_reservations }}<span class="text-[13px] font-bold text-[#999]">건</span></p>
              </div>
            </button>

            <!-- 고객 문의 -->
            <button
              class="bg-white rounded-2xl p-4 text-left shadow-[0_2px_8px_rgba(0,0,0,0.06)] active:bg-[#FAFAFA]"
              @click="router.push('/consultations')"
            >
              <div class="flex items-center gap-1.5 mb-2">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FF6B2D" stroke-width="2" stroke-linecap="round">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                </svg>
                <span class="text-[13px] font-bold text-[#333]">고객 문의</span>
              </div>
              <div class="flex items-end justify-between">
                <p class="text-[11px] text-[#999]">미답변 Q&A</p>
                <p class="text-[20px] font-extrabold text-[#222] leading-none">{{ checklist.pending_consultations }}<span class="text-[13px] font-bold text-[#999]">건</span></p>
              </div>
            </button>

            <!-- 내 문의 -->
            <button
              class="bg-white rounded-2xl p-4 text-left shadow-[0_2px_8px_rgba(0,0,0,0.06)] active:bg-[#FAFAFA]"
              @click="router.push('/consultations')"
            >
              <div class="flex items-center gap-1.5 mb-2">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FF6B2D" stroke-width="2" stroke-linecap="round">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <path d="M22 6l-10 7L2 6"/>
                </svg>
                <span class="text-[13px] font-bold text-[#333]">내 문의</span>
              </div>
              <div class="flex items-end justify-between">
                <p class="text-[11px] text-[#999]">문의 및 건의사항</p>
                <p class="text-[20px] font-extrabold text-[#222] leading-none">{{ checklist.my_inquiries }}<span class="text-[13px] font-bold text-[#999]">건</span></p>
              </div>
            </button>
          </div>
        </section>

        <!-- 오늘의 일정 -->
        <section class="mb-5">
          <div class="flex items-center justify-between mb-3">
            <div class="flex items-center gap-2">
              <h3 class="text-[16px] font-bold text-[#191C24]">오늘의 일정</h3>
              <span v-if="scheduleCount > 0" class="min-w-[20px] h-[20px] flex items-center justify-center rounded-full bg-[#FF6B2D] text-white text-[11px] font-bold px-1.5">{{ scheduleCount }}</span>
            </div>
            <span class="text-[12px] text-[#999]">{{ formattedShortDate }}</span>
          </div>

          <div v-if="!dashboard || dashboard.today_schedules.length === 0" class="bg-white rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.06)] p-6 text-center">
            <svg class="mx-auto mb-2 text-[#DDD]" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
              <rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>
            </svg>
            <p class="text-[13px] text-[#BBB]">오늘 예정된 일정이 없습니다</p>
          </div>

          <div v-else class="bg-white rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.06)] overflow-hidden">
            <button
              v-for="(sch, idx) in dashboard.today_schedules"
              :key="sch.event_id"
              class="w-full flex items-center gap-3 px-4 py-3.5 text-left active:bg-[#FAFAFA]"
              :class="idx > 0 ? 'border-t border-[#F5F5F5]' : ''"
              @click="router.push('/schedule')"
            >
              <div
                class="w-11 h-11 rounded-full overflow-hidden shrink-0 flex items-center justify-center"
                :class="isResidentType(sch.event_type) ? 'bg-[#FFF0E6]' : 'bg-[#FFECD9]'"
              >
                <svg v-if="isResidentType(sch.event_type)" width="22" height="22" viewBox="0 0 24 24" fill="none">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="#FFB88C" stroke="#FF8C4B" stroke-width="1"/>
                  <path d="M9 22V12h6v10" fill="#FFF0E6" stroke="#FF8C4B" stroke-width="1"/>
                </svg>
                <svg v-else width="22" height="22" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="8" r="4" fill="#FFB88C" stroke="#FF8C4B" stroke-width="1"/>
                  <path d="M4 20c0-3.314 3.582-6 8-6s8 2.686 8 6" fill="#FFB88C" stroke="#FF8C4B" stroke-width="1"/>
                </svg>
              </div>
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-1.5 mb-0.5">
                  <span class="text-[11px] font-bold text-[#FF6B2D]">
                    {{ scheduleTypeLabel(sch.event_type) }}
                  </span>
                </div>
                <p class="text-[14px] font-bold text-[#222] truncate">{{ sch.title }}</p>
                <p class="text-[12px] text-[#999] mt-0.5">
                  <template v-if="sch.start_time">{{ formatScheduleTime(sch.start_time) }}<template v-if="sch.end_time">-{{ formatScheduleTime(sch.end_time) }}</template></template>
                  <template v-if="sch.customer">
                    <template v-if="sch.start_time"> · </template>{{ sch.customer.name }}
                  </template>
                </p>
              </div>
            </button>
          </div>
        </section>

        <!-- 공지 · 교육 -->
        <section v-if="dashboard && dashboard.notices.length > 0" class="mb-5">
          <div class="flex items-center gap-2 mb-3">
            <h3 class="text-[16px] font-bold text-[#191C24]">공지 · 교육</h3>
            <span v-if="dashboard.notices.length > 0" class="min-w-[20px] h-[20px] flex items-center justify-center rounded-full bg-[#FF6B2D] text-white text-[11px] font-bold px-1.5">{{ dashboard.notices.length }}</span>
          </div>
          <div class="bg-white rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.06)] overflow-hidden">
            <div
              v-for="(notice, idx) in dashboard.notices"
              :key="notice.notice_id"
              class="px-4 py-3"
              :class="idx > 0 ? 'border-t border-[#F5F5F5]' : ''"
            >
              <div class="flex items-center gap-1.5">
                <span v-if="notice.is_pinned" class="text-[10px] px-1.5 py-px bg-[#FF6B2D] text-white rounded font-medium">고정</span>
                <span v-if="notice.notice_type" class="text-[10px] px-1.5 py-px bg-[#F0F0F0] text-[#888] rounded">{{ notice.notice_type }}</span>
                <span class="text-[10px] text-[#CCC] ml-auto">{{ formatDate(notice.created_at) }}</span>
              </div>
              <p class="text-[13px] font-medium text-[#333] truncate mt-1">{{ notice.title }}</p>
            </div>
          </div>
        </section>

      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import AgentAppHeader from '../../components/layout/AgentAppHeader.vue'
import { useNotificationStore } from '../../stores/notificationStore'
import { fetchDashboardFull } from '../../services/agentApi'
import type { DashboardFullData } from '../../services/agentApi'

const router = useRouter()
const notificationStore = useNotificationStore()
const unreadCount = computed(() => notificationStore.unreadCount)

const dashboard = ref<DashboardFullData | null>(null)

const perf = computed(() => dashboard.value?.performance ?? {
  contracts_count: 0,
  contracts_amount: 0,
  db_count: 0,
  conversion_rate: 0,
  new_customers: 0,
  branch_rank: null,
  branch_total: null,
})

const checklist = computed(() => dashboard.value?.checklist ?? {
  unregistered_db: 0,
  incomplete_claims: 0,
  pending_consultations: 0,
  unconfirmed_assignments: 0,
  hospital_reservations: 0,
  my_inquiries: 0,
})

const scheduleCount = computed(() => dashboard.value?.today_schedules.length ?? 0)

const now = new Date()
const currentMonth = now.getMonth() + 1

const formattedFullDate = computed(() => {
  const d = new Date()
  const days = ['일', '월', '화', '수', '목', '금', '토']
  const day = days[d.getDay()]
  return `${d.getFullYear()}. ${String(d.getMonth() + 1).padStart(2, '0')}. ${String(d.getDate()).padStart(2, '0')} (${day}) ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
})

const formattedShortDate = computed(() => {
  const d = new Date()
  const days = ['일', '월', '화', '수', '목', '금', '토']
  const day = days[d.getDay()]
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')} (${day})`
})

const monthRange = computed(() => {
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const lastDay = new Date(y, now.getMonth() + 1, 0).getDate()
  return `${y}.${m}.01 ~ ${y}.${m}.${lastDay}`
})

function formatWon(amount: number): string {
  return amount.toLocaleString('ko-KR') + '원'
}

function isResidentType(type: string): boolean {
  return type === 'manual' || type === 'contract_expiry' || type === 'insurance_expiry'
}

function scheduleTypeLabel(type: string): string {
  const map: Record<string, string> = {
    manual: '오늘 상주',
    birthday: '오늘 생일',
    contract_expiry: '만기 예정',
    insurance_expiry: '자동차만기',
  }
  return map[type] ?? '오늘 일정'
}

function formatScheduleTime(time: string): string {
  if (!time) return ''
  const h = parseInt(time.slice(0, 2))
  const m = time.slice(3, 5)
  if (h < 12) return `오전 ${h}:${m}`
  if (h === 12) return `오후 12:${m}`
  return `오후 ${h - 12}:${m}`
}

function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return '-'
  const d = new Date(dateStr.slice(0, 10) + 'T00:00:00')
  if (isNaN(d.getTime())) return '-'
  return `${d.getMonth() + 1}/${d.getDate()}`
}

onMounted(async () => {
  try {
    const res = await fetchDashboardFull()
    dashboard.value = res.data?.data ?? null
  } catch { /* silent */ }
})
</script>

<style scoped>
.scrollbar-hide::-webkit-scrollbar { display: none; }
.scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
</style>
