<template>
  <div class="panel">
    <div class="panel-scroll">
      <!-- SOURCE -->
      <UiSection title="Source" :default-open="true">
        <UiField label="Mode">
          <UiSegmented
            :model-value="state.mode"
            :options="[{ value: 'chart', label: 'Chart' }, { value: 'image', label: 'Image' }, { value: 'multi', label: 'Multi' }]"
            @update:model-value="set({ mode: $event as FigureState['mode'] })"
          />
        </UiField>

        <template v-if="state.mode === 'chart'">
          <UiField label="Chart type">
            <UiSegmented
              :model-value="state.chartType"
              :options="[{ value: 'barH', label: 'Bar H' }, { value: 'barV', label: 'Bar V' }, { value: 'barGrouped', label: 'Grouped' }]"
              @update:model-value="set({ chartType: $event as FigureState['chartType'] })"
            />
            <div style="height: 6px" />
            <UiSegmented
              :model-value="state.chartType"
              :options="[{ value: 'boxPlot', label: 'Box' }, { value: 'violin', label: 'Violin' }, { value: 'area', label: 'Area' }]"
              @update:model-value="set({ chartType: $event as FigureState['chartType'] })"
            />
            <div style="height: 6px" />
            <UiSegmented
              :model-value="state.chartType"
              :options="[{ value: 'line', label: 'Line' }, { value: 'scatter', label: 'Scatter' }, { value: 'heatmap', label: 'Heatmap' }]"
              @update:model-value="set({ chartType: $event as FigureState['chartType'] })"
            />
          </UiField>
          <UiField label="Data (JSON)" hint="categories + series">
            <DataEditor
              :data-text="state.dataText"
              @apply="(data, text) => set({ data, dataText: text })"
            />
          </UiField>
        </template>

        <template v-if="state.mode === 'image'">
          <ImageUploader :image-url="state.imageUrl" @update:image-url="set({ imageUrl: $event })" />
          <div style="height: 6px" />
          <UiField label="Fit mode">
            <UiSegmented
              :model-value="state.imageObjectFit"
              :options="[{ value: 'cover', label: 'Fill' }, { value: 'contain', label: 'Fit' }]"
              @update:model-value="set({ imageObjectFit: $event as 'cover' | 'contain' })"
            />
          </UiField>
        </template>

        <!-- MULTI-PANEL -->
        <template v-if="state.mode === 'multi'">
          <UiField label="Layout">
            <UiSegmented
              :model-value="state.panelLayout"
              :options="panelLayoutOptions"
              @update:model-value="set({ panelLayout: $event as FigureState['panelLayout'] })"
            />
          </UiField>

          <UiField label="Panels">
            <div class="panel-tabs-row">
              <button
                v-for="(panel, idx) in state.panels"
                :key="panel.id"
                class="panel-tab"
                :class="{ active: idx === activePanelIdx }"
                @click="activePanelIdx = idx"
              >{{ 'abcd'[idx] }}</button>
              <button v-if="state.panels.length < 4" class="panel-tab-add" @click="addPanel" title="Add panel">+</button>
              <button v-if="state.panels.length > 2" class="panel-tab-remove" @click="removePanel" title="Remove selected panel">−</button>
            </div>
          </UiField>

          <template v-if="activePanel">
            <UiField label="Chart type">
              <UiSegmented
                :model-value="activePanel.chartType"
                :options="[{ value: 'barH', label: 'Bar H' }, { value: 'barV', label: 'Bar V' }, { value: 'barGrouped', label: 'Grouped' }]"
                @update:model-value="setPanel(activePanelIdx, { chartType: $event as PanelState['chartType'] })"
              />
              <div style="height: 6px" />
              <UiSegmented
                :model-value="activePanel.chartType"
                :options="[{ value: 'boxPlot', label: 'Box' }, { value: 'violin', label: 'Violin' }, { value: 'area', label: 'Area' }]"
                @update:model-value="setPanel(activePanelIdx, { chartType: $event as PanelState['chartType'] })"
              />
              <div style="height: 6px" />
              <UiSegmented
                :model-value="activePanel.chartType"
                :options="[{ value: 'line', label: 'Line' }, { value: 'scatter', label: 'Scatter' }, { value: 'heatmap', label: 'Heatmap' }]"
                @update:model-value="setPanel(activePanelIdx, { chartType: $event as PanelState['chartType'] })"
              />
            </UiField>
            <UiField label="Panel title" hint="shown inside the panel">
              <UiTextInput
                :model-value="activePanel.title"
                placeholder="Optional label after (a)"
                @update:model-value="setPanel(activePanelIdx, { title: $event })"
              />
            </UiField>
            <UiField label="Data (JSON)" hint="categories + series">
              <DataEditor
                :data-text="activePanel.dataText"
                @apply="(data, text) => setPanel(activePanelIdx, { data, dataText: text })"
              />
            </UiField>
          </template>
        </template>
      </UiSection>

      <!-- TEXT -->
      <UiSection title="Text">
        <UiField label="Title">
          <UiTextInput :model-value="state.title" placeholder="Figure title" @update:model-value="set({ title: $event })" />
        </UiField>
        <UiField label="Subtitle">
          <UiTextInput :model-value="state.subtitle" placeholder="Optional subtitle" @update:model-value="set({ subtitle: $event })" />
        </UiField>
        <UiField label="Caption" hint="below the frame">
          <UiTextInput :model-value="state.caption" placeholder="Figure 1: …" @update:model-value="set({ caption: $event })" />
        </UiField>
        <UiField label="X axis label">
          <UiTextInput :model-value="state.xLabel" @update:model-value="set({ xLabel: $event })" />
        </UiField>
        <UiField label="Y axis label">
          <UiTextInput :model-value="state.yLabel" @update:model-value="set({ yLabel: $event })" />
        </UiField>
      </UiSection>

      <!-- TYPOGRAPHY -->
      <UiSection title="Typography">
        <UiField label="Title font">
          <UiFontSelect :fonts="fontOptions.display" :model-value="state.titleFont" @update:model-value="set({ titleFont: $event })" />
        </UiField>
        <UiField label="Title size" :row="true">
          <UiSlider :model-value="state.titleSize" :min="20" :max="72" suffix="px" @update:model-value="set({ titleSize: $event })" />
        </UiField>
        <UiField label="Title weight">
          <UiSegmented
            :model-value="state.titleWeight"
            :options="[{ value: 500, label: 'Med' }, { value: 600, label: 'Semi' }, { value: 700, label: 'Bold' }, { value: 800, label: 'Black' }]"
            @update:model-value="set({ titleWeight: $event as number })"
          />
        </UiField>
        <UiField label="Subtitle font">
          <UiFontSelect :fonts="fontOptions.display" :model-value="state.subtitleFont" @update:model-value="set({ subtitleFont: $event })" />
        </UiField>
        <UiField label="Subtitle size" :row="true">
          <UiSlider :model-value="state.subtitleSize" :min="12" :max="40" suffix="px" @update:model-value="set({ subtitleSize: $event })" />
        </UiField>
        <UiField label="Label font" hint="ticks + axis">
          <UiFontSelect :fonts="fontOptions.label" :model-value="state.labelFont" @update:model-value="set({ labelFont: $event })" />
        </UiField>
        <UiField label="Label size" :row="true">
          <UiSlider :model-value="state.labelSize" :min="10" :max="28" suffix="px" @update:model-value="set({ labelSize: $event })" />
        </UiField>
      </UiSection>

      <!-- PALETTE -->
      <UiSection title="Palette">
        <UiField label="Presets">
          <div class="palette-grid">
            <button
              v-for="p in palettes"
              :key="p.id"
              class="palette-card"
              @click="set({ palette: [...p.colors], outerBg: p.outerBg, innerBg: p.innerBg, titleColor: p.titleColor, subtitleColor: p.subtitleColor })"
            >
              <div class="palette-preview" :style="{ background: p.outerBg }">
                <div v-for="(c, ci) in p.colors" :key="ci" class="palette-swatch" :style="{ background: c }" />
              </div>
              <div class="palette-name">
                {{ p.name }}
                <span v-if="p.cbSafe" class="cb-badge">CB</span>
              </div>
            </button>
          </div>
        </UiField>

        <UiField label="Custom palette" :hint="`${state.palette.length} colors`">
          <div class="custom-palette">
            <div v-for="(c, i) in state.palette" :key="i" class="swatch-wrap">
              <input
                type="color"
                :value="c"
                class="swatch-input"
                :style="{ background: c }"
                @input="updatePaletteColor(i, ($event.target as HTMLInputElement).value)"
              />
              <button class="swatch-remove" @click="removePaletteColor(i)">×</button>
            </div>
            <button class="swatch-add" @click="addPaletteColor">+</button>
          </div>
        </UiField>
      </UiSection>

      <!-- FRAME -->
      <UiSection title="Frame">
        <UiField label="Layout" hint="how the figure is composed">
          <UiSegmented
            :model-value="state.layout"
            :options="[{ value: 'compact', label: 'Compact' }, { value: 'standard', label: 'Standard' }]"
            @update:model-value="set({ layout: $event as FigureState['layout'] })"
          />
          <div style="height: 6px" />
          <UiSegmented
            :model-value="state.layout"
            :options="[{ value: 'spacious', label: 'Spacious' }, { value: 'split', label: 'Split' }]"
            @update:model-value="set({ layout: $event as FigureState['layout'] })"
          />
        </UiField>
        <UiField label="Outer background">
          <UiColorPicker :model-value="state.outerBg" @update:model-value="set({ outerBg: $event })" />
        </UiField>
        <UiField label="Inner panel">
          <UiColorPicker :model-value="state.innerBg" @update:model-value="set({ innerBg: $event })" />
        </UiField>
        <UiField label="Frame padding" :row="true">
          <UiSlider :model-value="state.framePadding" :min="20" :max="120" suffix="px" @update:model-value="set({ framePadding: $event })" />
        </UiField>
        <UiField label="Inner radius" :row="true">
          <UiSlider :model-value="state.innerRadius" :min="0" :max="48" suffix="px" @update:model-value="set({ innerRadius: $event })" />
        </UiField>
        <UiField label="Outer radius" :row="true">
          <UiSlider :model-value="state.outerRadius" :min="0" :max="48" suffix="px" @update:model-value="set({ outerRadius: $event })" />
        </UiField>
        <UiField label="Title color">
          <UiColorPicker :model-value="state.titleColor" @update:model-value="set({ titleColor: $event })" />
        </UiField>
        <UiField label="Subtitle color">
          <UiColorPicker :model-value="state.subtitleColor" @update:model-value="set({ subtitleColor: $event })" />
        </UiField>
        <UiField label="Aspect ratio">
          <UiSegmented
            :model-value="state.aspect"
            :options="[{ value: '16:9', label: '16:9' }, { value: '4:3', label: '4:3' }, { value: '1:1', label: '1:1' }, { value: '3:2', label: '3:2' }]"
            @update:model-value="set({ aspect: $event as FigureState['aspect'] })"
          />
        </UiField>
      </UiSection>

      <!-- CHART STYLE -->
      <UiSection v-if="state.mode === 'chart'" title="Chart style">
        <UiField label="Bar radius" :row="true">
          <UiSlider :model-value="state.barRadius" :min="0" :max="32" suffix="px" @update:model-value="set({ barRadius: $event })" />
        </UiField>
        <UiField label="Value labels">
          <UiSegmented
            :model-value="state.showValues ? 'on' : 'off'"
            :options="[{ value: 'on', label: 'Show' }, { value: 'off', label: 'Hide' }]"
            @update:model-value="set({ showValues: $event === 'on' })"
          />
        </UiField>
        <UiField label="Error bars" hint="needs errors in data">
          <UiSegmented
            :model-value="state.showErrors ? 'on' : 'off'"
            :options="[{ value: 'on', label: 'Show' }, { value: 'off', label: 'Hide' }]"
            @update:model-value="set({ showErrors: $event === 'on' })"
          />
        </UiField>
        <UiField label="Bar outline">
          <UiSegmented
            :model-value="state.barStroke ? 'on' : 'off'"
            :options="[{ value: 'on', label: 'Stroke' }, { value: 'off', label: 'None' }]"
            @update:model-value="set({ barStroke: $event === 'on' })"
          />
        </UiField>
        <UiField label="Axis color">
          <UiColorPicker :model-value="state.axisColor" @update:model-value="set({ axisColor: $event })" />
        </UiField>
        <UiField label="Grid color">
          <UiColorPicker :model-value="state.gridColor" @update:model-value="set({ gridColor: $event })" />
        </UiField>
        <UiField label="Y axis scale">
          <UiSegmented
            :model-value="state.logScale ? 'log' : 'linear'"
            :options="[{ value: 'linear', label: 'Linear' }, { value: 'log', label: 'Log₁₀' }]"
            @update:model-value="set({ logScale: $event === 'log' })"
          />
        </UiField>
      </UiSection>

      <!-- REFERENCE LINES -->
      <UiSection v-if="state.mode === 'chart'" title="Reference lines">
        <div v-if="!(state.refLines ?? []).length" class="anno-empty">
          No lines yet — add a threshold or baseline
        </div>
        <div v-for="rl in (state.refLines ?? [])" :key="rl.id" class="anno-item">
          <div class="anno-row">
            <input
              type="number"
              class="ref-value-input"
              :value="rl.value"
              placeholder="y = 0"
              @change="updateRefLine(rl.id, { value: +($event.target as HTMLInputElement).value })"
            />
            <UiTextInput
              :model-value="rl.label"
              placeholder="label"
              @update:model-value="updateRefLine(rl.id, { label: $event })"
            />
            <button class="anno-delete" @click="deleteRefLine(rl.id)">×</button>
          </div>
          <div class="anno-row">
            <UiColorPicker :model-value="rl.color" @update:model-value="updateRefLine(rl.id, { color: $event })" />
          </div>
        </div>
        <button class="add-item-btn" @click="addRefLine">+ add line</button>
      </UiSection>

      <!-- SIGNIFICANCE BRACKETS -->
      <UiSection
        v-if="state.mode === 'chart' && ['barV', 'barH', 'barGrouped'].includes(state.chartType)"
        title="Significance"
      >
        <div v-if="!(state.sigBrackets ?? []).length" class="anno-empty">
          No brackets yet — add pairs of bars to compare
        </div>
        <div v-for="br in (state.sigBrackets ?? [])" :key="br.id" class="sig-item">
          <div class="sig-row">
            <select class="sig-select" :value="br.bar1" @change="updateBracket(br.id, { bar1: +($event.target as HTMLSelectElement).value })">
              <option v-for="(cat, i) in (state.data?.categories ?? [])" :key="i" :value="i">{{ cat }}</option>
            </select>
            <span class="sig-vs">vs</span>
            <select class="sig-select" :value="br.bar2" @change="updateBracket(br.id, { bar2: +($event.target as HTMLSelectElement).value })">
              <option v-for="(cat, i) in (state.data?.categories ?? [])" :key="i" :value="i">{{ cat }}</option>
            </select>
            <button class="anno-delete" @click="deleteBracket(br.id)">×</button>
          </div>
          <div class="sig-row">
            <UiSegmented
              :model-value="br.label"
              :options="[{ value: 'ns', label: 'ns' }, { value: '*', label: '*' }, { value: '**', label: '**' }, { value: '***', label: '***' }, { value: '****', label: '****' }]"
              @update:model-value="updateBracket(br.id, { label: $event as SigBracket['label'] })"
            />
          </div>
        </div>
        <button class="add-item-btn" @click="addBracket">+ add bracket</button>
      </UiSection>

      <!-- ANNOTATIONS -->
      <UiSection title="Annotations">
        <div v-if="(state.annotations ?? []).length === 0" class="anno-empty">
          No labels yet — click below to add one
        </div>
        <div
          v-for="ann in (state.annotations ?? [])"
          :key="ann.id"
          class="anno-item"
        >
          <div class="anno-row">
            <UiTextInput
              :model-value="ann.text"
              placeholder="Label text"
              @update:model-value="updateAnnotation(ann.id, { text: $event })"
            />
            <button class="anno-delete" @click="deleteAnnotation(ann.id)">×</button>
          </div>
          <div class="anno-row">
            <UiSegmented
              :model-value="ann.fontSize"
              :options="[{ value: 20, label: 'S' }, { value: 28, label: 'M' }, { value: 36, label: 'L' }, { value: 48, label: 'XL' }]"
              @update:model-value="updateAnnotation(ann.id, { fontSize: $event as number })"
            />
            <UiSegmented
              :model-value="ann.fontWeight"
              :options="[{ value: 400, label: 'Reg' }, { value: 600, label: 'Semi' }, { value: 700, label: 'Bold' }]"
              @update:model-value="updateAnnotation(ann.id, { fontWeight: $event as 400 | 600 | 700 })"
            />
          </div>
          <div class="anno-row">
            <UiColorPicker
              :model-value="ann.color"
              @update:model-value="updateAnnotation(ann.id, { color: $event })"
            />
          </div>
        </div>
        <button class="add-item-btn" @click="addAnnotation">+ add label</button>
      </UiSection>

      <!-- EXPORT -->
      <UiSection title="Export">
        <UiField label="PNG / JPG quality" :hint="state.exportScale + '× pixel ratio'">
          <UiSegmented
            :model-value="state.exportScale"
            :options="[{ value: 1, label: '1×' }, { value: 2, label: '2×' }, { value: 3, label: '3×' }, { value: 4, label: '4×' }]"
            @update:model-value="set({ exportScale: $event as 1 | 2 | 3 | 4 })"
          />
          <div class="export-quality-hint">
            {{ qualityHint }}
          </div>
        </UiField>
        <UiField label="Format">
          <div class="format-grid">
            <button
              v-for="f in formats"
              :key="f.v"
              class="format-card"
              :class="{ active: state.exportFormat === f.v }"
              @click="set({ exportFormat: f.v as FigureState['exportFormat'] })"
            >
              <div class="format-label" :class="{ active: state.exportFormat === f.v }">{{ f.label }}</div>
              <div class="format-sub">{{ f.sub }}</div>
            </button>
          </div>
        </UiField>
      </UiSection>
    </div>

    <!-- Bottom action bar -->
    <div class="panel-actions">
      <button class="reset-btn" @click="$emit('reset')">Reset</button>
      <button class="copy-btn" @click="$emit('copy')" title="Copy as PNG to clipboard">⎘</button>
      <button class="export-btn" @click="$emit('export', state.exportFormat)">
        <span>Export</span>
        <span class="export-meta">
          · {{ (state.exportFormat || 'png').toUpperCase() }}
          {{ state.exportFormat !== 'svg' ? ' @ ' + state.exportScale + '×' : '' }}
        </span>
        <span>↓</span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { FigureState, Palette, PanelState, Annotation, SigBracket, RefLine } from '~/composables/useFigureState'
import { FONT_OPTIONS, ASPECT_MAP, makeDefaultPanel } from '~/composables/useFigureState'

const props = defineProps<{
  state: FigureState
  palettes: Palette[]
}>()

const emit = defineEmits<{
  'update:state': [patch: Partial<FigureState>]
  export: [format: string]
  copy: []
  reset: []
}>()

const fontOptions = FONT_OPTIONS

function set(patch: Partial<FigureState>) {
  emit('update:state', patch)
}

function updatePaletteColor(i: number, color: string) {
  const p = [...props.state.palette]
  p[i] = color
  set({ palette: p })
}

function removePaletteColor(i: number) {
  const p = props.state.palette.filter((_, idx) => idx !== i)
  if (p.length >= 1) set({ palette: p })
}

function addPaletteColor() {
  set({ palette: [...props.state.palette, '#888888'] })
}

// ── annotations ───────────────────────────────────────────────────────────────

function addAnnotation() {
  const ar = ASPECT_MAP[props.state.aspect] ?? (16 / 9)
  const figH = Math.round(1600 / ar)
  const ann: Annotation = {
    id: Date.now().toString(),
    x: 800,
    y: figH / 2,
    text: 'Label',
    fontSize: 28,
    color: props.state.titleColor,
    fontWeight: 600,
  }
  set({ annotations: [...(props.state.annotations ?? []), ann] })
}

function updateAnnotation(id: string, patch: Partial<Annotation>) {
  const updated = (props.state.annotations ?? []).map(a => a.id === id ? { ...a, ...patch } : a)
  set({ annotations: updated })
}

function deleteAnnotation(id: string) {
  set({ annotations: (props.state.annotations ?? []).filter(a => a.id !== id) })
}

// ── reference lines ───────────────────────────────────────────────────────────

function addRefLine() {
  const rl: RefLine = {
    id: Date.now().toString(),
    value: 0,
    label: '',
    color: '#cc4444',
  }
  set({ refLines: [...(props.state.refLines ?? []), rl] })
}

function updateRefLine(id: string, patch: Partial<RefLine>) {
  const updated = (props.state.refLines ?? []).map(r => r.id === id ? { ...r, ...patch } : r)
  set({ refLines: updated })
}

function deleteRefLine(id: string) {
  set({ refLines: (props.state.refLines ?? []).filter(r => r.id !== id) })
}

// ── significance brackets ─────────────────────────────────────────────────────

function addBracket() {
  const cats = props.state.data?.categories ?? []
  const br: SigBracket = {
    id: Date.now().toString(),
    bar1: 0,
    bar2: Math.min(1, cats.length - 1),
    label: '*',
  }
  set({ sigBrackets: [...(props.state.sigBrackets ?? []), br] })
}

function updateBracket(id: string, patch: Partial<SigBracket>) {
  const updated = (props.state.sigBrackets ?? []).map(b => b.id === id ? { ...b, ...patch } : b)
  set({ sigBrackets: updated })
}

function deleteBracket(id: string) {
  set({ sigBrackets: (props.state.sigBrackets ?? []).filter(b => b.id !== id) })
}

// ── multi-panel ───────────────────────────────────────────────────────────────
const activePanelIdx = ref(0)
const activePanel = computed(() => props.state.panels?.[activePanelIdx.value] ?? null)

const panelLayoutOptions = computed(() => {
  const n = props.state.panels?.length ?? 2
  if (n <= 2) return [{ value: '1x2', label: '1×2' }, { value: '2x1', label: '2×1' }]
  if (n === 3) return [{ value: '1x3', label: '1×3' }, { value: '3x1', label: '3×1' }]
  return [{ value: '2x2', label: '2×2' }]
})

function setPanel(idx: number, patch: Partial<PanelState>) {
  const updated = [...(props.state.panels ?? [])]
  updated[idx] = { ...updated[idx], ...patch }
  set({ panels: updated })
}

function addPanel() {
  const panels = props.state.panels ?? []
  const id = Date.now().toString()
  const types: PanelState['chartType'][] = ['barH', 'line', 'barGrouped', 'scatter', 'barV']
  const newPanel = makeDefaultPanel(id, types[panels.length % types.length])
  const newPanels = [...panels, newPanel]
  const layoutMap: Record<number, FigureState['panelLayout']> = { 2: '1x2', 3: '1x3', 4: '2x2' }
  set({ panels: newPanels, panelLayout: layoutMap[newPanels.length] ?? '1x2' })
  activePanelIdx.value = newPanels.length - 1
}

function removePanel() {
  const panels = props.state.panels ?? []
  if (panels.length <= 2) return
  const idx = activePanelIdx.value
  const newPanels = panels.filter((_, i) => i !== idx)
  const layoutMap: Record<number, FigureState['panelLayout']> = { 2: '1x2', 3: '1x3', 4: '2x2' }
  activePanelIdx.value = Math.min(idx, newPanels.length - 1)
  set({ panels: newPanels, panelLayout: layoutMap[newPanels.length] ?? '1x2' })
}

const qualityHint = computed(() => {
  const hints: Record<number, string> = {
    1: 'screen — small files',
    2: 'retina — good for slides + web',
    3: 'high quality — recommended for print',
    4: 'ultra — large files, journal-ready',
  }
  return hints[props.state.exportScale] || ''
})

const formats = [
  { v: 'png', label: 'PNG', sub: 'raster · α' },
  { v: 'jpeg', label: 'JPEG', sub: 'raster · small' },
  { v: 'svg', label: 'SVG', sub: 'vector · ∞' },
]
</script>

<style scoped>
.panel {
  width: 360px;
  height: 100%;
  background: var(--app-panel);
  border-left: 1px solid var(--app-border);
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
}

.panel-scroll {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
}

.palette-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.palette-card {
  padding: 10px;
  border-radius: 10px;
  background: var(--app-panel-2);
  border: 1px solid var(--app-border);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: stretch;
}

.palette-preview {
  display: flex;
  border-radius: 6px;
  overflow: hidden;
  height: 24px;
  padding: 3px;
  gap: 2px;
}

.palette-swatch {
  flex: 1;
  border-radius: 3px;
}

.palette-name {
  font-size: 11px;
  color: var(--app-text-dim);
  text-align: left;
  font-family: 'Geist Mono', monospace;
  letter-spacing: 0.02em;
  display: flex;
  align-items: center;
  gap: 5px;
}

.cb-badge {
  font-size: 8px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: #648FFF;
  background: rgba(100, 143, 255, 0.12);
  border: 1px solid rgba(100, 143, 255, 0.3);
  border-radius: 3px;
  padding: 1px 4px;
  line-height: 1.4;
  flex-shrink: 0;
}

.custom-palette {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.swatch-wrap {
  position: relative;
}

.swatch-input {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  border: 1px solid var(--app-border-2);
  cursor: pointer;
  padding: 0;
  appearance: none;
}

.swatch-input::-webkit-color-swatch-wrapper {
  padding: 0;
}

.swatch-input::-webkit-color-swatch {
  border: none;
  border-radius: 7px;
}

.swatch-remove {
  position: absolute;
  top: -6px;
  right: -6px;
  width: 16px;
  height: 16px;
  border-radius: 8px;
  background: var(--app-panel);
  border: 1px solid var(--app-border-2);
  color: var(--app-text-dim);
  font-size: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
}

.swatch-add {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background: transparent;
  border: 1px dashed var(--app-border-2);
  color: var(--app-text-dim);
  font-size: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.export-quality-hint {
  margin-top: 8px;
  font-size: 10px;
  font-family: 'Geist Mono', monospace;
  color: var(--app-text-faint);
  line-height: 1.5;
}

.format-grid {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 6px;
}

.format-card {
  padding: 10px 6px;
  border-radius: 8px;
  background: var(--app-panel-2);
  border: 1px solid var(--app-border);
  font-size: 11px;
  font-family: 'Geist Mono', monospace;
  color: var(--app-text-dim);
  cursor: pointer;
  text-align: left;
}

.format-card.active {
  background: var(--app-accent);
  border-color: var(--app-accent);
  color: var(--app-accent-text);
}

.format-label {
  font-weight: 700;
  color: var(--app-text);
}

.format-label.active {
  color: var(--app-accent-text);
}

.format-sub {
  margin-top: 2px;
  font-size: 9px;
  opacity: 0.7;
}

.panel-actions {
  padding: 16px;
  border-top: 1px solid var(--app-border);
  display: flex;
  gap: 8px;
  background: var(--app-panel);
}

.reset-btn {
  padding: 10px 14px;
  border-radius: 8px;
  background: transparent;
  border: 1px solid var(--app-border-2);
  color: var(--app-text-dim);
  font-size: 12px;
  font-weight: 500;
  font-family: 'Geist Mono', monospace;
  letter-spacing: 0.02em;
  cursor: pointer;
}

.copy-btn {
  padding: 10px 12px;
  border-radius: 8px;
  background: transparent;
  border: 1px solid var(--app-border-2);
  color: var(--app-text-dim);
  font-size: 14px;
  cursor: pointer;
  transition: border-color 0.12s, color 0.12s;
}

.copy-btn:hover {
  border-color: var(--app-accent);
  color: var(--app-accent);
}

.ref-value-input {
  width: 72px;
  flex-shrink: 0;
  padding: 6px 10px;
  background: var(--app-panel-2);
  border: 1px solid var(--app-border);
  border-radius: 6px;
  color: var(--app-text);
  font-size: 12px;
  font-family: 'Geist Mono', monospace;
  outline: none;
}

.ref-value-input:focus {
  border-color: var(--app-accent);
}

.export-btn {
  flex: 1;
  padding: 11px 14px;
  border-radius: 8px;
  background: var(--app-accent);
  border: none;
  color: var(--app-accent-text);
  font-size: 12px;
  font-weight: 700;
  font-family: 'Geist Mono', monospace;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  box-shadow: 0 1px 0 rgba(0, 0, 0, 0.05), 0 2px 8px rgba(0, 0, 0, 0.12);
}

.export-meta {
  opacity: 0.75;
  font-size: 10px;
}

.anno-empty {
  font-size: 11px;
  color: var(--app-text-faint);
  font-family: 'Geist Mono', monospace;
  padding: 4px 0 8px;
}

.add-item-btn {
  width: 100%;
  padding: 7px 12px;
  margin-top: 4px;
  background: transparent;
  border: 1px dashed var(--app-border-2);
  border-radius: 8px;
  color: var(--app-text-dim);
  font-size: 11px;
  font-weight: 500;
  font-family: 'Geist Mono', monospace;
  letter-spacing: 0.03em;
  text-align: center;
  cursor: pointer;
  transition: border-color 0.12s, color 0.12s;
}

.add-item-btn:hover {
  border-color: var(--app-accent);
  color: var(--app-accent);
}

.anno-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 0;
  border-top: 1px solid var(--app-border);
}

.anno-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.anno-delete {
  flex-shrink: 0;
  width: 26px;
  height: 26px;
  border-radius: 6px;
  background: transparent;
  border: 1px solid var(--app-border-2);
  color: var(--app-text-faint);
  font-size: 14px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  transition: border-color 0.1s, color 0.1s;
}

.anno-delete:hover {
  border-color: #cc4444;
  color: #cc4444;
}

.sig-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px 0;
  border-top: 1px solid var(--app-border);
}

.sig-row {
  display: flex;
  align-items: center;
  gap: 6px;
}

.sig-vs {
  font-size: 10px;
  font-family: 'Geist Mono', monospace;
  color: var(--app-text-faint);
  flex-shrink: 0;
}

.sig-select {
  flex: 1;
  min-width: 0;
  padding: 6px 8px;
  border-radius: 7px;
  border: 1px solid var(--app-border);
  background: var(--app-panel-2);
  color: var(--app-text);
  font-size: 11px;
  font-family: 'Geist Mono', monospace;
  cursor: pointer;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M0 0l5 6 5-6z' fill='%23888'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 8px center;
  padding-right: 24px;
}

.panel-tabs-row {
  display: flex;
  gap: 4px;
  align-items: center;
}

.panel-tab {
  width: 30px;
  height: 26px;
  border-radius: 6px;
  border: 1px solid var(--app-border);
  background: var(--app-panel-2);
  color: var(--app-text-dim);
  font-size: 11px;
  font-weight: 600;
  font-family: 'Geist Mono', monospace;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.1s;
}

.panel-tab.active {
  background: var(--app-accent);
  border-color: var(--app-accent);
  color: var(--app-accent-text);
}

.panel-tab-add,
.panel-tab-remove {
  width: 26px;
  height: 26px;
  border-radius: 6px;
  border: 1px dashed var(--app-border-2);
  background: transparent;
  color: var(--app-text-faint);
  font-size: 14px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.panel-tab-add:hover {
  border-color: var(--app-accent);
  color: var(--app-accent);
}

.panel-tab-remove {
  margin-left: auto;
  border-style: solid;
}

.panel-tab-remove:hover {
  border-color: #cc4444;
  color: #cc4444;
}
</style>
