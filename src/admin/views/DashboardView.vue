<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import iconDatabase from '../assets/icons/icon-database.png'
import iconCall from '../assets/icons/icon-call.png'
import iconApartment from '../assets/icons/icon-apartment.png'
import iconTooltip from '../assets/icons/icon-tooltip.png'
import iconFile from '../assets/icons/icon-file.png'
import iconPeople from '../assets/icons/icon-people.png'
import iconPerson from '../assets/icons/icon-person.png'
import iconShieldCheck from '../assets/icons/icon-shield-check.png'
import iconChart from '../assets/icons/icon-chart.png'
import iconReceipt from '../assets/icons/icon-receipt.png'
import { useAuthStore } from '../stores/authStore'
import { useBranchStore } from '../stores/branchStore'
import { fetchDashboardSummary } from '../services/adminApi'
import type { DashboardSummary } from '../types'

const router = useRouter()
const authStore = useAuthStore()
const branchStore = useBranchStore()
const dashboard = ref<DashboardSummary | null>(null)
const loading = ref(false)
const showAllAgents = ref(false)

const now = new Date()
const startDate = ref(formatDate(new Date(now.getFullYear(), now.getMonth(), 1)))
const endDate = ref(formatDate(now))

function formatDate(d: Date): string {
  return d.toISOString().slice(0, 10)
}

function setToday() {
  const today = new Date()
  startDate.value = formatDate(new Date(today.getFullYear(), today.getMonth(), 1))
  endDate.value = formatDate(today)
  loadDashboard()
}

const dateLabel = computed(() => {
  const d = new Date()
  const days = ['일', '월', '화', '수', '목', '금', '토']
  const day = d.getDay()
  const h = String(d.getHours()).padStart(2, '0')
  const m = String(d.getMinutes()).padStart(2, '0')
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')} (${days[day]}) ${h}:${m} 기준`
})

async function loadDashboard() {
  loading.value = true
  try {
    const params: Record<string, unknown> = {
      start_date: startDate.value,
      end_date: endDate.value,
      ...branchStore.getBranchParam(),
    }
    const res = await fetchDashboardSummary(params)
    dashboard.value = res.data.data
  } catch {
    dashboard.value = null
  } finally {
    loading.value = false
  }
}

function formatAmount(amount: number): string {
  return amount.toLocaleString()
}

function getBarWidth(count: number, max: number): string {
  if (max <= 0) return '0%'
  return Math.min((count / max) * 100, 100) + '%'
}

const displayedAgents = computed(() => {
  if (!dashboard.value) return []
  const top = dashboard.value.agent_ranking.top
  return showAllAgents.value ? top : top.slice(0, 5)
})

const maxRankingScore = computed(() => {
  if (!dashboard.value) return 1
  const top = dashboard.value.agent_ranking.top
  if (top.length === 0) return 1
  return Math.max(...top.map(a => a.contract_count + a.db_count), 1)
})

const actionItems = computed(() => {
  if (!dashboard.value) return []
  const ai = dashboard.value.action_items
  return [
    { key: 'unassigned_db', count: ai.unassigned_db, label: '미배분 DB', sub: '배분 대기 DB', color: '#FF7B22', to: '/assignments' },
    { key: 'no_contact_db', count: ai.no_contact_db, label: '미연락 DB', sub: '배분 후 24시간 경과', color: '#E8A838', to: '/assignments' },
    { key: 'pending_reservations', count: ai.pending_reservations, label: '병원 예약', sub: '신규 예약 고객', color: '#7C8DB5', to: '/reservations' },
    { key: 'unanswered_qna', count: ai.unanswered_qna, label: 'QnA', sub: '미답변 문의', color: '#999', to: '/consultations' },
    { key: 'pending_inquiries', count: ai.pending_inquiries ?? 0, label: '설계사 문의', sub: '미답변 문의', color: '#6366F1', to: '/inquiries' },
  ]
})

const activityLabelStyle: Record<string, { bg: string; text: string }> = {
  paid: { bg: '#E8F5E9', text: '#388E3C' },
  claim: { bg: '#FFF3ED', text: '#FF7B22' },
  distribution: { bg: '#F3F3F3', text: '#555' },
  contract: { bg: '#F3F3F3', text: '#555' },
}

const activityRouteMap: Record<string, string> = {
  paid: '/claims',
  claim: '/claims',
  distribution: '/assignments',
  contract: '/customers',
}

function padCount(n: number): string {
  return String(n).padStart(2, '0')
}

const taskIconMap: Record<string, string> = {
  unassigned_db: iconDatabase,
  no_contact_db: iconCall,
  pending_reservations: iconApartment,
  unanswered_qna: iconTooltip,
}

function getTaskIcon(key: string): string {
  return taskIconMap[key] ?? iconDatabase
}

watch(() => branchStore.selectedBranchId, () => loadDashboard())

onMounted(async () => {
  await authStore.fetchUser()
  await loadDashboard()
})
</script>

<template>
  <div class="p-4 lg:p-6 max-w-[1200px]">
    <!-- 헤더 -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
      <div>
        <h2 class="text-[20px] lg:text-[22px] font-bold text-[#333]">대시보드</h2>
        <p class="text-[13px] text-[#999] mt-0.5">{{ dateLabel }}</p>
      </div>
      <div class="flex items-center gap-2 flex-wrap">
        <button
          class="px-3 py-1.5 text-[13px] font-medium rounded-[8px] border border-[#333] text-[#333] bg-white hover:bg-[#F5F5F5]"
          @click="setToday"
        >오늘</button>
        <input
          type="date"
          v-model="startDate"
          class="px-2 py-1.5 text-[13px] border border-[#E0E0E0] rounded-[8px] bg-white"
          @change="loadDashboard"
        />
        <span class="text-[13px] text-[#999]">~</span>
        <input
          type="date"
          v-model="endDate"
          class="px-2 py-1.5 text-[13px] border border-[#E0E0E0] rounded-[8px] bg-white"
          @change="loadDashboard"
        />
      </div>
    </div>

    <!-- 로딩 -->
    <div v-if="loading" class="flex items-center justify-center py-20">
      <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-[#FF7B22]"></div>
    </div>

    <template v-else-if="dashboard">
      <!-- 2컬럼 레이아웃: 좌측 메인 + 우측 사이드 -->
      <div class="flex flex-col lg:flex-row gap-5">
        <!-- ===== 좌측 메인 컬럼 ===== -->
        <div class="flex-1 min-w-0">
          <!-- KPI 메인 카드: 신규 계약 · DB 전환률 -->
          <div class="bg-white p-5 mb-4 rounded-[16px] shadow-[0_0_10px_rgba(0,0,0,0.06)] cursor-pointer hover:opacity-90 transition" @click="router.push('/performance')">
            <p class="text-[13px] text-[#999] mb-1">신규 계약 · DB 전환률</p>
            <p class="text-[28px] font-bold leading-tight text-[#333]">
              {{ formatAmount(dashboard.kpi.contract_amount) }}<span class="text-[16px] font-normal">원</span>
            </p>
            <div class="mt-3 h-[6px] bg-[#E8E8E8] rounded-full overflow-hidden">
              <div
                class="h-full rounded-full transition-all"
                style="background: linear-gradient(90deg, #E8A838, #C47A20)"
                :style="{ width: Math.min(dashboard.kpi.conversion_rate, 100) + '%' }"
              ></div>
            </div>
            <div class="flex justify-between mt-2 text-[12px] text-[#999]">
              <span>DB {{ dashboard.kpi.db_count }}건 중 계약 {{ dashboard.kpi.contract_count }}건</span>
              <span class="text-[#E8A838] font-bold">체결률 {{ dashboard.kpi.conversion_rate }}%</span>
            </div>
          </div>

          <!-- KPI 카드 6개: 하나의 카드 안에 2행 x 3열 -->
          <div class="bg-white rounded-[16px] shadow-[0_0_10px_rgba(0,0,0,0.06)] mb-5 overflow-hidden">
            <!-- 상단 행 -->
            <div class="grid grid-cols-2 md:grid-cols-3 divide-x divide-[#F0F0F0]">
              <!-- 신규 DB 유입 -->
              <div class="p-4 cursor-pointer hover:bg-[#FAFAFA] transition" @click="router.push('/assignments')">
                <div class="flex items-center gap-1.5 mb-1">
                  <img :src="iconFile" alt="신규 DB 유입" class="w-[16px] h-[16px]" />
                  <p class="text-[12px] text-[#999]">신규 DB 유입</p>
                </div>
                <p class="text-[22px] font-bold text-[#333]">
                  {{ dashboard.kpi.new_db_count.toLocaleString() }}<span class="text-[13px] font-normal text-[#999]">건</span>
                </p>
                <p class="text-[11px] text-[#999] mt-1">배분완료 {{ dashboard.kpi.assign_complete_rate }}%</p>
              </div>

              <!-- 활동 FC -->
              <div class="p-4 cursor-pointer hover:bg-[#FAFAFA] transition" @click="router.push('/agents')">
                <div class="flex items-center gap-1.5 mb-1">
                  <img :src="iconPeople" alt="활동 FC" class="w-[16px] h-[16px]" />
                  <p class="text-[12px] text-[#999]">활동 FC</p>
                </div>
                <div class="flex items-baseline gap-2">
                  <p class="text-[22px] font-bold text-[#333]">
                    {{ dashboard.kpi.active_agents.toLocaleString() }}<span class="text-[13px] font-normal text-[#999]">명</span>
                  </p>
                  <span v-if="dashboard.kpi.new_agents > 0" class="text-[11px] text-[#FF7B22] font-medium">신규 {{ dashboard.kpi.new_agents }}명 &#9650;</span>
                </div>
              </div>

              <!-- 등록 고객 -->
              <div class="p-4 cursor-pointer hover:bg-[#FAFAFA] transition" @click="router.push('/customers')">
                <div class="flex items-center gap-1.5 mb-1">
                  <img :src="iconPerson" alt="등록 고객" class="w-[16px] h-[16px]" />
                  <p class="text-[12px] text-[#999]">등록 고객</p>
                </div>
                <div class="flex items-baseline gap-2">
                  <p class="text-[22px] font-bold text-[#333]">
                    {{ dashboard.kpi.total_customers.toLocaleString() }}<span class="text-[13px] font-normal text-[#999]">명</span>
                  </p>
                  <span v-if="dashboard.kpi.new_customers > 0" class="text-[11px] text-[#FF7B22] font-medium">신규 {{ dashboard.kpi.new_customers }}명 &#9650;</span>
                </div>
              </div>
            </div>

            <!-- 구분선 -->
            <div class="border-t border-[#F0F0F0]"></div>

            <!-- 하단 행 -->
            <div class="grid grid-cols-2 md:grid-cols-3 divide-x divide-[#F0F0F0]">
              <!-- 제휴 병원 -->
              <div class="p-4 cursor-pointer hover:bg-[#FAFAFA] transition" @click="router.push('/hospitals')">
                <div class="flex items-center gap-1.5 mb-1">
                  <img :src="iconShieldCheck" alt="제휴 병원" class="w-[16px] h-[16px]" />
                  <p class="text-[12px] text-[#999]">제휴 병원</p>
                </div>
                <div class="flex items-baseline gap-2">
                  <p class="text-[22px] font-bold text-[#333]">
                    {{ dashboard.kpi.hospitals.toLocaleString() }}<span class="text-[13px] font-normal text-[#999]">개</span>
                  </p>
                  <span v-if="dashboard.kpi.new_hospitals > 0" class="text-[11px] text-[#FF7B22] font-medium">신규 {{ dashboard.kpi.new_hospitals }}개 &#9650;</span>
                </div>
              </div>

              <!-- API 사용 -->
              <div class="p-4 cursor-pointer hover:bg-[#FAFAFA] transition" @click="router.push('/codef-logs')">
                <div class="flex items-center gap-1.5 mb-1">
                  <img :src="iconChart" alt="API 사용" class="w-[16px] h-[16px]" />
                  <p class="text-[12px] text-[#999]">API 사용</p>
                </div>
                <p class="text-[22px] font-bold text-[#333]">
                  {{ dashboard.kpi.api_usage.toLocaleString() }}<span class="text-[13px] font-normal text-[#999]">건</span>
                </p>
              </div>

              <!-- 청구 접수 -->
              <div class="p-4 cursor-pointer hover:bg-[#FAFAFA] transition" @click="router.push('/claims')">
                <div class="flex items-center gap-1.5 mb-1">
                  <img :src="iconReceipt" alt="청구 접수" class="w-[16px] h-[16px]" />
                  <p class="text-[12px] text-[#999]">청구 접수</p>
                </div>
                <p class="text-[22px] font-bold text-[#333]">
                  {{ dashboard.kpi.claim_count.toLocaleString() }}<span class="text-[13px] font-normal text-[#999]">건</span>
                </p>
              </div>
            </div>
          </div>

          <!-- 설계사 성과 -->
          <div class="bg-white p-5 rounded-[16px] shadow-[0_0_10px_rgba(0,0,0,0.06)]">
            <div class="flex items-center justify-between mb-4">
              <div class="flex items-center gap-2">
                <h3 class="text-[16px] font-bold text-[#333]">{{ endDate.slice(5, 7).replace(/^0/, '') }}월 설계사 성과</h3>
                <span class="text-[12px] text-[#FF7B22] font-medium">전체 {{ dashboard.agent_ranking.total_agents }}명</span>
              </div>
              <span
                class="text-[13px] text-[#FF7B22] font-medium cursor-pointer hover:underline"
                @click="showAllAgents = !showAllAgents"
              >
                {{ showAllAgents ? '접기' : '더보기' }}
              </span>
            </div>

            <!-- 범례 -->
            <div class="flex items-center gap-1 mb-3 text-[12px] text-[#999]">
              <span class="ml-[80px]">설계사</span>
              <span class="ml-1 inline-block w-[10px] h-[10px] rounded-sm bg-[#B9531A]"></span>
              <span>계약</span>
              <span class="ml-1 inline-block w-[10px] h-[10px] rounded-sm bg-[#E8A838]"></span>
              <span>DB</span>
              <span class="flex-1"></span>
              <span class="w-[70px] text-right">계약/DB</span>
              <span class="w-[55px] text-right">체결률</span>
              <span class="w-[55px] text-right">API 사용</span>
              <span class="w-[55px] text-right">청구 처리</span>
            </div>

            <!-- 설계사 랭킹 -->
            <div v-if="dashboard.agent_ranking.top.length > 0" class="space-y-2 max-h-[400px] overflow-y-auto">
              <div
                v-for="(agent, idx) in displayedAgents"
                :key="agent.agent_id"
                class="flex items-center gap-1 text-[13px] cursor-pointer hover:bg-[#FAFAFA] rounded-[8px] px-1 -mx-1 transition"
                @click="router.push(`/agents/${agent.agent_id}`)"
              >
                <span class="w-[80px] flex-shrink-0 font-medium text-[#333] truncate">
                  <span class="text-[#999] mr-1">{{ idx + 1 }}</span>
                  {{ agent.name }}
                </span>
                <div class="flex-1 h-[9px] flex items-center gap-0 min-w-0 bg-[#EFEFEF] rounded-full overflow-hidden">
                  <div
                    class="h-full bg-[#B9531A] rounded-l-full"
                    :style="{ width: getBarWidth(agent.contract_count, maxRankingScore) }"
                  ></div>
                  <div
                    class="h-full bg-[#E8A838] rounded-r-full"
                    :style="{ width: getBarWidth(agent.db_count, maxRankingScore) }"
                  ></div>
                </div>
                <span class="w-[70px] text-right text-[#333] flex-shrink-0">
                  <b>{{ agent.contract_count }}</b> / {{ agent.db_count }}건
                </span>
                <span class="w-[55px] text-right font-bold flex-shrink-0"
                  :class="agent.conversion_rate >= 50 ? 'text-[#333]' : 'text-[#B9531A]'"
                >
                  {{ agent.conversion_rate }}%
                </span>
                <span class="w-[55px] text-right text-[#333] flex-shrink-0">{{ agent.api_count }}건</span>
                <span class="w-[55px] text-right text-[#333] flex-shrink-0">{{ agent.claim_count }}건</span>
              </div>
            </div>
            <p v-else class="text-[13px] text-[#999] py-3">이번 달 활동 데이터가 없습니다.</p>

            <!-- 관리 필요 -->
            <template v-if="dashboard.agent_ranking.needs_care.length > 0">
              <div class="mt-4 pt-3 border-t border-[#F0F0F0]">
                <p class="text-[13px] text-[#B9531A] font-bold mb-2">관리 필요</p>
                <div class="space-y-1">
                  <div
                    v-for="agent in dashboard.agent_ranking.needs_care"
                    :key="agent.agent_id"
                    class="flex items-center gap-1 text-[13px] cursor-pointer bg-[#FFF5F5] hover:bg-[#FFECEC] rounded-[8px] px-2 py-1.5 transition"
                    @click="router.push(`/agents/${agent.agent_id}`)"
                  >
                    <span class="w-[80px] flex-shrink-0 text-[#333] truncate font-medium">{{ agent.name }}</span>
                    <div class="flex-1 h-[9px] flex items-center gap-0 min-w-0 bg-[#EFEFEF] rounded-full overflow-hidden">
                      <div
                        class="h-full bg-[#B9531A] rounded-l-full"
                        :style="{ width: getBarWidth(agent.contract_count, maxRankingScore) }"
                      ></div>
                      <div
                        class="h-full bg-[#E8A838] rounded-r-full"
                        :style="{ width: getBarWidth(agent.db_count, maxRankingScore) }"
                      ></div>
                    </div>
                    <span class="w-[70px] text-right text-[#333] flex-shrink-0">
                      <b>{{ agent.contract_count }}</b> / {{ agent.db_count }}건
                    </span>
                    <span class="w-[55px] text-right text-[#B9531A] font-bold flex-shrink-0">
                      {{ agent.conversion_rate }}%
                    </span>
                    <span class="w-[55px] text-right text-[#333] flex-shrink-0">{{ agent.api_count }}건</span>
                    <span class="w-[55px] text-right text-[#333] flex-shrink-0">{{ agent.claim_count }}건</span>
                  </div>
                </div>
              </div>
            </template>
          </div>
        </div>

        <!-- ===== 우측 사이드 컬럼 ===== -->
        <div class="w-full lg:w-[320px] lg:flex-shrink-0 flex flex-col gap-5">
          <!-- 지금 처리할 일 -->
          <div class="bg-white p-5 rounded-[16px] shadow-[0_0_10px_rgba(0,0,0,0.06)]">
            <h3 class="text-[16px] font-bold text-[#333] mb-4">지금 처리할 일</h3>
            <div class="divide-y divide-[#F0F0F0]">
              <div
                v-for="item in actionItems"
                :key="item.key"
                class="flex items-center justify-between py-3 cursor-pointer hover:bg-[#FAFAFA] rounded-[8px] px-2 -mx-2 transition"
                @click="router.push(item.to)"
              >
                <div class="flex items-center gap-3 min-w-0">
                  <span
                    v-if="item.key === 'pending_inquiries'"
                    class="material-symbols-outlined text-[20px] flex-shrink-0"
                    :style="{ color: item.color }"
                  >contact_support</span>
                  <img
                    v-else
                    :src="getTaskIcon(item.key)"
                    :alt="item.label"
                    class="w-[20px] h-[20px] flex-shrink-0"
                  />
                  <div class="min-w-0">
                    <p class="text-[14px] font-semibold text-[#333] truncate">{{ item.label }}</p>
                    <p class="text-[12px] text-[#999] truncate">{{ item.sub }}</p>
                  </div>
                </div>
                <span class="text-[24px] font-bold text-[#FF7B22] flex-shrink-0 ml-3 tabular-nums">{{ padCount(item.count) }}</span>
              </div>
            </div>
          </div>

          <!-- 최근 활동 -->
          <div class="bg-white p-5 rounded-[16px] shadow-[0_0_10px_rgba(0,0,0,0.06)]">
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-[16px] font-bold text-[#333]">최근 활동</h3>
              <span class="text-[12px] text-[#999] cursor-pointer hover:text-[#555]" @click="router.push('/codef-logs')">전체 로그</span>
            </div>
            <div v-if="dashboard.recent_activities.length > 0" class="space-y-0">
              <div
                v-for="(activity, idx) in dashboard.recent_activities"
                :key="idx"
                class="flex items-start gap-2 py-2.5 border-b border-[#F5F5F5] last:border-0 cursor-pointer hover:bg-[#FAFAFA] rounded-[8px] px-2 -mx-2 transition"
                @click="router.push(activityRouteMap[activity.type] ?? '/')"
              >
                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-2 mb-0.5">
                    <span
                      class="px-2 py-0.5 rounded-[6px] text-[11px] font-medium flex-shrink-0"
                      :style="{
                        backgroundColor: activityLabelStyle[activity.type]?.bg ?? '#F3F3F3',
                        color: activityLabelStyle[activity.type]?.text ?? '#555',
                      }"
                    >{{ activity.label }}</span>
                    <span class="text-[11px] text-[#999] flex-shrink-0">{{ activity.time }}</span>
                  </div>
                  <p class="text-[13px] text-[#333] truncate">{{ activity.description }}</p>
                </div>
              </div>
            </div>
            <p v-else class="text-[13px] text-[#999] py-3">최근 활동이 없습니다.</p>
          </div>
        </div>
      </div>
    </template>

    <!-- 데이터 없음 -->
    <div v-else class="text-center py-20">
      <p class="text-[14px] text-[#999]">대시보드 데이터를 불러올 수 없습니다.</p>
      <button class="mt-3 px-4 py-2 text-[13px] bg-[#FF7B22] text-white rounded-[8px]" @click="loadDashboard">
        다시 시도
      </button>
    </div>
  </div>
</template>
