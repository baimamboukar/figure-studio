<template>
  <svg :width="size" :height="size" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="2" y="2" width="36" height="36" rx="6" :stroke="fg" stroke-width="2.5" :fill="bg" />
    <rect x="9" y="11" width="22" height="20" rx="3" :fill="fg" />
    <circle cx="6.5" cy="6.5" r="1.2" :fill="fg" />
    <rect x="12" y="15" width="9" height="2" rx="1" :fill="inv" />
    <rect x="12" y="19" width="14" height="2" rx="1" :fill="inv" />
    <rect x="12" y="23" width="6" height="2" rx="1" :fill="inv" />
    <rect x="12" y="27" width="11" height="2" rx="1" :fill="inv" />
  </svg>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    size?: number
    theme?: string
  }>(),
  {
    size: 32,
    theme: 'light',
  },
)

const fg = computed(() => (props.theme === 'dark' ? '#f0f0f2' : '#0a0a0a'))
const bg = computed(() => (props.theme === 'dark' ? '#161618' : '#fafafa'))
const inv = computed(() => (props.theme === 'dark' ? '#0e0e10' : '#ffffff'))
</script>
