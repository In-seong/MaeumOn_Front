<template>
  <div class="min-h-screen bg-[#E8E9EB] flex justify-center">
    <div class="w-full max-w-[402px] min-h-screen relative bg-[#F4F5F7]">
      <BackHeader title="청구 상세" />
      <main class="px-5 py-4 pb-24 overflow-y-auto" :style="mainStyle('calc(100dvh - 56px)', 96)" @focusin="handleFocusIn">
        <!-- 로딩 -->
        <div v-if="store.loading" class="flex items-center justify-center py-20">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-[#FF6B2D]"></div>
        </div>

        <!-- 청구 상세 -->
        <div v-else-if="claim">
          <!-- 기본 정보 -->
          <CardSection class="mb-4">
            <div class="flex items-start justify-between mb-3">
              <div class="flex-1 min-w-0 pt-3">
                <span class="text-[13px] text-[#888]">
                  {{ claim.claim_form?.insurance_company?.company_name ?? '-' }}
                </span>
                <p class="text-[18px] font-bold text-[#222] mt-0.5">
                  {{ claim.claim_form?.form_name ?? '-' }}
                </p>
              </div>
              <div class="flex flex-col items-end gap-2 shrink-0">
                <StatusBadge
                  :label="getStatusLabel(claim.claim_status)"
                  :variant="getStatusVariant(claim.claim_status)"
                />
                <a
                  v-if="claim.claim_form?.insurance_company?.contact_phone"
                  :href="`tel:${claim.claim_form.insurance_company.contact_phone}`"
                  class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#FF6B2D] text-[#FF6B2D] text-[12px] font-medium active:scale-95 transition-transform"
                  @click.stop
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg>
                  전화걸기
                </a>
                <span
                  v-else
                  class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#D0D0D0] text-[#AAAAAA] text-[12px] font-medium"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg>
                  전화걸기
                </span>
              </div>
            </div>
            <div class="space-y-1">
              <div class="flex items-center gap-2">
                <span class="text-[13px] text-[#888]">청구번호</span>
                <span class="text-[14px] font-bold text-[#FF6B2D]">#{{ claim.claim_id }}</span>
              </div>
              <div v-if="claim.customer?.name || claim.form_customer_name" class="flex items-center gap-2">
                <span class="text-[13px] text-[#888]">고객명</span>
                <span class="text-[14px] font-medium text-[#333]">{{ claim.customer?.name || claim.form_customer_name }}</span>
              </div>
            </div>
          </CardSection>

          <!-- 보험금 정보 (승인/지급 완료 시 표시) -->
          <div
            v-if="claim.claim_status === 'approved' || claim.claim_status === 'paid'"
            class="mb-4"
          >
            <p class="text-[15px] font-semibold text-[#222] mb-2">보험금 정보</p>
            <CardSection class="!bg-[#F0FFF4] !border-[#BBF7D0]">
              <div class="flex items-center gap-2 mb-2">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" stroke="#22C55E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                <span class="text-[15px] font-bold text-[#22C55E]">
                  {{ claim.claim_status === 'paid' ? '보험금 지급 완료' : '보험금 승인' }}
                </span>
              </div>
              <InfoRow
                v-if="claim.approved_amount"
                label="승인 금액"
                :value="Number(claim.approved_amount).toLocaleString() + '원'"
                class="font-semibold"
              />
              <InfoRow
                v-if="claim.approval_date"
                label="승인일"
                :value="formatDate(claim.approval_date)"
              />
              <InfoRow
                v-if="claim.paid_amount"
                label="지급 금액"
                :value="Number(claim.paid_amount).toLocaleString() + '원'"
                class="font-semibold"
              />
              <InfoRow
                v-if="claim.paid_date"
                label="지급일"
                :value="formatDate(claim.paid_date)"
              />
            </CardSection>
          </div>

          <!-- 청구 정보 -->
          <div class="mb-4">
            <p class="text-[15px] font-semibold text-[#222] mb-2">청구 정보</p>
            <CardSection>
              <InfoRow label="청구일" :value="formatDate(claim.created_at ?? '')" />
              <InfoRow label="팩스 상태" :value="getFaxStatusLabel(claim.fax_status)" />
              <InfoRow
                v-if="claim.fax_sent_at"
                label="팩스 발송일"
                :value="formatDate(claim.fax_sent_at)"
              />
            </CardSection>
          </div>

          <!-- 팩스 발송 섹션 -->
          <div class="mb-4">
            <p class="text-[15px] font-semibold text-[#222] mb-2">팩스 발송</p>
            <CardSection>
              <!-- 발송완료 상태 -->
              <div v-if="claim.fax_status === 'sent'" class="space-y-3">
                <div class="flex items-center gap-2 py-2">
                  <svg class="flex-shrink-0" width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" stroke="#22C55E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                  <span class="text-[14px] font-medium text-[#22C55E]">팩스 발송 완료</span>
                </div>
                <div v-if="showResendSection" class="space-y-3 pt-1">
                  <div>
                    <label class="block text-[13px] font-medium text-[#888] mb-2">팩스 번호</label>
                    <input
                      v-model="faxNumber"
                      type="tel"
                      placeholder="02-1234-5678"
                      class="w-full px-4 py-3 bg-[#F8F8F8] rounded-[12px] text-[14px] text-[#333] outline-none border border-[#E8E8E8] focus:border-[#FF6B2D] transition-colors"
                    />
                  </div>
                  <button
                    :disabled="sendingFax"
                    class="w-full bg-[#FF6B2D] text-white rounded-[12px] py-3 text-[14px] font-semibold active:scale-[0.98] transition-transform disabled:opacity-50"
                    @click="handleSendFax"
                  >
                    {{ sendingFax ? '발송 중...' : '팩스 재발송' }}
                  </button>
                </div>
                <button
                  v-else
                  class="w-full border border-[#E0E0E0] text-[#555] rounded-[10px] py-2.5 text-[13px] font-medium active:bg-[#F5F5F5] transition-colors flex items-center justify-center gap-1.5"
                  @click="showResendSection = true"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M23 4v6h-6M1 20v-6h6"/>
                    <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/>
                  </svg>
                  팩스 재발송
                </button>
              </div>

              <!-- 발송대기/발송중 상태 -->
              <div
                v-else-if="claim.fax_status === 'pending' || claim.fax_status === 'sending'"
                class="py-2"
              >
                <div class="flex items-center gap-2 mb-3">
                  <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-[#FF6B2D]"></div>
                  <span class="text-[14px] font-medium text-[#FF6B2D]">
                    {{ claim.fax_status === 'pending' ? '발송 대기중...' : '팩스 발송중...' }}
                  </span>
                </div>
                <button
                  :disabled="refreshingFax"
                  class="w-full border border-[#E0E0E0] text-[#555] rounded-[10px] py-2.5 text-[13px] font-medium active:bg-[#F5F5F5] transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5"
                  @click="handleRefreshFaxStatus"
                >
                  <svg
                    width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
                    :class="{ 'animate-spin': refreshingFax }"
                  >
                    <path d="M23 4v6h-6M1 20v-6h6"/>
                    <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/>
                  </svg>
                  {{ refreshingFax ? '확인 중...' : '상태 새로고침' }}
                </button>
              </div>

              <!-- 실패 상태 -->
              <div v-else-if="claim.fax_status === 'failed'" class="space-y-3">
                <div class="flex items-center gap-2 py-2">
                  <svg class="flex-shrink-0" width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M12 9v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" stroke="#EF4444" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                  <span class="text-[14px] font-medium text-[#EF4444]">팩스 발송 실패</span>
                </div>
                <div>
                  <label class="block text-[13px] font-medium text-[#888] mb-2">팩스 번호</label>
                  <input
                    v-model="faxNumber"
                    type="tel"
                    placeholder="02-1234-5678"
                    class="w-full px-4 py-3 bg-[#F8F8F8] rounded-[12px] text-[14px] text-[#333] outline-none border border-[#E8E8E8] focus:border-[#FF6B2D] transition-colors"
                  />
                </div>
                <button
                  :disabled="sendingFax"
                  class="w-full bg-[#EF4444] text-white rounded-[12px] py-3 text-[14px] font-semibold active:scale-[0.98] transition-transform disabled:opacity-50"
                  @click="handleSendFax"
                >
                  {{ sendingFax ? '발송 중...' : '팩스 재발송' }}
                </button>
              </div>

              <!-- 미발송 상태: 팩스 번호 입력 + 발송 버튼 -->
              <div v-else class="space-y-3">
                <div>
                  <label class="block text-[13px] font-medium text-[#888] mb-2">팩스 번호</label>
                  <input
                    v-model="faxNumber"
                    type="tel"
                    placeholder="02-1234-5678"
                    class="w-full px-4 py-3 bg-[#F8F8F8] rounded-[12px] text-[14px] text-[#333] outline-none border border-[#E8E8E8] focus:border-[#FF6B2D] transition-colors"
                  />
                  <p class="mt-1.5 text-[11px] text-[#999]">
                    보험사 기본 팩스번호가 입력되어 있습니다. 변경 가능합니다.
                  </p>
                </div>
                <button
                  :disabled="sendingFax"
                  class="w-full bg-[#FF6B2D] text-white rounded-[12px] py-3 text-[14px] font-semibold active:scale-[0.98] transition-transform disabled:opacity-50"
                  @click="handleSendFax"
                >
                  {{ sendingFax ? '발송 중...' : '팩스 발송' }}
                </button>
              </div>

              <!-- 에러 메시지 -->
              <div v-if="store.error" class="mt-3 p-3 bg-[#FFE5E5] rounded-[8px] text-[13px] text-[#FF0000]">
                {{ store.error }}
              </div>
            </CardSection>
          </div>

          <!-- 생성된 청구서 (페이지 이미지) -->
          <div class="mb-4">
            <p class="text-[15px] font-semibold text-[#222] mb-2">생성된 청구서</p>
            <CardSection>
              <div v-if="claimImageUrls && claimImageUrls.length > 0" class="flex flex-col gap-3">
                <div v-for="img in claimImageUrls" :key="img.page_number">
                  <p v-if="claimImageUrls.length > 1" class="text-[12px] text-[#999] mb-1">
                    {{ img.page_number }}페이지
                  </p>
                  <img
                    :src="img.url"
                    :alt="'청구서 ' + img.page_number + '페이지'"
                    class="w-full rounded-[8px] border border-[#E8E8E8] cursor-pointer active:opacity-80"
                    @click="openImageViewer(img.url)"
                  />
                </div>
              </div>
              <p v-else class="text-[13px] text-[#999] text-center py-6">
                생성된 청구서가 없습니다.
              </p>
            </CardSection>
          </div>

          <!-- 첨부파일 -->
          <div class="mb-4">
            <p class="text-[15px] font-semibold text-[#222] mb-2">첨부파일</p>
            <CardSection>
              <div v-if="claimDocuments && claimDocuments.length > 0">
                <div
                  v-for="doc in claimDocuments"
                  :key="doc.claim_document_id"
                  class="flex items-center gap-3 py-2.5 border-b border-[#F0F0F0] last:border-0"
                >
                  <svg class="flex-shrink-0" width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" stroke="#888" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                    <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" stroke="#888" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                  <div class="flex-1 min-w-0">
                    <p class="text-[13px] text-[#333] truncate">{{ doc.document_file_name }}</p>
                    <p v-if="doc.document_file_size" class="text-[11px] text-[#999]">{{ formatFileSize(doc.document_file_size) }}</p>
                  </div>
                  <button
                    v-if="doc.document_url"
                    type="button"
                    class="text-[12px] text-[#FF6B2D] font-semibold flex-shrink-0"
                    @click="openDocViewer(doc)"
                  >
                    보기
                  </button>
                  <a
                    v-if="doc.document_url"
                    :href="doc.document_url"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="text-[12px] text-[#4A90D9] font-semibold flex-shrink-0"
                  >
                    저장
                  </a>
                  <button
                    v-if="canManageDocuments"
                    type="button"
                    class="text-[12px] text-[#EF4444] font-semibold flex-shrink-0"
                    :disabled="deletingDocId === doc.claim_document_id"
                    @click="handleDeleteDocument(doc.claim_document_id)"
                  >
                    {{ deletingDocId === doc.claim_document_id ? '삭제중' : '삭제' }}
                  </button>
                </div>
              </div>
              <p v-else class="text-[13px] text-[#999] text-center py-3">
                첨부파일이 없습니다.
              </p>
              <!-- 첨부파일 추가 -->
              <div v-if="canManageDocuments" class="pt-3 mt-3 border-t border-[#F0F0F0]">
                <input
                  ref="fileInputRef"
                  type="file"
                  accept="image/*,.pdf"
                  multiple
                  class="hidden"
                  @change="handleFileUpload"
                />
                <button
                  :disabled="uploadingDoc"
                  class="w-full border border-dashed border-[#CCCCCC] text-[#888] rounded-[10px] py-3 text-[13px] font-medium active:bg-[#F5F5F5] transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5"
                  @click="fileInputRef?.click()"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M12 5v14M5 12h14"/>
                  </svg>
                  {{ uploadingDoc ? '업로드 중...' : '첨부파일 추가' }}
                </button>
              </div>
            </CardSection>
          </div>

          <!-- 비고 -->
          <CardSection v-if="claim.notes" class="mb-4 !bg-[#FFF9F0]">
            <div class="flex items-start gap-2">
              <svg class="flex-shrink-0 mt-0.5" width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M12 9v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" stroke="#F3940E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              <div>
                <p class="text-[13px] font-semibold text-[#F3940E] mb-0.5">비고</p>
                <p class="text-[12px] text-[#888] leading-relaxed">{{ claim.notes }}</p>
              </div>
            </div>
          </CardSection>

          <!-- 액션 버튼 -->
          <div class="flex flex-col gap-3 mb-6">
            <!-- 수익자 변경 버튼 (pending/processing 상태) -->
            <button
              v-if="claim.claim_status === 'pending' || claim.claim_status === 'processing'"
              class="w-full bg-white border border-[#6366F1] text-[#6366F1] rounded-[12px] py-3.5 text-[14px] font-semibold active:scale-[0.98] transition-transform flex items-center justify-center gap-1.5"
              @click="showBeneficiaryModal = true"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2" stroke="#6366F1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <circle cx="9" cy="7" r="4" stroke="#6366F1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M19 8v6M22 11h-6" stroke="#6366F1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              수익자 변경
            </button>

            <!-- 수정 버튼 (pending 상태) -->
            <button
              v-if="claim.claim_status === 'pending'"
              class="w-full bg-white border border-[#FF6B2D] text-[#FF6B2D] rounded-[12px] py-3.5 text-[14px] font-semibold active:scale-[0.98] transition-transform flex items-center justify-center gap-1.5"
              @click="goToEdit"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" stroke="#FF6B2D" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" stroke="#FF6B2D" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              청구서 수정
            </button>

            <!-- 청구서 보기 -->
            <button
              v-if="claim.generated_pdf_url"
              class="w-full bg-white border border-[#E0E0E0] text-[#555] rounded-[12px] py-3.5 text-[14px] font-semibold active:scale-[0.98] transition-transform flex items-center justify-center gap-1.5"
              @click="showPdfViewer = true"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" stroke="#555" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              청구서 보기
            </button>
          </div>
        </div>

        <!-- 청구 없음 -->
        <div v-else class="text-center py-20">
          <p class="text-[15px] text-[#888]">청구 정보를 찾을 수 없습니다.</p>
          <button
            class="mt-4 bg-[#FF6B2D] text-white rounded-[12px] px-6 py-3 text-[14px] font-semibold active:scale-[0.98] transition-transform"
            @click="goBack"
          >
            목록으로 돌아가기
          </button>
        </div>
      </main>
      <!-- 수익자 변경 모달 -->
      <Transition name="fade">
        <div v-if="showBeneficiaryModal" class="fixed inset-0 bg-black/50 z-50 flex items-end justify-center" @click.self="showBeneficiaryModal = false">
          <div class="w-full max-w-[402px] bg-white rounded-t-[20px] p-5 pb-8 animate-slide-up">
            <div class="flex items-center justify-between mb-4">
              <p class="text-[16px] font-bold text-[#222]">수익자 정보 변경</p>
              <button @click="showBeneficiaryModal = false" class="text-[#999] text-[20px]">&times;</button>
            </div>

            <div class="space-y-3 mb-5">
              <div v-for="field in beneficiaryFields" :key="field.form_field_id">
                <label class="block text-[13px] font-medium text-[#888] mb-1">{{ field.label }}</label>
                <input
                  v-model="beneficiaryFormValues[field.form_field_id]"
                  type="text"
                  class="w-full px-4 py-3 bg-[#F8F8F8] rounded-[10px] text-[14px] text-[#333] outline-none border border-[#E8E8E8] focus:border-[#6366F1] transition-colors"
                />
              </div>
              <p v-if="beneficiaryFields.length === 0" class="text-[13px] text-[#999] text-center py-4">
                이 청구서에는 수익자 필드가 없습니다.
              </p>
            </div>

            <button
              v-if="beneficiaryFields.length > 0"
              :disabled="savingBeneficiary"
              class="w-full bg-[#6366F1] text-white rounded-[12px] py-3.5 text-[14px] font-semibold active:scale-[0.98] transition-transform disabled:opacity-50"
              @click="handleUpdateBeneficiary"
            >
              {{ savingBeneficiary ? '변경 중...' : '수익자 변경' }}
            </button>
          </div>
        </div>
      </Transition>

      <!-- Toast -->
      <Transition name="fade">
        <div
          v-if="toast.visible.value"
          class="fixed bottom-24 left-1/2 -translate-x-1/2 text-white text-[13px] px-5 py-2.5 rounded-full shadow-lg z-50 whitespace-nowrap"
          :class="toast.variant.value === 'error' ? 'bg-[#FF4444]' : 'bg-[#333]'"
        >
          {{ toast.message.value }}
        </div>
      </Transition>
    </div>

    <!-- 첨부파일 PDF 인앱 뷰어 -->
    <PdfViewerOverlay :open="pdfDocOpen" :url="pdfDocUrl" @close="pdfDocOpen = false; pdfDocUrl = ''" />

    <!-- PDF 청구서 뷰어 모달 -->
    <div v-if="showPdfViewer && claim?.generated_image_urls?.length" class="fixed inset-0 z-[60] bg-black/90 flex flex-col">
      <div class="flex items-center justify-between px-4 py-3 bg-black/50">
        <span class="text-white text-[14px] font-medium">청구서 보기</span>
        <button @click="showPdfViewer = false" class="px-4 py-1.5 bg-white/20 rounded-full text-white text-[13px] font-medium active:bg-white/30">닫기</button>
      </div>
      <div class="flex-1 overflow-auto px-2 py-4 space-y-2">
        <img
          v-for="page in claim.generated_image_urls"
          :key="page.page_number"
          :src="page.url"
          :alt="`${page.page_number}페이지`"
          class="w-full"
        />
      </div>
    </div>

    <!-- 청구서 이미지 확대 뷰어 -->
    <div v-if="viewerOpen" class="fixed inset-0 z-[60] bg-black/90 flex flex-col">
      <!-- 상단 바 -->
      <div class="flex items-center justify-between px-4 py-3 bg-black/50">
        <span class="text-white text-[14px] font-medium">
          {{ claimImageUrls && claimImageUrls.length > 1 ? `${viewerIndex + 1} / ${claimImageUrls.length}` : '청구서 미리보기' }}
        </span>
        <button @click="viewerOpen = false" class="px-4 py-1.5 bg-white/20 rounded-full text-white text-[13px] font-medium active:bg-white/30">
          닫기
        </button>
      </div>
      <!-- 이미지 영역 -->
      <div class="flex-1 relative overflow-auto flex items-start justify-center"
        @touchstart="onViewerTouchStart"
        @touchmove="onViewerTouchMove"
        @touchend="onViewerTouchEnd"
      >
        <img
          :src="viewerImageUrl"
          alt="청구서 확대"
          class="max-w-none"
          :style="{ transform: `scale(${viewerScale}) rotate(${viewerRotation}deg)`, transformOrigin: 'center center' }"
        />
      </div>
      <!-- 좌우 화살표 (터치 컨테이너 바깥) -->
      <button v-if="viewerIndex > 0" @click="viewerGo(-1)"
        class="fixed left-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/40 text-white text-[20px] flex items-center justify-center active:bg-black/60 z-10">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M15 19l-7-7 7-7" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>
      <button v-if="claimImageUrls && viewerIndex < claimImageUrls.length - 1" @click="viewerGo(1)"
        class="fixed right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/40 text-white text-[20px] flex items-center justify-center active:bg-black/60 z-10">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M9 5l7 7-7 7" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>
      <!-- 하단 줌/회전 컨트롤 -->
      <div class="flex items-center justify-center gap-3 py-3 bg-black/50">
        <button @click="viewerScale = Math.max(0.25, viewerScale - 0.25)" class="w-9 h-9 rounded-full bg-white/20 text-white text-[18px] flex items-center justify-center active:bg-white/30">−</button>
        <span class="text-white text-[13px] min-w-[50px] text-center">{{ Math.round(viewerScale * 100) }}%</span>
        <button @click="viewerScale = Math.min(3, viewerScale + 0.25)" class="w-9 h-9 rounded-full bg-white/20 text-white text-[18px] flex items-center justify-center active:bg-white/30">+</button>
        <div class="w-px h-5 bg-white/30"></div>
        <button @click="viewerRotation = (viewerRotation + 90) % 360" class="w-9 h-9 rounded-full bg-white/20 text-white flex items-center justify-center active:bg-white/30">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M1 4v6h6M23 20v-6h-6" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M20.49 9A9 9 0 005.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 013.51 15" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useKeyboardSafe } from '../../composables/useKeyboardSafe'
import { useAgentClaimStore } from '../../stores/agentClaimStore'
import { updateBeneficiary, uploadAgentClaimDocument, deleteAgentClaimDocument } from '../../services/agentApi'
import { CLAIM_STATUS_OPTIONS } from '@shared/types'
import type { InsuranceClaim as SharedInsuranceClaim } from '@shared/types'
import BackHeader from '@user/components/layout/BackHeader.vue'
import CardSection from '@user/components/ui/CardSection.vue'
import InfoRow from '@user/components/ui/InfoRow.vue'
import StatusBadge from '@user/components/ui/StatusBadge.vue'
import { useToast } from '../../composables/useToast'
import PdfViewerOverlay from '@shared/components/PdfViewerOverlay.vue'

const toast = useToast()
const { handleFocusIn, mainStyle } = useKeyboardSafe()

const router = useRouter()
const route = useRoute()
const store = useAgentClaimStore()

const claimId = computed(() => Number(route.params.id))
const faxNumber = ref('')
const sendingFax = ref(false)
const refreshingFax = ref(false)
const showResendSection = ref(false)
const fileInputRef = ref<HTMLInputElement | null>(null)
const uploadingDoc = ref(false)
const deletingDocId = ref<number | null>(null)
const showPdfViewer = ref(false)
let pollTimer: ReturnType<typeof setInterval> | null = null

// ===== 첨부파일 PDF 인앱 뷰어 =====
const pdfDocUrl = ref('')
const pdfDocOpen = ref(false)

// ===== 청구서 이미지 확대 뷰어 =====
const viewerOpen = ref(false)
const viewerImageUrl = ref('')
const viewerScale = ref(1)
const viewerRotation = ref(0)
const viewerIndex = ref(0)
let lastPinchDist = 0

const VIEWER_DEFAULT_SCALE = 0.25

function openImageViewer(url: string) {
  const idx = claimImageUrls.value?.findIndex(img => img.url === url) ?? 0
  viewerIndex.value = Math.max(0, idx)
  viewerImageUrl.value = url
  viewerScale.value = VIEWER_DEFAULT_SCALE
  viewerRotation.value = 0
  viewerOpen.value = true
}

function viewerGo(delta: number) {
  const images = claimImageUrls.value
  if (!images) return
  const next = viewerIndex.value + delta
  if (next < 0 || next >= images.length) return
  const img = images[next]
  if (!img) return
  viewerIndex.value = next
  viewerImageUrl.value = img.url
  viewerScale.value = VIEWER_DEFAULT_SCALE
  viewerRotation.value = 0
}

function openDocViewer(doc: { document_url?: string; document_file_name?: string }) {
  if (!doc.document_url) return
  const name = (doc.document_file_name ?? '').toLowerCase()
  if (name.endsWith('.pdf')) {
    pdfDocUrl.value = doc.document_url
    pdfDocOpen.value = true
    return
  }
  viewerIndex.value = 0
  viewerImageUrl.value = doc.document_url
  viewerScale.value = VIEWER_DEFAULT_SCALE
  viewerOpen.value = true
}

function onViewerTouchStart(e: TouchEvent) {
  if (e.touches.length === 2) {
    e.preventDefault()
    const t0 = e.touches[0]
    const t1 = e.touches[1]
    if (t0 && t1) {
      lastPinchDist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY)
    }
  }
}

function onViewerTouchMove(e: TouchEvent) {
  if (e.touches.length === 2) {
    e.preventDefault()
    const t0 = e.touches[0]
    const t1 = e.touches[1]
    if (t0 && t1) {
      const dist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY)
      if (lastPinchDist > 0) {
        const delta = dist / lastPinchDist
        viewerScale.value = Math.min(3, Math.max(0.25, viewerScale.value * delta))
      }
      lastPinchDist = dist
    }
  }
}

function onViewerTouchEnd() {
  lastPinchDist = 0
}

// Agent 타입에는 generated_image_urls, field_values, documents가 없으므로
// shared InsuranceClaim으로 캐스팅하여 접근
const claim = computed(() => store.selectedClaim)

const claimImageUrls = computed(() => {
  const raw = claim.value as unknown as SharedInsuranceClaim | null
  return raw?.generated_image_urls ?? null
})


const claimDocuments = computed(() => {
  const raw = claim.value as unknown as SharedInsuranceClaim | null
  return raw?.documents ?? null
})

onMounted(async () => {
  await store.loadClaim(claimId.value)

  // 보험사 팩스번호 기본값 설정
  const companyFax = claim.value?.claim_form?.insurance_company
  if (companyFax) {
    const faxObj = companyFax as unknown as { fax_number?: string }
    if (faxObj.fax_number) {
      faxNumber.value = faxObj.fax_number
    }
  }

  startPollingIfNeeded()
})

onUnmounted(() => {
  stopPolling()
})

// pending/sending 상태 변화 감시
watch(() => claim.value?.fax_status, (newStatus) => {
  if (newStatus === 'pending' || newStatus === 'sending') {
    startPollingIfNeeded()
  } else {
    stopPolling()
  }
})

function startPollingIfNeeded(): void {
  const status = claim.value?.fax_status
  if ((status === 'pending' || status === 'sending') && !pollTimer) {
    pollTimer = setInterval(async () => {
      await store.loadClaim(claimId.value)
      const updatedStatus = claim.value?.fax_status
      if (updatedStatus !== 'pending' && updatedStatus !== 'sending') {
        stopPolling()
      }
    }, 10000)
  }
}

function stopPolling(): void {
  if (pollTimer) {
    clearInterval(pollTimer)
    pollTimer = null
  }
}

function getStatusVariant(status: string): 'success' | 'warning' | 'danger' | 'primary' | 'info' | 'default' {
  switch (status) {
    case 'pending': return 'warning'
    case 'processing': return 'info'
    case 'approved': return 'success'
    case 'rejected': return 'danger'
    case 'paid': return 'primary'
    default: return 'default'
  }
}

function getStatusLabel(status: string): string {
  const option = CLAIM_STATUS_OPTIONS.find(o => o.value === status)
  return option?.label ?? status
}

const canManageDocuments = computed(() => {
  const cs = claim.value?.claim_status
  if (cs === 'pending') return true
  const fs = claim.value?.fax_status
  return fs === 'sent' || fs === 'failed' || !fs
})

function getFaxStatusLabel(status?: string): string {
  switch (status) {
    case 'sent': return '발송완료'
    case 'failed': return '발송실패'
    case 'pending': return '발송대기'
    case 'sending': return '발송중'
    default: return '미발송'
  }
}

function formatDate(dateStr: string): string {
  if (!dateStr) return '-'
  const d = new Date(dateStr)
  if (isNaN(d.getTime())) return dateStr
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + 'B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + 'KB'
  return (bytes / (1024 * 1024)).toFixed(1) + 'MB'
}


function goToEdit(): void {
  if (claim.value) {
    router.push(`/claims/${claim.value.claim_id}/edit`)
  }
}

async function handleSendFax(): Promise<void> {
  if (!faxNumber.value.trim()) {
    toast.showToast('팩스번호를 입력해주세요.', 'error')
    return
  }

  sendingFax.value = true
  try {
    const success = await store.sendFax(claimId.value, faxNumber.value)
    if (success) {
      toast.showToast('팩스 발송이 요청되었습니다.')
    }
  } finally {
    sendingFax.value = false
  }
}

// ===== 첨부파일 추가/삭제 =====
async function handleFileUpload(e: Event): Promise<void> {
  const target = e.target as HTMLInputElement
  const files = target.files
  if (!files || files.length === 0) return

  uploadingDoc.value = true
  try {
    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      if (!file) continue
      await uploadAgentClaimDocument(claimId.value, file)
    }
    await store.loadClaim(claimId.value)
    toast.showToast('첨부파일이 추가되었습니다.')
  } catch {
    toast.showToast('첨부파일 업로드에 실패했습니다.', 'error')
  } finally {
    uploadingDoc.value = false
    target.value = ''
  }
}

async function handleDeleteDocument(docId: number): Promise<void> {
  if (!confirm('이 첨부파일을 삭제하시겠습니까?')) return

  deletingDocId.value = docId
  try {
    await deleteAgentClaimDocument(claimId.value, docId)
    await store.loadClaim(claimId.value)
    toast.showToast('첨부파일이 삭제되었습니다.')
  } catch {
    toast.showToast('첨부파일 삭제에 실패했습니다.', 'error')
  } finally {
    deletingDocId.value = null
  }
}

// ===== 수익자 변경 =====
const showBeneficiaryModal = ref(false)
const savingBeneficiary = ref(false)
const beneficiaryFormValues = ref<Record<number, string>>({})

const BENEFICIARY_CODES = ['BENEFICIARY_NAME', 'BENEFICIARY_RRN_FRONT', 'BENEFICIARY_RRN_BACK', 'BENEFICIARY_PHONE', 'BENEFICIARY_RELATION']

const beneficiaryFields = computed(() => {
  const raw = claim.value as unknown as SharedInsuranceClaim | null
  const fieldValues = raw?.field_values ?? []
  return fieldValues
    .filter(fv => fv.form_field?.standard_field_code && BENEFICIARY_CODES.includes(fv.form_field.standard_field_code))
    .map(fv => ({
      form_field_id: fv.form_field_id ?? fv.form_field?.form_field_id ?? 0,
      label: fv.form_field?.field_label ?? '',
      value: fv.field_value ?? '',
    }))
})

watch(showBeneficiaryModal, (visible) => {
  if (visible) {
    beneficiaryFormValues.value = {}
    for (const field of beneficiaryFields.value) {
      beneficiaryFormValues.value[field.form_field_id] = field.value
    }
  }
})

async function handleUpdateBeneficiary(): Promise<void> {
  savingBeneficiary.value = true
  try {
    const fields = Object.entries(beneficiaryFormValues.value).map(([id, value]) => ({
      form_field_id: Number(id),
      field_value: value,
    }))
    await updateBeneficiary(claimId.value, { fields })
    await store.loadClaim(claimId.value)
    showBeneficiaryModal.value = false
    toast.showToast('수익자 정보가 변경되었습니다.')
  } catch {
    toast.showToast('수익자 변경에 실패했습니다.', 'error')
  } finally {
    savingBeneficiary.value = false
  }
}

async function handleRefreshFaxStatus(): Promise<void> {
  refreshingFax.value = true
  try {
    const { refreshFaxStatus } = await import('../../services/agentApi')
    const res = await refreshFaxStatus(claimId.value)
    const data = res.data.data
    if (data.updated) {
      await store.loadClaim(claimId.value)
      toast.showToast(data.result_message)
    } else {
      toast.showToast(data.result_message)
    }
  } catch {
    toast.showToast('상태 확인에 실패했습니다.', 'error')
  } finally {
    refreshingFax.value = false
  }
}

function goBack(): void {
  router.push('/claims')
}
</script>
