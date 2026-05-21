<template>
  <div class="examples-list">
    <button
      v-for="ex in EXAMPLES"
      :key="ex.id"
      class="example-item"
      @click="$emit('load', ex)"
    >
      <ChartMiniIcon :kind="ex.icon" />
      <div class="example-text">
        <div class="example-name">{{ ex.name }}</div>
        <div class="example-desc">{{ ex.desc }}</div>
      </div>
    </button>
  </div>
</template>

<script setup lang="ts">
import { EXAMPLES } from '~/composables/useFigureState'

defineEmits<{ load: [example: (typeof EXAMPLES)[number]] }>()
</script>

<style scoped>
.examples-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.example-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 10px;
  border-radius: 8px;
  background: transparent;
  border: 1px solid transparent;
  color: var(--app-text);
  cursor: pointer;
  text-align: left;
  transition:
    background 0.12s,
    border-color 0.12s;
}

.example-item:hover {
  background: var(--app-panel-2);
  border-color: var(--app-border);
}

.example-text {
  overflow: hidden;
  flex: 1;
}

.example-name {
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
}

.example-desc {
  font-size: 10px;
  color: var(--app-text-dim);
  font-family: 'Geist Mono', monospace;
  margin-top: 1px;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
}
</style>
