import { ref, onMounted, onBeforeUnmount } from 'vue'

const isKeyboardOpen = ref(false)

let listenerCount = 0
let initialHeight = 0
let focusedInput = false

function checkViewport() {
  const vv = window.visualViewport
  if (vv) {
    const diff = window.innerHeight - vv.height
    if (diff > 50) {
      isKeyboardOpen.value = true
      return
    }
  }
  if (initialHeight > 0) {
    const diff = initialHeight - window.innerHeight
    if (diff > 100) {
      isKeyboardOpen.value = true
      return
    }
  }
  if (!focusedInput) {
    isKeyboardOpen.value = false
  }
}

function handleFocusIn(e: Event) {
  const el = e.target as HTMLElement
  if (!el) return
  const tag = el.tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
    const inputType = (el as HTMLInputElement).type
    if (inputType === 'checkbox' || inputType === 'radio' || inputType === 'file' || inputType === 'button' || inputType === 'submit') return
    focusedInput = true
    isKeyboardOpen.value = true
  }
}

function handleFocusOut() {
  focusedInput = false
  setTimeout(() => {
    if (focusedInput) return
    const active = document.activeElement
    if (!active || active === document.body) {
      isKeyboardOpen.value = false
    } else {
      const tag = active.tagName
      if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
        isKeyboardOpen.value = false
      }
    }
  }, 300)
}

export function useKeyboardVisible() {
  onMounted(() => {
    if (listenerCount === 0) {
      initialHeight = window.innerHeight
      if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', checkViewport)
      }
      window.addEventListener('resize', checkViewport)
      document.addEventListener('focusin', handleFocusIn, true)
      document.addEventListener('focusout', handleFocusOut, true)
    }
    listenerCount++
  })

  onBeforeUnmount(() => {
    listenerCount--
    if (listenerCount === 0) {
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', checkViewport)
      }
      window.removeEventListener('resize', checkViewport)
      document.removeEventListener('focusin', handleFocusIn, true)
      document.removeEventListener('focusout', handleFocusOut, true)
    }
  })

  return { isKeyboardOpen }
}
