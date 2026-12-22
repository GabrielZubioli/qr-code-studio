<script setup lang="ts">
// Label + hint + error around one control. The slot receives the ids to wire up for accessibility.
defineProps<{
  label: string
  hint?: string
  error?: string
  optional?: boolean
}>()

const id = useId()
const messageId = `${id}-message`
</script>

<template>
  <div class="field">
    <div class="field__header">
      <label class="field__label" :for="id">{{ label }}</label>
      <span v-if="optional" class="field__optional">Opcional</span>
      <slot name="aside" />
    </div>
    <slot :id="id" :described-by="error || hint ? messageId : undefined" :invalid="Boolean(error)" />
    <p v-if="error" :id="messageId" class="field__message field__message--error" role="alert">
      {{ error }}
    </p>
    <p v-else-if="hint" :id="messageId" class="field__message">
      {{ hint }}
    </p>
  </div>
</template>

<style scoped>
.field {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.field__header {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.field__label {
  font-size: 14px;
  font-weight: 600;
}

.field__optional {
  color: var(--text-subtle);
  font-size: 12.5px;
}

.field__header :deep(> :last-child:not(.field__label):not(.field__optional)) {
  margin-left: auto;
}

.field__message {
  color: var(--text-subtle);
  font-size: 12.5px;
}

.field__message--error {
  color: var(--danger);
}
</style>
