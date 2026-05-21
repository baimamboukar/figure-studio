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
        :x1="pl - 6"
        :x2="pl"
        :y1="pt + innerH - ((tick - ticks.min) / (ticks.max - ticks.min)) * innerH"
        :y2="pt + innerH - ((tick - ticks.min) / (ticks.max - ticks.min)) * innerH"
        :stroke="chartStyle.axisColor as string"
        stroke-width="1.2"
      />
      <text
        :x="pl - 14"
        :y="pt + innerH - ((tick - ticks.min) / (ticks.max - ticks.min)) * innerH + 5"
        text-anchor="end"
        :fill="chartStyle.tickColor as string"
        :font-family="chartStyle.labelFamily as string"
        :font-size="(chartStyle.labelSize as number) - 2"
        font-weight="400"
      >{{ isLog ? fmtLog(tick) : fmt(tick) }}</text>
    </g>

    <!-- Reference lines -->
    <g v-for="rl in refLines" :key="'rl-' + rl.id">
      <line :x1="pl" :x2="pl + innerW" :y1="valY(rl.value)" :y2="valY(rl.value)"
            :stroke="rl.color" stroke-width="1.5" stroke-dasharray="5 4" opacity="0.85" />
      <text v-if="rl.label" :x="pl + innerW + 5" :y="valY(rl.value) + 4"
            :fill="rl.color" font-size="10" font-family="'Geist Mono', monospace">{{ rl.label }}</text>
    </g>

    <!-- Bars + error bars -->
    <g v-for="(v, i) in values" :key="'bar-' + i">
      <rect
        :x="barCenterX(i) - barW / 2"
        :y="Math.min(zeroY, valY(v))"
        :width="barW"
        :height="Math.abs(valY(v) - zeroY)"
        :rx="chartStyle.barRadius as number"
        :ry="chartStyle.barRadius as number"
        :fill="palette[0]"
        :stroke="chartStyle.barStroke ? 'rgba(0,0,0,0.15)' : 'none'"
        stroke-width="1"
      />
      <!-- error bar -->
      <g v-if="chartStyle.showErrors && errors[i] != null">
        <line
          :x1="barCenterX(i)" :x2="barCenterX(i)"
          :y1="valY(v + errors[i])" :y2="valY(v - errors[i])"
          :stroke="chartStyle.labelColor as string"
          stroke-width="2.5" stroke-linecap="round"
        />
        <line :x1="barCenterX(i) - capW / 2" :x2="barCenterX(i) + capW / 2"
              :y1="valY(v + errors[i])" :y2="valY(v + errors[i])"
              :stroke="chartStyle.labelColor as string" stroke-width="2.5" stroke-linecap="round" />
        <line :x1="barCenterX(i) - capW / 2" :x2="barCenterX(i) + capW / 2"
              :y1="valY(v - errors[i])" :y2="valY(v - errors[i])"
              :stroke="chartStyle.labelColor as string" stroke-width="2.5" stroke-linecap="round" />
      </g>
      <text
        v-if="chartStyle.showValues"
        :x="barCenterX(i)"
        :y="(chartStyle.showErrors && errors[i] != null ? valY(v + errors[i]) : valY(v)) - 14"
        text-anchor="middle"
        :fill="chartStyle.labelColor as string"
        :font-family="chartStyle.valueFamily as string"
        :font-size="chartStyle.valueSize as number"
        font-weight="600"
      >{{ fmt(v) }}</text>
    </g>

    <!-- Significance brackets -->
    <g v-for="br in sigBracketItems" :key="'br-' + br.id">
      <line :x1="br.x1" :x2="br.x2" :y1="br.bracketY" :y2="br.bracketY"
            :stroke="chartStyle.labelColor as string" stroke-width="1.5" stroke-linecap="round" />
      <line :x1="br.x1" :x2="br.x1" :y1="br.bracketY" :y2="br.bracketY + 10"
            :stroke="chartStyle.labelColor as string" stroke-width="1.5" stroke-linecap="round" />
      <line :x1="br.x2" :x2="br.x2" :y1="br.bracketY" :y2="br.bracketY + 10"
            :stroke="chartStyle.labelColor as string" stroke-width="1.5" stroke-linecap="round" />
      <text
        :x="br.xMid" :y="br.bracketY - 7"
        text-anchor="middle"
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
import { niceTicks, logTicks, fmt, fmtLog } from '~/utils/chartHelpers'

const props = defineProps<{
  data: ChartData
  chartStyle: Record<string, unknown>
  palette: string[]
  w: number
  h: number
}>()

const pl = 70, pr = 30, pt = 30, pb = 90
const innerW = computed(() => props.w - pl - pr)
const innerH = computed(() => props.h - pt - pb)

const cats = computed(() => props.data.categories || props.data.series[0]?.values?.map((_, i) => `Item ${i + 1}`) || [])
const values = computed(() => props.data.series[0]?.values?.map(v => +v) || [])
const errors = computed(() => props.data.series[0]?.errors?.map(v => +v) ?? [])

const isLog = computed(() => !!props.chartStyle.logScale)
const refLines = computed(() => (props.chartStyle.refLines as RefLine[]) ?? [])

const ticks = computed(() => {
  const errs = errors.value
  const bs = (props.chartStyle.sigBrackets as SigBracket[]) ?? []
  const max = Math.max(...values.value.map((v, i) => v + (errs[i] ?? 0)), 0)
  const min = Math.min(...values.value.map((v, i) => v - (errs[i] ?? 0)), 0)
  if (isLog.value) return logTicks(Math.max(min, 1e-10), max)
  const range = (max - min) || Math.abs(max) || 1
  const extMax = bs.length > 0 ? max + range * 0.35 : max
  return niceTicks(min, extMax, 5)
})

const barW = computed(() => {
  const step = innerW.value / cats.value.length
  return Math.min(step * 0.6, 96)
})

const capW = computed(() => Math.min(barW.value * 0.45, 16))

const zeroY = computed(() => pt + innerH.value - ((0 - ticks.value.min) / (ticks.value.max - ticks.value.min)) * innerH.value)

function valY(v: number) {
  if (isLog.value) {
    const lv = Math.log10(Math.max(v, 1e-10))
    const lMin = Math.log10(ticks.value.min)
    const lMax = Math.log10(ticks.value.max)
    return pt + innerH.value - ((lv - lMin) / (lMax - lMin)) * innerH.value
  }
  return pt + innerH.value - ((v - ticks.value.min) / (ticks.value.max - ticks.value.min)) * innerH.value
}

function barCenterX(i: number) {
  return pl + (innerW.value / cats.value.length) * i + (innerW.value / cats.value.length) / 2
}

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
    const x1 = barCenterX(lo)
    const x2 = barCenterX(hi)
    // Find highest visual tip across range
    let topY = pt + innerH.value
    for (let i = lo; i <= hi; i++) {
      const v = values.value[i] ?? 0
      const e = props.chartStyle.showErrors ? (errors.value[i] ?? 0) : 0
      topY = Math.min(topY, valY(v >= 0 ? v + e : v))
    }
    // Assign level by checking overlap with prior brackets
    let level = 0
    for (let j = 0; j < idx; j++) {
      const plo = Math.min(sorted[j].bar1, sorted[j].bar2)
      const phi = Math.max(sorted[j].bar1, sorted[j].bar2)
      if (plo <= hi && phi >= lo) level = Math.max(level, levels[j] + 1)
    }
    levels.push(level)
    const bracketY = topY - BRACKET_GAP - level * BRACKET_GAP
    result.push({ id: br.id, x1, x2, xMid: (x1 + x2) / 2, bracketY, label: br.label })
  }
  return result
})
</script>
