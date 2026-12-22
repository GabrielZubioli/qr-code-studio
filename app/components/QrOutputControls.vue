<script setup lang="ts">
defineProps<{
  errors: Partial<Record<QrOptionField, string>>
}>()

const design = defineModel<QrDesign>({ required: true })

const sizeOptions = [150, 300, 500, 1000].map(size => ({ value: size, label: `${size}` }))

const FORMAT_HINTS: Readonly<Record<QrFormat, string>> = {
  png: 'Sem perdas. Ideal para telas, apresentações e documentos.',
  svg: 'Vetorial: amplia sem perder nitidez. Ideal para gráfica.',
  jpeg: 'Compatível com qualquer sistema, com leve compressão.',
  gif: 'Formato legado, para sistemas que só aceitam GIF.'
}
const formatOptions = QR_FORMATS.map(format => ({ value: format, label: format.toUpperCase() }))

const ECC_HINTS: Readonly<Record<QrEccLevel, string>> = {
  L: 'Recupera até 7% de dano. Cabe mais conteúdo.',
  M: 'Recupera até 15% de dano. Equilíbrio recomendado.',
  Q: 'Recupera até 25% de dano. Bom para impressos.',
  H: 'Recupera até 30% de dano. Máxima resistência.'
}
const eccOptions = QR_ECC_LEVELS.map(level => ({ value: level, label: level }))

const size = computed({
  get: () => design.value.size,
  set: (value: number) => {
    design.value = { ...design.value, size: value }
  }
})
</script>

<template>
  <div class="output">
    <UiField label="Tamanho" hint="Largura e altura em pixels (unidades lógicas no SVG)." :error="errors.size">
      <template #default="{ id, describedBy, invalid }">
        <div class="size">
          <UiSegmented v-model="size" class="size__presets" :options="sizeOptions" label="Tamanhos sugeridos" name="size" />
          <div class="size__custom">
            <input
              :id="id"
              v-model.number="size"
              class="input mono"
              type="number"
              inputmode="numeric"
              :min="QR_SIZE_MIN"
              :max="QR_SIZE_MAX"
              step="10"
              :aria-invalid="invalid"
              :aria-describedby="describedBy"
            >
            <span class="size__unit" aria-hidden="true">px</span>
          </div>
        </div>
      </template>
    </UiField>

    <div class="row">
      <div class="group">
        <span class="label">Formato</span>
        <UiSegmented v-model="design.format" :options="formatOptions" label="Formato da imagem" name="format" />
        <p class="hint">
          {{ FORMAT_HINTS[design.format] }}
        </p>
      </div>
      <div class="group">
        <span class="label">Correção de erros</span>
        <UiSegmented v-model="design.ecc" :options="eccOptions" label="Nível de correção de erros" name="ecc" />
        <p class="hint">
          {{ ECC_HINTS[design.ecc] }}
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.output {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.size {
  display: flex;
  align-items: center;
  gap: 8px;
}

.size__presets {
  flex: 1;
}

.size__custom {
  position: relative;
  flex-shrink: 0;
  width: 112px;
}

.size__custom .input {
  padding-right: 36px;
}

.size__unit {
  position: absolute;
  top: 50%;
  right: 16px;
  transform: translateY(-50%);
  color: var(--text-subtle);
  font-size: 12px;
  pointer-events: none;
}

.row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.group {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.label {
  font-size: 14px;
  font-weight: 600;
}

.hint {
  color: var(--text-subtle);
  font-size: 12.5px;
}

@container (max-width: 400px) {
  .row {
    grid-template-columns: minmax(0, 1fr);
  }
}

@container (max-width: 380px) {
  .size {
    flex-direction: column;
    align-items: stretch;
  }

  .size__custom {
    width: 100%;
  }
}
</style>
