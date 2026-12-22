<template>
  <footer class="footer">
    <div class="container footer__inner">
      <p class="footer__brand">
        <AppLogo />
        QR Code Studio
      </p>
      <p class="footer__note">
        Imagens geradas pela <a href="https://goqr.me/api/" target="_blank" rel="noopener noreferrer">API pública do goQR.me</a>.
        Avaliação técnica em Nuxt 4, TypeScript e Bun.
      </p>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  margin-top: 96px;
}

.footer__inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 14px 40px;
  padding-top: 28px;
  padding-bottom: calc(36px + env(safe-area-inset-bottom));
  border-top: 1px solid var(--border);
}

.footer__brand {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.footer__note {
  color: var(--text-subtle);
  font-size: 13.5px;
}

.footer__note a {
  color: var(--text-muted);
  font-weight: 600;
  text-underline-offset: 3px;
}

.footer__note a:hover {
  color: var(--accent-text);
}
</style>
