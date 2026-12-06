<template>
  <div class="p-4 lg:p-6">
    <!-- 헤더 -->
    <div class="flex items-center justify-between mb-6">
      <div class="flex items-center min-w-0">
        <router-link to="/customers" class="text-[#999] hover:text-[#FF7B22] mr-3 lg:mr-4 transition-colors shrink-0">
          <span class="material-symbols-outlined text-[24px]">arrow_back</span>
        </router-link>
        <h1 class="text-[18px] lg:text-[22px] font-bold text-[#333] truncate">
          {{ customer?.name || '고객 상세' }}
        </h1>
        <span
          v-if="customer"
          :class="customer.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'"
          class="ml-3 px-2.5 py-1 text-[12px] font-medium rounded-full"
        >
          {{ customer.is_active ? '활성화' : '비활성화' }}
        </span>
      </div>
      <div v-if="customer" class="flex items-center gap-2 shrink-0">
        <button
          @click="handleToggleActive"
          :disabled="toggling"
          class="px-3 py-2 rounded-[10px] text-[13px] font-medium transition-colors"
          :class="customer.is_active
            ? 'bg-amber-50 text-amber-700 hover:bg-amber-100'
            : 'bg-green-50 text-green-700 hover:bg-green-100'"
        >
          {{ customer.is_active ? '비활성화' : '활성화' }}
        </button>
        <button
          v-if="!customer.is_active"
          @click="handleDelete"
          class="px-3 py-2 bg-red-50 text-red-600 rounded-[10px] hover:bg-red-100 transition-colors text-[13px] font-medium"
        >
          완전 삭제
        </button>
        <router-link
          :to="`/customers/${customer.customer_id}/edit`"
          class="px-4 py-2.5 bg-[#FF7B22] text-white rounded-[12px] hover:bg-[#E56D1E] transition-colors text-[14px] font-medium"
        >
          수정
        </router-link>
      </div>
    </div>

    <!-- 로딩 상태 -->
    <div v-if="loading" class="text-center py-10">
      <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-[#FF7B22] mx-auto"></div>
      <p class="mt-2 text-[14px] text-[#999]">로딩 중...</p>
    </div>

    <!-- 에러 상태 -->
    <div v-else-if="store.error" class="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-[12px] text-[14px]">
      {{ store.error }}
    </div>

    <!-- 콘텐츠 -->
    <div v-else-if="customer">
      <!-- 탭 네비게이션 -->
      <div class="flex border-b border-[#E8E8E8] mb-6 overflow-x-auto -mx-4 px-4 lg:mx-0 lg:px-0">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          @click="activeTab = tab.key"
          :class="[
            'px-5 py-3 text-[14px] font-medium transition-colors border-b-2 -mb-[1px]',
            activeTab === tab.key
              ? 'text-[#FF7B22] border-[#FF7B22]'
              : 'text-[#999] border-transparent hover:text-[#555]'
          ]"
        >
          {{ tab.label }}
        </button>
      </div>

      <!-- 기본정보 탭 -->
      <div v-if="activeTab === 'info'" class="bg-white rounded-[16px] shadow-[0_0_10px_rgba(0,0,0,0.06)] p-6">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
          <div>
            <p class="text-[12px] text-[#999] mb-1">고객 ID</p>
            <p class="text-[14px] text-[#333]">{{ customer.customer_id }}</p>
          </div>
          <div>
            <p class="text-[12px] text-[#999] mb-1">이름</p>
            <p class="text-[14px] text-[#333] font-medium">{{ customer.name }}</p>
          </div>
          <div>
            <p class="text-[12px] text-[#999] mb-1">전화번호</p>
            <p class="text-[14px] text-[#333]">{{ formatPhone(customer.phone) }}</p>
          </div>
          <div>
            <div class="flex items-center gap-1 mb-1">
              <p class="text-[12px] text-[#999]">주민등록번호</p>
              <button
                v-if="customer.resident_number_masked"
                @click="toggleRrn"
                :disabled="rrnLoading"
                class="text-[#999] hover:text-[#555] transition-colors"
                :title="showFullRrn ? '주민번호 숨기기' : '주민번호 보기'"
              >
                <span class="material-symbols-outlined text-[13px]">{{ showFullRrn ? 'visibility_off' : 'visibility' }}</span>
              </button>
            </div>
            <p class="text-[14px] text-[#333]">{{ showFullRrn && fullRrn ? formatResidentNumberFull(fullRrn) : (customer.resident_number_masked || '-') }}</p>
          </div>
          <div>
            <p class="text-[12px] text-[#999] mb-1">생년월일</p>
            <p class="text-[14px] text-[#333]">
              {{ formatBirthDate(customer.birth_date) }}
              <span v-if="customer.birth_date" class="text-[13px] text-[#999] ml-1">(만 {{ calcKoreanAge(customer.birth_date) }}세)</span>
            </p>
          </div>
          <div>
            <p class="text-[12px] text-[#999] mb-1">성별</p>
            <p class="text-[14px] text-[#333]">{{ formatGender(customer.gender) }}</p>
          </div>
          <div>
            <p class="text-[12px] text-[#999] mb-1">직업</p>
            <p class="text-[14px] text-[#333]">{{ customer.job || '-' }}</p>
          </div>
          <div class="md:col-span-2">
            <p class="text-[12px] text-[#999] mb-1">주소</p>
            <p class="text-[14px] text-[#333]">
              {{ [customer.address, customer.detailed_address].filter(Boolean).join(' ') || '-' }}
            </p>
          </div>
          <div>
            <p class="text-[12px] text-[#999] mb-1">통신사</p>
            <p class="text-[14px] text-[#333]">{{ (customer as any).telecom || '-' }}</p>
          </div>
          <div>
            <p class="text-[12px] text-[#999] mb-1">고객 취득 경로</p>
            <p class="text-[14px] text-[#333]">{{ formatAcquisitionChannel((customer as any).acquisition_channel) }}</p>
          </div>
          <div>
            <p class="text-[12px] text-[#999] mb-1">분류</p>
            <p class="text-[14px] text-[#333]">
              <span v-if="(customer as any).category" class="inline-block px-2 py-0.5 rounded-full text-[12px] bg-[#FFF0E5] text-[#FF6B2D]">{{ (customer as any).category }}</span>
              <span v-else>-</span>
            </p>
          </div>
          <div>
            <p class="text-[12px] text-[#999] mb-1">담당 설계사</p>
            <p class="text-[14px] text-[#333]">{{ customer.agent?.name || '-' }}</p>
          </div>
          <div>
            <p class="text-[12px] text-[#999] mb-1">등록일</p>
            <p class="text-[14px] text-[#333]">{{ formatDate(customer.created_at) }}</p>
          </div>
        </div>

        <!-- 메모 섹션 (기본정보 하단) -->
        <div class="border-t border-[#E8E8E8] mt-6 pt-6">
          <h3 class="text-[15px] font-medium text-[#333] mb-4">메모</h3>
          <form @submit.prevent="handleCreateMemo" class="space-y-3 mb-4">
            <div>
              <label class="text-[13px] text-[#888] mb-1 block">진도</label>
              <select
                v-model="memoForm.progress"
                class="w-full px-4 py-2.5 bg-[#F8F8F8] border border-[#E8E8E8] rounded-[12px] focus:outline-none focus:border-[#FF7B22] text-[14px] text-[#333] appearance-none"
              >
                <option value="">선택</option>
                <option value="1차">1차</option>
                <option value="2차">2차</option>
                <option value="3차">3차</option>
                <option value="4차">4차</option>
                <option value="5차">5차</option>
                <option value="체결">체결</option>
                <option value="미체결">미체결</option>
              </select>
            </div>
            <textarea
              v-model="memoForm.content"
              placeholder="메모 내용을 입력하세요"
              rows="3"
              required
              class="w-full px-4 py-2.5 bg-[#F8F8F8] border border-[#E8E8E8] rounded-[12px] focus:outline-none focus:border-[#FF7B22] text-[14px] text-[#333] placeholder-[#999] resize-none"
            ></textarea>
            <div class="flex justify-end">
              <button
                type="submit"
                :disabled="memoSubmitting || !memoForm.content.trim()"
                class="px-4 py-2 bg-[#FF7B22] text-white rounded-[12px] hover:bg-[#E56D1E] disabled:opacity-50 transition-colors text-[14px] font-medium"
              >
                {{ memoSubmitting ? '저장 중...' : '메모 저장' }}
              </button>
            </div>
          </form>

          <div v-if="store.memos.length > 0" class="space-y-3">
            <div
              v-for="memo in store.memos"
              :key="memo.memo_id"
              class="bg-[#FAFAFA] rounded-[12px] p-4"
            >
              <div v-if="editingMemoId === memo.memo_id">
                <div class="mb-3">
                  <label class="text-[13px] text-[#888] mb-1 block">진도</label>
                  <select
                    v-model="editMemoForm.progress"
                    class="w-full px-4 py-2.5 bg-white border border-[#E8E8E8] rounded-[12px] focus:outline-none focus:border-[#FF7B22] text-[14px] text-[#333] appearance-none"
                  >
                    <option value="">선택</option>
                    <option value="1차">1차</option>
                    <option value="2차">2차</option>
                    <option value="3차">3차</option>
                    <option value="4차">4차</option>
                    <option value="5차">5차</option>
                    <option value="체결">체결</option>
                    <option value="미체결">미체결</option>
                  </select>
                </div>
                <textarea
                  v-model="editMemoForm.content"
                  rows="3"
                  required
                  class="w-full px-4 py-2.5 bg-white border border-[#E8E8E8] rounded-[12px] focus:outline-none focus:border-[#FF7B22] text-[14px] text-[#333] placeholder-[#999] resize-none mb-3"
                ></textarea>
                <div class="flex justify-end gap-2">
                  <button
                    @click="cancelEditMemo"
                    class="px-3 py-1.5 border border-[#E0E0E0] text-[#555] rounded-[12px] hover:bg-[#FAFAFA] transition-colors text-[13px]"
                  >
                    취소
                  </button>
                  <button
                    @click="handleUpdateMemo(memo.memo_id)"
                    :disabled="memoSubmitting"
                    class="px-3 py-1.5 bg-[#FF7B22] text-white rounded-[12px] hover:bg-[#E56D1E] disabled:opacity-50 transition-colors text-[13px]"
                  >
                    저장
                  </button>
                </div>
              </div>

              <div v-else>
                <div class="flex items-start justify-between mb-2">
                  <div>
                    <div v-if="memo.progress" class="flex gap-2 mb-1">
                      <span class="text-[11px] px-2 py-0.5 rounded-full bg-[#E3F2FD] text-[#1976D2]">{{ memo.progress }}</span>
                    </div>
                    <div class="flex items-center gap-2 mt-1">
                      <span class="text-[12px] text-[#999]">{{ formatDate(memo.memo_date) }}</span>
                      <span class="text-[12px] text-[#CCCCCC]">|</span>
                      <span class="text-[12px] text-[#999]">{{ memo.author_type === 'ADMIN' ? '관리자' : '설계사' }}</span>
                    </div>
                  </div>
                  <div class="flex gap-2">
                    <button
                      @click="startEditMemo(memo)"
                      class="text-[#FF7B22] hover:text-[#E56D1E] text-[13px]"
                    >
                      수정
                    </button>
                    <button
                      @click="handleDeleteMemo(memo.memo_id)"
                      class="text-red-500 hover:text-red-600 text-[13px]"
                    >
                      삭제
                    </button>
                  </div>
                </div>
                <p class="text-[14px] text-[#555] whitespace-pre-wrap">{{ memo.content }}</p>
                <div v-if="memo.attachment_urls && memo.attachment_urls.length > 0" class="mt-2 flex flex-wrap gap-2">
                  <template v-for="(att, ai) in memo.attachment_urls" :key="ai">
                    <a
                      v-if="isImageFile(att.name)"
                      :href="att.url"
                      target="_blank"
                      class="block rounded-lg overflow-hidden border border-[#E5E7EB]"
                    >
                      <img
                        :src="att.url"
                        :alt="att.name"
                        class="max-w-[200px] max-h-[150px] object-cover"
                        loading="lazy"
                      />
                    </a>
                    <a
                      v-else
                      :href="att.url"
                      target="_blank"
                      class="inline-flex items-center gap-1 px-2.5 py-1.5 bg-white rounded-lg text-[12px] text-[#3B82F6] hover:bg-[#EBF5FF] transition-colors"
                    >
                      <svg class="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                      </svg>
                      {{ att.name }}
                    </a>
                  </template>
                </div>
              </div>
            </div>
          </div>
          <div v-else class="text-center text-[#999] text-[14px] py-6">
            등록된 메모가 없습니다.
          </div>
        </div>
      </div>

      <!-- 가입보험 탭 (SFR-036) -->
      <div v-else-if="activeTab === 'contracts'" class="bg-white rounded-[16px] shadow-[0_0_10px_rgba(0,0,0,0.06)] overflow-x-auto">
        <table v-if="contracts.length > 0" class="min-w-full divide-y divide-[#E8E8E8]">
          <thead class="bg-[#FAFAFA]">
            <tr>
              <th class="px-6 py-3 text-left text-[12px] font-medium text-[#999] uppercase tracking-wider">보험사</th>
              <th class="px-6 py-3 text-left text-[12px] font-medium text-[#999] uppercase tracking-wider">상품명</th>
              <th class="px-6 py-3 text-left text-[12px] font-medium text-[#999] uppercase tracking-wider">계약번호</th>
              <th class="px-6 py-3 text-left text-[12px] font-medium text-[#999] uppercase tracking-wider">계약금액</th>
              <th class="px-6 py-3 text-left text-[12px] font-medium text-[#999] uppercase tracking-wider">계약일</th>
              <th class="px-6 py-3 text-left text-[12px] font-medium text-[#999] uppercase tracking-wider">상태</th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-[#F0F0F0]">
            <tr v-for="contract in contracts" :key="contract.contract_id" class="hover:bg-[#FAFAFA] transition-colors">
              <td class="px-6 py-4 whitespace-nowrap text-[14px] text-[#333]">
                {{ contract.insurance_company?.company_name || '-' }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-[14px] font-medium text-[#333]">
                {{ contract.insurance_product || '-' }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-[14px] text-[#999]">
                {{ contract.contract_number || '-' }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-[14px] text-[#999]">
                {{ contract.contract_amount ? Number(contract.contract_amount).toLocaleString() + '원' : '-' }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-[14px] text-[#999]">
                {{ contract.contract_date || '-' }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span
                  :class="contractStatusClass(contract.contract_status)"
                  class="px-2.5 py-1 text-[12px] font-medium rounded-full"
                >
                  {{ contractStatusLabel(contract.contract_status) }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
        <div v-else class="px-6 py-10 text-center text-[#999] text-[14px]">
          등록된 보험 정보가 없습니다.
        </div>
      </div>

      <!-- 병력/치료 탭 (SFR-037) -->
      <div v-else-if="activeTab === 'medical'" class="bg-white rounded-[16px] shadow-[0_0_10px_rgba(0,0,0,0.06)] overflow-x-auto">
        <table v-if="medicalRecords.length > 0" class="min-w-full divide-y divide-[#E8E8E8]">
          <thead class="bg-[#FAFAFA]">
            <tr>
              <th class="px-6 py-3 text-left text-[12px] font-medium text-[#999] uppercase tracking-wider">진료일</th>
              <th class="px-6 py-3 text-left text-[12px] font-medium text-[#999] uppercase tracking-wider">병원</th>
              <th class="px-6 py-3 text-left text-[12px] font-medium text-[#999] uppercase tracking-wider">진단명</th>
              <th class="px-6 py-3 text-left text-[12px] font-medium text-[#999] uppercase tracking-wider">진료유형</th>
              <th class="px-6 py-3 text-left text-[12px] font-medium text-[#999] uppercase tracking-wider">진료비</th>
              <th class="px-6 py-3 text-left text-[12px] font-medium text-[#999] uppercase tracking-wider">중요</th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-[#F0F0F0]">
            <tr v-for="record in medicalRecords" :key="record.record_id" class="hover:bg-[#FAFAFA] transition-colors">
              <td class="px-6 py-4 whitespace-nowrap text-[14px] text-[#333]">{{ record.treatment_date }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-[14px] text-[#333]">{{ record.hospital_name || '-' }}</td>
              <td class="px-6 py-4 text-[14px] text-[#333]">
                <span v-if="record.diagnosis_code" class="text-[12px] text-[#999] mr-1">[{{ record.diagnosis_code }}]</span>
                {{ record.diagnosis_name || '-' }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-[14px] text-[#999]">{{ record.treatment_type || '-' }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-[14px] text-[#999]">
                {{ record.medical_cost ? Number(record.medical_cost).toLocaleString() + '원' : '-' }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-center">
                <span v-if="record.is_important" class="material-symbols-outlined text-[18px] text-[#FF7B22]">star</span>
                <span v-else class="text-[#999]">-</span>
              </td>
            </tr>
          </tbody>
        </table>
        <div v-else class="px-6 py-10 text-center text-[#999] text-[14px]">
          등록된 진료 기록이 없습니다.
        </div>
      </div>

      <!-- 미팅활동 탭 -->
      <div v-else-if="activeTab === 'meetings'">
        <div class="flex justify-end mb-4">
          <button
            @click="handleExportMeetings"
            :disabled="meetings.length === 0"
            class="px-4 py-2 bg-green-600 text-white rounded-[10px] hover:bg-green-700 transition-colors text-[13px] font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
          >
            <span class="material-symbols-outlined text-[16px]">download</span>
            엑셀 다운로드
          </button>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div
            v-for="round in 4"
            :key="round"
            class="bg-white rounded-[16px] shadow-[0_0_10px_rgba(0,0,0,0.06)] overflow-hidden"
            :style="{ borderLeft: `4px solid ${['#FFD4B8','#FFB380','#FF8C40','#FF6B2D'][round-1]}` }"
          >
            <div
              class="flex items-center justify-between px-5 py-4 cursor-pointer hover:bg-[#FAFAFA] transition-colors"
              :style="{ backgroundColor: ['#FFFCF9','#FFF9F4','#FFF6EF','#FFF3EA'][round-1] }"
              @click="toggleMeetingAccordion(round)"
            >
              <div class="flex items-center gap-3">
                <span
                  class="w-7 h-7 rounded-full flex items-center justify-center text-white text-[13px] font-bold"
                  :style="{ backgroundColor: ['#FFD4B8','#FFB380','#FF8C40','#FF6B2D'][round-1] }"
                >{{ round }}</span>
                <div>
                  <div class="text-[14px] font-semibold text-[#333]">{{ meetingRoundTitle(round) }}</div>
                  <div class="text-[12px] text-[#999]">{{ meetingRoundSubtitle(round) }}</div>
                </div>
              </div>
              <div class="flex items-center gap-2">
                <span v-if="getMeetingForRound(round)" class="text-[12px] text-[#FF6B2D] font-medium bg-[#FFF0E5] px-2.5 py-1 rounded-full">등록됨</span>
                <span class="material-symbols-outlined text-[20px] text-[#999] transition-transform" :class="{ 'rotate-180': openMeetingRounds.includes(round) }">expand_more</span>
              </div>
            </div>

            <transition name="slide">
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
                      <div v-if="getMeetingForRound(round)!.insurance_check_agreed !== undefined" class="flex justify-between">
                        <span class="text-[#888]">보험조회 동의</span>
                        <span class="text-[#333]">{{ getMeetingForRound(round)!.insurance_check_agreed ? 'O' : 'X' }}</span>
                      </div>
                      <div v-if="getMeetingForRound(round)!.existing_premium" class="flex justify-between">
                        <span class="text-[#888]">기존 보험료</span>
                        <span class="text-[#333]">{{ Number(getMeetingForRound(round)!.existing_premium).toLocaleString() }}원</span>
                      </div>
                      <div v-if="getMeetingForRound(round)!.customer_needs" class="flex justify-between col-span-2">
                        <span class="text-[#888]">고객 니즈</span>
                        <span class="text-[#333] text-right max-w-[60%]">{{ getMeetingForRound(round)!.customer_needs }}</span>
                      </div>
                      <div v-if="getMeetingForRound(round)!.analysis_requested !== undefined" class="flex justify-between">
                        <span class="text-[#888]">보장분석 요청</span>
                        <span class="text-[#333]">{{ getMeetingForRound(round)!.analysis_requested ? 'O' : 'X' }}</span>
                      </div>
                      <div v-if="getMeetingForRound(round)!.expected_amount" class="flex justify-between">
                        <span class="text-[#888]">예상 계약금액</span>
                        <span class="text-[#333]">{{ Number(getMeetingForRound(round)!.expected_amount).toLocaleString() }}원</span>
                      </div>
                    </template>
                    <template v-if="round === 2">
                      <div v-if="getMeetingForRound(round)!.analysis_completed !== undefined" class="flex justify-between">
                        <span class="text-[#888]">보장분석 완료</span>
                        <span class="text-[#333]">{{ getMeetingForRound(round)!.analysis_completed ? 'O' : 'X' }}</span>
                      </div>
                      <div v-if="getMeetingForRound(round)!.proposed_company" class="flex justify-between">
                        <span class="text-[#888]">제안 보험사</span>
                        <span class="text-[#333]">{{ getMeetingForRound(round)!.proposed_company }}</span>
                      </div>
                      <div v-if="getMeetingForRound(round)!.proposed_premium" class="flex justify-between">
                        <span class="text-[#888]">제안 보험료</span>
                        <span class="text-[#333]">{{ Number(getMeetingForRound(round)!.proposed_premium).toLocaleString() }}원</span>
                      </div>
                      <div v-if="getMeetingForRound(round)!.customer_reaction" class="flex justify-between col-span-2">
                        <span class="text-[#888]">고객 반응</span>
                        <span class="text-[#333] text-right max-w-[60%]">{{ getMeetingForRound(round)!.customer_reaction }}</span>
                      </div>
                    </template>
                    <template v-if="round === 3">
                      <div v-if="getMeetingForRound(round)!.rejection_reason" class="flex justify-between col-span-2">
                        <span class="text-[#888]">거절 사유</span>
                        <span class="text-[#333] text-right max-w-[60%]">{{ getMeetingForRound(round)!.rejection_reason }}</span>
                      </div>
                      <div v-if="getMeetingForRound(round)!.final_proposed_premium" class="flex justify-between">
                        <span class="text-[#888]">최종 제안 보험료</span>
                        <span class="text-[#333]">{{ Number(getMeetingForRound(round)!.final_proposed_premium).toLocaleString() }}원</span>
                      </div>
                      <div v-if="getMeetingForRound(round)!.intent_to_join !== undefined" class="flex justify-between">
                        <span class="text-[#888]">가입 의사</span>
                        <span class="text-[#333]">{{ getMeetingForRound(round)!.intent_to_join ? 'O' : 'X' }}</span>
                      </div>
                      <div v-if="getMeetingForRound(round)!.underwriting_started !== undefined" class="flex justify-between">
                        <span class="text-[#888]">심사 착수</span>
                        <span class="text-[#333]">{{ getMeetingForRound(round)!.underwriting_started ? 'O' : 'X' }}</span>
                      </div>
                      <div v-if="getMeetingForRound(round)!.contract_amount" class="flex justify-between">
                        <span class="text-[#888]">계약 금액</span>
                        <span class="text-[#333]">{{ Number(getMeetingForRound(round)!.contract_amount).toLocaleString() }}원</span>
                      </div>
                      <div v-if="getMeetingForRound(round)!.non_contract_reason" class="flex justify-between col-span-2">
                        <span class="text-[#888]">미계약 사유</span>
                        <span class="text-[#333] text-right max-w-[60%]">{{ getMeetingForRound(round)!.non_contract_reason }}</span>
                      </div>
                    </template>
                    <template v-if="round === 4">
                      <div v-if="getMeetingForRound(round)!.final_contract_amount" class="flex justify-between">
                        <span class="text-[#888]">최종 계약 금액</span>
                        <span class="text-[#333]">{{ Number(getMeetingForRound(round)!.final_contract_amount).toLocaleString() }}원</span>
                      </div>
                      <div v-if="getMeetingForRound(round)!.policy_delivered !== undefined" class="flex justify-between">
                        <span class="text-[#888]">증권 전달</span>
                        <span class="text-[#333]">{{ getMeetingForRound(round)!.policy_delivered ? 'O' : 'X' }}</span>
                      </div>
                      <div v-if="getMeetingForRound(round)!.family_additional" class="flex justify-between col-span-2">
                        <span class="text-[#888]">가족 추가계약</span>
                        <span class="text-[#333] text-right max-w-[60%]">{{ getMeetingForRound(round)!.family_additional }}</span>
                      </div>
                      <div v-if="getMeetingForRound(round)!.referral_secured" class="flex justify-between col-span-2">
                        <span class="text-[#888]">소개 확보</span>
                        <span class="text-[#333] text-right max-w-[60%]">{{ getMeetingForRound(round)!.referral_secured }}</span>
                      </div>
                    </template>
                    <div v-if="getMeetingForRound(round)!.next_meeting_date" class="flex justify-between">
                      <span class="text-[#888]">다음 미팅 예약</span>
                      <span class="text-[#333]">{{ formatDateTime(getMeetingForRound(round)!.next_meeting_date!) }}</span>
                    </div>
                    <div v-if="getMeetingForRound(round)!.notes" class="flex justify-between col-span-2">
                      <span class="text-[#888]">메모</span>
                      <span class="text-[#333] text-right max-w-[60%]">{{ getMeetingForRound(round)!.notes }}</span>
                    </div>
                  </div>
                  <div class="flex gap-2 mt-4">
                    <button
                      class="px-4 py-2 rounded-[10px] border border-[#E0E0E0] text-[13px] text-[#666] hover:bg-[#F5F5F5] transition-colors"
                      @click="startMeetingEdit(round)"
                    >수정</button>
                  </div>
                </template>

                <template v-else>
                  <div v-if="meetingFormRound === round" class="mt-4 grid grid-cols-2 gap-3">
                    <div>
                      <label class="text-[12px] text-[#888] mb-1 block">미팅 일시</label>
                      <input v-model="meetingForm.meeting_datetime" type="datetime-local"
                        class="w-full max-w-full box-border bg-[#F8F8F8] rounded-[8px] px-3 py-2.5 text-[13px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D]" />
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
                      <div class="flex items-center gap-3">
                        <label class="text-[12px] text-[#888]">보험조회 동의</label>
                        <label class="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" v-model="meetingForm.insurance_check_agreed" class="sr-only peer" />
                          <div class="w-9 h-5 bg-gray-200 rounded-full peer peer-checked:bg-[#FF6B2D] after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-full"></div>
                        </label>
                      </div>
                      <div>
                        <label class="text-[12px] text-[#888] mb-1 block">기존 보험료</label>
                        <input v-model="meetingForm.existing_premium" type="number" placeholder="금액"
                          class="w-full bg-[#F8F8F8] rounded-[8px] px-3 py-2.5 text-[13px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D]" />
                      </div>
                      <div class="col-span-2">
                        <label class="text-[12px] text-[#888] mb-1 block">고객 니즈</label>
                        <textarea v-model="meetingForm.customer_needs" rows="2" placeholder="고객의 보험 관련 니즈"
                          class="w-full bg-[#F8F8F8] rounded-[8px] px-3 py-2.5 text-[13px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D] resize-none"></textarea>
                      </div>
                      <div class="flex items-center gap-3">
                        <label class="text-[12px] text-[#888]">보장분석 요청</label>
                        <label class="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" v-model="meetingForm.analysis_requested" class="sr-only peer" />
                          <div class="w-9 h-5 bg-gray-200 rounded-full peer peer-checked:bg-[#FF6B2D] after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-full"></div>
                        </label>
                      </div>
                      <div>
                        <label class="text-[12px] text-[#888] mb-1 block">예상 계약금액</label>
                        <input v-model="meetingForm.expected_amount" type="number" placeholder="금액"
                          class="w-full bg-[#F8F8F8] rounded-[8px] px-3 py-2.5 text-[13px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D]" />
                      </div>
                    </template>
                    <template v-if="round === 2">
                      <div class="flex items-center gap-3">
                        <label class="text-[12px] text-[#888]">보장분석 완료</label>
                        <label class="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" v-model="meetingForm.analysis_completed" class="sr-only peer" />
                          <div class="w-9 h-5 bg-gray-200 rounded-full peer peer-checked:bg-[#FF6B2D] after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-full"></div>
                        </label>
                      </div>
                      <div>
                        <label class="text-[12px] text-[#888] mb-1 block">제안 보험사</label>
                        <input v-model="meetingForm.proposed_company" type="text" placeholder="보험사명"
                          class="w-full bg-[#F8F8F8] rounded-[8px] px-3 py-2.5 text-[13px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D]" />
                      </div>
                      <div>
                        <label class="text-[12px] text-[#888] mb-1 block">제안 보험료</label>
                        <input v-model="meetingForm.proposed_premium" type="number" placeholder="금액"
                          class="w-full bg-[#F8F8F8] rounded-[8px] px-3 py-2.5 text-[13px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D]" />
                      </div>
                      <div class="col-span-2">
                        <label class="text-[12px] text-[#888] mb-1 block">고객 반응</label>
                        <textarea v-model="meetingForm.customer_reaction" rows="2" placeholder="고객 반응"
                          class="w-full bg-[#F8F8F8] rounded-[8px] px-3 py-2.5 text-[13px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D] resize-none"></textarea>
                      </div>
                    </template>
                    <template v-if="round === 3">
                      <div class="col-span-2">
                        <label class="text-[12px] text-[#888] mb-1 block">거절 사유</label>
                        <input v-model="meetingForm.rejection_reason" type="text" placeholder="거절 사유"
                          class="w-full bg-[#F8F8F8] rounded-[8px] px-3 py-2.5 text-[13px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D]" />
                      </div>
                      <div>
                        <label class="text-[12px] text-[#888] mb-1 block">최종 제안 보험료</label>
                        <input v-model="meetingForm.final_proposed_premium" type="number" placeholder="금액"
                          class="w-full bg-[#F8F8F8] rounded-[8px] px-3 py-2.5 text-[13px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D]" />
                      </div>
                      <div class="flex items-center gap-3">
                        <label class="text-[12px] text-[#888]">가입 의사</label>
                        <label class="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" v-model="meetingForm.intent_to_join" class="sr-only peer" />
                          <div class="w-9 h-5 bg-gray-200 rounded-full peer peer-checked:bg-[#FF6B2D] after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-full"></div>
                        </label>
                      </div>
                      <div class="flex items-center gap-3">
                        <label class="text-[12px] text-[#888]">심사 착수</label>
                        <label class="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" v-model="meetingForm.underwriting_started" class="sr-only peer" />
                          <div class="w-9 h-5 bg-gray-200 rounded-full peer peer-checked:bg-[#FF6B2D] after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-full"></div>
                        </label>
                      </div>
                      <div>
                        <label class="text-[12px] text-[#888] mb-1 block">계약 금액</label>
                        <input v-model="meetingForm.contract_amount" type="number" placeholder="금액"
                          class="w-full bg-[#F8F8F8] rounded-[8px] px-3 py-2.5 text-[13px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D]" />
                      </div>
                      <div class="col-span-2">
                        <label class="text-[12px] text-[#888] mb-1 block">미계약 사유</label>
                        <input v-model="meetingForm.non_contract_reason" type="text" placeholder="미계약 사유"
                          class="w-full bg-[#F8F8F8] rounded-[8px] px-3 py-2.5 text-[13px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D]" />
                      </div>
                    </template>
                    <template v-if="round === 4">
                      <div>
                        <label class="text-[12px] text-[#888] mb-1 block">최종 계약 금액</label>
                        <input v-model="meetingForm.final_contract_amount" type="number" placeholder="금액"
                          class="w-full bg-[#F8F8F8] rounded-[8px] px-3 py-2.5 text-[13px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D]" />
                      </div>
                      <div class="flex items-center gap-3">
                        <label class="text-[12px] text-[#888]">증권 전달</label>
                        <label class="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" v-model="meetingForm.policy_delivered" class="sr-only peer" />
                          <div class="w-9 h-5 bg-gray-200 rounded-full peer peer-checked:bg-[#FF6B2D] after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-full"></div>
                        </label>
                      </div>
                      <div class="col-span-2">
                        <label class="text-[12px] text-[#888] mb-1 block">가족 추가계약</label>
                        <input v-model="meetingForm.family_additional" type="text" placeholder="가족 추가 계약 내용"
                          class="w-full bg-[#F8F8F8] rounded-[8px] px-3 py-2.5 text-[13px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D]" />
                      </div>
                      <div class="col-span-2">
                        <label class="text-[12px] text-[#888] mb-1 block">소개 확보</label>
                        <input v-model="meetingForm.referral_secured" type="text" placeholder="소개 확보 내용"
                          class="w-full bg-[#F8F8F8] rounded-[8px] px-3 py-2.5 text-[13px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D]" />
                      </div>
                    </template>
                    <div v-if="round < 4">
                      <label class="text-[12px] text-[#888] mb-1 block">다음 미팅 예약일</label>
                      <input v-model="meetingForm.next_meeting_date" type="datetime-local"
                        class="w-full max-w-full box-border bg-[#F8F8F8] rounded-[8px] px-3 py-2.5 text-[13px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D]" />
                    </div>
                    <div class="col-span-2">
                      <label class="text-[12px] text-[#888] mb-1 block">메모</label>
                      <textarea v-model="meetingForm.notes" rows="2" placeholder="추가 메모"
                        class="w-full bg-[#F8F8F8] rounded-[8px] px-3 py-2.5 text-[13px] border border-[#E8E8E8] outline-none focus:border-[#FF6B2D] resize-none"></textarea>
                    </div>
                    <div class="col-span-2 flex gap-2 mt-1">
                      <button
                        @click="meetingFormRound = null"
                        class="px-4 py-2 rounded-[10px] border border-[#E0E0E0] text-[13px] text-[#666] hover:bg-[#F5F5F5] transition-colors"
                      >취소</button>
                      <button
                        @click="handleSaveMeeting(round)"
                        :disabled="meetingSaving"
                        class="px-5 py-2 rounded-[10px] bg-[#FF6B2D] text-white text-[13px] font-medium hover:bg-[#E55D1E] transition-colors disabled:opacity-50"
                      >{{ meetingSaving ? '저장중...' : '수정' }}</button>
                    </div>
                  </div>
                  <div v-else class="mt-4 text-center text-[#999] text-[13px] py-4">
                    등록된 미팅 기록이 없습니다.
                  </div>
                </template>
              </div>
            </transition>
          </div>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from '@shared/api'
import { formatAcquisitionChannel } from '@shared/utils/formatLabel'
import { useCustomerStore } from '../../stores/customerStore'
import { unmaskResidentNumber, fetchMeetings, updateMeeting, exportMeetings } from '../../services/adminApi'
import type { Memo, CustomerMeeting } from '../../types'

const route = useRoute()
const router = useRouter()
const store = useCustomerStore()

const loading = ref(false)
const toggling = ref(false)
const activeTab = ref('info')
const memoSubmitting = ref(false)
const editingMemoId = ref<number | null>(null)
const showFullRrn = ref(false)
const fullRrn = ref<string | null>(null)
const rrnLoading = ref(false)

const tabs = [
  { key: 'info', label: '기본정보' },
  { key: 'contracts', label: '가입보험' },
  { key: 'medical', label: '병력/치료' },
  { key: 'meetings', label: '미팅활동' },
]

const memoForm = ref({
  title: '',
  content: '',
  category: '',
  progress: '',
})

const editMemoForm = ref({
  title: '',
  content: '',
  category: '',
  progress: '',
})

const customer = computed(() => store.selectedCustomer)

const contracts = computed(() => {
  const c = customer.value as any
  return c?.contracts || []
})

const medicalRecords = computed(() => {
  const c = customer.value as any
  return c?.medical_records || []
})

const meetings = ref<CustomerMeeting[]>([])
const meetingFormRound = ref<number | null>(null)
const meetingSaving = ref(false)
const openMeetingRounds = ref<number[]>([])
const meetingForm = reactive<Record<string, any>>({})

function getMeetingForRound(round: number): CustomerMeeting | undefined {
  return meetings.value.find(m => m.meeting_round === round)
}

function meetingRoundTitle(round: number): string {
  const titles: Record<number, string> = { 1: '1차 - 초회 상담', 2: '2차 - 보장분석', 3: '3차 - 청약/계약', 4: '4차 - 증권 전달' }
  return titles[round] || `${round}차 미팅`
}

function meetingRoundSubtitle(round: number): string {
  const m = getMeetingForRound(round)
  if (!m?.meeting_datetime) return '미등록'
  return formatDateTime(m.meeting_datetime)
}

function toggleMeetingAccordion(round: number) {
  const idx = openMeetingRounds.value.indexOf(round)
  if (idx >= 0) {
    openMeetingRounds.value.splice(idx, 1)
  } else {
    openMeetingRounds.value.push(round)
  }
}

function formatDateTime(dt: string): string {
  const d = new Date(dt)
  if (isNaN(d.getTime())) return dt
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

function startMeetingEdit(round: number) {
  const m = getMeetingForRound(round)
  if (!m) return
  meetingFormRound.value = round
  Object.assign(meetingForm, {
    meeting_datetime: m.meeting_datetime ? m.meeting_datetime.replace(' ', 'T').slice(0, 16) : '',
    meeting_place: m.meeting_place || '',
    companion: m.companion || '',
    insurance_check_agreed: !!m.insurance_check_agreed,
    existing_premium: m.existing_premium || '',
    customer_needs: m.customer_needs || '',
    analysis_requested: !!m.analysis_requested,
    expected_amount: m.expected_amount || '',
    analysis_completed: !!m.analysis_completed,
    proposed_company: m.proposed_company || '',
    proposed_premium: m.proposed_premium || '',
    customer_reaction: m.customer_reaction || '',
    rejection_reason: m.rejection_reason || '',
    final_proposed_premium: m.final_proposed_premium || '',
    intent_to_join: !!m.intent_to_join,
    underwriting_started: !!m.underwriting_started,
    contract_amount: m.contract_amount || '',
    non_contract_reason: m.non_contract_reason || '',
    final_contract_amount: m.final_contract_amount || '',
    policy_delivered: !!m.policy_delivered,
    family_additional: m.family_additional || '',
    referral_secured: m.referral_secured || '',
    next_meeting_date: m.next_meeting_date ? m.next_meeting_date.replace(' ', 'T').slice(0, 16) : '',
    notes: m.notes || '',
  })
}

async function handleSaveMeeting(round: number) {
  const m = getMeetingForRound(round)
  if (!m) return
  meetingSaving.value = true
  try {
    const payload: Record<string, unknown> = { ...meetingForm }
    if (payload.meeting_datetime) payload.meeting_datetime = (payload.meeting_datetime as string).replace('T', ' ')
    if (payload.next_meeting_date) payload.next_meeting_date = (payload.next_meeting_date as string).replace('T', ' ')
    await updateMeeting(route.params.id as string, m.meeting_id, payload)
    meetingFormRound.value = null
    await loadMeetings()
  } catch (e: any) {
    alert(e.response?.data?.message || '미팅 수정에 실패했습니다.')
  } finally {
    meetingSaving.value = false
  }
}

async function loadMeetings() {
  try {
    const res = await fetchMeetings(route.params.id as string)
    meetings.value = res.data.data
  } catch {
    meetings.value = []
  }
}

async function handleExportMeetings() {
  try {
    const res = await exportMeetings({ customer_id: route.params.id as string })
    const rows = res.data.data
    if (!rows.length) { alert('다운로드할 데이터가 없습니다.'); return }
    const headers = ['고객명','연락처','통신사','주소','고객유입경로','월납보험료','설계사명','미팅차수','일시','장소','동반자','보험조회동의','기존보험료','고객니즈','보장분석요청','예상계약금액','보장분석완료','제안보험사','제안보험료','고객반응','거절사유','최종제안보험료','가입의사','심사착수','계약금액','미계약사유','최종계약금액','증권전달','가족추가계약','소개확보','후속일정','최종결과','다음미팅','메모']
    const keys = ['customer_name','phone','telecom','address','acquisition_channel','monthly_premium','agent_name','meeting_round','meeting_datetime','meeting_place','companion','insurance_check_agreed','existing_premium','customer_needs','analysis_requested','expected_amount','analysis_completed','proposed_company','proposed_premium','customer_reaction','rejection_reason','final_proposed_premium','intent_to_join','underwriting_started','contract_amount','non_contract_reason','final_contract_amount','policy_delivered','family_additional','referral_secured','followup_schedule','final_result','next_meeting_date','notes']
    const BOM = '﻿'
    const csvRows = [headers.join(',')]
    for (const row of rows) {
      const r = row as Record<string, unknown>
      csvRows.push(keys.map(k => {
        const v = r[k]
        const s = v == null ? '' : String(v)
        return `"${s.replace(/"/g, '""')}"`
      }).join(','))
    }
    const blob = new Blob([BOM + csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `미팅활동_${route.params.id}_${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  } catch {
    alert('엑셀 다운로드에 실패했습니다.')
  }
}

function formatPhone(phone?: string): string {
  if (!phone) return '-'
  const cleaned = phone.replace(/\D/g, '')
  if (cleaned.length === 11) {
    return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 7)}-${cleaned.slice(7)}`
  }
  if (cleaned.length === 10) {
    return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 6)}-${cleaned.slice(6)}`
  }
  return phone
}

async function toggleRrn() {
  if (showFullRrn.value) {
    showFullRrn.value = false
    return
  }
  if (fullRrn.value) {
    showFullRrn.value = true
    return
  }
  const customerId = route.params.id as string
  rrnLoading.value = true
  try {
    const res = await unmaskResidentNumber(customerId)
    fullRrn.value = res.data.data.resident_number
    showFullRrn.value = true
  } catch {
    alert('주민번호 조회에 실패했습니다.')
  } finally {
    rrnLoading.value = false
  }
}

function formatResidentNumberFull(rn?: string): string {
  if (!rn) return '-'
  const cleaned = rn.replace(/\D/g, '')
  if (cleaned.length === 13) {
    return `${cleaned.slice(0, 6)}-${cleaned.slice(6)}`
  }
  return cleaned || rn
}

function formatBirthDate(bd?: string): string {
  if (!bd) return '-'
  const d = new Date(bd)
  if (isNaN(d.getTime())) return bd
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function calcKoreanAge(bd?: string): number {
  if (!bd) return 0
  const birth = new Date(bd)
  const today = new Date()
  let age = today.getFullYear() - birth.getFullYear()
  const monthDiff = today.getMonth() - birth.getMonth()
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--
  }
  return age
}

function formatGender(gender?: string): string {
  if (!gender) return '-'
  const map: Record<string, string> = { M: '남성', F: '여성', OTHER: '기타' }
  return map[gender] || gender
}

function isImageFile(name: string): boolean {
  return /\.(jpg|jpeg|png|gif|webp|bmp|heic|heif)$/i.test(name)
}

function formatDate(dateStr?: string): string {
  if (!dateStr) return '-'
  const d = new Date(dateStr)
  if (isNaN(d.getTime())) return dateStr
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function contractStatusClass(status?: string): string {
  switch (status) {
    case 'active': return 'bg-green-100 text-green-700'
    case 'expired': return 'bg-gray-100 text-gray-600'
    case 'cancelled': return 'bg-red-100 text-red-600'
    default: return 'bg-gray-100 text-gray-600'
  }
}

function contractStatusLabel(status?: string): string {
  switch (status) {
    case 'active': return '유지'
    case 'expired': return '만기'
    case 'cancelled': return '해지'
    default: return status || '-'
  }
}

function todayString(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

async function handleCreateMemo() {
  if (!memoForm.value.content.trim()) return
  memoSubmitting.value = true
  try {
    await store.createMemo(route.params.id as string, {
      title: memoForm.value.title || undefined,
      content: memoForm.value.content,
      memo_date: todayString(),
      category: memoForm.value.category || undefined,
      progress: memoForm.value.progress || undefined,
    })
    memoForm.value = { title: '', content: '', category: '', progress: '' }
  } catch (e: any) {
    alert(e.response?.data?.message || '메모 등록에 실패했습니다.')
  } finally {
    memoSubmitting.value = false
  }
}

function startEditMemo(memo: Memo) {
  editingMemoId.value = memo.memo_id
  editMemoForm.value = {
    title: memo.title || '',
    content: memo.content,
    category: memo.category || '',
    progress: memo.progress || '',
  }
}

function cancelEditMemo() {
  editingMemoId.value = null
  editMemoForm.value = { title: '', content: '', category: '', progress: '' }
}

async function handleUpdateMemo(memoId: number) {
  memoSubmitting.value = true
  try {
    await store.updateMemo(memoId, {
      title: editMemoForm.value.title || undefined,
      content: editMemoForm.value.content,
      category: editMemoForm.value.category || undefined,
      progress: editMemoForm.value.progress || undefined,
    })
    editingMemoId.value = null
  } catch (e: any) {
    alert(e.response?.data?.message || '메모 수정에 실패했습니다.')
  } finally {
    memoSubmitting.value = false
  }
}

async function handleDeleteMemo(memoId: number) {
  if (!confirm('이 메모를 삭제하시겠습니까?')) return
  try {
    await store.deleteMemo(memoId)
  } catch (e: any) {
    alert(e.response?.data?.message || '메모 삭제에 실패했습니다.')
  }
}

async function loadData() {
  loading.value = true
  try {
    await store.loadCustomer(route.params.id as string)
    await store.loadMemos(route.params.id as string)
  } finally {
    loading.value = false
  }
}

async function handleToggleActive() {
  if (!customer.value) return
  const action = customer.value.is_active ? '비활성화' : '활성화'
  if (!confirm(`이 고객을 ${action}하시겠습니까?`)) return
  toggling.value = true
  try {
    await api.patch(`/admin/customers/${customer.value.customer_id}/toggle-active`)
    await loadData()
  } catch { alert(`${action}에 실패했습니다.`) }
  finally { toggling.value = false }
}

async function handleDelete() {
  if (!customer.value) return
  if (!confirm('이 고객을 완전 삭제하시겠습니까?\n이 작업은 되돌릴 수 없습니다.')) return
  if (!confirm('정말로 삭제하시겠습니까? 리스트에서 완전히 사라집니다.')) return
  try {
    await api.delete(`/admin/customers/${customer.value.customer_id}`)
    router.replace('/customers')
  } catch { alert('삭제에 실패했습니다.') }
}

watch(activeTab, (tab) => {
  if (tab === 'meetings' && meetings.value.length === 0) {
    loadMeetings()
  }
})

onMounted(() => {
  loadData()
})
</script>
