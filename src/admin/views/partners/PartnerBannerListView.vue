<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import Cropper from 'cropperjs'
import 'cropperjs/dist/cropper.css'
import {
  fetchPartners, fetchPartnerBanners,
  createPartnerBanner, updatePartnerBanner, deletePartnerBanner,
} from '../../services/adminApi'
import type { AdminPartner, AdminPartnerBanner } from '../../types'
import { useAuthStore } from '../../stores/authStore'

const authStore = useAuthStore()
const isPartner = computed(() => authStore.user?.admin?.admin_role === 'PARTNER')

const CROP_WIDTH = 720
const CROP_HEIGHT = 320
const ASPECT = CROP_WIDTH / CROP_HEIGHT

const partners = ref<AdminPartner[]>([])
const banners = ref<AdminPartnerBanner[]>([])
const loading = ref(false)
const showForm = ref(false)
const editingId = ref<number | null>(null)
const saving = ref(false)
const filterPartnerId = ref<number | ''>('')

const form = ref({
  partner_id: '' as number | '',
  title: '',
  sort_order: 0,
  is_active: true,
  start_date: '',
  end_date: '',
})

const croppedFile = ref<File | null>(null)
const croppedPreview = ref<string | null>(null)
const existingPreview = ref<string | null>(null)

const showCropper = ref(false)
const cropImgRef = ref<HTMLImageElement>()
const rawImageUrl = ref('')
let cropperInstance: Cropper | null = null

onMounted(async () => {
  await loadPartners()
  await loadBanners()
})

async function loadPartners() {
  try {
    const res = await fetchPartners()
    partners.value = res.data.data
  } catch { /* silent */ }
}

async function loadBanners() {
  loading.value = true
  try {
    const params: Record<string, unknown> = {}
    if (filterPartnerId.value) params.partner_id = filterPartnerId.value
    const res = await fetchPartnerBanners(params)
    banners.value = res.data.data
  } catch {
    banners.value = []
  } finally {
    loading.value = false
  }
}

function openAdd() {
  editingId.value = null
  form.value = { partner_id: '', title: '', sort_order: 0, is_active: true, start_date: '', end_date: '' }
  croppedFile.value = null
  croppedPreview.value = null
  existingPreview.value = null
  showForm.value = true
}

function openEdit(b: AdminPartnerBanner) {
  editingId.value = b.partner_banner_id
  form.value = {
    partner_id: b.partner_id,
    title: b.title,
    sort_order: b.sort_order,
    is_active: b.is_active,
    start_date: b.start_date ?? '',
    end_date: b.end_date ?? '',
  }
  croppedFile.value = null
  croppedPreview.value = null
  existingPreview.value = b.image_url
  showForm.value = true
}

function onFileChange(e: Event) {
  const target = e.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return
  rawImageUrl.value = URL.createObjectURL(file)
  showCropper.value = true
  nextTick(() => initCropper())
}

function initCropper() {
  if (cropperInstance) { cropperInstance.destroy(); cropperInstance = null }
  if (!cropImgRef.value) return
  cropperInstance = new Cropper(cropImgRef.value, {
    aspectRatio: ASPECT,
    viewMode: 1,
    autoCropArea: 1,
    responsive: true,
  })
}

function applyCrop() {
  if (!cropperInstance) return
  const canvas = cropperInstance.getCroppedCanvas({ width: CROP_WIDTH, height: CROP_HEIGHT })
  canvas.toBlob(blob => {
    if (!blob) return
    croppedFile.value = new File([blob], 'partner-banner.jpg', { type: 'image/jpeg' })
    croppedPreview.value = canvas.toDataURL('image/jpeg')
    showCropper.value = false
    cropperInstance?.destroy()
    cropperInstance = null
  }, 'image/jpeg', 0.9)
}

function cancelCrop() {
  showCropper.value = false
  cropperInstance?.destroy()
  cropperInstance = null
}

async function handleSave() {
  if (!form.value.title.trim() || saving.value) return
  if (!isPartner.value && !form.value.partner_id) return
  if (!editingId.value && !croppedFile.value) return
  saving.value = true
  try {
    const fd = new FormData()
    if (form.value.partner_id) fd.append('partner_id', String(form.value.partner_id))
    fd.append('title', form.value.title)
    fd.append('sort_order', String(form.value.sort_order))
    fd.append('is_active', form.value.is_active ? '1' : '0')
    if (form.value.start_date) fd.append('start_date', form.value.start_date)
    if (form.value.end_date) fd.append('end_date', form.value.end_date)
    if (croppedFile.value) fd.append('image', croppedFile.value)
    if (editingId.value) {
      fd.append('_method', 'PUT')
      await updatePartnerBanner(editingId.value, fd)
    } else {
      await createPartnerBanner(fd)
    }
    showForm.value = false
    await loadBanners()
  } catch {
    // silent
  } finally {
    saving.value = false
  }
}

async function handleDelete(b: AdminPartnerBanner) {
  if (!confirm(`"${b.title}" 배너를 삭제하시겠습니까?`)) return
  try {
    await deletePartnerBanner(b.partner_banner_id)
    await loadBanners()
  } catch { /* silent */ }
}

function formatDate(d: string | null): string {
  if (!d) return '-'
  return d.slice(0, 10)
}
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-[20px] font-bold text-[#333]">협력업체 배너 관리</h1>
      <button
        class="px-4 py-2 bg-[#FF6B2D] text-white text-[14px] font-medium rounded-lg hover:bg-[#E5601F] transition-colors"
        @click="openAdd"
      >
        + 배너 추가
      </button>
    </div>

    <!-- 필터 (PARTNER 역할이면 숨김) -->
    <div v-if="!isPartner" class="flex items-center gap-3 mb-4">
      <select v-model="filterPartnerId" class="border border-[#DDD] rounded-lg px-3 py-2 text-[14px] outline-none focus:border-[#FF6B2D]" @change="loadBanners()">
        <option value="">전체 업체</option>
        <option v-for="p in partners" :key="p.partner_id" :value="p.partner_id">{{ p.name }}</option>
      </select>
    </div>

    <!-- 크롭 모달 -->
    <div v-if="showCropper" class="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div class="bg-white rounded-xl p-5 max-w-[700px] w-full">
        <h3 class="text-[16px] font-bold mb-3">이미지 크롭 (720x320)</h3>
        <div class="max-h-[400px] overflow-hidden">
          <img ref="cropImgRef" :src="rawImageUrl" class="max-w-full" />
        </div>
        <div class="flex gap-2 mt-4 justify-end">
          <button class="px-4 py-2 bg-[#F0F0F0] text-[#555] rounded-lg" @click="cancelCrop">취소</button>
          <button class="px-4 py-2 bg-[#FF6B2D] text-white rounded-lg" @click="applyCrop">적용</button>
        </div>
      </div>
    </div>

    <!-- 등록/수정 폼 -->
    <div v-if="showForm" class="bg-white rounded-xl border border-[#E8E8E8] p-5 mb-6">
      <h2 class="text-[16px] font-bold text-[#333] mb-4">{{ editingId ? '배너 수정' : '배너 추가' }}</h2>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div v-if="!isPartner">
          <label class="text-[13px] font-medium text-[#555] mb-1 block">협력업체 *</label>
          <select v-model="form.partner_id" class="w-full border border-[#DDD] rounded-lg px-3 py-2 text-[14px] outline-none focus:border-[#FF6B2D]">
            <option value="" disabled>선택</option>
            <option v-for="p in partners" :key="p.partner_id" :value="p.partner_id">{{ p.name }}</option>
          </select>
        </div>
        <div>
          <label class="text-[13px] font-medium text-[#555] mb-1 block">배너 제목 *</label>
          <input v-model="form.title" type="text" class="w-full border border-[#DDD] rounded-lg px-3 py-2 text-[14px] focus:border-[#FF6B2D] outline-none" />
        </div>
        <div>
          <label class="text-[13px] font-medium text-[#555] mb-1 block">이미지 {{ editingId ? '' : '*' }}</label>
          <input type="file" accept="image/*" class="w-full text-[14px]" @change="onFileChange" />
          <div v-if="croppedPreview || existingPreview" class="mt-2">
            <img :src="croppedPreview || existingPreview!" class="h-20 rounded-lg border border-[#E8E8E8]" />
          </div>
        </div>
        <div>
          <label class="text-[13px] font-medium text-[#555] mb-1 block">정렬순서</label>
          <input v-model.number="form.sort_order" type="number" class="w-full border border-[#DDD] rounded-lg px-3 py-2 text-[14px] focus:border-[#FF6B2D] outline-none" />
        </div>
        <div>
          <label class="text-[13px] font-medium text-[#555] mb-1 block">시작일</label>
          <input v-model="form.start_date" type="date" class="w-full border border-[#DDD] rounded-lg px-3 py-2 text-[14px] focus:border-[#FF6B2D] outline-none" />
        </div>
        <div>
          <label class="text-[13px] font-medium text-[#555] mb-1 block">종료일</label>
          <input v-model="form.end_date" type="date" class="w-full border border-[#DDD] rounded-lg px-3 py-2 text-[14px] focus:border-[#FF6B2D] outline-none" />
        </div>
        <div class="flex items-center gap-2">
          <label class="text-[13px] font-medium text-[#555]">활성 상태</label>
          <button
            type="button"
            class="w-11 h-6 rounded-full transition-colors relative flex-shrink-0"
            :class="form.is_active ? 'bg-[#FF6B2D]' : 'bg-[#CCC]'"
            @click="form.is_active = !form.is_active"
          >
            <span class="absolute top-[2px] left-[2px] w-5 h-5 bg-white rounded-full shadow transition-transform" :class="form.is_active ? 'translate-x-5' : 'translate-x-0'" />
          </button>
        </div>
      </div>
      <div class="flex gap-2 mt-5">
        <button
          class="px-4 py-2 bg-[#FF6B2D] text-white text-[14px] font-medium rounded-lg hover:bg-[#E5601F] disabled:opacity-50"
          :disabled="saving || !form.title.trim() || (!isPartner && !form.partner_id) || (!editingId && !croppedFile)"
          @click="handleSave"
        >
          {{ saving ? '저장 중...' : (editingId ? '수정' : '추가') }}
        </button>
        <button class="px-4 py-2 bg-[#F0F0F0] text-[#555] text-[14px] font-medium rounded-lg hover:bg-[#E0E0E0]" @click="showForm = false">취소</button>
      </div>
    </div>

    <!-- 목록 -->
    <div class="bg-white rounded-xl border border-[#E8E8E8] overflow-hidden">
      <div v-if="loading" class="p-10 text-center text-[#999]">로딩 중...</div>
      <div v-else-if="banners.length === 0" class="p-10 text-center text-[#999]">등록된 배너가 없습니다</div>
      <table v-else class="w-full text-[14px]">
        <thead>
          <tr class="bg-[#FAFAFA] border-b border-[#E8E8E8]">
            <th class="text-left px-4 py-3 font-medium text-[#777]">ID</th>
            <th class="text-left px-4 py-3 font-medium text-[#777]">미리보기</th>
            <th class="text-left px-4 py-3 font-medium text-[#777]">제목</th>
            <th class="text-left px-4 py-3 font-medium text-[#777]">협력업체</th>
            <th class="text-center px-4 py-3 font-medium text-[#777]">순서</th>
            <th class="text-center px-4 py-3 font-medium text-[#777]">기간</th>
            <th class="text-center px-4 py-3 font-medium text-[#777]">신청건</th>
            <th class="text-center px-4 py-3 font-medium text-[#777]">상태</th>
            <th class="text-center px-4 py-3 font-medium text-[#777]">관리</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="b in banners" :key="b.partner_banner_id" class="border-b border-[#F0F0F0] hover:bg-[#FAFAFA]">
            <td class="px-4 py-3 text-[#999]">{{ b.partner_banner_id }}</td>
            <td class="px-4 py-2">
              <img v-if="b.image_url" :src="b.image_url" class="h-10 rounded border border-[#E8E8E8]" />
              <span v-else class="text-[#CCC]">-</span>
            </td>
            <td class="px-4 py-3 font-medium text-[#333]">{{ b.title }}</td>
            <td class="px-4 py-3 text-[#555]">{{ b.partner?.name ?? '-' }}</td>
            <td class="px-4 py-3 text-center text-[#555]">{{ b.sort_order }}</td>
            <td class="px-4 py-3 text-center text-[#555] text-[13px]">
              {{ formatDate(b.start_date) }} ~ {{ formatDate(b.end_date) }}
            </td>
            <td class="px-4 py-3 text-center">{{ b.submissions_count ?? 0 }}</td>
            <td class="px-4 py-3 text-center">
              <span :class="b.is_active ? 'text-green-600 bg-green-50' : 'text-[#999] bg-[#F0F0F0]'" class="px-2 py-0.5 rounded-full text-[12px] font-medium">
                {{ b.is_active ? '활성' : '비활성' }}
              </span>
            </td>
            <td class="px-4 py-3 text-center">
              <div class="flex items-center justify-center gap-1">
                <button class="p-1.5 hover:bg-[#F0F0F0] rounded-lg text-[#777] hover:text-[#333]" title="수정" @click="openEdit(b)">
                  <span class="material-symbols-outlined text-[18px]">edit</span>
                </button>
                <button class="p-1.5 hover:bg-red-50 rounded-lg text-[#777] hover:text-red-500" title="삭제" @click="handleDelete(b)">
                  <span class="material-symbols-outlined text-[18px]">delete</span>
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
