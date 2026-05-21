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

    <!-- Category labels -->
    <text
      v-for="(cat, i) in cats" :key="'cat-' + i"
      :x="catX(i)" :y="pt + innerH + 28"
      text-anchor="middle"
      :fill="chartStyle.labelColor as string"
      :font-family="chartStyle.labelFamily as string"
      :font-size="(chartStyle.labelSize as number) - 1"
      font-weight="500"
    >{{ cat }}</text>

    <!-- Y ticks -->
    <g v-for="(tick, i) in ticks.ticks" :key="'tick-' + i">
      <line :x1="pl - 6" :x2="pl" :y1="tickY(tick)" :y2="tickY(tick)" :stroke="chartStyle.axisColor as string" stroke-width="1.2" />
      <text :x="pl - 14" :y="tickY(tick) + 5" text-anchor="end" :fill="chartStyle.tickColor as string" :font-family="chartStyle.labelFamily as string" :font-size="(chartStyle.labelSize as number) - 2">{{ fmt(tick) }}</text>
    </g>

    <!-- Axis labels -->
    <text v-if="data.xLabel" :x="pl + innerW / 2" :y="h - 18" text-anchor="middle" :fill="chartStyle.labelColor as string" :font-family="chartStyle.labelFamily as string" :font-size="chartStyle.labelSize as number" font-weight="500">{{ data.xLabel }}</text>
    <text v-if="data.yLabel" x="28" :y="pt + innerH / 2" text-anchor="middle" :transform="`rotate(-90, 28, ${pt + innerH / 2})`" :fill="chartStyle.labelColor as string" :font-family="chartStyle.labelFamily as string" :font-size="chartStyle.labelSize as number" font-weight="500">{{ data.yLabel }}</text>

    <!-- Reference lines -->
    <g v-for="rl in refLines" :key="'rl-' + rl.id">
      <line :x1="pl" :x2="pl + innerW" :y1="tickY(rl.value)" :y2="tickY(rl.value)"
            :stroke="rl.color" stroke-width="1.5" stroke-dasharray="5 4" opacity="0.85" />
      <text v-if="rl.label" :x="pl + innerW + 5" :y="tickY(rl.value) + 4"
            :fill="rl.color" font-size="10" font-family="'Geist Mono', monospace">{{ rl.label }}</text>
    </g>

    <!-- Areas (drawn back-to-front so later series overlay earlier ones) -->
    <g v-for="(s, si) in data.series" :key="'area-' + si">
      <path :d="areaPath(s.values || [])" :fill="palette[si % palette.length]" fill-opacity="0.18" />
      <path :d="linePath(s.values || [])" :stroke="palette[si % palette.length]" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      <circle v-for="(v, i) in (s.values || [])" :key="'dot-' + i"
        :cx="catX(i)" :cy="pointY(+v)" r="5"
        :fill="palette[si % palette.length]" stroke="white" stroke-width="2"
      />
    </g>

    <ChartLegend :series="data.series" :palette="palette" :chart-style="chartStyle" :w="w" :h="h" :padding="{ r: pr, t: pt }" />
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

const cats = computed(() => props.data.categories || props.data.series[0]?.values?.map((_, i) => String(i)) || [])
const allValues = computed(() => props.data.series.flatMap(s => (s.values || []).map(Number)))
const ticks = computed(() => niceTicks(Math.min(...allValues.value, 0), Math.max(...allValues.value, 0), 5))

function tickY(v: number) {
  return pt + innerH.value - ((v - ticks.value.min) / (ticks.value.max - ticks.value.min)) * innerH.value
}

function pointY(v: number) { return tickY(v) }

function catX(i: number) {
  const n = cats.value.length
  return pl + (n === 1 ? innerW.value / 2 : (innerW.value / (n - 1)) * i)
}

const zeroY = computed(() => tickY(0))

function linePath(values: number[]) {
  return values.map((v, i) => `${i === 0 ? 'M' : 'L'}${catX(i)},${pointY(+v)}`).join(' ')
}

function areaPath(values: number[]) {
  if (!values.length) return ''
  const line = values.map((v, i) => `${catX(i)},${pointY(+v)}`).join(' L')
  const x0 = catX(0), xN = catX(values.length - 1)
  return `M${x0},${zeroY.value} L${line} L${xN},${zeroY.value} Z`
}
</script>
