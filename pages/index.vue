<template>
  <div class="app-shell">
    <AppSidebar
      :theme="theme"
      :projects="projects"
      :active-project-idx="activeProjectIdx"
      :figures="figures"
      :active-figure-idx="activeFigureIdx"
      @load-example="applyExample"
      @add-project="addProject"
      @switch-project="switchProject"
      @delete-project="deleteProject"
      @add-figure="addFigure"
      @switch-figure="switchFigure"
      @duplicate-figure="duplicateFigure"
      @delete-figure="deleteFigure"
    />

    <AppWorkspace
      ref="workspaceRef"
      :state="state"
      :theme="theme"
      :project-name="projectName"
      :can-undo="canUndo"
      :can-redo="canRedo"
      :cb-mode="cbMode"
      @update:state="set"
      @update:project-name="setProjectName($event)"
      @toggle-theme="toggleTheme"
      @open-preview="fullscreen = true"
      @undo="undo"
      @redo="redo"
      @update:cb-mode="cbMode = $event"
    />

    <ControlPanel
      :state="state"
      :palettes="PALETTES"
      @update:state="set"
      @export="onExport"
      @copy="onCopy"
      @reset="reset"
    />

    <FullscreenPreview
      v-if="fullscreen"
      :state="state"
      :theme="theme"
      :cb-mode="cbMode"
      @close="fullscreen = false"
      @export="onExport"
    />

  </div>
</template>

<script setup lang="ts">
import { PALETTES } from '~/composables/useFigureState'
import type { FigureState } from '~/composables/useFigureState'

const {
  state,
  theme,
  projects,
  activeProjectIdx,
  projectName,
  figures,
  activeFigureIdx,
  fullscreen,
  canUndo,
  canRedo,
  undo,
  redo,
  set,
  setTheme,
  setProjectName,
  reset,
  applyExample,
  persistAll,
  addProject,
  switchProject,
  deleteProject,
  addFigure,
  switchFigure,
  renameFigure,
  duplicateFigure,
  deleteFigure,
} = useFigureState()

// Apply theme on mount + keyboard shortcuts
onMounted(() => {
  document.documentElement.dataset.theme = theme.value
  window.addEventListener('keydown', onKeydown)
})
onUnmounted(() => window.removeEventListener('keydown', onKeydown))

function onKeydown(e: KeyboardEvent) {
  const mod = e.metaKey || e.ctrlKey
  if (!mod) return
  if (e.key === 'z' && !e.shiftKey) { e.preventDefault(); undo() }
  if (e.key === 'z' && e.shiftKey) { e.preventDefault(); redo() }
  if (e.key === 'y') { e.preventDefault(); redo() }
}

// Keep the sidebar figure name in sync with the figure's title
watch(
  () => state.value.title,
  (title) => { renameFigure(activeFigureIdx.value, title || 'Untitled figure') }
)

// Thumbnail capture — debounced 1.5s after any state change
let _thumbTimer: ReturnType<typeof setTimeout> | null = null

async function captureThumbnail() {
  const el = workspaceRef.value?.getFigureEl()
  if (!el) return
  const idx = activeFigureIdx.value
  try {
    const { toPng } = await import('html-to-image')
    const dataUrl = await toPng(el, { pixelRatio: 0.1 })
    const updated = [...figures.value]
    if (!updated[idx]) return
    updated[idx] = { ...updated[idx], thumbnail: dataUrl }
    figures.value = updated
  } catch (_e) {}
}

watch(state, () => {
  if (_thumbTimer) clearTimeout(_thumbTimer)
  _thumbTimer = setTimeout(captureThumbnail, 1500)
}, { deep: true })

// Debounced auto-save on any meaningful state change
let _saveTimer: ReturnType<typeof setTimeout> | null = null
function scheduleSave() {
  if (_saveTimer) clearTimeout(_saveTimer)
  _saveTimer = setTimeout(persistAll, 500)
}
watch([state, figures, projects, activeFigureIdx, activeProjectIdx], scheduleSave, { deep: true })

// Safety save on page unload
if (import.meta.client) {
  window.addEventListener('beforeunload', persistAll)
  onUnmounted(() => window.removeEventListener('beforeunload', persistAll))
}

function toggleTheme() {
  setTheme(theme.value === 'light' ? 'dark' : 'light')
}

const cbMode = ref<'' | 'deut' | 'prot' | 'trit' | 'achrom'>('')

const workspaceRef = ref<{ getFigureEl: () => HTMLElement | null } | null>(null)

async function onCopy() {
  const figureEl = workspaceRef.value?.getFigureEl()
  if (!figureEl) return
  try {
    const { toPng } = await import('html-to-image')
    const noHandles = (node: HTMLElement) => !node.classList?.contains('anno-handle')
    const dataUrl = await toPng(figureEl, {
      pixelRatio: state.value.exportScale,
      backgroundColor: state.value.outerBg,
      filter: noHandles,
    })
    const res = await fetch(dataUrl)
    const blob = await res.blob()
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
  } catch (e) {
    alert('Copy failed: ' + (e as Error).message)
  }
}

async function onExport(format: string) {
  const figureEl = workspaceRef.value?.getFigureEl()
  if (!figureEl) {
    alert('Could not find figure element to export.')
    return
  }

  try {
    const htmlToImage = await import('html-to-image')
    const filename = (state.value.title || 'figure').replace(/[^a-z0-9\-_]+/gi, '_')

    const trigger = (dataUrl: string, ext: string) => {
      const a = document.createElement('a')
      a.href = dataUrl
      a.download =
        filename +
        (ext === 'png' || ext === 'jpg' ? '@' + state.value.exportScale + 'x' : '') +
        '.' +
        ext
      a.click()
    }

    const noHandles = (node: HTMLElement) => !node.classList?.contains('anno-handle')

    if (format === 'svg') {
      const dataUrl = await htmlToImage.toSvg(figureEl, {
        backgroundColor: state.value.outerBg,
        filter: noHandles,
      })
      trigger(dataUrl, 'svg')
    } else if (format === 'jpeg') {
      const dataUrl = await htmlToImage.toJpeg(figureEl, {
        pixelRatio: state.value.exportScale,
        backgroundColor: state.value.outerBg,
        quality: 0.95,
        filter: noHandles,
      })
      trigger(dataUrl, 'jpg')
    } else {
      const dataUrl = await htmlToImage.toPng(figureEl, {
        pixelRatio: state.value.exportScale,
        backgroundColor: state.value.outerBg,
        filter: noHandles,
      })
      trigger(dataUrl, 'png')
    }
  } catch (e) {
    alert('Export failed: ' + (e as Error).message)
  }
}
</script>

<style scoped>
.app-shell {
  display: flex;
  height: 100vh;
  background: var(--app-bg);
  overflow: hidden;
}
</style>
