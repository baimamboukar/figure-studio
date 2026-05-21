<template>
  <g>
    <!-- Gridlines -->
    <line
      v-for="(tick, i) in tyTicks.ticks"
      :key="'grid-' + i"
      :x1="pl" :x2="pl + innerW"
      :y1="yToSvg(tick)" :y2="yToSvg(tick)"
      :stroke="chartStyle.gridColor as string"
      stroke-width="1" stroke-dasharray="3 4"
    />

    <!-- Axes -->
    <line :x1="pl" :x2="pl + innerW" :y1="pt + innerH" :y2="pt + innerH" :stroke="chartStyle.axisColor as string" stroke-width="1.5" />
    <line :x1="pl" :x2="pl" :y1="pt" :y2="pt + innerH" :stroke="chartStyle.axisColor as string" stroke-width="1.5" />

    <!-- X ticks -->
    <g v-for="(tick, i) in txTicks.ticks" :key="'xtick-' + i">
      <line :x1="xToSvg(tick)" :x2="xToSvg(tick)" :y1="pt + innerH" :y2="pt + innerH + 6" :stroke="chartStyle.axisColor as string" stroke-width="1.2" />
      <text :x="xToSvg(tick)" :y="pt + innerH + 24" text-anchor="middle" :fill="chartStyle.tickColor as string" :font-family="chartStyle.labelFamily as string" :font-size="(chartStyle.labelSize as number) - 2">{{ fmt(tick) }}</text>
    </g>

    <!-- Y ticks -->
    <g v-for="(tick, i) in tyTicks.ticks" :key="'ytick-' + i">
      <line :x1="pl - 6" :x2="pl" :y1="yToSvg(tick)" :y2="yToSvg(tick)" :stroke="chartStyle.axisColor as string" stroke-width="1.2" />
      <text :x="pl - 14" :y="yToSvg(tick) + 5" text-anchor="end" :fill="chartStyle.tickColor as string" :font-family="chartStyle.labelFamily as string" :font-size="(chartStyle.labelSize as number) - 2">{{ fmt(tick) }}</text>
    </g>

    <!-- Axis labels -->
    <text v-if="data.xLabel" :x="pl + innerW / 2" :y="h - 18" text-anchor="middle" :fill="chartStyle.labelColor as string" :font-family="chartStyle.labelFamily as string" :font-size="chartStyle.labelSize as number" font-weight="500">{{ data.xLabel }}</text>
    <text v-if="data.yLabel" x="28" :y="pt + innerH / 2" text-anchor="middle" :transform="`rotate(-90, 28, ${pt + innerH / 2})`" :fill="chartStyle.labelColor as string" :font-family="chartStyle.labelFamily as string" :font-size="chartStyle.labelSize as number" font-weight="500">{{ data.yLabel }}</text>

    <!-- Reference lines -->
    <g v-for="rl in (chartStyle.refLines as RefLine[])" :key="'rl-' + rl.id">
      <line :x1="pl" :x2="pl + innerW" :y1="yToSvg(rl.value)" :y2="yToSvg(rl.value)"
            :stroke="rl.color" stroke-width="1.5" stroke-dasharray="5 4" opacity="0.85" />
      <text v-if="rl.label" :x="pl + innerW + 5" :y="yToSvg(rl.value) + 4"
            :fill="rl.color" font-size="10" font-family="'Geist Mono', monospace">{{ rl.label }}</text>
    </g>

    <!-- Points -->
    <template v-for="(s, si) in data.series" :key="'series-' + si">
      <circle
        v-for="(pt2, i) in (s.points || [])"
        :key="'pt-' + i"
        :cx="xToSvg(pt2[0])"
        :cy="yToSvg(pt2[1])"
        r="7"
        :fill="palette[si % palette.length]"
        fill-opacity="0.75"
        stroke="white"
        stroke-width="1.5"
      />
    </template>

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

const allX = computed(() => props.data.series.flatMap(s => s.points?.map(p => p[0]) || []))
const allY = computed(() => props.data.series.flatMap(s => s.points?.map(p => p[1]) || []))

const txTicks = computed(() => niceTicks(Math.min(...allX.value, 0), Math.max(...allX.value, 0), 5))
const tyTicks = computed(() => niceTicks(Math.min(...allY.value, 0), Math.max(...allY.value, 0), 5))

function xToSvg(v: number) {
  return pl + ((v - txTicks.value.min) / (txTicks.value.max - txTicks.value.min)) * innerW.value
}

function yToSvg(v: number) {
  return pt + innerH.value - ((v - tyTicks.value.min) / (tyTicks.value.max - tyTicks.value.min)) * innerH.value
}
</script>
