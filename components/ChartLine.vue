<template>
  <g>
    <!-- Gridlines -->
    <line
      v-for="(tick, i) in ticks.ticks"
      :key="'grid-' + i"
      :x1="pl"
      :x2="pl + innerW"
      :y1="tickY(tick)"
      :y2="tickY(tick)"
      :stroke="chartStyle.gridColor as string"
      stroke-width="1"
      stroke-dasharray="3 4"
    />

    <!-- X axis -->
    <line :x1="pl" :x2="pl + innerW" :y1="pt + innerH" :y2="pt + innerH" :stroke="chartStyle.axisColor as string" stroke-width="1.5" />

    <!-- Category labels on X -->
    <text
      v-for="(cat, i) in cats"
      :key="'cat-' + i"
      :x="catX(i)"
      :y="pt + innerH + 28"
      text-anchor="middle"
      :fill="chartStyle.labelColor as string"
      :font-family="chartStyle.labelFamily as string"
      :font-size="(chartStyle.labelSize as number) - 1"
      font-weight="500"
    >{{ cat }}</text>

    <!-- Y ticks -->
    <g v-for="(tick, i) in ticks.ticks" :key="'tick-' + i">
      <line :x1="pl - 6" :x2="pl" :y1="tickY(tick)" :y2="tickY(tick)" :stroke="chartStyle.axisColor as string" stroke-width="1.2" />
      <text :x="pl - 14" :y="tickY(tick) + 5" text-anchor="end" :fill="chartStyle.tickColor as string" :font-family="chartStyle.labelFamily as string" :font-size="(chartStyle.labelSize as number) - 2">{{ isLog ? fmtLog(tick) : fmt(tick) }}</text>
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

    <!-- Lines, error bars, and dots -->
    <g v-for="(s, si) in data.series" :key="'series-' + si">
      <!-- error bars drawn behind the line -->
      <g v-if="chartStyle.showErrors && s.errors">
        <g v-for="(v, i) in (s.values || [])" :key="'err-' + i">
          <line v-if="s.errors[i] != null"
            :x1="catX(i)" :x2="catX(i)"
            :y1="pointY(+v + s.errors[i])" :y2="pointY(+v - s.errors[i])"
            :stroke="palette[si % palette.length]"
            stroke-width="2" stroke-linecap="round" opacity="0.55"
          />
          <line v-if="s.errors[i] != null"
            :x1="catX(i) - 8" :x2="catX(i) + 8"
            :y1="pointY(+v + s.errors[i])" :y2="pointY(+v + s.errors[i])"
            :stroke="palette[si % palette.length]"
            stroke-width="2" stroke-linecap="round" opacity="0.55"
          />
          <line v-if="s.errors[i] != null"
            :x1="catX(i) - 8" :x2="catX(i) + 8"
            :y1="pointY(+v - s.errors[i])" :y2="pointY(+v - s.errors[i])"
            :stroke="palette[si % palette.length]"
            stroke-width="2" stroke-linecap="round" opacity="0.55"
          />
        </g>
      </g>
      <path :d="linePath(s.values || [])" :stroke="palette[si % palette.length]" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      <g v-for="(v, i) in (s.values || [])" :key="'dot-' + i">
        <circle :cx="catX(i)" :cy="pointY(+v)" r="5" :fill="palette[si % palette.length]" stroke="white" stroke-width="2" />
      </g>
    </g>

    <ChartLegend :series="data.series" :palette="palette" :chart-style="chartStyle" :w="w" :h="h" :padding="{ r: pr, t: pt }" />
  </g>
</template>

<script setup lang="ts">
import type { ChartData, RefLine } from '~/composables/useFigureState'
import { niceTicks, logTicks, fmt, fmtLog } from '~/utils/chartHelpers'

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

const isLog = computed(() => !!props.chartStyle.logScale)
const refLines = computed(() => (props.chartStyle.refLines as RefLine[]) ?? [])

const cats = computed(() => props.data.categories || props.data.series[0]?.values?.map((_, i) => String(i)) || [])
const allValues = computed(() =>
  props.data.series.flatMap(s =>
    (s.values || []).flatMap((v, i) => {
      const e = s.errors?.[i] ?? 0
      return [+v + e, +v - e]
    })
  )
)
const ticks = computed(() => {
  const minV = Math.min(...allValues.value, 0)
  const maxV = Math.max(...allValues.value, 0)
  return isLog.value ? logTicks(Math.max(minV, 1e-10), maxV) : niceTicks(minV, maxV, 5)
})

function tickY(v: number) {
  if (isLog.value) {
    const lv = Math.log10(Math.max(v, 1e-10))
    const lMin = Math.log10(ticks.value.min)
    const lMax = Math.log10(ticks.value.max)
    return pt + innerH.value - ((lv - lMin) / (lMax - lMin)) * innerH.value
  }
  return pt + innerH.value - ((v - ticks.value.min) / (ticks.value.max - ticks.value.min)) * innerH.value
}

function catX(i: number) {
  const n = cats.value.length
  return pl + (n === 1 ? innerW.value / 2 : (innerW.value / (n - 1)) * i)
}

function pointY(v: number) {
  return tickY(v)
}

function linePath(values: number[]) {
  return values.map((v, i) => `${i === 0 ? 'M' : 'L'}${catX(i)},${pointY(+v)}`).join(' ')
}
</script>
