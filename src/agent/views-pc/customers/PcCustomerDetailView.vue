<template>
  <div class="p-6">
    <!-- 뒤로가기 + 타이틀 + 액션 -->
    <div class="flex items-center justify-between mb-6">
      <div class="flex items-center gap-3">
        <button
          class="text-[14px] text-[#888] hover:text-[#FF6B2D] transition-colors"
          @click="router.push({ name: 'customer-list' })"
        >
          &larr; 고객 목록
        </button>
        <h1 class="text-[20px] font-bold text-[#333]">{{ customer?.name ?? '고객 상세' }}</h1>
      </div>
      <div v-if="customer" class="flex items-center gap-2">
        <button
          class="px-4 py-2 text-[13px] text-[#555] border border-[#E0E0E0] rounded-[10px] hover:bg-[#F5F5F5] transition-colors"
          @click="handleStartEdit"
        >
          정보 수정
        </button>
        <button
          class="px-4 py-2 text-[13px] text-[#FF4444] border border-[#FFCCCC] rounded-[10px] hover:bg-[#FFF0F0] transition-colors"
          @click="handleDelete"
        >
          고객 삭제
        </button>
      </div>
    </div>

    <!-- 로딩 -->
    <div v-if="store.loading" class="flex items-center justify-center py-20">
      <p class="text-[14px] text-[#BBB]">불러오는 중...</p>
    </div>

    <!-- Not Found -->
    <div v-else-if="!customer" class="flex items-center justify-center py-20">
      <p class="text-[14px] text-[#AAAAAA]">고객 정보를 찾을 수 없습니다</p>
    </div>

    <!-- 메인 콘텐츠 -->
    <div v-else>
      <!-- 프로필 카드 + CTA -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <!-- 프로필 카드 -->
        <div class="lg:col-span-2 bg-white rounded-xl border border-[#E8E8E8] p-5">
          <div class="flex items-center gap-4">
            <div class="w-[56px] h-[56px] rounded-full bg-[#FFF0E5] flex items-center justify-center flex-shrink-0">
              <span class="text-[22px] font-bold text-[#FF6B2D]">
                {{ customer.name.charAt(0) }}
              </span>
            </div>
            <div class="flex-1">
              <div class="flex items-center gap-3 mb-1">
                <span class="text-[18px] font-bold text-[#222]">{{ customer.name }}</span>
              </div>
              <div class="flex items-center gap-3">
                <p class="text-[14px] text-[#888]">{{ customer.phone }}</p>
                <a
                  :href="'tel:' + customer.phone"
                  class="w-8 h-8 rounded-full bg-[#E8F5E9] flex items-center justify-center hover:bg-[#C8E6C9] transition-colors"
                  title="전화걸기"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#4CAF50" stroke-width="2" stroke-linecap="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg>
                </a>
                <a
                  :href="'sms:' + customer.phone"
                  class="w-8 h-8 rounded-full bg-[#E3F2FD] flex items-center justify-center hover:bg-[#BBDEFB] transition-colors"
                  title="문자보내기"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#2196F3" stroke-width="2" stroke-linecap="round"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>
                </a>
              </div>
              <p class="text-[12px] text-[#AAAAAA] mt-1">등록일 {{ formatDateTime(customer.created_at) }}</p>
            </div>
          </div>
        </div>

        <!-- 보험금 청구하기 CTA -->
        <div class="bg-white rounded-xl border border-[#E8E8E8] p-5 flex flex-col justify-center">
          <button
            class="w-full py-3.5 rounded-[12px] bg-[#FF6B2D] text-white text-[14px] font-semibold hover:bg-[#E56D1E] transition-colors flex items-center justify-center gap-2"
            @click="goToClaim"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M14 2v6h6" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M12 18v-6M9 15h6" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            보험금 청구하기
          </button>
          <p class="text-[12px] text-[#AAAAAA] text-center mt-2">새로운 보험금 청구를 등록합니다</p>
        </div>
      </div>

      <!-- 탭 바 -->
      <div class="flex mb-6 bg-white rounded-xl border border-[#E8E8E8] overflow-hidden">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          class="flex-1 py-3 text-[14px] font-medium transition-all relative hover:bg-[#FAFAFA]"
          :class="activeTab === tab.key ? 'text-[#FF6B2D]' : 'text-[#AAAAAA]'"
          @click="activeTab = tab.key"
        >
          {{ tab.label }}
          <div
            v-if="activeTab === tab.key"
            class="absolute bottom-0 left-1/2 -translate-x-1/2 w-10 h-[2px] bg-[#FF6B2D] rounded-full"
          />
        </button>
      </div>

      <!-- ==================== 기본정보 탭 ==================== -->
      <div v-if="activeTab === 'info'">
        <!-- 수정 모드 -->
        <div v-if="isEditing" class="bg-white rounded-xl border border-[#E8E8E8] p-5 max-w-[900px]">
          <h4 class="text-[15px] font-semibold text-[#FF6B2D] mb-5">정보 수정</h4>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="text-[13px] text-[#888] mb-1 block">이름 *</label>
              <input
                v-model="editForm.name"
                type="text"
                class="w-full bg-[#F8F8F8] rounded-[10px] px-4 py-2.5 text-[14px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D] transition-colors text-[#333]"
              />
            </div>
            <div>
              <label class="text-[13px] text-[#888] mb-1 block">연락처 *</label>
              <input
                :value="editForm.phone"
                type="tel"
                inputmode="numeric"
                maxlength="13"
                class="w-full bg-[#F8F8F8] rounded-[10px] px-4 py-2.5 text-[14px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D] transition-colors text-[#333]"
                @input="handleEditPhoneInput"
              />
            </div>
            <div>
              <label class="text-[13px] text-[#888] mb-1 block">주민등록번호</label>
              <input
                :value="editForm.resident_number"
                type="tel"
                inputmode="numeric"
                maxlength="14"
                :placeholder="customer?.resident_number_masked || '주민등록번호 입력'"
                class="w-full bg-[#F8F8F8] rounded-[10px] px-4 py-2.5 text-[14px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D] transition-colors text-[#333]"
                @input="handleEditRrnInput"
              />
            </div>
            <div>
              <label class="text-[13px] text-[#888] mb-1 block">성별</label>
              <div class="flex gap-2">
                <button
                  v-for="g in genderOptions"
                  :key="g.value"
                  type="button"
                  class="flex-1 py-2.5 rounded-[10px] text-[13px] font-medium border transition-all hover:opacity-80"
                  :class="editForm.gender === g.value ? 'bg-[#FFF0E5] border-[#FF6B2D] text-[#FF6B2D]' : 'bg-[#F8F8F8] border-[#E8E8E8] text-[#999]'"
                  @click="editForm.gender = editForm.gender === g.value ? '' : g.value; autoFilledFromRrn.gender = false"
                >
                  {{ g.label }}
                </button>
              </div>
            </div>
            <div>
              <label class="text-[13px] text-[#888] mb-1 block">생년월일</label>
              <input
                v-model="editForm.birth_date"
                type="date"
                class="w-full bg-[#F8F8F8] rounded-[10px] px-4 py-2.5 text-[14px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D] transition-colors text-[#333]"
                @change="autoFilledFromRrn.birth_date = false"
              />
            </div>
            <div>
              <label class="text-[13px] text-[#888] mb-1 block">주소</label>
              <input
                v-model="editForm.address"
                type="text"
                class="w-full bg-[#F8F8F8] rounded-[10px] px-4 py-2.5 text-[14px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D] transition-colors text-[#333]"
              />
            </div>
            <div>
              <label class="text-[13px] text-[#888] mb-1 block">상세주소</label>
              <input
                v-model="editForm.detailed_address"
                type="text"
                class="w-full bg-[#F8F8F8] rounded-[10px] px-4 py-2.5 text-[14px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D] transition-colors text-[#333]"
              />
            </div>
            <div>
              <label class="text-[13px] text-[#888] mb-1 block">직업</label>
              <input
                v-model="editForm.job"
                type="text"
                class="w-full bg-[#F8F8F8] rounded-[10px] px-4 py-2.5 text-[14px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D] transition-colors text-[#333]"
              />
            </div>
            <div>
              <label class="text-[13px] text-[#888] mb-1 block">통신사</label>
              <select
                v-model="editForm.telecom"
                class="w-full bg-[#F8F8F8] rounded-[10px] px-4 py-2.5 text-[14px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D] transition-colors text-[#333] appearance-none"
              >
                <option value="">선택안함</option>
                <option v-for="t in telecomOptions" :key="t" :value="t">{{ t }}</option>
              </select>
            </div>
            <div>
              <label class="text-[13px] text-[#888] mb-1 block">병원</label>
              <input
                v-model="editForm.hospital"
                type="text"
                placeholder="병원명 입력"
                class="w-full bg-[#F8F8F8] rounded-[10px] px-4 py-2.5 text-[14px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D] transition-colors text-[#333]"
              />
            </div>
            <div>
              <label class="text-[13px] text-[#888] mb-1 block">고객유입경로</label>
              <select
                v-model="editForm.acquisition_channel"
                class="w-full bg-[#F8F8F8] rounded-[10px] px-4 py-2.5 text-[14px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D] transition-colors text-[#333] appearance-none"
              >
                <option value="">선택안함</option>
                <option v-for="ch in acquisitionChannelOptions" :key="ch" :value="ch">{{ ch }}</option>
              </select>
            </div>
            <div>
              <label class="text-[13px] text-[#888] mb-1 block">월납보험료</label>
              <input
                v-model="editForm.monthly_premium"
                type="number"
                inputmode="numeric"
                placeholder="금액 입력"
                class="w-full bg-[#F8F8F8] rounded-[10px] px-4 py-2.5 text-[14px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D] transition-colors text-[#333]"
              />
            </div>
          </div>
          <div class="flex justify-end gap-2 mt-5">
            <button
              class="px-5 py-2.5 rounded-[10px] border border-[#E0E0E0] text-[13px] text-[#666] font-medium hover:bg-[#F5F5F5] transition-colors"
              @click="cancelEdit"
            >
              취소
            </button>
            <button
              :disabled="editSaving"
              class="px-5 py-2.5 rounded-[10px] bg-[#FF6B2D] text-white text-[13px] font-medium hover:bg-[#E56D1E] disabled:opacity-50 transition-colors"
              @click="handleSaveEdit"
            >
              {{ editSaving ? '저장 중...' : '저장' }}
            </button>
          </div>
        </div>

        <!-- 읽기 모드: 2컬럼 그리드 -->
        <div v-else class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div class="bg-white rounded-xl border border-[#E8E8E8] p-5">
            <h4 class="text-[14px] font-semibold text-[#333] mb-3">개인 정보</h4>
            <InfoRow label="연락처" :value="customer.phone" />
            <div class="flex items-center justify-between py-2.5 border-b border-[#F5F5F5] last:border-0">
              <span class="text-[13px] text-[#888]">주민등록번호</span>
              <div class="flex items-center gap-2">
                <span class="text-[13px] text-[#333]">{{ showRrn && fullRrnData ? fullRrn : maskedRrn }}</span>
                <button
                  v-if="customer.resident_number_masked"
                  type="button"
                  class="p-1 text-[#AAAAAA] hover:text-[#FF6B2D] transition-colors"
                  :disabled="rrnLoading"
                  @click="toggleRrn"
                >
                  <svg v-if="!showRrn" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 01-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                </button>
              </div>
            </div>
            <InfoRow label="성별" :value="genderLabel(customer.gender)" />
            <InfoRow label="생년월일" :value="customer.birth_date ? formatDate(customer.birth_date) : '-'" />
          </div>
          <div class="bg-white rounded-xl border border-[#E8E8E8] p-5">
            <h4 class="text-[14px] font-semibold text-[#333] mb-3">추가 정보</h4>
            <InfoRow label="주소" :value="customer.address ?? '-'" />
            <InfoRow label="상세주소" :value="customer.detailed_address ?? '-'" />
            <InfoRow label="직업" :value="customer.job ?? '-'" />
            <InfoRow label="통신사" :value="customer.telecom ?? '-'" />
            <InfoRow label="병원" :value="customer.hospital ?? '-'" />
            <InfoRow label="고객유입경로" :value="customer.acquisition_channel ?? '-'" />
            <InfoRow label="월납보험료" :value="customer.monthly_premium ? formatMoney(customer.monthly_premium) : '-'" />
            <InfoRow label="최초등록일" :value="formatDateTime(customer.created_at)" />
          </div>
        </div>

      </div>

      <!-- ==================== 가입보험 탭 ==================== -->
      <div v-if="activeTab === 'contracts'">
        <!-- 계약 추가 버튼 -->
        <div class="flex justify-end mb-4">
          <button
            v-if="!showContractForm"
            class="px-4 py-2.5 border-2 border-dashed border-[#E0E0E0] text-[13px] text-[#888] font-medium rounded-[12px] hover:border-[#FF6B2D] hover:text-[#FF6B2D] transition-colors flex items-center gap-1.5"
            @click="startContractAdd"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            보험 계약 추가
          </button>
        </div>

        <!-- 계약 추가/수정 폼 -->
        <div v-if="showContractForm" class="bg-white rounded-xl border border-[#E8E8E8] p-5 mb-6 max-w-[900px]">
          <div class="flex items-center justify-between mb-5">
            <h4 class="text-[15px] font-semibold text-[#FF6B2D]">
              {{ editingContractId ? '계약 수정' : '계약 등록' }}
            </h4>
            <select
              v-model="contractForm.contract_source"
              class="bg-[#F8F8F8] rounded-[8px] px-3 py-1.5 text-[13px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D] transition-colors text-[#333] appearance-none"
            >
              <option value="">출처 선택</option>
              <option value="상주DB">상주DB</option>
              <option value="배분DB">배분DB</option>
              <option value="기타">기타</option>
            </select>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="text-[13px] text-[#888] mb-1 block">계약자</label>
              <input
                v-model="contractForm.contractor"
                type="text"
                placeholder="계약자명"
                class="w-full bg-[#F8F8F8] rounded-[10px] px-4 py-2.5 text-[14px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D] transition-colors text-[#333]"
              />
            </div>
            <div>
              <label class="text-[13px] text-[#888] mb-1 flex items-center gap-2">
                피보험자
                <label class="flex items-center gap-1 cursor-pointer">
                  <input
                    v-model="sameAsContractor"
                    type="checkbox"
                    class="w-3.5 h-3.5 accent-[#FF6B2D]"
                  />
                  <span class="text-[11px] text-[#999]">상동</span>
                </label>
              </label>
              <input
                v-model="contractForm.insured_person"
                :disabled="sameAsContractor"
                type="text"
                :placeholder="sameAsContractor ? contractForm.contractor || '계약자와 동일' : '피보험자명'"
                :class="[
                  'w-full bg-[#F8F8F8] rounded-[10px] px-4 py-2.5 text-[14px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D] transition-colors',
                  sameAsContractor ? 'text-[#999]' : 'text-[#333]',
                ]"
              />
            </div>
            <div>
              <label class="text-[13px] text-[#888] mb-1 block">보험사 *</label>
              <select
                v-model="contractForm.company_id"
                class="w-full bg-[#F8F8F8] rounded-[10px] px-4 py-2.5 text-[14px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D] transition-colors text-[#333] appearance-none"
              >
                <option value="">선택해주세요</option>
                <option v-for="c in insuranceCompanies" :key="c.company_id" :value="c.company_id">
                  {{ c.company_name }}
                </option>
              </select>
            </div>
            <div>
              <label class="text-[13px] text-[#888] mb-1 block">보험상품명 *</label>
              <input
                v-model="contractForm.insurance_product"
                type="text"
                placeholder="예: 무배당 건강보험"
                class="w-full bg-[#F8F8F8] rounded-[10px] px-4 py-2.5 text-[14px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D] transition-colors text-[#333]"
              />
            </div>
            <div>
              <label class="text-[13px] text-[#888] mb-1 block">계약금액</label>
              <input
                v-model="contractForm.contract_amount"
                type="number"
                inputmode="numeric"
                placeholder="원"
                class="w-full bg-[#F8F8F8] rounded-[10px] px-4 py-2.5 text-[14px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D] transition-colors text-[#333]"
              />
            </div>
            <div>
              <label class="text-[13px] text-[#888] mb-1 block">체결일</label>
              <input
                v-model="contractForm.contract_date"
                type="date"
                class="w-full bg-[#F8F8F8] rounded-[10px] px-4 py-2.5 text-[14px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D] transition-colors text-[#333]"
              />
            </div>
            <div>
              <label class="text-[13px] text-[#888] mb-1 block">계약상태</label>
              <select
                v-model="contractForm.contract_status"
                class="w-full bg-[#F8F8F8] rounded-[10px] px-4 py-2.5 text-[14px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D] transition-colors text-[#333] appearance-none"
              >
                <option v-for="s in contractStatusOptions" :key="s.value" :value="s.value">
                  {{ s.label }}
                </option>
              </select>
            </div>
            <div>
              <label class="text-[13px] text-[#888] mb-1 block">납입방법</label>
              <input
                v-model="contractForm.payment_method"
                type="text"
                placeholder="예: 월납"
                class="w-full bg-[#F8F8F8] rounded-[10px] px-4 py-2.5 text-[14px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D] transition-colors text-[#333]"
              />
            </div>
            <div class="md:col-span-2">
              <label class="text-[13px] text-[#888] mb-1 block">비고</label>
              <input
                v-model="contractForm.notes"
                type="text"
                class="w-full bg-[#F8F8F8] rounded-[10px] px-4 py-2.5 text-[14px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D] transition-colors text-[#333]"
              />
            </div>
          </div>
          <div class="flex justify-end gap-2 mt-5">
            <button
              class="px-5 py-2.5 rounded-[10px] border border-[#E0E0E0] text-[13px] text-[#666] font-medium hover:bg-[#F5F5F5] transition-colors"
              @click="resetContractForm"
            >
              취소
            </button>
            <button
              :disabled="contractSaving"
              class="px-5 py-2.5 rounded-[10px] bg-[#FF6B2D] text-white text-[13px] font-medium hover:bg-[#E56D1E] disabled:opacity-50 transition-colors"
              @click="handleSaveContract"
            >
              {{ contractSaving ? '저장 중...' : (editingContractId ? '수정' : '등록') }}
            </button>
          </div>
        </div>

        <!-- 계약 목록 테이블 -->
        <div v-if="store.contracts.length > 0" class="bg-white rounded-xl border border-[#E8E8E8] overflow-hidden">
          <table class="min-w-full divide-y divide-[#E8E8E8]">
            <thead class="bg-[#FAFAFA]">
              <tr>
                <th class="px-5 py-3 text-left text-[12px] font-medium text-[#999] uppercase">보험상품</th>
                <th class="px-5 py-3 text-left text-[12px] font-medium text-[#999] uppercase">보험사</th>
                <th class="px-5 py-3 text-left text-[12px] font-medium text-[#999] uppercase hidden md:table-cell">계약자</th>
                <th class="px-5 py-3 text-left text-[12px] font-medium text-[#999] uppercase hidden md:table-cell">피보험자</th>
                <th class="px-5 py-3 text-right text-[12px] font-medium text-[#999] uppercase">계약금액</th>
                <th class="px-5 py-3 text-left text-[12px] font-medium text-[#999] uppercase hidden lg:table-cell">체결일</th>
                <th class="px-5 py-3 text-center text-[12px] font-medium text-[#999] uppercase">출처</th>
                <th class="px-5 py-3 text-center text-[12px] font-medium text-[#999] uppercase">상태</th>
                <th class="px-5 py-3 text-center text-[12px] font-medium text-[#999] uppercase">관리</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#F0F0F0]">
              <tr
                v-for="contract in store.contracts"
                :key="contract.contract_id"
                class="hover:bg-[#FAFAFA] transition-colors"
              >
                <td class="px-5 py-3.5 text-[13px] font-medium text-[#333]">{{ contract.insurance_product ?? '-' }}</td>
                <td class="px-5 py-3.5 text-[13px] text-[#666]">{{ contract.insurance_company?.company_name ?? '-' }}</td>
                <td class="px-5 py-3.5 text-[13px] text-[#666] hidden md:table-cell">{{ contract.contractor ?? '-' }}</td>
                <td class="px-5 py-3.5 text-[13px] text-[#666] hidden md:table-cell">{{ contract.insured_person ?? '-' }}</td>
                <td class="px-5 py-3.5 text-[13px] font-semibold text-[#333] text-right">{{ contract.contract_amount ? formatCurrency(contract.contract_amount) + '원' : '-' }}</td>
                <td class="px-5 py-3.5 text-[13px] text-[#666] hidden lg:table-cell">{{ contract.contract_date ? formatDate(contract.contract_date) : '-' }}</td>
                <td class="px-5 py-3.5 text-center">
                  <span v-if="contract.contract_source" class="text-[11px] px-2 py-0.5 rounded-full bg-[#F0F0F0] text-[#666]">{{ contract.contract_source }}</span>
                  <span v-else class="text-[12px] text-[#CCC]">-</span>
                </td>
                <td class="px-5 py-3.5 text-center">
                  <StatusBadge
                    v-if="contract.contract_status"
                    :label="contractStatusLabel(contract.contract_status)"
                    :variant="contractStatusVariant(contract.contract_status)"
                  />
                </td>
                <td class="px-5 py-3.5 text-center">
                  <div class="flex items-center justify-center gap-1">
                    <button
                      class="p-1.5 text-[#AAAAAA] hover:text-[#FF6B2D] transition-colors"
                      title="수정"
                      @click="startContractEdit(contract)"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                    </button>
                    <button
                      class="p-1.5 text-[#AAAAAA] hover:text-[#FF4444] transition-colors"
                      title="삭제"
                      @click="handleDeleteContract(contract.contract_id)"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div
          v-if="store.contracts.length === 0 && !showContractForm"
          class="flex flex-col items-center py-16"
        >
          <p class="text-[14px] text-[#AAAAAA]">체결된 보험이 없습니다</p>
        </div>

        <!-- ===== 메모 섹션 ===== -->
        <div class="border-t border-[#E8E8E8] mt-6 pt-6">
          <!-- 메모 추가 폼 (상단) -->
          <div class="bg-white rounded-xl border border-[#E8E8E8] p-5 mb-6">
            <h4 class="text-[14px] font-semibold text-[#333] mb-4">메모 추가</h4>
            <div class="grid grid-cols-1 lg:grid-cols-4 gap-4 items-end">
              <div>
                <label class="text-[13px] text-[#888] mb-1 block">진도</label>
                <select
                  v-model="newMemoProgress"
                  class="w-full bg-[#F8F8F8] rounded-[10px] px-4 py-2.5 text-[14px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D] transition-colors text-[#333] appearance-none"
                >
                  <option value="">선택</option>
                  <option value="1차">1차</option>
                  <option value="2차">2차</option>
                  <option value="3차">3차</option>
                  <option value="체결">체결</option>
                  <option value="미체결">미체결</option>
                  <option value="기타">기타</option>
                </select>
              </div>
              <div class="lg:col-span-2">
                <FormTextarea
                  v-model="newMemoContent"
                  placeholder="메모를 입력하세요"
                  :rows="2"
                />
              </div>
              <div class="flex items-center gap-3">
                <input
                  v-model="newMemoDate"
                  type="date"
                  class="flex-1 bg-[#F8F8F8] rounded-[10px] px-3 py-2.5 text-[13px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D] transition-colors text-[#333]"
                />
                <button
                  class="px-5 py-2.5 bg-[#FF6B2D] text-white text-[13px] font-medium rounded-[10px] hover:bg-[#E56D1E] transition-colors whitespace-nowrap"
                  @click="handleAddMemo"
                >
                  저장
                </button>
              </div>
            </div>
            <div class="mt-3 flex items-center gap-3">
              <input ref="newMemoFileInput" type="file" multiple accept="image/*,.pdf,.heic,.heif" class="hidden" @change="onNewMemoFileChange" />
              <button
                class="flex items-center gap-1.5 text-[12px] text-[#888] bg-white border border-[#E0E0E0] rounded-[8px] px-3 py-2 hover:bg-[#F5F5F5] transition-colors"
                @click="newMemoFileInput?.click()"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48"/></svg>
                파일 첨부 (최대 5개)
              </button>
              <div v-if="newMemoFiles.length > 0" class="flex flex-wrap gap-2">
                <div v-for="(file, idx) in newMemoFiles" :key="idx" class="flex items-center gap-1 bg-[#F5F5F5] rounded-[6px] px-2 py-1 text-[12px] text-[#666]">
                  <span class="max-w-[150px] truncate">{{ file.name }}</span>
                  <button class="text-[#AAA] hover:text-[#FF4444] ml-0.5" @click="newMemoFiles.splice(idx, 1)">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- 메모 목록 -->
          <div>
              <!-- 정렬 토글 -->
              <div v-if="store.memos.length > 0" class="flex items-center justify-between mb-4">
                <span class="text-[13px] text-[#888]">총 <span class="font-semibold text-[#FF6B2D]">{{ store.memos.length }}</span>건</span>
                <button
                  class="flex items-center gap-1 text-[12px] text-[#888] bg-white border border-[#E0E0E0] rounded-full px-3 py-1.5 hover:bg-[#F5F5F5] transition-colors"
                  @click="toggleMemoSort"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path v-if="memoSortOrder === 'desc'" d="M12 5v14M19 12l-7 7-7-7" />
                    <path v-else d="M12 19V5M5 12l7-7 7 7" />
                  </svg>
                  {{ memoSortOrder === 'desc' ? '최신순' : '오래된순' }}
                </button>
              </div>

              <!-- 메모 리스트 -->
              <div class="flex flex-col gap-3">
                <div
                  v-for="memo in sortedMemos"
                  :key="memo.memo_id"
                  class="bg-white rounded-xl border border-[#E8E8E8] p-5"
                >
                  <!-- 수정 모드 -->
                  <div v-if="editingMemoId === memo.memo_id">
                    <div class="mb-2">
                      <label class="text-[13px] text-[#888] mb-1 block">진도</label>
                      <select
                        v-model="editMemoProgress"
                        class="w-full bg-[#F8F8F8] rounded-[10px] px-4 py-2.5 text-[14px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D] transition-colors text-[#333] appearance-none"
                      >
                        <option value="">선택</option>
                        <option value="1차">1차</option>
                        <option value="2차">2차</option>
                        <option value="3차">3차</option>
                        <option value="체결">체결</option>
                        <option value="미체결">미체결</option>
                        <option value="기타">기타</option>
                      </select>
                    </div>
                    <textarea
                      v-model="editMemoContent"
                      rows="3"
                      class="w-full bg-[#F8F8F8] rounded-[8px] px-3 py-2.5 text-[13px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D] resize-none text-[#333]"
                    />
                    <!-- 기존 첨부파일 -->
                    <div v-if="memo.attachment_urls && memo.attachment_urls.length > 0" class="flex flex-wrap gap-2 mt-2">
                      <div
                        v-for="att in memo.attachment_urls"
                        :key="att.path"
                        class="flex items-center gap-1 rounded-[6px] px-2.5 py-1.5 text-[12px]"
                        :class="editMemoRemoveAttachments.includes(att.path) ? 'bg-[#FFF0F0] text-[#FF4444] line-through' : 'bg-[#F0F4FF] text-[#4A6FA5]'"
                      >
                        <span class="max-w-[150px] truncate">{{ att.name }}</span>
                        <button class="ml-1" @click="toggleRemoveAttachment(att.path)">
                          <svg v-if="!editMemoRemoveAttachments.includes(att.path)" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                          <svg v-else width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12h18"/><path d="M12 3v18"/></svg>
                        </button>
                      </div>
                    </div>
                    <!-- 새 파일 첨부 -->
                    <div class="mt-2">
                      <input ref="editMemoFileInput" type="file" multiple accept="image/*,.pdf,.heic,.heif" class="hidden" @change="onEditMemoFileChange" />
                      <button
                        class="flex items-center gap-1.5 text-[12px] text-[#888] bg-white border border-[#E0E0E0] rounded-[8px] px-3 py-1.5 hover:bg-[#F5F5F5] transition-colors"
                        @click="editMemoFileInput?.click()"
                      >
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48"/></svg>
                        파일 추가
                      </button>
                      <div v-if="editMemoFiles.length > 0" class="flex flex-wrap gap-2 mt-1.5">
                        <div v-for="(file, idx) in editMemoFiles" :key="idx" class="flex items-center gap-1 bg-[#F5F5F5] rounded-[6px] px-2 py-1 text-[12px] text-[#666]">
                          <span class="max-w-[150px] truncate">{{ file.name }}</span>
                          <button class="text-[#AAA] hover:text-[#FF4444] ml-0.5" @click="editMemoFiles.splice(idx, 1)">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                          </button>
                        </div>
                      </div>
                    </div>
                    <div class="flex justify-end gap-2 mt-3">
                      <button
                        class="px-4 py-2 rounded-[8px] border border-[#E0E0E0] text-[12px] text-[#666] hover:bg-[#F5F5F5] transition-colors"
                        @click="cancelMemoEdit"
                      >
                        취소
                      </button>
                      <button
                        class="px-4 py-2 rounded-[8px] bg-[#FF6B2D] text-white text-[12px] hover:bg-[#E56D1E] transition-colors"
                        @click="handleSaveMemoEdit(memo.memo_id)"
                      >
                        저장
                      </button>
                    </div>
                  </div>
                  <!-- 읽기 모드 -->
                  <div v-else>
                    <div class="flex items-start justify-between">
                      <div class="flex-1">
                        <div v-if="memo.progress" class="flex gap-2 mb-1">
                          <span class="text-[11px] px-2 py-0.5 rounded-full bg-[#E3F2FD] text-[#1976D2]">{{ memo.progress }}</span>
                        </div>
                        <p class="text-[13px] text-[#333] leading-[1.6] whitespace-pre-line">{{ memo.content }}</p>
                        <div v-if="memo.attachment_urls && memo.attachment_urls.length > 0" class="flex flex-wrap gap-2 mt-2">
                          <a
                            v-for="att in memo.attachment_urls"
                            :key="att.path"
                            :href="att.url"
                            target="_blank"
                            class="flex items-center gap-1 bg-[#F0F4FF] rounded-[6px] px-2.5 py-1.5 text-[12px] text-[#4A6FA5] no-underline hover:bg-[#E0EAFF] transition-colors"
                          >
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48"/></svg>
                            <span class="max-w-[150px] truncate">{{ att.name }}</span>
                          </a>
                        </div>
                        <p class="text-[11px] text-[#AAAAAA] mt-2">{{ formatDate(memo.memo_date) }}</p>
                      </div>
                      <div class="flex items-center gap-1 flex-shrink-0 ml-3">
                        <button
                          class="p-1.5 text-[#AAAAAA] hover:text-[#FF6B2D] transition-colors"
                          title="수정"
                          @click="startMemoEdit(memo)"
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                        </button>
                        <button
                          class="p-1.5 text-[#AAAAAA] hover:text-[#FF4444] transition-colors"
                          title="삭제"
                          @click="handleDeleteMemo(memo.memo_id)"
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div
                  v-if="store.memos.length === 0"
                  class="flex flex-col items-center py-12"
                >
                  <p class="text-[14px] text-[#AAAAAA]">작성된 메모가 없습니다</p>
                </div>
              </div>
          </div>
        </div>
      </div>

      <!-- ==================== 청구이력 탭 ==================== -->
      <div v-if="activeTab === 'claims'">
        <div v-if="store.claims.length > 0" class="bg-white rounded-xl border border-[#E8E8E8] overflow-hidden">
          <table class="min-w-full divide-y divide-[#E8E8E8]">
            <thead class="bg-[#FAFAFA]">
              <tr>
                <th class="px-5 py-3 text-left text-[12px] font-medium text-[#999] uppercase">No.</th>
                <th class="px-5 py-3 text-left text-[12px] font-medium text-[#999] uppercase">보험사 / 청구서</th>
                <th class="px-5 py-3 text-left text-[12px] font-medium text-[#999] uppercase">청구일</th>
                <th class="px-5 py-3 text-right text-[12px] font-medium text-[#999] uppercase">청구금액</th>
                <th class="px-5 py-3 text-center text-[12px] font-medium text-[#999] uppercase">청구상태</th>
                <th class="px-5 py-3 text-center text-[12px] font-medium text-[#999] uppercase">팩스</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#F0F0F0]">
              <tr
                v-for="claim in store.claims"
                :key="claim.claim_id"
                class="hover:bg-[#FAFAFA] transition-colors cursor-pointer"
                @click="goToClaimDetail(claim.claim_id)"
              >
                <td class="px-5 py-3.5 text-[13px] text-[#999]">#{{ claim.claim_id }}</td>
                <td class="px-5 py-3.5">
                  <p class="text-[13px] font-medium text-[#333]">
                    {{ claim.claim_form?.insurance_company?.company_name ?? claim.claim_form?.form_name ?? '-' }}
                  </p>
                </td>
                <td class="px-5 py-3.5 text-[13px] text-[#666]">{{ formatDate(claim.claim_date ?? claim.created_at) }}</td>
                <td class="px-5 py-3.5 text-[13px] font-semibold text-[#333] text-right">{{ claim.claim_amount ? formatCurrency(claim.claim_amount) + '원' : '-' }}</td>
                <td class="px-5 py-3.5 text-center">
                  <StatusBadge
                    :label="claimStatusLabel(claim.claim_status)"
                    :variant="claimStatusVariant(claim.claim_status)"
                  />
                </td>
                <td class="px-5 py-3.5 text-center">
                  <span :class="faxStatusColor(claim.fax_status)" class="text-[12px]">{{ faxStatusLabel(claim.fax_status) }}</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div
          v-if="store.claims.length === 0"
          class="flex flex-col items-center py-16"
        >
          <p class="text-[14px] text-[#AAAAAA]">청구 이력이 없습니다</p>
        </div>
      </div>

      <!-- ==================== 보험조회 탭 ==================== -->
      <div v-if="activeTab === 'inquiries'">
        <div v-if="codefLogsLoading" class="flex items-center justify-center py-20">
          <p class="text-[14px] text-[#BBB]">불러오는 중...</p>
        </div>

        <template v-else>
          <div v-if="codefLogs.length === 0" class="flex items-center justify-center py-20">
            <p class="text-[14px] text-[#AAAAAA]">조회 이력이 없습니다</p>
          </div>

          <div v-else class="bg-white rounded-xl border border-[#E8E8E8] overflow-hidden">
            <table class="w-full">
              <thead>
                <tr class="bg-[#FAFAFA] border-b border-[#E8E8E8]">
                  <th class="px-4 py-3 text-left text-[12px] font-semibold text-[#888]">조회 유형</th>
                  <th class="px-4 py-3 text-left text-[12px] font-semibold text-[#888]">상태</th>
                  <th class="px-4 py-3 text-left text-[12px] font-semibold text-[#888]">조회 건수</th>
                  <th class="px-4 py-3 text-left text-[12px] font-semibold text-[#888]">조회일시</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="log in codefLogs"
                  :key="log.log_id"
                  class="border-b border-[#F5F5F5] last:border-0"
                >
                  <td class="px-4 py-3 text-[13px] text-[#333] font-medium">{{ codefApiTypeLabel(log.api_type) }}</td>
                  <td class="px-4 py-3">
                    <StatusBadge
                      :label="codefStatusLabel(log.status)"
                      :variant="codefStatusVariant(log.status)"
                    />
                  </td>
                  <td class="px-4 py-3 text-[13px] text-[#666]">{{ log.result_count != null ? log.result_count + '건' : '-' }}</td>
                  <td class="px-4 py-3 text-[13px] text-[#888]">{{ formatDateTime(log.created_at) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </template>
      </div>

      <!-- ===== 미팅활동 탭 ===== -->
      <div v-if="activeTab === 'meetings'">
        <div class="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <div v-for="round in 4" :key="round" class="rounded-xl border border-[#E8E8E8] overflow-hidden"
            :style="{ borderLeft: `4px solid ${['#FFD4B8','#FFB380','#FF8C40','#FF6B2D'][round-1]}`, backgroundColor: ['#FFFCF9','#FFF9F4','#FFF6EF','#FFF3EA'][round-1] }">
            <div
              class="flex items-center justify-between px-5 py-4 cursor-pointer transition-colors"
              :class="'hover:bg-[#FFF0E5]/40'"
              @click="toggleMeetingAccordion(round)"
            >
              <div class="flex items-center gap-3">
                <span class="w-8 h-8 rounded-full flex items-center justify-center text-[13px] font-bold"
                  :class="getMeetingForRound(round) ? 'bg-[#FF6B2D] text-white' : 'bg-[#E8E8E8] text-[#999]'"
                >{{ round }}</span>
                <div>
                  <p class="text-[14px] font-semibold text-[#333]">{{ meetingRoundTitle(round) }}</p>
                  <p class="text-[12px] text-[#AAAAAA]">{{ meetingRoundSubtitle(round) }}</p>
                </div>
              </div>
              <div class="flex items-center gap-3">
                <span v-if="getMeetingForRound(round)" class="text-[12px] text-[#FF6B2D] font-medium bg-[#FFF0E5] px-2.5 py-1 rounded-full">등록됨</span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#999" stroke-width="2"
                  class="transition-transform" :class="openMeetingRounds.includes(round) ? 'rotate-180' : ''"
                ><polyline points="6 9 12 15 18 9"/></svg>
              </div>
            </div>

            <Transition name="slide">
              <div v-if="openMeetingRounds.includes(round)" class="px-5 pb-5 border-t border-[#F0F0F0]">
                <template v-if="getMeetingForRound(round) && meetingFormRound !== round">
                  <div class="grid grid-cols-2 gap-x-6 gap-y-2 mt-4 text-[13px]">
                    <div v-if="getMeetingForRound(round)!.meeting_datetime" class="flex justify-between">
                      <span class="text-[#888]">일시</span>
                      <span class="text-[#333]">{{ formatDateTime(getMeetingForRound(round)!.meeting_datetime!) }}</span>
                    </div>
                    <div v-if="getMeetingForRound(round)!.meeting_place" class="flex justify-between">
                      <span class="text-[#888]">장소</span>
                      <span class="text-[#333]">{{ getMeetingForRound(round)!.meeting_place }}</span>
                    </div>
                    <div v-if="getMeetingForRound(round)!.companion" class="flex justify-between">
                      <span class="text-[#888]">동반자</span>
                      <span class="text-[#333]">{{ getMeetingForRound(round)!.companion }}</span>
                    </div>

                    <template v-if="round === 1">
                      <div class="flex justify-between"><span class="text-[#888]">보험조회 동의</span><span class="text-[#333]">{{ getMeetingForRound(round)!.insurance_check_agreed ? 'O' : 'X' }}</span></div>
                      <div v-if="getMeetingForRound(round)!.existing_premium" class="flex justify-between"><span class="text-[#888]">기존 보험료</span><span class="text-[#333]">{{ formatMoney(getMeetingForRound(round)!.existing_premium!) }}</span></div>
                      <div v-if="getMeetingForRound(round)!.customer_needs" class="col-span-2 flex justify-between"><span class="text-[#888]">고객 니즈</span><span class="text-[#333] text-right max-w-[70%]">{{ getMeetingForRound(round)!.customer_needs }}</span></div>
                      <div class="flex justify-between"><span class="text-[#888]">보장분석 요청</span><span class="text-[#333]">{{ getMeetingForRound(round)!.analysis_requested ? 'O' : 'X' }}</span></div>
                      <div v-if="getMeetingForRound(round)!.expected_amount" class="flex justify-between"><span class="text-[#888]">예상 계약금액</span><span class="text-[#333]">{{ formatMoney(getMeetingForRound(round)!.expected_amount!) }}</span></div>
                    </template>

                    <template v-if="round === 2">
                      <div class="flex justify-between"><span class="text-[#888]">보장분석 완료</span><span class="text-[#333]">{{ getMeetingForRound(round)!.analysis_completed ? 'O' : 'X' }}</span></div>
                      <div v-if="getMeetingForRound(round)!.proposed_company" class="flex justify-between"><span class="text-[#888]">제안 보험사</span><span class="text-[#333]">{{ getMeetingForRound(round)!.proposed_company }}</span></div>
                      <div v-if="getMeetingForRound(round)!.proposed_premium" class="flex justify-between"><span class="text-[#888]">제안 보험료</span><span class="text-[#333]">{{ formatMoney(getMeetingForRound(round)!.proposed_premium!) }}</span></div>
                      <div v-if="getMeetingForRound(round)!.customer_reaction" class="col-span-2 flex justify-between"><span class="text-[#888]">고객 반응</span><span class="text-[#333] text-right max-w-[70%]">{{ getMeetingForRound(round)!.customer_reaction }}</span></div>
                      <div v-if="getMeetingForRound(round)!.rejection_reason" class="col-span-2 flex justify-between"><span class="text-[#888]">거절 사유</span><span class="text-[#333] text-right max-w-[70%]">{{ getMeetingForRound(round)!.rejection_reason }}</span></div>
                    </template>

                    <template v-if="round === 3">
                      <div v-if="getMeetingForRound(round)!.final_proposed_premium" class="flex justify-between"><span class="text-[#888]">최종 제안 보험료</span><span class="text-[#333]">{{ formatMoney(getMeetingForRound(round)!.final_proposed_premium!) }}</span></div>
                      <div class="flex justify-between"><span class="text-[#888]">가입 의사</span><span class="text-[#333]">{{ getMeetingForRound(round)!.intent_to_join ? 'O' : 'X' }}</span></div>
                      <div class="flex justify-between"><span class="text-[#888]">심사 진행</span><span class="text-[#333]">{{ getMeetingForRound(round)!.underwriting_started ? 'O' : 'X' }}</span></div>
                      <div v-if="getMeetingForRound(round)!.contract_amount" class="flex justify-between"><span class="text-[#888]">계약 체결금액</span><span class="text-[#333]">{{ formatMoney(getMeetingForRound(round)!.contract_amount!) }}</span></div>
                      <div v-if="getMeetingForRound(round)!.non_contract_reason" class="col-span-2 flex justify-between"><span class="text-[#888]">미체결 사유</span><span class="text-[#333] text-right max-w-[70%]">{{ getMeetingForRound(round)!.non_contract_reason }}</span></div>
                    </template>

                    <template v-if="round === 4">
                      <div v-if="getMeetingForRound(round)!.final_contract_amount" class="flex justify-between"><span class="text-[#888]">최종 체결금액</span><span class="text-[#333]">{{ formatMoney(getMeetingForRound(round)!.final_contract_amount!) }}</span></div>
                      <div class="flex justify-between"><span class="text-[#888]">증권 전달</span><span class="text-[#333]">{{ getMeetingForRound(round)!.policy_delivered ? 'O' : 'X' }}</span></div>
                      <div v-if="getMeetingForRound(round)!.family_additional" class="col-span-2 flex justify-between"><span class="text-[#888]">가족 추가계약</span><span class="text-[#333] text-right max-w-[70%]">{{ getMeetingForRound(round)!.family_additional }}</span></div>
                      <div v-if="getMeetingForRound(round)!.referral_secured" class="col-span-2 flex justify-between"><span class="text-[#888]">소개 고객 확보</span><span class="text-[#333] text-right max-w-[70%]">{{ getMeetingForRound(round)!.referral_secured }}</span></div>
                      <div v-if="getMeetingForRound(round)!.followup_schedule" class="flex justify-between"><span class="text-[#888]">사후관리 일정</span><span class="text-[#333]">{{ formatDate(getMeetingForRound(round)!.followup_schedule!) }}</span></div>
                      <div v-if="getMeetingForRound(round)!.final_result" class="col-span-2 flex justify-between"><span class="text-[#888]">최종 상담 결과</span><span class="text-[#333] text-right max-w-[70%]">{{ getMeetingForRound(round)!.final_result }}</span></div>
                    </template>

                    <div v-if="getMeetingForRound(round)!.next_meeting_date" class="flex justify-between"><span class="text-[#888]">다음 미팅 예약</span><span class="text-[#333]">{{ formatDateTime(getMeetingForRound(round)!.next_meeting_date!) }}</span></div>
                    <div v-if="getMeetingForRound(round)!.notes" class="col-span-2 flex justify-between"><span class="text-[#888]">메모</span><span class="text-[#333] text-right max-w-[70%] whitespace-pre-line">{{ getMeetingForRound(round)!.notes }}</span></div>
                  </div>
                  <div class="flex gap-2 mt-4">
                    <button class="px-4 py-2 rounded-[8px] border border-[#E0E0E0] text-[13px] text-[#666] hover:bg-[#F5F5F5]" @click="startMeetingEdit(round)">수정</button>
                    <button class="px-4 py-2 rounded-[8px] border border-[#FFD0D0] text-[13px] text-[#FF4444] hover:bg-[#FFF0F0]" @click="handleDeleteMeeting(round)">삭제</button>
                  </div>
                </template>

                <template v-else>
                  <div v-if="meetingFormRound === round" class="mt-4 grid grid-cols-2 gap-3">
                    <div>
                      <label class="text-[12px] text-[#888] mb-1 block">미팅 일시</label>
                      <input v-model="meetingForm.meeting_datetime" type="datetime-local"
                        class="w-full bg-[#F8F8F8] rounded-[8px] px-3 py-2.5 text-[13px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D]" />
                    </div>
                    <div>
                      <label class="text-[12px] text-[#888] mb-1 block">장소</label>
                      <input v-model="meetingForm.meeting_place" type="text" placeholder="미팅 장소"
                        class="w-full bg-[#F8F8F8] rounded-[8px] px-3 py-2.5 text-[13px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D]" />
                    </div>
                    <div>
                      <label class="text-[12px] text-[#888] mb-1 block">동반자</label>
                      <input v-model="meetingForm.companion" type="text" placeholder="동반자"
                        class="w-full bg-[#F8F8F8] rounded-[8px] px-3 py-2.5 text-[13px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D]" />
                    </div>

                    <template v-if="round === 1">
                      <div class="flex items-center justify-between">
                        <label class="text-[12px] text-[#888]">보험조회 동의</label>
                        <button type="button" class="w-10 h-5 rounded-full transition-colors" :class="meetingForm.insurance_check_agreed ? 'bg-[#FF6B2D]' : 'bg-[#DDD]'" @click="meetingForm.insurance_check_agreed = !meetingForm.insurance_check_agreed">
                          <div class="w-4 h-4 rounded-full bg-white shadow transition-transform" :class="meetingForm.insurance_check_agreed ? 'translate-x-5' : 'translate-x-0.5'"></div>
                        </button>
                      </div>
                      <div>
                        <label class="text-[12px] text-[#888] mb-1 block">기존 보험료</label>
                        <input v-model="meetingForm.existing_premium" type="number" inputmode="numeric" placeholder="금액"
                          class="w-full bg-[#F8F8F8] rounded-[8px] px-3 py-2.5 text-[13px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D]" />
                      </div>
                      <div class="col-span-2">
                        <label class="text-[12px] text-[#888] mb-1 block">고객 니즈</label>
                        <textarea v-model="meetingForm.customer_needs" rows="2" placeholder="고객의 보험 관련 니즈"
                          class="w-full bg-[#F8F8F8] rounded-[8px] px-3 py-2.5 text-[13px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D] resize-none"></textarea>
                      </div>
                      <div class="flex items-center justify-between">
                        <label class="text-[12px] text-[#888]">보장분석 요청</label>
                        <button type="button" class="w-10 h-5 rounded-full transition-colors" :class="meetingForm.analysis_requested ? 'bg-[#FF6B2D]' : 'bg-[#DDD]'" @click="meetingForm.analysis_requested = !meetingForm.analysis_requested">
                          <div class="w-4 h-4 rounded-full bg-white shadow transition-transform" :class="meetingForm.analysis_requested ? 'translate-x-5' : 'translate-x-0.5'"></div>
                        </button>
                      </div>
                      <div>
                        <label class="text-[12px] text-[#888] mb-1 block">예상 계약금액</label>
                        <input v-model="meetingForm.expected_amount" type="number" inputmode="numeric" placeholder="금액"
                          class="w-full bg-[#F8F8F8] rounded-[8px] px-3 py-2.5 text-[13px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D]" />
                      </div>
                    </template>

                    <template v-if="round === 2">
                      <div class="flex items-center justify-between">
                        <label class="text-[12px] text-[#888]">보장분석 완료</label>
                        <button type="button" class="w-10 h-5 rounded-full transition-colors" :class="meetingForm.analysis_completed ? 'bg-[#FF6B2D]' : 'bg-[#DDD]'" @click="meetingForm.analysis_completed = !meetingForm.analysis_completed">
                          <div class="w-4 h-4 rounded-full bg-white shadow transition-transform" :class="meetingForm.analysis_completed ? 'translate-x-5' : 'translate-x-0.5'"></div>
                        </button>
                      </div>
                      <div>
                        <label class="text-[12px] text-[#888] mb-1 block">제안 보험사</label>
                        <input v-model="meetingForm.proposed_company" type="text" placeholder="보험사명"
                          class="w-full bg-[#F8F8F8] rounded-[8px] px-3 py-2.5 text-[13px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D]" />
                      </div>
                      <div>
                        <label class="text-[12px] text-[#888] mb-1 block">제안 보험료</label>
                        <input v-model="meetingForm.proposed_premium" type="number" inputmode="numeric" placeholder="금액"
                          class="w-full bg-[#F8F8F8] rounded-[8px] px-3 py-2.5 text-[13px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D]" />
                      </div>
                      <div class="col-span-2">
                        <label class="text-[12px] text-[#888] mb-1 block">고객 반응</label>
                        <textarea v-model="meetingForm.customer_reaction" rows="2" placeholder="고객의 반응 및 피드백"
                          class="w-full bg-[#F8F8F8] rounded-[8px] px-3 py-2.5 text-[13px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D] resize-none"></textarea>
                      </div>
                      <div class="col-span-2">
                        <label class="text-[12px] text-[#888] mb-1 block">거절 사유</label>
                        <input v-model="meetingForm.rejection_reason" type="text" placeholder="거절 사유 (있을 경우)"
                          class="w-full bg-[#F8F8F8] rounded-[8px] px-3 py-2.5 text-[13px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D]" />
                      </div>
                    </template>

                    <template v-if="round === 3">
                      <div>
                        <label class="text-[12px] text-[#888] mb-1 block">최종 제안 보험료</label>
                        <input v-model="meetingForm.final_proposed_premium" type="number" inputmode="numeric" placeholder="금액"
                          class="w-full bg-[#F8F8F8] rounded-[8px] px-3 py-2.5 text-[13px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D]" />
                      </div>
                      <div class="flex items-center justify-between">
                        <label class="text-[12px] text-[#888]">가입 의사</label>
                        <button type="button" class="w-10 h-5 rounded-full transition-colors" :class="meetingForm.intent_to_join ? 'bg-[#FF6B2D]' : 'bg-[#DDD]'" @click="meetingForm.intent_to_join = !meetingForm.intent_to_join">
                          <div class="w-4 h-4 rounded-full bg-white shadow transition-transform" :class="meetingForm.intent_to_join ? 'translate-x-5' : 'translate-x-0.5'"></div>
                        </button>
                      </div>
                      <div class="flex items-center justify-between">
                        <label class="text-[12px] text-[#888]">심사 진행</label>
                        <button type="button" class="w-10 h-5 rounded-full transition-colors" :class="meetingForm.underwriting_started ? 'bg-[#FF6B2D]' : 'bg-[#DDD]'" @click="meetingForm.underwriting_started = !meetingForm.underwriting_started">
                          <div class="w-4 h-4 rounded-full bg-white shadow transition-transform" :class="meetingForm.underwriting_started ? 'translate-x-5' : 'translate-x-0.5'"></div>
                        </button>
                      </div>
                      <div>
                        <label class="text-[12px] text-[#888] mb-1 block">계약 체결금액</label>
                        <input v-model="meetingForm.contract_amount" type="number" inputmode="numeric" placeholder="금액"
                          class="w-full bg-[#F8F8F8] rounded-[8px] px-3 py-2.5 text-[13px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D]" />
                      </div>
                      <div class="col-span-2">
                        <label class="text-[12px] text-[#888] mb-1 block">미체결 사유</label>
                        <input v-model="meetingForm.non_contract_reason" type="text" placeholder="미체결 사유 (있을 경우)"
                          class="w-full bg-[#F8F8F8] rounded-[8px] px-3 py-2.5 text-[13px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D]" />
                      </div>
                    </template>

                    <template v-if="round === 4">
                      <div>
                        <label class="text-[12px] text-[#888] mb-1 block">최종 체결금액</label>
                        <input v-model="meetingForm.final_contract_amount" type="number" inputmode="numeric" placeholder="금액"
                          class="w-full bg-[#F8F8F8] rounded-[8px] px-3 py-2.5 text-[13px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D]" />
                      </div>
                      <div class="flex items-center justify-between">
                        <label class="text-[12px] text-[#888]">증권 전달</label>
                        <button type="button" class="w-10 h-5 rounded-full transition-colors" :class="meetingForm.policy_delivered ? 'bg-[#FF6B2D]' : 'bg-[#DDD]'" @click="meetingForm.policy_delivered = !meetingForm.policy_delivered">
                          <div class="w-4 h-4 rounded-full bg-white shadow transition-transform" :class="meetingForm.policy_delivered ? 'translate-x-5' : 'translate-x-0.5'"></div>
                        </button>
                      </div>
                      <div>
                        <label class="text-[12px] text-[#888] mb-1 block">가족 추가계약</label>
                        <input v-model="meetingForm.family_additional" type="text" placeholder="가족 추가계약 정보"
                          class="w-full bg-[#F8F8F8] rounded-[8px] px-3 py-2.5 text-[13px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D]" />
                      </div>
                      <div>
                        <label class="text-[12px] text-[#888] mb-1 block">소개 고객 확보</label>
                        <input v-model="meetingForm.referral_secured" type="text" placeholder="소개 고객 정보"
                          class="w-full bg-[#F8F8F8] rounded-[8px] px-3 py-2.5 text-[13px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D]" />
                      </div>
                      <div>
                        <label class="text-[12px] text-[#888] mb-1 block">사후관리 일정</label>
                        <input v-model="meetingForm.followup_schedule" type="date"
                          class="w-full bg-[#F8F8F8] rounded-[8px] px-3 py-2.5 text-[13px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D]" />
                      </div>
                      <div class="col-span-2">
                        <label class="text-[12px] text-[#888] mb-1 block">최종 상담 결과</label>
                        <textarea v-model="meetingForm.final_result" rows="2" placeholder="최종 상담 결과"
                          class="w-full bg-[#F8F8F8] rounded-[8px] px-3 py-2.5 text-[13px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D] resize-none"></textarea>
                      </div>
                    </template>

                    <div v-if="round < 4">
                      <label class="text-[12px] text-[#888] mb-1 block">다음 미팅 예약일</label>
                      <input v-model="meetingForm.next_meeting_date" type="datetime-local"
                        class="w-full bg-[#F8F8F8] rounded-[8px] px-3 py-2.5 text-[13px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D]" />
                    </div>
                    <div class="col-span-2">
                      <label class="text-[12px] text-[#888] mb-1 block">메모</label>
                      <textarea v-model="meetingForm.notes" rows="2" placeholder="추가 메모"
                        class="w-full bg-[#F8F8F8] rounded-[8px] px-3 py-2.5 text-[13px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D] resize-none"></textarea>
                    </div>

                    <div class="col-span-2 flex gap-2">
                      <button class="px-4 py-2 rounded-[8px] border border-[#E0E0E0] text-[13px] text-[#666] hover:bg-[#F5F5F5]" @click="meetingFormRound = null">취소</button>
                      <button :disabled="meetingSaving" class="px-5 py-2 rounded-[8px] bg-[#FF6B2D] text-white text-[13px] font-medium hover:bg-[#E56A1A] disabled:opacity-50" @click="handleSaveMeeting(round)">{{ meetingSaving ? '저장 중...' : (editingMeetingId ? '수정' : '저장') }}</button>
                    </div>
                  </div>
                  <button
                    v-else
                    class="w-full mt-4 py-3 rounded-[8px] border-2 border-dashed border-[#E0E0E0] text-[13px] text-[#888] hover:bg-[#F8F8F8] transition-colors"
                    @click="startMeetingAdd(round)"
                  >미팅 기록 추가</button>
                </template>
              </div>
            </Transition>
          </div>
        </div>
      </div>

      <!-- ===== 숨은보험금 탭 ===== -->
      <div v-if="activeTab === 'unclaimed'">
        <div v-if="unclaimedLoading" class="flex items-center justify-center py-20">
          <p class="text-[14px] text-[#BBB]">불러오는 중...</p>
        </div>

        <template v-else>
          <div v-if="unclaimedSessions.length === 0" class="flex items-center justify-center py-20">
            <p class="text-[14px] text-[#AAAAAA]">숨은보험금 조회 이력이 없습니다</p>
          </div>

          <div v-else class="bg-white rounded-xl border border-[#E8E8E8] overflow-hidden">
            <table class="w-full">
              <thead>
                <tr class="bg-[#FAFAFA] border-b border-[#E8E8E8]">
                  <th class="px-4 py-3 text-left text-[12px] font-semibold text-[#888]">분석일</th>
                  <th class="px-4 py-3 text-left text-[12px] font-semibold text-[#888]">분석 건수</th>
                  <th class="px-4 py-3 text-left text-[12px] font-semibold text-[#888]">예상 청구 금액</th>
                  <th class="px-4 py-3 text-left text-[12px] font-semibold text-[#888]">상태</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="session in unclaimedSessions"
                  :key="session.session_id"
                  class="border-b border-[#F5F5F5] last:border-0 cursor-pointer hover:bg-[#FAFAFA] transition-colors"
                  @click="router.push(`/unclaimed-history/${session.session_id}`)"
                >
                  <td class="px-4 py-3 text-[13px] text-[#333] font-medium">{{ formatDateTime(session.analyzed_at ?? session.created_at) }}</td>
                  <td class="px-4 py-3 text-[13px] text-[#666]">{{ session.results ? session.results.length + '건' : '-' }}</td>
                  <td class="px-4 py-3 text-[13px] text-[#FF6B2D] font-bold">{{ formatMoney(session.total_unclaimed_amount ?? 0) }}</td>
                  <td class="px-4 py-3">
                    <StatusBadge label="분석완료" variant="success" />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </template>
      </div>
    </div>

    <!-- Toast -->
    <Transition name="fade">
      <div
        v-if="toast.visible.value"
        class="fixed bottom-6 right-6 text-white text-[13px] px-5 py-2.5 rounded-[12px] shadow-lg z-50 whitespace-nowrap"
        :class="toast.variant.value === 'error' ? 'bg-[#FF4444]' : 'bg-[#333]'"
      >
        {{ toast.message.value }}
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import StatusBadge from '@user/components/ui/StatusBadge.vue'
import InfoRow from '@user/components/ui/InfoRow.vue'
import FormTextarea from '@user/components/form/FormTextarea.vue'
import { useCustomerStore } from '../../stores/customerStore'
import { useToast } from '../../composables/useToast'
import { fetchInsuranceCompanies, unmaskResidentNumber, fetchCustomerCodefLogs, fetchUnclaimedByCustomer, createMeeting, updateMeeting, deleteMeeting } from '../../services/agentApi'
import type { CodefLogEntry } from '../../services/agentApi'
import type { Memo, Contract, UnclaimedSession, CustomerMeeting } from '../../types'
import type { InsuranceCompany } from '@shared/types'

type TabKey = 'info' | 'contracts' | 'meetings' | 'claims' | 'inquiries' | 'unclaimed'

interface Tab {
  key: TabKey
  label: string
}

const route = useRoute()
const router = useRouter()
const store = useCustomerStore()
const toast = useToast()

const activeTab = ref<TabKey>('info')
const showRrn = ref(false)
const fullRrnData = ref<string | null>(null)
const rrnLoading = ref(false)
const memoSortOrder = ref<'desc' | 'asc'>('desc')

// ===== 숨은보험금 =====
const unclaimedSessions = ref<UnclaimedSession[]>([])
const unclaimedLoading = ref(false)
const unclaimedLoaded = ref(false)

// ===== 보험조회 이력 =====
const codefLogs = ref<CodefLogEntry[]>([])
const codefLogsLoading = ref(false)
const codefLogsLoaded = ref(false)

// ===== 메모 추가 =====
const newMemoTitle = ref('')
const newMemoContent = ref('')
const newMemoCategory = ref('')
const newMemoProgress = ref('')
const newMemoDate = ref(new Date().toISOString().slice(0, 10))
const newMemoFiles = ref<File[]>([])
const newMemoFileInput = ref<HTMLInputElement | null>(null)

// ===== 메모 수정 =====
const editingMemoId = ref<number | null>(null)
const editMemoTitle = ref('')
const editMemoContent = ref('')
const editMemoCategory = ref('')
const editMemoProgress = ref('')
const editMemoFiles = ref<File[]>([])
const editMemoRemoveAttachments = ref<string[]>([])
const editMemoFileInput = ref<HTMLInputElement | null>(null)

// ===== 계약 관련 =====
const insuranceCompanies = ref<InsuranceCompany[]>([])
const showContractForm = ref(false)
const editingContractId = ref<number | null>(null)
const contractSaving = ref(false)
const contractForm = ref({
  company_id: '' as string | number,
  contractor: '',
  insured_person: '',
  contract_source: '',
  insurance_product: '',
  contract_amount: '',
  contract_date: '',
  contract_status: 'active',
  payment_method: '',
  notes: '',
})
const sameAsContractor = ref(false)

// ===== 미팅 활동 =====
const openMeetingRounds = ref<number[]>([])
const meetingFormRound = ref<number | null>(null)
const editingMeetingId = ref<number | null>(null)
const meetingSaving = ref(false)
const meetingForm = reactive({
  meeting_datetime: '',
  meeting_place: '',
  companion: '',
  insurance_check_agreed: false,
  existing_premium: '' as string | number,
  customer_needs: '',
  analysis_requested: false,
  expected_amount: '' as string | number,
  analysis_completed: false,
  proposed_company: '',
  proposed_premium: '' as string | number,
  customer_reaction: '',
  rejection_reason: '',
  final_proposed_premium: '' as string | number,
  intent_to_join: false,
  underwriting_started: false,
  contract_amount: '' as string | number,
  non_contract_reason: '',
  final_contract_amount: '' as string | number,
  policy_delivered: false,
  family_additional: '',
  referral_secured: '',
  followup_schedule: '',
  final_result: '',
  next_meeting_date: '',
  notes: '',
})

const contractStatusOptions = [
  { value: 'active', label: '유지중' },
  { value: 'expired', label: '만기' },
  { value: 'cancelled', label: '해지' },
] as const

function resetContractForm(): void {
  contractForm.value = {
    company_id: '',
    contractor: '',
    insured_person: '',
    contract_source: '',
    insurance_product: '',
    contract_amount: '',
    contract_date: '',
    contract_status: 'active',
    payment_method: '',
    notes: '',
  }
  sameAsContractor.value = false
  editingContractId.value = null
  showContractForm.value = false
}

function startContractAdd(): void {
  resetContractForm()
  showContractForm.value = true
  editingContractId.value = null
}

function startContractEdit(contract: Contract): void {
  editingContractId.value = contract.contract_id
  contractForm.value = {
    company_id: contract.company_id ?? '',
    contractor: contract.contractor ?? '',
    insured_person: contract.insured_person ?? '',
    contract_source: contract.contract_source ?? '',
    insurance_product: contract.insurance_product ?? '',
    contract_amount: contract.contract_amount ?? '',
    contract_date: (contract.contract_date ?? '').slice(0, 10),
    contract_status: contract.contract_status ?? 'active',
    payment_method: contract.payment_method ?? '',
    notes: contract.notes ?? '',
  }
  sameAsContractor.value = !!(contract.contractor && contract.insured_person && contract.contractor === contract.insured_person)
  showContractForm.value = true
}

async function handleSaveContract(): Promise<void> {
  if (!contractForm.value.insurance_product.trim()) {
    toast.showToast('보험상품명은 필수입니다.', 'error')
    return
  }
  if (!contractForm.value.company_id) {
    toast.showToast('보험사를 선택해주세요.', 'error')
    return
  }
  contractSaving.value = true
  try {
    const payload = {
      company_id: Number(contractForm.value.company_id),
      contractor: contractForm.value.contractor.trim() || undefined,
      insured_person: sameAsContractor.value ? contractForm.value.contractor.trim() || undefined : contractForm.value.insured_person.trim() || undefined,
      contract_source: contractForm.value.contract_source || undefined,
      insurance_product: contractForm.value.insurance_product.trim(),
      contract_amount: contractForm.value.contract_amount ? String(contractForm.value.contract_amount) : undefined,
      contract_date: contractForm.value.contract_date || undefined,
      contract_status: contractForm.value.contract_status,
      payment_method: contractForm.value.payment_method.trim() || undefined,
      notes: contractForm.value.notes.trim() || undefined,
    }
    if (editingContractId.value) {
      await store.editContract(customerId.value, editingContractId.value, payload)
      toast.showToast('계약이 수정되었습니다.')
    } else {
      await store.addContract(customerId.value, payload)
      toast.showToast('계약이 등록되었습니다.')
    }
    resetContractForm()
  } catch {
    toast.showToast(store.error ?? '계약 저장에 실패했습니다.', 'error')
  } finally {
    contractSaving.value = false
  }
}

async function handleDeleteContract(contractId: number): Promise<void> {
  if (!confirm('이 계약을 삭제하시겠습니까?')) return
  try {
    await store.removeContract(customerId.value, contractId)
    toast.showToast('계약이 삭제되었습니다.')
  } catch {
    toast.showToast(store.error ?? '계약 삭제에 실패했습니다.', 'error')
  }
}

// ===== 미팅 활동 함수 =====
function getMeetingForRound(round: number): CustomerMeeting | undefined {
  return customer.value?.meetings?.find(m => m.meeting_round === round)
}

function meetingRoundTitle(round: number): string {
  const titles: Record<number, string> = {
    1: '1차 미팅 - 고객 발굴 및 니즈 파악',
    2: '2차 미팅 - 보장분석 및 상품 제안',
    3: '3차 미팅 - 최종 상담 및 계약 추진',
    4: '4차 미팅 - 계약 마무리 및 추가 영업',
  }
  return titles[round] ?? `${round}차 미팅`
}

function meetingRoundSubtitle(round: number): string {
  const subs: Record<number, string> = {
    1: '신뢰 형성 및 보장분석 자료 확보',
    2: '기존 보험 문제점 및 개선 방향 설명',
    3: '가입 의사 확인 및 계약 조건 확정',
    4: '증권 전달 및 가족계약 소개 확보',
  }
  return subs[round] ?? ''
}

function toggleMeetingAccordion(round: number): void {
  const idx = openMeetingRounds.value.indexOf(round)
  if (idx >= 0) {
    openMeetingRounds.value.splice(idx, 1)
  } else {
    openMeetingRounds.value.push(round)
  }
}

function resetMeetingForm(): void {
  meetingForm.meeting_datetime = ''
  meetingForm.meeting_place = ''
  meetingForm.companion = ''
  meetingForm.insurance_check_agreed = false
  meetingForm.existing_premium = ''
  meetingForm.customer_needs = ''
  meetingForm.analysis_requested = false
  meetingForm.expected_amount = ''
  meetingForm.analysis_completed = false
  meetingForm.proposed_company = ''
  meetingForm.proposed_premium = ''
  meetingForm.customer_reaction = ''
  meetingForm.rejection_reason = ''
  meetingForm.final_proposed_premium = ''
  meetingForm.intent_to_join = false
  meetingForm.underwriting_started = false
  meetingForm.contract_amount = ''
  meetingForm.non_contract_reason = ''
  meetingForm.final_contract_amount = ''
  meetingForm.policy_delivered = false
  meetingForm.family_additional = ''
  meetingForm.referral_secured = ''
  meetingForm.followup_schedule = ''
  meetingForm.final_result = ''
  meetingForm.next_meeting_date = ''
  meetingForm.notes = ''
}

function startMeetingAdd(round: number): void {
  resetMeetingForm()
  editingMeetingId.value = null
  meetingFormRound.value = round
}

function startMeetingEdit(round: number): void {
  const meeting = getMeetingForRound(round)
  if (!meeting) return
  editingMeetingId.value = meeting.meeting_id
  meetingFormRound.value = round
  meetingForm.meeting_datetime = meeting.meeting_datetime ? meeting.meeting_datetime.slice(0, 16) : ''
  meetingForm.meeting_place = meeting.meeting_place ?? ''
  meetingForm.companion = meeting.companion ?? ''
  meetingForm.insurance_check_agreed = meeting.insurance_check_agreed ?? false
  meetingForm.existing_premium = meeting.existing_premium ?? ''
  meetingForm.customer_needs = meeting.customer_needs ?? ''
  meetingForm.analysis_requested = meeting.analysis_requested ?? false
  meetingForm.expected_amount = meeting.expected_amount ?? ''
  meetingForm.analysis_completed = meeting.analysis_completed ?? false
  meetingForm.proposed_company = meeting.proposed_company ?? ''
  meetingForm.proposed_premium = meeting.proposed_premium ?? ''
  meetingForm.customer_reaction = meeting.customer_reaction ?? ''
  meetingForm.rejection_reason = meeting.rejection_reason ?? ''
  meetingForm.final_proposed_premium = meeting.final_proposed_premium ?? ''
  meetingForm.intent_to_join = meeting.intent_to_join ?? false
  meetingForm.underwriting_started = meeting.underwriting_started ?? false
  meetingForm.contract_amount = meeting.contract_amount ?? ''
  meetingForm.non_contract_reason = meeting.non_contract_reason ?? ''
  meetingForm.final_contract_amount = meeting.final_contract_amount ?? ''
  meetingForm.policy_delivered = meeting.policy_delivered ?? false
  meetingForm.family_additional = meeting.family_additional ?? ''
  meetingForm.referral_secured = meeting.referral_secured ?? ''
  meetingForm.followup_schedule = meeting.followup_schedule ?? ''
  meetingForm.final_result = meeting.final_result ?? ''
  meetingForm.next_meeting_date = meeting.next_meeting_date ? meeting.next_meeting_date.slice(0, 16) : ''
  meetingForm.notes = meeting.notes ?? ''
}

async function handleSaveMeeting(round: number): Promise<void> {
  meetingSaving.value = true
  const payload: Record<string, unknown> = {
    meeting_round: round,
    meeting_datetime: meetingForm.meeting_datetime || undefined,
    meeting_place: meetingForm.meeting_place || undefined,
    companion: meetingForm.companion || undefined,
    next_meeting_date: meetingForm.next_meeting_date || undefined,
    notes: meetingForm.notes || undefined,
  }

  if (round === 1) {
    payload.insurance_check_agreed = meetingForm.insurance_check_agreed
    payload.existing_premium = meetingForm.existing_premium ? Number(meetingForm.existing_premium) : undefined
    payload.customer_needs = meetingForm.customer_needs || undefined
    payload.analysis_requested = meetingForm.analysis_requested
    payload.expected_amount = meetingForm.expected_amount ? Number(meetingForm.expected_amount) : undefined
  } else if (round === 2) {
    payload.analysis_completed = meetingForm.analysis_completed
    payload.proposed_company = meetingForm.proposed_company || undefined
    payload.proposed_premium = meetingForm.proposed_premium ? Number(meetingForm.proposed_premium) : undefined
    payload.customer_reaction = meetingForm.customer_reaction || undefined
    payload.rejection_reason = meetingForm.rejection_reason || undefined
  } else if (round === 3) {
    payload.final_proposed_premium = meetingForm.final_proposed_premium ? Number(meetingForm.final_proposed_premium) : undefined
    payload.intent_to_join = meetingForm.intent_to_join
    payload.underwriting_started = meetingForm.underwriting_started
    payload.contract_amount = meetingForm.contract_amount ? Number(meetingForm.contract_amount) : undefined
    payload.non_contract_reason = meetingForm.non_contract_reason || undefined
  } else if (round === 4) {
    payload.final_contract_amount = meetingForm.final_contract_amount ? Number(meetingForm.final_contract_amount) : undefined
    payload.policy_delivered = meetingForm.policy_delivered
    payload.family_additional = meetingForm.family_additional || undefined
    payload.referral_secured = meetingForm.referral_secured || undefined
    payload.followup_schedule = meetingForm.followup_schedule || undefined
    payload.final_result = meetingForm.final_result || undefined
  }

  try {
    if (editingMeetingId.value) {
      await updateMeeting(customerId.value, editingMeetingId.value, payload as Partial<CustomerMeeting>)
      toast.showToast(`${round}차 미팅이 수정되었습니다.`)
    } else {
      await createMeeting(customerId.value, payload as Partial<CustomerMeeting>)
      toast.showToast(`${round}차 미팅이 등록되었습니다.`)
    }
    meetingFormRound.value = null
    editingMeetingId.value = null
    await store.loadCustomer(customerId.value)
  } catch {
    toast.showToast('미팅 저장에 실패했습니다.', 'error')
  } finally {
    meetingSaving.value = false
  }
}

async function handleDeleteMeeting(round: number): Promise<void> {
  const meeting = getMeetingForRound(round)
  if (!meeting) return
  if (!confirm(`${round}차 미팅 기록을 삭제하시겠습니까?`)) return
  try {
    await deleteMeeting(customerId.value, meeting.meeting_id)
    toast.showToast(`${round}차 미팅이 삭제되었습니다.`)
    await store.loadCustomer(customerId.value)
  } catch {
    toast.showToast('미팅 삭제에 실패했습니다.', 'error')
  }
}

// ===== 고객 정보 수정 =====
const isEditing = ref(false)
const editSaving = ref(false)
const editForm = ref({
  name: '',
  phone: '',
  resident_number: '',
  gender: '',
  birth_date: '',
  email: '',
  address: '',
  detailed_address: '',
  job: '',
  telecom: '',
  hospital: '',
  acquisition_channel: '',
  monthly_premium: '' as string | number,
})

const genderOptions = [
  { value: 'M', label: '남성' },
  { value: 'F', label: '여성' },
] as const

const telecomOptions = ['SKT', 'KT', 'LGU+', 'SKT 알뜰', 'KT 알뜰', 'LGU+ 알뜰'] as const
const acquisitionChannelOptions = ['소개', '가족', '병원', '기고객', '개척'] as const

const tabs: Tab[] = [
  { key: 'info', label: '기본정보' },
  { key: 'contracts', label: '체결보험' },
  { key: 'meetings', label: '미팅활동' },
  { key: 'claims', label: '청구이력' },
  { key: 'inquiries', label: '보험조회' },
  { key: 'unclaimed', label: '숨은보험금' },
]

const customerId = computed(() => String(route.params.id))
const customer = computed(() => store.selectedCustomer)

const maskedRrn = computed(() => {
  return customer.value?.resident_number_masked ?? '-'
})

const fullRrn = computed(() => {
  if (!fullRrnData.value) return '-'
  const raw = fullRrnData.value.replace(/-/g, '')
  if (raw.length <= 6) return raw
  return `${raw.slice(0, 6)}-${raw.slice(6)}`
})

const sortedMemos = computed(() => {
  const list = [...store.memos]
  list.sort((a, b) => {
    const dateA = a.memo_date ?? a.created_at ?? ''
    const dateB = b.memo_date ?? b.created_at ?? ''
    return memoSortOrder.value === 'desc'
      ? dateB.localeCompare(dateA)
      : dateA.localeCompare(dateB)
  })
  return list
})

async function toggleRrn(): Promise<void> {
  if (showRrn.value) { showRrn.value = false; return }
  if (fullRrnData.value) { showRrn.value = true; return }
  rrnLoading.value = true
  try {
    const res = await unmaskResidentNumber(customerId.value)
    fullRrnData.value = res.data.data.resident_number
    showRrn.value = true
  } catch {
    toast.showToast('주민번호 조회에 실패했습니다.', 'error')
  } finally {
    rrnLoading.value = false
  }
}

function toggleMemoSort(): void {
  memoSortOrder.value = memoSortOrder.value === 'desc' ? 'asc' : 'desc'
}

onMounted(async () => {
  const [, companiesRes] = await Promise.all([
    store.loadCustomer(customerId.value),
    fetchInsuranceCompanies().catch(() => null),
  ])
  if (companiesRes) {
    insuranceCompanies.value = companiesRes.data.data
  }
})

watch(() => route.params.id, async (newId) => {
  if (newId) {
    activeTab.value = 'info'
    showRrn.value = false
    fullRrnData.value = null
    isEditing.value = false
    editingMemoId.value = null
    codefLogs.value = []
    codefLogsLoaded.value = false
    await store.loadCustomer(String(newId))
  }
})

// ===== 고객 정보 수정 =====
function handleStartEdit(): void {
  if (!customer.value) return
  editForm.value = {
    name: customer.value.name,
    phone: customer.value.phone ?? '',
    resident_number: customer.value.resident_number ?? '',
    gender: customer.value.gender ?? '',
    birth_date: customer.value.birth_date ?? '',
    email: customer.value.email ?? '',
    address: customer.value.address ?? '',
    detailed_address: customer.value.detailed_address ?? '',
    job: customer.value.job ?? '',
    telecom: customer.value.telecom ?? '',
    hospital: customer.value.hospital ?? '',
    acquisition_channel: customer.value.acquisition_channel ?? '',
    monthly_premium: customer.value.monthly_premium ?? '',
  }
  isEditing.value = true
  activeTab.value = 'info'
}

function cancelEdit(): void {
  isEditing.value = false
}

function formatPhone(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 11)
  if (digits.length <= 3) return digits
  if (digits.length <= 7) return `${digits.slice(0, 3)}-${digits.slice(3)}`
  return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`
}

function formatResidentNumber(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 13)
  if (digits.length <= 6) return digits
  return `${digits.slice(0, 6)}-${digits.slice(6)}`
}

function handleEditPhoneInput(e: Event): void {
  const input = e.target as HTMLInputElement
  const formatted = formatPhone(input.value)
  editForm.value.phone = formatted
  input.value = formatted
}

const autoFilledFromRrn = reactive({ gender: false, birth_date: false })

function parseResidentNumber(rrn: string): { gender: string; birthDate: string } | null {
  const digits = rrn.replace(/\D/g, '')
  if (digits.length < 7) return null
  const genderCode = digits[6]
  if (!genderCode) return null
  const gender = genderCode === '1' || genderCode === '3' ? 'M' : genderCode === '2' || genderCode === '4' ? 'F' : ''
  const yy = digits.slice(0, 2)
  const mm = digits.slice(2, 4)
  const dd = digits.slice(4, 6)
  const century = genderCode === '1' || genderCode === '2' ? '19' : '20'
  const birthDate = `${century}${yy}-${mm}-${dd}`
  return { gender, birthDate }
}

function handleEditRrnInput(e: Event): void {
  const input = e.target as HTMLInputElement
  const formatted = formatResidentNumber(input.value)
  editForm.value.resident_number = formatted
  input.value = formatted

  const parsed = parseResidentNumber(formatted)
  if (parsed) {
    if (parsed.gender && (!editForm.value.gender || autoFilledFromRrn.gender)) {
      editForm.value.gender = parsed.gender
      autoFilledFromRrn.gender = true
    }
    if (parsed.birthDate && (!editForm.value.birth_date || autoFilledFromRrn.birth_date)) {
      editForm.value.birth_date = parsed.birthDate
      autoFilledFromRrn.birth_date = true
    }
  } else {
    if (autoFilledFromRrn.gender) { editForm.value.gender = ''; autoFilledFromRrn.gender = false }
    if (autoFilledFromRrn.birth_date) { editForm.value.birth_date = ''; autoFilledFromRrn.birth_date = false }
  }
}

async function handleSaveEdit(): Promise<void> {
  if (!editForm.value.name.trim() || !editForm.value.phone.trim()) {
    toast.showToast('이름과 연락처는 필수입니다.', 'error')
    return
  }
  editSaving.value = true
  try {
    await store.editCustomer(customerId.value, {
      name: editForm.value.name.trim(),
      phone: editForm.value.phone.trim(),
      resident_number: editForm.value.resident_number || undefined,
      gender: (editForm.value.gender || undefined) as 'M' | 'F' | 'OTHER' | undefined,
      birth_date: editForm.value.birth_date || undefined,
      email: editForm.value.email || undefined,
      address: editForm.value.address || undefined,
      detailed_address: editForm.value.detailed_address || undefined,
      job: editForm.value.job || undefined,
      telecom: editForm.value.telecom || undefined,
      hospital: editForm.value.hospital || undefined,
      acquisition_channel: editForm.value.acquisition_channel || undefined,
      monthly_premium: editForm.value.monthly_premium ? Number(editForm.value.monthly_premium) : undefined,
    })
    isEditing.value = false
    toast.showToast('고객 정보가 수정되었습니다.')
  } catch {
    toast.showToast(store.error ?? '수정에 실패했습니다.', 'error')
  } finally {
    editSaving.value = false
  }
}

// ===== 고객 삭제 =====
async function handleDelete(): Promise<void> {
  if (!confirm('이 고객을 삭제하시겠습니까?')) return
  try {
    await store.removeCustomer(customerId.value)
    toast.showToast('고객이 삭제되었습니다.')
    router.replace({ name: 'customer-list' })
  } catch {
    toast.showToast(store.error ?? '삭제에 실패했습니다.', 'error')
  }
}

// ===== 메모 파일 핸들러 =====
function onNewMemoFileChange(e: Event): void {
  const target = e.target as HTMLInputElement
  const files = target.files
  if (!files) return
  const remaining = 5 - newMemoFiles.value.length
  for (let i = 0; i < Math.min(files.length, remaining); i++) {
    const f = files[i]
    if (f) newMemoFiles.value.push(f)
  }
  target.value = ''
}

function onEditMemoFileChange(e: Event): void {
  const target = e.target as HTMLInputElement
  const files = target.files
  if (!files) return
  const remaining = 5 - editMemoFiles.value.length
  for (let i = 0; i < Math.min(files.length, remaining); i++) {
    const f = files[i]
    if (f) editMemoFiles.value.push(f)
  }
  target.value = ''
}

function toggleRemoveAttachment(path: string): void {
  const idx = editMemoRemoveAttachments.value.indexOf(path)
  if (idx === -1) editMemoRemoveAttachments.value.push(path)
  else editMemoRemoveAttachments.value.splice(idx, 1)
}

// ===== 메모 추가 =====
async function handleAddMemo(): Promise<void> {
  if (!newMemoContent.value.trim()) return
  try {
    if (newMemoFiles.value.length > 0) {
      const fd = new FormData()
      if (newMemoTitle.value.trim()) fd.append('title', newMemoTitle.value.trim())
      fd.append('content', newMemoContent.value.trim())
      fd.append('memo_date', newMemoDate.value)
      if (newMemoCategory.value) fd.append('category', newMemoCategory.value)
      if (newMemoProgress.value) fd.append('progress', newMemoProgress.value)
      newMemoFiles.value.forEach(f => fd.append('files[]', f))
      await store.addMemo(customerId.value, fd)
    } else {
      await store.addMemo(customerId.value, {
        title: newMemoTitle.value.trim() || undefined,
        content: newMemoContent.value.trim(),
        memo_date: newMemoDate.value,
        category: newMemoCategory.value || undefined,
        progress: newMemoProgress.value || undefined,
      })
    }
    newMemoTitle.value = ''
    newMemoContent.value = ''
    newMemoCategory.value = ''
    newMemoProgress.value = ''
    newMemoDate.value = new Date().toISOString().slice(0, 10)
    newMemoFiles.value = []
    toast.showToast('메모가 추가되었습니다.')
  } catch {
    toast.showToast(store.error ?? '메모 추가에 실패했습니다.', 'error')
  }
}

// ===== 메모 수정 =====
function startMemoEdit(memo: Memo): void {
  editingMemoId.value = memo.memo_id
  editMemoTitle.value = memo.title ?? ''
  editMemoContent.value = memo.content
  editMemoCategory.value = memo.category ?? ''
  editMemoProgress.value = memo.progress ?? ''
  editMemoFiles.value = []
  editMemoRemoveAttachments.value = []
}

function cancelMemoEdit(): void {
  editingMemoId.value = null
  editMemoFiles.value = []
  editMemoRemoveAttachments.value = []
}

async function handleSaveMemoEdit(memoId: number): Promise<void> {
  if (!editMemoContent.value.trim()) return
  try {
    const hasFileChanges = editMemoFiles.value.length > 0 || editMemoRemoveAttachments.value.length > 0
    if (hasFileChanges) {
      const fd = new FormData()
      fd.append('title', editMemoTitle.value.trim())
      fd.append('content', editMemoContent.value.trim())
      if (editMemoCategory.value) fd.append('category', editMemoCategory.value)
      if (editMemoProgress.value) fd.append('progress', editMemoProgress.value)
      editMemoFiles.value.forEach(f => fd.append('files[]', f))
      editMemoRemoveAttachments.value.forEach(p => fd.append('remove_attachments[]', p))
      await store.editMemo(memoId, fd)
    } else {
      await store.editMemo(memoId, {
        title: editMemoTitle.value.trim() || undefined,
        content: editMemoContent.value.trim(),
        category: editMemoCategory.value || undefined,
        progress: editMemoProgress.value || undefined,
      })
    }
    editingMemoId.value = null
    editMemoFiles.value = []
    editMemoRemoveAttachments.value = []
    toast.showToast('메모가 수정되었습니다.')
  } catch {
    toast.showToast(store.error ?? '메모 수정에 실패했습니다.', 'error')
  }
}

// ===== 메모 삭제 =====
async function handleDeleteMemo(memoId: number): Promise<void> {
  if (!confirm('이 메모를 삭제하시겠습니까?')) return
  try {
    await store.removeMemo(memoId)
    toast.showToast('메모가 삭제되었습니다.')
  } catch {
    toast.showToast(store.error ?? '메모 삭제에 실패했습니다.', 'error')
  }
}

// ===== 보험조회 이력 =====
async function loadCodefLogs(): Promise<void> {
  if (codefLogsLoaded.value) return
  codefLogsLoading.value = true
  try {
    const res = await fetchCustomerCodefLogs(customerId.value)
    codefLogs.value = res.data.data
    codefLogsLoaded.value = true
  } catch {
    toast.showToast('조회 이력을 불러오지 못했습니다.', 'error')
  } finally {
    codefLogsLoading.value = false
  }
}

watch(activeTab, (tab) => {
  if (tab === 'inquiries') loadCodefLogs()
  if (tab === 'unclaimed') loadUnclaimedSessions()
})

async function loadUnclaimedSessions() {
  if (unclaimedLoaded.value) return
  unclaimedLoading.value = true
  try {
    const res = await fetchUnclaimedByCustomer(customerId.value)
    unclaimedSessions.value = res.data.data
    unclaimedLoaded.value = true
  } catch {
    unclaimedSessions.value = []
  } finally {
    unclaimedLoading.value = false
  }
}

function formatMoney(n: number): string {
  if (!n) return '0원'
  return n.toLocaleString('ko-KR') + '원'
}

function codefApiTypeLabel(type: string): string {
  const map: Record<string, string> = {
    insurance: '보험 계약 조회',
    medical: '진료 내역 조회',
    checkup: '건강검진 조회',
    health_age: '건강나이 조회',
  }
  return map[type] ?? type
}

function codefStatusLabel(status: string): string {
  const map: Record<string, string> = {
    success: '성공',
    failed: '실패',
    two_way: '추가인증',
  }
  return map[status] ?? status
}

function codefStatusVariant(status: string): 'success' | 'warning' | 'danger' | 'default' {
  const map: Record<string, 'success' | 'warning' | 'danger' | 'default'> = {
    success: 'success',
    failed: 'danger',
    two_way: 'warning',
  }
  return map[status] ?? 'default'
}

// ===== Helpers =====
function formatDate(value?: string): string {
  if (!value) return '-'
  const d = new Date(value)
  if (isNaN(d.getTime())) return value
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

function formatDateTime(value?: string): string {
  if (!value) return '-'
  const d = new Date(value)
  if (isNaN(d.getTime())) return value
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  const hh = String(d.getHours()).padStart(2, '0')
  const mi = String(d.getMinutes()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd} ${hh}:${mi}`
}

function formatCurrency(value: string): string {
  const num = Number(value)
  if (isNaN(num)) return value
  return num.toLocaleString('ko-KR')
}

function genderLabel(gender?: string | null): string {
  if (!gender) return '-'
  const map: Record<string, string> = { M: '남성', F: '여성', OTHER: '기타' }
  return map[gender] ?? '-'
}

function contractStatusLabel(status: string): string {
  const map: Record<string, string> = {
    active: '유지중',
    expired: '만기',
    cancelled: '해지',
  }
  return map[status] ?? status
}

function contractStatusVariant(status: string): 'success' | 'warning' | 'danger' | 'default' {
  const map: Record<string, 'success' | 'warning' | 'danger' | 'default'> = {
    active: 'success',
    expired: 'warning',
    cancelled: 'danger',
  }
  return map[status] ?? 'default'
}

// ===== 청구이력 Helpers =====
function claimStatusLabel(status: string): string {
  const map: Record<string, string> = {
    draft: '임시저장',
    pending: '접수 대기',
    processing: '발송완료',
    approved: '승인',
    rejected: '거절',
    paid: '지급 완료',
  }
  return map[status] ?? status
}

function claimStatusVariant(status: string): 'success' | 'warning' | 'danger' | 'default' {
  const map: Record<string, 'success' | 'warning' | 'danger' | 'default'> = {
    draft: 'default',
    pending: 'warning',
    processing: 'warning',
    approved: 'success',
    rejected: 'danger',
    paid: 'success',
  }
  return map[status] ?? 'default'
}

function faxStatusLabel(status?: string | null): string {
  if (!status) return '미발송'
  const map: Record<string, string> = {
    pending: '대기중',
    sending: '발송중',
    sent: '발송 완료',
    failed: '발송 실패',
  }
  return map[status] ?? status
}

function faxStatusColor(status?: string | null): string {
  if (!status) return 'text-[#AAAAAA]'
  const map: Record<string, string> = {
    pending: 'text-[#AAAAAA]',
    sending: 'text-[#FF9800]',
    sent: 'text-[#4CAF50]',
    failed: 'text-[#FF4444]',
  }
  return map[status] ?? 'text-[#AAAAAA]'
}

function goToClaimDetail(claimId: number): void {
  router.push({ name: 'agent-claim-detail', params: { id: claimId } })
}

function goToClaim(): void {
  router.push({ name: 'agent-claim-select', query: { customerId: customerId.value } })
}
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
