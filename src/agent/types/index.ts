// ===== Agent Domain Types =====
// Aligned with backend models (2026-02-21)

// ===== API Response Wrappers =====
export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
}

export interface LaravelPagination<T> {
  data: T[]
  current_page: number
  last_page: number
  per_page: number
  total: number
  from: number | null
  to: number | null
}

export interface PaginatedResponse<T> {
  data: T[]
  current_page: number
  last_page: number
  per_page: number
  total: number
}

// ===== Agent (설계사) =====
export interface Agent {
  agent_id: string           // CHAR(8)
  account_id: number
  name: string
  employee_number?: string   // 사원번호
  phone: string
  email: string
  office_location?: string   // 소속/근무지
  hire_date?: string         // 입사일
  resignation_date?: string  // 퇴사일
  is_active: boolean
  birthday_alarm_enabled?: boolean
  has_app_lock?: boolean
  created_at: string
  updated_at: string
}

// ===== Customer (고객) =====
export interface Customer {
  customer_id: string        // CHAR(8) - string PK
  agent_id: string
  account_id?: number
  name: string
  phone: string
  email?: string
  resident_number?: string
  resident_number_masked?: string
  gender?: 'M' | 'F' | 'OTHER'
  birth_date?: string
  address?: string
  detailed_address?: string
  job?: string               // 직업
  telecom?: string           // 통신사
  hospital?: string          // 병원
  acquisition_channel?: string
  acquisition_note?: string
  monthly_premium?: number
  category?: string
  is_active: boolean
  created_at: string
  updated_at: string
  // Eager loaded relations (from show endpoint)
  contracts?: Contract[]
  insurance_claims?: InsuranceClaim[]
  memos?: Memo[]
  meetings?: CustomerMeeting[]
  latest_memo?: { memo_id: number; progress?: string } | null
}

// ===== CustomerMeeting (미팅 활동) =====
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
  proposal_attachment?: string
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

// ===== Contract (보험 계약) =====
export interface Contract {
  contract_id: number
  customer_id: string
  agent_id: string
  company_id?: number        // FK to insurance_company
  contract_number?: string
  insurance_product?: string // 보험상품명
  contractor?: string        // 계약자
  insured_person?: string    // 피보험자
  product_category?: string  // 상품군
  contract_source?: string   // DB 출처: 상주DB, 배분DB, 기타
  contract_amount?: string   // decimal
  contract_date?: string
  expiration_date?: string
  contract_status?: string
  customer_name?: string
  customer_phone?: string
  payment_method?: string
  notes?: string
  created_at: string
  updated_at: string
  // Eager loaded
  insurance_company?: { company_id: number; company_name: string; fax_number?: string; contact_phone?: string }
}

// ===== Consultation (상담요청) =====
export interface Consultation {
  consultation_id: number
  customer_id: string
  assignee_id: string
  assignee_type: string
  consultation_type: string
  consultation_date?: string
  consultation_content: string
  consultation_answer?: string
  consultation_status: 'pending' | 'in_progress' | 'completed'
  customer_name?: string
  customer_phone?: string
  created_by_id?: string
  updated_by_id?: string
  created_at: string
  updated_at: string
  // Eager loaded
  customer?: { customer_id: string; name: string; phone: string }
}

// ===== InsuranceClaim (보험금 청구) - used in Agent view =====
export interface InsuranceClaim {
  claim_id: number
  customer_id: string
  batch_claim_id?: number | null
  insurance_id?: number
  company_id?: number
  agent_id?: string
  claim_form_id?: number
  claim_number?: string
  claim_type: string
  accident_date?: string
  claim_amount?: string
  approved_amount?: string
  claim_status: string
  claim_date?: string
  approval_date?: string
  paid_date?: string
  paid_amount?: string
  rejection_reason?: string
  generated_pdf_path?: string
  generated_pdf_url?: string
  generated_image_urls?: Array<{ page_number: number; url: string }>
  fax_sent_at?: string
  fax_status?: string
  notes?: string
  form_customer_name?: string | null
  created_at: string
  updated_at: string
  // Eager loaded
  customer?: { customer_id: string; name: string; phone: string }
  claim_form?: {
    claim_form_id: number
    form_name: string
    company_id: number
    insurance_company?: { company_id: number; company_name: string; fax_number?: string; contact_phone?: string }
  }
}

// Agent view alias
export type AgentClaim = InsuranceClaim

// ===== BatchClaim (다중 보험 청구 묶음) =====
export interface BatchClaim {
  batch_claim_id: number
  customer_id: string | null
  agent_id?: string
  batch_status: 'draft' | 'pending' | 'processing' | 'completed' | 'partial_failed'
  total_count: number
  completed_count: number
  notes?: string
  created_at: string
  updated_at: string
  // Eager loaded
  customer?: { customer_id: string; name: string; phone: string }
  claims?: InsuranceClaim[]
}

// ===== Memo (고객 메모) =====
export interface MemoAttachment {
  path: string
  url: string
  name: string
}

export interface Memo {
  memo_id: number
  customer_id: string
  author_id: string
  author_type: string
  title?: string
  content: string
  category?: string
  progress?: string
  memo_date: string
  attachments?: string[] | null
  attachment_urls?: MemoAttachment[]
  created_at: string
  updated_at: string
}

// ===== Message (메시지 발송) =====
export interface Message {
  message_id: number
  receiver_id: string
  sender_id: string
  sender_type: string
  phone_number: string
  message_type: string
  message_content: string
  image_url?: string
  send_status: string
  scheduled_at?: string
  sent_at?: string
  error_message?: string
  created_at?: string
  updated_at?: string
}

// ===== Notification (알림) =====
export interface AgentNotification {
  notification_id: number
  receiver_id: string
  receiver_type: string
  sender_id?: string
  sender_type?: string
  notification_type: string
  title: string
  content: string
  is_read: boolean
  read_at?: string
  sent_at?: string
  created_at?: string
  reference_id?: string | null
  reference_type?: string | null
}

// ===== DisclosureObligation (알릴의무) =====
export interface DisclosureObligation {
  disclosure_id: number
  customer_id: string
  medical_record_id?: number
  disease_name?: string
  diagnosis_date?: string
  tracking_start_date?: string
  tracking_end_date?: string
  is_disclosed: boolean
  disclosure_date?: string
  notes?: string
  created_at: string
  updated_at: string
  // Eager loaded
  customer?: Customer
  medical_record?: MedicalRecord
}

export interface MedicalRecord {
  record_id: number
  customer_id: string
  hospital_name?: string
  diagnosis?: string
  treatment_date?: string
  [key: string]: unknown
}

// ===== DisclosureCheck (알릴의무 체크) =====
export interface BriefRecord {
  record_id: number
  treatment_date: string
  hospital_name?: string
  diagnosis_code?: string
  diagnosis_name?: string
  treatment_type?: string
  visit_days?: number
}

export interface DisclosureClassification {
  treatment_3months: {
    found: boolean
    count: number
    records: BriefRecord[]
  }
  hospitalization_5years: {
    found: boolean
    count: number
    records: BriefRecord[]
  }
  surgery_5years: {
    found: boolean
    count: number
    records: BriefRecord[]
  }
  frequent_visits: {
    found: boolean
    groups: Array<{
      diagnosis_code: string
      diagnosis_name?: string
      count: number
      records: BriefRecord[]
    }>
  }
  long_prescriptions: {
    found: boolean
    groups: Array<{
      diagnosis_code: string
      diagnosis_name?: string
      total_days: number
      records: BriefRecord[]
    }>
  }
  critical_disease_5years: {
    found: boolean
    diseases: Record<string, BriefRecord[]>
  }
}

export interface DisclosureCheckResult {
  hospital_visit_3months: boolean
  hospitalization_surgery: Record<number, { hospitalization: number; surgery: number }>
  critical_diseases: Record<string, { found: boolean; year: number | null }>
  total_records: number
  disclosure_classification?: DisclosureClassification
}

// ===== SatisfactionSurvey (만족도 조사) =====
export interface SatisfactionSurvey {
  survey_id: number
  agent_id: string
  customer_id: string
  survey_title?: string
  survey_content?: string
  rating?: number
  feedback?: string
  survey_status: 'sent' | 'responded'
  sent_at?: string
  responded_at?: string
  created_at: string
  updated_at: string
  // Eager loaded
  customer?: { customer_id: string; name: string; phone: string }
}

// ===== CustomerAssignment (DB 배분) =====
export interface DbDistribution {
  assignment_id: number
  customer_id: string
  agent_id: string
  admin_id?: number
  assignment_type?: string
  assignment_date?: string
  confirmed_at?: string | null
  notes?: string
  created_by_id?: string
  updated_by_id?: string
  created_at: string
  updated_at: string
  // Eager loaded
  customer?: { customer_id: string; name: string; phone: string }
}

// ===== ClaimAssignment (청구 배정) =====
export interface ClaimRequestFile {
  file_id: number
  request_id: number
  file_url: string
  file_name: string
  file_size: number
  created_at: string
  file_download_url: string | null
}

export interface ClaimAssignment {
  request_id: number
  name: string
  phone: string
  memo?: string
  hospital_id?: number
  status: string
  assigned_agent_id: string
  linked_claim_id?: number
  source_type?: 'resident' | 'distribution'
  created_at: string
  updated_at: string
  hospital?: { hospital_id: number; hospital_name: string }
  files?: ClaimRequestFile[]
  is_registered?: boolean
  registered_customer_id?: string
}

// ===== Dashboard Summary =====
export interface DashboardSummary {
  total_customers: number
  pending_consultations: number
  unread_notifications: number
  recent_assignments: number
  upcoming_obligations: number
}

// ===== CalendarEvent (캘린더 일정) =====
export type CalendarEventType = 'manual' | 'birthday' | 'contract_expiry' | 'insurance_expiry'
export type CalendarSource = 'manual' | 'system'

export interface CalendarEvent {
  event_id: number
  agent_id: string
  customer_id?: string | null
  contract_id?: number | null
  event_type: CalendarEventType
  title: string
  memo?: string | null
  event_date: string
  start_time?: string | null
  end_time?: string | null
  is_all_day: boolean
  is_recurring: boolean
  is_completed: boolean
  source: CalendarSource
  created_at: string
  updated_at: string
  // Eager loaded
  customer?: { customer_id: string; name: string; phone: string } | null
  contract?: Contract | null
  reminders?: CalendarReminder[]
}

export interface CalendarReminder {
  reminder_id: number
  event_id: number
  agent_id: string
  remind_before_days: number
  is_sent: boolean
  sent_at?: string | null
}

// 하위 호환용 alias (기존 ScheduleView 등에서 사용)
export type Schedule = CalendarEvent

// ===== DashboardTask (오늘의 할일) =====
export type DashboardTaskType = 'calendar' | 'consultation' | 'assignment' | 'claim' | 'obligation'

export interface DashboardTask {
  id: string                    // "calendar_3", "consultation_5" 등
  type: DashboardTaskType
  title: string
  subtitle: string
  is_completed: boolean
  can_toggle: boolean           // 체크 토글 가능 여부
  related_id: number | null
  due_time: string | null       // "14:00"
  route: string                 // 상세 이동 경로
}

// ===== Performance (월간 실적) - Backend 미구현, Mock 유지 =====
export interface Performance {
  performance_id: number
  agent_id: string
  year: number
  month: number
  db_distributed: number
  db_processed: number
  contracts_count: number
  contracts_amount: number
  conversion_rate: number
}

// ===== Statistics trend - Backend 미구현, Mock 유지 =====
export interface StatisticsTrend {
  month: string
  contracts_count: number
  contracts_amount: number
  conversion_rate: number
}

// ===== CODEF 진료내역 (상세) =====
export interface MedicalRecordFull {
  record_id: number
  customer_id: string
  treatment_date: string
  hospital_name?: string
  department?: string
  diagnosis_code?: string
  diagnosis_name?: string
  treatment_type?: string
  medical_cost?: number
  visit_days?: number
  total_amount?: number
  public_charge?: number
  deductible_amt?: number
  detail_treat_list_json?: string
  prescribe_drug_list_json?: string
  codef_synced?: boolean
  synced_at?: string
  source?: string
}

// ===== CODEF 건강검진 =====
export interface HealthCheckupRecord {
  checkup_id: number
  customer_id: string
  checkup_date: string
  checkup_type?: string
  checkup_year?: string
  hospital_name?: string
  organization_name?: string
  height?: number
  weight?: number
  bmi?: number
  waist?: number
  blood_pressure?: string
  hemoglobin?: number
  fasting_blood_sugar?: number
  total_cholesterol?: number
  hdl_cholesterol?: number
  ldl_cholesterol?: number
  triglyceride?: number
  gfr?: number
  serum_creatinine?: number
  ast?: number
  alt?: number
  y_gtp?: number
  opinion?: string
  judgement?: string
  codef_synced?: boolean
  synced_at?: string
  [key: string]: unknown
}

// ===== CODEF 건강나이 =====
export interface HealthAgeDetailItem {
  resRiskFactor: string
  resState: string
  resType: string
  resDecreaseValue: string
  resRecommendValue: string
}

export interface HealthAgeRecord {
  prediction_id: number
  customer_id: string
  prediction_type: string
  checkup_date?: string
  health_age?: number
  chronological_age?: number
  risk_grade?: string
  risk_grade_label?: string
  risk_ratio?: string
  average_age?: string
  average_ratio?: string
  change_after_text?: string
  detail_list?: HealthAgeDetailItem[]
  sub_detail_list?: unknown[]
  compare_list?: unknown[]
  predicted_at?: string
  created_at: string
  [key: string]: unknown
}

// ===== CODEF 고객 동기화 상태 =====
export interface CodefCustomerSync {
  customer_id: string
  name: string
  phone: string
  birth_date?: string
  insurance_synced_at?: string | null
  medical_synced_at?: string | null
  checkup_synced_at?: string | null
  health_age_synced_at?: string | null
}

// ===== CorporateInquiry (기업 배분) =====
export interface CorporateInquiry {
  id: number
  company_name: string
  address?: string
  ceo_name?: string
  phone?: string
  annual_revenue?: string
  industry?: string
  consultation_field?: string
  status: string
  agent_id: string
  assigned_at?: string
  notes?: string
  created_at: string
  updated_at: string
}

// ===== MessageTemplate (카카오 알림톡 템플릿) - Backend 미구현, 로컬 유지 =====
export interface MessageTemplate {
  template_id: string
  template_name: string
  content: string
  category: string
}

// ===== 숨은 보험금 찾기 =====
export interface UnclaimedSession {
  session_id: number
  agent_id: string
  customer_id: string | null
  customer_name: string
  customer_phone: string
  customer_birth_date: string
  customer_address?: string
  customer_detailed_address?: string
  customer_gender?: 'M' | 'F' | 'OTHER'
  customer_telecom?: string
  status: 'consent' | 'identity_verify' | 'id_upload' | 'signature' | 'fetching' | 'analyzing' | 'completed' | 'cancelled'
  id_card_path?: string
  signature_path?: string
  id_card_url?: string | null
  signature_url?: string | null
  total_unclaimed_amount?: number
  analyzed_at?: string
  notes?: string
  nts_insurance_data?: Record<string, unknown>[] | null
  nts_fetched_at?: string | null
  created_at: string
  updated_at: string
  results?: UnclaimedResult[]
  consents?: UnclaimedConsent[]
}

export interface UnclaimedResult {
  result_id: number
  session_id: number
  visit_date?: string
  hospital_name?: string
  diagnosis?: string
  treatment_type?: string
  total_cost?: number
  estimated_claim_amount?: number
  matched_insurance_product?: string
  matched_coverage?: string
  claim_status: 'unclaimed' | 'claiming' | 'claimed' | 'not_applicable'
  claim_id?: number
  notes?: string
  created_at: string
  updated_at: string
}

export interface UnclaimedConsent {
  consent_id: number
  session_id: number
  consent_template_id: number
  agreed_at: string
  template?: ConsentTemplateItem
}

export interface ConsentTemplateItem {
  consent_template_id: number
  consent_type: string
  title: string
  content: string
  is_active: boolean
}

// ===== 설계사 문의하기 =====
export interface InquiryItem {
  inquiry_id: number
  agent_id: string
  category: 'system_error' | 'feature_request' | 'business' | 'other'
  title: string
  content: string
  attachments?: { path: string; name: string; size: number }[]
  attachment_urls?: { path: string; name: string; size: number; url: string }[]
  answer?: string
  answered_at?: string
  status: 'pending' | 'answered'
  created_at: string
  updated_at: string
}

export interface PartnerBanner {
  partner_banner_id: number
  partner_id: number
  title: string
  image_path: string | null
  image_url: string | null
  sort_order: number
  is_active: boolean
  start_date: string | null
  end_date: string | null
  partner?: {
    partner_id: number
    name: string
    callback_phone: string | null
  }
}

export type BannerCategory = '교통사고' | '산재사고' | '상해' | '질병'

export interface BannerSubmissionPayload {
  partner_banner_id: number
  agent_name: string
  agent_phone: string
  category: BannerCategory
  form_data: Record<string, unknown>
}
