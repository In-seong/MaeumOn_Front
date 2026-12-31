import { ref, onMounted, onBeforeUnmount } from 'vue'

const isKeyboardOpen = ref(false)

let listenerCount = 0

function handleViewportResize() {
  const vv = window.visualViewport
  if (!vv) return
  const diff = window.innerHeight - vv.height
  isKeyboardOpen.value = diff > 50
}

export function useKeyboardVisible() {
  onMounted(() => {
    if (listenerCount === 0 && window.visualViewport) {
      window.visualViewport.addEventListener('resize', handleViewportResize)
    }
    listenerCount++
  })

  onBeforeUnmount(() => {
    listenerCount--
    if (listenerCount === 0 && window.visualViewport) {
      window.visualViewport.removeEventListener('resize', handleViewportResize)
    }
  })

  return { isKeyboardOpen }
}
