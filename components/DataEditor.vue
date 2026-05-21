<template>
  <div class="data-editor">
    <!-- Tabs -->
    <div class="de-tabs">
      <button class="de-tab" :class="{ active: tab === 'json' }" @click="tab = 'json'">JSON</button>
      <button class="de-tab" :class="{ active: tab === 'csv' }" @click="tab = 'csv'">CSV / TSV</button>
    </div>

    <!-- JSON mode -->
    <template v-if="tab === 'json'">
      <textarea
        v-model="jsonText"
        class="data-textarea"
        :class="{ error: !!jsonErr }"
        spellcheck="false"
        @blur="applyJson"
      />
      <div class="data-status" :class="{ error: !!jsonErr }">
        <span>{{ jsonErr || 'syntax ok — applies on blur' }}</span>
        <button class="apply-btn" @click="applyJson">apply now</button>
      </div>
    </template>

    <!-- CSV / TSV mode -->
    <template v-else>
      <textarea
        v-model="csvText"
        class="data-textarea"
        :class="{ error: !!csvErr }"
        spellcheck="false"
        :placeholder="csvPlaceholder"
        @input="onCsvInput"
      />
      <div class="data-status" :class="{ error: !!csvErr }">
        <span>{{ csvStatusMsg }}</span>
        <button class="apply-btn" :disabled="!csvParsed" @click="applyCsv">apply</button>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import type { ChartData, SeriesEntry } from '~/composables/useFigureState'

const props = defineProps<{ dataText: string }>()
const emit = defineEmits<{ apply: [data: ChartData, text: string] }>()

// ── shared ────────────────────────────────────────────────────────────────────

const tab = ref<'json' | 'csv'>('json')

// ── JSON mode ─────────────────────────────────────────────────────────────────

const jsonText = ref(props.dataText)
const jsonErr = ref<string | null>(null)

watch(() => props.dataText, (v) => { jsonText.value = v })

function applyJson() {
  try {
    const parsed = JSON.parse(jsonText.value) as ChartData
    jsonErr.value = null
    emit('apply', parsed, jsonText.value)
  } catch (e) {
    jsonErr.value = (e as Error).message
  }
}

// ── CSV / TSV mode ────────────────────────────────────────────────────────────

const csvText = ref('')
const csvErr = ref<string | null>(null)
const csvParsed = ref<ChartData | null>(null)

const csvPlaceholder = `Paste CSV or TSV — header row required\nAppend _err/_sd/_sem to a column to add error bars\n\nMethod\tF1\tF1_err\nBaseline\t0.42\t0.05\nMethod A\t0.58\t0.03\nOurs\t0.84\t0.04`

const csvStatusMsg = computed(() => {
  if (csvErr.value) return csvErr.value
  if (csvParsed.value) {
    const rows = csvParsed.value.categories?.length ?? 0
    const s = csvParsed.value.series.length
    const hasErr = csvParsed.value.series.some(se => se.errors?.length)
    const errPart = hasErr ? ' · ± errors' : ''
    return `${rows} row${rows !== 1 ? 's' : ''} · ${s} series${errPart} — click apply`
  }
  return 'paste CSV or TSV above'
})

const ERR_COL_RE = /[_\s]*(err(?:or)?|sd|sem|ci|std)$/i

function parseTable(raw: string): ChartData | null {
  const lines = raw.trim().split(/\r?\n/).filter(l => l.trim())
  if (lines.length < 2) return null

  const delim = lines[0].includes('\t') ? '\t' : ','
  const split = (line: string) =>
    line.split(delim).map(v => v.trim().replace(/^["']|["']$/g, ''))

  const headers = split(lines[0])
  if (headers.length < 2) return null

  const rows = lines.slice(1).map(split)
  const categories = rows.map(r => r[0] ?? '')
  const colHeaders = headers.slice(1) // series column headers (0-indexed, offset +1 in rows)

  const isErrCol = colHeaders.map(h => ERR_COL_RE.test(h))

  // Map series name → error col index (1-based in row)
  const errColForSeries: Record<string, number> = {}
  colHeaders.forEach((h, ci) => {
    if (!isErrCol[ci]) return
    const base = h.replace(ERR_COL_RE, '').toLowerCase()
    const baseColIdx = colHeaders.findIndex((bh, bci) => !isErrCol[bci] && bh.toLowerCase() === base)
    if (baseColIdx !== -1) errColForSeries[colHeaders[baseColIdx]] = ci + 1
  })

  const series: SeriesEntry[] = colHeaders
    .map((name, ci) => ({ name, ci }))
    .filter(({ ci }) => !isErrCol[ci])
    .map(({ name, ci }) => {
      const colIdx = ci + 1
      const values = rows.map(r => { const v = parseFloat(r[colIdx]); return isNaN(v) ? 0 : v })
      const errIdx = errColForSeries[name]
      if (errIdx !== undefined) {
        const errors = rows.map(r => { const v = parseFloat(r[errIdx]); return isNaN(v) ? 0 : Math.abs(v) })
        return { name, values, errors } as SeriesEntry
      }
      return { name, values } as SeriesEntry
    })

  if (series.length === 0) return null

  return { xLabel: headers[0] || 'Category', yLabel: series[0]?.name || 'Value', categories, series }
}

function onCsvInput() {
  csvErr.value = null
  csvParsed.value = null
  if (!csvText.value.trim()) return
  try {
    const result = parseTable(csvText.value)
    if (!result) {
      csvErr.value = 'need at least 2 columns and 1 data row'
      return
    }
    csvParsed.value = result
  } catch (e) {
    csvErr.value = (e as Error).message
  }
}

function applyCsv() {
  if (!csvParsed.value) return
  const jsonStr = JSON.stringify(csvParsed.value, null, 2)
  emit('apply', csvParsed.value, jsonStr)
  // Mirror result to JSON tab so the user can inspect/tweak it
  jsonText.value = jsonStr
  jsonErr.value = null
}
</script>

<style scoped>
.data-editor {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.de-tabs {
  display: flex;
  gap: 2px;
  margin-bottom: 8px;
}

.de-tab {
  padding: 4px 10px;
  border-radius: 6px;
  background: transparent;
  border: 1px solid transparent;
  color: var(--app-text-faint);
  font-size: 10px;
  font-family: 'Geist Mono', monospace;
  letter-spacing: 0.04em;
  cursor: pointer;
  transition: all 0.1s;
}

.de-tab.active {
  background: var(--app-panel-2);
  border-color: var(--app-border);
  color: var(--app-text);
}

.data-textarea {
  width: 100%;
  min-height: 180px;
  padding: 10px;
  background: var(--app-panel-2);
  border: 1px solid var(--app-border);
  border-radius: 8px;
  color: var(--app-text);
  font-size: 11px;
  font-family: 'Geist Mono', monospace;
  line-height: 1.55;
  outline: none;
  resize: vertical;
}

.data-textarea.error {
  border-color: #cc4444;
}

.data-textarea::placeholder {
  color: var(--app-text-faint);
  opacity: 0.6;
}

.data-status {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 6px;
  font-size: 10px;
  color: var(--app-text-faint);
  font-family: 'Geist Mono', monospace;
}

.data-status.error {
  color: #e07a7a;
}

.apply-btn {
  background: transparent;
  border: none;
  color: var(--app-text-dim);
  font-size: 10px;
  font-family: 'Geist Mono', monospace;
  cursor: pointer;
  flex-shrink: 0;
}

.apply-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}
</style>
