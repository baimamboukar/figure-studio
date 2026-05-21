<template>
  <div class="figure-item" :class="{ active }" @click="$emit('click')">
    <div class="fig-thumb" :class="{ 'has-image': !!thumbnail }">
      <img v-if="thumbnail" :src="thumbnail" class="thumb-img" alt="" />
      <div v-else class="thumb-placeholder">
        <div class="placeholder-line" />
        <div class="placeholder-line short" />
      </div>
    </div>
    <span class="figure-name">{{ name }}</span>
    <button
      class="item-dots"
      @click.stop="$emit('menu', $event)"
      @mouseenter="$emit('dotsEnter', $event)"
      @mouseleave="$emit('dotsLeave')"
    >
      <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
        <circle cx="3" cy="8" r="1.5" fill="currentColor" />
        <circle cx="8" cy="8" r="1.5" fill="currentColor" />
        <circle cx="13" cy="8" r="1.5" fill="currentColor" />
      </svg>
    </button>
  </div>
</template>

<script setup lang="ts">
defineProps<{ name: string; active?: boolean; thumbnail?: string | null }>()
defineEmits<{
  click: []
  menu: [e: MouseEvent]
  dotsEnter: [e: MouseEvent]
  dotsLeave: []
}>()
</script>

<style scoped>
.figure-item {
  width: 100%;
  padding: 6px 8px 6px 8px;
  margin-bottom: 3px;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 8px;
  color: var(--app-text-dim);
  font-size: 12px;
  text-align: left;
  display: flex;
  align-items: center;
  gap: 9px;
  cursor: pointer;
  user-select: none;
}

.figure-item.active {
  background: var(--app-panel-2);
  border-color: var(--app-border);
  color: var(--app-text);
}

/* Thumbnail */
.fig-thumb {
  flex-shrink: 0;
  width: 48px;
  height: 27px;
  border-radius: 4px;
  overflow: hidden;
  border: 1px solid var(--app-border);
  background: var(--app-panel-2);
}

.thumb-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.thumb-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 4px;
  padding: 0 6px;
}

.placeholder-line {
  height: 3px;
  border-radius: 2px;
  background: var(--app-border-2);
  opacity: 0.6;
}

.placeholder-line.short {
  width: 60%;
}

/* Name */
.figure-name {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
}

/* Dots button */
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

.figure-item:hover .item-dots {
  opacity: 1;
}

.item-dots:hover {
  background: var(--app-border);
  color: var(--app-text-dim);
}
</style>
