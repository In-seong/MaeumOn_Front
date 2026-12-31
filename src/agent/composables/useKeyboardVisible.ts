import { ref, onMounted, onBeforeUnmount } from 'vue'

const isKeyboardOpen = ref(false)

let listenerCount = 0
let initialHeight = 0

function handleViewportResize() {
  const vv = window.visualViewport
  if (!vv) return
  const diff = window.innerHeight - vv.height
  isKeyboardOpen.value = diff > 50
}

function handleWindowResize() {
  if (initialHeight === 0) return
  const diff = initialHeight - window.innerHeight
  isKeyboardOpen.value = diff > 100
}

function handleFocusIn(e: FocusEvent) {
  const el = e.target as HTMLElement
  if (el?.tagName === 'INPUT' || el?.tagName === 'TEXTAREA' || el?.tagName === 'SELECT') {
    const inputType = (el as HTMLInputElement).type
    if (inputType === 'checkbox' || inputType === 'radio' || inputType === 'file') return
    setTimeout(() => { isKeyboardOpen.value = true }, 300)
  }
}

function handleFocusOut() {
  setTimeout(() => {
    const active = document.activeElement
    if (!active || active === document.body || active.tagName === 'BUTTON' || active.tagName === 'A') {
      isKeyboardOpen.value = false
    }
  }, 200)
}

export function useKeyboardVisible() {
  onMounted(() => {
    if (listenerCount === 0) {
      initialHeight = window.innerHeight
      if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', handleViewportResize)
      } else {
        window.addEventListener('resize', handleWindowResize)
      }
      document.addEventListener('focusin', handleFocusIn)
      document.addEventListener('focusout', handleFocusOut)
    }
    listenerCount++
  })

  onBeforeUnmount(() => {
    listenerCount--
    if (listenerCount === 0) {
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', handleViewportResize)
      } else {
        window.removeEventListener('resize', handleWindowResize)
      }
      document.removeEventListener('focusin', handleFocusIn)
      document.removeEventListener('focusout', handleFocusOut)
    }
  })

  return { isKeyboardOpen }
}
