<template>
  <div class="segmented">
    <button
      v-for="opt in options"
      :key="String(opt.value)"
      class="seg-btn"
      :class="{ active: opt.value === modelValue }"
      :title="opt.label"
      @click="$emit('update:modelValue', opt.value)"
    >
      {{ opt.label }}
    </button>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  options: Array<{ value: string | number | boolean; label: string }>
  modelValue: string | number | boolean
}>()
defineEmits<{ 'update:modelValue': [value: string | number | boolean] }>()
</script>

<style scoped>
.segmented {
  display: grid;
  grid-template-columns: repeat(var(--cols, auto-fit), 1fr);
  background: var(--app-panel-2);
  border: 1px solid var(--app-border);
  border-radius: 8px;
  padding: 3px;
  gap: 2px;
}

.seg-btn {
  padding: 6px 4px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--app-text-dim);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.02em;
  transition: all 0.12s;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.seg-btn.active {
  background: var(--app-accent);
  color: var(--app-accent-text);
}
</style>
