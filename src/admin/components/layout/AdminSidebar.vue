<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '../../stores/authStore'

const route = useRoute()
const authStore = useAuthStore()

const isSuperAdmin = computed(() => authStore.user?.admin?.admin_role === 'SUPER')
const isPartner = computed(() => authStore.user?.admin?.admin_role === 'PARTNER')

defineProps<{
  open: boolean
}>()

const emit = defineEmits<{
  close: []
}>()

interface NavItem {
  label: string
  icon: string
  to: string
  match?: string[]
  superOnly?: boolean
  partnerVisible?: boolean
}

interface NavGroup {
  title: string
  icon?: string
  collapsible: boolean
  superOnly?: boolean
  partnerVisible?: boolean
  items: NavItem[]
}

const navGroups: NavGroup[] = [
  {
    title: '',
    collapsible: false,
    items: [
      { label: '대시보드', icon: 'home', to: '/', match: ['/'] },
    ],
  },
  {
    title: '고객/설계사',
    icon: 'people',
    collapsible: true,
    items: [
      { label: '고객 관리', icon: 'people', to: '/customers', match: ['/customers'] },
      { label: '설계사 관리', icon: 'badge', to: '/agents', match: ['/agents'] },
      { label: 'DB 배분', icon: 'swap_horiz', to: '/assignments', match: ['/assignments'] },
      { label: '자동배분', icon: 'autorenew', to: '/distribution', match: ['/distribution'], superOnly: true },
    ],
  },
  {
    title: '설계사 앱',
    icon: 'phone_iphone',
    collapsible: true,
    partnerVisible: true,
    items: [
      { label: '양식 관리', icon: 'description', to: '/templates', match: ['/templates'], superOnly: true },
      { label: '다운로드 파일관리', icon: 'download', to: '/form-downloads', match: ['/form-downloads'], superOnly: true },
      { label: '동의서 관리', icon: 'verified_user', to: '/consent-templates', match: ['/consent-templates'], superOnly: true },
      { label: '청구 관리', icon: 'receipt_long', to: '/claims', match: ['/claims', '/claim-requests'], partnerVisible: true },
      { label: '배정 통계', icon: 'leaderboard', to: '/claim-statistics', match: ['/claim-statistics'] },
    ],
  },
  {
    title: '사용자 앱',
    icon: 'person',
    collapsible: true,
    items: [
      { label: '병원 관리', icon: 'local_hospital', to: '/hospitals', match: ['/hospitals'], superOnly: true },
      { label: '건강검진 센터', icon: 'health_and_safety', to: '/health-centers', match: ['/health-centers'], superOnly: true },
      { label: '예약 관리', icon: 'event_note', to: '/reservations', match: ['/reservations'] },
      { label: '배너 관리', icon: 'image', to: '/banners', match: ['/banners'], superOnly: true },
      { label: '팝업 공지', icon: 'campaign', to: '/popup-notices', match: ['/popup-notices'], superOnly: true },
    ],
  },
  {
    title: '영업',
    icon: 'work',
    collapsible: true,
    items: [
      { label: '숨은 보험금', icon: 'search', to: '/unclaimed', match: ['/unclaimed'] },
      { label: '추가계약 발굴', icon: 'person_search', to: '/additional-contracts', match: ['/additional-contracts'] },
      { label: '미팅 관리', icon: 'groups', to: '/meetings', match: ['/meetings'] },
      { label: '실적 현황', icon: 'bar_chart', to: '/performance', match: ['/performance'] },
      { label: '기업용 보험', icon: 'business', to: '/corporate-inquiries', match: ['/corporate-inquiries'] },
    ],
  },
  {
    title: '협력업체',
    icon: 'handshake',
    collapsible: true,
    partnerVisible: true,
    items: [
      { label: '업체 관리', icon: 'handshake', to: '/partners', match: ['/partners'], superOnly: true },
      { label: '배너 관리', icon: 'ad_units', to: '/partner-banners', match: ['/partner-banners'] },
      { label: '상담 신청 DB', icon: 'database', to: '/banner-submissions', match: ['/banner-submissions'], partnerVisible: true },
    ],
  },
  {
    title: '운영',
    icon: 'check_circle',
    collapsible: true,
    items: [
      { label: '공지사항', icon: 'campaign', to: '/notices', match: ['/notices'], superOnly: true },
      { label: '알림 발송', icon: 'notifications_active', to: '/notifications', match: ['/notifications'] },
      { label: '문의 관리', icon: 'contact_support', to: '/inquiries', match: ['/inquiries'] },
      { label: '상담 관리', icon: 'forum', to: '/consultations', match: ['/consultations'] },
      { label: 'API 사용 로그', icon: 'api', to: '/codef-logs', match: ['/codef-logs'], superOnly: true },
      { label: '설정', icon: 'settings', to: '/settings', match: ['/settings'], superOnly: true },
    ],
  },
  {
    title: '시스템 관리',
    icon: 'settings',
    collapsible: true,
    superOnly: true,
    items: [
      { label: '지사 관리', icon: 'apartment', to: '/branches', match: ['/branches'] },
      { label: '관리자 계정', icon: 'admin_panel_settings', to: '/admin-accounts', match: ['/admin-accounts'] },
    ],
  },
]

function visibleItems(group: NavGroup): NavItem[] {
  if (isSuperAdmin.value) return group.items
  if (isPartner.value) {
    return group.items.filter(item => item.partnerVisible)
  }
  return group.items.filter(item => !item.superOnly)
}

function isActive(item: NavItem): boolean {
  const currentPath = route.path
  if (item.to === '/') return currentPath === '/'
  if (currentPath !== item.to && !currentPath.startsWith(item.to + '/')) return false
  for (const group of navGroups) {
    for (const other of group.items) {
      if (other.to.length > item.to.length &&
          (currentPath === other.to || currentPath.startsWith(other.to + '/'))) {
        return false
      }
    }
  }
  return true
}

function groupHasActive(group: NavGroup): boolean {
  return visibleItems(group).some(isActive)
}

function groupVisible(group: NavGroup): boolean {
  if (isPartner.value) {
    return !!group.partnerVisible && visibleItems(group).length > 0
  }
  if (group.superOnly && !isSuperAdmin.value) return false
  return visibleItems(group).length > 0
}

const collapsed = ref<Record<number, boolean>>({})

const isCollapsed = computed(() => (gi: number) => {
  const group = navGroups[gi]
  if (!group || !group.collapsible) return false
  if (collapsed.value[gi] !== undefined) return collapsed.value[gi]
  return !groupHasActive(group)
})

function toggleGroup(gi: number) {
  collapsed.value[gi] = !isCollapsed.value(gi)
}
</script>

<template>
  <!-- 모바일 오버레이 -->
  <Teleport to="body">
    <Transition name="fade">
      <div
        v-if="open"
        class="fixed inset-0 bg-black/40 z-40 lg:hidden"
        @click="emit('close')"
      />
    </Transition>
  </Teleport>

  <aside
    :class="[
      'fixed top-0 left-0 z-50 h-full w-[240px] bg-white border-r border-[#E8E8E8] flex flex-col transition-transform duration-200 ease-in-out',
      'lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 lg:shrink-0',
      open ? 'translate-x-0' : '-translate-x-full',
    ]"
  >
    <!-- 로고 -->
    <div class="h-16 flex items-center justify-between px-5 border-b border-[#E8E8E8] shrink-0">
      <router-link to="/" class="flex items-center gap-2" @click="emit('close')">
        <img src="/icons/LogoIcon.svg" alt="마음ON" class="w-7 h-7" />
        <span class="text-[20px] font-bold text-[#FF7B22]">보험청구ON</span>
        <span class="text-[13px] text-[#999] font-medium">관리자</span>
      </router-link>
      <button class="lg:hidden text-[#999] hover:text-[#333]" @click="emit('close')">
        <span class="material-symbols-outlined text-[22px]">close</span>
      </button>
    </div>

    <!-- 네비게이션 -->
    <nav class="flex-1 overflow-y-auto py-4 px-3">
      <div v-for="(group, gi) in navGroups" :key="gi" class="mb-1" v-show="groupVisible(group)">
        <!-- 접기 불가 그룹 (대시보드) -->
        <template v-if="!group.collapsible">
          <ul class="space-y-0.5 mb-3">
            <li v-for="item in visibleItems(group)" :key="item.to">
              <router-link
                :to="item.to"
                :class="[
                  'flex items-center gap-3 px-3 py-2.5 rounded-[10px] text-[14px] transition-colors',
                  isActive(item)
                    ? 'bg-[#FFF3ED] text-[#FF7B22] font-medium'
                    : 'text-[#555] hover:bg-[#F8F8F8] hover:text-[#333]',
                ]"
                @click="emit('close')"
              >
                <span class="material-symbols-outlined text-[20px]">{{ item.icon }}</span>
                <span>{{ item.label }}</span>
              </router-link>
            </li>
          </ul>
        </template>

        <!-- 아코디언 그룹 -->
        <template v-else>
          <button
            class="w-full flex items-center justify-between px-3 py-2 rounded-[8px] hover:bg-[#F8F8F8] transition-colors"
            @click="toggleGroup(gi)"
          >
            <div class="flex items-center gap-2">
              <span
                v-if="group.icon"
                :class="[
                  'material-symbols-outlined text-[18px]',
                  groupHasActive(group) ? 'text-[#FF7B22]' : 'text-[#AAAAAA]',
                ]"
              >{{ group.icon }}</span>
              <span
                :class="[
                  'text-[13px] font-medium',
                  groupHasActive(group) ? 'text-[#FF7B22]' : 'text-[#555]',
                ]"
              >{{ group.title }}</span>
            </div>
            <span
              :class="[
                'material-symbols-outlined text-[16px] transition-transform duration-200',
                isCollapsed(gi) ? '' : 'rotate-180',
                groupHasActive(group) ? 'text-[#FF7B22]' : 'text-[#CCCCCC]',
              ]"
            >expand_more</span>
          </button>
          <div
            :class="[
              'overflow-hidden transition-all duration-200',
              isCollapsed(gi) ? 'max-h-0 opacity-0' : 'max-h-[500px] opacity-100',
            ]"
          >
            <ul class="space-y-0.5 mt-0.5 mb-2">
              <li v-for="item in visibleItems(group)" :key="item.to">
                <router-link
                  :to="item.to"
                  :class="[
                    'flex items-center gap-3 px-3 py-2.5 rounded-[10px] text-[14px] transition-colors',
                    isActive(item)
                      ? 'bg-[#FFF3ED] text-[#FF7B22] font-medium'
                      : 'text-[#555] hover:bg-[#F8F8F8] hover:text-[#333]',
                  ]"
                  @click="emit('close')"
                >
                  <span class="material-symbols-outlined text-[20px]">{{ item.icon }}</span>
                  <span>{{ item.label }}</span>
                </router-link>
              </li>
            </ul>
          </div>
        </template>
      </div>
    </nav>
  </aside>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
