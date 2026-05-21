<template>
  <g>
    <!-- Y axis -->
    <line :x1="pl" :x2="pl" :y1="pt" :y2="pt + innerH" :stroke="chartStyle.axisColor as string" stroke-width="1.5" />
    <!-- X axis -->
    <line :x1="pl" :x2="pl + innerW" :y1="pt + innerH" :y2="pt + innerH" :stroke="chartStyle.axisColor as string" stroke-width="1.5" />

    <!-- Y label (category names) -->
    <text
      v-for="(cat, i) in cats"
      :key="'cat-' + i"
      :x="pl - 14"
      :y="pt + (innerH / cats.length) * i + (innerH / cats.length) / 2 + 5"
      text-anchor="end"
      :fill="chartStyle.labelColor as string"
      :font-family="chartStyle.labelFamily as string"
      :font-size="(chartStyle.labelSize as number) - 1"
      font-weight="500"
    >{{ cat }}</text>

    <!-- X ticks -->
    <g v-for="(tick, i) in ticks.ticks" :key="'tick-' + i">
      <line
        :x1="pl + ((tick - ticks.min) / (ticks.max - ticks.min)) * innerW"
        :x2="pl + ((tick - ticks.min) / (ticks.max - ticks.min)) * innerW"
        :y1="pt + innerH"
        :y2="pt + innerH + 6"
        :stroke="chartStyle.axisColor as string"
        stroke-width="1.2"
      />
      <text
        :x="pl + ((tick - ticks.min) / (ticks.max - ticks.min)) * innerW"
        :y="pt + innerH + 24"
        text-anchor="middle"
        :fill="chartStyle.tickColor as string"
        :font-family="chartStyle.labelFamily as string"
        :font-size="(chartStyle.labelSize as number) - 2"
        font-weight="400"
      >{{ fmt(tick) }}</text>
    </g>

    <!-- X axis label -->
    <text
      v-if="data.xLabel"
      :x="pl + innerW / 2"
      :y="H - 18"
      text-anchor="middle"
      :fill="chartStyle.labelColor as string"
      :font-family="chartStyle.labelFamily as string"
      :font-size="chartStyle.labelSize as number"
      font-weight="500"
    >{{ data.xLabel }}</text>

    <!-- Y axis label -->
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

    <!-- Bars + error bars -->
    <g v-for="(v, i) in values" :key="'bar-' + i">
      <rect
        :x="Math.min(zeroX, valX(v))"
        :y="barCenterY(i) - barH(i) / 2"
        :width="Math.abs(valX(v) - zeroX)"
        :height="barH(i)"
        :rx="chartStyle.barRadius as number"
        :ry="chartStyle.barRadius as number"
        :fill="palette[0]"
        :stroke="chartStyle.barStroke ? 'rgba(0,0,0,0.15)' : 'none'"
        stroke-width="1"
      />
      <!-- error bar -->
      <g v-if="chartStyle.showErrors && errors[i] != null">
        <line
          :x1="valX(v - errors[i])"
          :x2="valX(v + errors[i])"
          :y1="barCenterY(i)"
          :y2="barCenterY(i)"
          :stroke="chartStyle.labelColor as string"
          stroke-width="2.5"
          stroke-linecap="round"
        />
        <line :x1="valX(v - errors[i])" :x2="valX(v - errors[i])"
              :y1="barCenterY(i) - capH / 2" :y2="barCenterY(i) + capH / 2"
              :stroke="chartStyle.labelColor as string" stroke-width="2.5" stroke-linecap="round" />
        <line :x1="valX(v + errors[i])" :x2="valX(v + errors[i])"
              :y1="barCenterY(i) - capH / 2" :y2="barCenterY(i) + capH / 2"
              :stroke="chartStyle.labelColor as string" stroke-width="2.5" stroke-linecap="round" />
      </g>
      <text
        v-if="chartStyle.showValues"
        :x="(chartStyle.showErrors && errors[i] != null ? valX(v + errors[i]) : valX(v)) + (v >= 0 ? 12 : -12)"
        :y="barCenterY(i) + 6"
        :text-anchor="v >= 0 ? 'start' : 'end'"
        :fill="chartStyle.labelColor as string"
        :font-family="chartStyle.valueFamily as string"
        :font-size="chartStyle.valueSize as number"
        font-weight="600"
      >{{ fmt(v) }}</text>
    </g>

    <!-- Reference lines (vertical on horizontal bar chart) -->
    <g v-for="rl in (chartStyle.refLines as RefLine[])" :key="'rl-' + rl.id">
      <line :x1="valX(rl.value)" :x2="valX(rl.value)" :y1="pt" :y2="pt + innerH"
            :stroke="rl.color" stroke-width="1.5" stroke-dasharray="5 4" opacity="0.85" />
      <text v-if="rl.label" :x="valX(rl.value) + 4" :y="pt - 6"
            :fill="rl.color" font-size="10" font-family="'Geist Mono', monospace">{{ rl.label }}</text>
    </g>

    <!-- Significance brackets -->
    <g v-for="br in sigBracketItems" :key="'br-' + br.id">
      <line :x1="br.bracketX" :x2="br.bracketX" :y1="br.y1" :y2="br.y2"
            :stroke="chartStyle.labelColor as string" stroke-width="1.5" stroke-linecap="round" />
      <line :x1="br.bracketX - 10" :x2="br.bracketX" :y1="br.y1" :y2="br.y1"
            :stroke="chartStyle.labelColor as string" stroke-width="1.5" stroke-linecap="round" />
      <line :x1="br.bracketX - 10" :x2="br.bracketX" :y1="br.y2" :y2="br.y2"
            :stroke="chartStyle.labelColor as string" stroke-width="1.5" stroke-linecap="round" />
      <text
        :x="br.bracketX + 10" :y="br.yMid + 5"
        :fill="chartStyle.labelColor as string"
        :font-family="chartStyle.labelFamily as string"
        :font-size="(chartStyle.labelSize as number) - 1"
        font-weight="600"
      >{{ br.label }}</text>
    </g>
  </g>
</template>

<script setup lang="ts">
import type { ChartData, SigBracket, RefLine } from '~/composables/useFigureState'
import { niceTicks, fmt } from '~/utils/chartHelpers'

const props = defineProps<{
  data: ChartData
  chartStyle: Record<string, unknown>
  palette: string[]
  w: number
  h: number
}>()

const W = computed(() => props.w)
const H = computed(() => props.h)

const pl = 180, pr = 80, pt = 30, pb = 70
const innerW = computed(() => W.value - pl - pr)
const innerH = computed(() => H.value - pt - pb)

const cats = computed(() => props.data.categories || props.data.series[0]?.values?.map((_, i) => `Item ${i + 1}`) || [])
const values = computed(() => props.data.series[0]?.values?.map(v => +v) || [])
const errors = computed(() => props.data.series[0]?.errors?.map(v => +v) ?? [])

const ticks = computed(() => {
  const errs = errors.value
  const bs = (props.chartStyle.sigBrackets as SigBracket[]) ?? []
  const max = Math.max(...values.value.map((v, i) => v + (errs[i] ?? 0)), 0)
  const min = Math.min(...values.value.map((v, i) => v - (errs[i] ?? 0)), 0)
  const range = (max - min) || Math.abs(max) || 1
  const extMax = bs.length > 0 ? max + range * 0.35 : max
  return niceTicks(min, extMax, 5)
})

const zeroX = computed(() => pl + ((0 - ticks.value.min) / (ticks.value.max - ticks.value.min)) * innerW.value)

function valX(v: number) {
  return pl + ((v - ticks.value.min) / (ticks.value.max - ticks.value.min)) * innerW.value
}

function barH(i: number) {
  const step = innerH.value / cats.value.length
  return Math.min(step * 0.6, 56)
}

function barCenterY(i: number) {
  return pt + (innerH.value / cats.value.length) * i + (innerH.value / cats.value.length) / 2
}

const capH = computed(() => Math.min(innerH.value / cats.value.length * 0.38, 14))

const BRACKET_GAP = 28

const sigBracketItems = computed(() => {
  const bs = (props.chartStyle.sigBrackets as SigBracket[]) ?? []
  if (!bs.length || !values.value.length) return []
  const sorted = [...bs].sort((a, b) => Math.abs(a.bar2 - a.bar1) - Math.abs(b.bar2 - b.bar1))
  const levels: number[] = []
  const result = []
  for (let idx = 0; idx < sorted.length; idx++) {
    const br = sorted[idx]
    const lo = Math.min(br.bar1, br.bar2)
    const hi = Math.max(br.bar1, br.bar2)
    if (lo < 0 || hi >= cats.value.length || lo === hi) { levels.push(0); continue }
    const y1 = barCenterY(lo)
    const y2 = barCenterY(hi)
    // Find rightmost tip across range
    let rightX = pl
    for (let i = lo; i <= hi; i++) {
      const v = values.value[i] ?? 0
      const e = props.chartStyle.showErrors ? (errors.value[i] ?? 0) : 0
      rightX = Math.max(rightX, valX(v >= 0 ? v + e : v))
    }
    let level = 0
    for (let j = 0; j < idx; j++) {
      const plo = Math.min(sorted[j].bar1, sorted[j].bar2)
      const phi = Math.max(sorted[j].bar1, sorted[j].bar2)
      if (plo <= hi && phi >= lo) level = Math.max(level, levels[j] + 1)
    }
    levels.push(level)
    const bracketX = rightX + BRACKET_GAP + level * BRACKET_GAP
    result.push({ id: br.id, y1, y2, yMid: (y1 + y2) / 2, bracketX, label: br.label })
  }
  return result
})
</script>
