<template>
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
    <!-- barH -->
    <template v-if="kind === 'barH'">
      <line x1="3" y1="3" x2="3" y2="19" stroke="var(--app-text-faint)" stroke-width="1.2" />
      <rect x="3" y="5" width="8" height="2.4" rx="1" fill="var(--app-text)" />
      <rect x="3" y="9" width="14" height="2.4" rx="1" fill="var(--app-text)" opacity=".7" />
      <rect x="3" y="13" width="11" height="2.4" rx="1" fill="var(--app-text)" opacity=".5" />
      <rect x="3" y="17" width="6" height="2.4" rx="1" fill="var(--app-text)" opacity=".35" />
    </template>

    <!-- barGrouped -->
    <template v-else-if="kind === 'barGrouped'">
      <line x1="3" y1="19" x2="19" y2="19" stroke="var(--app-text-faint)" stroke-width="1.2" />
      <rect x="4" y="9" width="3" height="10" rx="1" fill="var(--app-text)" />
      <rect x="7.5" y="6" width="3" height="13" rx="1" fill="var(--app-text)" opacity=".5" />
      <rect x="12" y="11" width="3" height="8" rx="1" fill="var(--app-text)" />
      <rect x="15.5" y="8" width="3" height="11" rx="1" fill="var(--app-text)" opacity=".5" />
    </template>

    <!-- line -->
    <template v-else-if="kind === 'line'">
      <line x1="3" y1="19" x2="19" y2="19" stroke="var(--app-text-faint)" stroke-width="1.2" />
      <polyline points="3,16 7,11 11,13 15,7 19,5" stroke="var(--app-text)" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      <polyline points="3,18 7,15 11,16 15,12 19,11" stroke="var(--app-text)" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".4" />
    </template>

    <!-- scatter -->
    <template v-else-if="kind === 'scatter'">
      <line x1="3" y1="19" x2="19" y2="19" stroke="var(--app-text-faint)" stroke-width="1.2" />
      <circle cx="5" cy="14" r="1.4" fill="var(--app-text)" />
      <circle cx="8" cy="9" r="1.4" fill="var(--app-text)" />
      <circle cx="11" cy="11" r="1.4" fill="var(--app-text)" />
      <circle cx="14" cy="6" r="1.4" fill="var(--app-text)" opacity=".5" />
      <circle cx="17" cy="8" r="1.4" fill="var(--app-text)" opacity=".5" />
    </template>

    <!-- boxPlot -->
    <template v-else-if="kind === 'boxPlot'">
      <line x1="3" y1="19" x2="19" y2="19" stroke="var(--app-text-faint)" stroke-width="1.2" />
      <line x1="7" y1="19" x2="7" y2="3" stroke="var(--app-text-faint)" stroke-width="1" stroke-dasharray="2 2" />
      <line x1="15" y1="19" x2="15" y2="3" stroke="var(--app-text-faint)" stroke-width="1" stroke-dasharray="2 2" />
      <rect x="5" y="9" width="4" height="7" rx="1" fill="var(--app-text)" opacity=".7" />
      <rect x="13" y="6" width="4" height="9" rx="1" fill="var(--app-text)" opacity=".7" />
      <line x1="5" y1="12" x2="9" y2="12" stroke="white" stroke-width="1.5" />
      <line x1="13" y1="10" x2="17" y2="10" stroke="white" stroke-width="1.5" />
    </template>

    <!-- violin -->
    <template v-else-if="kind === 'violin'">
      <line x1="3" y1="19" x2="19" y2="19" stroke="var(--app-text-faint)" stroke-width="1.2" />
      <path d="M7 19 C5 15 5 11 7 8 C9 11 9 15 7 19 Z" fill="var(--app-text)" opacity=".7" />
      <path d="M15 19 C13 14 13 9 15 6 C17 9 17 14 15 19 Z" fill="var(--app-text)" opacity=".5" />
      <circle cx="7" cy="13" r="1.2" fill="white" />
      <circle cx="15" cy="12" r="1.2" fill="white" />
    </template>

    <!-- heatmap -->
    <template v-else-if="kind === 'heatmap'">
      <rect x="3" y="3" width="5" height="4" rx="1" fill="var(--app-text)" opacity=".9" />
      <rect x="9" y="3" width="5" height="4" rx="1" fill="var(--app-text)" opacity=".5" />
      <rect x="15" y="3" width="4" height="4" rx="1" fill="var(--app-text)" opacity=".2" />
      <rect x="3" y="9" width="5" height="4" rx="1" fill="var(--app-text)" opacity=".4" />
      <rect x="9" y="9" width="5" height="4" rx="1" fill="var(--app-text)" opacity=".8" />
      <rect x="15" y="9" width="4" height="4" rx="1" fill="var(--app-text)" opacity=".6" />
      <rect x="3" y="15" width="5" height="4" rx="1" fill="var(--app-text)" opacity=".2" />
      <rect x="9" y="15" width="5" height="4" rx="1" fill="var(--app-text)" opacity=".6" />
      <rect x="15" y="15" width="4" height="4" rx="1" fill="var(--app-text)" opacity=".9" />
    </template>

    <!-- area -->
    <template v-else-if="kind === 'area'">
      <line x1="3" y1="19" x2="19" y2="19" stroke="var(--app-text-faint)" stroke-width="1.2" />
      <path d="M3 19 L7 12 L11 14 L15 8 L19 6 L19 19 Z" fill="var(--app-text)" opacity=".25" />
      <polyline points="3,19 7,12 11,14 15,8 19,6" stroke="var(--app-text)" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round" />
    </template>

    <!-- fallback -->
    <template v-else>
      <rect x="3" y="3" width="16" height="16" rx="3" fill="var(--app-text-faint)" />
    </template>
  </svg>
</template>

<script setup lang="ts">
defineProps<{ kind: string }>()
</script>
