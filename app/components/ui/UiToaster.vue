<script setup lang="ts">
import { CircleAlert, CircleCheck, Info, X } from 'lucide-vue-next'

const { toasts, dismiss } = useToast()
const icons = { success: CircleCheck, error: CircleAlert, info: Info }
</script>

<template>
  <div class="toaster" role="status" aria-live="polite">
    <TransitionGroup name="toast">
      <div v-for="toast in toasts" :key="toast.id" class="toast" :class="`toast--${toast.tone}`">
        <component :is="icons[toast.tone]" class="toast__icon" :size="16" aria-hidden="true" />
        <div class="toast__text">
          <p class="toast__title">
            {{ toast.title }}
          </p>
          <p v-if="toast.description" class="toast__description">
            {{ toast.description }}
          </p>
        </div>
        <button type="button" class="toast__close" aria-label="Fechar notificação" @click="dismiss(toast.id)">
          <X :size="14" aria-hidden="true" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toaster {
  position: fixed;
  z-index: 50;
  right: 20px;
  bottom: 20px;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
  width: min(360px, calc(100vw - 32px));
  pointer-events: none;
}

.toast {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  width: 100%;
  padding: 14px 14px 14px 16px;
  border-radius: var(--radius-md);
  background: var(--surface);
  color: var(--text);
  box-shadow: var(--shadow-lg), inset 0 0 0 1px var(--border);
  pointer-events: auto;
}

.toast__icon {
  flex-shrink: 0;
  margin-top: 2px;
}

.toast--success .toast__icon {
  color: var(--success);
}

.toast--error .toast__icon {
  color: var(--danger);
}

.toast--info .toast__icon {
  color: var(--text-muted);
}

.toast__text {
  flex: 1;
  min-width: 0;
}

.toast__title {
  font-weight: 600;
}

.toast__description {
  margin-top: 2px;
  color: var(--text-muted);
  font-size: 13px;
  overflow-wrap: anywhere;
}

.toast__close {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  margin: -6px -6px 0 0;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: inherit;
  opacity: 0.7;
}

.toast__close:hover {
  opacity: 1;
}

.toast-enter-active,
.toast-leave-active {
  transition: opacity 200ms var(--ease-out), transform 200ms var(--ease-out);
}

.toast-enter-from {
  opacity: 0;
  transform: translateY(8px) scale(0.98);
}

.toast-leave-to {
  opacity: 0;
  transform: scale(0.98);
}

.toast-leave-active {
  position: absolute;
}

@media (max-width: 640px) {
  .toaster {
    /* Top on phones: the bottom edge belongs to the thumb and to the apply bar. */
    top: calc(var(--header-height) + 8px);
    right: 16px;
    bottom: auto;
    left: 16px;
    width: auto;
    align-items: stretch;
  }
}
</style>
