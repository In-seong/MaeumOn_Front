<template>
  <div class="bg-white rounded-[12px] p-4 shadow-[0_1px_4px_rgba(0,0,0,0.04)] flex items-center justify-between">
    <span class="text-[13px] font-medium text-[#555]">{{ label }}</span>
    <div class="flex items-center gap-3">
      <button
        class="px-4 py-1.5 rounded-full text-[13px] font-medium transition-colors"
        :class="modelValue ? 'bg-[#FF6B2D] text-white' : 'bg-[#F0F0F0] text-[#999]'"
        @click="emit('update:modelValue', true)"
      >
        유
      </button>
      <button
        class="px-4 py-1.5 rounded-full text-[13px] font-medium transition-colors"
        :class="!modelValue ? 'bg-[#FF6B2D] text-white' : 'bg-[#F0F0F0] text-[#999]'"
        @click="emit('update:modelValue', false)"
      >
        무
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  modelValue: boolean | unknown
  label: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()
</script>
