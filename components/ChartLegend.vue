<template>
  <g v-if="series.some(s => s.name)" :transform="`translate(${x}, ${y})`">
    <rect
      :x="-12"
      :y="-22"
      width="280"
      :height="28 + series.length * 32"
      rx="12"
      ry="12"
      fill="rgba(255,255,255,0.85)"
      stroke="rgba(0,0,0,0.1)"
      stroke-width="1"
    />
    <g v-for="(s, i) in series" :key="i" :transform="`translate(0, ${i * 32})`">
      <rect x="0" y="0" width="20" height="20" rx="4" :fill="palette[i % palette.length]" />
      <text
        x="32"
        y="15"
        :fill="chartStyle.labelColor as string"
        :font-family="chartStyle.labelFamily as string"
        :font-size="(chartStyle.labelSize as number) - 2"
        font-weight="500"
      >{{ s.name || `Series ${i + 1}` }}</text>
    </g>
  </g>
</template>

<script setup lang="ts">
import type { SeriesEntry } from '~/composables/useFigureState'

const props = defineProps<{
  series: SeriesEntry[]
  palette: string[]
  chartStyle: Record<string, unknown>
  w: number
  h: number
  padding: { r: number; t: number }
}>()

const x = computed(() => props.w - props.padding.r - 280)
const y = computed(() => props.padding.t + 10)
</script>
