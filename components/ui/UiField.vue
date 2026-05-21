<template>
  <div class="field">
    <div class="field-label">
      <span>{{ label }}</span>
      <span v-if="hint" class="field-hint">{{ hint }}</span>
    </div>
    <div :style="{ display: row ? 'flex' : 'block', gap: '8px' }">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ label: string; hint?: string; row?: boolean }>()
</script>

<style scoped>
.field {
  margin-bottom: 14px;
}

.field-label {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
  font-size: 11px;
  color: var(--app-text-dim);
  font-family: 'Geist Mono', monospace;
  letter-spacing: 0.02em;
  text-transform: uppercase;
  font-weight: 500;
}

.field-hint {
  color: var(--app-text-faint);
  text-transform: none;
  letter-spacing: 0;
}
</style>
