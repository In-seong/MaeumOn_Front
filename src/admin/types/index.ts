import type { ApiResponse, PaginatedResponse, Customer } from '@shared/types'

// Re-export shared types for convenience
export type { ApiResponse, PaginatedResponse }

// Laravel pagination wrapper (matches agent types pattern)
export type LaravelPagination<T> = PaginatedResponse<T>

// Admin 타입
export interface Admin {
  admin_id: string
  account_id: number
  name: string
  phone?: string
  email?: string
  department?: string
  position?: string
  is_active: boolean
  created_at?: string
  updated_at?: string
}

// Admin 고객 목록 (확장된 Customer)
export interface AdminCustomer extends Customer {
  agent?: {
    agent_id: string
    name: string
    phone?: string
  }
  resident_number_masked?: string
  contracts_count?: number
  claims_count?: number
  memos_count?: number
}

// 설계사 관리용 타입
export interface AdminAgent {
  agent_id: string
  account_id: number
  name: string
  employee_number?: string
  phone?: string
  email?: string
  office_location?: string
  specialization?: string
  hire_date?: string
  resignation_date?: string
  is_active: boolean
  customers_count?: number
  contracts_count?: number
  created_at?: string
  updated_at?: string
  account?: {
    account_id: number
    username: string
    role: string
    is_active: boolean
  }
  branches?: Array<{
    branch_id: number
    branch_name: string
  }>
}

// 공지사항 타입
export interface AdminNotice {
  notice_id: number
  author_id: string
  title: string
  content: string
  notice_type?: string
  is_pinned: boolean
  display_start_date?: string
  display_end_date?: string
  view_count: number
  author?: Admin
  created_at?: string
  updated_at?: string
}

// 메모 타입
export interface MemoAttachment {
  path: string
  url: string
  name: string
}

export interface Memo {
  memo_id: number
  customer_id: string
  author_id: string
  author_type: 'AGENT' | 'ADMIN'
  title?: string
  content: string
  category?: string
  progress?: string
  memo_date: string
  attachments?: string[] | null
  attachment_urls?: MemoAttachment[]
  created_at?: string
  updated_at?: string
}

// DB 배분 타입
export interface Assignment {
  assignment_id: number
  customer_id: string
  agent_id: string
  admin_id?: string
  assignment_type?: string
  assignment_date?: string
  notes?: string
  customer?: Customer
  agent?: {
    agent_id: string
    name: string
    phone?: string
  }
  created_at?: string
  updated_at?: string
}

// 추가 계약 발굴 타입
export interface AdditionalContractResult {
  customer_id: string
  name: string
  phone?: string
  agent_name?: string
  agent_id?: string
  reason: string
  detail?: string
}

// 실적 요약 타입
export interface PerformanceSummary {
  total_assignments: number
  total_contracts: number
  total_contract_amount: number
  db_processing_rate: number
  conversion_rate: number
}

// 설계사별 실적
export interface AgentPerformance {
  agent_id: string
  agent_name: string
  db_assigned_count: number
  contract_count: number
  contract_amount: number
  consultation_count: number
  processing_rate?: number
}

// 설계사 월별 실적
export interface MonthlyPerformance {
  year: number
  month: number
  db_assigned_count: number
  contract_count: number
  contract_amount: number
  consultation_count: number
}

// 실적 상세 — DB배분 내역
export interface PerformanceAssignmentDetail {
  id: number
  agent_name: string
  customer_name: string
  customer_phone: string
  assignment_type: string
  assignment_date: string | null
  notes: string | null
  created_at: string
}

// 실적 상세 — 계약 내역
export interface PerformanceContractDetail {
  id: number
  agent_name: string
  customer_name: string
  customer_phone: string
  company_name: string
  insurance_product: string
  contract_amount: number
  contract_date: string | null
  contract_status: string | null
}

// 배분 통계
export interface DistributionStatAgent {
  agent_id: string
  agent_name: string
  resident_count: number
  distribution_count: number
  recall_count: number
  total_count: number
}

export interface DistributionStatSummary {
  total_resident: number
  total_distribution: number
  total_recall: number
  total_all: number
  agent_count: number
}

export interface DistributionStatistics {
  summary: DistributionStatSummary
  agents: DistributionStatAgent[]
}

// 관리자 알림 발송
export interface AdminSentNotification {
  notification_id: number
  receiver_id: string
  receiver_type: string
  sender_id: string
  sender_type: string
  notification_type: string
  title: string
  content: string
  is_read: boolean
  sent_at?: string
  created_at?: string
}

// 상담 타입
export interface AdminConsultation {
  consultation_id: number
  customer_id: string
  assignee_id: string
  assignee_type: string
  consultation_type?: string
  consultation_date?: string
  consultation_content?: string
  consultation_answer?: string
  consultation_status?: string
  customer_name?: string
  customer_phone?: string
  created_at?: string
  updated_at?: string
  customer?: Customer
}

// 배치 청구 타입
export interface AdminBatchClaim {
  batch_claim_id: number
  customer_id: string
  agent_id: string
  batch_status: string
  batch_status_label?: string
  total_count: number
  completed_count: number
  notes?: string
  claims_count?: number
  customer_name?: string | null
  customer?: Customer
  agent?: {
    agent_id: string
    name: string
    phone?: string
  }
  created_at?: string
  updated_at?: string
}

// ===== 예약 스케줄 커스터마이징 =====

export interface ScheduleTimeRange {
  start: string
  end: string
  interval?: number
}

export interface ScheduleDayConfig {
  slots: ScheduleTimeRange[]
  interval?: number
}

export interface ScheduleConfig {
  default_interval: number
  weekly: Record<string, ScheduleDayConfig | null>
  blocked_dates: string[]
  custom_dates: Record<string, ScheduleDayConfig>
}

// ===== 사용자 앱 리뉴얼 타입 =====

// 병원 관리
export interface AdminHospital {
  hospital_id: number
  hospital_name: string
  business_number?: string
  address: string
  detailed_address?: string
  contact_phone?: string
  latitude?: number
  longitude?: number
  business_hours?: string
  introduction?: string
  specialties?: string
  schedule_config?: ScheduleConfig | null
  branch_id?: number | null
  branch?: { branch_id: number; branch_name: string } | null
  reservation_enabled: boolean
  is_active: boolean
  accounts?: AdminHospitalAccount[]
  created_at?: string
  updated_at?: string
}

// 건강검진 센터 관리
export interface AdminHealthCenter {
  center_id: number
  center_name: string
  address: string
  detailed_address?: string
  latitude?: number
  longitude?: number
  contact_phone?: string
  business_hours?: string
  introduction?: string
  branch_id?: number | null
  branch?: { branch_id: number; branch_name: string } | null
  schedule_config?: ScheduleConfig | null
  reservation_enabled: boolean
  is_active: boolean
  accounts?: AdminHospitalAccount[]
  created_at?: string
  updated_at?: string
}

// 병원/센터 계정
export interface AdminHospitalAccount {
  account_id: number
  hospital_id?: number
  center_id?: number
  username: string
  account_name?: string
  is_active: boolean
  created_at?: string
}

// 간편 청구 신청
export interface AdminClaimRequest {
  request_id: number
  name: string
  phone: string
  memo?: string
  hospital_id?: number
  status: 'pending' | 'assigned' | 'completed' | 'cancelled'
  assigned_agent_id?: string
  linked_claim_id?: number
  files?: AdminClaimRequestFile[]
  hospital?: {
    hospital_id: number
    hospital_name: string
    address?: string
  }
  assigned_agent?: {
    agent_id: string
    name: string
    phone?: string
  }
  agent_name?: string
  matched_agent?: {
    agent_id: string
    name: string
  }
  created_at?: string
  updated_at?: string
}

export interface AdminClaimRequestFile {
  file_id: number
  request_id: number
  file_url: string
  file_name?: string
  file_size?: number
  file_download_url?: string
}

// 청구 신청 배정 통계
export interface ClaimRequestStatAgentRow {
  agent_id: string
  agent_name: string
  is_inactive?: boolean
  resident: number
  distribution: number
  corporate: number
  recall: number
  reject: number
  total: number
}

export interface ClaimRequestStatSummary {
  total_resident: number
  total_distribution: number
  total_corporate: number
  total_recall: number
  total_reject: number
  total: number
}

export interface ClaimRequestStatHospital {
  hospital_id: number
  hospital_name: string
}

export interface ClaimRequestStatistics {
  agents: ClaimRequestStatAgentRow[]
  summary: ClaimRequestStatSummary
  hospitals: ClaimRequestStatHospital[]
  hospital_stats?: Array<{ hospital_id: number; hospital_name: string; resident: number; distribution: number; reject: number; total: number }>
  period: 'day' | 'week' | 'month'
  start_date: string
  end_date: string
}

export interface ClaimRequestStatDetail {
  customer_name: string
  db_type: 'resident' | 'distribution' | 'corporate'
  hospital_name: string | null
  rejection: string | null
  assigned_at: string
  memo: string | null
}

// 예약 관리
export interface AdminReservation {
  reservation_id: number
  hospital_id?: number
  center_id?: number
  reservation_type: 'hospital' | 'health_center'
  patient_name: string
  patient_phone: string
  reservation_date: string
  reservation_time: string
  memo?: string
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed'
  hospital?: AdminHospital
  health_center?: AdminHealthCenter
  created_at?: string
  updated_at?: string
}

// 대시보드 요약
export interface DashboardKpi {
  contract_amount: number
  contract_count: number
  db_count: number
  conversion_rate: number
  new_db_count: number
  assign_complete_rate: number
  active_agents: number
  new_agents: number
  total_customers: number
  new_customers: number
  hospitals: number
  new_hospitals: number
  api_usage: number
  claim_count: number
}

export interface DashboardActionItems {
  unassigned_db: number
  no_contact_db: number
  pending_reservations: number
  unanswered_qna: number
  pending_inquiries?: number
}

export interface AgentRankingItem {
  agent_id: string
  name: string
  contract_count: number
  db_count: number
  conversion_rate: number
  api_count: number
  claim_count: number
}

export interface DashboardAgentRanking {
  total_agents: number
  top: AgentRankingItem[]
  needs_care: AgentRankingItem[]
}

export interface DashboardActivity {
  type: 'paid' | 'claim' | 'contract' | 'distribution'
  label: string
  description: string
  time: string
  date: string
  timestamp: number
}

export interface DashboardSummary {
  kpi: DashboardKpi
  action_items: DashboardActionItems
  agent_ranking: DashboardAgentRanking
  recent_activities: DashboardActivity[]
  recent_notices: AdminNotice[]
}

export interface FormDownloadItem {
  id: number
  company_name: string
  category: 'non-life' | 'life' | 'cooperative'
  claim_form_path: string | null
  claim_form_name: string | null
  dental_confirm_path: string | null
  dental_confirm_name: string | null
  sort_order: number
  created_at: string
  updated_at: string
}

export interface AwardPlanItem {
  id: number
  form_download_id: number | null
  company_name?: string
  title: string
  file_path: string
  file_name: string
  thumbnail_path: string | null
  thumbnail_url: string | null
  file_url: string | null
  target_year: number
  target_month: number
  sort_order: number
  created_at: string
  updated_at: string
}

export interface AwardPlanMonth {
  target_year: number
  target_month: number
  count: number
}

// 설계사 문의
export interface InquiryItem {
  inquiry_id: number
  agent_id: string
  agent?: { agent_id: string; name: string; phone?: string }
  category: 'system_error' | 'feature_request' | 'business' | 'other'
  title: string
  content: string
  attachments?: { path: string; name: string; size: number }[]
  attachment_urls?: { path: string; name: string; size: number; url: string }[]
  answer?: string
  answered_by_admin?: { admin_id: number; name: string }
  answered_at?: string
  status: 'pending' | 'answered'
  created_at: string
  updated_at: string
}

// ===== Partner (협력업체) =====
export interface AdminPartner {
  partner_id: number
  name: string
  contact_name: string | null
  contact_phone: string | null
  callback_phone: string | null
  account_id: number | null
  is_active: boolean
  banners_count?: number
  submissions_count?: number
}

export interface AdminPartnerBanner {
  partner_banner_id: number
  partner_id: number
  title: string
  image_path: string
  image_url: string | null
  sort_order: number
  is_active: boolean
  start_date: string | null
  end_date: string | null
  partner?: { partner_id: number; name: string }
  submissions_count?: number
}

export interface AdminBannerSubmission {
  submission_id: number
  partner_banner_id: number
  partner_id: number
  agent_id: string | null
  agent_name: string
  agent_phone: string
  category: '교통사고' | '산재사고' | '상해' | '질병'
  form_data: Record<string, unknown>
  created_at: string
  partner?: { partner_id: number; name: string }
  partner_banner?: { partner_banner_id: number; title: string }
  agent?: { agent_id: string; name: string; phone: string }
}

export interface MaintenanceTask {
  id: number
  title: string
  description: string | null
  priority: 'P0' | 'P1' | 'P2' | 'P3'
  status: '요청' | '진행중' | '완료' | '테스트완료' | '테스트실패' | '보류'
  source: '카톡' | '회의' | '직접입력' | '기타' | null
  completed_at: string | null
  created_at: string
  updated_at: string
}

export interface AdminUnclaimedSession {
  session_id: number
  agent_id: string
  customer_id: string | null
  customer_name: string
  customer_phone: string
  customer_birth_date: string
  customer_address: string | null
  customer_detailed_address: string | null
  customer_gender: 'M' | 'F' | 'OTHER' | null
  customer_telecom: string | null
  status: 'consent' | 'identity_verify' | 'id_upload' | 'signature' | 'fetching' | 'analyzing' | 'completed' | 'cancelled'
  total_unclaimed_amount: string | null
  analyzed_at: string | null
  notes: string | null
  nts_insurance_data: Record<string, unknown>[] | null
  nts_fetched_at: string | null
  id_card_url: string | null
  signature_url: string | null
  created_at: string
  updated_at: string
  agent?: { agent_id: string; name: string }
  results?: AdminUnclaimedResult[]
  results_count?: number
}

export interface AdminUnclaimedResult {
  result_id: number
  session_id: number
  visit_date: string | null
  hospital_name: string | null
  diagnosis: string | null
  treatment_type: string | null
  total_cost: string | null
  estimated_claim_amount: string | null
  matched_insurance_product: string | null
  matched_coverage: string | null
  claim_status: 'unclaimed' | 'claiming' | 'claimed' | 'not_applicable'
  claim_id: number | null
  notes: string | null
  created_at: string
}

export interface AdminUnclaimedStatistics {
  total_sessions: number
  by_status: Record<string, number>
  total_unclaimed_amount: number
  completed_sessions: number
}

export interface CustomerMeeting {
  meeting_id: number
  customer_id: string
  agent_id: string
  meeting_round: number
  meeting_datetime?: string
  meeting_place?: string
  companion?: string
  insurance_check_agreed?: boolean
  existing_premium?: number
  customer_needs?: string
  analysis_requested?: boolean
  expected_amount?: number
  analysis_completed?: boolean
  proposed_company?: string
  proposed_premium?: number
  customer_reaction?: string
  rejection_reason?: string
  final_proposed_premium?: number
  intent_to_join?: boolean
  underwriting_started?: boolean
  contract_amount?: number
  non_contract_reason?: string
  final_contract_amount?: number
  policy_delivered?: boolean
  family_additional?: string
  referral_secured?: string
  followup_schedule?: string
  final_result?: string
  next_meeting_date?: string
  notes?: string
  created_at: string
  updated_at: string
}
