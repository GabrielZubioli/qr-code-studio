<script setup lang="ts">
import { LoaderCircle } from 'lucide-vue-next'

const props = withDefaults(defineProps<{
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  type?: 'button' | 'submit'
  loading?: boolean
  disabled?: boolean
  /** Icon-only button: square shape. Requires an aria-label. */
  icon?: boolean
}>(), {
  variant: 'secondary',
  size: 'md',
  type: 'button',
  loading: false,
  disabled: false,
  icon: false
})
</script>

<template>
  <button
    :type="props.type"
    class="button"
    :class="[`button--${props.variant}`, `button--${props.size}`, { 'button--icon': props.icon }]"
    :disabled="props.disabled || props.loading"
    :aria-busy="props.loading || undefined"
  >
    <LoaderCircle v-if="props.loading" class="button__spinner" :size="16" aria-hidden="true" />
    <slot />
  </button>
</template>

<style scoped>
.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  flex-shrink: 0;
  border: 0;
  border-radius: var(--radius-pill);
  font-weight: 600;
  white-space: nowrap;
  user-select: none;
  transition: background-color var(--duration), color var(--duration), transform 120ms var(--ease-out),
    box-shadow var(--duration);
}

.button :deep(svg) {
  flex-shrink: 0;
}

.button:active:not(:disabled) {
  transform: scale(0.97);
}

.button:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.button[aria-busy='true'] {
  cursor: progress;
  opacity: 0.85;
}

.button--sm {
  height: 36px;
  padding: 0 14px;
  font-size: 13.5px;
}

.button--md {
  height: 44px;
  padding: 0 20px;
  font-size: 14.5px;
}

.button--lg {
  height: 52px;
  padding: 0 24px;
  font-size: 15.5px;
}

.button--icon {
  padding: 0;
  aspect-ratio: 1;
}

.button--primary {
  background: var(--primary);
  color: var(--primary-text);
  box-shadow: 0 6px 16px -8px var(--primary);
}

.button--primary:hover:not(:disabled) {
  background: var(--primary-hover);
}

.button--secondary {
  background: var(--surface-2);
  color: var(--text);
}

.button--secondary:hover:not(:disabled) {
  background: var(--surface-hover);
}

.button--ghost {
  background: transparent;
  color: var(--text-muted);
}

.button--ghost:hover:not(:disabled) {
  background: var(--surface-2);
  color: var(--text);
}

.button--danger {
  background: var(--danger);
  color: #fff;
}

.button--danger:hover:not(:disabled) {
  filter: brightness(1.06);
}

.button__spinner {
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
