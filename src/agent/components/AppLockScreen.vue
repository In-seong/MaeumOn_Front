<template>
  <div class="app-lock-overlay">
    <div class="lock-container">
      <div class="lock-icon">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
          <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
        </svg>
      </div>

      <template v-if="mode === 'setup'">
        <h2 class="lock-title">PIN 설정</h2>
        <p class="lock-desc">{{ setupStep === 'confirm' ? '한번 더 입력해주세요' : '새 PIN 4자리를 입력해주세요' }}</p>
      </template>
      <template v-else>
        <h2 class="lock-title">앱 잠금</h2>
        <p class="lock-desc">PIN 4자리를 입력해주세요</p>
      </template>

      <div class="pin-dots">
        <span v-for="i in 4" :key="i" :class="['dot', { filled: pin.length >= i, error: showError }]" />
      </div>

      <p v-if="showError" class="error-msg">{{ errorMessage }}</p>

      <div class="numpad">
        <button v-for="n in [1,2,3,4,5,6,7,8,9]" :key="n" class="num-btn" @click="pressKey(n)">
          {{ n }}
        </button>
        <div class="num-btn empty" />
        <button class="num-btn" @click="pressKey(0)">0</button>
        <button class="num-btn delete-btn" @click="deleteKey">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 4H8l-7 8 7 8h13a2 2 0 002-2V6a2 2 0 00-2-2z"/>
            <line x1="18" y1="9" x2="12" y2="15"/>
            <line x1="12" y1="9" x2="18" y2="15"/>
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useAgentAuthStore } from '../stores/agentAuthStore'
import { setupAppLock } from '../services/agentApi'

const authStore = useAgentAuthStore()

const mode = computed(() => authStore.hasAppLock ? 'verify' : 'setup')

const pin = ref('')
const setupFirstPin = ref('')
const setupStep = ref<'enter' | 'confirm'>('enter')
const showError = ref(false)
const errorMessage = ref('')
const processing = ref(false)

function pressKey(n: number) {
  if (pin.value.length >= 4 || processing.value) return
  showError.value = false
  pin.value += String(n)
}

function deleteKey() {
  if (processing.value) return
  pin.value = pin.value.slice(0, -1)
  showError.value = false
}

watch(pin, async (val) => {
  if (val.length !== 4) return

  if (mode.value === 'verify') {
    processing.value = true
    try {
      await authStore.unlockApp(val)
    } catch {
      showError.value = true
      errorMessage.value = 'PIN이 일치하지 않습니다'
      pin.value = ''
    } finally {
      processing.value = false
    }
    return
  }

  if (setupStep.value === 'enter') {
    setupFirstPin.value = val
    setupStep.value = 'confirm'
    pin.value = ''
    return
  }

  if (setupStep.value === 'confirm') {
    if (val !== setupFirstPin.value) {
      showError.value = true
      errorMessage.value = 'PIN이 일치하지 않습니다'
      pin.value = ''
      setupStep.value = 'enter'
      setupFirstPin.value = ''
      return
    }

    processing.value = true
    try {
      await setupAppLock(val)
      await authStore.fetchProfile()
      await authStore.unlockApp(val)
    } catch {
      showError.value = true
      errorMessage.value = 'PIN 설정에 실패했습니다'
      pin.value = ''
      setupStep.value = 'enter'
      setupFirstPin.value = ''
    } finally {
      processing.value = false
    }
  }
})
</script>

<style scoped>
.app-lock-overlay {
  position: fixed;
  inset: 0;
  z-index: 99999;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.lock-container {
  text-align: center;
  width: 100%;
  max-width: 320px;
  padding: 0 20px;
}

.lock-icon {
  color: #FF6B2D;
  margin-bottom: 16px;
}

.lock-title {
  font-size: 22px;
  font-weight: 700;
  color: #222;
  margin: 0 0 6px;
}

.lock-desc {
  font-size: 14px;
  color: #888;
  margin: 0 0 28px;
}

.pin-dots {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-bottom: 12px;
}

.dot {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 2px solid #DDD;
  transition: all 0.15s;
}

.dot.filled {
  background: #FF6B2D;
  border-color: #FF6B2D;
}

.dot.error {
  border-color: #F44336;
  background: #F44336;
  animation: shake 0.3s ease;
}

.error-msg {
  color: #F44336;
  font-size: 13px;
  margin: 0 0 8px;
  min-height: 20px;
}

.numpad {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  margin-top: 20px;
}

.num-btn {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  border: none;
  background: #F5F5F5;
  font-size: 24px;
  font-weight: 600;
  color: #333;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
  transition: background 0.15s;
  -webkit-tap-highlight-color: transparent;
}

.num-btn:active {
  background: #E0E0E0;
}

.num-btn.empty {
  background: transparent;
  cursor: default;
}

.delete-btn {
  color: #888;
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-6px); }
  75% { transform: translateX(6px); }
}
</style>
