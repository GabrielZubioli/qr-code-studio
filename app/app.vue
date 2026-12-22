<template>
  <div class="app">
    <a class="skip-link" href="#gerador">Pular para o gerador</a>
    <AppHeader />
    <NuxtPage />
    <AppFooter />
    <UiToaster />
  </div>
</template>

<style>
.app {
  display: flex;
  flex-direction: column;
  min-height: 100dvh;
}

.app > main {
  flex: 1;
}

.skip-link {
  position: fixed;
  top: -100px;
  left: 12px;
  z-index: 100;
  padding: 8px 14px;
  border-radius: var(--radius-sm);
  background: var(--primary);
  color: var(--primary-text);
  font-weight: 500;
  text-decoration: none;
}

.skip-link:focus-visible {
  top: 12px;
}
</style>
