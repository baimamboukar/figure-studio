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
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ imageUrl: string | null }>()
const emit = defineEmits<{ 'update:imageUrl': [v: string | null] }>()

const inputRef = ref<HTMLInputElement | null>(null)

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
  reader.onload = (e) => emit('update:imageUrl', e.target?.result as string)
  reader.readAsDataURL(file)
}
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
</style>
