<template>
  <input
    type="text"
    class="text-input"
    :class="{ mono }"
    :value="modelValue"
    :placeholder="placeholder"
    @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
    @focus="($event.target as HTMLInputElement).style.borderColor = 'var(--app-border-2)'"
    @blur="($event.target as HTMLInputElement).style.borderColor = 'var(--app-border)'"
  />
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{ modelValue: string; placeholder?: string; mono?: boolean }>(),
  { placeholder: '', mono: false }
)
defineEmits<{ 'update:modelValue': [v: string] }>()
</script>

<style scoped>
.text-input {
  width: 100%;
  padding: 8px 10px;
  background: var(--app-panel-2);
  border: 1px solid var(--app-border);
  border-radius: 6px;
  color: var(--app-text);
  font-size: 12px;
  outline: none;
}

.text-input.mono {
  font-family: 'Geist Mono', monospace;
}
</style>
