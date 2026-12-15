<template>
  <div class="p-4 lg:p-6">
    <div class="flex justify-between items-center mb-6">
      <div class="flex items-center gap-3">
        <h1 class="text-[20px] lg:text-[22px] font-bold text-[#333]">고객 관리</h1>
        <button
          @click="downloadExcel"
          :disabled="excelLoading"
          class="w-9 h-9 flex items-center justify-center rounded-[10px] border border-[#E0E0E0] hover:bg-[#F8F8F8] hover:border-[#CCC] transition-colors disabled:opacity-50"
          title="엑셀 다운로드"
        >
          <svg v-if="!excelLoading" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#666" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
            <polyline points="7 10 12 15 17 10"/>
            <line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
          <div v-else class="animate-spin rounded-full h-4 w-4 border-b-2 border-[#FF7B22]"></div>
        </button>
      </div>
      <router-link
        to="/customers/create"
        class="px-3 lg:px-4 py-2 lg:py-2.5 bg-[#FF7B22] text-white rounded-[12px] hover:bg-[#E56D1E] transition-colors text-[13px] lg:text-[14px] font-medium"
      >
        고객 등록
      </router-link>
    </div>

    <!-- 검색 및 필터 -->
    <div class="mb-4 flex flex-col sm:flex-row gap-3">
      <input
        v-model="searchQuery"
        type="text"
        placeholder="이름, 전화번호, 주민번호로 검색"
        class="flex-1 px-4 py-2.5 bg-[#F8F8F8] border border-[#E8E8E8] rounded-[12px] focus:outline-none focus:border-[#FF7B22] text-[14px] text-[#333] placeholder-[#999]"
        @input="debouncedSearch"
      />
      <div class="relative" ref="agentDropdownRef">
        <button
          type="button"
          class="px-4 py-2.5 bg-[#F8F8F8] border border-[#E8E8E8] rounded-[12px] text-[14px] text-[#333] min-w-[160px] text-left flex items-center justify-between gap-2 hover:border-[#CCC] transition-colors"
          :class="{ 'border-[#FF7B22]': agentDropdownOpen }"
          @click="agentDropdownOpen = !agentDropdownOpen"
        >
          <span :class="{ 'text-[#999]': !agentFilter }">{{ agentFilterLabel }}</span>
          <svg class="w-4 h-4 text-[#999] shrink-0 transition-transform" :class="{ 'rotate-180': agentDropdownOpen }" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clip-rule="evenodd"/></svg>
        </button>
        <div
          v-if="agentDropdownOpen"
          class="absolute top-full left-0 mt-1 w-[240px] bg-white border border-[#E8E8E8] rounded-[12px] shadow-lg z-50 overflow-hidden"
        >
          <div class="p-2 border-b border-[#F0F0F0]">
            <input
              ref="agentSearchInputRef"
              v-model="agentSearchQuery"
              type="text"
              placeholder="설계사 이름 검색"
              class="w-full px-3 py-2 bg-[#F8F8F8] border border-[#E8E8E8] rounded-[8px] text-[13px] text-[#333] placeholder-[#999] focus:outline-none focus:border-[#FF7B22]"
            />
          </div>
          <ul class="max-h-[240px] overflow-y-auto py-1">
            <li
              class="px-4 py-2.5 text-[13px] cursor-pointer hover:bg-[#FFF3ED] transition-colors"
              :class="{ 'text-[#FF7B22] font-medium bg-[#FFF8F3]': agentFilter === '' }"
              @click="selectAgent('')"
            >전체 설계사</li>
            <li
              class="px-4 py-2.5 text-[13px] cursor-pointer hover:bg-[#FFF3ED] transition-colors"
              :class="{ 'text-[#FF7B22] font-medium bg-[#FFF8F3]': agentFilter === 'null' }"
              @click="selectAgent('null')"
            >미배정 고객</li>
            <li
              v-for="agent in filteredAgentList"
              :key="agent.agent_id"
              class="px-4 py-2.5 text-[13px] cursor-pointer hover:bg-[#FFF3ED] transition-colors"
              :class="{ 'text-[#FF7B22] font-medium bg-[#FFF8F3]': agentFilter === agent.agent_id }"
              @click="selectAgent(agent.agent_id)"
            >{{ agent.name }}</li>
            <li v-if="filteredAgentList.length === 0 && agentSearchQuery" class="px-4 py-3 text-[13px] text-[#999] text-center">
              검색 결과 없음
            </li>
          </ul>
        </div>
      </div>
      <select
        v-model="activeFilter"
        class="px-4 py-2.5 bg-[#F8F8F8] border border-[#E8E8E8] rounded-[12px] focus:outline-none focus:border-[#FF7B22] text-[14px] text-[#333]"
        @change="fetchData()"
      >
        <option value="">전체 상태</option>
        <option value="true">활성화</option>
        <option value="false">비활성화</option>
      </select>
    </div>

    <!-- 로딩 상태 -->
    <div v-if="store.loading" class="text-center py-10">
      <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-[#FF7B22] mx-auto"></div>
      <p class="mt-2 text-[14px] text-[#999]">로딩 중...</p>
    </div>

    <!-- 에러 상태 -->
    <div v-else-if="store.error" class="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-[12px] text-[14px]">
      {{ store.error }}
    </div>

    <!-- 테이블 -->
    <div v-else class="bg-white rounded-[16px] shadow-[0_0_10px_rgba(0,0,0,0.06)] overflow-x-auto">
      <table class="min-w-full divide-y divide-[#E8E8E8]">
        <thead class="bg-[#FAFAFA]">
          <tr>
            <th class="px-4 lg:px-6 py-3 text-left text-[12px] font-medium text-[#999] uppercase tracking-wider">No.</th>
            <th class="px-4 lg:px-6 py-3 text-left text-[12px] font-medium text-[#999] uppercase tracking-wider cursor-pointer select-none hover:text-[#333]" @click="handleSort('name')">이름 {{ sortIcon('name') }}</th>
            <th class="px-4 lg:px-6 py-3 text-left text-[12px] font-medium text-[#999] uppercase tracking-wider">전화번호</th>
            <th class="px-4 lg:px-6 py-3 text-left text-[12px] font-medium text-[#999] uppercase tracking-wider hidden md:table-cell">만나이</th>
            <th class="px-4 lg:px-6 py-3 text-left text-[12px] font-medium text-[#999] uppercase tracking-wider hidden lg:table-cell">담당 설계사</th>
            <th class="px-4 lg:px-6 py-3 text-left text-[12px] font-medium text-[#999] uppercase tracking-wider">상태</th>
            <th class="px-4 lg:px-6 py-3 text-right text-[12px] font-medium text-[#999] uppercase tracking-wider">관리</th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-[#F0F0F0]">
          <tr
            v-for="(customer, index) in store.customers"
            :key="customer.customer_id"
            class="hover:bg-[#FAFAFA] transition-colors cursor-pointer"
            @click="goToDetail(customer.customer_id)"
          >
            <td class="px-4 lg:px-6 py-4 whitespace-nowrap text-[14px] text-[#999]">{{ rowNum(index) }}</td>
            <td class="px-4 lg:px-6 py-4 whitespace-nowrap text-[14px] font-medium text-[#333]">{{ customer.name }}</td>
            <td class="px-4 lg:px-6 py-4 whitespace-nowrap text-[14px] text-[#999]">{{ formatPhone(customer.phone) }}</td>
            <td class="px-4 lg:px-6 py-4 whitespace-nowrap text-[14px] text-[#999] hidden md:table-cell">{{ calcAge(customer.birth_date) }}</td>
            <td class="px-4 lg:px-6 py-4 whitespace-nowrap text-[14px] text-[#999] hidden lg:table-cell">{{ customer.agent?.name || '-' }}</td>
            <td class="px-4 lg:px-6 py-4 whitespace-nowrap" @click.stop>
              <button
                @click="handleToggleActive(customer)"
                class="relative inline-flex items-center h-6 w-11 rounded-full transition-colors duration-200 focus:outline-none"
                :class="customer.is_active ? 'bg-[#FF7B22]' : 'bg-gray-300'"
              >
                <span
                  class="inline-block h-4 w-4 rounded-full bg-white shadow transform transition-transform duration-200"
                  :class="customer.is_active ? 'translate-x-6' : 'translate-x-1'"
                />
              </button>
            </td>
            <td class="px-4 lg:px-6 py-4 whitespace-nowrap text-right text-[14px] font-medium" @click.stop>
              <router-link
                :to="`/customers/${customer.customer_id}/edit`"
                class="text-[#FF7B22] hover:text-[#E56D1E] mr-3"
              >
                수정
              </router-link>
              <button
                v-if="!customer.is_active"
                @click="handleDelete(customer)"
                class="text-red-500 hover:text-red-600"
              >
                삭제
              </button>
            </td>
          </tr>
          <tr v-if="store.customers.length === 0">
            <td colspan="7" class="px-6 py-10 text-center text-[#999]">
              등록된 고객이 없습니다.
            </td>
          </tr>
        </tbody>
      </table>

      <Pagination
        v-if="store.pagination"
        :current-page="store.pagination.current_page"
        :last-page="store.pagination.last_page"
        @change="goToPage"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue'
import { useRouter } from 'vue-router'
import api from '@shared/api'
import { useCustomerStore } from '../../stores/customerStore'
import { useBranchStore } from '../../stores/branchStore'
import { fetchAgents, fetchCustomers } from '../../services/adminApi'
import Pagination from '../../components/Pagination.vue'
import { useSortable } from '../../composables/useSortable'
import { exportToExcel } from '@shared/utils/exportExcel'
import type { AdminCustomer, AdminAgent } from '../../types'

const router = useRouter()
const store = useCustomerStore()
const branchStore = useBranchStore()

const searchQuery = ref('')
const activeFilter = ref('')
const agentFilter = ref('')
const agentList = ref<AdminAgent[]>([])
const agentDropdownOpen = ref(false)
const agentSearchQuery = ref('')
const agentDropdownRef = ref<HTMLElement | null>(null)
const agentSearchInputRef = ref<HTMLInputElement | null>(null)

const sortedAgentList = computed(() =>
  [...agentList.value].sort((a, b) => a.name.localeCompare(b.name, 'ko'))
)

const filteredAgentList = computed(() => {
  if (!agentSearchQuery.value) return sortedAgentList.value
  const q = agentSearchQuery.value.toLowerCase()
  return sortedAgentList.value.filter(a => a.name.toLowerCase().includes(q))
})

const agentFilterLabel = computed(() => {
  if (agentFilter.value === '') return '전체 설계사'
  if (agentFilter.value === 'null') return '미배정 고객'
  const found = agentList.value.find(a => a.agent_id === agentFilter.value)
  return found?.name ?? '전체 설계사'
})

function selectAgent(value: string) {
  agentFilter.value = value
  agentDropdownOpen.value = false
  agentSearchQuery.value = ''
  fetchData()
}

function handleClickOutside(e: MouseEvent) {
  if (agentDropdownRef.value && !agentDropdownRef.value.contains(e.target as Node)) {
    agentDropdownOpen.value = false
    agentSearchQuery.value = ''
  }
}

watch(agentDropdownOpen, (open) => {
  if (open) {
    nextTick(() => agentSearchInputRef.value?.focus())
  }
})
const { toggleSort, sortParams, sortIcon } = useSortable()

let searchTimeout: ReturnType<typeof setTimeout>

function debouncedSearch() {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    fetchData()
  }, 300)
}

async function fetchData(page = 1) {
  await store.loadCustomers({
    search: searchQuery.value || undefined,
    is_active: activeFilter.value ? activeFilter.value === 'true' : undefined,
    agent_id: agentFilter.value || undefined,
    page,
    ...sortParams(),
    ...branchStore.getBranchParam(),
  })
}

watch(() => branchStore.selectedBranchId, () => fetchData())

function handleSort(field: string) {
  toggleSort(field)
  fetchData()
}

function goToPage(page: number) {
  fetchData(page)
}

function goToDetail(customerId: string) {
  router.push(`/customers/${customerId}`)
}

function rowNum(index: number): number {
  const p = store.pagination
  return ((p?.current_page ?? 1) - 1) * (p?.per_page ?? 15) + index + 1
}

function calcAge(bd?: string): string {
  if (!bd) return '-'
  const birth = new Date(bd)
  if (isNaN(birth.getTime())) return '-'
  const today = new Date()
  let age = today.getFullYear() - birth.getFullYear()
  const m = today.getMonth() - birth.getMonth()
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--
  return `${age}세`
}

function formatPhone(phone?: string): string {
  if (!phone) return '-'
  const cleaned = phone.replace(/\D/g, '')
  if (cleaned.length === 11) {
    return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 7)}-${cleaned.slice(7)}`
  }
  if (cleaned.length === 10) {
    return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 6)}-${cleaned.slice(6)}`
  }
  return phone
}

async function handleToggleActive(customer: AdminCustomer) {
  const action = customer.is_active ? '비활성화' : '활성화'
  if (!confirm(`"${customer.name}" 고객을 ${action}하시겠습니까?`)) return
  try {
    await api.patch(`/admin/customers/${customer.customer_id}/toggle-active`)
    await fetchData()
  } catch (e: any) {
    alert(e.response?.data?.message || `${action}에 실패했습니다.`)
  }
}

async function handleDelete(customer: AdminCustomer) {
  if (!confirm(`"${customer.name}" 고객을 완전 삭제하시겠습니까?\n이 작업은 되돌릴 수 없습니다.`)) return
  if (!confirm('정말로 삭제하시겠습니까? 리스트에서 완전히 사라집니다.')) return
  try {
    await api.delete(`/admin/customers/${customer.customer_id}`)
    await fetchData()
  } catch (e: any) {
    alert(e.response?.data?.message || '삭제에 실패했습니다.')
  }
}

const excelLoading = ref(false)

async function downloadExcel() {
  excelLoading.value = true
  try {
    const res = await fetchCustomers({
      search: searchQuery.value || undefined,
      is_active: activeFilter.value ? activeFilter.value === 'true' : undefined,
      agent_id: agentFilter.value || undefined,
      per_page: 9999,
      export: true,
      ...sortParams(),
      ...branchStore.getBranchParam(),
    })
    const customers = res.data.data.data as AdminCustomer[]
    const rows = customers.map(c => {
      const memos = (c as any).memos as Array<{ title?: string; content?: string; category?: string; progress?: string }> | undefined
      const memoText = memos?.length
        ? memos.map((m: { title?: string; content?: string }) => [m.title, m.content].filter(Boolean).join(' - ')).join('\n')
        : ''
      const latestMemo = memos?.[0]
      const branches = (c as any).agent?.branches as Array<{ branch_name: string }> | undefined
      const branchName = branches?.map((b: { branch_name: string }) => b.branch_name).join(', ') ?? ''
      return {
        name: c.name,
        gender: c.gender === 'M' ? '남' : c.gender === 'F' ? '여' : c.gender ?? '',
        age: calcAge(c.birth_date),
        phone: formatPhone(c.phone),
        address: [c.address, c.detailed_address].filter(Boolean).join(' '),
        agent_name: c.agent?.name ?? '',
        branch_name: branchName,
        hospital: c.hospital ?? '',
        created_at: c.created_at ? c.created_at.slice(0, 16).replace('T', ' ') : '',
        acquisition_channel: c.acquisition_channel ?? '',
        progress: latestMemo?.progress ?? '',
        memo: memoText,
      }
    })
    exportToExcel(rows, [
      { key: '__index__', label: '번호' },
      { key: 'name', label: '이름' },
      { key: 'gender', label: '성별' },
      { key: 'age', label: '나이' },
      { key: 'phone', label: '휴대전화' },
      { key: 'address', label: '주소' },
      { key: 'agent_name', label: '담당 설계사' },
      { key: 'branch_name', label: '지사' },
      { key: 'hospital', label: '병원' },
      { key: 'created_at', label: '등록일시' },
      { key: 'acquisition_channel', label: '고객유입경로' },
      { key: 'progress', label: '진도' },
      { key: 'memo', label: '메모' },
    ], '고객관리')
  } catch {
    alert('엑셀 다운로드에 실패했습니다.')
  } finally {
    excelLoading.value = false
  }
}

async function loadAgentList() {
  try {
    const res = await fetchAgents({ per_page: 'all' })
    agentList.value = res.data.data.data
  } catch {
    // 설계사 목록 로드 실패해도 고객 목록은 정상 표시
  }
}

onMounted(() => {
  loadAgentList()
  fetchData()
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>
