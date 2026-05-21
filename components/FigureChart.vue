<template>
  <g v-if="data && data.series && data.series.length > 0">
    <!-- Horizontal bar chart -->
    <template v-if="type === 'barH'">
      <ChartBarH :data="data" :chart-style="chartStyle" :palette="palette" :w="W" :h="H" />
    </template>
    <!-- Vertical bar chart -->
    <template v-else-if="type === 'barV'">
      <ChartBarV :data="data" :chart-style="chartStyle" :palette="palette" :w="W" :h="H" />
    </template>
    <!-- Grouped bar -->
    <template v-else-if="type === 'barGrouped'">
      <ChartGroupedBar :data="data" :chart-style="chartStyle" :palette="palette" :w="W" :h="H" />
    </template>
    <!-- Line -->
    <template v-else-if="type === 'line'">
      <ChartLine :data="data" :chart-style="chartStyle" :palette="palette" :w="W" :h="H" />
    </template>
    <!-- Scatter -->
    <template v-else-if="type === 'scatter'">
      <ChartScatter :data="data" :chart-style="chartStyle" :palette="palette" :w="W" :h="H" />
    </template>
  </g>
  <text v-else x="800" y="400" text-anchor="middle" fill="rgba(0,0,0,0.4)" font-family="Geist Mono, monospace" font-size="18">
    no data
  </text>
</template>

<script setup lang="ts">
import type { ChartData } from '~/composables/useFigureState'

defineProps<{
  type: string
  data: ChartData | null
  chartStyle: Record<string, unknown>
  palette: string[]
}>()

const W = 1600
const H = 800
</script>
