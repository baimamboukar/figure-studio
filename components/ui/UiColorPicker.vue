<template>
  <div ref="rootRef" class="color-picker">
    <button
      class="color-swatch-btn"
      :style="{ background: modelValue }"
      @click="open = !open"
    />
    <input
      type="text"
      class="color-text"
      :value="modelValue"
      @change="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
    />
    <div v-if="open" class="color-dropdown">
      <input
        type="color"
        :value="modelValue"
        class="color-native"
        @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ modelValue: string }>()
defineEmits<{ 'update:modelValue': [v: string] }>()

const open = ref(false)
const rootRef = ref<HTMLElement | null>(null)

function onDocMousedown(e: MouseEvent) {
  if (!rootRef.value?.contains(e.target as Node)) {
    open.value = false
  }
}

watch(open, (v) => {
  if (v) document.addEventListener('mousedown', onDocMousedown)
  else document.removeEventListener('mousedown', onDocMousedown)
})

onUnmounted(() => document.removeEventListener('mousedown', onDocMousedown))
</script>

<style scoped>
.color-picker {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
}

.color-swatch-btn {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  border: 1px solid var(--app-border-2);
  padding: 0;
  cursor: pointer;
  flex-shrink: 0;
}

.color-text {
  flex: 1;
  padding: 6px 10px;
  background: var(--app-panel-2);
  border: 1px solid var(--app-border);
  border-radius: 6px;
  color: var(--app-text);
  font-size: 12px;
  font-family: 'Geist Mono', monospace;
  outline: none;
}

.color-dropdown {
  position: absolute;
  top: 36px;
  left: 0;
  z-index: 50;
  background: var(--app-panel);
  border: 1px solid var(--app-border-2);
  border-radius: 10px;
  padding: 8px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.18);
}

.color-native {
  width: 180px;
  height: 120px;
  border: none;
  background: transparent;
  cursor: pointer;
  display: block;
}
</style>
