<template>
  <div class="bg-white rounded-[12px] p-4 shadow-[0_1px_4px_rgba(0,0,0,0.04)]">
    <label class="text-[13px] font-medium text-[#555] mb-1.5 block">{{ label }}</label>
    <div class="relative">
      <textarea
        v-if="type === 'textarea'"
        :value="modelValue as string"
        class="form-input resize-none"
        rows="3"
        :placeholder="placeholder || label"
        @input="emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)"
      />
      <input
        v-else
        :value="modelValue"
        :type="type"
        class="form-input"
        :placeholder="placeholder || label"
        @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
      />
      <span v-if="suffix" class="absolute right-3 top-1/2 -translate-y-1/2 text-[13px] text-[#999]">{{ suffix }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  modelValue: string | number | unknown
  label: string
  type?: string
  placeholder?: string
  suffix?: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()
</script>

<style scoped>
.form-input {
  width: 100%;
  border: 1px solid #E8E8E8;
  border-radius: 8px;
  padding: 10px 12px;
  font-size: 14px;
  color: #333;
  outline: none;
  transition: border-color 0.2s;
}
.form-input:focus {
  border-color: #FF6B2D;
}
</style>
