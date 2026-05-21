<template>
  <g>
    <!-- Column labels (x axis) -->
    <text
      v-for="(cat, ci) in cats" :key="'col-' + ci"
      :x="pl + ci * cellW + cellW / 2"
      :y="pt - 14"
      text-anchor="middle"
      :fill="chartStyle.labelColor as string"
      :font-family="chartStyle.labelFamily as string"
      :font-size="(chartStyle.labelSize as number) - 2"
      font-weight="500"
    >{{ cat }}</text>

    <!-- Row labels (y axis) + cells -->
    <g v-for="(s, ri) in data.series" :key="'row-' + ri">
      <text
        :x="pl - 14"
        :y="pt + ri * cellH + cellH / 2 + 4"
        text-anchor="end"
        :fill="chartStyle.labelColor as string"
        :font-family="chartStyle.labelFamily as string"
        :font-size="(chartStyle.labelSize as number) - 2"
        font-weight="500"
      >{{ s.name }}</text>

      <g v-for="(val, ci) in (s.values || [])" :key="'cell-' + ci">
        <rect
          :x="pl + ci * cellW + 2"
          :y="pt + ri * cellH + 2"
          :width="cellW - 4"
          :height="cellH - 4"
          rx="6"
          :fill="cellColor(Number(val))"
        />
        <text
          v-if="cellW > 55"
          :x="pl + ci * cellW + cellW / 2"
          :y="pt + ri * cellH + cellH / 2 + 4"
          text-anchor="middle"
          :fill="textOnCell(Number(val))"
          :font-family="chartStyle.labelFamily as string"
          :font-size="(chartStyle.labelSize as number) - 3"
          font-weight="600"
        >{{ fmtCell(Number(val)) }}</text>
      </g>
    </g>

    <!-- Axis labels -->
    <text v-if="data.xLabel" :x="pl + innerW / 2" :y="h - 18" text-anchor="middle" :fill="chartStyle.labelColor as string" :font-family="chartStyle.labelFamily as string" :font-size="chartStyle.labelSize as number" font-weight="500">{{ data.xLabel }}</text>
    <text v-if="data.yLabel" x="28" :y="pt + innerH / 2" text-anchor="middle" :transform="`rotate(-90, 28, ${pt + innerH / 2})`" :fill="chartStyle.labelColor as string" :font-family="chartStyle.labelFamily as string" :font-size="chartStyle.labelSize as number" font-weight="500">{{ data.yLabel }}</text>
  </g>
</template>

<script setup lang="ts">
import type { ChartData } from '~/composables/useFigureState'

const props = defineProps<{
  data: ChartData
  chartStyle: Record<string, unknown>
  palette: string[]
  w: number
  h: number
}>()

const pl = 160, pr = 40, pt = 60, pb = 70
const innerW = computed(() => props.w - pl - pr)
const innerH = computed(() => props.h - pt - pb)

const cats = computed(() => props.data.categories || [])
const nCols = computed(() => cats.value.length || 1)
const nRows = computed(() => props.data.series.length || 1)
const cellW = computed(() => innerW.value / nCols.value)
const cellH = computed(() => innerH.value / nRows.value)

const allVals = computed(() => props.data.series.flatMap(s => (s.values || []).map(Number)))
const minVal = computed(() => Math.min(...allVals.value))
const maxVal = computed(() => Math.max(...allVals.value, minVal.value + 0.001))

function norm(v: number) {
  return (v - minVal.value) / (maxVal.value - minVal.value)
}

function hexToRgb(hex: string) {
  const h = hex.replace('#', '')
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]
}

function cellColor(v: number) {
  const t = norm(v)
  const base = props.palette[0] || '#e08560'
  try {
    const [r, g, b] = hexToRgb(base)
    const ri = Math.round(255 + (r - 255) * t)
    const gi = Math.round(255 + (g - 255) * t)
    const bi = Math.round(255 + (b - 255) * t)
    return `rgb(${ri},${gi},${bi})`
  } catch {
    return `rgba(100,100,200,${0.1 + t * 0.9})`
  }
}

function textOnCell(v: number) {
  return norm(v) > 0.55 ? 'rgba(255,255,255,0.92)' : 'rgba(0,0,0,0.7)'
}

function fmtCell(v: number) {
  if (Math.abs(v) >= 100) return Math.round(v).toString()
  if (Math.abs(v) >= 10) return v.toFixed(1)
  if (Math.abs(v) >= 1) return v.toFixed(2)
  return v.toFixed(2)
}
</script>
