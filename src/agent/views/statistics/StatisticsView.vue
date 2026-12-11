<template>
  <div class="min-h-screen bg-[#F4F5F7] flex justify-center">
    <div class="w-full max-w-[402px] h-screen relative bg-[#F4F5F7]">
      <!-- 통계 전용 헤더: 뒤로가기 + 로고 -->
      <header class="flex justify-between items-center h-[56px] px-5 py-2">
        <div class="flex items-center gap-2">
          <button class="p-1" @click="router.back()">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#333" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M15 18l-6-6 6-6"/>
            </svg>
          </button>
          <img :src="`${baseUrl}icons/LogoIcon.svg`" alt="ON:CARE" class="w-6 h-6" />
          <span class="text-[24px] font-bold leading-none translate-y-[0.5px]"><span class="text-[#FF6B2D]">ON:CARE</span></span>
          <span class="text-[11px] text-[#555] bg-white rounded px-2 py-0.5 font-bold ml-0.5">설계사</span>
        </div>
        <div class="flex items-center gap-1.5">
          <button class="p-1.5 relative" @click="router.push('/notifications')">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#555" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
              <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
            </svg>
            <span
              v-if="unreadCount > 0"
              class="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 bg-[#FF3B30] rounded-full text-white text-[9px] font-bold flex items-center justify-center px-1"
            >{{ unreadCount > 9 ? '9+' : unreadCount }}</span>
          </button>
        </div>
      </header>

      <main class="px-4 py-3 pb-24 overflow-y-auto scrollbar-hide" style="height: calc(100dvh - 56px);">

        <!-- 인사 헤더 -->
        <section class="mb-3">
          <h2 class="text-[18px] font-bold text-[#1c1c1c] leading-tight">
            {{ dashboard?.header.agent_name ?? '' }} FC님 오늘도 화이팅!
          </h2>
          <p class="text-[12px] text-[#999] mt-1">
            {{ formattedFullDate }} 기준 · {{ dashboard?.header.branch_name ?? '' }} 지점
          </p>
        </section>

        <!-- 기간 선택 -->
        <section class="mb-4">
          <div class="flex items-center gap-2 bg-white rounded-2xl px-3 py-2.5 shadow-[0_2px_8px_rgba(0,0,0,0.06)]">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#999" stroke-width="1.5" stroke-linecap="round">
              <rect x="3" y="4" width="18" height="18" rx="2"/>
              <path d="M16 2v4M8 2v4M3 10h18"/>
            </svg>
            <span class="text-[13px] text-[#555]">{{ monthRange }}</span>
          </div>
        </section>

        <!-- 실적 카드 -->
        <section class="mb-4">
          <div class="px-1">
            <p class="text-[16px] font-bold text-[#191C24] mb-1">{{ currentMonth }}월의 실적</p>
            <p class="text-[40px] font-bold leading-none tracking-tight text-[#B9531A]">{{ formatWon(perf.contracts_amount) }}</p>
            <div class="flex items-center justify-between mt-3 text-[14px] font-medium text-[#8E3D10]">
              <span>DB {{ perf.db_count }}건 중 계약 {{ perf.contracts_count }}건</span>
              <span>체결률 {{ perf.conversion_rate }}%</span>
            </div>
            <div class="mt-2 h-2 rounded-full bg-[#8E3D10] overflow-hidden">
              <div
                class="h-full rounded-full bg-[#EDB83D] transition-all duration-500"
                :style="{ width: Math.min(perf.conversion_rate, 100) + '%' }"
              />
            </div>
          </div>
        </section>

        <!-- 실적 요약 3열 -->
        <section class="mb-5">
          <div class="flex gap-2">
            <div class="flex-1 bg-white rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.06)] p-3 text-center">
              <p class="text-[14px] text-[#626A79] mb-1">DB</p>
              <p class="text-[24px] font-bold text-[#191C24]">{{ perf.db_count }}<span class="text-[14px] font-bold text-[#626A79]">건</span></p>
            </div>
            <div class="flex-1 bg-white rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.06)] p-3 text-center">
              <p class="text-[14px] text-[#626A79] mb-1">신규 고객</p>
              <p class="text-[24px] font-bold text-[#191C24]">{{ perf.new_customers }}<span class="text-[14px] font-bold text-[#626A79]">명</span></p>
            </div>
            <div class="flex-1 bg-white rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.06)] p-3 text-center">
              <p class="text-[14px] text-[#626A79] mb-1">지점 순위</p>
              <template v-if="perf.branch_rank != null && perf.branch_total != null">
                <p class="text-[11px] text-[#626A79]">{{ perf.branch_total }}명 중</p>
                <p class="text-[24px] font-bold text-[#191C24]">{{ perf.branch_rank }}<span class="text-[14px] font-bold text-[#626A79]">위</span></p>
              </template>
              <p v-else class="text-[16px] font-bold text-[#CCC] mt-1">-</p>
            </div>
          </div>
        </section>

        <!-- 업무 현황 -->
        <section class="mb-5">
          <h3 class="text-[16px] font-bold text-[#191C24] mb-3">업무 현황</h3>

          <!-- 미등록 DB (강조 배너) -->
          <button
            class="w-full flex items-center gap-3 bg-[#C43D2E] rounded-2xl px-4 py-4 mb-3 shadow-[0_2px_8px_rgba(0,0,0,0.06)] active:opacity-90"
            @click="router.push('/db-distribution')"
          >
            <div class="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <ellipse cx="12" cy="6" rx="8" ry="3" fill="#FFD080"/>
                <path d="M4 6v4c0 1.657 3.582 3 8 3s8-1.343 8-3V6" stroke="#FFD080" stroke-width="1.5"/>
                <path d="M4 10v4c0 1.657 3.582 3 8 3s8-1.343 8-3V10" stroke="#FFD080" stroke-width="1.5"/>
                <path d="M4 14v4c0 1.657 3.582 3 8 3s8-1.343 8-3V14" stroke="#FFD080" stroke-width="1.5"/>
              </svg>
            </div>
            <div class="flex-1 text-left">
              <p class="text-[14px] font-bold text-white">미등록 DB</p>
              <p class="text-[11px] text-white/70">24시간 내 등록 필요</p>
            </div>
            <span class="text-[20px] font-extrabold text-white">{{ checklist.unregistered_db }}건</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round"><path d="M9 18l6-6-6-6"/></svg>
          </button>

          <!-- 업무 현황 2x2 그리드 -->
          <div class="grid grid-cols-2 gap-2.5">
            <!-- 미완료 청구 -->
            <button
              class="bg-white rounded-2xl p-4 text-left shadow-[0_2px_8px_rgba(0,0,0,0.06)] active:bg-[#FAFAFA]"
              @click="router.push('/claims')"
            >
              <div class="flex items-center gap-1.5 mb-2">
                <svg width="16" height="16" viewBox="0 0 18 20" fill="none"><path d="M2 20C1.45 20 0.979167 19.8042 0.5875 19.4125C0.195833 19.0208 0 18.55 0 18V4C0 3.45 0.195833 2.97917 0.5875 2.5875C0.979167 2.19583 1.45 2 2 2H6.2C6.41667 1.4 6.77917 0.916667 7.2875 0.55C7.79583 0.183333 8.36667 0 9 0C9.63333 0 10.2042 0.183333 10.7125 0.55C11.2208 0.916667 11.5833 1.4 11.8 2H16C16.55 2 17.0208 2.19583 17.4125 2.5875C17.8042 2.97917 18 3.45 18 4V18C18 18.55 17.8042 19.0208 17.4125 19.4125C17.0208 19.8042 16.55 20 16 20H2ZM4 16H11V14H4V16ZM4 12H14V10H4V12ZM4 8H14V6H4V8ZM9.5375 3.0375C9.67917 2.89583 9.75 2.71667 9.75 2.5C9.75 2.28333 9.67917 2.10417 9.5375 1.9625C9.39583 1.82083 9.21667 1.75 9 1.75C8.78333 1.75 8.60417 1.82083 8.4625 1.9625C8.32083 2.10417 8.25 2.28333 8.25 2.5C8.25 2.71667 8.32083 2.89583 8.4625 3.0375C8.60417 3.17917 8.78333 3.25 9 3.25C9.21667 3.25 9.39583 3.17917 9.5375 3.0375Z" fill="#B9531A"/></svg>
                <span class="text-[13px] font-bold text-[#333]">미완료 청구</span>
              </div>
              <div class="flex items-end justify-between">
                <p class="text-[11px] text-[#999]">청구 서류 확인</p>
                <p class="text-[20px] font-extrabold text-[#222] leading-none">{{ checklist.incomplete_claims }}<span class="text-[13px] font-bold text-[#999]">건</span></p>
              </div>
            </button>

            <!-- 병원 예약 -->
            <button
              class="bg-white rounded-2xl p-4 text-left shadow-[0_2px_8px_rgba(0,0,0,0.06)] active:bg-[#FAFAFA]"
              @click="router.push('/schedule')"
            >
              <div class="flex items-center gap-1.5 mb-2">
                <svg width="16" height="16" viewBox="0 0 18 20" fill="none"><path d="M9 12C8.71667 12 8.47917 11.9042 8.2875 11.7125C8.09583 11.5208 8 11.2833 8 11C8 10.7167 8.09583 10.4792 8.2875 10.2875C8.47917 10.0958 8.71667 10 9 10C9.28333 10 9.52083 10.0958 9.7125 10.2875C9.90417 10.4792 10 10.7167 10 11C10 11.2833 9.90417 11.5208 9.7125 11.7125C9.52083 11.9042 9.28333 12 9 12ZM4.2875 11.7125C4.09583 11.5208 4 11.2833 4 11C4 10.7167 4.09583 10.4792 4.2875 10.2875C4.47917 10.0958 4.71667 10 5 10C5.28333 10 5.52083 10.0958 5.7125 10.2875C5.90417 10.4792 6 10.7167 6 11C6 11.2833 5.90417 11.5208 5.7125 11.7125C5.52083 11.9042 5.28333 12 5 12C4.71667 12 4.47917 11.9042 4.2875 11.7125ZM13 12C12.7167 12 12.4792 11.9042 12.2875 11.7125C12.0958 11.5208 12 11.2833 12 11C12 10.7167 12.0958 10.4792 12.2875 10.2875C12.4792 10.0958 12.7167 10 13 10C13.2833 10 13.5208 10.0958 13.7125 10.2875C13.9042 10.4792 14 10.7167 14 11C14 11.2833 13.9042 11.5208 13.7125 11.7125C13.5208 11.9042 13.2833 12 13 12ZM9 16C8.71667 16 8.47917 15.9042 8.2875 15.7125C8.09583 15.5208 8 15.2833 8 15C8 14.7167 8.09583 14.4792 8.2875 14.2875C8.47917 14.0958 8.71667 14 9 14C9.28333 14 9.52083 14.0958 9.7125 14.2875C9.90417 14.4792 10 14.7167 10 15C10 15.2833 9.90417 15.5208 9.7125 15.7125C9.52083 15.9042 9.28333 16 9 16ZM4.2875 15.7125C4.09583 15.5208 4 15.2833 4 15C4 14.7167 4.09583 14.4792 4.2875 14.2875C4.47917 14.0958 4.71667 14 5 14C5.28333 14 5.52083 14.0958 5.7125 14.2875C5.90417 14.4792 6 14.7167 6 15C6 15.2833 5.90417 15.5208 5.7125 15.7125C5.52083 15.9042 5.28333 16 5 16C4.71667 16 4.47917 15.9042 4.2875 15.7125ZM13 16C12.7167 16 12.4792 15.9042 12.2875 15.7125C12.0958 15.5208 12 15.2833 12 15C12 14.7167 12.0958 14.4792 12.2875 14.2875C12.4792 14.0958 12.7167 14 13 14C13.2833 14 13.5208 14.0958 13.7125 14.2875C13.9042 14.4792 14 14.7167 14 15C14 15.2833 13.9042 15.5208 13.7125 15.7125C13.5208 15.9042 13.2833 16 13 16ZM2 20C1.45 20 0.979167 19.8042 0.5875 19.4125C0.195833 19.0208 0 18.55 0 18V4C0 3.45 0.195833 2.97917 0.5875 2.5875C0.979167 2.19583 1.45 2 2 2H3V0H5V2H13V0H15V2H16C16.55 2 17.0208 2.19583 17.4125 2.5875C17.8042 2.97917 18 3.45 18 4V18C18 18.55 17.8042 19.0208 17.4125 19.4125C17.0208 19.8042 16.55 20 16 20H2ZM2 18H16V8H2V18Z" fill="#B9531A"/></svg>
                <span class="text-[13px] font-bold text-[#333]">병원 예약</span>
              </div>
              <div class="flex items-end justify-between">
                <p class="text-[11px] text-[#999]">신규 예약 고객</p>
                <p class="text-[20px] font-extrabold text-[#222] leading-none">{{ checklist.hospital_reservations }}<span class="text-[13px] font-bold text-[#999]">건</span></p>
              </div>
            </button>

            <!-- 고객 문의 -->
            <button
              class="bg-white rounded-2xl p-4 text-left shadow-[0_2px_8px_rgba(0,0,0,0.06)] active:bg-[#FAFAFA]"
              @click="router.push('/consultations')"
            >
              <div class="flex items-center gap-1.5 mb-2">
                <svg width="16" height="16" viewBox="0 0 20 20" fill="none"><path d="M4 12H12V10H4V12ZM4 9H16V7H4V9ZM4 6H16V4H4V6ZM10 20L7.325 16H2C1.45 16 0.979167 15.8042 0.5875 15.4125C0.195833 15.0208 0 14.55 0 14V2C0 1.45 0.195833 0.979167 0.5875 0.5875C0.979167 0.195833 1.45 0 2 0H18C18.55 0 19.0208 0.195833 19.4125 0.5875C19.8042 0.979167 20 1.45 20 2V14C20 14.55 19.8042 15.0208 19.4125 15.4125C19.0208 15.8042 18.55 16 18 16H12.675L10 20Z" fill="#B9531A"/></svg>
                <span class="text-[13px] font-bold text-[#333]">고객 문의</span>
              </div>
              <div class="flex items-end justify-between">
                <p class="text-[11px] text-[#999]">미답변 Q&A</p>
                <p class="text-[20px] font-extrabold text-[#222] leading-none">{{ checklist.pending_consultations }}<span class="text-[13px] font-bold text-[#999]">건</span></p>
              </div>
            </button>

            <!-- 내 문의 -->
            <button
              class="bg-white rounded-2xl p-4 text-left shadow-[0_2px_8px_rgba(0,0,0,0.06)] active:bg-[#FAFAFA]"
              @click="router.push('/consultations')"
            >
              <div class="flex items-center gap-1.5 mb-2">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M12 23L9 20H5C4.45 20 3.97917 19.8042 3.5875 19.4125C3.19583 19.0208 3 18.55 3 18V4C3 3.45 3.19583 2.97917 3.5875 2.5875C3.97917 2.19583 4.45 2 5 2H19C19.55 2 20.0208 2.19583 20.4125 2.5875C20.8042 2.97917 21 3.45 21 4V18C21 18.55 20.8042 19.0208 20.4125 19.4125C20.0208 19.8042 19.55 20 19 20H15L12 23ZM14.475 10.975C15.1583 10.2917 15.5 9.46667 15.5 8.5C15.5 7.53333 15.1583 6.70833 14.475 6.025C13.7917 5.34167 12.9667 5 12 5C11.0333 5 10.2083 5.34167 9.525 6.025C8.84167 6.70833 8.5 7.53333 8.5 8.5C8.5 9.46667 8.84167 10.2917 9.525 10.975C10.2083 11.6583 11.0333 12 12 12C12.9667 12 13.7917 11.6583 14.475 10.975ZM5 18H19V16.85C18.1 15.9667 17.0542 15.2708 15.8625 14.7625C14.6708 14.2542 13.3833 14 12 14C10.6167 14 9.32917 14.2542 8.1375 14.7625C6.94583 15.2708 5.9 15.9667 5 16.85V18Z" fill="#B9531A"/></svg>
                <span class="text-[13px] font-bold text-[#333]">내 문의</span>
              </div>
              <div class="flex items-end justify-between">
                <p class="text-[11px] text-[#999]">문의 및 건의사항</p>
                <p class="text-[20px] font-extrabold text-[#222] leading-none">{{ checklist.my_inquiries }}<span class="text-[13px] font-bold text-[#999]">건</span></p>
              </div>
            </button>
          </div>
        </section>

        <!-- 오늘의 일정 -->
        <section class="mb-5">
          <div class="flex items-center justify-between mb-3">
            <div class="flex items-center gap-2">
              <h3 class="text-[16px] font-bold text-[#191C24]">오늘의 일정</h3>
              <span v-if="scheduleCount > 0" class="min-w-[20px] h-[20px] flex items-center justify-center rounded-full bg-[#FF6B2D] text-white text-[11px] font-bold px-1.5">{{ scheduleCount }}</span>
            </div>
            <span class="text-[12px] text-[#999]">{{ formattedShortDate }}</span>
          </div>

          <div v-if="!dashboard || dashboard.today_schedules.length === 0" class="bg-white rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.06)] p-6 text-center">
            <svg class="mx-auto mb-2 text-[#DDD]" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
              <rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>
            </svg>
            <p class="text-[13px] text-[#BBB]">오늘 예정된 일정이 없습니다</p>
          </div>

          <div v-else class="bg-white rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.06)] overflow-hidden">
            <button
              v-for="(sch, idx) in dashboard.today_schedules"
              :key="sch.event_id"
              class="w-full flex items-center gap-3 px-4 py-3.5 text-left active:bg-[#FAFAFA]"
              :class="idx > 0 ? 'border-t border-[#F5F5F5]' : ''"
              @click="router.push('/schedule')"
            >
              <div
                class="w-11 h-11 rounded-full overflow-hidden shrink-0 flex items-center justify-center"
                :class="isResidentType(sch.event_type) ? 'bg-[#FFF0E6]' : 'bg-[#FFECD9]'"
              >
                <img v-if="isResidentType(sch.event_type)" src="/icons/3d/schedule_hospital.png" width="28" height="28" alt="상주" />
                <img v-else src="/icons/3d/schedule_person.png" width="28" height="28" alt="동반" />
              </div>
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-1.5 mb-0.5">
                  <span class="text-[11px] font-bold text-[#FF6B2D]">
                    {{ scheduleTypeLabel(sch.event_type) }}
                  </span>
                </div>
                <p class="text-[14px] font-bold text-[#222] truncate">{{ sch.title }}</p>
                <p class="text-[12px] text-[#999] mt-0.5">
                  <template v-if="sch.start_time">{{ formatScheduleTime(sch.start_time) }}<template v-if="sch.end_time">-{{ formatScheduleTime(sch.end_time) }}</template></template>
                  <template v-if="sch.customer">
                    <template v-if="sch.start_time"> · </template>{{ sch.customer.name }}
                  </template>
                </p>
              </div>
            </button>
          </div>
        </section>

        <!-- 공지 · 교육 -->
        <section v-if="dashboard" class="mb-5">
          <div class="flex items-center gap-2 mb-3">
            <h3 class="text-[16px] font-bold text-[#191C24]">공지 · 교육</h3>
            <span v-if="dashboard.notices.length > 0" class="min-w-[20px] h-[20px] flex items-center justify-center rounded-full bg-[#FF6B2D] text-white text-[11px] font-bold px-1.5">{{ dashboard.notices.length }}</span>
          </div>
          <div class="bg-white rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.06)] overflow-hidden">
            <template v-if="dashboard.notices.length > 0">
              <div
                v-for="(notice, idx) in dashboard.notices"
                :key="notice.notice_id"
                class="px-4 py-3"
                :class="idx > 0 ? 'border-t border-[#F5F5F5]' : ''"
              >
                <div class="flex items-center gap-1.5">
                  <span v-if="notice.is_pinned" class="text-[10px] px-1.5 py-px bg-[#FF6B2D] text-white rounded font-medium">고정</span>
                  <span v-if="notice.notice_type" class="text-[10px] px-1.5 py-px bg-[#F0F0F0] text-[#888] rounded">{{ notice.notice_type }}</span>
                  <span class="text-[10px] text-[#CCC] ml-auto">{{ formatDate(notice.created_at) }}</span>
                </div>
                <p class="text-[13px] font-medium text-[#333] truncate mt-1">{{ notice.title }}</p>
              </div>
            </template>
            <div v-else class="px-4 py-6 text-center">
              <p class="text-[13px] text-[#AAAAAA]">등록된 공지가 없습니다</p>
            </div>
          </div>
        </section>

      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useNotificationStore } from '../../stores/notificationStore'
import { fetchDashboardFull } from '../../services/agentApi'
import type { DashboardFullData } from '../../services/agentApi'

const router = useRouter()
const baseUrl = import.meta.env.BASE_URL
const notificationStore = useNotificationStore()
const unreadCount = computed(() => notificationStore.unreadCount)

const dashboard = ref<DashboardFullData | null>(null)

const perf = computed(() => dashboard.value?.performance ?? {
  contracts_count: 0,
  contracts_amount: 0,
  db_count: 0,
  conversion_rate: 0,
  new_customers: 0,
  branch_rank: null,
  branch_total: null,
})

const checklist = computed(() => dashboard.value?.checklist ?? {
  unregistered_db: 0,
  incomplete_claims: 0,
  pending_consultations: 0,
  unconfirmed_assignments: 0,
  hospital_reservations: 0,
  my_inquiries: 0,
})

const scheduleCount = computed(() => dashboard.value?.today_schedules.length ?? 0)

const now = new Date()
const currentMonth = now.getMonth() + 1

const formattedFullDate = computed(() => {
  const d = new Date()
  const days = ['일', '월', '화', '수', '목', '금', '토']
  const day = days[d.getDay()]
  return `${d.getFullYear()}. ${String(d.getMonth() + 1).padStart(2, '0')}. ${String(d.getDate()).padStart(2, '0')} (${day}) ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
})

const formattedShortDate = computed(() => {
  const d = new Date()
  const days = ['일', '월', '화', '수', '목', '금', '토']
  const day = days[d.getDay()]
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')} (${day})`
})

const monthRange = computed(() => {
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const lastDay = new Date(y, now.getMonth() + 1, 0).getDate()
  return `${y}.${m}.01 ~ ${y}.${m}.${lastDay}`
})

function formatWon(amount: number): string {
  return amount.toLocaleString('ko-KR') + '원'
}

function isResidentType(type: string): boolean {
  return type === 'manual' || type === 'contract_expiry' || type === 'insurance_expiry'
}

function scheduleTypeLabel(type: string): string {
  const map: Record<string, string> = {
    manual: '오늘 상주',
    birthday: '오늘 생일',
    contract_expiry: '만기 예정',
    insurance_expiry: '자동차만기',
  }
  return map[type] ?? '오늘 일정'
}

function formatScheduleTime(time: string): string {
  if (!time) return ''
  const h = parseInt(time.slice(0, 2))
  const m = time.slice(3, 5)
  if (h < 12) return `오전 ${h}:${m}`
  if (h === 12) return `오후 12:${m}`
  return `오후 ${h - 12}:${m}`
}

function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return '-'
  const d = new Date(dateStr.slice(0, 10) + 'T00:00:00')
  if (isNaN(d.getTime())) return '-'
  return `${d.getMonth() + 1}/${d.getDate()}`
}

onMounted(async () => {
  try {
    const res = await fetchDashboardFull()
    dashboard.value = res.data?.data ?? null
  } catch { /* silent */ }
})
</script>

<style scoped>
.scrollbar-hide::-webkit-scrollbar { display: none; }
.scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
</style>
