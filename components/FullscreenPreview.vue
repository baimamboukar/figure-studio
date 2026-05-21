<template>
  <div class="fs-overlay">
    <!-- Header -->
    <div class="fs-header">
      <AppLogo :size="26" :theme="theme" />
      <div class="fs-title">Preview</div>
      <div class="fs-dims">{{ baseW }}×{{ baseH }} · exports @ {{ baseW * state.exportScale }}×{{ baseH * state.exportScale }}</div>
      <div class="spacer" />

      <!-- Zoom toggle -->
      <div class="zoom-toggle">
        <button
          v-for="o in zoomOptions"
          :key="o.label"
          class="zoom-opt"
          :class="{ active: zoom === o.v }"
          @click="zoom = o.v"
        >{{ o.label }}</button>
      </div>

      <button class="fs-action-btn" @click="$emit('export', 'svg')">SVG</button>
      <button class="fs-action-btn" @click="$emit('export', 'jpeg')">JPEG</button>
      <button class="fs-export-btn" @click="$emit('export', 'png')">Export PNG ↓</button>
      <button class="fs-close" @click="$emit('close')">×</button>
    </div>

    <!-- Canvas -->
    <div ref="containerRef" class="fs-canvas-area">
      <div
        :style="{
          width: baseW + 'px',
          height: baseH + 'px',
          transform: `scale(${effectiveScale})`,
          transformOrigin: 'center center',
          flexShrink: '0',
          boxShadow: 'var(--workspace-shadow)',
          filter: cbMode ? `url(#cb-${cbMode})` : undefined,
        }"
      >
        <FigureCanvas :state="state" :w="baseW" :h="baseH" />
      </div>
    </div>

    <!-- Footer shortcuts -->
    <div class="fs-footer">
      <span>esc · close</span>
      <span>0 · fit</span>
      <span>1 · actual size</span>
      <div class="spacer" />
      <span>scale {{ Math.round(effectiveScale * 100) }}%</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { FigureState } from '~/composables/useFigureState'
import { ASPECT_MAP } from '~/composables/useFigureState'

const props = defineProps<{
  state: FigureState
  theme: string
  cbMode?: '' | 'deut' | 'prot' | 'trit' | 'achrom'
}>()

const emit = defineEmits<{
  close: []
  export: [format: string]
}>()

const containerRef = ref<HTMLElement | null>(null)
const zoom = ref<number | 'actual'>(1)
const fitScale = ref(1)

const ar = computed(() => ASPECT_MAP[props.state.aspect] || 16 / 9)
const baseW = 1920
const baseH = computed(() => Math.round(baseW / ar.value))

const effectiveScale = computed(() =>
  zoom.value === 'actual' ? 1 : fitScale.value
)

const zoomOptions = [
  { v: 1 as number | 'actual', label: 'Fit' },
  { v: 'actual' as number | 'actual', label: '1:1' },
]

function calcFit() {
  const el = containerRef.value
  if (!el) return
  const cw = el.clientWidth - 80
  const ch = el.clientHeight - 80
  fitScale.value = Math.min(cw / baseW, ch / baseH.value, 1)
}

onMounted(() => {
  calcFit()
  window.addEventListener('resize', calcFit)
})

onUnmounted(() => {
  window.removeEventListener('resize', calcFit)
})

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') emit('close')
  if (e.key === '0') zoom.value = 1
  if (e.key === '1') zoom.value = 'actual'
}

onMounted(() => window.addEventListener('keydown', onKey))
onUnmounted(() => window.removeEventListener('keydown', onKey))
</script>

<style scoped>
.fs-overlay {
  position: fixed;
  inset: 0;
  z-index: 100;
  background: var(--workspace-bg);
  backdrop-filter: blur(20px);
  display: flex;
  flex-direction: column;
}

.fs-header {
  height: 56px;
  border-bottom: 1px solid var(--app-border);
  display: flex;
  align-items: center;
  padding: 0 20px;
  gap: 16px;
  background: var(--topbar-bg);
  flex-shrink: 0;
}

.fs-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--app-text);
}

.fs-dims {
  font-size: 11px;
  color: var(--app-text-dim);
  font-family: 'Geist Mono', monospace;
}

.spacer {
  flex: 1;
}

.zoom-toggle {
  display: flex;
  background: var(--app-panel-2);
  border: 1px solid var(--app-border);
  border-radius: 8px;
  padding: 3px;
}

.zoom-opt {
  padding: 6px 12px;
  border: none;
  background: transparent;
  color: var(--app-text-dim);
  font-size: 11px;
  font-family: 'Geist Mono', monospace;
  border-radius: 5px;
  font-weight: 500;
  cursor: pointer;
}

.zoom-opt.active {
  background: var(--app-accent);
  color: var(--app-accent-text);
}

.fs-action-btn {
  padding: 8px 14px;
  border-radius: 8px;
  background: var(--app-panel);
  border: 1px solid var(--app-border-2);
  color: var(--app-text);
  font-size: 11px;
  font-weight: 600;
  font-family: 'Geist Mono', monospace;
  letter-spacing: 0.04em;
  cursor: pointer;
}

.fs-export-btn {
  padding: 8px 16px;
  border-radius: 8px;
  background: var(--app-accent);
  border: none;
  color: var(--app-accent-text);
  font-size: 11px;
  font-weight: 700;
  font-family: 'Geist Mono', monospace;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
}

.fs-close {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background: transparent;
  border: 1px solid var(--app-border);
  color: var(--app-text);
  font-size: 16px;
  padding: 0;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.fs-canvas-area {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
  overflow: auto;
}

.fs-footer {
  height: 36px;
  padding: 0 20px;
  display: flex;
  align-items: center;
  gap: 14px;
  background: var(--topbar-bg);
  border-top: 1px solid var(--app-border);
  font-size: 10px;
  font-family: 'Geist Mono', monospace;
  color: var(--app-text-faint);
  flex-shrink: 0;
}
</style>
