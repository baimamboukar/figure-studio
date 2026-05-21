<template>
  <div class="sidebar">
    <!-- Header -->
    <div class="sidebar-header">
      <AppLogo :size="30" :theme="theme" />
      <div>
        <div class="sidebar-title">FigureStudio</div>
        <div class="sidebar-version">v0.1 · alpha</div>
      </div>
    </div>

    <!-- Body -->
    <div class="sidebar-body">
      <!-- Projects -->
      <div class="sidebar-section-label">
        Projects <span class="section-count">{{ projects.length }}</span>
      </div>
      <div class="scrollable-list">
        <div
          v-for="(proj, idx) in projects"
          :key="idx"
          class="project-item"
          :class="{ active: idx === activeProjectIdx }"
          @click="$emit('switchProject', idx)"
        >
          <span class="project-dot" :class="{ active: idx === activeProjectIdx }" />
          <span class="project-name">{{ proj.name || 'Untitled project' }}</span>
          <button
            class="item-dots"
            @click.stop="openMenu('project', idx, $event)"
            @mouseenter="onDotsEnter('project', idx, $event)"
            @mouseleave="onDotsLeave"
          >
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
              <circle cx="3" cy="8" r="1.5" fill="currentColor" />
              <circle cx="8" cy="8" r="1.5" fill="currentColor" />
              <circle cx="13" cy="8" r="1.5" fill="currentColor" />
            </svg>
          </button>
        </div>
      </div>
      <button class="sidebar-new-btn" @click="$emit('addProject')">+ new project</button>

      <div class="sidebar-divider" />

      <!-- Figures -->
      <div class="sidebar-section-label">
        Figures <span class="section-count">{{ figures.length }}</span>
      </div>
      <div class="scrollable-list">
        <SidebarFigureItem
          v-for="(fig, idx) in figures"
          :key="idx"
          :name="fig.name"
          :active="idx === activeFigureIdx"
          :thumbnail="fig.thumbnail"
          @click="$emit('switchFigure', idx)"
          @dots-enter="onDotsEnter('figure', idx, $event)"
          @dots-leave="onDotsLeave"
        />
      </div>
      <button class="sidebar-new-btn" @click="$emit('addFigure')">+ new figure</button>

      <div style="height: 20px" />

      <!-- Examples -->
      <div class="sidebar-section-label">Examples</div>
      <SidebarExamplesList @load="$emit('loadExample', $event)" />
    </div>

    <!-- Footer -->
    <SidebarFooter />

    <!-- Context menu via Teleport to avoid sidebar overflow clipping -->
    <Teleport to="body">
      <template v-if="menuState">
        <div class="ctx-overlay" @click="closeMenu" />
        <div
          class="ctx-menu"
          :style="menuStyle"
          @mouseenter="onMenuEnter"
          @mouseleave="onMenuLeave"
        >
          <button
            v-if="menuState.type === 'figure'"
            class="ctx-action"
            @click="execDuplicate"
          >
            <svg width="11" height="11" viewBox="0 0 16 16" fill="none">
              <rect x="5" y="5" width="9" height="9" rx="2" stroke="currentColor" stroke-width="1.4" />
              <path d="M3 11H2a1 1 0 01-1-1V2a1 1 0 011-1h8a1 1 0 011 1v1" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
            </svg>
            Duplicate
          </button>
          <button
            class="ctx-action delete"
            :disabled="!canDelete"
            @click="execDelete"
          >
            <svg width="11" height="11" viewBox="0 0 16 16" fill="none">
              <path d="M3 4h10M6 4V2.5h4V4M5 4v9.5h6V4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            Delete {{ menuState.type }}
          </button>
        </div>
      </template>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import type { Example, ProjectSnapshot, FigureMeta } from '~/composables/useFigureState'

const props = defineProps<{
  theme: string
  projects: ProjectSnapshot[]
  activeProjectIdx: number
  figures: FigureMeta[]
  activeFigureIdx: number
}>()

const emit = defineEmits<{
  loadExample: [example: Example]
  addProject: []
  switchProject: [idx: number]
  deleteProject: [idx: number]
  addFigure: []
  switchFigure: [idx: number]
  duplicateFigure: [idx: number]
  deleteFigure: [idx: number]
}>()

// ── context menu ──────────────────────────────────────────────────────────────

interface MenuState {
  type: 'project' | 'figure'
  idx: number
  x: number
  y: number
}

const menuState = ref<MenuState | null>(null)
let hideTimer: ReturnType<typeof setTimeout> | null = null
let isMenuHovered = false

const menuStyle = computed(() => {
  if (!menuState.value) return {}
  return {
    position: 'fixed' as const,
    right: `${window.innerWidth - menuState.value.x}px`,
    top: `${menuState.value.y + 4}px`,
  }
})

const canDelete = computed(() => {
  if (!menuState.value) return false
  if (menuState.value.type === 'project') return props.projects.length > 1
  return props.figures.length > 1
})

function openMenu(type: MenuState['type'], idx: number, e: MouseEvent) {
  const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
  if (hideTimer) clearTimeout(hideTimer)
  menuState.value = { type, idx, x: rect.right, y: rect.bottom }
}

function onDotsEnter(type: MenuState['type'], idx: number, e: MouseEvent) {
  const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
  if (hideTimer) clearTimeout(hideTimer)
  menuState.value = { type, idx, x: rect.right, y: rect.bottom }
}

function onDotsLeave() {
  hideTimer = setTimeout(() => {
    if (!isMenuHovered) closeMenu()
  }, 120)
}

function onMenuEnter() {
  isMenuHovered = true
  if (hideTimer) clearTimeout(hideTimer)
}

function onMenuLeave() {
  isMenuHovered = false
  closeMenu()
}

function closeMenu() {
  menuState.value = null
  isMenuHovered = false
}

function execDuplicate() {
  if (!menuState.value) return
  emit('duplicateFigure', menuState.value.idx)
  closeMenu()
}

function execDelete() {
  if (!menuState.value || !canDelete.value) return
  if (menuState.value.type === 'project') emit('deleteProject', menuState.value.idx)
  else emit('deleteFigure', menuState.value.idx)
  closeMenu()
}
</script>

<style scoped>
.sidebar {
  width: 240px;
  height: 100%;
  background: var(--app-panel);
  border-right: 1px solid var(--app-border);
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
}

.sidebar-header {
  padding: 18px 18px 16px;
  border-bottom: 1px solid var(--app-border);
  display: flex;
  align-items: center;
  gap: 11px;
}

.sidebar-title {
  font-weight: 600;
  font-size: 14px;
  letter-spacing: -0.01em;
}

.sidebar-version {
  font-size: 10px;
  color: var(--app-text-faint);
  font-family: 'Geist Mono', monospace;
  letter-spacing: 0.04em;
  margin-top: 2px;
}

.sidebar-body {
  flex: 1;
  padding: 16px 12px;
  overflow-y: auto;
}

.sidebar-section-label {
  font-size: 10px;
  color: var(--app-text-faint);
  font-family: 'Geist Mono', monospace;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  margin-bottom: 10px;
  padding-left: 6px;
}

.section-count {
  font-size: 9px;
  color: var(--app-text-faint);
  opacity: 0.6;
  margin-left: 4px;
}

.sidebar-divider {
  height: 1px;
  background: var(--app-border);
  margin: 16px 0;
}

.scrollable-list {
  max-height: 160px;
  overflow-y: auto;
  overflow-x: visible;
}

.sidebar-new-btn {
  width: 100%;
  padding: 8px 12px;
  margin-top: 8px;
  background: transparent;
  border: 1px dashed var(--app-border-2);
  border-radius: 8px;
  color: var(--app-text-dim);
  font-size: 12px;
  text-align: left;
  cursor: pointer;
}

/* Project items */
.project-item {
  width: 100%;
  padding: 7px 8px 7px 12px;
  margin-bottom: 2px;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 8px;
  color: var(--app-text-dim);
  font-size: 12px;
  font-weight: 500;
  text-align: left;
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  user-select: none;
}

.project-item.active {
  background: var(--app-panel-2);
  border-color: var(--app-border);
  color: var(--app-text);
}

.project-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--app-border-2);
  flex-shrink: 0;
}

.project-dot.active {
  background: var(--app-accent);
}

.project-name {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
}

/* Shared dots button (used in both project and figure items) */
.item-dots {
  flex-shrink: 0;
  width: 22px;
  height: 22px;
  border-radius: 5px;
  background: transparent;
  border: none;
  color: var(--app-text-faint);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  opacity: 0;
  transition: opacity 0.1s;
  padding: 0;
}

.project-item:hover .item-dots {
  opacity: 1;
}

.item-dots:hover {
  background: var(--app-border);
  color: var(--app-text-dim);
}

/* Context menu (Teleport) */
.ctx-overlay {
  position: fixed;
  inset: 0;
  z-index: 999;
}

.ctx-menu {
  position: fixed;
  z-index: 1000;
  background: var(--app-panel);
  border: 1px solid var(--app-border-2);
  border-radius: 8px;
  padding: 4px;
  min-width: 140px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.14);
}

.ctx-action {
  width: 100%;
  padding: 6px 10px;
  border-radius: 6px;
  background: transparent;
  border: none;
  font-size: 12px;
  text-align: left;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 7px;
  color: var(--app-text-dim);
}

.ctx-action:hover {
  background: var(--app-panel-2);
  color: var(--app-text);
}

.ctx-action.delete:hover {
  background: rgba(204, 68, 68, 0.08);
  color: #cc4444;
}

.ctx-action:disabled {
  opacity: 0.35;
  cursor: not-allowed;
  pointer-events: none;
}
</style>
