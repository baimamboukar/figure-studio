<template>
  <!-- Chart mode -->
  <svg
    v-if="state.mode === 'chart'"
    viewBox="0 0 1600 800"
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid meet"
    style="display: block"
  >
    <FigureChart
      :type="state.chartType"
      :data="data"
      :chart-style="chartStyle"
      :palette="state.palette"
    />
  </svg>

  <!-- Image mode -->
  <div v-else class="image-body">
    <img
      v-if="state.imageUrl"
      :src="state.imageUrl"
      alt=""
      class="image-preview"
    />
    <div
      v-else
      class="image-placeholder"
      :style="{
        background: `repeating-linear-gradient(135deg,
          ${hexWithOpacity(state.titleColor, 0.04)}, ${hexWithOpacity(state.titleColor, 0.04)} 12px,
          transparent 12px, transparent 24px)`,
        border: `1px dashed ${hexWithOpacity(state.titleColor, 0.2)}`,
        color: hexWithOpacity(state.titleColor, 0.45),
      }"
    >
      drop image · use Source panel
    </div>
  </div>
</template>

<script setup lang="ts">
import type { FigureState, ChartData } from '~/composables/useFigureState'
import { hexWithOpacity } from '~/composables/useFigureState'

defineProps<{
  state: FigureState
  chartStyle: Record<string, unknown>
  data: ChartData | null
}>()
</script>

<style scoped>
.image-body {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.image-preview {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.image-placeholder {
  width: 85%;
  height: 85%;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: 'Geist Mono', monospace;
  font-size: 16px;
}
</style>
