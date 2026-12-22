<script setup lang="ts">
// Native <dialog>: focus trap, Esc to close and an inert background come for free.
const props = defineProps<{
  title: string
  description: string
  confirmLabel: string
}>()

const emit = defineEmits<{ confirm: [] }>()
const open = defineModel<boolean>('open', { required: true })
const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const titleId = useId()

watch(open, (value) => {
  if (value) dialog.value?.showModal()
  else dialog.value?.close()
})

function confirm() {
  emit('confirm')
  open.value = false
}
</script>

<template>
  <dialog
    ref="dialog"
    class="dialog"
    :aria-labelledby="titleId"
    @close="open = false"
    @click.self="open = false"
  >
    <div class="dialog__body">
      <h2 :id="titleId" class="dialog__title">
        {{ props.title }}
      </h2>
      <p class="dialog__description">
        {{ props.description }}
      </p>
      <div class="dialog__actions">
        <UiButton size="lg" autofocus @click="open = false">
          Cancelar
        </UiButton>
        <UiButton size="lg" variant="danger" @click="confirm">
          {{ props.confirmLabel }}
        </UiButton>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.dialog {
  width: min(420px, calc(100vw - 32px));
  padding: 0;
  border: 0;
  border-radius: var(--radius-xl);
  background: var(--surface);
  color: var(--text);
  box-shadow: var(--shadow-lg);
}

.dialog[open] {
  animation: dialog-in 180ms var(--ease-out);
}

.dialog::backdrop {
  background: rgb(10 10 12 / 0.45);
  backdrop-filter: blur(2px);
}

.dialog__body {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 28px;
}

.dialog__title {
  font-size: 22px;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.dialog__description {
  color: var(--text-muted);
}

.dialog__actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-top: 16px;
}

@keyframes dialog-in {
  from {
    opacity: 0;
    transform: translateY(6px) scale(0.98);
  }
}
</style>
