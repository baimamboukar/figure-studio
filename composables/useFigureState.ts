export interface SeriesEntry {
  name: string
  values?: number[]
  errors?: number[]
  points?: [number, number][]
}

export interface ChartData {
  xLabel: string
  yLabel: string
  categories?: string[]
  series: SeriesEntry[]
}

export interface Annotation {
  id: string
  x: number
  y: number
  text: string
  fontSize: number
  color: string
  fontWeight: 400 | 600 | 700
}

export interface SigBracket {
  id: string
  bar1: number
  bar2: number
  label: 'ns' | '*' | '**' | '***' | '****'
}

export interface FigureState {
  mode: 'chart' | 'image' | 'multi'
  panels: PanelState[]
  panelLayout: '1x2' | '2x1' | '1x3' | '3x1' | '2x2'
  chartType: 'barH' | 'barV' | 'barGrouped' | 'line' | 'scatter'
  layout: 'compact' | 'standard' | 'spacious' | 'split'
  exportScale: 1 | 2 | 3 | 4
  exportFormat: 'png' | 'jpeg' | 'svg'
  data: ChartData
  dataText: string
  imageUrl: string | null

  title: string
  subtitle: string
  caption: string
  xLabel: string
  yLabel: string

  titleFont: string
  titleSize: number
  titleWeight: number
  subtitleFont: string
  subtitleSize: number
  labelFont: string
  labelSize: number

  outerBg: string
  innerBg: string
  titleColor: string
  subtitleColor: string
  framePadding: number
  innerRadius: number
  outerRadius: number
  aspect: '16:9' | '4:3' | '1:1' | '3:2'

  annotations: Annotation[]
  sigBrackets: SigBracket[]

  palette: string[]
  barRadius: number
  showValues: boolean
  showErrors: boolean
  barStroke: boolean
  axisColor: string
  gridColor: string
}

export interface Palette {
  id: string
  name: string
  colors: string[]
  outerBg: string
  innerBg: string
  titleColor: string
  subtitleColor: string
  cbSafe?: boolean
}

export const PALETTES: Palette[] = [
  {
    id: 'warm-paper',
    name: 'Warm paper',
    colors: ['#e08560', '#b0a4c8', '#7a8a6f', '#d4b169'],
    outerBg: '#ece8df',
    innerBg: '#f5f2eb',
    titleColor: '#1a1a1a',
    subtitleColor: '#8a8a85',
  },
  {
    id: 'cool-mist',
    name: 'Cool mist',
    colors: ['#5a7fb6', '#a3b8d4', '#3d5a7d', '#c9d4e3'],
    outerBg: '#e6ecf2',
    innerBg: '#f4f7fa',
    titleColor: '#1a2330',
    subtitleColor: '#6a7785',
  },
  {
    id: 'graphite',
    name: 'Graphite',
    colors: ['#2a2a2e', '#7a7a82', '#c2c2c8', '#9e9ea6'],
    outerBg: '#e8e8e8',
    innerBg: '#f6f6f6',
    titleColor: '#0a0a0a',
    subtitleColor: '#7a7a7a',
  },
  {
    id: 'sage-clay',
    name: 'Sage & clay',
    colors: ['#8a9a7b', '#c97e5a', '#d6c191', '#5d6e5b'],
    outerBg: '#ebe7dd',
    innerBg: '#f5f1e6',
    titleColor: '#2a2820',
    subtitleColor: '#807a6d',
  },
  {
    id: 'midnight',
    name: 'Midnight',
    colors: ['#e89260', '#6d8fc7', '#b48bd6', '#7fbf9e'],
    outerBg: '#15171c',
    innerBg: '#1f2129',
    titleColor: '#f0ece5',
    subtitleColor: '#8a8a92',
  },
  {
    id: 'carbon',
    name: 'Carbon',
    colors: ['#d9534f', '#5cb85c', '#f0ad4e', '#5bc0de'],
    outerBg: '#0e0e10',
    innerBg: '#181a1d',
    titleColor: '#f0f0f0',
    subtitleColor: '#888888',
  },
  {
    id: 'linen',
    name: 'Linen',
    colors: ['#c46d4d', '#3f6c70', '#d4a83a', '#724e7a'],
    outerBg: '#f1ece0',
    innerBg: '#fbf7ec',
    titleColor: '#1a1a1a',
    subtitleColor: '#807a6d',
  },
  {
    id: 'neon-paper',
    name: 'Neon paper',
    colors: ['#ff5b3a', '#5a3aff', '#ffce3a', '#2ad6a3'],
    outerBg: '#f0f0f0',
    innerBg: '#ffffff',
    titleColor: '#000000',
    subtitleColor: '#666666',
  },
  {
    id: 'wong-light',
    name: 'Wong · light',
    colors: ['#E69F00', '#56B4E9', '#009E73', '#D55E00', '#0072B2', '#CC79A7'],
    outerBg: '#f0ede8',
    innerBg: '#f9f7f4',
    titleColor: '#1a1a1a',
    subtitleColor: '#6a6a65',
    cbSafe: true,
  },
  {
    id: 'wong-dark',
    name: 'Wong · dark',
    colors: ['#E69F00', '#56B4E9', '#009E73', '#D55E00', '#CC79A7', '#F0E442'],
    outerBg: '#161820',
    innerBg: '#1e2028',
    titleColor: '#f0ece5',
    subtitleColor: '#8a8a92',
    cbSafe: true,
  },
  {
    id: 'ibm-design',
    name: 'IBM Design',
    colors: ['#648FFF', '#785EF0', '#DC267F', '#FE6100', '#FFB000'],
    outerBg: '#eaeef4',
    innerBg: '#f5f7fa',
    titleColor: '#161616',
    subtitleColor: '#6f6f6f',
    cbSafe: true,
  },
  {
    id: 'tol-bright',
    name: 'Tol · Bright',
    colors: ['#4477AA', '#EE6677', '#228833', '#CCBB44', '#66CCEE', '#AA3377'],
    outerBg: '#eceff1',
    innerBg: '#f5f7f8',
    titleColor: '#1a1a1a',
    subtitleColor: '#70787f',
    cbSafe: true,
  },
]

export const FONT_OPTIONS = {
  display: [
    'Sora',
    'Space Grotesk',
    'Manrope',
    'Outfit',
    'Fraunces',
    'DM Sans',
  ],
  label: [
    'Geist Mono',
    'IBM Plex Mono',
    'JetBrains Mono',
    'DM Sans',
    'Manrope',
    'Sora',
  ],
}

export interface PanelState {
  id: string
  chartType: 'barH' | 'barV' | 'barGrouped' | 'line' | 'scatter'
  data: ChartData
  dataText: string
  xLabel: string
  yLabel: string
  title: string
}

export const DEFAULT_DATA: ChartData = {
  xLabel: 'Score',
  yLabel: 'Method',
  categories: ['Baseline', 'Method A', 'Method B', 'Method C', 'Ours'],
  series: [{ name: 'F1', values: [0.42, 0.58, 0.61, 0.69, 0.84] }],
}

function makeDefaultPanel(id: string, chartType: PanelState['chartType'] = 'barH'): PanelState {
  return {
    id,
    chartType,
    data: { ...DEFAULT_DATA },
    dataText: JSON.stringify(DEFAULT_DATA, null, 2),
    xLabel: '',
    yLabel: '',
    title: '',
  }
}

export { makeDefaultPanel }

export const DEFAULT_STATE: FigureState = {
  mode: 'chart',
  panels: [makeDefaultPanel('p0', 'barH'), makeDefaultPanel('p1', 'line')],
  panelLayout: '1x2',
  chartType: 'barH',
  layout: 'standard',
  exportScale: 3,
  exportFormat: 'png',
  data: DEFAULT_DATA,
  dataText: JSON.stringify(DEFAULT_DATA, null, 2),
  imageUrl: null,

  title: 'Performance across reasoning benchmarks',
  subtitle: 'Five methods, single-run F1',
  caption:
    'Figure 1. Single-run F1 scores on the reasoning benchmark suite. Higher is better.',
  xLabel: 'F1 Score',
  yLabel: 'Method',

  titleFont: 'Space Grotesk',
  titleSize: 40,
  titleWeight: 700,
  subtitleFont: 'Space Grotesk',
  subtitleSize: 22,
  labelFont: 'Geist Mono',
  labelSize: 16,

  outerBg: '#ece8df',
  innerBg: '#f5f2eb',
  titleColor: '#1a1a1a',
  subtitleColor: '#8a8a85',
  framePadding: 60,
  innerRadius: 16,
  outerRadius: 22,
  aspect: '16:9',

  annotations: [],
  sigBrackets: [],

  palette: ['#e08560', '#b0a4c8', '#7a8a6f', '#d4b169'],
  barRadius: 14,
  showValues: true,
  showErrors: true,
  barStroke: false,
  axisColor: 'rgba(0,0,0,0.55)',
  gridColor: 'rgba(0,0,0,0.08)',
}

export interface Example {
  id: string
  name: string
  desc: string
  icon: string
  patch: Partial<FigureState> & { data: ChartData }
}

export const EXAMPLES: Example[] = [
  {
    id: 'horizontal-bar',
    name: 'Method comparison',
    desc: 'Horizontal bars · single series',
    icon: 'barH',
    patch: {
      mode: 'chart',
      chartType: 'barH',
      title: 'Performance across reasoning benchmarks',
      subtitle: 'Five methods, single-run F1',
      caption:
        'Figure 1. Single-run F1 scores on the reasoning suite. Higher is better.',
      xLabel: 'F1 Score',
      yLabel: 'Method',
      data: {
        xLabel: 'Score',
        yLabel: 'Method',
        categories: ['Baseline', 'Method A', 'Method B', 'Method C', 'Ours'],
        series: [{ name: 'F1', values: [0.42, 0.58, 0.61, 0.69, 0.84] }],
      },
    },
  },
  {
    id: 'grouped-bar',
    name: 'A/B mitigations',
    desc: 'Grouped bars · two conditions',
    icon: 'barGrouped',
    patch: {
      mode: 'chart',
      chartType: 'barGrouped',
      title: 'Mitigation effect across two tasks',
      subtitle: 'Baseline vs. instruction-tuned',
      caption:
        'Figure 2. Effect of direct-instruction mitigation on simulated rates.',
      xLabel: 'Task',
      yLabel: 'Behavior rate',
      data: {
        xLabel: 'Task',
        yLabel: 'Rate',
        categories: ['Task A', 'Task B'],
        series: [
          { name: 'Baseline', values: [0.96, 0.96] },
          { name: 'Mitigated', values: [0.37, 0.75] },
        ],
      },
    },
  },
  {
    id: 'line',
    name: 'Scaling curve',
    desc: 'Line chart · two series over time',
    icon: 'line',
    patch: {
      mode: 'chart',
      chartType: 'line',
      title: 'Score vs. compute (log-scale)',
      subtitle: 'Two model families, 2023–2026',
      caption:
        'Figure 3. Score on the held-out test set as training compute scales.',
      xLabel: 'Compute (FLOPs, log)',
      yLabel: 'Test score',
      data: {
        xLabel: 'Compute',
        yLabel: 'Score',
        categories: ['1e20', '1e21', '1e22', '1e23', '1e24', '1e25'],
        series: [
          { name: 'Family A', values: [0.31, 0.4, 0.52, 0.61, 0.71, 0.78] },
          { name: 'Family B', values: [0.28, 0.35, 0.43, 0.51, 0.58, 0.64] },
        ],
      },
    },
  },
  {
    id: 'scatter',
    name: 'Correlation plot',
    desc: 'Scatter · two clusters',
    icon: 'scatter',
    patch: {
      mode: 'chart',
      chartType: 'scatter',
      title: 'Refusal score vs. helpfulness',
      subtitle: '16 prompts × 2 conditions',
      caption:
        'Figure 4. Per-prompt helpfulness vs. refusal score across conditions.',
      xLabel: 'Helpfulness',
      yLabel: 'Refusal',
      data: {
        xLabel: 'Helpfulness',
        yLabel: 'Refusal',
        series: [
          {
            name: 'Group A',
            points: [
              [0.12, 0.84],
              [0.22, 0.72],
              [0.31, 0.78],
              [0.42, 0.66],
              [0.18, 0.88],
              [0.27, 0.71],
              [0.35, 0.74],
              [0.48, 0.6],
            ],
          },
          {
            name: 'Group B',
            points: [
              [0.55, 0.32],
              [0.62, 0.22],
              [0.71, 0.18],
              [0.8, 0.1],
              [0.65, 0.28],
              [0.74, 0.15],
              [0.82, 0.21],
              [0.9, 0.08],
            ],
          },
        ],
      },
    },
  },
]

export const ASPECT_MAP: Record<string, number> = {
  '16:9': 16 / 9,
  '4:3': 4 / 3,
  '1:1': 1,
  '3:2': 3 / 2,
}

export function hexWithOpacity(hex: string, opacity: number): string {
  if (!hex || typeof hex !== 'string') return hex
  if (hex.startsWith('rgba') || hex.startsWith('rgb(') || hex.startsWith('hsl'))
    return hex
  if (hex.startsWith('#') && hex.length === 7) {
    const r = parseInt(hex.slice(1, 3), 16)
    const g = parseInt(hex.slice(3, 5), 16)
    const b = parseInt(hex.slice(5, 7), 16)
    return `rgba(${r},${g},${b},${opacity})`
  }
  return hex
}

export interface FigureMeta {
  name: string
  snapshot: FigureState | null
  thumbnail: string | null
}

export interface ProjectSnapshot {
  name: string
  figures: FigureMeta[]
  activeFigureIdx: number
  activeState: FigureState
}

function makeProject(name = 'Untitled project'): ProjectSnapshot {
  return {
    name,
    figures: [{ name: 'Untitled figure', snapshot: null, thumbnail: null }],
    activeFigureIdx: 0,
    activeState: { ...DEFAULT_STATE },
  }
}

const STORAGE_KEY = 'figurestudio:v2'
const MAX_HISTORY = 50

// Module-level so they survive multiple useFigureState() calls (shared singleton)
let _commitTimer: ReturnType<typeof setTimeout> | null = null
let _uncommittedBase: FigureState | null = null

interface PersistedStore {
  version: 2
  projects: ProjectSnapshot[]
  activeProjectIdx: number
}

function loadPersisted(): PersistedStore | null {
  if (!import.meta.client) return null
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const data = JSON.parse(raw)
    if (data?.version === 2 && Array.isArray(data.projects) && data.projects.length > 0) {
      return data as PersistedStore
    }
  } catch (_e) {}
  return null
}

export function useFigureState() {
  const _saved = loadPersisted()
  const _savedProjIdx = Math.min(_saved?.activeProjectIdx ?? 0, (_saved?.projects?.length ?? 1) - 1)
  const _savedProj = _saved?.projects?.[_savedProjIdx]

  const state = useState<FigureState>('figureState', () =>
    _savedProj?.activeState ? { ...DEFAULT_STATE, ..._savedProj.activeState } : { ...DEFAULT_STATE }
  )

  const theme = useState<string>('appTheme', () => {
    if (import.meta.client) {
      try { return localStorage.getItem('figurestudio:theme') || 'light' } catch (_e) {}
    }
    return 'light'
  })

  const projects = useState<ProjectSnapshot[]>('projects', () => _saved?.projects ?? [makeProject()])

  const activeProjectIdx = useState<number>('activeProjectIdx', () => _savedProjIdx)

  const figures = useState<FigureMeta[]>('figures', () =>
    _savedProj?.figures ?? [{ name: 'Untitled figure', snapshot: null, thumbnail: null }]
  )

  const activeFigureIdx = useState<number>('activeFigureIdx', () => _savedProj?.activeFigureIdx ?? 0)

  const fullscreen = useState<boolean>('fullscreen', () => false)

  const projectName = computed(() => projects.value[activeProjectIdx.value]?.name ?? '')

  // ── undo / redo ─────────────────────────────────────────────────────────────
  const undoStack = useState<FigureState[]>('undoStack', () => [])
  const redoStack = useState<FigureState[]>('redoStack', () => [])

  const canUndo = computed(() => undoStack.value.length > 0 || _uncommittedBase !== null)
  const canRedo = computed(() => redoStack.value.length > 0)

  function _clearHistory() {
    if (_commitTimer) { clearTimeout(_commitTimer); _commitTimer = null }
    _uncommittedBase = null
    undoStack.value = []
    redoStack.value = []
  }

  function set(patch: Partial<FigureState>) {
    if (!_uncommittedBase) _uncommittedBase = { ...state.value }
    if (_commitTimer) clearTimeout(_commitTimer)
    _commitTimer = setTimeout(() => {
      if (_uncommittedBase) {
        undoStack.value = [...undoStack.value, _uncommittedBase].slice(-MAX_HISTORY)
        redoStack.value = []
        _uncommittedBase = null
      }
    }, 600)
    state.value = { ...state.value, ...patch }
  }

  function undo() {
    if (_commitTimer) { clearTimeout(_commitTimer); _commitTimer = null }
    if (_uncommittedBase) {
      redoStack.value = [{ ...state.value }, ...redoStack.value].slice(0, MAX_HISTORY)
      state.value = { ..._uncommittedBase }
      _uncommittedBase = null
      return
    }
    const prev = undoStack.value[undoStack.value.length - 1]
    if (!prev) return
    redoStack.value = [{ ...state.value }, ...redoStack.value].slice(0, MAX_HISTORY)
    undoStack.value = undoStack.value.slice(0, -1)
    state.value = { ...prev }
  }

  function redo() {
    if (_commitTimer) { clearTimeout(_commitTimer); _commitTimer = null }
    _uncommittedBase = null
    const next = redoStack.value[0]
    if (!next) return
    undoStack.value = [...undoStack.value, { ...state.value }].slice(-MAX_HISTORY)
    redoStack.value = redoStack.value.slice(1)
    state.value = { ...next }
  }

  function setProjectName(name: string) {
    const updated = [...projects.value]
    updated[activeProjectIdx.value] = { ...updated[activeProjectIdx.value], name }
    projects.value = updated
  }

  function _snapshotCurrentProject() {
    figures.value[activeFigureIdx.value].snapshot = { ...state.value }
    const updated = [...projects.value]
    updated[activeProjectIdx.value] = {
      name: projects.value[activeProjectIdx.value].name,
      figures: [...figures.value],
      activeFigureIdx: activeFigureIdx.value,
      activeState: { ...state.value },
    }
    projects.value = updated
  }

  function addProject() {
    _snapshotCurrentProject()
    projects.value = [...projects.value, makeProject()]
    const idx = projects.value.length - 1
    activeProjectIdx.value = idx
    figures.value = [{ name: 'Untitled figure', snapshot: null, thumbnail: null }]
    activeFigureIdx.value = 0
    state.value = { ...DEFAULT_STATE }
  }

  function switchProject(idx: number) {
    if (idx === activeProjectIdx.value) return
    _clearHistory()
    _snapshotCurrentProject()
    const target = projects.value[idx]
    activeProjectIdx.value = idx
    figures.value = [...target.figures]
    activeFigureIdx.value = target.activeFigureIdx
    state.value = { ...target.activeState }
  }

  function duplicateFigure(idx: number) {
    figures.value[activeFigureIdx.value].snapshot = { ...state.value }
    const sourceState = idx === activeFigureIdx.value
      ? { ...state.value }
      : (figures.value[idx].snapshot ? { ...figures.value[idx].snapshot! } : { ...DEFAULT_STATE })
    const copy: FigureMeta = {
      name: figures.value[idx].name + ' (copy)',
      snapshot: { ...sourceState },
      thumbnail: figures.value[idx].thumbnail ?? null,
    }
    figures.value = [
      ...figures.value.slice(0, idx + 1),
      copy,
      ...figures.value.slice(idx + 1),
    ]
    activeFigureIdx.value = idx + 1
    state.value = { ...sourceState }
  }

  function deleteFigure(idx: number) {
    if (figures.value.length <= 1) return
    const isActive = idx === activeFigureIdx.value
    const newFigures = figures.value.filter((_, i) => i !== idx)
    let newActiveIdx = activeFigureIdx.value
    if (isActive) {
      newActiveIdx = Math.max(0, idx - 1)
      const snap = newFigures[newActiveIdx]?.snapshot
      state.value = snap ? { ...snap } : { ...DEFAULT_STATE }
    } else if (idx < activeFigureIdx.value) {
      newActiveIdx = activeFigureIdx.value - 1
    }
    figures.value = newFigures
    activeFigureIdx.value = newActiveIdx
  }

  function deleteProject(idx: number) {
    if (projects.value.length <= 1) return
    _snapshotCurrentProject()
    const newProjects = projects.value.filter((_, i) => i !== idx)
    let newActiveIdx = activeProjectIdx.value
    if (idx === activeProjectIdx.value) {
      newActiveIdx = Math.max(0, idx - 1)
      const target = newProjects[newActiveIdx]
      figures.value = [...target.figures]
      activeFigureIdx.value = target.activeFigureIdx
      state.value = { ...target.activeState }
    } else if (idx < activeProjectIdx.value) {
      newActiveIdx = activeProjectIdx.value - 1
    }
    projects.value = newProjects
    activeProjectIdx.value = newActiveIdx
  }

  function addFigure() {
    _clearHistory()
    figures.value[activeFigureIdx.value].snapshot = { ...state.value }
    figures.value = [
      ...figures.value,
      { name: 'Untitled figure', snapshot: null, thumbnail: null },
    ]
    activeFigureIdx.value = figures.value.length - 1
    state.value = { ...DEFAULT_STATE }
  }

  function switchFigure(idx: number) {
    if (idx === activeFigureIdx.value) return
    _clearHistory()
    figures.value[activeFigureIdx.value].snapshot = { ...state.value }
    activeFigureIdx.value = idx
    const snap = figures.value[idx].snapshot
    state.value = snap ? { ...snap } : { ...DEFAULT_STATE }
  }

  function renameFigure(idx: number, name: string) {
    const updated = [...figures.value]
    updated[idx] = { ...updated[idx], name }
    figures.value = updated
  }

  function setTheme(t: string) {
    theme.value = t
    if (import.meta.client) {
      document.documentElement.dataset.theme = t
      try { localStorage.setItem('figurestudio:theme', t) } catch (_e) {}
    }
  }

  function reset() {
    state.value = { ...DEFAULT_STATE }
  }

  function applyExample(example: Example) {
    set({
      ...example.patch,
      dataText: JSON.stringify(example.patch.data, null, 2),
    })
  }

  function persistAll() {
    if (!import.meta.client) return
    try {
      const fullProjects: ProjectSnapshot[] = projects.value.map((p, i) =>
        i !== activeProjectIdx.value ? p : {
          ...p,
          figures: figures.value.map((f, fi) =>
            fi === activeFigureIdx.value ? { ...f, snapshot: { ...state.value } } : f
          ),
          activeFigureIdx: activeFigureIdx.value,
          activeState: { ...state.value },
        }
      )
      const store: PersistedStore = {
        version: 2,
        projects: fullProjects,
        activeProjectIdx: activeProjectIdx.value,
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store))
    } catch (_e) {}
  }

  return {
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
  }
}
