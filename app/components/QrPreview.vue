<script setup lang="ts">
import { CircleAlert, Copy, Download, Link, QrCode, RefreshCw, RotateCw } from 'lucide-vue-next'

const props = defineProps<{
  status: QrStudioStatus
  image: QrImage | null
  error: QrError | null
}>()

const emit = defineEmits<{
  generate: []
  download: []
  copyContent: []
  copyLink: []
  example: [example: QrExample]
}>()

const STATUS_LABEL: Readonly<Record<QrStudioStatus, string>> = {
  empty: 'Aguardando',
  loading: 'Gerando…',
  error: 'Falhou',
  stale: 'Alterações pendentes',
  ready: 'Pronto'
}

const loading = computed(() => props.status === 'loading')
const showImage = computed(() => Boolean(props.image) && props.status !== 'error')

const stats = computed(() => {
  const image = props.image
  if (!image) return []
  const { size, format, ecc } = image.options
  return [
    { label: 'Formato', value: format.toUpperCase(), unit: '' },
    { label: 'Tamanho', value: String(size), unit: 'px' },
    { label: 'Correção', value: ecc, unit: '' },
    { label: 'Arquivo', ...formatBytes(image.blob.size) }
  ]
})

function formatBytes(bytes: number): { value: string, unit: string } {
  return bytes < 1024
    ? { value: String(bytes), unit: 'B' }
    : { value: (bytes / 1024).toLocaleString('pt-BR', { maximumFractionDigits: 1 }), unit: 'KB' }
}
</script>

<template>
  <aside class="preview card" :class="`preview--${status}`" aria-labelledby="preview-title">
    <header class="preview__header">
      <h2 id="preview-title" class="preview__title">
        Prévia
      </h2>
      <p class="status" role="status">
        <span class="status__dot" aria-hidden="true" />
        {{ STATUS_LABEL[status] }}
      </p>
    </header>

    <div class="tile" :aria-busy="loading">
      <span v-if="loading" class="progress" aria-hidden="true" />

      <div v-if="status === 'error' && error" class="state" role="alert">
        <span class="state__icon state__icon--danger">
          <CircleAlert :size="22" aria-hidden="true" />
        </span>
        <p class="state__title">
          {{ error.title }}
        </p>
        <p class="state__text">
          {{ error.message }}
        </p>
        <UiButton v-if="error.retryable" variant="secondary" size="sm" class="state__action" @click="emit('generate')">
          <RotateCw :size="14" aria-hidden="true" />
          Tentar novamente
        </UiButton>
      </div>

      <figure v-else-if="showImage && image" class="art">
        <img
          :key="image.url"
          class="art__image"
          :class="{ 'art__image--pixelated': image.options.format !== 'svg' && image.options.size < 300 }"
          :src="image.url"
          alt="QR Code gerado"
        >
      </figure>

      <div v-else class="state">
        <span class="state__icon">
          <QrCode :size="24" aria-hidden="true" />
        </span>
        <p class="state__title">
          {{ loading ? 'Gerando seu código…' : 'Seu QR Code aparece aqui' }}
        </p>
        <p v-if="!loading" class="state__text">
          Preencha o conteúdo ou comece com um exemplo.
        </p>
      </div>
    </div>

    <dl v-if="showImage && image" class="stats">
      <div v-for="stat in stats" :key="stat.label" class="stat">
        <dt>{{ stat.label }}</dt>
        <dd class="mono">
          {{ stat.value }}<small v-if="stat.unit">{{ stat.unit }}</small>
        </dd>
      </div>
    </dl>

    <ul v-else-if="status === 'empty'" class="examples" aria-label="Exemplos">
      <li v-for="example in QR_EXAMPLES" :key="example.id">
        <button type="button" class="example" @click="emit('example', example)">
          {{ example.label }}
        </button>
      </li>
    </ul>

    <div class="actions">
      <UiButton
        v-if="status === 'ready'"
        variant="primary"
        size="lg"
        class="actions__primary"
        @click="emit('download')"
      >
        <Download :size="18" aria-hidden="true" />
        Baixar {{ image?.options.format.toUpperCase() }}
      </UiButton>
      <UiButton
        v-else
        type="submit"
        form="studio-form"
        variant="primary"
        size="lg"
        class="actions__primary"
        :loading="loading"
      >
        <RefreshCw v-if="status === 'stale' && !loading" :size="17" aria-hidden="true" />
        <template v-if="loading">
          Gerando…
        </template>
        <template v-else-if="status === 'stale'">
          Aplicar<span class="wide-only">alterações</span>
        </template>
        <template v-else>
          Gerar QR Code
        </template>
      </UiButton>

      <template v-if="showImage">
        <UiButton
          v-if="status !== 'ready'"
          variant="secondary"
          size="lg"
          icon
          :disabled="loading"
          aria-label="Baixar a imagem atual"
          title="Baixar a imagem atual"
          @click="emit('download')"
        >
          <Download :size="18" aria-hidden="true" />
        </UiButton>
        <UiButton variant="secondary" size="lg" icon aria-label="Copiar conteúdo" title="Copiar conteúdo" @click="emit('copyContent')">
          <Copy :size="18" aria-hidden="true" />
        </UiButton>
        <UiButton variant="secondary" size="lg" icon aria-label="Copiar link compartilhável" title="Copiar link compartilhável" @click="emit('copyLink')">
          <Link :size="18" aria-hidden="true" />
        </UiButton>
      </template>
    </div>

    <p class="hint">
      <template v-if="status === 'ready'">
        Aponte a câmera do celular para a tela e teste antes de usar.
      </template>
      <template v-else>
        Atalho: <kbd>Ctrl</kbd> + <kbd>Enter</kbd>
      </template>
    </p>
  </aside>
</template>

<style scoped>
.preview {
  --art: min(340px, calc(100dvh - 430px));
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 24px;
  border-radius: var(--radius-xl);
}

/* ---------- Header ---------- */
.preview__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.preview__title {
  font-size: 22px;
  font-weight: 800;
  letter-spacing: -0.025em;
}

.status {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 30px;
  padding: 0 12px;
  border-radius: var(--radius-pill);
  background: var(--surface-2);
  color: var(--text-muted);
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  transition: background-color var(--duration), color var(--duration);
}

.status__dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: currentColor;
}

.preview--ready .status {
  background: var(--success-soft);
  color: var(--success);
}

.preview--stale .status {
  background: var(--warning-soft);
  color: var(--warning);
}

.preview--loading .status {
  background: var(--accent-soft);
  color: var(--accent-text);
}

.preview--loading .status__dot {
  animation: blink 0.9s ease-in-out infinite;
}

.preview--error .status {
  background: var(--danger-soft);
  color: var(--danger);
}

/* ---------- Tile: the code sits on a soft rounded well ---------- */
.tile {
  position: relative;
  display: grid;
  place-items: center;
  min-height: calc(max(var(--art), 220px) + 56px);
  padding: 28px;
  overflow: hidden;
  border-radius: var(--radius-lg);
  background: var(--surface-2);
}

.progress {
  position: absolute;
  top: 0;
  right: 0;
  left: 0;
  height: 3px;
  overflow: hidden;
}

.progress::after {
  content: '';
  position: absolute;
  inset: 0;
  width: 40%;
  border-radius: 3px;
  background: var(--accent);
  animation: travel 1.1s var(--ease-out) infinite;
}

.art {
  width: min(100%, max(var(--art), 220px));
  aspect-ratio: 1;
}

.art__image {
  width: 100%;
  height: 100%;
  object-fit: contain;
  border-radius: 14px;
  box-shadow: 0 2px 6px rgb(16 24 40 / 0.06), 0 18px 36px -18px rgb(16 24 40 / 0.3);
  animation: reveal 320ms var(--ease-out);
  transition: opacity 200ms var(--ease-out), filter 200ms var(--ease-out), transform 200ms var(--ease-out);
}

.art__image--pixelated {
  image-rendering: pixelated;
}

.preview--loading .art__image {
  opacity: 0.35;
  transform: scale(0.98);
}

.preview--stale .art__image {
  opacity: 0.5;
  filter: grayscale(0.7);
}

/* ---------- Empty / error ---------- */
.state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  max-width: 300px;
  text-align: center;
}

.state__icon {
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  margin-bottom: 8px;
  border-radius: 18px;
  background: var(--surface);
  color: var(--accent);
  box-shadow: var(--shadow-sm);
}

.state__icon--danger {
  background: var(--danger-soft);
  color: var(--danger);
  box-shadow: none;
}

.state__title {
  font-size: 17px;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.state__text {
  color: var(--text-muted);
  font-size: 14px;
}

.state__action {
  margin-top: 12px;
}

/* ---------- Stats: small tiles, value first ---------- */
.stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
}

.stat {
  display: flex;
  flex-direction: column-reverse;
  gap: 2px;
  min-width: 0;
  padding: 12px 14px;
  border-radius: var(--radius-md);
  background: var(--surface-2);
}

.stat dt {
  color: var(--text-subtle);
  font-size: 12px;
  font-weight: 600;
}

.stat dd {
  overflow: hidden;
  font-size: 18px;
  font-weight: 800;
  letter-spacing: -0.02em;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.stat small {
  margin-left: 2px;
  color: var(--text-subtle);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0;
}

.examples {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.example {
  height: 38px;
  padding: 0 16px;
  border: 0;
  border-radius: var(--radius-pill);
  background: var(--accent-soft);
  color: var(--accent-text);
  font-size: 14px;
  font-weight: 600;
  transition: filter var(--duration), transform 120ms var(--ease-out);
}

.example:hover {
  filter: brightness(0.97);
}

.example:active {
  transform: scale(0.97);
}

.actions {
  display: flex;
  gap: 8px;
}

.actions__primary {
  flex: 1;
  min-width: 0;
}

.hint {
  color: var(--text-subtle);
  font-size: 13px;
  text-align: center;
}

kbd {
  padding: 1px 6px;
  border-radius: 6px;
  background: var(--surface-2);
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
}

@media (hover: none) {
  .hint {
    display: none;
  }

  .preview--ready .hint {
    display: block;
  }
}

/* ---------- Tablet: code on the left, details on the right ---------- */
@media (min-width: 640px) and (max-width: 959px) {
  .preview {
    --art: 260px;
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    grid-template-rows: auto auto auto 1fr;
    align-content: start;
    column-gap: 24px;
  }

  .tile {
    grid-row: 1 / -1;
  }

  .stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  /* Narrow column: the main action gets its own row, secondary actions below. */
  .actions {
    flex-wrap: wrap;
  }

  .actions__primary {
    flex-basis: 100%;
  }
}

/* ---------- Phone ---------- */
@media (max-width: 639px) {
  .preview {
    --art: 100%;
    padding: 18px;
  }

  .tile {
    min-height: 0;
    padding: 22px;
  }

  .art {
    width: min(100%, 340px);
  }

  .stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 479px) {
  .wide-only {
    display: none;
  }
}

/* Smallest phones: three round buttons would squeeze the main action, so it gets its own row. */
@media (max-width: 379px) {
  .actions {
    flex-wrap: wrap;
  }

  .actions__primary {
    flex-basis: 100%;
  }

  .actions > :not(.actions__primary) {
    flex: 1;
  }
}

/* ---------- Motion ---------- */
@keyframes reveal {
  from {
    opacity: 0;
    transform: scale(0.96);
  }
}

@keyframes travel {
  from {
    transform: translateX(-100%);
  }

  to {
    transform: translateX(250%);
  }
}

@keyframes blink {
  50% {
    opacity: 0.3;
  }
}
</style>
