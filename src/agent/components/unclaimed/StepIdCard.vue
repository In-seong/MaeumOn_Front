<template>
  <div class="space-y-5">
    <div class="text-center mb-2">
      <h3 class="text-[20px] font-bold text-[#222]">신분증 촬영</h3>
      <p class="text-[14px] text-[#888] mt-1">고객님의 신분증 앞면을 촬영해주세요</p>
    </div>

    <div class="bg-amber-50 rounded-[14px] p-4 flex items-start gap-3">
      <svg class="w-5 h-5 text-amber-500 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
      <p class="text-[13px] text-amber-700 leading-relaxed">주민등록번호 뒷자리가 보이지 않도록 <strong>앞면만</strong> 촬영해주세요.</p>
    </div>

    <!-- 업로드 영역 -->
    <div
      v-if="!previewUrl"
      class="bg-white rounded-[16px] border-2 border-dashed border-[#DDD] p-10 text-center cursor-pointer active:bg-[#FAFAFA] transition-colors shadow-sm"
      @click="triggerInput"
    >
      <div class="w-24 h-24 bg-[#F8F8F8] rounded-2xl flex items-center justify-center mx-auto mb-4">
        <svg class="w-12 h-12 text-[#CCC]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
      </div>
      <p class="text-[16px] text-[#666] font-bold">터치하여 신분증 촬영</p>
      <p class="text-[13px] text-[#BBB] mt-1.5">또는 갤러리에서 선택할 수 있습니다</p>
    </div>

    <!-- 미리보기 -->
    <div v-else class="bg-white rounded-[16px] border border-[#E8E8E8] p-5 shadow-sm">
      <img :src="previewUrl" alt="신분증" class="w-full rounded-[12px] object-contain max-h-[360px]" />
      <div class="flex gap-3 mt-4">
        <button
          class="flex-1 py-3.5 border-2 border-[#E0E0E0] text-[#888] text-[15px] font-medium rounded-[12px] active:bg-[#F8F8F8] transition-colors"
          @click="resetImage"
        >
          다시 촬영
        </button>
        <button
          class="flex-1 py-3.5 bg-[#FF6B2D] text-white text-[15px] font-bold rounded-[12px] active:scale-[0.98] transition-all disabled:opacity-40 shadow-sm"
          :disabled="uploading"
          @click="upload"
        >
          {{ uploading ? '업로드 중...' : '확인' }}
        </button>
      </div>
    </div>

    <!-- 업로드 완료 -->
    <div v-if="uploaded" class="bg-green-50 rounded-[14px] p-4 flex items-center gap-3">
      <svg class="w-5 h-5 text-[#34C759] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
      <p class="text-[14px] text-green-700 font-medium">신분증이 업로드되었습니다</p>
    </div>

    <input
      ref="fileInput"
      type="file"
      accept="image/*"
      capture="environment"
      class="hidden"
      @change="onFileChange"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { uploadUnclaimedIdCard } from '../../services/agentApi'

const props = defineProps<{
  sessionId: number
}>()

const emit = defineEmits<{
  'uploaded': []
}>()

const fileInput = ref<HTMLInputElement | null>(null)
const selectedFile = ref<File | null>(null)
const previewUrl = ref<string | null>(null)
const uploading = ref(false)
const uploaded = ref(false)

function triggerInput() {
  fileInput.value?.click()
}

function onFileChange(e: Event) {
  const target = e.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return

  selectedFile.value = file
  previewUrl.value = URL.createObjectURL(file)
  uploaded.value = false
}

function resetImage() {
  selectedFile.value = null
  if (previewUrl.value) {
    URL.revokeObjectURL(previewUrl.value)
  }
  previewUrl.value = null
  uploaded.value = false
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

async function upload() {
  if (!selectedFile.value) return
  uploading.value = true
  try {
    await uploadUnclaimedIdCard(props.sessionId, selectedFile.value)
    uploaded.value = true
    emit('uploaded')
  } catch {
    // 에러 처리는 상위에서
  } finally {
    uploading.value = false
  }
}
</script>
