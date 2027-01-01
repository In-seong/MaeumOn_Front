<template>
  <div class="min-h-screen bg-[#E8E9EB] flex justify-center">
    <div class="w-full max-w-[402px] h-screen relative bg-[#F4F5F7]">
      <BackHeader title="AI 간편 청구" :custom-back="true" @back="handleBack" />

      <!-- 분석 중 전체 오버레이 -->
      <div v-if="analyzing" class="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/40">
        <div class="bg-white rounded-[20px] px-8 py-7 flex flex-col items-center gap-4 shadow-xl">
          <svg class="w-10 h-10 animate-spin text-[#7C3AED]" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
          </svg>
          <p class="text-[15px] font-semibold text-[#333]">AI 분석 중...</p>
          <p class="text-[12px] text-[#888]">서류를 분석하고 있습니다</p>
        </div>
      </div>

      <main class="px-5 py-4 pb-20 overflow-y-auto" :style="{ height: 'calc(100dvh - 56px)', paddingBottom: keyboardPadding > 0 ? keyboardPadding + 16 + 'px' : undefined }" @focusin="handleFocusIn">

        <!-- 스텝 인디케이터 -->
        <div class="flex items-center justify-between mb-4 px-2">
          <template v-for="(label, idx) in stepLabels" :key="idx">
            <div class="flex flex-col items-center gap-1" :class="idx <= step ? 'opacity-100' : 'opacity-40'">
              <div
                class="w-7 h-7 rounded-full flex items-center justify-center text-[12px] font-bold"
                :class="idx < step ? 'bg-[#10B981] text-white' : idx === step ? 'bg-[#7C3AED] text-white' : 'bg-[#DDD] text-[#999]'"
              >
                <svg v-if="idx < step" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"/></svg>
                <span v-else>{{ idx + 1 }}</span>
              </div>
              <span class="text-[10px] font-medium text-[#555] whitespace-nowrap">{{ label }}</span>
            </div>
            <div v-if="idx < stepLabels.length - 1" class="flex-1 h-[2px] mx-1 mt-[-12px]" :class="idx < step ? 'bg-[#10B981]' : 'bg-[#DDD]'" />
          </template>
        </div>

        <!-- ===== STEP 0: 서류 업로드 ===== -->
        <template v-if="step === 0">
          <div class="bg-white rounded-[16px] p-5 mb-4 shadow-[0_0_8px_rgba(0,0,0,0.04)]">
            <div class="flex items-center gap-2 mb-2">
              <h2 class="text-[17px] font-bold text-[#222]">서류 업로드</h2>
              <span class="px-2 py-0.5 bg-[#7C3AED] text-white text-[10px] font-bold rounded-full">Beta</span>
            </div>
            <p class="text-[13px] text-[#888] leading-[1.6] mb-4">
              의료 서류(진단서, 영수증 등)를 업로드하면 AI가 자동으로 내용을 분석합니다.
            </p>

            <label
              class="flex flex-col items-center justify-center w-full h-[120px] border-2 border-dashed border-[#DDD] rounded-[12px] cursor-pointer hover:border-[#7C3AED] transition-colors"
            >
              <svg class="w-8 h-8 text-[#BBB] mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
              </svg>
              <span class="text-[13px] text-[#999]">터치하여 서류 첨부</span>
              <span class="text-[11px] text-[#BBB] mt-1">JPG, PNG, PDF (파일당 최대 50MB)</span>
              <input
                ref="fileInputRef"
                type="file"
                class="hidden"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                multiple
                @change="handleFileSelect"
              />
            </label>

            <div v-if="files.length > 0" class="mt-3 flex flex-col gap-2">
              <div v-for="(file, idx) in files" :key="idx" class="flex items-center gap-3 p-2.5 bg-[#F8F8F8] rounded-[10px]">
                <div class="w-10 h-10 rounded-[8px] overflow-hidden bg-[#EEE] flex-shrink-0">
                  <img v-if="file.preview" :src="file.preview" class="w-full h-full object-cover" alt="" />
                  <div v-else class="w-full h-full flex items-center justify-center">
                    <svg class="w-5 h-5 text-[#AAA]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"/></svg>
                  </div>
                </div>
                <div class="flex-1 min-w-0">
                  <p class="text-[13px] text-[#333] truncate">{{ file.name }}</p>
                  <p class="text-[11px] text-[#999]">{{ formatFileSize(file.size) }}</p>
                </div>
                <button type="button" class="flex-shrink-0 w-7 h-7 flex items-center justify-center text-[#BBB] hover:text-[#E53E3E]" @click="removeFile(idx)">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
                </button>
              </div>
            </div>
          </div>

          <button
            type="button"
            class="w-full py-3.5 rounded-[12px] text-[15px] font-semibold transition-all"
            :class="files.length > 0 && !analyzing ? 'bg-[#7C3AED] text-white active:scale-[0.98]' : 'bg-[#E8E8E8] text-[#BBB] cursor-not-allowed'"
            :disabled="files.length === 0 || analyzing"
            @click="startAnalysis"
          >
            <span v-if="analyzing" class="flex items-center justify-center gap-2">
              <svg class="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
              AI 분석 중...
            </span>
            <span v-else>AI 분석 시작</span>
          </button>
        </template>

        <!-- ===== STEP 1: AI 분석 결과 확인 ===== -->
        <template v-if="step === 1">
          <div class="flex flex-col gap-3 mb-4">
            <div v-for="(result, idx) in ocrResults" :key="idx" class="bg-white rounded-[16px] p-4 shadow-[0_0_8px_rgba(0,0,0,0.04)]">
              <div class="flex items-center gap-2 mb-3">
                <span class="text-[13px] font-medium text-[#555]">{{ files[idx]?.name ?? `파일 ${idx + 1}` }}</span>
                <span class="px-2 py-0.5 text-[10px] font-bold rounded-full text-white" :class="docTypeBadgeClass(result.document_type)">
                  {{ result.document_type ?? '기타' }}
                </span>
              </div>
              <div class="grid grid-cols-1 gap-1.5">
                <div v-for="field in visibleOcrFields(result)" :key="field.key" class="flex text-[12px]">
                  <span class="text-[#999] w-[80px] flex-shrink-0">{{ field.label }}</span>
                  <span class="text-[#333] font-medium">{{ field.value }}</span>
                </div>
              </div>
            </div>

            <div class="bg-[#FFFBEB] border border-[#FDE68A] rounded-[12px] p-3">
              <p class="text-[12px] text-[#92400E] leading-[1.5]">
                AI가 추출한 정보입니다. 다음 단계에서 보험사를 선택하면 청구서에 자동으로 채워집니다.
              </p>
            </div>
          </div>
        </template>

        <!-- ===== STEP 2: 보험사/양식 선택 ===== -->
        <template v-if="step === 2">
          <div class="bg-white rounded-[16px] p-5 mb-4 shadow-[0_0_8px_rgba(0,0,0,0.04)]">
            <h3 class="text-[15px] font-bold text-[#222] mb-4">보험사 선택</h3>

            <!-- 카테고리 탭 -->
            <div class="flex gap-2 mb-4">
              <button
                v-for="cat in INSURANCE_CATEGORIES"
                :key="cat.value"
                type="button"
                class="px-3 py-1.5 rounded-full text-[13px] font-medium transition-all"
                :class="activeCategory === cat.value ? 'bg-[#FF6B2D] text-white' : 'bg-[#F0F0F0] text-[#777]'"
                @click="activeCategory = cat.value"
              >{{ cat.label }}</button>
            </div>

            <!-- 보험사 목록 -->
            <div v-if="claimStore.loadingCompanies" class="flex items-center justify-center py-8">
              <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-[#FF6B2D]"></div>
            </div>
            <div v-else class="grid grid-cols-2 gap-2">
              <button
                v-for="company in filteredCompanies"
                :key="company.company_id"
                type="button"
                class="flex items-center gap-2 p-3 rounded-[12px] border transition-all text-left"
                :class="selectedCompanyId === company.company_id ? 'border-[#FF6B2D] bg-[#FFF3ED]' : 'border-[#E8E8E8] bg-white'"
                @click="selectCompany(company)"
              >
                <img v-if="company.logo_url" :src="company.logo_url" class="w-6 h-6 rounded-full object-contain" alt="" />
                <span class="text-[13px] font-medium text-[#333] truncate">{{ company.company_name }}</span>
              </button>
            </div>
          </div>

          <!-- 양식 선택 -->
          <div v-if="selectedCompanyId && companyClaimForms.length > 0" class="bg-white rounded-[16px] p-5 mb-4 shadow-[0_0_8px_rgba(0,0,0,0.04)]">
            <h3 class="text-[15px] font-bold text-[#222] mb-3">청구 양식 선택</h3>
            <div class="flex flex-col gap-2">
              <button
                v-for="form in companyClaimForms"
                :key="form.claim_form_id"
                type="button"
                class="p-3 rounded-[12px] border transition-all text-left"
                :class="selectedFormId === form.claim_form_id ? 'border-[#FF6B2D] bg-[#FFF3ED]' : 'border-[#E8E8E8] bg-white'"
                @click="selectedFormId = form.claim_form_id"
              >
                <span class="text-[14px] font-medium text-[#333]">{{ form.form_name }}</span>
              </button>
            </div>
          </div>
        </template>

        <!-- ===== STEP 3: 청구서 필드 편집 ===== -->
        <template v-if="step === 3">
          <div v-if="claimStore.loadingClaimForms" class="flex items-center justify-center py-20">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-[#FF6B2D]"></div>
            <p class="ml-3 text-[13px] text-[#999]">양식 정보를 불러오는 중...</p>
          </div>
          <template v-else-if="claimStore.selectedClaimForm">
            <div class="bg-[#FFFBEB] border border-[#FDE68A] rounded-[12px] p-3 mb-4">
              <div class="flex items-start gap-2">
                <svg class="w-5 h-5 text-[#F59E0B] flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.168 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 8a1 1 0 100-2 1 1 0 000 2z" clip-rule="evenodd"/></svg>
                <p class="text-[12px] text-[#92400E] leading-[1.5]">
                  <strong>AI 자동 입력</strong> - 아래 항목은 AI가 서류에서 추출한 정보로 미리 채워져 있습니다. <strong>반드시 내용을 확인</strong>하고 틀린 부분이 있으면 직접 수정해주세요.
                </p>
              </div>
            </div>

            <!-- AI 자동 입력된 필드 (하이라이트) -->
            <div v-if="aiFilledFields.length > 0" class="bg-white rounded-[16px] p-5 mb-4 shadow-[0_0_8px_rgba(0,0,0,0.04)]">
              <div class="flex items-center gap-2 mb-3">
                <h3 class="text-[14px] font-semibold text-[#7C3AED]">AI 자동 입력 항목</h3>
                <span class="px-2 py-0.5 bg-[#F3EEFF] text-[#7C3AED] text-[10px] font-bold rounded-full">{{ aiFilledFields.length }}개</span>
              </div>
              <div class="flex flex-col gap-4">
                <template v-for="field in aiFilledFields" :key="field.form_field_id">
                  <div v-if="field.field_type === 'signature'" />
                  <div v-else-if="field.field_type === 'consent'" />
                  <div v-else class="relative">
                    <div class="absolute -left-2 top-0 bottom-0 w-1 bg-[#7C3AED] rounded-full" />
                    <ClaimFieldInput
                      :field="field"
                      :model-value="claimStore.fieldValues[field.form_field_id] || ''"
                      @update:model-value="setFieldWithSync(field, $event)"
                    />
                  </div>
                </template>
              </div>
            </div>

            <!-- 나머지 빈 필수 필드 -->
            <div v-if="manualRequiredFields.length > 0" class="bg-white rounded-[16px] p-5 mb-4 shadow-[0_0_8px_rgba(0,0,0,0.04)]">
              <h3 class="text-[14px] font-semibold text-[#333] mb-3">
                {{ unfilledRequiredCount > 0 ? '추가 입력 필요' : '추가 입력 완료' }}
                <span v-if="unfilledRequiredCount > 0" class="ml-1 text-[12px] text-[#FF6B2D] font-normal">{{ unfilledRequiredCount }}개 남음</span>
              </h3>
              <div class="flex flex-col gap-4">
                <template v-for="field in manualRequiredFields" :key="field.form_field_id">
                  <div v-if="field.field_type === 'signature'">
                    <div class="flex items-center justify-between mb-1.5">
                      <label class="text-[13px] font-medium text-[#888]">
                        {{ field.field_label }}
                        <span class="text-[#FF0000]">*</span>
                      </label>
                      <button type="button" @click="resetSignature(field.form_field_id)" class="flex items-center gap-1 text-[11px] text-[#999] active:text-[#FF6B2D]">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M23 4v6h-6"/><path d="M20.49 15a9 9 0 11-5.07-11.36L23 10"/></svg>
                        다시 쓰기
                      </button>
                    </div>
                    <div v-if="!claimStore.fieldValues[field.form_field_id]?.startsWith('data:image/')">
                      <canvas
                        :ref="(el: any) => setSignatureCanvasRef(field.form_field_id, el)"
                        class="w-full h-32 border border-[#E8E8E8] rounded-[12px] bg-white touch-none"
                        @mousedown="startSignatureDraw(field.form_field_id, $event)"
                        @mousemove="drawSignature($event)"
                        @mouseup="endSignatureDraw"
                        @mouseleave="endSignatureDraw"
                        @touchstart.prevent="startSignatureDraw(field.form_field_id, $event)"
                        @touchmove.prevent="drawSignature($event)"
                        @touchend="endSignatureDraw"
                      />
                    </div>
                    <div v-else class="border border-[#E8E8E8] rounded-[12px] overflow-hidden bg-white">
                      <img :src="claimStore.fieldValues[field.form_field_id]" class="w-full h-32 object-contain" alt="서명" />
                    </div>
                  </div>
                  <div v-else-if="field.field_type === 'consent'" />
                  <ClaimFieldInput
                    v-else
                    :field="field"
                    :model-value="claimStore.fieldValues[field.form_field_id] || ''"
                    @update:model-value="setFieldWithSync(field, $event)"
                  />
                </template>
              </div>
            </div>

            <!-- 선택 입력 (비필수) -->
            <details v-if="manualOptionalFields.length > 0" class="bg-white rounded-[16px] mb-4 shadow-[0_0_8px_rgba(0,0,0,0.04)]">
              <summary class="p-5 cursor-pointer text-[14px] font-semibold text-[#888] list-none flex items-center justify-between">
                선택 입력 항목 ({{ manualOptionalFields.length }}개)
                <svg class="w-4 h-4 text-[#999] transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/></svg>
              </summary>
              <div class="px-5 pb-5 flex flex-col gap-4">
                <template v-for="field in manualOptionalFields" :key="field.form_field_id">
                  <ClaimFieldInput
                    v-if="field.field_type !== 'signature' && field.field_type !== 'consent'"
                    :field="field"
                    :model-value="claimStore.fieldValues[field.form_field_id] || ''"
                    @update:model-value="setFieldWithSync(field, $event)"
                  />
                </template>
              </div>
            </details>

            <!-- 동의 항목 -->
            <div v-if="consentFields.length > 0" class="bg-white rounded-[16px] p-5 mb-4 shadow-[0_0_8px_rgba(0,0,0,0.04)]">
              <h3 class="text-[14px] font-semibold text-[#333] mb-3">동의 항목 <span class="text-[#FF0000]">*</span></h3>
              <div class="flex flex-col gap-2.5">
                <label
                  v-for="field in consentFields"
                  :key="field.form_field_id"
                  class="flex items-center gap-3 p-3 rounded-[10px] cursor-pointer transition-colors"
                  :class="claimStore.fieldValues[field.form_field_id] ? 'bg-[#F0FDF4] border border-[#86EFAC]' : 'bg-[#F9FAFB] border border-[#E5E7EB]'"
                  @click="toggleConsent(field)"
                >
                  <div
                    class="w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors"
                    :class="claimStore.fieldValues[field.form_field_id] ? 'bg-[#22C55E] border-[#22C55E]' : 'border-[#D1D5DB] bg-white'"
                  >
                    <svg v-if="claimStore.fieldValues[field.form_field_id]" class="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"/></svg>
                  </div>
                  <span class="text-[13px] text-[#333]">{{ field.field_label }}</span>
                </label>
              </div>
            </div>
          </template>
        </template>

        <!-- ===== STEP 4: 최종 확인 & 제출 ===== -->
        <template v-if="step === 4">
          <!-- 경고 배너 -->
          <div class="bg-[#FEF2F2] border-2 border-[#FCA5A5] rounded-[16px] p-4 mb-4">
            <div class="flex items-start gap-2">
              <svg class="w-6 h-6 text-[#DC2626] flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.168 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 8a1 1 0 100-2 1 1 0 000 2z" clip-rule="evenodd"/></svg>
              <div>
                <p class="text-[14px] font-bold text-[#DC2626] mb-1">최종 확인</p>
                <p class="text-[12px] text-[#991B1B] leading-[1.5]">
                  이 청구서는 <strong>AI가 자동으로 입력한 내용</strong>이 포함되어 있습니다.<br/>
                  제출 전 모든 항목이 정확한지 반드시 확인해주세요.<br/>
                  잘못된 정보로 청구 시 보험금 지급이 거부될 수 있습니다.
                </p>
              </div>
            </div>
          </div>

          <!-- 청구 요약 -->
          <div class="bg-white rounded-[16px] p-5 mb-4 shadow-[0_0_8px_rgba(0,0,0,0.04)]">
            <h3 class="text-[15px] font-bold text-[#222] mb-4">청구 요약</h3>

            <div class="flex flex-col gap-3">
              <div class="flex justify-between text-[13px]">
                <span class="text-[#888]">보험사</span>
                <span class="text-[#333] font-medium">{{ claimStore.selectedClaimForm?.insurance_company?.company_name }}</span>
              </div>
              <div class="flex justify-between text-[13px]">
                <span class="text-[#888]">양식</span>
                <span class="text-[#333] font-medium">{{ claimStore.selectedClaimForm?.form_name }}</span>
              </div>
              <div class="border-t border-[#F0F0F0] my-1" />

              <div v-for="field in summaryFields" :key="field.form_field_id" class="flex justify-between text-[13px]">
                <span class="text-[#888]">{{ field.field_label }}</span>
                <span class="text-[#333] font-medium max-w-[60%] text-right break-all">
                  {{ displayFieldValue(field) }}
                </span>
              </div>
            </div>
          </div>

          <!-- 첨부 서류 -->
          <div class="bg-white rounded-[16px] p-5 mb-4 shadow-[0_0_8px_rgba(0,0,0,0.04)]">
            <h3 class="text-[14px] font-semibold text-[#333] mb-3">첨부 서류 ({{ files.length }}건)</h3>
            <div class="flex flex-col gap-1.5">
              <div v-for="(file, idx) in files" :key="idx" class="flex items-center gap-2 text-[12px]">
                <svg class="w-4 h-4 text-[#10B981] flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
                <span class="text-[#555] truncate">{{ file.name }}</span>
              </div>
            </div>
          </div>
        </template>

        <!-- 에러 메시지 -->
        <div v-if="errorMsg" class="bg-[#FEF2F2] border border-[#FECACA] rounded-[12px] p-4 mb-4">
          <p class="text-[13px] text-[#DC2626]">{{ errorMsg }}</p>
        </div>

        <!-- 하단 버튼 (콘텐츠 흐름 안) -->
        <div class="mt-4 pb-4">
          <div class="flex gap-3">
            <button
              v-if="step > 0 && step < 4"
              type="button"
              class="flex-shrink-0 w-[72px] py-3 rounded-[12px] text-[14px] font-semibold bg-white border border-[#DDD] text-[#555] active:scale-[0.98]"
              @click="step--"
            >이전</button>
            <button
              v-if="step === 1 || step === 2"
              type="button"
              class="flex-1 py-3.5 rounded-[12px] text-[15px] font-semibold transition-all"
              :class="canProceed ? 'bg-[#FF6B2D] text-white active:scale-[0.98]' : 'bg-[#E8E8E8] text-[#BBB] cursor-not-allowed'"
              :disabled="!canProceed"
              @click="goNext"
            >다음</button>
            <button
              v-if="step === 3"
              type="button"
              class="flex-1 py-3.5 rounded-[12px] text-[15px] font-semibold bg-[#FF6B2D] text-white active:scale-[0.98]"
              @click="goNext"
            >최종 확인</button>
            <button
              v-if="step === 4"
              type="button"
              class="flex-shrink-0 w-[72px] py-3 rounded-[12px] text-[14px] font-semibold bg-white border border-[#DDD] text-[#555] active:scale-[0.98]"
              @click="step = 3"
            >수정</button>
            <button
              v-if="step === 4"
              type="button"
              class="flex-1 py-3.5 rounded-[12px] text-[15px] font-semibold transition-all"
              :class="!submitting ? 'bg-[#DC2626] text-white active:scale-[0.98]' : 'bg-[#E8E8E8] text-[#BBB] cursor-not-allowed'"
              :disabled="submitting"
              @click="submitClaim"
            >
              <span v-if="submitting" class="flex items-center justify-center gap-2">
                <svg class="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
                청구서 생성 중...
              </span>
              <span v-else>청구서 제출</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, nextTick, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import BackHeader from '@user/components/layout/BackHeader.vue'
import ClaimFieldInput from '@shared/components/claim/ClaimFieldInput.vue'
import api from '@shared/api'
import { useAgentClaimStore } from '@agent/stores/agentClaimStore'
import { useKeyboardSafe } from '@agent/composables/useKeyboardSafe'
import type { FormField, InsuranceCompany, InsuranceCategory } from '@shared/types'

const router = useRouter()
const claimStore = useAgentClaimStore()
const { handleFocusIn, keyboardPadding } = useKeyboardSafe()

// ===== 위저드 상태 =====
const step = ref(0)
const stepLabels = ['서류 업로드', 'AI 분석', '보험사 선택', '청구서 작성', '최종 확인']

// ===== STEP 0: 파일 업로드 =====
interface FileItem { file: File; name: string; size: number; preview: string | null }
interface OcrResult { document_type: string | null; patient_name: string | null; patient_rrn: string | null; hospital_name: string | null; diagnosis: string | null; diagnosis_code: string | null; accident_date: string | null; treatment_start_date: string | null; treatment_end_date: string | null; admission_date: string | null; discharge_date: string | null; total_amount: string | null; patient_copay: string | null; department: string | null; doctor_name: string | null; hospital_phone: string | null; hospital_address: string | null }

const fileInputRef = ref<HTMLInputElement | null>(null)
const files = ref<FileItem[]>([])
const analyzing = ref(false)
const ocrResults = ref<OcrResult[]>([])
const errorMsg = ref('')
const submitting = ref(false)

const MAX_FILE_SIZE_MB = 50
const OCR_FIELD_LABELS: Record<string, string> = {
  patient_name: '환자명', patient_rrn: '주민번호', hospital_name: '병원',
  diagnosis: '진단명', diagnosis_code: '상병코드', accident_date: '사고일',
  treatment_start_date: '진료시작', treatment_end_date: '진료종료',
  admission_date: '입원일', discharge_date: '퇴원일',
  total_amount: '총진료비', patient_copay: '본인부담금',
  department: '진료과', doctor_name: '의사명',
  hospital_phone: '전화번호', hospital_address: '주소',
}

function handleFileSelect(e: Event) {
  const input = e.target as HTMLInputElement
  if (!input.files) return
  addFiles(Array.from(input.files))
  input.value = ''
}
function addFiles(newFiles: File[]) {
  for (const f of newFiles) {
    if (f.size > MAX_FILE_SIZE_MB * 1024 * 1024) continue
    const preview = f.type.startsWith('image/') ? URL.createObjectURL(f) : null
    files.value.push({ file: f, name: f.name, size: f.size, preview })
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
  ocrResults.value = []
  try {
    const formData = new FormData()
    for (const f of files.value) formData.append('files[]', f.file)
    const res = await api.post('/agent/ai-claim/ocr', formData)
    const items = res.data.data ?? []
    ocrResults.value = items
      .filter((item: { success?: boolean }) => item.success)
      .map((item: { fields?: OcrResult }) => item.fields as OcrResult)
    if (ocrResults.value.length === 0) {
      errorMsg.value = '서류에서 정보를 추출하지 못했습니다. 의료 서류가 맞는지 확인해주세요.'
      return
    }
    step.value = 1
  } catch (e: unknown) {
    const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message
    errorMsg.value = msg || 'AI 분석에 실패했습니다. 잠시 후 다시 시도해주세요.'
  } finally {
    analyzing.value = false
  }
}

function visibleOcrFields(result: OcrResult): { key: string; label: string; value: string }[] {
  return Object.entries(OCR_FIELD_LABELS)
    .map(([key, label]) => ({ key, label, value: (result as unknown as Record<string, string | null>)[key] ?? '' }))
    .filter(f => f.value !== '' && f.value !== null)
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

// ===== STEP 2: 보험사/양식 선택 =====
const INSURANCE_CATEGORIES = [
  { value: 'life' as InsuranceCategory, label: '생명보험' },
  { value: 'non-life' as InsuranceCategory, label: '손해보험' },
]
const activeCategory = ref<InsuranceCategory>('non-life')
const selectedCompanyId = ref<number | null>(null)
const selectedFormId = ref<number | null>(null)

const filteredCompanies = computed(() =>
  claimStore.insuranceCompanies.filter(c => c.category === activeCategory.value)
)
const companyClaimForms = computed(() =>
  claimStore.claimForms.filter(f => f.company_id === selectedCompanyId.value)
)

async function selectCompany(company: InsuranceCompany) {
  selectedCompanyId.value = company.company_id
  selectedFormId.value = null
  await claimStore.fetchClaimForms(company.company_id)
  if (companyClaimForms.value.length === 1) {
    const form = companyClaimForms.value[0]
    if (form) selectedFormId.value = form.claim_form_id
  }
}

// ===== OCR → standard_field_code 매핑 =====
const OCR_TO_STANDARD: Record<string, string> = {
  patient_name: 'INSURED_NAME',
  patient_rrn: 'INSURED_RRN',
  hospital_name: 'HOSPITAL_NAME',
  diagnosis: 'DIAGNOSIS',
  diagnosis_code: 'DIAGNOSIS_CODE',
  accident_date: 'ACCIDENT_DATE',
  treatment_start_date: 'TREATMENT_START_DATE',
  treatment_end_date: 'TREATMENT_END_DATE',
  admission_date: 'ADMISSION_DATE',
  discharge_date: 'DISCHARGE_DATE',
  total_amount: 'TOTAL_AMOUNT',
  patient_copay: 'PATIENT_COPAY',
  department: 'DEPARTMENT',
  doctor_name: 'DOCTOR_NAME',
  hospital_phone: 'HOSPITAL_PHONE',
  hospital_address: 'HOSPITAL_ADDRESS',
}

function getMergedOcrData(): Record<string, string> {
  const merged: Record<string, string> = {}
  for (const result of ocrResults.value) {
    for (const [ocrKey, stdCode] of Object.entries(OCR_TO_STANDARD)) {
      const val = (result as unknown as Record<string, string | null>)[ocrKey]
      if (val && !merged[stdCode]) merged[stdCode] = val
    }
  }
  // 청구일자 = 오늘
  const today = new Date()
  const yyyy = today.getFullYear()
  const mm = String(today.getMonth() + 1).padStart(2, '0')
  const dd = String(today.getDate()).padStart(2, '0')
  if (!merged['CLAIM_DATE']) merged['CLAIM_DATE'] = `${yyyy}-${mm}-${dd}`
  // 사고경위 자동 생성
  if (!merged['ACCIDENT_DESCRIPTION']) {
    const parts: string[] = []
    if (merged['DIAGNOSIS']) parts.push(`${merged['DIAGNOSIS']}으로 인해`)
    if (merged['HOSPITAL_NAME']) parts.push(`${merged['HOSPITAL_NAME']}에서`)
    if (merged['TREATMENT_START_DATE'] && merged['TREATMENT_END_DATE']) {
      parts.push(`${merged['TREATMENT_START_DATE']} ~ ${merged['TREATMENT_END_DATE']} 기간 동안 치료받음.`)
    } else if (merged['TREATMENT_START_DATE']) {
      parts.push(`${merged['TREATMENT_START_DATE']}부터 치료받음.`)
    } else if (merged['ADMISSION_DATE'] && merged['DISCHARGE_DATE']) {
      parts.push(`${merged['ADMISSION_DATE']} ~ ${merged['DISCHARGE_DATE']} 기간 동안 입원 치료받음.`)
    } else if (merged['ACCIDENT_DATE']) {
      parts.push(`${merged['ACCIDENT_DATE']}에 치료받음.`)
    }
    if (parts.length > 0) merged['ACCIDENT_DESCRIPTION'] = parts.join(' ')
  }
  // 본인 청구 시 피보험자 이름으로 관련 필드 자동 채움
  const name = merged['INSURED_NAME']
  if (name) {
    if (!merged['BENEFICIARY_NAME']) merged['BENEFICIARY_NAME'] = name
    if (!merged['CONTRACTOR_NAME']) merged['CONTRACTOR_NAME'] = name
    if (!merged['ACCOUNT_HOLDER']) merged['ACCOUNT_HOLDER'] = name
    if (!merged['CLAIMANT_NAME']) merged['CLAIMANT_NAME'] = name
    if (!merged['SELF_NAME']) merged['SELF_NAME'] = name
  }
  // 피보험자 주민번호로 관련 필드 자동 채움
  const rrn = merged['INSURED_RRN']
  if (rrn) {
    if (!merged['CONTRACTOR_RRN']) merged['CONTRACTOR_RRN'] = rrn
    if (!merged['BENEFICIARY_RRN']) merged['BENEFICIARY_RRN'] = rrn
    if (!merged['ACCOUNT_HOLDER_RRN']) merged['ACCOUNT_HOLDER_RRN'] = rrn
    const rrnParts = rrn.split('-')
    const front = rrnParts[0]
    if (front) {
      if (!merged['INSURED_RRN_FRONT']) merged['INSURED_RRN_FRONT'] = front
      if (!merged['BENEFICIARY_RRN_FRONT']) merged['BENEFICIARY_RRN_FRONT'] = front
    }
  }
  return merged
}

// ===== STEP 3: 폼 필드 관리 =====
const aiFilledFieldIds = ref<Set<number>>(new Set())

const allFormFields = computed<FormField[]>(() => {
  const form = claimStore.selectedClaimForm
  if (!form) return []
  if (form.form_pages && form.form_pages.length > 0) {
    return form.form_pages
      .flatMap(p => [...(p.form_fields || [])].sort((a, b) => a.field_order - b.field_order))
  }
  return [...(form.form_fields || [])].sort((a, b) => a.field_order - b.field_order)
})

const displayFields = computed(() => {
  const seen = new Set<string>()
  return allFormFields.value.filter(f => {
    if (f.field_type === 'consent') return false
    if (f.standard_field_code) {
      if (seen.has(f.standard_field_code)) return false
      seen.add(f.standard_field_code)
    }
    return true
  })
})

const consentFields = computed(() => {
  const seen = new Set<string>()
  return allFormFields.value.filter(f => {
    if (f.field_type !== 'consent') return false
    if (f.standard_field_code) {
      if (seen.has(f.standard_field_code)) return false
      seen.add(f.standard_field_code)
    }
    return true
  })
})

const aiFilledFields = computed(() =>
  displayFields.value.filter(f => aiFilledFieldIds.value.has(f.form_field_id))
)
const manualRequiredFields = computed(() =>
  displayFields.value.filter(f =>
    f.is_required && !aiFilledFieldIds.value.has(f.form_field_id)
  )
)
const manualOptionalFields = computed(() =>
  displayFields.value.filter(f =>
    !f.is_required && !aiFilledFieldIds.value.has(f.form_field_id) &&
    f.field_type !== 'signature'
  )
)
const unfilledRequiredCount = computed(() =>
  manualRequiredFields.value.filter(f => !claimStore.fieldValues[f.form_field_id]).length
)

const summaryFields = computed(() =>
  displayFields.value.filter(f => {
    const val = claimStore.fieldValues[f.form_field_id]
    return val && val !== '' && f.field_type !== 'signature' && f.field_type !== 'consent'
  })
)

function displayFieldValue(field: FormField): string {
  const val = claimStore.fieldValues[field.form_field_id] || ''
  if (field.standard_field_code === 'INSURED_RRN' && val.length > 8) {
    return val.substring(0, 8) + '******'
  }
  return val
}

function setFieldWithSync(field: FormField, value: string) {
  claimStore.setFieldValue(field.form_field_id, value)
  if (field.standard_field_code && field.field_type !== 'signature') {
    for (const f of allFormFields.value) {
      if (f.form_field_id !== field.form_field_id && f.standard_field_code === field.standard_field_code) {
        claimStore.setFieldValue(f.form_field_id, value)
      }
    }
  }
}

function toggleConsent(field: FormField) {
  const current = claimStore.fieldValues[field.form_field_id]
  setFieldWithSync(field, current ? '' : 'agree')
}

// ===== 서명 =====
const signatureCanvasRefs = ref<Record<number, HTMLCanvasElement | null>>({})
let isDrawing = false
let activeSignatureFieldId: number | null = null
let lastX = 0, lastY = 0

function setSignatureCanvasRef(fieldId: number, el: HTMLCanvasElement | null) {
  signatureCanvasRefs.value[fieldId] = el
  if (el) {
    nextTick(() => {
      const ctx = el.getContext('2d')
      if (!ctx) return
      const rect = el.getBoundingClientRect()
      el.width = rect.width * 2
      el.height = rect.height * 2
      ctx.scale(2, 2)
      ctx.lineWidth = 2
      ctx.lineCap = 'round'
      ctx.strokeStyle = '#000'
    })
  }
}
function startSignatureDraw(fieldId: number, e: MouseEvent | TouchEvent) {
  isDrawing = true
  activeSignatureFieldId = fieldId
  const canvas = signatureCanvasRefs.value[fieldId]
  if (!canvas) return
  const rect = canvas.getBoundingClientRect()
  if ('touches' in e) {
    const touch = e.touches[0]
    if (!touch) return
    lastX = touch.clientX - rect.left
    lastY = touch.clientY - rect.top
  } else {
    lastX = e.clientX - rect.left
    lastY = e.clientY - rect.top
  }
}
function drawSignature(e: MouseEvent | TouchEvent) {
  if (!isDrawing || activeSignatureFieldId === null) return
  const canvas = signatureCanvasRefs.value[activeSignatureFieldId]
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const rect = canvas.getBoundingClientRect()
  let x: number, y: number
  if ('touches' in e) {
    const touch = e.touches[0]
    if (!touch) return
    x = touch.clientX - rect.left
    y = touch.clientY - rect.top
  } else {
    x = e.clientX - rect.left
    y = e.clientY - rect.top
  }
  ctx.beginPath()
  ctx.moveTo(lastX, lastY)
  ctx.lineTo(x, y)
  ctx.stroke()
  lastX = x
  lastY = y
}
function endSignatureDraw() {
  if (!isDrawing || activeSignatureFieldId === null) return
  isDrawing = false
  const canvas = signatureCanvasRefs.value[activeSignatureFieldId]
  if (canvas) {
    const dataUrl = canvas.toDataURL('image/png')
    claimStore.setFieldValue(activeSignatureFieldId, dataUrl)
    setFieldWithSync(
      allFormFields.value.find(f => f.form_field_id === activeSignatureFieldId)!,
      dataUrl
    )
  }
  activeSignatureFieldId = null
}
function resetSignature(fieldId: number) {
  const canvas = signatureCanvasRefs.value[fieldId]
  if (canvas) {
    const ctx = canvas.getContext('2d')
    if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height)
  }
  claimStore.setFieldValue(fieldId, '')
}

// ===== 네비게이션 =====
const canProceed = computed(() => {
  if (step.value === 1) return ocrResults.value.length > 0
  if (step.value === 2) return selectedFormId.value !== null
  return true
})

async function goNext() {
  errorMsg.value = ''
  if (step.value === 1) {
    await claimStore.fetchInsuranceCompanies()
    step.value = 2
  } else if (step.value === 2) {
    if (!selectedFormId.value) return
    await claimStore.fetchClaimFormDetail(selectedFormId.value)
    prefillOcrData()
    step.value = 3
  } else if (step.value === 3) {
    step.value = 4
  }
}

function prefillOcrData() {
  const ocrData = getMergedOcrData()
  aiFilledFieldIds.value = new Set()
  for (const field of allFormFields.value) {
    if (!field.standard_field_code) continue
    const val = ocrData[field.standard_field_code]
    if (val) {
      claimStore.setFieldValue(field.form_field_id, val)
      const displayField = displayFields.value.find(f => f.standard_field_code === field.standard_field_code)
      if (displayField) aiFilledFieldIds.value.add(displayField.form_field_id)
    }
  }
}

function handleBack() {
  if (step.value > 0) {
    step.value--
  } else {
    router.back()
  }
}

async function submitClaim() {
  if (submitting.value) return
  submitting.value = true
  errorMsg.value = ''
  try {
    const claim = await claimStore.createClaim()
    if (claim) {
      // 첨부파일 업로드
      for (const f of files.value) {
        const fd = new FormData()
        fd.append('document', f.file)
        await api.post(`/agent/claims/${claim.claim_id}/documents`, fd)
      }
      router.replace(`/claims/${claim.claim_id}`)
    } else {
      errorMsg.value = claimStore.error || '청구서 생성에 실패했습니다.'
    }
  } catch (e: unknown) {
    const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message
    errorMsg.value = msg || '청구서 생성에 실패했습니다.'
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  claimStore.resetClaimForm()
})

defineExpose({ fileInputRef })
</script>
