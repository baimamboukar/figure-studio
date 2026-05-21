<template>
  <select
    class="font-select"
    :style="{ fontFamily: modelValue + ', sans-serif' }"
    :value="modelValue"
    @change="$emit('update:modelValue', ($event.target as HTMLSelectElement).value)"
  >
    <option
      v-for="f in fonts"
      :key="f"
      :value="f"
      :style="{ fontFamily: f + ', sans-serif' }"
    >{{ f }}</option>
  </select>
</template>

<script setup lang="ts">
defineProps<{ fonts: string[]; modelValue: string }>()
defineEmits<{ 'update:modelValue': [v: string] }>()
</script>

<style scoped>
.font-select {
  width: 100%;
  padding: 8px 28px 8px 10px;
  background: var(--app-panel-2);
  border: 1px solid var(--app-border);
  border-radius: 6px;
  color: var(--app-text);
  font-size: 12px;
  outline: none;
  appearance: none;
  background-image: linear-gradient(45deg, transparent 50%, var(--app-text-dim) 50%),
    linear-gradient(135deg, var(--app-text-dim) 50%, transparent 50%);
  background-position:
    calc(100% - 14px) 50%,
    calc(100% - 9px) 50%;
  background-size: 5px 5px, 5px 5px;
  background-repeat: no-repeat;
}
</style>
