import { createRouter, createWebHashHistory } from 'vue-router'
import DashboardView from '../views/DashboardView.vue'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/',
      name: 'dashboard',
      component: DashboardView,
      meta: { requiresAuth: true },
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/LoginView.vue'),
    },
    // 고객 관리 (SFR-032~038)
    {
      path: '/customers',
      name: 'customers',
      component: () => import('../views/customers/CustomerListView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/customers/create',
      name: 'customer-create',
      component: () => import('../views/customers/CustomerFormView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/customers/:id',
      name: 'customer-detail',
      component: () => import('../views/customers/CustomerDetailView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/customers/:id/edit',
      name: 'customer-edit',
      component: () => import('../views/customers/CustomerFormView.vue'),
      meta: { requiresAuth: true },
    },
    // 설계사 관리 (SFR-042)
    {
      path: '/agents',
      name: 'agents',
      component: () => import('../views/agents/AgentListView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/agents/create',
      name: 'agent-create',
      component: () => import('../views/agents/AgentFormView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/agents/:id',
      name: 'agent-detail',
      component: () => import('../views/agents/AgentDetailView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/agents/:id/edit',
      name: 'agent-edit',
      component: () => import('../views/agents/AgentFormView.vue'),
      meta: { requiresAuth: true },
    },
    // DB 배분 (SFR-039)
    {
      path: '/assignments',
      name: 'assignments',
      component: () => import('../views/assignments/AssignmentListView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/assignments/create',
      name: 'assignment-create',
      component: () => import('../views/assignments/AssignmentCreateView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/assignments/corporate-create',
      name: 'assignment-corporate-create',
      component: () => import('../views/assignments/CorporateAssignmentCreateView.vue'),
      meta: { requiresAuth: true },
    },
    // 기업용 보험 문의
    {
      path: '/corporate-inquiries',
      name: 'corporate-inquiries',
      component: () => import('../views/corporate-inquiries/CorporateInquiryListView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/corporate-inquiries/:id',
      name: 'corporate-inquiry-detail',
      component: () => import('../views/corporate-inquiries/CorporateInquiryDetailView.vue'),
      meta: { requiresAuth: true },
    },
    // 숨은보험금 관리
    {
      path: '/unclaimed',
      name: 'unclaimed-list',
      component: () => import('../views/unclaimed/UnclaimedListView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/unclaimed/:id',
      name: 'unclaimed-detail',
      component: () => import('../views/unclaimed/UnclaimedDetailView.vue'),
      meta: { requiresAuth: true },
    },
    // 추가계약 발굴 (SFR-040, 041)
    {
      path: '/additional-contracts',
      name: 'additional-contracts',
      component: () => import('../views/additional-contracts/AdditionalContractListView.vue'),
      meta: { requiresAuth: true },
    },
    // 미팅 활동 관리
    {
      path: '/meetings',
      name: 'meetings',
      component: () => import('../views/meetings/MeetingListView.vue'),
      meta: { requiresAuth: true },
    },
    // 실적 현황 (SFR-043)
    {
      path: '/performance',
      name: 'performance',
      component: () => import('../views/performance/PerformanceDashboardView.vue'),
      meta: { requiresAuth: true },
    },
    // 공지사항 (SFR-044)
    {
      path: '/notices',
      name: 'notices',
      component: () => import('../views/notices/NoticeListView.vue'),
      meta: { requiresAuth: true, superOnly: true },
    },
    {
      path: '/notices/create',
      name: 'notice-create',
      component: () => import('../views/notices/NoticeFormView.vue'),
      meta: { requiresAuth: true, superOnly: true },
    },
    {
      path: '/notices/:id',
      name: 'notice-detail',
      component: () => import('../views/notices/NoticeDetailView.vue'),
      meta: { requiresAuth: true, superOnly: true },
    },
    {
      path: '/notices/:id/edit',
      name: 'notice-edit',
      component: () => import('../views/notices/NoticeFormView.vue'),
      meta: { requiresAuth: true, superOnly: true },
    },
    // 알림 발송 (관리자 → 설계사)
    {
      path: '/notifications',
      name: 'notification-send',
      component: () => import('../views/notifications/NotificationSendView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/notifications/history',
      name: 'notification-history',
      component: () => import('../views/notifications/NotificationHistoryView.vue'),
      meta: { requiresAuth: true },
    },
    // 양식 다운로드 관리 (슈퍼 관리자)
    {
      path: '/form-downloads',
      name: 'form-downloads',
      component: () => import('../views/form-downloads/FormDownloadListView.vue'),
      meta: { requiresAuth: true, superOnly: true },
    },
    // 양식 템플릿 관리 (슈퍼 관리자)
    {
      path: '/templates',
      name: 'templates',
      component: () => import('../views/templates/TemplateListView.vue'),
      meta: { requiresAuth: true, superOnly: true },
    },
    {
      path: '/templates/create',
      name: 'template-create',
      component: () => import('../views/templates/TemplateFormView.vue'),
      meta: { requiresAuth: true, superOnly: true },
    },
    {
      path: '/templates/:id/edit',
      name: 'template-edit',
      component: () => import('../views/templates/TemplateFormView.vue'),
      meta: { requiresAuth: true, superOnly: true },
    },
    {
      path: '/templates/:id/editor',
      name: 'template-field-editor',
      component: () => import('../views/templates/TemplateFieldEditorView.vue'),
      meta: { requiresAuth: true, superOnly: true },
    },
    // 청구 관리
    {
      path: '/claims',
      name: 'claims',
      component: () => import('../views/ClaimsView.vue'),
      meta: { requiresAuth: true, partnerAllowed: true },
    },
    {
      path: '/claims/:id',
      name: 'claim-detail',
      component: () => import('../views/claims/ClaimDetailView.vue'),
      meta: { requiresAuth: true, partnerAllowed: true },
    },
    // 동의서 관리 (슈퍼 관리자)
    {
      path: '/consent-templates',
      name: 'consent-templates',
      component: () => import('../views/ConsentTemplateView.vue'),
      meta: { requiresAuth: true, superOnly: true },
    },
    // 설계사 문의 관리
    {
      path: '/inquiries',
      name: 'inquiries',
      component: () => import('../views/inquiries/InquiryListView.vue'),
      meta: { requiresAuth: true },
    },
    // 상담 관리
    {
      path: '/consultations',
      name: 'consultations',
      component: () => import('../views/consultations/ConsultationListView.vue'),
      meta: { requiresAuth: true },
    },
    // 배치 청구 → 청구 관리로 리다이렉트
    {
      path: '/batch-claims',
      redirect: '/claims',
    },
    // 병원 관리 (슈퍼 관리자)
    {
      path: '/hospitals',
      name: 'hospitals',
      component: () => import('../views/hospitals/HospitalListView.vue'),
      meta: { requiresAuth: true, superOnly: true },
    },
    // 건강검진 센터 관리 (슈퍼 관리자)
    {
      path: '/health-centers',
      name: 'health-centers',
      component: () => import('../views/health-centers/HealthCenterListView.vue'),
      meta: { requiresAuth: true, superOnly: true },
    },
    // 예약 관리
    {
      path: '/reservations',
      name: 'reservations',
      component: () => import('../views/reservations/ReservationListView.vue'),
      meta: { requiresAuth: true },
    },
    // 배너 관리 (슈퍼 관리자)
    {
      path: '/banners',
      name: 'banners',
      component: () => import('../views/banners/BannerListView.vue'),
      meta: { requiresAuth: true, superOnly: true },
    },
    // 협력업체 관리 (슈퍼 관리자 + PARTNER)
    {
      path: '/partners',
      name: 'partners',
      component: () => import('../views/partners/PartnerListView.vue'),
      meta: { requiresAuth: true, superOnly: true },
    },
    {
      path: '/partner-banners',
      name: 'partner-banners',
      component: () => import('../views/partners/PartnerBannerListView.vue'),
      meta: { requiresAuth: true, partnerAllowed: true },
    },
    {
      path: '/banner-submissions',
      name: 'banner-submissions',
      component: () => import('../views/partners/BannerSubmissionListView.vue'),
      meta: { requiresAuth: true, partnerAllowed: true },
    },
    // 팝업 공지 관리 (슈퍼 관리자)
    {
      path: '/popup-notices',
      name: 'popup-notices',
      component: () => import('../views/popup-notices/PopupNoticeListView.vue'),
      meta: { requiresAuth: true, superOnly: true },
    },
    // 배정 통계 (독립 메뉴)
    {
      path: '/claim-statistics',
      name: 'claim-statistics',
      component: () => import('../views/claim-requests/ClaimRequestStatisticsView.vue'),
      meta: { requiresAuth: true },
    },
    // 청구 신청 관리 → 청구 관리 탭으로 리다이렉트
    {
      path: '/claim-requests/statistics',
      redirect: '/claim-statistics',
    },
    {
      path: '/claim-requests',
      redirect: '/assignments?tab=requests',
    },
    // CODEF API 로그 (슈퍼 관리자)
    {
      path: '/codef-logs',
      name: 'codef-logs',
      component: () => import('../views/codef/CodefApiLogView.vue'),
      meta: { requiresAuth: true, superOnly: true },
    },
    // 사이트 설정 (슈퍼 관리자)
    {
      path: '/settings',
      name: 'settings',
      component: () => import('../views/settings/SettingsView.vue'),
      meta: { requiresAuth: true, superOnly: true },
    },
    // 지사 관리 (슈퍼 관리자)
    {
      path: '/branches',
      name: 'branches',
      component: () => import('../views/branches/BranchListView.vue'),
      meta: { requiresAuth: true, superOnly: true },
    },
    // 자동배분 관리 (슈퍼 관리자)
    {
      path: '/distribution',
      name: 'distribution',
      component: () => import('../views/distribution/DistributionView.vue'),
      meta: { requiresAuth: true, superOnly: true },
    },
    // 관리자 계정 관리 (슈퍼 관리자)
    {
      path: '/admin-accounts',
      name: 'admin-accounts',
      component: () => import('../views/admin-accounts/AdminAccountListView.vue'),
      meta: { requiresAuth: true, superOnly: true },
    },
    // ========== 병원 포털 (별도 레이아웃, 관리자 인증 불필요) ==========
    {
      path: '/portal/login',
      name: 'portal-login',
      component: () => import('../views/hospital-portal/PortalLoginView.vue'),
    },
    {
      path: '/portal/reservations',
      name: 'portal-reservations',
      component: () => import('../views/hospital-portal/PortalReservationsView.vue'),
    },
  ],
})

// 인증 가드
router.beforeEach(async (to, _from, next) => {
  const isHospitalPortal = window.location.hostname === 'hospital.bohumon.co.kr'

  // hospital.bohumon.co.kr 접속 시 포털 라우트가 아니면 포털 로그인으로 이동
  if (isHospitalPortal && !to.path.startsWith('/portal')) {
    next({ name: 'portal-login' })
    return
  }

  const hasToken = !!localStorage.getItem('adminToken')
  const isLoggedIn = hasToken && localStorage.getItem('adminIsLoggedIn') === 'true'

  if (to.meta.requiresAuth && !isLoggedIn) {
    localStorage.removeItem('adminIsLoggedIn')
    next({ name: 'login' })
  } else if (to.name === 'login' && isLoggedIn) {
    next({ name: 'dashboard' })
  } else {
    if (isLoggedIn) {
      const { useAuthStore } = await import('../stores/authStore')
      const authStore = useAuthStore()
      if (!authStore.user) {
        await authStore.fetchUser()
      }
      const adminRole = authStore.user?.admin?.admin_role
      if (to.meta.superOnly && adminRole !== 'SUPER') {
        next({ name: 'dashboard' })
        return
      }
      if (adminRole === 'PARTNER' && !to.meta.partnerAllowed) {
        next({ name: 'claims' })
        return
      }
    }
    next()
  }
})

// 배포 후 stale chunk 처리: 동적 import 실패 시 자동 새로고침 (무한루프 방지)
router.onError((err) => {
  const msg = (err as Error)?.message ?? ''
  const isChunkLoadError =
    msg.includes('Failed to fetch dynamically imported module') ||
    msg.includes('Importing a module script failed') ||
    msg.includes('Failed to load module script') ||
    msg.includes('error loading dynamically imported module')

  if (!isChunkLoadError) return

  const RELOAD_KEY = '__chunk_reload__'
  if (sessionStorage.getItem(RELOAD_KEY)) {
    sessionStorage.removeItem(RELOAD_KEY)
    return // 두 번째 발생 시 멈춤 (서버 측 문제로 판단)
  }
  sessionStorage.setItem(RELOAD_KEY, '1')
  window.location.reload()
})

export default router
