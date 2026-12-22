<script setup lang="ts">
// Native color picker + editable hex input. The model is 6-digit hex without `#`, as the API expects.
const props = defineProps<{
  label: string
  presets?: readonly string[]
  error?: string
}>()

const model = defineModel<string>({ required: true })

/** Text being typed; only committed to the model when it is a valid color. */
const draft = ref(`#${model.value}`)
watch(model, (value) => {
  if (normalizeHexColor(draft.value) !== value) draft.value = `#${value}`
})

const invalidDraft = computed(() => normalizeHexColor(draft.value) === null)

function commitDraft() {
  const hex = normalizeHexColor(draft.value)
  if (hex) model.value = hex
}

function resetDraft() {
  draft.value = `#${model.value}`
}
</script>

<template>
  <UiField :label="props.label" :error="invalidDraft ? 'Use um hexadecimal, como #1a1a1a.' : props.error">
    <template #default="{ id, describedBy, invalid }">
      <div class="color">
        <label class="color__swatch" :style="{ backgroundColor: `#${model}` }">
          <span class="sr-only">Escolher {{ props.label.toLowerCase() }}</span>
          <input
            type="color"
            :value="`#${model}`"
            @input="model = ($event.target as HTMLInputElement).value.slice(1)"
          >
        </label>
        <input
          :id="id"
          v-model="draft"
          class="input color__hex"
          spellcheck="false"
          autocomplete="off"
          maxlength="7"
          :aria-invalid="invalid"
          :aria-describedby="describedBy"
          @input="commitDraft"
          @blur="resetDraft"
        >
      </div>
      <div v-if="props.presets?.length" class="color__presets" role="group" :aria-label="`Cores sugeridas para ${props.label.toLowerCase()}`">
        <button
          v-for="preset in props.presets"
          :key="preset"
          type="button"
          class="color__preset"
          :class="{ 'color__preset--active': preset === model }"
          :style="{ backgroundColor: `#${preset}` }"
          :aria-label="`#${preset}`"
          :aria-pressed="preset === model"
          @click="model = preset"
        />
      </div>
    </template>
  </UiField>
</template>

<style scoped>
.color {
  display: flex;
  gap: 8px;
}

.color__swatch {
  position: relative;
  flex-shrink: 0;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  box-shadow: inset 0 0 0 1px var(--swatch-ring);
  cursor: pointer;
}

.color__swatch:has(input:focus-visible) {
  box-shadow: var(--focus-ring);
}

.color__swatch input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
}

.color__hex {
  font-variant-numeric: tabular-nums;
  text-transform: lowercase;
}

.color__presets {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.color__preset {
  width: 22px;
  height: 22px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  box-shadow: inset 0 0 0 1px var(--swatch-ring);
  transition: transform var(--duration) var(--ease-out), box-shadow var(--duration);
}

.color__preset:hover {
  transform: scale(1.12);
}

.color__preset--active {
  box-shadow: inset 0 0 0 1px var(--swatch-ring), 0 0 0 2px var(--surface), 0 0 0 3.5px var(--text);
}

.color__preset:focus-visible {
  box-shadow: var(--focus-ring);
}
</style>
