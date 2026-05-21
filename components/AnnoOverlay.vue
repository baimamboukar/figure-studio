<template>
  <svg
    ref="svgRef"
    class="anno-overlay"
    :viewBox="`0 0 ${w} ${h}`"
    :width="w"
    :height="h"
    style="position: absolute; inset: 0; overflow: visible; pointer-events: none;"
  >
    <g
      v-for="ann in annotations"
      :key="ann.id"
      :style="{ pointerEvents: interactive ? 'all' : 'none', cursor: interactive ? 'move' : 'default' }"
      @mousedown.prevent="interactive && startDrag(ann, $event)"
      @mouseenter="hoveredId = interactive ? ann.id : null"
      @mouseleave="hoveredId = null"
    >
      <!-- hover highlight (excluded from export) -->
      <rect
        v-if="interactive && hoveredId === ann.id && draggingId !== ann.id"
        class="anno-handle"
        :x="ann.x - 6"
        :y="ann.y - ann.fontSize - 2"
        :width="hitW(ann)"
        :height="ann.fontSize + 10"
        fill="rgba(100,143,255,0.07)"
        stroke="rgba(100,143,255,0.4)"
        stroke-width="1.5"
        rx="4"
        style="pointer-events: none"
      />
      <!-- drag outline -->
      <rect
        v-if="interactive && draggingId === ann.id"
        class="anno-handle"
        :x="ann.x - 6"
        :y="ann.y - ann.fontSize - 2"
        :width="hitW(ann)"
        :height="ann.fontSize + 10"
        fill="rgba(100,143,255,0.04)"
        stroke="rgba(100,143,255,0.6)"
        stroke-width="1.5"
        stroke-dasharray="4 3"
        rx="4"
        style="pointer-events: none"
      />
      <!-- transparent hit area (wider than text) -->
      <rect
        :x="ann.x - 6"
        :y="ann.y - ann.fontSize - 2"
        :width="hitW(ann)"
        :height="ann.fontSize + 10"
        fill="transparent"
      />
      <!-- the label itself -->
      <text
        :x="ann.x"
        :y="ann.y"
        :font-size="ann.fontSize"
        :fill="ann.color"
        :font-weight="ann.fontWeight"
        :font-family="`'${labelFont}', sans-serif`"
        style="user-select: none"
      >{{ ann.text }}</text>
    </g>
  </svg>
</template>

<script setup lang="ts">
import type { Annotation } from '~/composables/useFigureState'

const props = defineProps<{
  annotations: Annotation[]
  w: number
  h: number
  labelFont: string
  interactive: boolean
}>()

const emit = defineEmits<{
  move: [id: string, x: number, y: number]
}>()

const svgRef = ref<SVGElement | null>(null)
const hoveredId = ref<string | null>(null)
const draggingId = ref<string | null>(null)

let _drag: { id: string; startCx: number; startCy: number; origX: number; origY: number } | null = null

function hitW(ann: Annotation) {
  return Math.max(ann.text.length * ann.fontSize * 0.58 + 12, 40)
}

function toFig(clientX: number, clientY: number) {
  const svg = svgRef.value
  if (!svg) return { x: 0, y: 0 }
  const rect = svg.getBoundingClientRect()
  return {
    x: ((clientX - rect.left) / rect.width) * props.w,
    y: ((clientY - rect.top) / rect.height) * props.h,
  }
}

function startDrag(ann: Annotation, e: MouseEvent) {
  _drag = { id: ann.id, startCx: e.clientX, startCy: e.clientY, origX: ann.x, origY: ann.y }
  draggingId.value = ann.id
  window.addEventListener('mousemove', onMove)
  window.addEventListener('mouseup', onUp)
}

function onMove(e: MouseEvent) {
  if (!_drag) return
  const svg = svgRef.value
  if (!svg) return
  const rect = svg.getBoundingClientRect()
  const scaleX = props.w / rect.width
  const scaleY = props.h / rect.height
  const dx = (e.clientX - _drag.startCx) * scaleX
  const dy = (e.clientY - _drag.startCy) * scaleY
  emit('move', _drag.id, _drag.origX + dx, _drag.origY + dy)
}

function onUp() {
  _drag = null
  draggingId.value = null
  window.removeEventListener('mousemove', onMove)
  window.removeEventListener('mouseup', onUp)
}

onUnmounted(() => {
  window.removeEventListener('mousemove', onMove)
  window.removeEventListener('mouseup', onUp)
})
</script>
