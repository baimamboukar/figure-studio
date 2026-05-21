<template>
  <div class="bottom-bar">
    <div class="zoom-widget">
      <button class="zoom-btn" @click="stepDown">−</button>
      <button class="zoom-pct" title="Fit to screen" @click="$emit('resetZoom')">
        {{ zoomPercent }}%
      </button>
      <button class="zoom-btn" @click="stepUp">+</button>
    </div>
    <button
      v-if="zoomOverride !== null"
      class="fit-btn"
      @click="$emit('resetZoom')"
    >
      fit
    </button>
    <div class="spacer" />
    <span>{{ width }} × {{ height }}</span>
    <span class="sep">·</span>
    <span>{{ aspect }}</span>
    <span class="sep">·</span>
    <span>{{ mode === 'chart' ? chartType : 'image' }}</span>
    <span class="sep">·</span>
    <button
      class="cb-btn"
      :class="{ active: cbMode !== '' }"
      :title="cbModeLabel"
      @click="cycleCbMode"
    >
      {{ cbMode ? cbModeLabel : 'CB sim' }}
    </button>
  </div>
</template>

<script setup lang="ts">
type CbMode = '' | 'deut' | 'prot' | 'trit' | 'achrom'

const props = defineProps<{
  scale: number
  zoomOverride: number | null
  fitScale: number
  width: number
  height: number
  aspect: string
  mode: string
  chartType: string
  cbMode: CbMode
}>()

const emit = defineEmits<{
  zoom: [value: number]
  resetZoom: []
  'update:cbMode': [value: CbMode]
}>()

const cbModes: CbMode[] = ['', 'deut', 'prot', 'trit', 'achrom']
const cbLabels: Record<string, string> = {
  '': 'CB sim',
  deut: 'Deut',
  prot: 'Prot',
  trit: 'Trit',
  achrom: 'Achrom',
}

const cbModeLabel = computed(() => cbLabels[props.cbMode] ?? 'CB sim')

function cycleCbMode() {
  const idx = cbModes.indexOf(props.cbMode)
  emit('update:cbMode', cbModes[(idx + 1) % cbModes.length])
}

const zoomPercent = computed(() => Math.round(props.scale * 100))

const zoomSteps = [0.25, 0.5, 0.75, 1, 1.5, 2]

function stepDown() {
  const next =
    [...zoomSteps].reverse().find((z) => z < props.scale - 0.01) ?? 0.1
  emit('zoom', next)
}

function stepUp() {
  const next = zoomSteps.find((z) => z > props.scale + 0.01) ?? 2
  emit('zoom', next)
}
</script>

<style scoped>
.bottom-bar {
  height: 36px;
  border-top: 1px solid var(--app-border);
  display: flex;
  align-items: center;
  padding: 0 12px;
  gap: 8px;
  background: var(--topbar-bg);
  font-family: 'Geist Mono', monospace;
  font-size: 10px;
  color: var(--app-text-faint);
  flex-shrink: 0;
}

.zoom-widget {
  display: flex;
  align-items: center;
  background: var(--app-panel-2);
  border: 1px solid var(--app-border);
  border-radius: 7px;
  padding: 2px;
}

.zoom-btn {
  width: 22px;
  height: 20px;
  border: none;
  background: transparent;
  color: var(--app-text-dim);
  cursor: pointer;
  border-radius: 5px;
  font-size: 14px;
  padding: 0;
}

.zoom-pct {
  min-width: 48px;
  height: 20px;
  border: none;
  background: transparent;
  color: var(--app-text);
  cursor: pointer;
  border-radius: 5px;
  font-family: 'Geist Mono', monospace;
  font-size: 10px;
  font-weight: 600;
}

.fit-btn {
  padding: 3px 8px;
  border: 1px solid var(--app-border);
  background: transparent;
  color: var(--app-text-dim);
  border-radius: 5px;
  cursor: pointer;
  font-family: 'Geist Mono', monospace;
  font-size: 10px;
}

.spacer {
  flex: 1;
}

.sep {
  opacity: 0.4;
}

.cb-btn {
  padding: 3px 8px;
  border: 1px solid var(--app-border);
  background: transparent;
  color: var(--app-text-faint);
  border-radius: 5px;
  cursor: pointer;
  font-family: 'Geist Mono', monospace;
  font-size: 10px;
  transition: background 0.1s, color 0.1s, border-color 0.1s;
  white-space: nowrap;
}

.cb-btn.active {
  background: rgba(100, 143, 255, 0.12);
  border-color: #648FFF;
  color: #648FFF;
}
</style>
