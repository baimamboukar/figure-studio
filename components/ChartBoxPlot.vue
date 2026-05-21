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

    <!-- Boxes -->
    <g v-for="(s, si) in boxes" :key="'box-' + si">
      <!-- Whisker lines -->
      <line :x1="s.cx" :x2="s.cx" :y1="tickY(s.whiskerHi)" :y2="tickY(s.q3)"
            :stroke="palette[si % palette.length]" stroke-width="2" stroke-linecap="round" />
      <line :x1="s.cx" :x2="s.cx" :y1="tickY(s.q1)" :y2="tickY(s.whiskerLo)"
            :stroke="palette[si % palette.length]" stroke-width="2" stroke-linecap="round" />
      <!-- Whisker caps -->
      <line :x1="s.cx - s.bw * 0.3" :x2="s.cx + s.bw * 0.3" :y1="tickY(s.whiskerHi)" :y2="tickY(s.whiskerHi)"
            :stroke="palette[si % palette.length]" stroke-width="2" stroke-linecap="round" />
      <line :x1="s.cx - s.bw * 0.3" :x2="s.cx + s.bw * 0.3" :y1="tickY(s.whiskerLo)" :y2="tickY(s.whiskerLo)"
            :stroke="palette[si % palette.length]" stroke-width="2" stroke-linecap="round" />
      <!-- IQR box -->
      <rect
        :x="s.cx - s.bw / 2" :y="tickY(s.q3)"
        :width="s.bw" :height="Math.abs(tickY(s.q1) - tickY(s.q3))"
        :fill="palette[si % palette.length]" fill-opacity="0.18"
        :stroke="palette[si % palette.length]" stroke-width="2"
        rx="4"
      />
      <!-- Median line -->
      <line :x1="s.cx - s.bw / 2" :x2="s.cx + s.bw / 2" :y1="tickY(s.median)" :y2="tickY(s.median)"
            :stroke="palette[si % palette.length]" stroke-width="3" stroke-linecap="round" />
      <!-- Outliers -->
      <circle v-for="(ov, oi) in s.outliers" :key="'out-' + oi"
        :cx="s.cx" :cy="tickY(ov)" r="4"
        :fill="palette[si % palette.length]" fill-opacity="0.5"
        :stroke="palette[si % palette.length]" stroke-width="1.5"
      />
      <!-- Series label -->
      <text :x="s.cx" :y="pt + innerH + 28" text-anchor="middle"
            :fill="chartStyle.labelColor as string" :font-family="chartStyle.labelFamily as string"
            :font-size="(chartStyle.labelSize as number) - 1" font-weight="500">{{ s.name }}</text>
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

function boxStats(vals: number[]) {
  if (!vals.length) return null
  const sorted = [...vals].map(Number).sort((a, b) => a - b)
  const q1 = pct(sorted, 0.25)
  const median = pct(sorted, 0.5)
  const q3 = pct(sorted, 0.75)
  const iqr = q3 - q1
  const whiskerLo = Math.max(sorted[0], q1 - 1.5 * iqr)
  const whiskerHi = Math.min(sorted[sorted.length - 1], q3 + 1.5 * iqr)
  const outliers = sorted.filter(v => v < whiskerLo || v > whiskerHi)
  return { q1, median, q3, whiskerLo, whiskerHi, outliers }
}

const allValues = computed(() => props.data.series.flatMap(s => (s.values || []).map(Number)))

const ticks = computed(() => {
  const all = allValues.value
  return niceTicks(Math.min(...all), Math.max(...all), 5)
})

function tickY(v: number) {
  return pt + innerH.value - ((v - ticks.value.min) / (ticks.value.max - ticks.value.min)) * innerH.value
}

const boxes = computed(() => {
  const n = props.data.series.length
  const step = innerW.value / n
  const bw = Math.min(step * 0.5, 80)
  return props.data.series.map((s, i) => {
    const stats = boxStats(s.values || [])
    const cx = pl + step * i + step / 2
    return { ...(stats ?? { q1: 0, median: 0, q3: 0, whiskerLo: 0, whiskerHi: 0, outliers: [] }), name: s.name, cx, bw }
  }).filter(b => b.median !== undefined)
})
</script>
