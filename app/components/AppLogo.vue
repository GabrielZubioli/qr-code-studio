<template>
  <!-- App-icon style mark: accent tile, three finder patterns and one module. -->
  <span class="logo" aria-hidden="true">
    <svg width="18" height="18" viewBox="0 0 22 22">
      <g fill="none" stroke="currentColor" stroke-width="2.4">
        <rect x="1.2" y="1.2" width="7.6" height="7.6" rx="2" />
        <rect x="13.2" y="1.2" width="7.6" height="7.6" rx="2" />
        <rect x="1.2" y="13.2" width="7.6" height="7.6" rx="2" />
      </g>
      <rect x="13" y="13" width="3.6" height="3.6" rx="1" fill="currentColor" />
      <rect x="17.4" y="17.4" width="3.6" height="3.6" rx="1" fill="currentColor" />
    </svg>
  </span>
</template>

<style scoped>
.logo {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 11px;
  background: var(--primary);
  color: var(--primary-text);
  box-shadow: 0 6px 14px -8px var(--primary);
}
</style>
