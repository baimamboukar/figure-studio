<template>
  <!-- SPLIT layout -->
  <div
    v-if="layout === 'split'"
    ref="el"
    class="figure-root"
    :style="{
      width: w + 'px',
      height: h + 'px',
      background: state.outerBg,
      borderRadius: state.outerRadius + 'px',
    }"
  >
    <!-- Title column -->
    <div
      class="split-title-col"
      :style="{
        top: innerPad + 'px',
        left: innerPad + 'px',
        width: titleColW - innerPad + 'px',
        height: h - innerPad * 2 + 'px',
      }"
    >
      <div
        v-if="state.title"
        :style="{
          fontFamily: `'${state.titleFont}', sans-serif`,
          fontSize: state.titleSize + 'px',
          fontWeight: state.titleWeight,
          color: state.titleColor,
          letterSpacing: '-0.02em',
          lineHeight: 1.08,
        }"
      >
        {{ state.title }}
      </div>
      <div
        v-if="state.subtitle"
        :style="{
          fontFamily: `'${state.subtitleFont}', sans-serif`,
          fontSize: state.subtitleSize + 'px',
          fontWeight: 500,
          color: state.subtitleColor,
          marginTop: '14px',
          lineHeight: 1.3,
        }"
      >
        {{ state.subtitle }}
      </div>
      <div
        v-if="state.caption"
        :style="{
          marginTop: '28px',
          fontFamily: `'${state.labelFont}', monospace`,
          fontSize: state.labelSize - 2 + 'px',
          color: hexWithOpacity(state.titleColor, 0.5),
          lineHeight: 1.5,
          borderTop: `1px solid ${hexWithOpacity(state.titleColor, 0.12)}`,
          paddingTop: '16px',
        }"
      >
        {{ state.caption }}
      </div>
    </div>

    <!-- Chart panel -->
    <div
      class="split-chart-panel"
      :style="{
        top: innerPad + 'px',
        left: chartX + 'px',
        width: chartW + 'px',
        height: h - innerPad * 2 + 'px',
        background: state.mode === 'multi' ? 'transparent' : state.innerBg,
        borderRadius: state.innerRadius + 'px',
        boxShadow: state.mode === 'multi' ? 'none' : `inset 0 0 0 1px ${hexWithOpacity(state.titleColor, 0.05)}`,
      }"
    >
      <FigurePanelGrid
        v-if="state.mode === 'multi'"
        :panels="state.panels ?? []"
        :panel-layout="state.panelLayout"
        :chart-style="chartStyle"
        :palette="state.palette"
        :inner-bg="state.innerBg"
        :inner-radius="state.innerRadius"
        :title-color="state.titleColor"
      />
      <FigureBody v-else :state="state" :chart-style="chartStyle" :data="dataForChart" />
    </div>

    <!-- Annotation overlay (split) -->
    <AnnoOverlay
      v-if="(state.annotations?.length ?? 0) > 0 || interactive"
      :annotations="state.annotations ?? []"
      :w="w" :h="h"
      :label-font="state.labelFont"
      :interactive="!!interactive"
      @move="onAnnoMove"
    />
  </div>

  <!-- STACKED layouts (compact / standard / spacious) -->
  <div
    v-else
    ref="el"
    class="figure-root"
    :style="{
      width: w + 'px',
      height: h + 'px',
      background: state.outerBg,
      borderRadius: state.outerRadius + 'px',
    }"
  >
    <!-- Title block -->
    <div
      class="stacked-title"
      :style="{
        top: innerPad + 'px',
        left: innerPad + 'px',
        right: innerPad + 'px',
        textAlign: 'center',
      }"
    >
      <div
        v-if="state.title"
        :style="{
          fontFamily: `'${state.titleFont}', sans-serif`,
          fontSize: state.titleSize + 'px',
          fontWeight: state.titleWeight,
          color: state.titleColor,
          letterSpacing: '-0.015em',
          lineHeight: 1.15,
        }"
      >
        {{ state.title }}
      </div>
      <div
        v-if="state.subtitle"
        :style="{
          fontFamily: `'${state.subtitleFont}', sans-serif`,
          fontSize: state.subtitleSize + 'px',
          fontWeight: 500,
          color: state.subtitleColor,
          marginTop: '8px',
          lineHeight: 1.2,
        }"
      >
        {{ state.subtitle }}
      </div>
    </div>

    <!-- Inner panel -->
    <div
      class="stacked-chart-panel"
      :style="{
        top: chartTop + 'px',
        left: innerPad + 'px',
        width: chartW + 'px',
        height: chartH + 'px',
        background: state.mode === 'multi' ? 'transparent' : state.innerBg,
        borderRadius: state.innerRadius + 'px',
        boxShadow: state.mode === 'multi' ? 'none' : `inset 0 0 0 1px ${hexWithOpacity(state.titleColor, 0.05)}`,
      }"
    >
      <FigurePanelGrid
        v-if="state.mode === 'multi'"
        :panels="state.panels ?? []"
        :panel-layout="state.panelLayout"
        :chart-style="chartStyle"
        :palette="state.palette"
        :inner-bg="state.innerBg"
        :inner-radius="state.innerRadius"
        :title-color="state.titleColor"
      />
      <FigureBody v-else :state="state" :chart-style="chartStyle" :data="dataForChart" />
    </div>

    <!-- Caption -->
    <div
      v-if="state.caption"
      class="stacked-caption"
      :style="{
        bottom: Math.max(innerPad / 2, 24) + 'px',
        left: innerPad + 'px',
        right: innerPad + 'px',
        fontFamily: `'${state.labelFont}', monospace`,
        fontSize: state.labelSize - 2 + 'px',
        color: hexWithOpacity(state.titleColor, 0.55),
      }"
    >
      {{ state.caption }}
    </div>

    <!-- Annotation overlay (stacked) -->
    <AnnoOverlay
      v-if="(state.annotations?.length ?? 0) > 0 || interactive"
      :annotations="state.annotations ?? []"
      :w="w" :h="h"
      :label-font="state.labelFont"
      :interactive="!!interactive"
      @move="onAnnoMove"
    />
  </div>
</template>

<script setup lang="ts">
import type { FigureState, Annotation } from '~/composables/useFigureState'
import { hexWithOpacity } from '~/composables/useFigureState'

const props = defineProps<{
  state: FigureState
  w: number
  h: number
  interactive?: boolean
}>()

const emit = defineEmits<{
  'update:annotations': [annotations: Annotation[]]
}>()

function onAnnoMove(id: string, x: number, y: number) {
  const updated = (props.state.annotations ?? []).map(a =>
    a.id === id ? { ...a, x, y } : a
  )
  emit('update:annotations', updated)
}

const el = ref<HTMLElement | null>(null)
defineExpose({ getEl: () => el.value })

const LAYOUT_CONFIG = {
  compact: { padScale: 0.55, chartFraction: 0.78 },
  standard: { padScale: 1.0, chartFraction: 0.72 },
  spacious: { padScale: 1.6, chartFraction: 0.66 },
  split: { padScale: 1.0, chartFraction: 1.0 },
}

const layout = computed(() => props.state.layout)
const padScale = computed(() => LAYOUT_CONFIG[layout.value]?.padScale ?? 1)
const innerPad = computed(() => Math.round(props.state.framePadding * padScale.value))

// Split layout measurements
const titleColW = computed(() => Math.round(props.w * 0.32))
const chartX = computed(() => titleColW.value + innerPad.value)
const chartW = computed(() => {
  if (layout.value === 'split') return props.w - chartX.value - innerPad.value
  return props.w - innerPad.value * 2
})

// Stacked layout measurements
const titleStack = computed(() => {
  const t = props.state.title ? props.state.titleSize * 1.2 : 0
  const s = props.state.subtitle ? props.state.subtitleSize * 1.4 + 8 : 0
  return t + s
})
const captionStack = computed(() => (props.state.caption ? props.state.labelSize * 2.2 : 0))

const chartTop = computed(
  () => innerPad.value + titleStack.value + Math.round(props.state.titleSize * 0.4),
)
const chartH = computed(() => props.h - chartTop.value - innerPad.value - captionStack.value)

const chartStyle = computed(() => ({
  labelFamily: `"${props.state.labelFont}", monospace`,
  valueFamily: `"${props.state.labelFont}", monospace`,
  labelSize: props.state.labelSize,
  valueSize: props.state.labelSize - 1,
  labelColor: hexWithOpacity(props.state.titleColor, 0.85),
  tickColor: hexWithOpacity(props.state.titleColor, 0.55),
  axisColor: props.state.axisColor,
  gridColor: props.state.gridColor,
  barRadius: props.state.barRadius,
  barStroke: props.state.barStroke,
  showValues: props.state.showValues,
  showErrors: props.state.showErrors,
  sigBrackets: props.state.sigBrackets ?? [],
}))

const dataForChart = computed(() => {
  if (!props.state.data) return null
  return {
    ...props.state.data,
    xLabel: props.state.xLabel || props.state.data.xLabel,
    yLabel: props.state.yLabel || props.state.data.yLabel,
  }
})
</script>

<style scoped>
.figure-root {
  position: relative;
  overflow: hidden;
  flex-shrink: 0;
}

.split-title-col,
.stacked-title,
.split-chart-panel,
.stacked-chart-panel,
.stacked-caption {
  position: absolute;
}

.stacked-title {
  position: absolute;
}

.stacked-caption {
  text-align: center;
  line-height: 1.4;
}

.split-chart-panel,
.stacked-chart-panel {
  overflow: hidden;
}
</style>
