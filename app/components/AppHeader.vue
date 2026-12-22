<script setup lang="ts">
import { Moon, Sun } from 'lucide-vue-next'

const { theme, toggle } = useTheme()

const links = [
  { href: '#gerador', label: 'Gerador' },
  { href: '#historico', label: 'Histórico' },
  { href: '#dicas', label: 'Dicas' }
] as const
</script>

<template>
  <header class="header">
    <div class="container header__inner">
      <a href="#top" class="brand" aria-label="QR Code Studio, voltar ao topo">
        <AppLogo />
        <span class="brand__name">QR Code Studio</span>
      </a>

      <nav class="nav" aria-label="Seções">
        <a v-for="link in links" :key="link.href" :href="link.href" class="nav__link">{{ link.label }}</a>
      </nav>

      <button
        type="button"
        class="theme"
        :aria-label="theme === 'dark' ? 'Usar tema claro' : 'Usar tema escuro'"
        :title="theme === 'dark' ? 'Tema claro' : 'Tema escuro'"
        @click="toggle"
      >
        <Sun v-if="theme === 'dark'" :size="18" aria-hidden="true" />
        <Moon v-else :size="18" aria-hidden="true" />
      </button>
    </div>
  </header>
</template>

<style scoped>
.header {
  position: sticky;
  top: 0;
  z-index: 30;
  background: color-mix(in srgb, var(--bg) 85%, transparent);
  backdrop-filter: saturate(1.4) blur(14px);
  -webkit-backdrop-filter: saturate(1.4) blur(14px);
}

.header__inner {
  display: flex;
  align-items: center;
  gap: 24px;
  height: var(--header-height);
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin-right: auto;
  border-radius: 12px;
  text-decoration: none;
}

.brand__name {
  font-size: 17px;
  font-weight: 800;
  letter-spacing: -0.02em;
}

/* Pill group, like the switches in the app. */
.nav {
  display: flex;
  gap: 2px;
  padding: 4px;
  border-radius: var(--radius-pill);
  background: var(--surface);
  box-shadow: var(--shadow-sm), inset 0 0 0 1px var(--border);
}

.nav__link {
  padding: 7px 16px;
  border-radius: var(--radius-pill);
  color: var(--text-muted);
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  transition: color var(--duration), background-color var(--duration);
}

.nav__link:hover {
  background: var(--surface-2);
  color: var(--text);
}

.theme {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: var(--surface);
  color: var(--text);
  box-shadow: var(--shadow-sm), inset 0 0 0 1px var(--border);
  transition: background-color var(--duration), transform 120ms var(--ease-out);
}

.theme:hover {
  background: var(--surface-2);
}

.theme:active {
  transform: scale(0.95);
}

@media (max-width: 599px) {
  .nav {
    display: none;
  }
}
</style>
