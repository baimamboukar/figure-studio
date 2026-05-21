<template>
  <div class="panel-grid" :style="gridStyle">
    <div
      v-for="(panel, idx) in panels"
      :key="panel.id"
      class="panel-cell"
      :style="{
        background: innerBg,
        borderRadius: innerRadius + 'px',
        boxShadow: `inset 0 0 0 1px ${hex(titleColor, 0.05)}`,
        overflow: 'hidden',
      }"
    >
      <svg
        viewBox="0 0 1600 860"
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid meet"
        style="display: block"
      >
        <!-- Panel label (a), (b), ... -->
        <text
          x="28"
          y="44"
          :font-family="labelFamily"
          font-size="30"
          :fill="hex(titleColor, 0.72)"
          font-weight="700"
          font-style="italic"
        >({{ 'abcd'[idx] }})</text>
        <!-- Optional panel sub-title -->
        <text
          v-if="panel.title"
          x="88"
          y="44"
          :font-family="labelFamily"
          font-size="22"
          :fill="hex(titleColor, 0.5)"
          font-weight="500"
        >{{ panel.title }}</text>
        <!-- Chart pushed down to give title room -->
        <g transform="translate(0, 60)">
          <FigureChart
            :type="panel.chartType"
            :data="panelData(panel)"
            :chart-style="chartStyle"
            :palette="palette"
          />
        </g>
      </svg>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { PanelState, ChartData } from '~/composables/useFigureState'
import { hexWithOpacity } from '~/composables/useFigureState'

const props = defineProps<{
  panels: PanelState[]
  panelLayout: string
  chartStyle: Record<string, unknown>
  palette: string[]
  innerBg: string
  innerRadius: number
  titleColor: string
}>()

const GRID_CONFIGS: Record<string, { cols: string; rows: string }> = {
  '1x2': { cols: '1fr 1fr', rows: '1fr' },
  '2x1': { cols: '1fr', rows: '1fr 1fr' },
  '1x3': { cols: '1fr 1fr 1fr', rows: '1fr' },
  '3x1': { cols: '1fr', rows: '1fr 1fr 1fr' },
  '2x2': { cols: '1fr 1fr', rows: '1fr 1fr' },
}

const gridStyle = computed(() => {
  const g = GRID_CONFIGS[props.panelLayout] ?? GRID_CONFIGS['1x2']
  return {
    display: 'grid',
    gridTemplateColumns: g.cols,
    gridTemplateRows: g.rows,
    gap: '20px',
    width: '100%',
    height: '100%',
  }
})

const labelFamily = computed(() => props.chartStyle.labelFamily as string ?? '"Geist Mono", monospace')

function hex(color: string, opacity: number) {
  return hexWithOpacity(color, opacity)
}

function panelData(panel: PanelState): ChartData {
  return {
    ...panel.data,
    xLabel: panel.xLabel || panel.data.xLabel,
    yLabel: panel.yLabel || panel.data.yLabel,
  }
}
</script>

<style scoped>
.panel-grid {
  width: 100%;
  height: 100%;
}

.panel-cell {
  width: 100%;
  height: 100%;
  overflow: hidden;
}
</style>
