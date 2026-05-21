<template>
  <div class="sidebar-footer">
    <a
      href="https://github.com/figurestudio/app"
      target="_blank"
      rel="noreferrer"
      class="github-card"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.92.58.1.79-.25.79-.56v-2c-3.2.69-3.88-1.36-3.88-1.36-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.04 1.78 2.72 1.27 3.38.97.11-.75.41-1.27.74-1.56-2.55-.29-5.24-1.28-5.24-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.47.11-3.06 0 0 .97-.31 3.18 1.19a11 11 0 015.78 0c2.21-1.5 3.18-1.19 3.18-1.19.63 1.59.23 2.77.11 3.06.74.81 1.19 1.84 1.19 3.1 0 4.43-2.69 5.41-5.25 5.69.42.36.79 1.07.79 2.16v3.2c0 .31.21.67.8.56C20.21 21.39 23.5 17.08 23.5 12 23.5 5.65 18.35.5 12 .5z" />
      </svg>
      <div class="github-text">
        <div class="github-label">View on GitHub</div>
        <div class="github-sub">source · issues · stars</div>
      </div>
      <span class="github-arrow">↗</span>
    </a>
    <div class="footer-links">
      <a href="#" class="footer-link">Docs</a>
      <a href="#" class="footer-link">Shortcuts</a>
    </div>
  </div>
</template>

<style scoped>
.sidebar-footer {
  padding: 12px;
  border-top: 1px solid var(--app-border);
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.github-card {
  padding: 10px 12px;
  border-radius: 9px;
  background: var(--app-panel-2);
  border: 1px solid var(--app-border);
  text-decoration: none;
  color: var(--app-text);
  display: flex;
  align-items: center;
  gap: 10px;
}

.github-text {
  flex: 1;
}

.github-label {
  font-size: 12px;
  font-weight: 600;
}

.github-sub {
  font-size: 10px;
  color: var(--app-text-dim);
  font-family: 'Geist Mono', monospace;
}

.github-arrow {
  color: var(--app-text-faint);
  font-size: 12px;
}

.footer-links {
  display: flex;
  gap: 6px;
}

.footer-link {
  flex: 1;
  padding: 7px 10px;
  border-radius: 7px;
  background: transparent;
  border: 1px solid var(--app-border);
  text-decoration: none;
  color: var(--app-text-dim);
  font-size: 11px;
  text-align: center;
  font-family: 'Geist Mono', monospace;
}
</style>
