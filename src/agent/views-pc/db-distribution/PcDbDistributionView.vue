<template>
  <div class="p-6">
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-[20px] font-bold text-[#333]">배분 관리</h1>
      <span class="text-[13px] text-[#888]">
        총 <span class="font-semibold text-[#FF6B2D]">{{ activeTab === 'db' ? dbStore.total + dbStore.claimAssignments.length : corpStore.total }}</span>건
      </span>
    </div>

    <!-- 탭 -->
    <div class="flex gap-1 mb-6 bg-[#F5F5F5] rounded-[12px] p-1 max-w-[300px]">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        :class="[
          'flex-1 py-2 text-[13px] font-medium rounded-[10px] transition-colors',
          activeTab === tab.key
            ? 'bg-white text-[#FF6B2D] shadow-sm'
            : 'text-[#888] hover:text-[#555]',
        ]"
        @click="switchTab(tab.key)"
      >
        {{ tab.label }}
      </button>
    </div>

    <!-- 로딩 -->
    <div v-if="isLoading" class="text-center py-10">
      <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-[#FF6B2D] mx-auto" />
      <p class="mt-2 text-[14px] text-[#999]">불러오는 중...</p>
    </div>

    <!-- DB배분 탭 -->
    <template v-else-if="activeTab === 'db'">
      <!-- 청구 배정 테이블 -->
      <div v-if="dbStore.claimAssignments.length > 0" class="mb-6">
        <h2 class="text-[16px] font-semibold text-[#333] mb-3">청구 배정</h2>
        <div class="bg-white rounded-[16px] shadow-[0_0_10px_rgba(0,0,0,0.06)] overflow-x-auto">
          <table class="min-w-full divide-y divide-[#E8E8E8]">
            <thead class="bg-[#FAFAFA]">
              <tr>
                <th class="px-6 py-3 text-left text-[12px] font-medium text-[#999] uppercase tracking-wider">No.</th>
                <th class="px-6 py-3 text-left text-[12px] font-medium text-[#999] uppercase tracking-wider">고객명</th>
                <th class="px-6 py-3 text-left text-[12px] font-medium text-[#999] uppercase tracking-wider">연락처</th>
                <th class="px-6 py-3 text-left text-[12px] font-medium text-[#999] uppercase tracking-wider">DB구분</th>
                <th class="px-6 py-3 text-left text-[12px] font-medium text-[#999] uppercase tracking-wider hidden md:table-cell">병원</th>
                <th class="px-6 py-3 text-left text-[12px] font-medium text-[#999] uppercase tracking-wider">상태</th>
                <th class="px-6 py-3 text-left text-[12px] font-medium text-[#999] uppercase tracking-wider hidden lg:table-cell">메모</th>
                <th class="px-6 py-3 text-left text-[12px] font-medium text-[#999] uppercase tracking-wider">배정일</th>
                <th class="px-6 py-3 text-left text-[12px] font-medium text-[#999] uppercase tracking-wider">첨부</th>
                <th class="px-6 py-3 text-right text-[12px] font-medium text-[#999] uppercase tracking-wider">관리</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-[#F0F0F0]">
              <tr
                v-for="(item, index) in dbStore.claimAssignments"
                :key="'claim-' + item.request_id"
                class="hover:bg-[#FAFAFA] transition-colors cursor-pointer"
                @click="openClaimDetail(item)"
              >
                <td class="px-6 py-4 whitespace-nowrap text-[14px] text-[#999]">{{ index + 1 }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-[14px] font-medium">
                  <button
                    v-if="item.registered_customer_id"
                    class="text-[#FF6B2D] hover:underline cursor-pointer"
                    @click.stop="router.push({ name: 'customer-detail', params: { id: item.registered_customer_id } })"
                  >{{ item.name }}</button>
                  <span v-else class="text-[#333]">{{ item.name }}</span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-[14px] text-[#666]">{{ formatPhone(item.phone) }}</td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span
                    v-if="item.source_type"
                    :class="item.source_type === 'resident'
                      ? 'bg-[#E8F5E9] text-[#2E7D32]'
                      : 'bg-[#E3F2FD] text-[#1565C0]'"
                    class="px-2 py-0.5 text-[12px] font-medium rounded-full"
                  >
                    {{ item.source_type === 'resident' ? '상주' : '배분' }}
                  </span>
                  <span v-else class="text-[14px] text-[#999]">-</span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-[14px] text-[#666] hidden md:table-cell">{{ item.hospital?.hospital_name || '-' }}</td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span
                    :class="claimAssignStatusClass(item.status)"
                    class="px-2.5 py-1 text-[12px] font-medium rounded-full"
                  >
                    {{ claimAssignStatusLabel(item.status) }}
                  </span>
                </td>
                <td class="px-6 py-4 text-[14px] text-[#666] max-w-[200px] truncate hidden lg:table-cell">{{ item.memo || '-' }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-[14px] text-[#999]">{{ formatDate(item.created_at) }}</td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <button
                    v-if="item.files && item.files.length > 0"
                    class="text-[13px] text-[#FF6B2D] font-medium hover:text-[#E56D1E] transition-colors flex items-center gap-1"
                    @click.stop="downloadClaimFiles(item)"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48" />
                    </svg>
                    {{ item.files.length }}개
                  </button>
                  <span v-else class="text-[14px] text-[#999]">-</span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-right">
                  <div class="flex gap-2 justify-end">
                    <button
                      v-if="!item.is_registered && !item.registered_customer_id"
                      class="text-[13px] text-[#4CAF50] font-medium hover:text-[#388E3C] transition-colors"
                      :disabled="claimRegistering[item.request_id]"
                      @click.stop="registerClaimCustomer(item)"
                    >
                      {{ claimRegistering[item.request_id] ? '등록중...' : '고객등록' }}
                    </button>
                    <button
                      v-else
                      class="text-[13px] text-[#999] font-medium"
                      @click.stop="router.push({ name: 'customer-detail', params: { id: item.registered_customer_id } })"
                    >
                      수정하기
                    </button>
                    <button
                      class="text-[13px] text-[#FF6B2D] font-medium hover:text-[#E56D1E] transition-colors"
                      @click.stop="goToClaimFrom(item)"
                    >
                      보험청구
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- DB 배분 테이블 -->
      <div>
        <h2 v-if="dbStore.claimAssignments.length > 0" class="text-[16px] font-semibold text-[#333] mb-3">고객 배분</h2>
        <div class="bg-white rounded-[16px] shadow-[0_0_10px_rgba(0,0,0,0.06)] overflow-x-auto">
          <table class="min-w-full divide-y divide-[#E8E8E8]">
            <thead class="bg-[#FAFAFA]">
              <tr>
                <th class="px-6 py-3 text-left text-[12px] font-medium text-[#999] uppercase tracking-wider">No.</th>
                <th class="px-6 py-3 text-left text-[12px] font-medium text-[#999] uppercase tracking-wider">고객명</th>
                <th class="px-6 py-3 text-left text-[12px] font-medium text-[#999] uppercase tracking-wider">연락처</th>
                <th class="px-6 py-3 text-left text-[12px] font-medium text-[#999] uppercase tracking-wider hidden md:table-cell">상태</th>
                <th class="px-6 py-3 text-left text-[12px] font-medium text-[#999] uppercase tracking-wider hidden lg:table-cell">메모</th>
                <th class="px-6 py-3 text-left text-[12px] font-medium text-[#999] uppercase tracking-wider">배분일</th>
                <th class="px-6 py-3 text-right text-[12px] font-medium text-[#999] uppercase tracking-wider">관리</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-[#F0F0F0]">
              <tr
                v-for="(item, index) in dbStore.distributions"
                :key="item.assignment_id"
                class="hover:bg-[#FAFAFA] transition-colors"
              >
                <td class="px-6 py-4 whitespace-nowrap text-[14px] text-[#999]">{{ dbRowNum(index) }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-[14px] font-medium">
                    <button
                      v-if="item.customer?.customer_id"
                      class="text-[#FF6B2D] hover:underline cursor-pointer"
                      @click="router.push({ name: 'customer-detail', params: { id: item.customer.customer_id } })"
                    >{{ item.customer.name }}</button>
                    <span v-else class="text-[#333]">{{ item.customer?.name || '-' }}</span>
                  </td>
                <td class="px-6 py-4 whitespace-nowrap text-[14px] text-[#666]">{{ formatPhone(item.customer?.phone) }}</td>
                <td class="px-6 py-4 whitespace-nowrap hidden md:table-cell">
                  <span v-if="!item.confirmed_at" class="px-2 py-0.5 text-[12px] font-medium rounded-full bg-[#FFF3ED] text-[#FF6B2D]">신규</span>
                  <span v-else class="text-[14px] text-[#999]">확인됨</span>
                </td>
                <td class="px-6 py-4 text-[14px] text-[#666] max-w-[200px] truncate hidden lg:table-cell">{{ item.notes || '-' }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-[14px] text-[#999]">{{ formatDate(item.assignment_date ?? item.created_at) }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-right flex gap-2 justify-end">
                  <button
                    class="text-[13px] text-[#FF6B2D] font-medium hover:text-[#E56D1E] transition-colors"
                    @click="openEditForm(item.assignment_id, item.notes)"
                  >
                    메모 수정
                  </button>
                  <button
                    v-if="!item.confirmed_at"
                    class="text-[13px] text-[#4CAF50] font-medium hover:text-[#388E3C] transition-colors"
                    @click="handleConfirm(item.assignment_id)"
                  >
                    확인
                  </button>
                </td>
              </tr>
              <tr v-if="dbStore.distributions.length === 0">
                <td colspan="7" class="px-6 py-16 text-center text-[14px] text-[#999]">
                  배분 내역이 없습니다
                </td>
              </tr>
            </tbody>
          </table>

          <!-- 페이지네이션 -->
          <div v-if="dbStore.lastPage > 1" class="px-6 py-4 border-t border-[#F0F0F0]">
            <div class="flex items-center justify-center gap-1">
              <button
                :disabled="dbStore.currentPage <= 1"
                class="px-3 py-1.5 rounded-[8px] text-[13px] text-[#555] hover:bg-[#FFF3ED] hover:text-[#FF6B2D] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                @click="goToDbPage(dbStore.currentPage - 1)"
              >
                이전
              </button>
              <button
                v-for="page in dbVisiblePages"
                :key="page"
                :class="[
                  'px-3 py-1.5 rounded-[8px] text-[13px] transition-colors',
                  page === dbStore.currentPage
                    ? 'bg-[#FF6B2D] text-white'
                    : 'text-[#555] hover:bg-[#FFF3ED] hover:text-[#FF6B2D]',
                ]"
                @click="goToDbPage(page)"
              >
                {{ page }}
              </button>
              <button
                :disabled="dbStore.currentPage >= dbStore.lastPage"
                class="px-3 py-1.5 rounded-[8px] text-[13px] text-[#555] hover:bg-[#FFF3ED] hover:text-[#FF6B2D] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                @click="goToDbPage(dbStore.currentPage + 1)"
              >
                다음
              </button>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- 기업배분 탭 -->
    <template v-else-if="activeTab === 'corporate'">
      <div class="bg-white rounded-[16px] shadow-[0_0_10px_rgba(0,0,0,0.06)] overflow-x-auto">
        <table class="min-w-full divide-y divide-[#E8E8E8]">
          <thead class="bg-[#FAFAFA]">
            <tr>
              <th class="px-6 py-3 text-left text-[12px] font-medium text-[#999] uppercase tracking-wider">No.</th>
              <th class="px-6 py-3 text-left text-[12px] font-medium text-[#999] uppercase tracking-wider">기업명</th>
              <th class="px-6 py-3 text-left text-[12px] font-medium text-[#999] uppercase tracking-wider">대표자</th>
              <th class="px-6 py-3 text-left text-[12px] font-medium text-[#999] uppercase tracking-wider">연락처</th>
              <th class="px-6 py-3 text-left text-[12px] font-medium text-[#999] uppercase tracking-wider hidden md:table-cell">업종</th>
              <th class="px-6 py-3 text-left text-[12px] font-medium text-[#999] uppercase tracking-wider hidden lg:table-cell">상담분야</th>
              <th class="px-6 py-3 text-left text-[12px] font-medium text-[#999] uppercase tracking-wider">상태</th>
              <th class="px-6 py-3 text-left text-[12px] font-medium text-[#999] uppercase tracking-wider hidden lg:table-cell">메모</th>
              <th class="px-6 py-3 text-left text-[12px] font-medium text-[#999] uppercase tracking-wider">배분일</th>
              <th class="px-6 py-3 text-right text-[12px] font-medium text-[#999] uppercase tracking-wider">관리</th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-[#F0F0F0]">
            <tr
              v-for="(item, index) in corpStore.inquiries"
              :key="item.id"
              class="hover:bg-[#FAFAFA] transition-colors"
            >
              <td class="px-6 py-4 whitespace-nowrap text-[14px] text-[#999]">{{ corpRowNum(index) }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-[14px] font-medium text-[#333]">{{ item.company_name }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-[14px] text-[#666]">{{ item.ceo_name || '-' }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-[14px] text-[#666]">{{ formatPhone(item.phone) }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-[14px] text-[#666] hidden md:table-cell">{{ item.industry || '-' }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-[14px] text-[#666] hidden lg:table-cell">{{ item.consultation_field || '-' }}</td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span
                  :class="corpStatusClass(item.status)"
                  class="px-2.5 py-1 text-[12px] font-medium rounded-full"
                >
                  {{ corpStatusLabel(item.status) }}
                </span>
              </td>
              <td class="px-6 py-4 text-[14px] text-[#666] max-w-[200px] truncate hidden lg:table-cell">{{ item.notes || '-' }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-[14px] text-[#999]">{{ formatDate(item.assigned_at ?? item.created_at) }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-right">
                <button
                  class="text-[13px] text-[#FF6B2D] font-medium hover:text-[#E56D1E] transition-colors"
                  @click="openCorpEditForm(item.id, item.notes)"
                >
                  메모 수정
                </button>
              </td>
            </tr>
            <tr v-if="corpStore.inquiries.length === 0">
              <td colspan="10" class="px-6 py-16 text-center text-[14px] text-[#999]">
                기업 배분 내역이 없습니다
              </td>
            </tr>
          </tbody>
        </table>

        <!-- 페이지네이션 -->
        <div v-if="corpStore.lastPage > 1" class="px-6 py-4 border-t border-[#F0F0F0]">
          <div class="flex items-center justify-center gap-1">
            <button
              :disabled="corpStore.currentPage <= 1"
              class="px-3 py-1.5 rounded-[8px] text-[13px] text-[#555] hover:bg-[#FFF3ED] hover:text-[#FF6B2D] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              @click="goToCorpPage(corpStore.currentPage - 1)"
            >
              이전
            </button>
            <button
              v-for="page in corpVisiblePages"
              :key="page"
              :class="[
                'px-3 py-1.5 rounded-[8px] text-[13px] transition-colors',
                page === corpStore.currentPage
                  ? 'bg-[#FF6B2D] text-white'
                  : 'text-[#555] hover:bg-[#FFF3ED] hover:text-[#FF6B2D]',
              ]"
              @click="goToCorpPage(page)"
            >
              {{ page }}
            </button>
            <button
              :disabled="corpStore.currentPage >= corpStore.lastPage"
              class="px-3 py-1.5 rounded-[8px] text-[13px] text-[#555] hover:bg-[#FFF3ED] hover:text-[#FF6B2D] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              @click="goToCorpPage(corpStore.currentPage + 1)"
            >
              다음
            </button>
          </div>
        </div>
      </div>
    </template>

    <!-- 청구배정 상세보기 모달 -->
    <Teleport to="body">
      <div
        v-if="claimDetailItem !== null"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
      >
        <div class="absolute inset-0 bg-black/30" @click="claimDetailItem = null" />
        <div class="relative bg-white rounded-[16px] w-full max-w-[560px] z-10 shadow-xl max-h-[80vh] overflow-y-auto">
          <!-- 헤더 -->
          <div class="flex items-center justify-between p-6 pb-4 border-b border-[#F0F0F0]">
            <div>
              <h3 class="text-[18px] font-semibold text-[#333]">{{ claimDetailItem.name }}</h3>
              <p class="text-[14px] text-[#888] mt-0.5">{{ formatPhone(claimDetailItem.phone) }}</p>
            </div>
            <div class="flex items-center gap-2">
              <span
                v-if="claimDetailItem.source_type"
                :class="claimDetailItem.source_type === 'resident' ? 'bg-[#E8F5E9] text-[#2E7D32]' : 'bg-[#E3F2FD] text-[#1565C0]'"
                class="text-[12px] px-2.5 py-0.5 rounded-full font-medium"
              >{{ claimDetailItem.source_type === 'resident' ? '상주' : '배분' }}</span>
              <span
                :class="claimAssignStatusClass(claimDetailItem.status)"
                class="px-2.5 py-0.5 text-[12px] font-medium rounded-full"
              >{{ claimAssignStatusLabel(claimDetailItem.status) }}</span>
              <button class="ml-2 p-1 rounded-full hover:bg-[#F0F0F0] transition-colors" @click="claimDetailItem = null">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#999" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          </div>

          <!-- 정보 -->
          <div class="p-6 space-y-4">
            <div class="grid grid-cols-2 gap-4 text-[14px]">
              <div>
                <span class="text-[#999]">병원</span>
                <p class="text-[#333] font-medium mt-0.5">{{ claimDetailItem.hospital?.hospital_name || '-' }}</p>
              </div>
              <div>
                <span class="text-[#999]">배정일</span>
                <p class="text-[#333] font-medium mt-0.5">{{ formatDate(claimDetailItem.created_at) }}</p>
              </div>
            </div>

            <!-- 메모 -->
            <div v-if="claimDetailItem.memo">
              <span class="text-[14px] text-[#999]">메모</span>
              <p class="text-[14px] text-[#333] mt-1 p-3 bg-[#F9F9F9] rounded-[10px] whitespace-pre-wrap">{{ claimDetailItem.memo }}</p>
            </div>

            <!-- 첨부파일 -->
            <div v-if="claimDetailItem.files && claimDetailItem.files.length > 0">
              <span class="text-[14px] text-[#999] mb-2 block">첨부파일 ({{ claimDetailItem.files.length }}개)</span>
              <!-- 이미지 -->
              <div v-if="detailImageFiles.length > 0" class="grid grid-cols-2 gap-2 mb-3">
                <div
                  v-for="img in detailImageFiles"
                  :key="img.file_id"
                  class="relative rounded-[10px] overflow-hidden bg-[#F5F5F5] aspect-[4/3] group"
                >
                  <img :src="img.file_download_url ?? ''" :alt="img.file_name" class="w-full h-full object-contain" />
                  <button
                    class="absolute bottom-2 right-2 p-1.5 rounded-full bg-[#FF6B2D] opacity-0 group-hover:opacity-100 transition-opacity"
                    @click="downloadSingleFile(img)"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
                    </svg>
                  </button>
                </div>
              </div>
              <!-- 비이미지 파일 -->
              <div v-if="detailNonImageFiles.length > 0" class="flex flex-col gap-2">
                <div
                  v-for="file in detailNonImageFiles"
                  :key="file.file_id"
                  class="flex items-center gap-3 px-3 py-2.5 bg-[#F9F9F9] rounded-[10px]"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#999" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14 2 14 8 20 8" />
                  </svg>
                  <span class="text-[13px] text-[#555] truncate flex-1">{{ file.file_name }}</span>
                  <span class="text-[12px] text-[#BBB] flex-shrink-0">{{ formatFileSize(file.file_size) }}</span>
                  <button class="p-1 rounded-full hover:bg-[#EEE] transition-colors" @click="downloadSingleFile(file)">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#FF6B2D" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
                    </svg>
                  </button>
                </div>
              </div>
              <!-- 전체 다운로드 -->
              <button
                v-if="claimDetailItem.files.length > 1"
                class="w-full mt-3 py-2.5 bg-[#FFF3ED] text-[#FF6B2D] text-[13px] font-medium rounded-[10px] hover:bg-[#FFE8D9] transition-colors"
                @click="downloadClaimFiles(claimDetailItem)"
              >
                전체 다운로드 ({{ claimDetailItem.files.length }}개)
              </button>
            </div>

            <!-- 액션 버튼 -->
            <div class="flex gap-3 pt-2">
              <button
                v-if="!claimDetailItem.is_registered && !claimDetailItem.registered_customer_id"
                class="flex-1 py-2.5 bg-[#4CAF50] text-white text-[14px] font-medium rounded-[12px] hover:bg-[#388E3C] transition-colors disabled:opacity-50"
                :disabled="claimRegistering[claimDetailItem.request_id]"
                @click="registerClaimCustomer(claimDetailItem)"
              >
                {{ claimRegistering[claimDetailItem.request_id] ? '등록 중...' : '고객 등록하기' }}
              </button>
              <button
                v-else
                class="flex-1 py-2.5 bg-[#F0F7F0] text-[#2E7D32] text-[14px] font-medium rounded-[12px] hover:bg-[#E0EFE0] transition-colors"
                @click="router.push({ name: 'customer-detail', params: { id: claimDetailItem.registered_customer_id } })"
              >
                고객 정보 보기
              </button>
              <button
                class="flex-1 py-2.5 border-2 border-[#FF6B2D] text-[#FF6B2D] text-[14px] font-medium rounded-[12px] bg-white hover:bg-[#FFF3ED] transition-colors"
                @click="goToClaimFrom(claimDetailItem)"
              >
                보험 청구하기
              </button>
            </div>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- 메모 수정 모달 (DB배분) -->
    <Teleport to="body">
      <div
        v-if="editingId !== null"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
      >
        <div class="absolute inset-0 bg-black/30" @click="closeEditForm" />
        <div class="relative bg-white rounded-[16px] p-6 w-full max-w-[460px] z-10 shadow-xl">
          <h3 class="text-[16px] font-semibold text-[#333] mb-4">메모 수정</h3>
          <textarea
            v-model="editNotes"
            placeholder="메모를 입력하세요"
            class="w-full p-3 border border-[#E8E8E8] rounded-[12px] text-[14px] text-[#333] placeholder-[#999] outline-none focus:border-[#FF6B2D] resize-none transition-colors"
            rows="3"
          />
          <div class="flex gap-3 mt-4">
            <button
              class="flex-1 py-2.5 border border-[#E8E8E8] text-[#666] rounded-[12px] text-[14px] font-medium hover:bg-[#F8F8F8] transition-colors"
              @click="closeEditForm"
            >
              취소
            </button>
            <button
              class="flex-1 py-2.5 bg-[#FF6B2D] text-white rounded-[12px] text-[14px] font-medium hover:bg-[#E56D1E] transition-colors disabled:opacity-50"
              :disabled="processing"
              @click="confirmEdit"
            >
              {{ processing ? '저장 중...' : '저장' }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- 메모 수정 모달 (기업배분) -->
    <Teleport to="body">
      <div
        v-if="corpEditingId !== null"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
      >
        <div class="absolute inset-0 bg-black/30" @click="closeCorpEditForm" />
        <div class="relative bg-white rounded-[16px] p-6 w-full max-w-[460px] z-10 shadow-xl">
          <h3 class="text-[16px] font-semibold text-[#333] mb-4">메모 수정</h3>
          <textarea
            v-model="corpEditNotes"
            placeholder="메모를 입력하세요"
            class="w-full p-3 border border-[#E8E8E8] rounded-[12px] text-[14px] text-[#333] placeholder-[#999] outline-none focus:border-[#FF6B2D] resize-none transition-colors"
            rows="3"
          />
          <div class="flex gap-3 mt-4">
            <button
              class="flex-1 py-2.5 border border-[#E8E8E8] text-[#666] rounded-[12px] text-[14px] font-medium hover:bg-[#F8F8F8] transition-colors"
              @click="closeCorpEditForm"
            >
              취소
            </button>
            <button
              class="flex-1 py-2.5 bg-[#FF6B2D] text-white rounded-[12px] text-[14px] font-medium hover:bg-[#E56D1E] transition-colors disabled:opacity-50"
              :disabled="corpProcessing"
              @click="confirmCorpEdit"
            >
              {{ corpProcessing ? '저장 중...' : '저장' }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useDbDistributionStore } from '../../stores/dbDistributionStore'
import { useCorporateInquiryStore } from '../../stores/corporateInquiryStore'
import api from '@shared/api'
import type { ClaimAssignment } from '../../types'
import { createCustomer, createMemo } from '../../services/agentApi'

const router = useRouter()
const dbStore = useDbDistributionStore()
const corpStore = useCorporateInquiryStore()

const activeTab = ref<'db' | 'corporate'>('db')

const tabs = [
  { key: 'db' as const, label: 'DB 배분' },
  { key: 'corporate' as const, label: '기업 배분' },
]

const isLoading = computed(() =>
  activeTab.value === 'db' ? dbStore.loading : corpStore.loading
)

function switchTab(tab: 'db' | 'corporate') {
  activeTab.value = tab
  if (tab === 'corporate' && corpStore.inquiries.length === 0 && !corpStore.loading) {
    corpStore.loadInquiries()
  }
}

async function handleConfirm(id: number) {
  try {
    await dbStore.confirm(id)
  } catch {
    // Error handled in store
  }
}

// 청구배정 상세보기
const claimDetailItem = ref<ClaimAssignment | null>(null)

const IMAGE_EXTS = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'svg']
function isImageFile(name: string): boolean {
  const ext = name.split('.').pop()?.toLowerCase() ?? ''
  return IMAGE_EXTS.includes(ext)
}

const detailImageFiles = computed(() =>
  claimDetailItem.value?.files?.filter(f => isImageFile(f.file_name)) ?? []
)
const detailNonImageFiles = computed(() =>
  claimDetailItem.value?.files?.filter(f => !isImageFile(f.file_name)) ?? []
)

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(0) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

function openClaimDetail(item: ClaimAssignment) {
  claimDetailItem.value = item
}

async function downloadSingleFile(file: { file_id: number; file_name: string; file_download_url: string | null }) {
  try {
    const res = await api.get(`/agent/claim-request-files/${file.file_id}/download`, { responseType: 'blob' })
    const blob = new Blob([res.data as BlobPart])
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = file.file_name
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  } catch {
    if (file.file_download_url) window.open(file.file_download_url, '_blank')
  }
}

// DB배분 메모 수정
const editingId = ref<number | null>(null)
const editNotes = ref('')
const processing = ref(false)

function openEditForm(id: number, currentNotes?: string): void {
  editingId.value = id
  editNotes.value = currentNotes ?? ''
}

function closeEditForm(): void {
  editingId.value = null
  editNotes.value = ''
}

async function confirmEdit(): Promise<void> {
  if (editingId.value === null) return
  processing.value = true
  try {
    await dbStore.process(editingId.value, { notes: editNotes.value })
    closeEditForm()
  } catch {
    // Error handled in store
  } finally {
    processing.value = false
  }
}

// 기업배분 메모 수정
const corpEditingId = ref<number | null>(null)
const corpEditNotes = ref('')
const corpProcessing = ref(false)

function openCorpEditForm(id: number, currentNotes?: string | null): void {
  corpEditingId.value = id
  corpEditNotes.value = currentNotes ?? ''
}

function closeCorpEditForm(): void {
  corpEditingId.value = null
  corpEditNotes.value = ''
}

async function confirmCorpEdit(): Promise<void> {
  if (corpEditingId.value === null) return
  corpProcessing.value = true
  try {
    await corpStore.updateNotes(corpEditingId.value, corpEditNotes.value)
    closeCorpEditForm()
  } catch {
    // Error handled in store
  } finally {
    corpProcessing.value = false
  }
}

// DB배분 페이지네이션
function goToDbPage(page: number): void {
  if (page < 1 || page > dbStore.lastPage) return
  dbStore.currentPage = page
  dbStore.loadDistributions()
}

function dbRowNum(index: number): number {
  return (dbStore.currentPage - 1) * 15 + index + 1
}

const dbVisiblePages = computed(() => {
  const pages: number[] = []
  const total = dbStore.lastPage
  const current = dbStore.currentPage
  let start = Math.max(1, current - 2)
  let end = Math.min(total, current + 2)
  if (end - start < 4) {
    if (start === 1) end = Math.min(total, start + 4)
    else start = Math.max(1, end - 4)
  }
  for (let i = start; i <= end; i++) pages.push(i)
  return pages
})

// 기업배분 페이지네이션
function goToCorpPage(page: number): void {
  if (page < 1 || page > corpStore.lastPage) return
  corpStore.currentPage = page
  corpStore.loadInquiries()
}

function corpRowNum(index: number): number {
  return (corpStore.currentPage - 1) * 15 + index + 1
}

const corpVisiblePages = computed(() => {
  const pages: number[] = []
  const total = corpStore.lastPage
  const current = corpStore.currentPage
  let start = Math.max(1, current - 2)
  let end = Math.min(total, current + 2)
  if (end - start < 4) {
    if (start === 1) end = Math.min(total, start + 4)
    else start = Math.max(1, end - 4)
  }
  for (let i = start; i <= end; i++) pages.push(i)
  return pages
})

// 청구배정 첨부파일 다운로드
async function downloadClaimFiles(item: ClaimAssignment) {
  const files = item.files
  if (!files || files.length === 0) return
  for (const file of files) {
    try {
      const res = await api.get(`/agent/claim-request-files/${file.file_id}/download`, { responseType: 'blob' })
      const blob = new Blob([res.data as BlobPart])
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = file.file_name
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch {
      if (file.file_download_url) window.open(file.file_download_url, '_blank')
    }
  }
}

// 청구배정 고객 등록
const claimRegistering = ref<Record<number, boolean>>({})

function buildMemoContent(a: ClaimAssignment): string {
  const date = a.created_at.split('T')[0] ?? a.created_at.slice(0, 10)
  const parts: string[] = [`[청구 배정 DB배분]`, `- 배정일: ${date}`]
  if (a.hospital?.hospital_name) parts.push(`- 병원: ${a.hospital.hospital_name}`)
  if (a.memo) parts.push(`- 고객 메모: ${a.memo}`)
  if (a.files && a.files.length > 0) parts.push(`- 첨부파일: ${a.files.length}장`)
  return parts.join('\n')
}

async function registerClaimCustomer(item: ClaimAssignment) {
  claimRegistering.value[item.request_id] = true
  try {
    const res = await createCustomer({
      name: item.name,
      phone: item.phone,
      acquisition_channel: '청구배정',
    })
    const customerId = res.data.data.customer_id
    const fd = new FormData()
    fd.append('title', '청구 배정 DB배분 내역')
    fd.append('content', buildMemoContent(item))
    fd.append('memo_date', new Date().toISOString().split('T')[0] ?? '')
    await createMemo(customerId, fd)
    item.is_registered = true
    item.registered_customer_id = customerId
  } catch (err: unknown) {
    const axiosErr = err as { response?: { status?: number; data?: { existing_customer_id?: string } } }
    if (axiosErr.response?.status === 422 && axiosErr.response.data?.existing_customer_id) {
      item.is_registered = true
      item.registered_customer_id = axiosErr.response.data.existing_customer_id
    }
  } finally {
    claimRegistering.value[item.request_id] = false
  }
}

// 보험 청구 이동
async function goToClaimFrom(item: ClaimAssignment) {
  let customerId = item.registered_customer_id
  if (!customerId) {
    try {
      const res = await createCustomer({
        name: item.name,
        phone: item.phone,
        acquisition_channel: '청구배정',
      })
      customerId = res.data.data.customer_id
      const fd = new FormData()
      fd.append('title', '청구 배정 DB배분 내역')
      fd.append('content', buildMemoContent(item))
      fd.append('memo_date', new Date().toISOString().split('T')[0] ?? '')
      await createMemo(customerId, fd)
      item.is_registered = true
      item.registered_customer_id = customerId
    } catch (err: unknown) {
      const axiosErr = err as { response?: { status?: number; data?: { existing_customer_id?: string } } }
      if (axiosErr.response?.status === 422 && axiosErr.response.data?.existing_customer_id) {
        customerId = axiosErr.response.data.existing_customer_id
        item.is_registered = true
        item.registered_customer_id = customerId
      } else {
        return
      }
    }
  }
  router.push({ name: 'agent-claim-select', query: { customerId, requestId: String(item.request_id) } })
}

function claimAssignStatusLabel(status?: string): string {
  const map: Record<string, string> = {
    pending: '대기',
    assigned: '배정',
    in_progress: '진행중',
    completed: '완료',
  }
  return status ? (map[status] ?? status) : '-'
}

function claimAssignStatusClass(status?: string): string {
  const map: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-700',
    assigned: 'bg-blue-100 text-blue-700',
    in_progress: 'bg-blue-100 text-blue-700',
    completed: 'bg-green-100 text-green-700',
  }
  return status ? (map[status] ?? 'bg-gray-100 text-gray-600') : 'bg-gray-100 text-gray-600'
}

function corpStatusLabel(status: string): string {
  const map: Record<string, string> = {
    NEW: '신규',
    IN_PROGRESS: '진행중',
    COMPLETED: '완료',
    CANCELLED: '취소',
  }
  return map[status] ?? status
}

function corpStatusClass(status: string): string {
  const map: Record<string, string> = {
    NEW: 'bg-blue-100 text-blue-700',
    IN_PROGRESS: 'bg-[#FFF3ED] text-[#FF6B2D]',
    COMPLETED: 'bg-green-100 text-green-700',
    CANCELLED: 'bg-gray-100 text-gray-600',
  }
  return map[status] ?? 'bg-gray-100 text-gray-600'
}

function formatPhone(phone?: string): string {
  if (!phone) return '-'
  const cleaned = phone.replace(/\D/g, '')
  if (cleaned.length === 11) return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 7)}-${cleaned.slice(7)}`
  if (cleaned.length === 10) return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 6)}-${cleaned.slice(6)}`
  return phone
}

function formatDate(dateStr?: string): string {
  if (!dateStr) return '-'
  const d = new Date(dateStr)
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`
}

onMounted(() => {
  dbStore.loadDistributions()
})
</script>
