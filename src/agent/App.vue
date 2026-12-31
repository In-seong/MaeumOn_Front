<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, RouterView } from 'vue-router'
import { useDeviceMode } from './composables/useDeviceMode'
import { useKeyboardVisible } from './composables/useKeyboardVisible'
import { useAgentAuthStore } from './stores/agentAuthStore'
import AgentPcLayout from './components/layout/AgentPcLayout.vue'
import AgentBottomNav from './components/layout/AgentBottomNav.vue'
import AppLockScreen from './components/AppLockScreen.vue'

const route = useRoute()
const { isPC } = useDeviceMode()
const { isKeyboardOpen } = useKeyboardVisible()
const authStore = useAgentAuthStore()

const showPcLayout = computed(() => isPC.value && route.meta.requiresAuth === true)
const showBottomNav = computed(() => !isPC.value && route.meta.requiresAuth === true && !isKeyboardOpen.value)
</script>

<template>
  <AppLockScreen v-if="authStore.needsAppUnlock" />
  <template v-else>
    <AgentPcLayout v-if="showPcLayout">
      <RouterView />
    </AgentPcLayout>
    <template v-else>
      <RouterView />
      <AgentBottomNav v-if="showBottomNav" />
    </template>
  </template>
</template>

<style scoped>
</style>
