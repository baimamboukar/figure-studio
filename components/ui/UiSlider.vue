<template>
  <div class="slider-wrap">
    <input
      type="range"
      class="slider"
      :min="min"
      :max="max"
      :step="step"
      :value="modelValue"
      @input="$emit('update:modelValue', +($event.target as HTMLInputElement).value)"
    />
    <div class="slider-val">{{ modelValue }}{{ suffix }}</div>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{ modelValue: number; min: number; max: number; step?: number; suffix?: string }>(),
  { step: 1, suffix: '' }
)
defineEmits<{ 'update:modelValue': [v: number] }>()
</script>

<style scoped>
.slider-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
}

.slider {
  flex: 1;
  accent-color: var(--app-accent);
}

.slider-val {
  min-width: 56px;
  text-align: right;
  font-family: 'Geist Mono', monospace;
  font-size: 12px;
  color: var(--app-text-dim);
}
</style>
