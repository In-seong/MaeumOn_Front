<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { fetchPartners, fetchBannerSubmissions, deleteBannerSubmission } from '../../services/adminApi'
import type { AdminPartner, AdminBannerSubmission } from '../../types'
import { useAuthStore } from '../../stores/authStore'

const authStore = useAuthStore()
const isPartner = computed(() => authStore.user?.admin?.admin_role === 'PARTNER')

const partners = ref<AdminPartner[]>([])
const submissions = ref<AdminBannerSubmission[]>([])
const loading = ref(false)
const totalCount = ref(0)
const currentPage = ref(1)
const lastPage = ref(1)

const filters = ref({
  partner_id: '' as number | '',
  category: '' as string,
  start_date: '',
  end_date: '',
  search: '',
})

const selectedSubmission = ref<AdminBannerSubmission | null>(null)

const categories = ['교통사고', '산재사고', '상해', '질병'] as const

onMounted(async () => {
  await loadPartners()
  await loadSubmissions()
})

async function loadPartners() {
  try {
    const res = await fetchPartners()
    partners.value = res.data.data
  } catch { /* silent */ }
}

async function loadSubmissions(page = 1) {
  loading.value = true
  currentPage.value = page
  try {
    const params: Record<string, unknown> = { page, per_page: 20 }
    if (filters.value.partner_id) params.partner_id = filters.value.partner_id
    if (filters.value.category) params.category = filters.value.category
    if (filters.value.start_date) params.start_date = filters.value.start_date
    if (filters.value.end_date) params.end_date = filters.value.end_date
    if (filters.value.search) params.search = filters.value.search
    const res = await fetchBannerSubmissions(params)
    const pg = res.data.data
    submissions.value = pg.data
    totalCount.value = pg.total
    lastPage.value = pg.last_page
  } catch {
    submissions.value = []
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  loadSubmissions(1)
}

function resetFilters() {
  filters.value = { partner_id: '', category: '', start_date: '', end_date: '', search: '' }
  loadSubmissions(1)
}

function openDetail(s: AdminBannerSubmission) {
  selectedSubmission.value = s
}

function closeDetail() {
  selectedSubmission.value = null
}

function formatDateTime(d: string): string {
  if (!d) return '-'
  return d.replace('T', ' ').slice(0, 16)
}

const formDataLabels: Record<string, string> = {
  accident_date: '사고일',
  our_insurance: '우리측 보험사',
  other_insurance: '상대측 보험사',
  accident_detail: '사고 상황',
  has_blackbox: '블랙박스',
  injury_name: '부상명',
  is_hospitalized: '입원',
  has_surgery: '수술',
  diagnosis_weeks: '진단주수',
  has_police_report: '경찰 사고접수',
  has_industrial_approval: '산재 요양승인',
  disease_name: '질병명',
  has_preexisting: '기왕증',
}

function formatFormValue(key: string, val: unknown): string {
  if (typeof val === 'boolean') return val ? '유' : '무'
  if (val === null || val === undefined || val === '') return '-'
  if (key === 'diagnosis_weeks') return `${val}주`
  return String(val)
}

const deleting = ref(false)

async function handleDelete(id: number) {
  if (deleting.value) return
  deleting.value = true
  try {
    await deleteBannerSubmission(id)
    submissions.value = submissions.value.filter(s => s.submission_id !== id)
    totalCount.value--
    if (selectedSubmission.value?.submission_id === id) selectedSubmission.value = null
  } catch { /* silent */ } finally {
    deleting.value = false
  }
}

const pages = computed(() => {
  const arr: number[] = []
  const start = Math.max(1, currentPage.value - 2)
  const end = Math.min(lastPage.value, currentPage.value + 2)
  for (let i = start; i <= end; i++) arr.push(i)
  return arr
})
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-[20px] font-bold text-[#333]">상담 신청 수집 DB</h1>
      <span class="text-[14px] text-[#999]">총 {{ totalCount }}건</span>
    </div>

    <!-- 필터 -->
    <div class="bg-white rounded-xl border border-[#E8E8E8] p-4 mb-4">
      <div class="flex flex-wrap items-end gap-3">
        <div v-if="!isPartner">
          <label class="text-[12px] text-[#777] mb-0.5 block">협력업체</label>
          <select v-model="filters.partner_id" class="border border-[#DDD] rounded-lg px-3 py-2 text-[14px] outline-none focus:border-[#FF6B2D]">
            <option value="">전체</option>
            <option v-for="p in partners" :key="p.partner_id" :value="p.partner_id">{{ p.name }}</option>
          </select>
        </div>
        <div>
          <label class="text-[12px] text-[#777] mb-0.5 block">유형</label>
          <select v-model="filters.category" class="border border-[#DDD] rounded-lg px-3 py-2 text-[14px] outline-none focus:border-[#FF6B2D]">
            <option value="">전체</option>
            <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
          </select>
        </div>
        <div>
          <label class="text-[12px] text-[#777] mb-0.5 block">시작일</label>
          <input v-model="filters.start_date" type="date" class="border border-[#DDD] rounded-lg px-3 py-2 text-[14px] outline-none focus:border-[#FF6B2D]" />
        </div>
        <div>
          <label class="text-[12px] text-[#777] mb-0.5 block">종료일</label>
          <input v-model="filters.end_date" type="date" class="border border-[#DDD] rounded-lg px-3 py-2 text-[14px] outline-none focus:border-[#FF6B2D]" />
        </div>
        <div>
          <label class="text-[12px] text-[#777] mb-0.5 block">검색</label>
          <input v-model="filters.search" type="text" placeholder="설계사명/연락처" class="border border-[#DDD] rounded-lg px-3 py-2 text-[14px] outline-none focus:border-[#FF6B2D]" @keyup.enter="handleSearch" />
        </div>
        <button class="px-4 py-2 bg-[#FF6B2D] text-white text-[14px] font-medium rounded-lg hover:bg-[#E5601F]" @click="handleSearch">조회</button>
        <button class="px-4 py-2 bg-[#F0F0F0] text-[#555] text-[14px] font-medium rounded-lg hover:bg-[#E0E0E0]" @click="resetFilters">초기화</button>
      </div>
    </div>

    <!-- 목록 -->
    <div class="bg-white rounded-xl border border-[#E8E8E8] overflow-hidden">
      <div v-if="loading" class="p-10 text-center text-[#999]">로딩 중...</div>
      <div v-else-if="submissions.length === 0" class="p-10 text-center text-[#999]">수집된 상담 신청이 없습니다</div>
      <table v-else class="w-full text-[14px]">
        <thead>
          <tr class="bg-[#FAFAFA] border-b border-[#E8E8E8]">
            <th class="text-left px-4 py-3 font-medium text-[#777]">ID</th>
            <th class="text-left px-4 py-3 font-medium text-[#777]">신청일시</th>
            <th class="text-left px-4 py-3 font-medium text-[#777]">협력업체</th>
            <th class="text-left px-4 py-3 font-medium text-[#777]">유형</th>
            <th class="text-left px-4 py-3 font-medium text-[#777]">설계사명</th>
            <th class="text-left px-4 py-3 font-medium text-[#777]">연락처</th>
            <th class="text-center px-4 py-3 font-medium text-[#777]">상세</th>
            <th class="text-center px-4 py-3 font-medium text-[#777] w-20">삭제</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="s in submissions" :key="s.submission_id" class="border-b border-[#F0F0F0] hover:bg-[#FAFAFA]">
            <td class="px-4 py-3 text-[#999]">{{ s.submission_id }}</td>
            <td class="px-4 py-3 text-[#555]">{{ formatDateTime(s.created_at) }}</td>
            <td class="px-4 py-3 text-[#555]">{{ s.partner?.name ?? '-' }}</td>
            <td class="px-4 py-3">
              <span
                :class="{
                  'text-red-600 bg-red-50': s.category === '교통사고',
                  'text-orange-600 bg-orange-50': s.category === '산재사고',
                  'text-amber-600 bg-amber-50': s.category === '상해',
                  'text-blue-600 bg-blue-50': s.category === '질병',
                }"
                class="px-2 py-0.5 rounded-full text-[12px] font-medium"
              >{{ s.category }}</span>
            </td>
            <td class="px-4 py-3 font-medium text-[#333]">{{ s.agent_name }}</td>
            <td class="px-4 py-3 text-[#555]">{{ s.agent_phone }}</td>
            <td class="px-4 py-3 text-center">
              <button class="p-1.5 hover:bg-[#F0F0F0] rounded-lg text-[#777] hover:text-[#333]" @click="openDetail(s)">
                <span class="material-symbols-outlined text-[18px]">visibility</span>
              </button>
            </td>
            <td class="px-4 py-3 text-center">
              <button
                class="p-1.5 hover:bg-red-50 rounded-lg text-[#CCC] hover:text-red-500 transition-colors disabled:opacity-30"
                :disabled="deleting"
                @click="handleDelete(s.submission_id)"
              >
                <span class="material-symbols-outlined text-[18px]">delete</span>
              </button>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- 페이지네이션 -->
      <div v-if="lastPage > 1" class="flex items-center justify-center gap-1 py-4 border-t border-[#E8E8E8]">
        <button
          class="px-3 py-1.5 text-[13px] rounded-lg disabled:opacity-30"
          :disabled="currentPage <= 1"
          @click="loadSubmissions(currentPage - 1)"
        >이전</button>
        <button
          v-for="p in pages"
          :key="p"
          class="px-3 py-1.5 text-[13px] rounded-lg"
          :class="p === currentPage ? 'bg-[#FF6B2D] text-white' : 'hover:bg-[#F0F0F0]'"
          @click="loadSubmissions(p)"
        >{{ p }}</button>
        <button
          class="px-3 py-1.5 text-[13px] rounded-lg disabled:opacity-30"
          :disabled="currentPage >= lastPage"
          @click="loadSubmissions(currentPage + 1)"
        >다음</button>
      </div>
    </div>

    <!-- 상세 모달 -->
    <div v-if="selectedSubmission" class="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" @click.self="closeDetail">
      <div class="bg-white rounded-xl p-6 max-w-[500px] w-full max-h-[80vh] overflow-y-auto">
        <div class="flex items-center justify-between mb-5">
          <h3 class="text-[18px] font-bold text-[#333]">상담 신청 상세</h3>
          <button class="p-1 hover:bg-[#F0F0F0] rounded-lg" @click="closeDetail">
            <span class="material-symbols-outlined text-[20px] text-[#999]">close</span>
          </button>
        </div>

        <div class="space-y-3">
          <div class="flex border-b border-[#F0F0F0] pb-2">
            <span class="text-[13px] text-[#777] w-24 flex-shrink-0">신청일시</span>
            <span class="text-[14px] text-[#333]">{{ formatDateTime(selectedSubmission.created_at) }}</span>
          </div>
          <div class="flex border-b border-[#F0F0F0] pb-2">
            <span class="text-[13px] text-[#777] w-24 flex-shrink-0">협력업체</span>
            <span class="text-[14px] text-[#333]">{{ selectedSubmission.partner?.name ?? '-' }}</span>
          </div>
          <div class="flex border-b border-[#F0F0F0] pb-2">
            <span class="text-[13px] text-[#777] w-24 flex-shrink-0">유형</span>
            <span class="text-[14px] text-[#333]">{{ selectedSubmission.category }}</span>
          </div>
          <div class="flex border-b border-[#F0F0F0] pb-2">
            <span class="text-[13px] text-[#777] w-24 flex-shrink-0">설계사명</span>
            <span class="text-[14px] text-[#333]">{{ selectedSubmission.agent_name }}</span>
          </div>
          <div class="flex border-b border-[#F0F0F0] pb-2">
            <span class="text-[13px] text-[#777] w-24 flex-shrink-0">연락처</span>
            <span class="text-[14px] text-[#333]">{{ selectedSubmission.agent_phone }}</span>
          </div>

          <div class="pt-2">
            <p class="text-[13px] text-[#777] mb-2 font-medium">상세 정보</p>
            <div class="bg-[#FAFAFA] rounded-lg p-4 space-y-2">
              <div v-for="(val, key) in selectedSubmission.form_data" :key="key" class="flex">
                <span class="text-[13px] text-[#777] w-28 flex-shrink-0">{{ formDataLabels[String(key)] ?? key }}</span>
                <span class="text-[14px] text-[#333]">{{ formatFormValue(String(key), val) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
