// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',

  devtools: { enabled: false },

  modules: ['@pinia/nuxt', '@nuxt/eslint'],

  css: [
    '@fontsource-variable/inter',
    '~/assets/css/main.css'
  ],

  typescript: {
    strict: true,
    typeCheck: false
  },

  runtimeConfig: {
    // Overridable via NUXT_QR_API_BASE_URL / NUXT_QR_API_TIMEOUT_MS
    qrApiBaseUrl: 'https://api.qrserver.com/v1/create-qr-code/',
    qrApiTimeoutMs: 10000
  },

  app: {
    head: {
      htmlAttrs: { lang: 'pt-BR' },
      title: 'QR Code Studio',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'Crie QR Codes personalizados para links, textos, redes Wi-Fi e contatos.' },
        { name: 'theme-color', content: '#f3f4f6', media: '(prefers-color-scheme: light)' },
        { name: 'theme-color', content: '#0b0c0f', media: '(prefers-color-scheme: dark)' }
      ],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
      script: [
        {
          // Applies the saved theme before first paint to avoid a light/dark flash.
          innerHTML: `try{var t=JSON.parse(localStorage.getItem('qrcs:theme'));if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}`,
          tagPosition: 'head'
        }
      ]
    }
  },

  nitro: {
    // Server output runs natively on Bun (docker image: `bun .output/server/index.mjs`).
    preset: 'bun'
  },

  eslint: {
    config: { stylistic: false }
  }
})
