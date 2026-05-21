<template>
  <g>
    <!-- X axis -->
    <line :x1="pl" :x2="pl + innerW" :y1="pt + innerH" :y2="pt + innerH" :stroke="chartStyle.axisColor as string" stroke-width="1.5" />

    <!-- Category labels on X -->
    <text
      v-for="(cat, i) in cats"
      :key="'cat-' + i"
      :x="pl + (innerW / cats.length) * i + (innerW / cats.length) / 2"
      :y="pt + innerH + 28"
      text-anchor="middle"
      :fill="chartStyle.labelColor as string"
      :font-family="chartStyle.labelFamily as string"
      :font-size="(chartStyle.labelSize as number) - 1"
      font-weight="500"
    >{{ cat }}</text>

    <!-- Y ticks -->
    <g v-for="(tick, i) in ticks.ticks" :key="'tick-' + i">
      <line
        :x1="pl - 6" :x2="pl"
        :y1="pt + innerH - ((tick - ticks.min) / (ticks.max - ticks.min)) * innerH"
        :y2="pt + innerH - ((tick - ticks.min) / (ticks.max - ticks.min)) * innerH"
        :stroke="chartStyle.axisColor as string" stroke-width="1.2"
      />
      <text
        :x="pl - 14"
        :y="pt + innerH - ((tick - ticks.min) / (ticks.max - ticks.min)) * innerH + 5"
        text-anchor="end"
        :fill="chartStyle.tickColor as string"
        :font-family="chartStyle.labelFamily as string"
        :font-size="(chartStyle.labelSize as number) - 2"
      >{{ fmt(tick) }}</text>
    </g>

    <!-- Axis labels -->
    <text
      v-if="data.xLabel"
      :x="pl + innerW / 2"
      :y="h - 18"
      text-anchor="middle"
      :fill="chartStyle.labelColor as string"
      :font-family="chartStyle.labelFamily as string"
      :font-size="chartStyle.labelSize as number"
      font-weight="500"
    >{{ data.xLabel }}</text>
    <text
      v-if="data.yLabel"
      x="28"
      :y="pt + innerH / 2"
      text-anchor="middle"
      :transform="`rotate(-90, 28, ${pt + innerH / 2})`"
      :fill="chartStyle.labelColor as string"
      :font-family="chartStyle.labelFamily as string"
      :font-size="chartStyle.labelSize as number"
      font-weight="500"
    >{{ data.yLabel }}</text>

    <!-- Grouped bars + error bars -->
    <g v-for="(cat, i) in cats" :key="'group-' + i">
      <g v-for="(s, si) in data.series" :key="'series-' + si">
        <rect
          :x="groupCenter(i) - totalGroupWidth(i) / 2 + si * barW(i) + 2"
          :y="Math.min(zeroY, valY(+(s.values?.[i] ?? 0)))"
          :width="barW(i) - 4"
          :height="Math.abs(valY(+(s.values?.[i] ?? 0)) - zeroY)"
          :rx="chartStyle.barRadius as number"
          :ry="chartStyle.barRadius as number"
          :fill="palette[si % palette.length]"
          :stroke="chartStyle.barStroke ? 'rgba(0,0,0,0.15)' : 'none'"
          stroke-width="1"
        />
        <!-- error bar -->
        <g v-if="chartStyle.showErrors && s.errors?.[i] != null">
          <line
            :x1="groupCenter(i) - totalGroupWidth(i) / 2 + si * barW(i) + barW(i) / 2"
            :x2="groupCenter(i) - totalGroupWidth(i) / 2 + si * barW(i) + barW(i) / 2"
            :y1="valY(+(s.values?.[i] ?? 0) + s.errors[i])"
            :y2="valY(+(s.values?.[i] ?? 0) - s.errors[i])"
            :stroke="chartStyle.labelColor as string"
            stroke-width="2.5" stroke-linecap="round"
          />
          <line
            :x1="groupCenter(i) - totalGroupWidth(i) / 2 + si * barW(i) + barW(i) / 2 - Math.min(barW(i) * 0.3, 10)"
            :x2="groupCenter(i) - totalGroupWidth(i) / 2 + si * barW(i) + barW(i) / 2 + Math.min(barW(i) * 0.3, 10)"
            :y1="valY(+(s.values?.[i] ?? 0) + s.errors[i])"
            :y2="valY(+(s.values?.[i] ?? 0) + s.errors[i])"
            :stroke="chartStyle.labelColor as string"
            stroke-width="2.5" stroke-linecap="round"
          />
          <line
            :x1="groupCenter(i) - totalGroupWidth(i) / 2 + si * barW(i) + barW(i) / 2 - Math.min(barW(i) * 0.3, 10)"
            :x2="groupCenter(i) - totalGroupWidth(i) / 2 + si * barW(i) + barW(i) / 2 + Math.min(barW(i) * 0.3, 10)"
            :y1="valY(+(s.values?.[i] ?? 0) - s.errors[i])"
            :y2="valY(+(s.values?.[i] ?? 0) - s.errors[i])"
            :stroke="chartStyle.labelColor as string"
            stroke-width="2.5" stroke-linecap="round"
          />
        </g>
        <text
          v-if="chartStyle.showValues"
          :x="groupCenter(i) - totalGroupWidth(i) / 2 + si * barW(i) + barW(i) / 2"
          :y="(chartStyle.showErrors && s.errors?.[i] != null ? valY(+(s.values?.[i] ?? 0) + s.errors[i]) : valY(+(s.values?.[i] ?? 0))) - 12"
          text-anchor="middle"
          :fill="chartStyle.labelColor as string"
          :font-family="chartStyle.valueFamily as string"
          :font-size="chartStyle.valueSize as number"
          font-weight="600"
        >{{ fmt(+(s.values?.[i] ?? 0)) }}</text>
      </g>
    </g>

    <ChartLegend :series="data.series" :palette="palette" :chart-style="chartStyle" :w="w" :h="h" :padding="{ r: pr, t: pt }" />
  </g>
</template>

<script setup lang="ts">
import type { ChartData } from '~/composables/useFigureState'
import { niceTicks, fmt } from '~/utils/chartHelpers'

const props = defineProps<{
  data: ChartData
  chartStyle: Record<string, unknown>
  palette: string[]
  w: number
  h: number
}>()

const pl = 80, pr = 30, pt = 40, pb = 100
const innerW = computed(() => props.w - pl - pr)
const innerH = computed(() => props.h - pt - pb)

const cats = computed(() => props.data.categories || [])
const allValues = computed(() =>
  props.data.series.flatMap((s, si) =>
    (s.values || []).flatMap((v, i) => {
      const e = s.errors?.[i] ?? 0
      return [+v + e, +v - e]
    })
  )
)
const ticks = computed(() => niceTicks(Math.min(...allValues.value, 0), Math.max(...allValues.value, 0), 5))

const zeroY = computed(() => pt + innerH.value - ((0 - ticks.value.min) / (ticks.value.max - ticks.value.min)) * innerH.value)

function valY(v: number) {
  return pt + innerH.value - ((v - ticks.value.min) / (ticks.value.max - ticks.value.min)) * innerH.value
}

function totalGroupWidth(i: number) {
  const step = innerW.value / cats.value.length
  return Math.min(step * 0.7, 260)
}

function barW(i: number) {
  return totalGroupWidth(i) / props.data.series.length
}

function groupCenter(i: number) {
  const step = innerW.value / cats.value.length
  return pl + step * i + step / 2
}
</script>
