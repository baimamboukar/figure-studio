<template>
  <div class="workspace">
    <AppTopbar
      :title="state.title"
      :project-name="projectName"
      :theme="theme"
      :can-undo="canUndo"
      :can-redo="canRedo"
      @update:title="set({ title: $event })"
      @update:project-name="$emit('update:projectName', $event)"
      @toggle-theme="$emit('toggleTheme')"
      @open-preview="$emit('openPreview')"
      @undo="$emit('undo')"
      @redo="$emit('redo')"
    />

    <div ref="containerRef" class="canvas-area">
      <div
        :style="{
          width: figureW + 'px',
          height: figureH + 'px',
          transform: `scale(${effectiveScale})`,
          transformOrigin: 'center center',
          flexShrink: '0',
          boxShadow: 'var(--workspace-shadow)',
          filter: cbMode ? `url(#cb-${cbMode})` : undefined,
        }"
      >
        <FigureCanvas
          ref="figureRef"
          :state="state"
          :w="figureW"
          :h="figureH"
          :interactive="true"
          @update:annotations="$emit('update:state', { annotations: $event })"
        />
      </div>
    </div>

    <AppBottomBar
      :scale="effectiveScale"
      :zoom-override="zoomOverride"
      :fit-scale="fitScale"
      :width="figureW"
      :height="figureH"
      :aspect="state.aspect"
      :mode="state.mode"
      :chart-type="state.chartType"
      :cb-mode="cbMode"
      @zoom="zoomOverride = $event"
      @reset-zoom="zoomOverride = null"
      @update:cb-mode="$emit('update:cbMode', $event)"
    />
  </div>
</template>

<script setup lang="ts">
import type { FigureState } from '~/composables/useFigureState'
import { ASPECT_MAP } from '~/composables/useFigureState'

const props = defineProps<{
  state: FigureState
  theme: string
  projectName: string
  canUndo: boolean
  canRedo: boolean
  cbMode: '' | 'deut' | 'prot' | 'trit' | 'achrom'
}>()

const emit = defineEmits<{
  'update:state': [patch: Partial<FigureState>]
  'update:projectName': [value: string]
  toggleTheme: []
  openPreview: []
  undo: []
  redo: []
  'update:cbMode': [value: '' | 'deut' | 'prot' | 'trit' | 'achrom']
}>()

function set(patch: Partial<FigureState>) {
  emit('update:state', patch)
}

const containerRef = ref<HTMLElement | null>(null)
const figureRef = ref<{ getEl: () => HTMLElement | null } | null>(null)
const fitScale = ref(1)
const zoomOverride = ref<number | null>(null)

const ar = computed(() => ASPECT_MAP[props.state.aspect] || 16 / 9)
const figureW = computed(() => 1600)
const figureH = computed(() => Math.round(figureW.value / ar.value))

const effectiveScale = computed(() => zoomOverride.value ?? fitScale.value)

function recalc() {
  const el = containerRef.value
  if (!el) return
  const cw = el.clientWidth - 80
  const ch = el.clientHeight - 80
  fitScale.value = Math.min(cw / figureW.value, ch / figureH.value, 1)
}

onMounted(() => {
  recalc()
  const ro = new ResizeObserver(recalc)
  if (containerRef.value) ro.observe(containerRef.value as unknown as Element)
  onUnmounted(() => ro.disconnect())
})

watch(() => props.state.aspect, () => {
  nextTick(recalc)
})

defineExpose({ getFigureEl: () => figureRef.value?.getEl() ?? null })
</script>

<style scoped>
.workspace {
  flex: 1;
  height: 100%;
  background: var(--workspace-bg);
  background-image: radial-gradient(circle, var(--workspace-grid) 1px, transparent 1px);
  background-size: 24px 24px;
  background-position: center;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  min-width: 0;
}

.canvas-area {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: auto;
  padding: 40px;
}
</style>
