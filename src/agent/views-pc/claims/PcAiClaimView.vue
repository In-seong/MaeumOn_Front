<template>
  <div class="p-6 max-w-[900px] mx-auto">
    <!-- 상단 -->
    <div class="flex items-center gap-3 mb-6">
      <button
        class="w-9 h-9 flex items-center justify-center rounded-full hover:bg-[#F0F0F0] transition-colors"
        @click="router.back()"
      >
        <svg class="w-5 h-5 text-[#555]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <h1 class="text-[22px] font-bold text-[#222]">AI 간편 청구</h1>
      <span class="px-2.5 py-1 bg-[#7C3AED] text-white text-[11px] font-bold rounded-full">Beta</span>
    </div>

    <!-- 설명 카드 -->
    <div class="bg-white rounded-[16px] p-6 mb-5 shadow-[0_0_10px_rgba(0,0,0,0.05)]">
      <p class="text-[14px] text-[#666] leading-[1.7] mb-5">
        의료 서류(진단서, 영수증 등)를 업로드하면 AI가 자동으로 내용을 분석하여 청구서 양식을 채워드립니다.
      </p>

      <!-- 3단계 -->
      <div class="flex items-center justify-center gap-6">
        <div class="flex items-center gap-3">
          <div class="w-11 h-11 bg-[#FFF3ED] rounded-full flex items-center justify-center">
            <svg class="w-5 h-5 text-[#FF6B2D]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <span class="text-[13px] font-medium text-[#555]">서류 업로드</span>
        </div>
        <svg class="w-5 h-5 text-[#CCC]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
        </svg>
        <div class="flex items-center gap-3">
          <div class="w-11 h-11 bg-[#F3EEFF] rounded-full flex items-center justify-center">
            <svg class="w-5 h-5 text-[#7C3AED]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714a2.25 2.25 0 00.659 1.591L19 14.5M14.25 3.104c.251.023.501.05.75.082M19 14.5l-2.47 2.47a2.25 2.25 0 01-1.591.659H9.061a2.25 2.25 0 01-1.591-.659L5 14.5m14 0V17a2.25 2.25 0 01-2.25 2.25H7.25A2.25 2.25 0 015 17v-2.5" />
            </svg>
          </div>
          <span class="text-[13px] font-medium text-[#555]">AI 분석</span>
        </div>
        <svg class="w-5 h-5 text-[#CCC]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
        </svg>
        <div class="flex items-center gap-3">
          <div class="w-11 h-11 bg-[#ECFDF5] rounded-full flex items-center justify-center">
            <svg class="w-5 h-5 text-[#10B981]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <span class="text-[13px] font-medium text-[#555]">청구서 완성</span>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-2 gap-5">
      <!-- 좌측: 업로드 -->
      <div class="bg-white rounded-[16px] p-5 shadow-[0_0_10px_rgba(0,0,0,0.05)]">
        <h3 class="text-[15px] font-semibold text-[#333] mb-4">서류 업로드</h3>

        <label
          class="flex flex-col items-center justify-center w-full h-[180px] border-2 border-dashed rounded-[12px] cursor-pointer transition-colors"
          :class="isDragging
            ? 'border-[#7C3AED] bg-[#F9F5FF]'
            : 'border-[#DDD] hover:border-[#7C3AED]'"
          @dragover.prevent="isDragging = true"
          @dragleave.prevent="isDragging = false"
          @drop.prevent="handleDrop"
        >
          <svg class="w-10 h-10 text-[#BBB] mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
          </svg>
          <span class="text-[14px] text-[#888]">파일을 드래그하거나 클릭하여 업로드</span>
          <span class="text-[12px] text-[#BBB] mt-1">JPG, PNG, WebP, PDF (최대 10장, 각 10MB)</span>
          <input
            ref="fileInputRef"
            type="file"
            class="hidden"
            accept="image/jpeg,image/png,image/webp,application/pdf"
            multiple
            @change="handleFileSelect"
          />
        </label>

        <!-- 파일 목록 -->
        <div v-if="files.length > 0" class="mt-4 flex flex-col gap-2">
          <div
            v-for="(file, idx) in files"
            :key="idx"
            class="flex items-center gap-3 p-3 bg-[#F8F8F8] rounded-[10px] group"
          >
            <div class="w-11 h-11 rounded-[8px] overflow-hidden bg-[#EEE] flex-shrink-0">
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
              class="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full text-[#CCC] hover:text-[#E53E3E] hover:bg-[#FEF2F2] transition-colors opacity-0 group-hover:opacity-100"
              @click="removeFile(idx)"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <!-- 분석 버튼 -->
        <button
          type="button"
          class="w-full mt-4 py-3 rounded-[12px] text-[14px] font-semibold transition-all"
          :class="files.length > 0 && !analyzing
            ? 'bg-[#7C3AED] text-white hover:bg-[#6D28D9]'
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

        <!-- 에러 -->
        <div v-if="errorMsg" class="mt-3 bg-[#FEF2F2] border border-[#FECACA] rounded-[12px] p-3">
          <p class="text-[13px] text-[#DC2626]">{{ errorMsg }}</p>
        </div>
      </div>

      <!-- 우측: 결과 -->
      <div>
        <div v-if="results.length === 0" class="bg-white rounded-[16px] p-10 shadow-[0_0_10px_rgba(0,0,0,0.05)] flex flex-col items-center justify-center min-h-[300px]">
          <svg class="w-16 h-16 text-[#E0E0E0] mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714a2.25 2.25 0 00.659 1.591L19 14.5M14.25 3.104c.251.023.501.05.75.082M19 14.5l-2.47 2.47a2.25 2.25 0 01-1.591.659H9.061a2.25 2.25 0 01-1.591-.659L5 14.5m14 0V17a2.25 2.25 0 01-2.25 2.25H7.25A2.25 2.25 0 015 17v-2.5" />
          </svg>
          <p class="text-[15px] text-[#BBB]">서류를 업로드하고 분석을 시작하세요</p>
          <p class="text-[12px] text-[#DDD] mt-1">AI가 서류를 읽어 필요한 정보를 추출합니다</p>
        </div>

        <div v-else class="flex flex-col gap-4">
          <h3 class="text-[15px] font-semibold text-[#333]">분석 결과</h3>

          <div
            v-for="(result, idx) in results"
            :key="idx"
            class="bg-white rounded-[16px] p-5 shadow-[0_0_10px_rgba(0,0,0,0.05)]"
          >
            <div class="flex items-center gap-2 mb-4">
              <span class="text-[14px] font-medium text-[#333]">{{ files[idx]?.name ?? `파일 ${idx + 1}` }}</span>
              <span
                class="px-2 py-0.5 text-[10px] font-bold rounded-full text-white"
                :class="docTypeBadgeClass(result.document_type)"
              >
                {{ result.document_type ?? '기타' }}
              </span>
            </div>

            <div class="grid grid-cols-2 gap-x-6 gap-y-2">
              <div v-for="field in visibleFields(result)" :key="field.key" class="flex items-baseline gap-2">
                <span class="text-[12px] text-[#999] whitespace-nowrap">{{ field.label }}</span>
                <span class="text-[13px] text-[#333] font-medium">{{ field.value }}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            class="w-full py-3.5 bg-[#FF6B2D] text-white rounded-[12px] text-[15px] font-semibold hover:bg-[#E56D1E] transition-colors"
            @click="goToClaimForm"
          >
            이 정보로 청구서 작성
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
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

function handleDrop(e: DragEvent) {
  isDragging.value = false
  if (!e.dataTransfer?.files) return
  addFiles(Array.from(e.dataTransfer.files))
}

function addFiles(newFiles: File[]) {
  const remaining = 10 - files.value.length
  const allowed = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
  const toAdd = newFiles.filter(f => allowed.includes(f.type)).slice(0, remaining)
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
