<template>
  <div class="min-h-screen bg-[#E8E9EB] flex justify-center">
    <div class="w-full max-w-[402px] h-screen relative bg-[#F4F5F7]">
      <BackHeader title="AI 간편 청구" />

      <main class="px-5 py-4 pb-24 overflow-y-auto" :style="{ height: 'calc(100dvh - 56px)' }">
        <!-- 설명 카드 -->
        <div class="bg-white rounded-[16px] p-5 mb-4 shadow-[0_0_8px_rgba(0,0,0,0.04)]">
          <div class="flex items-center gap-2 mb-2">
            <h2 class="text-[17px] font-bold text-[#222]">AI 간편 청구</h2>
            <span class="px-2 py-0.5 bg-[#7C3AED] text-white text-[10px] font-bold rounded-full">Beta</span>
          </div>
          <p class="text-[13px] text-[#888] leading-[1.6] mb-4">
            의료 서류(진단서, 영수증 등)를 업로드하면 AI가 자동으로 내용을 분석하여 청구서 양식을 채워드립니다.
          </p>

          <!-- 3단계 -->
          <div class="flex items-start gap-3">
            <div class="flex-1 flex flex-col items-center text-center">
              <div class="w-10 h-10 bg-[#FFF3ED] rounded-full flex items-center justify-center mb-1.5">
                <svg class="w-5 h-5 text-[#FF6B2D]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <span class="text-[11px] font-medium text-[#555]">서류 업로드</span>
            </div>
            <div class="flex items-center pt-4">
              <svg class="w-4 h-4 text-[#CCC]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
              </svg>
            </div>
            <div class="flex-1 flex flex-col items-center text-center">
              <div class="w-10 h-10 bg-[#F3EEFF] rounded-full flex items-center justify-center mb-1.5">
                <svg class="w-5 h-5 text-[#7C3AED]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714a2.25 2.25 0 00.659 1.591L19 14.5M14.25 3.104c.251.023.501.05.75.082M19 14.5l-2.47 2.47a2.25 2.25 0 01-1.591.659H9.061a2.25 2.25 0 01-1.591-.659L5 14.5m14 0V17a2.25 2.25 0 01-2.25 2.25H7.25A2.25 2.25 0 015 17v-2.5" />
                </svg>
              </div>
              <span class="text-[11px] font-medium text-[#555]">AI 분석</span>
            </div>
            <div class="flex items-center pt-4">
              <svg class="w-4 h-4 text-[#CCC]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
              </svg>
            </div>
            <div class="flex-1 flex flex-col items-center text-center">
              <div class="w-10 h-10 bg-[#ECFDF5] rounded-full flex items-center justify-center mb-1.5">
                <svg class="w-5 h-5 text-[#10B981]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <span class="text-[11px] font-medium text-[#555]">청구서 완성</span>
            </div>
          </div>
        </div>

        <!-- 업로드 영역 -->
        <div class="bg-white rounded-[16px] p-5 mb-4 shadow-[0_0_8px_rgba(0,0,0,0.04)]">
          <h3 class="text-[14px] font-semibold text-[#333] mb-3">서류 업로드</h3>

          <label
            class="flex flex-col items-center justify-center w-full h-[120px] border-2 border-dashed border-[#DDD] rounded-[12px] cursor-pointer hover:border-[#7C3AED] transition-colors"
            :class="{ 'border-[#7C3AED] bg-[#F9F5FF]': isDragging }"
          >
            <svg class="w-8 h-8 text-[#BBB] mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
            </svg>
            <span class="text-[13px] text-[#999]">터치하여 서류 첨부</span>
            <span class="text-[11px] text-[#BBB] mt-1">JPG, PNG, PDF (최대 10장)</span>
            <input
              ref="fileInputRef"
              type="file"
              class="hidden"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              multiple
              @change="handleFileSelect"
            />
          </label>

          <!-- 파일 미리보기 목록 -->
          <div v-if="files.length > 0" class="mt-3 flex flex-col gap-2">
            <div
              v-for="(file, idx) in files"
              :key="idx"
              class="flex items-center gap-3 p-2.5 bg-[#F8F8F8] rounded-[10px]"
            >
              <div class="w-10 h-10 rounded-[8px] overflow-hidden bg-[#EEE] flex-shrink-0">
                <img
                  v-if="file.preview"
                  :src="file.preview"
                  class="w-full h-full object-cover"
                  alt=""
                />
                <div v-else class="w-full h-full flex items-center justify-center">
                  <svg class="w-5 h-5 text-[#AAA]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                  </svg>
                </div>
              </div>
              <div class="flex-1 min-w-0">
                <p class="text-[13px] text-[#333] truncate">{{ file.name }}</p>
                <p class="text-[11px] text-[#999]">{{ formatFileSize(file.size) }}</p>
              </div>
              <button
                type="button"
                class="flex-shrink-0 w-7 h-7 flex items-center justify-center text-[#BBB] hover:text-[#E53E3E]"
                @click="removeFile(idx)"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        <!-- 분석 버튼 -->
        <button
          type="button"
          class="w-full py-3.5 rounded-[12px] text-[15px] font-semibold transition-all mb-4"
          :class="files.length > 0 && !analyzing
            ? 'bg-[#7C3AED] text-white active:scale-[0.98]'
            : 'bg-[#E8E8E8] text-[#BBB] cursor-not-allowed'"
          :disabled="files.length === 0 || analyzing"
          @click="startAnalysis"
        >
          <span v-if="analyzing" class="flex items-center justify-center gap-2">
            <svg class="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            AI 분석 중...
          </span>
          <span v-else>AI 분석 시작</span>
        </button>

        <!-- 에러 메시지 -->
        <div v-if="errorMsg" class="bg-[#FEF2F2] border border-[#FECACA] rounded-[12px] p-4 mb-4">
          <p class="text-[13px] text-[#DC2626]">{{ errorMsg }}</p>
        </div>

        <!-- 분석 결과 -->
        <div v-if="results.length > 0" class="flex flex-col gap-3 mb-4">
          <h3 class="text-[14px] font-semibold text-[#333]">분석 결과</h3>

          <div
            v-for="(result, idx) in results"
            :key="idx"
            class="bg-white rounded-[16px] p-4 shadow-[0_0_8px_rgba(0,0,0,0.04)]"
          >
            <div class="flex items-center gap-2 mb-3">
              <span class="text-[13px] font-medium text-[#555]">{{ files[idx]?.name ?? `파일 ${idx + 1}` }}</span>
              <span
                class="px-2 py-0.5 text-[10px] font-bold rounded-full text-white"
                :class="docTypeBadgeClass(result.document_type)"
              >
                {{ result.document_type ?? '기타' }}
              </span>
            </div>

            <div class="grid grid-cols-1 gap-1.5">
              <div v-for="field in visibleFields(result)" :key="field.key" class="flex text-[12px]">
                <span class="text-[#999] w-[80px] flex-shrink-0">{{ field.label }}</span>
                <span class="text-[#333] font-medium">{{ field.value }}</span>
              </div>
            </div>
          </div>

          <!-- 청구서 작성 버튼 -->
          <button
            type="button"
            class="w-full py-3.5 bg-[#FF6B2D] text-white rounded-[12px] text-[15px] font-semibold active:scale-[0.98] transition-all"
            @click="goToClaimForm"
          >
            이 정보로 청구서 작성
          </button>
        </div>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import BackHeader from '@user/components/layout/BackHeader.vue'
import api from '@shared/api'

interface FileItem {
  file: File
  name: string
  size: number
  preview: string | null
}

interface OcrResult {
  document_type: string | null
  patient_name: string | null
  patient_rrn: string | null
  hospital_name: string | null
  diagnosis: string | null
  diagnosis_code: string | null
  accident_date: string | null
  treatment_start_date: string | null
  treatment_end_date: string | null
  admission_date: string | null
  discharge_date: string | null
  total_amount: string | null
  patient_copay: string | null
  department: string | null
  doctor_name: string | null
  hospital_phone: string | null
  hospital_address: string | null
}

const router = useRouter()
const fileInputRef = ref<HTMLInputElement | null>(null)
const files = ref<FileItem[]>([])
const analyzing = ref(false)
const results = ref<OcrResult[]>([])
const errorMsg = ref('')
const isDragging = ref(false)

const FIELD_LABELS: Record<string, string> = {
  patient_name: '환자명',
  patient_rrn: '주민번호',
  hospital_name: '병원',
  diagnosis: '진단명',
  diagnosis_code: '상병코드',
  accident_date: '사고일',
  treatment_start_date: '진료시작',
  treatment_end_date: '진료종료',
  admission_date: '입원일',
  discharge_date: '퇴원일',
  total_amount: '총진료비',
  patient_copay: '본인부담금',
  department: '진료과',
  doctor_name: '의사명',
  hospital_phone: '전화번호',
  hospital_address: '주소',
}

function handleFileSelect(e: Event) {
  const input = e.target as HTMLInputElement
  if (!input.files) return
  addFiles(Array.from(input.files))
  input.value = ''
}

function addFiles(newFiles: File[]) {
  const remaining = 10 - files.value.length
  const toAdd = newFiles.slice(0, remaining)
  for (const file of toAdd) {
    if (file.size > 10 * 1024 * 1024) continue
    const preview = file.type.startsWith('image/') ? URL.createObjectURL(file) : null
    files.value.push({ file, name: file.name, size: file.size, preview })
  }
}

function removeFile(idx: number) {
  const item = files.value[idx]
  if (item?.preview) URL.revokeObjectURL(item.preview)
  files.value.splice(idx, 1)
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes}B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)}KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)}MB`
}

async function startAnalysis() {
  if (files.value.length === 0 || analyzing.value) return
  analyzing.value = true
  errorMsg.value = ''
  results.value = []

  try {
    const formData = new FormData()
    for (const f of files.value) {
      formData.append('files[]', f.file)
    }
    const res = await api.post('/agent/ai-claim/ocr', formData)
    const items = res.data.data ?? []
    results.value = items
      .filter((item: { success?: boolean }) => item.success)
      .map((item: { fields?: OcrResult }) => item.fields as OcrResult)
  } catch (e: unknown) {
    const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message
    errorMsg.value = msg || 'AI 분석에 실패했습니다. 잠시 후 다시 시도해주세요.'
  } finally {
    analyzing.value = false
  }
}

function visibleFields(result: OcrResult): { key: string; label: string; value: string }[] {
  return Object.entries(FIELD_LABELS)
    .map(([key, label]) => ({
      key,
      label,
      value: (result as unknown as Record<string, string | null>)[key] ?? '-',
    }))
    .filter(f => f.value !== '-' && f.value !== '' && f.value !== null)
}

function docTypeBadgeClass(docType: string | null): string {
  switch (docType) {
    case '진단서': return 'bg-[#DC2626]'
    case '진료비영수증': return 'bg-[#2563EB]'
    case '통원확인서': return 'bg-[#059669]'
    case '입퇴원확인서': return 'bg-[#D97706]'
    default: return 'bg-[#6B7280]'
  }
}

function goToClaimForm() {
  router.push('/claims/new')
}

defineExpose({ fileInputRef })
</script>
