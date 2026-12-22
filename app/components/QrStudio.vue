<script setup lang="ts">
import { RefreshCw } from 'lucide-vue-next'

const studio = useQrStudio()
const { kind, drafts, design, image, error, history, status } = studio
const route = useRoute()
const router = useRouter()

const activeKey = computed(() => (image.value ? qrOptionsKey(image.value.options) : null))

onMounted(async () => {
  const fromLink = await studio.init(route.query)
  // A shared link is consumed once; keep the address bar clean afterwards.
  if (fromLink) router.replace({ query: {} })
})

// Single column: the preview may be off screen when a change is applied from below it.
const stage = useTemplateRef<{ $el: HTMLElement }>('stage')
watch(image, (value) => {
  if (value && window.matchMedia('(max-width: 959px)').matches) {
    stage.value?.$el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
})
</script>

<template>
  <section id="gerador" class="studio" aria-labelledby="studio-title">
    <div class="container">
      <!-- One grid holds intro, controls and preview, so the single-column order can be
           content → result → refinements, while wide screens pin the result beside the controls. -->
      <form
        id="studio-form"
        class="workspace"
        novalidate
        aria-label="Gerador de QR Code"
        @submit.prevent="studio.generate"
        @keydown.ctrl.enter.prevent="studio.generate"
        @keydown.meta.enter.prevent="studio.generate"
      >
        <header class="intro">
          <h1 id="studio-title" class="intro__title display">
            Gerar QR Code
          </h1>
          <p class="intro__text">
            Link, texto, Wi-Fi ou contato. Pronto em segundos, sem cadastro.
          </p>
        </header>

        <section class="panel panel--content card" aria-labelledby="panel-content">
          <h2 id="panel-content" class="eyebrow">
            Conteúdo
          </h2>
          <QrContentEditor
            v-model:kind="kind"
            v-model:drafts="drafts"
            :errors="studio.contentErrors.value"
            :data-error="studio.optionErrors.value.data"
            :byte-length="studio.byteLength.value"
            :byte-limit="studio.byteLimit.value"
          />
        </section>

        <QrPreview
          ref="stage"
          class="workspace__stage"
          :status="status"
          :image="image"
          :error="error"
          @generate="studio.generate"
          @download="studio.download"
          @copy-content="studio.copyContent"
          @copy-link="studio.copyShareLink"
          @example="studio.loadExample"
        />

        <section class="panel panel--style card" aria-labelledby="panel-style">
          <h2 id="panel-style" class="eyebrow">
            Aparência
          </h2>
          <QrStyleControls v-model="design" :errors="studio.optionErrors.value" />
        </section>

        <section class="panel panel--output card" aria-labelledby="panel-output">
          <h2 id="panel-output" class="eyebrow">
            Arquivo
          </h2>
          <QrOutputControls v-model="design" :errors="studio.optionErrors.value" />
        </section>

        <!-- Single column only: changes made below the preview are applied from here. -->
        <Transition name="bar">
          <div v-if="status === 'stale'" class="apply-bar">
            <img v-if="image" class="apply-bar__thumb" :src="image.url" alt="">
            <p class="apply-bar__text">
              Alterações pendentes
            </p>
            <UiButton type="submit" variant="primary">
              <RefreshCw :size="16" aria-hidden="true" />
              Aplicar
            </UiButton>
          </div>
        </Transition>
      </form>
    </div>
  </section>

  <QrHistory
    :items="history.items"
    :loaded="history.loaded"
    :active-key="activeKey"
    @select="studio.restore"
    @download="studio.downloadFromHistory"
    @remove="studio.removeFromHistory"
    @clear="studio.clearHistory"
  />
</template>

<style scoped>
/* ---------- Intro: screen title, as in the app ---------- */
.intro {
  grid-area: intro;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 8px 4px 24px;
}

.intro__title {
  font-size: clamp(40px, 5vw, 60px);
}

.intro__text {
  color: var(--text-muted);
  font-size: 17px;
}

/* ---------- Workspace ---------- */
.workspace {
  display: grid;
  grid-template-columns: minmax(340px, 6fr) minmax(0, 5fr);
  grid-template-rows: auto auto auto 1fr;
  grid-template-areas:
    'intro stage'
    'content stage'
    'style stage'
    'output stage';
  gap: 16px 28px;
  padding-top: 32px;
}

.panel {
  container-type: inline-size;
  display: flex;
  flex-direction: column;
  gap: 18px;
  min-width: 0;
  padding: 24px;
}

.panel--content {
  grid-area: content;
}

.panel--style {
  grid-area: style;
}

.panel--output {
  grid-area: output;
}

.workspace__stage {
  grid-area: stage;
  align-self: start;
  position: sticky;
  top: calc(var(--header-height) + 12px);
}

.apply-bar {
  display: none;
}

/* ---------- Tablet & phone: content → result → refinements ---------- */
@media (max-width: 959px) {
  .workspace {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: none;
    grid-template-areas:
      'intro'
      'content'
      'stage'
      'style'
      'output';
    padding-top: 20px;
  }

  .workspace__stage {
    position: static;
  }

  /* Floating pill, like the app's bottom bar. */
  .apply-bar {
    position: fixed;
    right: 12px;
    bottom: calc(12px + env(safe-area-inset-bottom));
    left: 12px;
    z-index: 20;
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px 8px 8px 10px;
    border-radius: var(--radius-pill);
    background: var(--surface);
    box-shadow: var(--shadow-lg), inset 0 0 0 1px var(--border);
  }

  .apply-bar__thumb {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    object-fit: cover;
    opacity: 0.7;
  }

  .apply-bar__text {
    flex: 1;
    min-width: 0;
    font-size: 14px;
    font-weight: 600;
  }
}

/* Tablet: the two refinement cards side by side, not a stretched phone column. */
@media (min-width: 720px) and (max-width: 959px) {
  .workspace {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-template-areas:
      'intro intro'
      'content content'
      'stage stage'
      'style output';
  }
}

@media (max-width: 599px) {
  .panel {
    padding: 20px 18px;
  }
}

.bar-enter-active,
.bar-leave-active {
  transition: transform 240ms var(--ease-out), opacity 240ms var(--ease-out);
}

.bar-enter-from,
.bar-leave-to {
  transform: translateY(24px);
  opacity: 0;
}
</style>
