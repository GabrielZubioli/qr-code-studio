<script setup lang="ts">
import { TriangleAlert } from 'lucide-vue-next'

defineProps<{
  errors: Partial<Record<QrOptionField, string>>
}>()

const design = defineModel<QrDesign>({ required: true })
const paletteLabelId = useId()

/** Curated pairs, all with enough contrast to scan reliably. */
const PALETTES = [
  { name: 'Clássico', color: '111111', bgcolor: 'ffffff' },
  { name: 'Grafite', color: '27272a', bgcolor: 'f4f4f5' },
  { name: 'Marinho', color: '1e3a8a', bgcolor: 'eff6ff' },
  { name: 'Oceano', color: '0c4a6e', bgcolor: 'ecfeff' },
  { name: 'Floresta', color: '14532d', bgcolor: 'f0fdf4' },
  { name: 'Âmbar', color: '78350f', bgcolor: 'fffbeb' },
  { name: 'Vinho', color: '881337', bgcolor: 'fff1f2' },
  { name: 'Uva', color: '4c1d95', bgcolor: 'f5f3ff' }
] as const

const activePalette = computed(() =>
  PALETTES.find(palette => palette.color === design.value.color && palette.bgcolor === design.value.bgcolor)?.name ?? null
)

function applyPalette(palette: (typeof PALETTES)[number]) {
  design.value = { ...design.value, color: palette.color, bgcolor: palette.bgcolor }
}

const colorWarning = computed(() => qrColorWarning(design.value.color, design.value.bgcolor))
const WARNING_TEXT = {
  'low-contrast': 'Contraste baixo: muitos leitores não vão conseguir ler este QR Code.',
  'inverted': 'Cores invertidas (claro sobre escuro): algumas câmeras podem não reconhecer.'
} as const
</script>

<template>
  <div class="style">
    <div class="group">
      <div class="group__header">
        <span :id="paletteLabelId" class="label">Paletas</span>
        <span class="group__aside">{{ activePalette ?? 'Personalizada' }}</span>
      </div>
      <div class="palettes" role="group" :aria-labelledby="paletteLabelId">
        <button
          v-for="palette in PALETTES"
          :key="palette.name"
          type="button"
          class="palette"
          :class="{ 'palette--active': activePalette === palette.name }"
          :style="{ '--fg': `#${palette.color}`, '--bg': `#${palette.bgcolor}` }"
          :aria-pressed="activePalette === palette.name"
          :aria-label="`Paleta ${palette.name}`"
          :title="palette.name"
          @click="applyPalette(palette)"
        >
          <span class="palette__module" aria-hidden="true" />
        </button>
      </div>
    </div>

    <div class="colors">
      <UiColorField v-model="design.color" label="Cor do código" :error="errors.color" />
      <UiColorField v-model="design.bgcolor" label="Cor de fundo" :error="errors.bgcolor" />
    </div>

    <Transition name="fade">
      <p v-if="colorWarning" class="warning" role="status">
        <TriangleAlert :size="15" aria-hidden="true" />
        {{ WARNING_TEXT[colorWarning] }}
      </p>
    </Transition>
  </div>
</template>

<style scoped>
.style {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.group__header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
}

.group__aside {
  color: var(--text-subtle);
  font-size: 13px;
}

.label {
  font-size: 14px;
  font-weight: 600;
}

/* Each palette is its background with one module of its ink: what the code will look like, nothing more. */
.palettes {
  display: grid;
  grid-template-columns: repeat(8, minmax(0, 1fr));
  gap: 10px;
  max-width: 480px;
  padding: 4px;
}

.palette {
  display: grid;
  place-items: center;
  aspect-ratio: 1;
  min-height: 40px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: var(--bg);
  box-shadow: inset 0 0 0 1px var(--swatch-ring);
  transition: box-shadow var(--duration), transform 120ms var(--ease-out);
}

.palette:active {
  transform: scale(0.94);
}

.palette__module {
  width: 40%;
  aspect-ratio: 1;
  border-radius: 30%;
  background: var(--fg);
  transition: transform 200ms var(--ease-out);
}

.palette:hover .palette__module {
  transform: scale(1.12);
}

.palette--active {
  box-shadow: inset 0 0 0 1px var(--swatch-ring), 0 0 0 3px var(--surface), 0 0 0 5px var(--accent);
}

.palette:focus-visible {
  box-shadow: var(--focus-ring);
}

.colors {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.warning {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 12px 14px;
  border-radius: var(--radius-md);
  background: var(--warning-soft);
  color: var(--warning);
  font-size: 13px;
}

.warning svg {
  flex-shrink: 0;
  margin-top: 2px;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity var(--duration);
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@container (max-width: 400px) {
  .palettes {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    max-width: 232px;
  }
}

@container (max-width: 340px) {
  .colors {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
