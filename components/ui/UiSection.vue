<template>
  <div class="section">
    <button class="section-header" @click="open = !open">
      <span class="section-title">
        <span v-if="accent" class="section-accent" :style="{ background: accent }" />
        {{ title }}
      </span>
      <span class="section-chevron" :class="{ open }">›</span>
    </button>
    <div v-if="open" class="section-body">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{ title: string; defaultOpen?: boolean; accent?: string }>(),
  { defaultOpen: true }
)

const open = ref(props.defaultOpen)
</script>

<style scoped>
.section {
  border-bottom: 1px solid var(--app-border);
}

.section-header {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 18px;
  background: transparent;
  border: none;
  color: var(--app-text);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  font-family: 'Geist Mono', monospace;
  cursor: pointer;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 10px;
}

.section-accent {
  width: 6px;
  height: 6px;
  border-radius: 1px;
}

.section-chevron {
  color: var(--app-text-faint);
  font-size: 14px;
  transition: transform 0.15s;
  transform: rotate(0deg);
}

.section-chevron.open {
  transform: rotate(90deg);
}

.section-body {
  padding: 4px 18px 18px;
}
</style>
