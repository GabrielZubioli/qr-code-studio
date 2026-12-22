<script setup lang="ts">
useSeoMeta({
  title: 'QR Code Studio — QR Codes personalizados',
  ogTitle: 'QR Code Studio',
  description: 'Crie QR Codes para links, textos, redes Wi-Fi e contatos. Escolha cores, tamanho e formato (PNG, SVG, JPEG ou GIF) e baixe na hora.',
  ogDescription: 'Crie QR Codes para links, textos, redes Wi-Fi e contatos.'
})
</script>

<template>
  <main id="top">
    <QrStudio />
    <HomeGuide />
  </main>
</template>
