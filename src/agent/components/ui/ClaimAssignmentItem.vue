<template>
  <div class="bg-white rounded-[16px] shadow-[0_0_10px_rgba(0,0,0,0.1)] p-4">
    <!-- Header -->
    <div class="flex items-start justify-between mb-2">
      <div class="flex-1">
        <p class="text-[15px] font-semibold text-[#333]">{{ assignment.name }}</p>
        <p class="text-[13px] text-[#888] mt-0.5">{{ assignment.phone }}</p>
      </div>
      <div class="flex items-center gap-1.5 shrink-0">
        <span
          v-if="assignment.source_type"
          :class="assignment.source_type === 'resident'
            ? 'bg-[#E8F5E9] text-[#2E7D32]'
            : 'bg-[#E3F2FD] text-[#1565C0]'"
          class="text-[11px] px-2 py-0.5 rounded-full font-medium"
        >
          {{ assignment.source_type === 'resident' ? '상주' : '배분' }}
        </span>
        <span class="text-[12px] text-white bg-[#FF6B2D] px-2 py-0.5 rounded-full font-medium">
          청구배정
        </span>
      </div>
    </div>

    <!-- Hospital -->
    <div v-if="assignment.hospital?.hospital_name" class="flex items-center gap-2 text-[12px] text-[#999] mt-2">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#999" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M3 21h18" /><path d="M5 21V7l8-4v18" /><path d="M19 21V11l-6-4" />
        <path d="M9 9h1" /><path d="M9 13h1" /><path d="M9 17h1" />
      </svg>
      <span>{{ assignment.hospital.hospital_name }}</span>
    </div>

    <!-- Date -->
    <div class="flex items-center gap-2 text-[12px] text-[#999] mt-2">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#999" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
        <line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
      </svg>
      <span>{{ formatDate(assignment.created_at) }}</span>
    </div>

    <!-- Memo -->
    <p v-if="assignment.memo" class="text-[12px] text-[#666] mt-2 line-clamp-2">{{ assignment.memo }}</p>

    <!-- Collapsible Files Section -->
    <div v-if="assignment.files && assignment.files.length > 0" class="mt-3">
      <button
        class="w-full flex items-center justify-between py-2.5 border-t border-[#F0F0F0]"
        @click="filesOpen = !filesOpen"
      >
        <span class="text-[13px] text-[#555] font-medium flex items-center gap-1.5">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#999" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48" />
          </svg>
          첨부파일 ({{ assignment.files.length }})
        </span>
        <svg
          :class="filesOpen ? 'rotate-180' : ''"
          class="transition-transform duration-200"
          width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#999" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      <div v-if="filesOpen">
        <!-- Image Slider -->
        <div
          v-if="imageFiles.length > 0"
          class="relative overflow-hidden rounded-[12px] bg-[#F5F5F5] mb-3"
        >
          <div
            ref="sliderRef"
            class="relative overflow-hidden"
            style="aspect-ratio: 4/3;"
            @touchstart="onTouchStart"
            @touchmove="onTouchMove"
            @touchend="onTouchEnd"
          >
            <div
              class="flex h-full transition-transform duration-300 ease-out"
              :style="{ transform: `translateX(calc(-${currentSlide * 100}% + ${swipeOffset}px))` }"
            >
              <div
                v-for="img in imageFiles"
                :key="img.file_id"
                class="w-full h-full flex-shrink-0 flex items-center justify-center"
              >
                <img
                  :src="img.file_download_url ?? ''"
                  :alt="img.file_name"
                  class="max-w-full max-h-full object-contain"
                />
              </div>
            </div>
          </div>

          <!-- Slide indicators + counter -->
          <div v-if="imageFiles.length > 1" class="flex items-center justify-center gap-1.5 py-2">
            <button
              v-for="(_, i) in imageFiles"
              :key="i"
              :class="i === currentSlide ? 'bg-[#FF6B2D] w-4' : 'bg-[#DDD] w-1.5'"
              class="h-1.5 rounded-full transition-all duration-200"
              @click="currentSlide = i"
            />
          </div>

          <!-- File name overlay -->
          <div class="px-3 pb-2 flex items-center justify-between">
            <span class="text-[11px] text-[#999] truncate flex-1">
              {{ imageFiles[currentSlide]?.file_name }}
            </span>
            <button
              class="ml-2 p-1.5 rounded-full bg-[#FF6B2D] active:bg-[#E56A15] transition-colors"
              @click="downloadFile(imageFiles[currentSlide])"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                <polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
              </svg>
            </button>
          </div>
        </div>

        <!-- Non-image file list -->
        <div v-if="nonImageFiles.length > 0" class="flex flex-col gap-2 mb-3">
          <div
            v-for="file in nonImageFiles"
            :key="file.file_id"
            class="flex items-center gap-2 px-3 py-2.5 bg-[#F9F9F9] rounded-[10px]"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#999" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
            <span class="text-[12px] text-[#555] truncate flex-1">{{ file.file_name }}</span>
            <span class="text-[11px] text-[#BBB] flex-shrink-0">{{ formatFileSize(file.file_size) }}</span>
            <button
              class="p-1 rounded-full active:bg-[#EEE] transition-colors"
              @click="downloadFile(file)"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#FF6B2D" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                <polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
              </svg>
            </button>
          </div>
        </div>

        <!-- Bulk download -->
        <button
          v-if="assignment.files.length > 1"
          class="w-full py-2.5 bg-[#FFF3ED] text-[#FF6B2D] text-[13px] font-medium rounded-[10px] active:bg-[#FFE8D9] transition-colors disabled:opacity-50"
          :disabled="downloading"
          @click="downloadAll"
        >
          {{ downloading ? '다운로드 중...' : `전체 다운로드 (${assignment.files.length}개)` }}
        </button>
      </div>
    </div>

    <!-- Error message -->
    <div v-if="errorMessage" class="mt-3 px-3 py-2 bg-[#FFF0F0] border border-[#FFD0D0] rounded-[10px]">
      <p class="text-[12px] text-[#D32F2F]">{{ errorMessage }}</p>
    </div>

    <!-- Action buttons -->
    <div class="mt-3 flex flex-col gap-2">
      <!-- Register as Customer -->
      <button
        v-if="!registered"
        class="w-full py-2.5 text-[13px] font-semibold rounded-[12px] active:scale-[0.98] transition-transform"
        :class="registering ? 'bg-[#FFB380] text-white' : 'bg-[#FF6B2D] text-white'"
        :disabled="registering"
        @click="registerCustomer"
      >
        {{ registering ? '등록 중...' : '내 고객으로 등록하기' }}
      </button>
      <button
        v-else
        class="w-full py-2.5 bg-[#F0F7F0] text-[#2E7D32] text-[13px] font-semibold rounded-[12px] text-center flex items-center justify-center gap-1.5 active:scale-[0.98] transition-transform"
        @click="router.push({ name: 'customer-detail', params: { id: registeredCustomerId } })"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#2E7D32" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
        고객 정보 보기
      </button>

      <!-- Direct claim button -->
      <button
        class="w-full py-2.5 text-[13px] font-semibold rounded-[12px] active:scale-[0.98] transition-transform border-2 border-[#FF6B2D] text-[#FF6B2D] bg-white disabled:opacity-50"
        :disabled="claimNavigating"
        @click="goToClaim"
      >
        {{ claimNavigating ? '이동 중...' : '바로 보험 청구 하기' }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import api from '@shared/api'
import type { ClaimAssignment, ClaimRequestFile } from '../../types'
import { createCustomer, createMemo } from '../../services/agentApi'

const props = defineProps<{
  assignment: ClaimAssignment
}>()

const emit = defineEmits<{
  customerRegistered: [requestId: number]
}>()

const router = useRouter()

function formatDate(raw: string): string {
  const d = new Date(raw)
  if (isNaN(d.getTime())) return raw
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

const IMAGE_EXTS = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'svg']

function isImage(file: ClaimRequestFile): boolean {
  const ext = file.file_name.split('.').pop()?.toLowerCase() ?? ''
  return IMAGE_EXTS.includes(ext)
}

const imageFiles = computed(() => props.assignment.files?.filter(isImage) ?? [])
const nonImageFiles = computed(() => props.assignment.files?.filter(f => !isImage(f)) ?? [])

const filesOpen = ref(false)
const currentSlide = ref(0)
const registered = ref(props.assignment.is_registered ?? false)
const registeredCustomerId = ref(props.assignment.registered_customer_id ?? '')
const registering = ref(false)
const claimNavigating = ref(false)
const errorMessage = ref('')

// Touch swipe
const touchStartX = ref(0)
const swipeOffset = ref(0)
const isSwiping = ref(false)

function onTouchStart(e: TouchEvent) {
  const touch = e.touches[0]
  if (!touch) return
  touchStartX.value = touch.clientX
  swipeOffset.value = 0
  isSwiping.value = true
}

function onTouchMove(e: TouchEvent) {
  if (!isSwiping.value) return
  const touch = e.touches[0]
  if (!touch) return
  const diff = touch.clientX - touchStartX.value
  const atStart = currentSlide.value === 0 && diff > 0
  const atEnd = currentSlide.value === imageFiles.value.length - 1 && diff < 0
  swipeOffset.value = (atStart || atEnd) ? diff * 0.3 : diff
}

function onTouchEnd() {
  if (!isSwiping.value) return
  isSwiping.value = false
  const threshold = 50
  if (swipeOffset.value < -threshold && currentSlide.value < imageFiles.value.length - 1) {
    currentSlide.value++
  } else if (swipeOffset.value > threshold && currentSlide.value > 0) {
    currentSlide.value--
  }
  swipeOffset.value = 0
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(0) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

const downloading = ref(false)

function getMimeType(fileName: string): string {
  const ext = fileName.split('.').pop()?.toLowerCase() ?? ''
  const types: Record<string, string> = {
    jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png',
    gif: 'image/gif', webp: 'image/webp', bmp: 'image/bmp',
    svg: 'image/svg+xml', pdf: 'application/pdf',
  }
  return types[ext] ?? 'application/octet-stream'
}

async function fetchAsFile(file: ClaimRequestFile): Promise<File> {
  const res = await api.get(`/agent/claim-request-files/${file.file_id}/download`, {
    responseType: 'blob',
  })
  const blob = new Blob([res.data as BlobPart], { type: getMimeType(file.file_name) })
  return new File([blob], file.file_name, { type: blob.type })
}

async function shareFiles(files: File[]) {
  if (navigator.canShare && navigator.canShare({ files })) {
    await navigator.share({ files })
  } else {
    for (const f of files) {
      const url = URL.createObjectURL(f)
      const a = document.createElement('a')
      a.href = url
      a.download = f.name
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    }
  }
}

async function downloadFile(file: ClaimRequestFile | undefined) {
  if (!file) return
  try {
    const f = await fetchAsFile(file)
    await shareFiles([f])
  } catch {
    if (file.file_download_url) {
      window.open(file.file_download_url, '_blank')
    }
  }
}

async function downloadAll() {
  const files = props.assignment.files
  if (!files || downloading.value) return
  downloading.value = true
  try {
    const fetched = await Promise.all(files.map(f => fetchAsFile(f)))
    await shareFiles(fetched)
  } catch {
    // 개별 폴백
  } finally {
    downloading.value = false
  }
}

function buildMemoContent(): string {
  const a = props.assignment
  const date = a.created_at.split('T')[0] ?? a.created_at.slice(0, 10)
  const parts: string[] = []

  parts.push(`[청구 배정 DB배분]`)
  parts.push(`- 배정일: ${date}`)

  if (a.hospital?.hospital_name) {
    parts.push(`- 병원: ${a.hospital.hospital_name}`)
  }

  if (a.memo) {
    parts.push(`- 고객 메모: ${a.memo}`)
  }

  const fileCount = a.files?.length ?? 0
  if (fileCount > 0) {
    parts.push(`- 첨부파일: ${fileCount}장`)
  }

  return parts.join('\n')
}

async function buildMemoFormData(): Promise<FormData> {
  const fd = new FormData()
  fd.append('title', '청구 배정 DB배분 내역')
  fd.append('content', buildMemoContent())
  fd.append('memo_date', new Date().toISOString().split('T')[0] ?? '')

  const files = props.assignment.files
  if (files && files.length > 0) {
    const fetched = await Promise.all(files.map(f => fetchAsFile(f)))
    for (const file of fetched) {
      fd.append('files[]', file)
    }
  }
  return fd
}

async function registerCustomer() {
  registering.value = true
  errorMessage.value = ''
  try {
    const res = await createCustomer({
      name: props.assignment.name,
      phone: props.assignment.phone,
      acquisition_channel: '청구배정',
    })
    const customerId = res.data.data.customer_id

    const fd = await buildMemoFormData()
    await createMemo(customerId, fd)

    registered.value = true
    registeredCustomerId.value = customerId
    emit('customerRegistered', props.assignment.request_id)
  } catch (err: unknown) {
    const axiosErr = err as { response?: { status?: number; data?: { message?: string; existing_customer_id?: string } } }
    if (axiosErr.response?.status === 422 && axiosErr.response.data?.existing_customer_id) {
      registered.value = true
      registeredCustomerId.value = axiosErr.response.data.existing_customer_id
      errorMessage.value = ''
    } else {
      errorMessage.value = axiosErr.response?.data?.message ?? '고객 등록에 실패했습니다.'
    }
  } finally {
    registering.value = false
  }
}

async function goToClaim() {
  if (claimNavigating.value) return
  claimNavigating.value = true
  errorMessage.value = ''
  try {
    let customerId = registeredCustomerId.value
    if (!customerId) {
      const res = await createCustomer({
        name: props.assignment.name,
        phone: props.assignment.phone,
        acquisition_channel: '청구배정',
      })
      customerId = res.data.data.customer_id

      const fd = await buildMemoFormData()
      await createMemo(customerId, fd)

      registered.value = true
      registeredCustomerId.value = customerId
      emit('customerRegistered', props.assignment.request_id)
    }
    router.push({ name: 'agent-claim-select', query: { customerId, requestId: String(props.assignment.request_id) } })
  } catch (err: unknown) {
    const axiosErr = err as { response?: { status?: number; data?: { message?: string; existing_customer_id?: string } } }
    if (axiosErr.response?.status === 422 && axiosErr.response.data?.existing_customer_id) {
      const existingId = axiosErr.response.data.existing_customer_id
      registered.value = true
      registeredCustomerId.value = existingId
      errorMessage.value = ''
      router.push({ name: 'agent-claim-select', query: { customerId: existingId, requestId: String(props.assignment.request_id) } })
    } else {
      errorMessage.value = axiosErr.response?.data?.message ?? '처리에 실패했습니다.'
    }
  } finally {
    claimNavigating.value = false
  }
}
</script>
