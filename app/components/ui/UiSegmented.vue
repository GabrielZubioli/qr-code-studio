<script setup lang="ts" generic="T extends string | number">
defineProps<{
  options: readonly { value: T, label: string, hint?: string }[]
  label: string
  name: string
}>()

const model = defineModel<T>({ required: true })
</script>

<template>
  <div class="segmented" role="radiogroup" :aria-label="label">
    <label
      v-for="option in options"
      :key="option.value"
      class="segmented__option"
      :class="{ 'segmented__option--active': model === option.value }"
      :title="option.hint"
    >
      <input
        v-model="model"
        class="sr-only"
        type="radio"
        :name="name"
        :value="option.value"
      >
      <span>{{ option.label }}</span>
    </label>
  </div>
</template>

<style scoped>
/* Pill track with a raised active pill, as in Habitual Fit's Agenda/Rotinas switch. */
.segmented {
  display: flex;
  gap: 2px;
  padding: 4px;
  border-radius: var(--radius-pill);
  background: var(--surface-2);
}

.segmented__option {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
  height: 40px;
  padding: 0 8px;
  border-radius: var(--radius-pill);
  color: var(--text-muted);
  font-size: 14px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  cursor: pointer;
  user-select: none;
  transition: background-color var(--duration), color var(--duration), box-shadow var(--duration);
}

.segmented__option:hover {
  color: var(--text);
}

.segmented__option--active,
.segmented__option--active:hover {
  background: var(--surface);
  color: var(--text);
  box-shadow: 0 1px 2px rgb(16 24 40 / 0.08), 0 2px 8px -2px rgb(16 24 40 / 0.1);
}

:root[data-theme='dark'] .segmented__option--active {
  background: var(--surface-hover);
}

.segmented:has(input:focus-visible) {
  box-shadow: var(--focus-ring);
}
</style>
