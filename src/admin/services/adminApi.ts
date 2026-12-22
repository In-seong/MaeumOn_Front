import api from '@shared/api'
import type {
  ApiResponse, LaravelPagination,
  AdminCustomer, AdminAgent, AdminNotice, Memo,
  Assignment, AdditionalContractResult,
  PerformanceSummary, AgentPerformance, MonthlyPerformance,
  PerformanceAssignmentDetail, PerformanceContractDetail, DistributionStatistics,
  DashboardSummary, AdminSentNotification,
  AdminConsultation, AdminBatchClaim,
  AdminHospital, AdminHealthCenter, AdminClaimRequest,
  AdminReservation, ScheduleConfig, ClaimRequestStatistics,
  ClaimRequestStatDetail,
  FormDownloadItem,
  AwardPlanItem, AwardPlanMonth,
  MaintenanceTask,
  InquiryItem,
  AdminPartner, AdminPartnerBanner, AdminBannerSubmission,
  AdminUnclaimedSession, AdminUnclaimedResult, AdminUnclaimedStatistics,
  CustomerMeeting,
} from '../types'

const BASE = '/admin'

// ===== Dashboard =====
export const fetchDashboardSummary = (params?: Record<string, unknown>) =>
  api.get<ApiResponse<DashboardSummary>>(`${BASE}/dashboard`, { params })

// ===== Customers (SFR-032~038) =====
export const fetchCustomers = (params?: Record<string, unknown>) =>
  api.get<ApiResponse<LaravelPagination<AdminCustomer>>>(`${BASE}/customers`, { params })

export const fetchCustomer = (id: string) =>
  api.get<ApiResponse<AdminCustomer>>(`${BASE}/customers/${id}`)

export const createCustomer = (data: Record<string, unknown>) =>
  api.post<ApiResponse<AdminCustomer>>(`${BASE}/customers`, data)

export const updateCustomer = (id: string, data: Record<string, unknown>) =>
  api.put<ApiResponse<AdminCustomer>>(`${BASE}/customers/${id}`, data)

export const deleteCustomer = (id: string) =>
  api.delete<ApiResponse<AdminCustomer>>(`${BASE}/customers/${id}`)

export const unmaskResidentNumber = (id: string) =>
  api.get<ApiResponse<{ resident_number: string }>>(`${BASE}/customers/${id}/resident-number`)

// ===== Customer Memos (SFR-038) =====
export const fetchMemos = (customerId: string, params?: Record<string, unknown>) =>
  api.get<ApiResponse<LaravelPagination<Memo>>>(`${BASE}/customers/${customerId}/memos`, { params })

export const createMemo = (customerId: string, data: FormData | { title?: string; content: string; memo_date: string }) =>
  api.post<ApiResponse<Memo>>(`${BASE}/customers/${customerId}/memos`, data,
    data instanceof FormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined)

export const updateMemo = (memoId: number, data: FormData | { title?: string; content?: string; memo_date?: string }) => {
  if (data instanceof FormData) {
    data.append('_method', 'PUT')
    return api.post<ApiResponse<Memo>>(`${BASE}/memos/${memoId}`, data, { headers: { 'Content-Type': 'multipart/form-data' } })
  }
  return api.put<ApiResponse<Memo>>(`${BASE}/memos/${memoId}`, data)
}

export const deleteMemo = (memoId: number) =>
  api.delete(`${BASE}/memos/${memoId}`)

// ===== Agents (SFR-042) =====
export const fetchAgents = (params?: Record<string, unknown>) =>
  api.get<ApiResponse<LaravelPagination<AdminAgent>>>(`${BASE}/agents`, { params })

export const fetchAgent = (id: string) =>
  api.get<ApiResponse<AdminAgent>>(`${BASE}/agents/${id}`)

export const createAgent = (data: Record<string, unknown>) =>
  api.post<ApiResponse<AdminAgent>>(`${BASE}/agents`, data)

export const updateAgent = (id: string, data: Record<string, unknown>) =>
  api.put<ApiResponse<AdminAgent>>(`${BASE}/agents/${id}`, data)

export const deleteAgent = (id: string) =>
  api.delete<ApiResponse<AdminAgent>>(`${BASE}/agents/${id}`)

export const reassignPreview = (fromAgentId: string, customerIds: string[]) =>
  api.post<ApiResponse<Record<string, number>>>(`${BASE}/agents/${fromAgentId}/reassign-preview`, { customer_ids: customerIds })

export const reassignCustomers = (fromAgentId: string, data: { to_agent_id: string; customer_ids: string[] }) =>
  api.post<ApiResponse<Record<string, number>>>(`${BASE}/agents/${fromAgentId}/reassign`, data)

// ===== Assignments / DB Distribution (SFR-039) =====
export const fetchAssignments = (params?: Record<string, unknown>) =>
  api.get<ApiResponse<LaravelPagination<Assignment>>>(`${BASE}/assignments`, { params })

export const createAssignment = (data: { customer_id: string; agent_id: string; notes?: string }) =>
  api.post<ApiResponse<Assignment>>(`${BASE}/assignments`, data)

export const bulkAssignment = (data: { assignments: Array<{ customer_id: string; agent_id: string }>; notes?: string }) =>
  api.post<ApiResponse<{ created_count: number }>>(`${BASE}/assignments/bulk`, data)

export const deleteAssignment = (id: number, data?: { action_type?: string; recall_reason?: string }) =>
  api.delete<ApiResponse<null>>(`${BASE}/assignments/${id}`, { data })

export const addClaimRequestFiles = (id: number, formData: FormData) =>
  api.post<ApiResponse<unknown>>(`${BASE}/claim-requests/${id}/files`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

export const deleteClaimRequest = (id: number) =>
  api.delete<ApiResponse<null>>(`${BASE}/claim-requests/${id}`)

export const recallClaimRequest = (id: number, data?: { action_type?: string; recall_reason?: string }) =>
  api.put<ApiResponse<null>>(`${BASE}/claim-requests/${id}/recall`, data)

export const deleteCorporateInquiry = (id: number) =>
  api.delete<ApiResponse<null>>(`${BASE}/corporate-inquiries/${id}`)

export const fetchClaimAssignments = (params?: Record<string, unknown>) =>
  api.get<ApiResponse<LaravelPagination<AdminClaimRequest>>>(`${BASE}/assignments/claim`, { params })

// ===== Additional Contracts (SFR-040, 041) =====
export const fetchAdditionalContracts = (params?: Record<string, unknown>) =>
  api.get<ApiResponse<LaravelPagination<AdditionalContractResult>>>(`${BASE}/additional-contracts`, { params })

// ===== Distribution Statistics =====
export const fetchDistributionStatistics = (params?: Record<string, unknown>) =>
  api.get<ApiResponse<DistributionStatistics>>(`${BASE}/distribution-statistics`, { params })

// ===== Performance (SFR-043) =====
export const fetchPerformanceSummary = (params?: Record<string, unknown>) =>
  api.get<ApiResponse<PerformanceSummary>>(`${BASE}/performance/summary`, { params })

export const fetchAgentPerformances = (params?: Record<string, unknown>) =>
  api.get<ApiResponse<LaravelPagination<AgentPerformance>>>(`${BASE}/performance/agents`, { params })

export const fetchAgentPerformanceDetail = (agentId: string, params?: Record<string, unknown>) =>
  api.get<ApiResponse<MonthlyPerformance[]>>(`${BASE}/performance/agents/${agentId}`, { params })

export const fetchPerformanceDetails = (params?: Record<string, unknown>) =>
  api.get<ApiResponse<LaravelPagination<PerformanceAssignmentDetail | PerformanceContractDetail>>>(`${BASE}/performance/details`, { params })

// ===== Notices (SFR-044) =====
export const fetchNotices = (params?: Record<string, unknown>) =>
  api.get<ApiResponse<LaravelPagination<AdminNotice>>>(`${BASE}/notices`, { params })

export const fetchNotice = (id: number) =>
  api.get<ApiResponse<AdminNotice>>(`${BASE}/notices/${id}`)

export const createNotice = (data: Record<string, unknown>) =>
  api.post<ApiResponse<AdminNotice>>(`${BASE}/notices`, data)

export const updateNotice = (id: number, data: Record<string, unknown>) =>
  api.put<ApiResponse<AdminNotice>>(`${BASE}/notices/${id}`, data)

export const deleteNotice = (id: number) =>
  api.delete<ApiResponse<null>>(`${BASE}/notices/${id}`)

// ===== Notifications (관리자 → 설계사 알림 발송) =====
export const sendNotification = (data: {
  title: string
  content: string
  target: 'ALL' | 'SELECTED'
  agent_ids?: string[]
}) =>
  api.post<ApiResponse<{ sent_count: number }>>(`${BASE}/notifications`, data)

export const fetchSentNotifications = (params?: Record<string, unknown>) =>
  api.get<ApiResponse<LaravelPagination<AdminSentNotification>>>(`${BASE}/notifications`, { params })

// ===== Consultations (상담 관리) =====
export const fetchConsultations = (params?: Record<string, unknown>) =>
  api.get<ApiResponse<LaravelPagination<AdminConsultation>>>(`${BASE}/consultations`, { params })

export const fetchConsultation = (id: number) =>
  api.get<ApiResponse<{ consultation: AdminConsultation; agent: AdminAgent | null }>>(`${BASE}/consultations/${id}`)

export const answerConsultation = (id: number, answer: string) =>
  api.put<ApiResponse<AdminConsultation>>(`${BASE}/consultations/${id}/answer`, { answer })

export const assignConsultation = (id: number, agentId: string) =>
  api.put<ApiResponse<AdminConsultation>>(`${BASE}/consultations/${id}/assign`, { agent_id: agentId })

// ===== Batch Claims (배치 청구 관리) =====
export const fetchBatchClaims = (params?: Record<string, unknown>) =>
  api.get<ApiResponse<LaravelPagination<AdminBatchClaim>>>(`${BASE}/batch-claims`, { params })

// ===== Hospitals (병원 관리) =====
export const fetchAdminHospitals = (params?: Record<string, unknown>) =>
  api.get<ApiResponse<LaravelPagination<AdminHospital>>>(`${BASE}/hospitals`, { params })

export const fetchAdminHospital = (id: number) =>
  api.get<ApiResponse<AdminHospital>>(`${BASE}/hospitals/${id}`)

export const createAdminHospital = (data: Record<string, unknown>) =>
  api.post<ApiResponse<AdminHospital>>(`${BASE}/hospitals`, data)

export const updateAdminHospital = (id: number, data: Record<string, unknown>) =>
  api.put<ApiResponse<AdminHospital>>(`${BASE}/hospitals/${id}`, data)

export const uploadHospitalImage = (id: number, formData: FormData) =>
  api.post<ApiResponse<AdminHospital>>(`${BASE}/hospitals/${id}/image`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

export const uploadHospitalThumbnail = (id: number, formData: FormData) =>
  api.post<ApiResponse<AdminHospital>>(`${BASE}/hospitals/${id}/thumbnail`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

export const deleteHospitalThumbnail = (id: number) =>
  api.delete<ApiResponse<null>>(`${BASE}/hospitals/${id}/thumbnail`)

export const addHospitalImage = (id: number, formData: FormData) =>
  api.post(`${BASE}/hospitals/${id}/images`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

export const deleteHospitalImage = (hospitalId: number, imageId: number) =>
  api.delete(`${BASE}/hospitals/${hospitalId}/images/${imageId}`)

export const deleteAdminHospital = (id: number) =>
  api.delete<ApiResponse<null>>(`${BASE}/hospitals/${id}`)

export const forceDeleteAdminHospital = (id: number) =>
  api.delete<ApiResponse<null>>(`${BASE}/hospitals/${id}/force`)

export const activateAdminHospital = (id: number) =>
  api.put<ApiResponse<null>>(`${BASE}/hospitals/${id}/activate`)

// ===== Health Centers (건강검진 센터 관리) =====
export const fetchAdminHealthCenters = (params?: Record<string, unknown>) =>
  api.get<ApiResponse<LaravelPagination<AdminHealthCenter>>>(`${BASE}/health-centers`, { params })

export const fetchAdminHealthCenter = (id: number) =>
  api.get<ApiResponse<AdminHealthCenter>>(`${BASE}/health-centers/${id}`)

export const createAdminHealthCenter = (data: Record<string, unknown>) =>
  api.post<ApiResponse<AdminHealthCenter>>(`${BASE}/health-centers`, data)

export const updateAdminHealthCenter = (id: number, data: Record<string, unknown>) =>
  api.put<ApiResponse<AdminHealthCenter>>(`${BASE}/health-centers/${id}`, data)

export const addHealthCenterImage = (id: number, formData: FormData) =>
  api.post(`${BASE}/health-centers/${id}/images`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

export const deleteHealthCenterImage = (centerId: number, imageId: number) =>
  api.delete(`${BASE}/health-centers/${centerId}/images/${imageId}`)

export const deleteAdminHealthCenter = (id: number) =>
  api.delete<ApiResponse<null>>(`${BASE}/health-centers/${id}`)

export const forceDeleteAdminHealthCenter = (id: number) =>
  api.delete<ApiResponse<null>>(`${BASE}/health-centers/${id}/force`)

export const uploadHealthCenterThumbnail = (id: number, formData: FormData) =>
  api.post(`${BASE}/health-centers/${id}/thumbnail`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

export const deleteHealthCenterThumbnail = (id: number) =>
  api.delete<ApiResponse<null>>(`${BASE}/health-centers/${id}/thumbnail`)

// ===== Claim Requests (간편 청구 신청 관리) =====
export const fetchClaimRequestStatistics = (params?: Record<string, unknown>) =>
  api.get<ApiResponse<ClaimRequestStatistics>>(`${BASE}/claim-requests/statistics`, { params })

export const fetchClaimRequestStatDetails = (params?: Record<string, unknown>) =>
  api.get<ApiResponse<{ agent_name: string; details: ClaimRequestStatDetail[] }>>(`${BASE}/claim-requests/statistics/details`, { params })

export const fetchAdminClaimRequests = (params?: Record<string, unknown>) =>
  api.get<ApiResponse<LaravelPagination<AdminClaimRequest>>>(`${BASE}/claim-requests`, { params })

export const fetchAdminClaimRequest = (id: number) =>
  api.get<ApiResponse<AdminClaimRequest>>(`${BASE}/claim-requests/${id}`)

export const assignClaimRequest = (id: number, agentId: string) =>
  api.put<ApiResponse<AdminClaimRequest>>(`${BASE}/claim-requests/${id}/assign`, { agent_id: agentId })

export const updateClaimRequest = (id: number, data: Record<string, unknown>) =>
  api.put<ApiResponse<AdminClaimRequest>>(`${BASE}/claim-requests/${id}/update`, data)

export const updateClaimRequestStatus = (id: number, status: string) =>
  api.put<ApiResponse<AdminClaimRequest>>(`${BASE}/claim-requests/${id}/status`, { status })

export const bulkAssignClaimRequests = (data: { request_ids: number[]; agent_id: string }) =>
  api.post<ApiResponse<{ assigned_count: number }>>(`${BASE}/claim-requests/bulk-assign`, data)

export const createAdminClaimRequest = (data: FormData) =>
  api.post<ApiResponse<AdminClaimRequest>>(`${BASE}/claim-requests`, data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

// ===== Reservations (예약 관리) =====
export const fetchAdminReservations = (params?: Record<string, unknown>) =>
  api.get<ApiResponse<LaravelPagination<AdminReservation>>>(`${BASE}/reservations`, { params })

export const updateAdminReservationStatus = (id: number, status: string) =>
  api.put<ApiResponse<AdminReservation>>(`${BASE}/reservations/${id}/status`, { status })

export const exportAdminReservations = (params?: Record<string, string>) => {
  const query = new URLSearchParams(params).toString()
  const baseUrl = api.defaults.baseURL ?? ''
  window.location.href = `${baseUrl}${BASE}/reservations/export${query ? '?' + query : ''}`
}

// ===== Hospital Portal (병원 포털 API) =====
export const hospitalPortalLogin = (username: string, password: string) =>
  api.post<ApiResponse<{ token: string; account_name: string; hospital_id?: number; center_id?: number }>>('/hospital-portal/login', { username, password })

export const fetchPortalReservations = (token: string, date?: string) =>
  api.get<ApiResponse<AdminClaimRequest[]>>('/hospital-portal/reservations', {
    params: { date },
    headers: { Authorization: `Bearer ${token}` },
  })

export const updatePortalReservationStatus = (token: string, id: number, status: string) =>
  api.put<ApiResponse<unknown>>(`/hospital-portal/reservations/${id}/status`, { status }, {
    headers: { Authorization: `Bearer ${token}` },
  })

// ===== Hospital Portal Schedule (포털 스케줄 설정) =====
export const fetchPortalSchedule = (token: string) =>
  api.get<ApiResponse<ScheduleConfig | null>>('/hospital-portal/schedule', {
    headers: { Authorization: `Bearer ${token}` },
  })

export const updatePortalSchedule = (token: string, config: ScheduleConfig | null) =>
  api.put<ApiResponse<ScheduleConfig | null>>('/hospital-portal/schedule', { schedule_config: config }, {
    headers: { Authorization: `Bearer ${token}` },
  })

// ===== Banners =====
export interface BannerItem {
  banner_id: number
  title: string
  image_path: string
  image_url: string | null
  link_url: string | null
  sort_order: number
  is_active: boolean
}

export const fetchBanners = () =>
  api.get<ApiResponse<BannerItem[]>>(`${BASE}/banners`)

export const createBanner = (formData: FormData) =>
  api.post<ApiResponse<BannerItem>>(`${BASE}/banners`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

export const updateBanner = (id: number, formData: FormData) =>
  api.post<ApiResponse<BannerItem>>(`${BASE}/banners/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

export const deleteBanner = (id: number) =>
  api.delete(`${BASE}/banners/${id}`)

// ===== PopupNotices (팝업 공지) =====
export interface PopupNoticeItem {
  popup_notice_id: number
  title: string
  image_path: string | null
  image_url: string | null
  link_url: string | null
  start_date: string
  end_date: string
  sort_order: number
  is_active: boolean
  branch_ids: number[] | null
  created_at: string
  updated_at: string
}

export const fetchPopupNotices = () =>
  api.get<ApiResponse<PopupNoticeItem[]>>(`${BASE}/popup-notices`)

export const createPopupNotice = (formData: FormData) =>
  api.post<ApiResponse<PopupNoticeItem>>(`${BASE}/popup-notices`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

export const updatePopupNotice = (id: number, formData: FormData) =>
  api.post<ApiResponse<PopupNoticeItem>>(`${BASE}/popup-notices/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

export const deletePopupNotice = (id: number) =>
  api.delete(`${BASE}/popup-notices/${id}`)

// ===== Partners (협력업체) =====
export const fetchPartners = () =>
  api.get<ApiResponse<AdminPartner[]>>(`${BASE}/partners`)

export const createPartner = (data: Record<string, unknown>) =>
  api.post<ApiResponse<AdminPartner>>(`${BASE}/partners`, data)

export const updatePartner = (id: number, data: Record<string, unknown>) =>
  api.put<ApiResponse<AdminPartner>>(`${BASE}/partners/${id}`, data)

export const deletePartner = (id: number) =>
  api.delete(`${BASE}/partners/${id}`)

// ===== Partner Banners (협력업체 배너) =====
export const fetchPartnerBanners = (params?: Record<string, unknown>) =>
  api.get<ApiResponse<AdminPartnerBanner[]>>(`${BASE}/partner-banners`, { params })

export const createPartnerBanner = (formData: FormData) =>
  api.post<ApiResponse<AdminPartnerBanner>>(`${BASE}/partner-banners`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

export const updatePartnerBanner = (id: number, formData: FormData) =>
  api.post<ApiResponse<AdminPartnerBanner>>(`${BASE}/partner-banners/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

export const deletePartnerBanner = (id: number) =>
  api.delete(`${BASE}/partner-banners/${id}`)

// ===== Banner Submissions (상담 신청 수집) =====
export const fetchBannerSubmissions = (params?: Record<string, unknown>) =>
  api.get<ApiResponse<LaravelPagination<AdminBannerSubmission>>>(`${BASE}/banner-submissions`, { params })

export const fetchBannerSubmission = (id: number) =>
  api.get<ApiResponse<AdminBannerSubmission>>(`${BASE}/banner-submissions/${id}`)

export const deleteBannerSubmission = (id: number) =>
  api.delete(`${BASE}/banner-submissions/${id}`)

// ===== Branches (지사 관리) =====
export const fetchBranches = (params?: Record<string, unknown>) =>
  api.get<ApiResponse<BranchData[]>>(`${BASE}/branches`, { params })

export const fetchBranch = (id: number) =>
  api.get<ApiResponse<BranchData>>(`${BASE}/branches/${id}`)

export const createBranch = (data: Record<string, unknown>) =>
  api.post<ApiResponse<BranchData>>(`${BASE}/branches`, data)

export const updateBranch = (id: number, data: Record<string, unknown>) =>
  api.put<ApiResponse<BranchData>>(`${BASE}/branches/${id}`, data)

export const deleteBranch = (id: number) =>
  api.delete<ApiResponse<null>>(`${BASE}/branches/${id}`)

export const transferBranchAgents = (id: number, data: Record<string, unknown>) =>
  api.post<ApiResponse<null>>(`${BASE}/branches/${id}/transfer-agents`, data)

export interface BranchData {
  branch_id: number
  branch_name: string
  branch_code: string
  region?: string
  address?: string
  contact_phone?: string
  manager_admin_id?: string
  is_active: boolean
  agents_count?: number
  manager?: { admin_id: string; name: string; phone?: string }
}

// ===== Admin Accounts (관리자 계정 관리) =====
export const fetchAdminAccounts = (params?: Record<string, unknown>) =>
  api.get<ApiResponse<AdminAccountData[]>>(`${BASE}/admin-accounts`, { params })

export const createAdminAccount = (data: Record<string, unknown>) =>
  api.post<ApiResponse<AdminAccountData>>(`${BASE}/admin-accounts`, data)

export const updateAdminAccount = (id: string, data: Record<string, unknown>) =>
  api.put<ApiResponse<AdminAccountData>>(`${BASE}/admin-accounts/${id}`, data)

export const deleteAdminAccount = (id: string) =>
  api.delete<ApiResponse<null>>(`${BASE}/admin-accounts/${id}`)

export interface AdminAccountData {
  admin_id: string
  account_id: number
  name: string
  phone?: string
  email?: string
  department?: string
  position?: string
  admin_role: 'SUPER' | 'BRANCH' | 'PARTNER'
  branch_id?: number
  is_active: boolean
  account?: { account_id: number; username: string; is_active: boolean }
  branch?: { branch_id: number; branch_name: string }
}

// ===== 기업용 보험 문의 =====
export const fetchCorporateInquiries = (params?: Record<string, unknown>) =>
  api.get<ApiResponse<LaravelPagination<CorporateInquiry>>>(`${BASE}/corporate-inquiries`, { params })

export const fetchCorporateInquiry = (id: number) =>
  api.get<ApiResponse<CorporateInquiry>>(`${BASE}/corporate-inquiries/${id}`)

export const updateCorporateInquiry = (id: number, data: Record<string, unknown>) =>
  api.put<ApiResponse<CorporateInquiry>>(`${BASE}/corporate-inquiries/${id}`, data)

export const assignCorporateInquiries = (data: { inquiry_ids: number[]; agent_id: string; notes?: string }) =>
  api.post<ApiResponse<null>>(`${BASE}/corporate-inquiries/assign`, data)

export const createCorporateInquiry = (data: Record<string, unknown>) =>
  api.post<ApiResponse<CorporateInquiry>>(`${BASE}/corporate-inquiries`, data)

export const fetchUnassignedCorporateInquiries = (params?: Record<string, unknown>) =>
  api.get<ApiResponse<CorporateInquiry[]>>(`${BASE}/corporate-inquiries/unassigned`, { params })

export interface CorporateInquiry {
  id: number
  company_name: string
  address: string | null
  ceo_name: string
  phone: string
  annual_revenue: string | null
  industry: string | null
  consultation_field: string | null
  privacy_agreed: boolean
  status: 'NEW' | 'IN_PROGRESS' | 'COMPLETED'
  agent_id: string | null
  assigned_at: string | null
  notes: string | null
  created_at: string
  updated_at: string
  agent?: {
    agent_id: string
    name: string
    phone: string
    email?: string
  } | null
}

// ===== 자동배분 =====

export interface DistributionListItem {
  item_id: number
  list_id: number
  agent_id: string
  position: number
  agent?: { agent_id: string; name: string; employee_number?: string; phone?: string }
}

export interface DistributionList {
  list_id: number
  branch_id: number
  name: string
  content_hash: string
  items_count?: number
  items?: DistributionListItem[]
  created_at: string
  updated_at: string
}

export interface DistributionConfig {
  config_id: number
  branch_id: number
  is_active: boolean
  current_list_id: number | null
  current_position: number
  delay_minutes: number
  timeout_hours: number
  branch?: { branch_id: number; branch_name: string }
  current_list?: DistributionList | null
}

export interface DistributionQueueItem {
  queue_id: number
  customer_id: string
  branch_id: number
  status: 'pending' | 'assigned' | 'completed' | 'failed'
  scheduled_at: string
  assigned_agent_id: string | null
  assigned_at: string | null
  viewed_at: string | null
  timeout_count: number
  customer?: { customer_id: string; name: string; phone: string }
  assigned_agent?: { agent_id: string; name: string }
  created_at: string
}

export const fetchDistributionConfig = (params?: Record<string, unknown>) =>
  api.get<ApiResponse<DistributionConfig | DistributionConfig[]>>(`${BASE}/distribution/config`, { params })

export const toggleDistribution = (branchId: number) =>
  api.post<ApiResponse<{ is_active: boolean; resume_info?: Record<string, unknown> }>>(`${BASE}/distribution/${branchId}/toggle`)

export const setDistributionPosition = (branchId: number, position: number) =>
  api.put<ApiResponse<null>>(`${BASE}/distribution/${branchId}/position`, { position })

export const fetchDistributionLists = (branchId: number) =>
  api.get<ApiResponse<DistributionList[]>>(`${BASE}/distribution/${branchId}/lists`)

export const fetchDistributionList = (branchId: number, listId: number) =>
  api.get<ApiResponse<DistributionList>>(`${BASE}/distribution/${branchId}/lists/${listId}`)

export const saveDistributionList = (branchId: number, data: { name: string; agent_ids: string[] }) =>
  api.post<ApiResponse<DistributionList>>(`${BASE}/distribution/${branchId}/lists`, data)

export const updateDistributionList = (branchId: number, listId: number, data: { name?: string; agent_ids?: string[] }) =>
  api.put<ApiResponse<DistributionList>>(`${BASE}/distribution/${branchId}/lists/${listId}`, data)

export const deleteDistributionList = (branchId: number, listId: number) =>
  api.delete<ApiResponse<null>>(`${BASE}/distribution/${branchId}/lists/${listId}`)

export const activateDistributionList = (branchId: number, listId: number) =>
  api.post<ApiResponse<null>>(`${BASE}/distribution/${branchId}/lists/${listId}/activate`)

export const fetchDistributionQueue = (params?: Record<string, unknown>) =>
  api.get<ApiResponse<LaravelPagination<DistributionQueueItem>>>(`${BASE}/distribution/queue`, { params })

// ===== 양식 다운로드 관리 =====
export const fetchFormDownloads = (params?: Record<string, unknown>) =>
  api.get<ApiResponse<FormDownloadItem[]>>(`${BASE}/form-downloads`, { params })

export const createFormDownload = (data: FormData) =>
  api.post<ApiResponse<FormDownloadItem>>(`${BASE}/form-downloads`, data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

export const updateFormDownload = (id: number, data: FormData) =>
  api.post<ApiResponse<FormDownloadItem>>(`${BASE}/form-downloads/${id}`, data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

export const deleteFormDownload = (id: number) =>
  api.delete<ApiResponse<null>>(`${BASE}/form-downloads/${id}`)

export const getFormDownloadUrl = (id: number, type: 'claim' | 'dental') =>
  api.get<ApiResponse<{ url: string; filename: string }>>(`${BASE}/form-downloads/${id}/download/${type}`)

// ===== 시상안 =====
export const fetchAwardPlans = (params?: Record<string, unknown>) =>
  api.get<ApiResponse<AwardPlanItem[]>>(`${BASE}/award-plans`, { params })

export const fetchAwardPlanMonths = () =>
  api.get<ApiResponse<AwardPlanMonth[]>>(`${BASE}/award-plans/months`)

export const createAwardPlan = (data: FormData) =>
  api.post<ApiResponse<AwardPlanItem[]>>(`${BASE}/award-plans`, data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

export const updateAwardPlan = (id: number, data: FormData) =>
  api.post<ApiResponse<AwardPlanItem>>(`${BASE}/award-plans/${id}`, data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

export const deleteAwardPlan = (id: number) =>
  api.delete<ApiResponse<null>>(`${BASE}/award-plans/${id}`)

export const reorderAwardPlans = (items: { id: number; sort_order: number }[]) =>
  api.post<ApiResponse<null>>(`${BASE}/award-plans/reorder`, { items })

// ===== 유지보수 요청 =====
export const fetchMaintenanceTasks = (params?: Record<string, unknown>) =>
  api.get<ApiResponse<LaravelPagination<MaintenanceTask>>>(`${BASE}/maintenance-tasks`, { params })

export const createMaintenanceTask = (data: Record<string, unknown>) =>
  api.post<ApiResponse<MaintenanceTask>>(`${BASE}/maintenance-tasks`, data)

export const updateMaintenanceTask = (id: number, data: Record<string, unknown>) =>
  api.put<ApiResponse<MaintenanceTask>>(`${BASE}/maintenance-tasks/${id}`, data)

export const deleteMaintenanceTask = (id: number) =>
  api.delete<ApiResponse<null>>(`${BASE}/maintenance-tasks/${id}`)

// ===== 보험사 관리 =====
export const fetchInsuranceCompanies = (params?: Record<string, unknown>) =>
  api.get<ApiResponse<LaravelPagination<Record<string, unknown>>>>(`${BASE}/insurance-companies`, { params })

export const uploadInsuranceCompanyLogo = (id: number, formData: FormData) =>
  api.post<ApiResponse<Record<string, unknown>>>(`${BASE}/insurance-companies/${id}/logo`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

// ===== 설계사 문의 관리 =====
export const fetchInquiries = (params?: Record<string, unknown>) =>
  api.get<ApiResponse<LaravelPagination<InquiryItem>>>(`${BASE}/inquiries`, { params })

export const fetchInquiryDetail = (id: number) =>
  api.get<ApiResponse<InquiryItem>>(`${BASE}/inquiries/${id}`)

export const answerInquiry = (id: number, answer: string) =>
  api.put<ApiResponse<InquiryItem>>(`${BASE}/inquiries/${id}/answer`, { answer })

// ===== 숨은보험금 관리 =====
export const fetchUnclaimedSessions = (params?: Record<string, unknown>) =>
  api.get<ApiResponse<LaravelPagination<AdminUnclaimedSession>>>(`${BASE}/unclaimed/sessions`, { params })

export const fetchUnclaimedSessionDetail = (sessionId: number) =>
  api.get<ApiResponse<AdminUnclaimedSession>>(`${BASE}/unclaimed/sessions/${sessionId}`)

export const assignUnclaimedAgent = (sessionId: number, agentId: string) =>
  api.put<ApiResponse<AdminUnclaimedSession>>(`${BASE}/unclaimed/sessions/${sessionId}/assign-agent`, { agent_id: agentId })

export const updateUnclaimedResultStatus = (resultId: number, data: { claim_status: string; claim_id?: number; notes?: string }) =>
  api.put<ApiResponse<AdminUnclaimedResult>>(`${BASE}/unclaimed/results/${resultId}/status`, data)

export const deleteUnclaimedSession = (sessionId: number) =>
  api.delete<ApiResponse<null>>(`${BASE}/unclaimed/sessions/${sessionId}`)

export const fetchUnclaimedStatistics = () =>
  api.get<ApiResponse<AdminUnclaimedStatistics>>(`${BASE}/unclaimed/statistics`)

// ===== Meetings =====
export const fetchMeetings = (customerId: string) =>
  api.get<ApiResponse<CustomerMeeting[]>>(`${BASE}/customers/${customerId}/meetings`)

export const updateMeeting = (customerId: string, meetingId: number, data: Record<string, unknown>) =>
  api.put<ApiResponse<CustomerMeeting>>(`${BASE}/customers/${customerId}/meetings/${meetingId}`, data)

export const exportMeetings = (params?: Record<string, unknown>) =>
  api.get<ApiResponse<Record<string, unknown>[]>>(`${BASE}/meetings/export`, { params })
