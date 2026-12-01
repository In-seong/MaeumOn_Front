<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { fetchPartners, createPartner, updatePartner, deletePartner } from '../../services/adminApi'
import type { AdminPartner } from '../../types'

const partners = ref<AdminPartner[]>([])
const loading = ref(false)
const showForm = ref(false)
const editingId = ref<number | null>(null)
const saving = ref(false)

const form = ref({
  name: '',
  contact_name: '',
  contact_phone: '',
  callback_phone: '',
  is_active: true,
})

onMounted(() => loadPartners())

async function loadPartners() {
  loading.value = true
  try {
    const res = await fetchPartners()
    partners.value = res.data.data
  } catch {
    partners.value = []
  } finally {
    loading.value = false
  }
}

function openAdd() {
  editingId.value = null
  form.value = { name: '', contact_name: '', contact_phone: '', callback_phone: '', is_active: true }
  showForm.value = true
}

function openEdit(p: AdminPartner) {
  editingId.value = p.partner_id
  form.value = {
    name: p.name,
    contact_name: p.contact_name ?? '',
    contact_phone: p.contact_phone ?? '',
    callback_phone: p.callback_phone ?? '',
    is_active: p.is_active,
  }
  showForm.value = true
}

async function handleSave() {
  if (!form.value.name.trim() || saving.value) return
  saving.value = true
  try {
    const data: Record<string, unknown> = { ...form.value }
    if (editingId.value) {
      await updatePartner(editingId.value, data)
    } else {
      await createPartner(data)
    }
    showForm.value = false
    await loadPartners()
  } catch {
    // silent
  } finally {
    saving.value = false
  }
}

async function handleDelete(p: AdminPartner) {
  if (!confirm(`"${p.name}" 협력업체를 삭제하시겠습니까?`)) return
  try {
    await deletePartner(p.partner_id)
    await loadPartners()
  } catch {
    // silent
  }
}
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-[20px] font-bold text-[#333]">협력업체 관리</h1>
      <button
        class="px-4 py-2 bg-[#FF6B2D] text-white text-[14px] font-medium rounded-lg hover:bg-[#E5601F] transition-colors"
        @click="openAdd"
      >
        + 협력업체 추가
      </button>
    </div>

    <!-- 등록/수정 폼 -->
    <div v-if="showForm" class="bg-white rounded-xl border border-[#E8E8E8] p-5 mb-6">
      <h2 class="text-[16px] font-bold text-[#333] mb-4">{{ editingId ? '협력업체 수정' : '협력업체 추가' }}</h2>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="text-[13px] font-medium text-[#555] mb-1 block">업체명 *</label>
          <input v-model="form.name" type="text" class="w-full border border-[#DDD] rounded-lg px-3 py-2 text-[14px] focus:border-[#FF6B2D] outline-none" placeholder="업체명" />
        </div>
        <div>
          <label class="text-[13px] font-medium text-[#555] mb-1 block">담당자명</label>
          <input v-model="form.contact_name" type="text" class="w-full border border-[#DDD] rounded-lg px-3 py-2 text-[14px] focus:border-[#FF6B2D] outline-none" placeholder="담당자명" />
        </div>
        <div>
          <label class="text-[13px] font-medium text-[#555] mb-1 block">담당자 연락처</label>
          <input v-model="form.contact_phone" type="tel" class="w-full border border-[#DDD] rounded-lg px-3 py-2 text-[14px] focus:border-[#FF6B2D] outline-none" placeholder="010-0000-0000" />
        </div>
        <div>
          <label class="text-[13px] font-medium text-[#555] mb-1 block">콜백 전화번호</label>
          <input v-model="form.callback_phone" type="tel" class="w-full border border-[#DDD] rounded-lg px-3 py-2 text-[14px] focus:border-[#FF6B2D] outline-none" placeholder="상담 완료 후 연결할 전화번호" />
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
        <button class="px-4 py-2 bg-[#FF6B2D] text-white text-[14px] font-medium rounded-lg hover:bg-[#E5601F] disabled:opacity-50" :disabled="saving || !form.name.trim()" @click="handleSave">
          {{ saving ? '저장 중...' : (editingId ? '수정' : '추가') }}
        </button>
        <button class="px-4 py-2 bg-[#F0F0F0] text-[#555] text-[14px] font-medium rounded-lg hover:bg-[#E0E0E0]" @click="showForm = false">취소</button>
      </div>
    </div>

    <!-- 목록 -->
    <div class="bg-white rounded-xl border border-[#E8E8E8] overflow-hidden">
      <div v-if="loading" class="p-10 text-center text-[#999]">로딩 중...</div>
      <div v-else-if="partners.length === 0" class="p-10 text-center text-[#999]">등록된 협력업체가 없습니다</div>
      <table v-else class="w-full text-[14px]">
        <thead>
          <tr class="bg-[#FAFAFA] border-b border-[#E8E8E8]">
            <th class="text-left px-4 py-3 font-medium text-[#777]">ID</th>
            <th class="text-left px-4 py-3 font-medium text-[#777]">업체명</th>
            <th class="text-left px-4 py-3 font-medium text-[#777]">담당자</th>
            <th class="text-left px-4 py-3 font-medium text-[#777]">콜백번호</th>
            <th class="text-center px-4 py-3 font-medium text-[#777]">배너</th>
            <th class="text-center px-4 py-3 font-medium text-[#777]">신청건</th>
            <th class="text-center px-4 py-3 font-medium text-[#777]">상태</th>
            <th class="text-center px-4 py-3 font-medium text-[#777]">관리</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="p in partners" :key="p.partner_id" class="border-b border-[#F0F0F0] hover:bg-[#FAFAFA]">
            <td class="px-4 py-3 text-[#999]">{{ p.partner_id }}</td>
            <td class="px-4 py-3 font-medium text-[#333]">{{ p.name }}</td>
            <td class="px-4 py-3 text-[#555]">
              <span v-if="p.contact_name">{{ p.contact_name }}</span>
              <span v-if="p.contact_phone" class="text-[#999] ml-1">{{ p.contact_phone }}</span>
              <span v-if="!p.contact_name && !p.contact_phone" class="text-[#CCC]">-</span>
            </td>
            <td class="px-4 py-3 text-[#555]">{{ p.callback_phone || '-' }}</td>
            <td class="px-4 py-3 text-center">{{ p.banners_count ?? 0 }}</td>
            <td class="px-4 py-3 text-center">{{ p.submissions_count ?? 0 }}</td>
            <td class="px-4 py-3 text-center">
              <span :class="p.is_active ? 'text-green-600 bg-green-50' : 'text-[#999] bg-[#F0F0F0]'" class="px-2 py-0.5 rounded-full text-[12px] font-medium">
                {{ p.is_active ? '활성' : '비활성' }}
              </span>
            </td>
            <td class="px-4 py-3 text-center">
              <div class="flex items-center justify-center gap-1">
                <button class="p-1.5 hover:bg-[#F0F0F0] rounded-lg text-[#777] hover:text-[#333]" title="수정" @click="openEdit(p)">
                  <span class="material-symbols-outlined text-[18px]">edit</span>
                </button>
                <button class="p-1.5 hover:bg-red-50 rounded-lg text-[#777] hover:text-red-500" title="삭제" @click="handleDelete(p)">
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
