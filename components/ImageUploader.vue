<template>
  <div>
    <div
      class="drop-zone"
      @click="inputRef?.click()"
      @dragover.prevent
      @drop.prevent="handleDrop"
    >
      <template v-if="imageUrl">
        <img :src="imageUrl" alt="" class="preview-img" />
        <div class="replace-hint">click to replace</div>
      </template>
      <template v-else>
        <div class="drop-icon">↑</div>
        <div class="drop-label">Drop image or click</div>
        <div class="drop-formats">PNG · JPG · SVG</div>
      </template>
      <input
        ref="inputRef"
        type="file"
        accept="image/*"
        style="display: none"
        @change="handleFile"
      />
    </div>
    <button v-if="imageUrl" class="remove-btn" @click="$emit('update:imageUrl', null)">
      remove
    </button>

    <Teleport to="body">
      <div v-if="pendingUrl" class="crop-overlay">
        <div class="crop-modal">
          <div class="crop-modal-header">
            <span class="crop-modal-title">Crop image</span>
            <button class="crop-modal-close" @click="cancelCrop">×</button>
          </div>

          <div class="crop-stage-wrap">
            <div
              class="crop-stage"
              :style="{ width: stageW + 'px', height: stageH + 'px' }"
            >
              <img
                ref="imgRef"
                :src="pendingUrl"
                class="crop-img"
                @load="onImgLoad"
                draggable="false"
              />
              <template v-if="imgLoaded">
                <div class="crop-dim" :style="{ top: 0, left: 0, right: 0, height: crop.y + 'px' }" />
                <div class="crop-dim" :style="{ top: (crop.y + crop.h) + 'px', left: 0, right: 0, bottom: 0 }" />
                <div class="crop-dim" :style="{ top: crop.y + 'px', left: 0, width: crop.x + 'px', height: crop.h + 'px' }" />
                <div class="crop-dim" :style="{ top: crop.y + 'px', left: (crop.x + crop.w) + 'px', right: 0, height: crop.h + 'px' }" />
                <div
                  class="crop-box"
                  :style="{ left: crop.x + 'px', top: crop.y + 'px', width: crop.w + 'px', height: crop.h + 'px' }"
                  @mousedown.stop="startDrag('move', $event)"
                >
                  <div class="thirds-h" :style="{ top: '33.33%' }" />
                  <div class="thirds-h" :style="{ top: '66.67%' }" />
                  <div class="thirds-v" :style="{ left: '33.33%' }" />
                  <div class="thirds-v" :style="{ left: '66.67%' }" />
                  <div class="crop-handle tl" @mousedown.stop="startDrag('tl', $event)" />
                  <div class="crop-handle tr" @mousedown.stop="startDrag('tr', $event)" />
                  <div class="crop-handle bl" @mousedown.stop="startDrag('bl', $event)" />
                  <div class="crop-handle br" @mousedown.stop="startDrag('br', $event)" />
                </div>
              </template>
            </div>
          </div>

          <div class="crop-modal-footer">
            <button class="crop-skip-btn" @click="skipCrop">Use full image</button>
            <button class="crop-apply-btn" @click="applyCrop">Crop & use</button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ imageUrl: string | null }>()
const emit = defineEmits<{ 'update:imageUrl': [v: string | null] }>()

const inputRef = ref<HTMLInputElement | null>(null)
const imgRef = ref<HTMLImageElement | null>(null)
const pendingUrl = ref<string | null>(null)
const imgLoaded = ref(false)
const stageW = ref(640)
const stageH = ref(420)

const MAX_W = 640
const MAX_H = 420

type DragMode = 'move' | 'tl' | 'tr' | 'bl' | 'br'
const dragging = ref<DragMode | null>(null)
const dragStart = ref({ mx: 0, my: 0, cx: 0, cy: 0, cw: 0, ch: 0 })
const crop = ref({ x: 0, y: 0, w: 640, h: 420 })

function handleFile(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (file) readFile(file)
}

function handleDrop(e: DragEvent) {
  const file = e.dataTransfer?.files[0]
  if (file) readFile(file)
}

function readFile(file: File) {
  const reader = new FileReader()
  reader.onload = (ev) => {
    pendingUrl.value = ev.target?.result as string
    imgLoaded.value = false
  }
  reader.readAsDataURL(file)
}

function onImgLoad() {
  const img = imgRef.value
  if (!img) return
  const nw = img.naturalWidth
  const nh = img.naturalHeight
  const scale = Math.min(MAX_W / nw, MAX_H / nh, 1)
  stageW.value = Math.round(nw * scale)
  stageH.value = Math.round(nh * scale)
  crop.value = { x: 0, y: 0, w: stageW.value, h: stageH.value }
  imgLoaded.value = true
}

function startDrag(mode: DragMode, e: MouseEvent) {
  dragging.value = mode
  dragStart.value = {
    mx: e.clientX, my: e.clientY,
    cx: crop.value.x, cy: crop.value.y,
    cw: crop.value.w, ch: crop.value.h,
  }
  e.preventDefault()
  document.addEventListener('mousemove', onMouseMove)
  document.addEventListener('mouseup', stopDrag)
}

function stopDrag() {
  dragging.value = null
  document.removeEventListener('mousemove', onMouseMove)
  document.removeEventListener('mouseup', stopDrag)
}

function onMouseMove(e: MouseEvent) {
  if (!dragging.value) return
  const dx = e.clientX - dragStart.value.mx
  const dy = e.clientY - dragStart.value.my
  const { cx, cy, cw, ch } = dragStart.value
  const sw = stageW.value, sh = stageH.value
  const MIN = 20
  let nx = cx, ny = cy, nw = cw, nh = ch

  if (dragging.value === 'move') {
    nx = clamp(cx + dx, 0, sw - cw)
    ny = clamp(cy + dy, 0, sh - ch)
  } else if (dragging.value === 'tl') {
    nx = clamp(cx + dx, 0, cx + cw - MIN)
    ny = clamp(cy + dy, 0, cy + ch - MIN)
    nw = cx + cw - nx
    nh = cy + ch - ny
  } else if (dragging.value === 'tr') {
    ny = clamp(cy + dy, 0, cy + ch - MIN)
    nw = clamp(cw + dx, MIN, sw - cx)
    nh = cy + ch - ny
  } else if (dragging.value === 'bl') {
    nx = clamp(cx + dx, 0, cx + cw - MIN)
    nh = clamp(ch + dy, MIN, sh - cy)
    nw = cx + cw - nx
  } else if (dragging.value === 'br') {
    nw = clamp(cw + dx, MIN, sw - cx)
    nh = clamp(ch + dy, MIN, sh - cy)
  }

  crop.value = { x: nx, y: ny, w: nw, h: nh }
}

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v))
}

function cancelCrop() {
  stopDrag()
  pendingUrl.value = null
  imgLoaded.value = false
}

function skipCrop() {
  if (pendingUrl.value) emit('update:imageUrl', pendingUrl.value)
  pendingUrl.value = null
  imgLoaded.value = false
}

async function applyCrop() {
  const img = imgRef.value
  if (!img || !pendingUrl.value) return
  const scaleX = img.naturalWidth / stageW.value
  const scaleY = img.naturalHeight / stageH.value
  const sx = Math.round(crop.value.x * scaleX)
  const sy = Math.round(crop.value.y * scaleY)
  const sw = Math.round(crop.value.w * scaleX)
  const sh = Math.round(crop.value.h * scaleY)

  const canvas = document.createElement('canvas')
  canvas.width = sw
  canvas.height = sh
  const ctx = canvas.getContext('2d')!
  const src = pendingUrl.value

  await new Promise<void>((resolve) => {
    const hi = new Image()
    hi.onload = () => {
      ctx.drawImage(hi, sx, sy, sw, sh, 0, 0, sw, sh)
      resolve()
    }
    hi.src = src
  })

  emit('update:imageUrl', canvas.toDataURL('image/png'))
  pendingUrl.value = null
  imgLoaded.value = false
}

onBeforeUnmount(() => {
  document.removeEventListener('mousemove', onMouseMove)
  document.removeEventListener('mouseup', stopDrag)
})
</script>

<style scoped>
.drop-zone {
  border: 1.5px dashed var(--app-border-2);
  border-radius: 10px;
  padding: 16px;
  background: var(--app-panel-2);
  text-align: center;
  cursor: pointer;
  min-height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 8px;
}

.preview-img {
  max-width: 100%;
  max-height: 100px;
  border-radius: 4px;
}

.replace-hint {
  font-size: 11px;
  color: var(--app-text-dim);
  font-family: 'Geist Mono', monospace;
}

.drop-icon {
  font-size: 22px;
  color: var(--app-text-faint);
}

.drop-label {
  font-size: 12px;
  color: var(--app-text-dim);
}

.drop-formats {
  font-size: 10px;
  color: var(--app-text-faint);
  font-family: 'Geist Mono', monospace;
}

.remove-btn {
  margin-top: 8px;
  width: 100%;
  padding: 6px;
  background: transparent;
  border: 1px solid var(--app-border);
  border-radius: 6px;
  color: var(--app-text-dim);
  font-size: 11px;
  font-family: 'Geist Mono', monospace;
  cursor: pointer;
}

/* ── Crop modal ─────────────────────────────────────── */

.crop-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.65);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.crop-modal {
  background: var(--app-panel);
  border-radius: 16px;
  display: flex;
  flex-direction: column;
  max-width: calc(100vw - 48px);
  overflow: hidden;
  box-shadow: 0 24px 80px rgba(0, 0, 0, 0.35);
}

.crop-modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid var(--app-border);
}

.crop-modal-title {
  font-size: 12px;
  font-weight: 600;
  font-family: 'Geist Mono', monospace;
  color: var(--app-text);
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.crop-modal-close {
  width: 26px;
  height: 26px;
  border-radius: 6px;
  border: 1px solid var(--app-border-2);
  background: transparent;
  color: var(--app-text-dim);
  font-size: 14px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.crop-stage-wrap {
  padding: 24px;
  background: var(--app-panel-2);
  display: flex;
  align-items: center;
  justify-content: center;
}

.crop-stage {
  position: relative;
  cursor: crosshair;
  user-select: none;
  flex-shrink: 0;
}

.crop-img {
  display: block;
  width: 100%;
  height: 100%;
}

.crop-dim {
  position: absolute;
  background: rgba(0, 0, 0, 0.48);
  pointer-events: none;
}

.crop-box {
  position: absolute;
  border: 1.5px solid rgba(255, 255, 255, 0.9);
  box-sizing: border-box;
  cursor: move;
}

.thirds-h,
.thirds-v {
  position: absolute;
  background: rgba(255, 255, 255, 0.25);
  pointer-events: none;
}

.thirds-h {
  left: 0;
  right: 0;
  height: 1px;
  transform: translateY(-50%);
}

.thirds-v {
  top: 0;
  bottom: 0;
  width: 1px;
  transform: translateX(-50%);
}

.crop-handle {
  position: absolute;
  width: 10px;
  height: 10px;
  background: white;
  border-radius: 2px;
  border: 1px solid rgba(0, 0, 0, 0.25);
}

.crop-handle.tl { top: -5px; left: -5px; cursor: nw-resize; }
.crop-handle.tr { top: -5px; right: -5px; cursor: ne-resize; }
.crop-handle.bl { bottom: -5px; left: -5px; cursor: sw-resize; }
.crop-handle.br { bottom: -5px; right: -5px; cursor: se-resize; }

.crop-modal-footer {
  padding: 16px 20px;
  border-top: 1px solid var(--app-border);
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}

.crop-skip-btn {
  padding: 9px 16px;
  border-radius: 8px;
  background: transparent;
  border: 1px solid var(--app-border-2);
  color: var(--app-text-dim);
  font-family: 'Geist Mono', monospace;
  font-size: 11px;
  cursor: pointer;
  transition: border-color 0.1s, color 0.1s;
}

.crop-skip-btn:hover {
  border-color: var(--app-text-dim);
  color: var(--app-text);
}

.crop-apply-btn {
  padding: 9px 16px;
  border-radius: 8px;
  background: var(--app-accent);
  border: none;
  color: var(--app-accent-text);
  font-family: 'Geist Mono', monospace;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.04em;
  cursor: pointer;
}
</style>
