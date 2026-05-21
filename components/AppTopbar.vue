<template>
  <div class="topbar">
    <div class="topbar-breadcrumb">
      <input
        ref="projectInputRef"
        :value="projectName"
        placeholder="Project"
        class="topbar-project-input"
        @input="onProjectInput"
      />
      <span class="topbar-sep">›</span>
      <input
        :value="title"
        placeholder="Figure title"
        class="topbar-title-input"
        @input="$emit('update:title', ($event.target as HTMLInputElement).value)"
      />
    </div>

    <!-- Undo / Redo -->
    <div class="history-btns">
      <button
        class="history-btn"
        :disabled="!canUndo"
        title="Undo (⌘Z)"
        @click="$emit('undo')"
      >
        <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
          <path d="M3.5 6.5H9a3.5 3.5 0 010 7H6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M3.5 3.5L1 6l2.5 2.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>
      <button
        class="history-btn"
        :disabled="!canRedo"
        title="Redo (⌘⇧Z)"
        @click="$emit('redo')"
      >
        <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
          <path d="M12.5 6.5H7a3.5 3.5 0 000 7h3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M12.5 3.5L15 6l-2.5 2.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>
    </div>

    <button
      class="theme-toggle"
      :title="`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`"
      @click="$emit('toggleTheme')"
    >
      <svg v-if="theme === 'light'" width="14" height="14" viewBox="0 0 16 16" fill="none">
        <path d="M11.5 9.5A4.5 4.5 0 016.5 4 4.5 4.5 0 1011.5 9.5z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" />
      </svg>
      <svg v-else width="14" height="14" viewBox="0 0 16 16" fill="none">
        <circle cx="8" cy="8" r="3" stroke="currentColor" stroke-width="1.5" />
        <path d="M8 1.5v1.6M8 12.9v1.6M1.5 8h1.6M12.9 8h1.6M3.4 3.4l1.2 1.2M11.4 11.4l1.2 1.2M3.4 12.6l1.2-1.2M11.4 4.6l1.2-1.2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
      </svg>
    </button>
    <button class="preview-btn" @click="$emit('openPreview')">
      <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
        <path d="M2 5V2h3M14 5V2h-3M2 11v3h3M14 11v3h-3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
      </svg>
      Preview
    </button>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  title: string
  projectName: string
  theme: string
  canUndo: boolean
  canRedo: boolean
}>()

const emit = defineEmits<{
  'update:title': [value: string]
  'update:projectName': [value: string]
  toggleTheme: []
  openPreview: []
  undo: []
  redo: []
}>()

const projectInputRef = ref<HTMLInputElement | null>(null)

function onProjectInput(e: Event) {
  const el = e.target as HTMLInputElement
  emit('update:projectName', el.value)
  sizeProjectInput(el)
}

function sizeProjectInput(el: HTMLInputElement) {
  el.style.width = '0px'
  el.style.width = Math.max(el.scrollWidth, 36) + 'px'
}

onMounted(() => {
  nextTick(() => {
    if (projectInputRef.value) sizeProjectInput(projectInputRef.value as HTMLInputElement)
  })
})

watch(() => props.projectName, () => {
  nextTick(() => {
    if (projectInputRef.value) sizeProjectInput(projectInputRef.value as HTMLInputElement)
  })
})
</script>

<style scoped>
.topbar {
  height: 48px;
  border-bottom: 1px solid var(--app-border);
  display: flex;
  align-items: center;
  padding: 0 16px;
  gap: 8px;
  background: var(--topbar-bg);
  backdrop-filter: blur(8px);
  flex-shrink: 0;
}

.topbar-breadcrumb {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
}

.topbar-project-input {
  padding: 4px 4px;
  background: transparent;
  border: none;
  outline: none;
  color: var(--app-text-dim);
  font-size: 11px;
  font-family: 'Geist Mono', monospace;
  letter-spacing: 0.02em;
  min-width: 36px;
  max-width: 160px;
  width: 36px;
}

.topbar-project-input:focus {
  color: var(--app-text);
}

.topbar-sep {
  color: var(--app-text-faint);
  font-size: 13px;
  font-family: 'Geist Mono', monospace;
  flex-shrink: 0;
  line-height: 1;
  opacity: 0.6;
}

.topbar-title-input {
  flex: 1;
  min-width: 0;
  padding: 6px 4px;
  background: transparent;
  border: none;
  outline: none;
  color: var(--app-text);
  font-size: 14px;
  font-weight: 600;
  letter-spacing: -0.005em;
  font-family: inherit;
}

.history-btns {
  display: flex;
  gap: 2px;
  flex-shrink: 0;
}

.history-btn {
  width: 28px;
  height: 28px;
  border-radius: 7px;
  background: transparent;
  border: none;
  color: var(--app-text-dim);
  padding: 0;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.1s, color 0.1s;
}

.history-btn:hover:not(:disabled) {
  background: var(--app-panel-2);
  color: var(--app-text);
}

.history-btn:disabled {
  opacity: 0.28;
  cursor: not-allowed;
}

.theme-toggle {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: transparent;
  border: 1px solid var(--app-border);
  color: var(--app-text);
  padding: 0;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.preview-btn {
  padding: 6px 12px;
  border-radius: 7px;
  background: transparent;
  border: 1px solid var(--app-border);
  color: var(--app-text);
  font-size: 11px;
  font-weight: 500;
  font-family: 'Geist Mono', monospace;
  letter-spacing: 0.04em;
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
}
</style>
