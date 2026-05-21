<template>
  <g>
    <!-- Gridlines -->
    <line
      v-for="(tick, i) in ticks.ticks" :key="'grid-' + i"
      :x1="pl" :x2="pl + innerW" :y1="tickY(tick)" :y2="tickY(tick)"
      :stroke="chartStyle.gridColor as string" stroke-width="1" stroke-dasharray="3 4"
    />

    <!-- X axis -->
    <line :x1="pl" :x2="pl + innerW" :y1="pt + innerH" :y2="pt + innerH" :stroke="chartStyle.axisColor as string" stroke-width="1.5" />

    <!-- Y ticks -->
    <g v-for="(tick, i) in ticks.ticks" :key="'tick-' + i">
      <line :x1="pl - 6" :x2="pl" :y1="tickY(tick)" :y2="tickY(tick)" :stroke="chartStyle.axisColor as string" stroke-width="1.2" />
      <text :x="pl - 14" :y="tickY(tick) + 4" text-anchor="end" :fill="chartStyle.tickColor as string" :font-family="chartStyle.labelFamily as string" :font-size="(chartStyle.labelSize as number) - 2">{{ fmt(tick) }}</text>
    </g>

    <!-- Reference lines -->
    <g v-for="rl in refLines" :key="'rl-' + rl.id">
      <line :x1="pl" :x2="pl + innerW" :y1="tickY(rl.value)" :y2="tickY(rl.value)"
            :stroke="rl.color" stroke-width="1.5" stroke-dasharray="5 4" opacity="0.85" />
      <text v-if="rl.label" :x="pl + innerW + 5" :y="tickY(rl.value) + 4"
            :fill="rl.color" font-size="10" font-family="'Geist Mono', monospace">{{ rl.label }}</text>
    </g>

    <!-- Violins -->
    <g v-for="(v, si) in violins" :key="'violin-' + si">
      <!-- Filled shape -->
      <path :d="v.path" :fill="palette[si % palette.length]" fill-opacity="0.22" :stroke="palette[si % palette.length]" stroke-width="1.5" />
      <!-- Median dot -->
      <circle :cx="v.cx" :cy="tickY(v.median)" r="5" :fill="palette[si % palette.length]" stroke="white" stroke-width="2" />
      <!-- IQR bar -->
      <line :x1="v.cx" :x2="v.cx" :y1="tickY(v.q3)" :y2="tickY(v.q1)"
            :stroke="palette[si % palette.length]" stroke-width="4" stroke-linecap="round" opacity="0.55" />
      <!-- Label -->
      <text :x="v.cx" :y="pt + innerH + 28" text-anchor="middle"
            :fill="chartStyle.labelColor as string" :font-family="chartStyle.labelFamily as string"
            :font-size="(chartStyle.labelSize as number) - 1" font-weight="500">{{ v.name }}</text>
    </g>

    <!-- Axis labels -->
    <text v-if="data.xLabel" :x="pl + innerW / 2" :y="h - 18" text-anchor="middle" :fill="chartStyle.labelColor as string" :font-family="chartStyle.labelFamily as string" :font-size="chartStyle.labelSize as number" font-weight="500">{{ data.xLabel }}</text>
    <text v-if="data.yLabel" x="28" :y="pt + innerH / 2" text-anchor="middle" :transform="`rotate(-90, 28, ${pt + innerH / 2})`" :fill="chartStyle.labelColor as string" :font-family="chartStyle.labelFamily as string" :font-size="chartStyle.labelSize as number" font-weight="500">{{ data.yLabel }}</text>
  </g>
</template>

<script setup lang="ts">
import type { ChartData, RefLine } from '~/composables/useFigureState'
import { niceTicks, fmt } from '~/utils/chartHelpers'

const props = defineProps<{
  data: ChartData
  chartStyle: Record<string, unknown>
  palette: string[]
  w: number
  h: number
}>()

const pl = 80, pr = 40, pt = 40, pb = 90
const innerW = computed(() => props.w - pl - pr)
const innerH = computed(() => props.h - pt - pb)
const refLines = computed(() => (props.chartStyle.refLines as RefLine[]) ?? [])

function pct(sorted: number[], p: number) {
  const idx = (sorted.length - 1) * p
  const lo = Math.floor(idx), hi = Math.ceil(idx)
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (idx - lo)
}

function std(vals: number[]) {
  const mean = vals.reduce((a, b) => a + b, 0) / vals.length
  return Math.sqrt(vals.reduce((a, v) => a + (v - mean) ** 2, 0) / vals.length)
}

function kde(vals: number[], h: number, pts: number[]) {
  return pts.map(x => vals.reduce((acc, v) => acc + Math.exp(-0.5 * ((x - v) / h) ** 2), 0) / (vals.length * h * Math.sqrt(2 * Math.PI)))
}

const allValues = computed(() => props.data.series.flatMap(s => (s.values || []).map(Number)))
const ticks = computed(() => niceTicks(Math.min(...allValues.value), Math.max(...allValues.value), 5))

function tickY(v: number) {
  return pt + innerH.value - ((v - ticks.value.min) / (ticks.value.max - ticks.value.min)) * innerH.value
}

const violins = computed(() => {
  const n = props.data.series.length
  const step = innerW.value / n
  const halfW = Math.min(step * 0.38, 70)
  const NPTS = 60

  return props.data.series.map((s, i) => {
    const vals = (s.values || []).map(Number)
    if (vals.length < 2) return null
    const sorted = [...vals].sort((a, b) => a - b)
    const q1 = pct(sorted, 0.25)
    const median = pct(sorted, 0.5)
    const q3 = pct(sorted, 0.75)
    const bw = Math.max(1.06 * std(vals) * Math.pow(vals.length, -0.2), 0.01)
    const yMin = ticks.value.min
    const yMax = ticks.value.max
    const pts = Array.from({ length: NPTS }, (_, k) => yMin + (k / (NPTS - 1)) * (yMax - yMin))
    const density = kde(vals, bw, pts)
    const maxD = Math.max(...density, 1e-9)
    const cx = pl + step * i + step / 2

    // Build path: right side top→bottom, left side bottom→top
    const right = pts.map((p, k) => `${cx + (density[k] / maxD) * halfW},${tickY(p)}`)
    const left = [...pts].reverse().map((p, k) => `${cx - (density[NPTS - 1 - k] / maxD) * halfW},${tickY(p)}`)
    const path = `M${right[0]} L${right.slice(1).join(' L')} L${left[0]} L${left.slice(1).join(' L')} Z`

    return { cx, path, median, q1, q3, name: s.name }
  }).filter(Boolean) as { cx: number; path: string; median: number; q1: number; q3: number; name: string }[]
})
</script>
