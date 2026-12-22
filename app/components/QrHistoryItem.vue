<script setup lang="ts">
import { ContactRound, Download, Link2, Trash2, Type, Wifi } from 'lucide-vue-next'

const props = defineProps<{
  item: QrHistoryItem
  active: boolean
}>()

defineEmits<{
  select: []
  download: []
  remove: []
}>()

const KIND = {
  url: { icon: Link2, label: 'Link' },
  text: { icon: Type, label: 'Texto' },
  wifi: { icon: Wifi, label: 'Wi-Fi' },
  contact: { icon: ContactRound, label: 'Contato' }
} as const

const kind = computed(() => KIND[props.item.content.kind])
const description = computed(() => describeQrContent(props.item.content) || props.item.options.data)
const thumbnail = computed(() => buildQrProxyPath(props.item.options))
</script>

<template>
  <li class="row card" :class="{ 'row--active': active }">
    <button
      type="button"
      class="row__open"
      :aria-current="active || undefined"
      :aria-label="`Abrir ${kind.label.toLowerCase()}: ${description}`"
      @click="$emit('select')"
    >
      <span class="row__thumb">
        <img :src="thumbnail" alt="" loading="lazy" decoding="async">
      </span>
      <span class="row__body">
        <span class="row__title">{{ description }}</span>
        <span class="row__meta">
          <span class="chip">
            <component :is="kind.icon" :size="12" aria-hidden="true" />
            {{ kind.label }}
          </span>
          <span class="mono">{{ item.options.format.toUpperCase() }} · {{ item.options.size }} px</span>
          <time class="row__date" :datetime="item.createdAt">{{ formatDateTime(item.createdAt) }}</time>
        </span>
      </span>
    </button>

    <div class="row__actions">
      <button type="button" class="row__action" :aria-label="`Baixar ${description}`" title="Baixar" @click="$emit('download')">
        <Download :size="17" aria-hidden="true" />
      </button>
      <button
        type="button"
        class="row__action row__action--danger"
        :aria-label="`Excluir ${description} do histórico`"
        title="Excluir"
        @click="$emit('remove')"
      >
        <Trash2 :size="17" aria-hidden="true" />
      </button>
    </div>
  </li>
</template>

<style scoped>
.row {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  padding: 12px 14px 12px 12px;
  transition: box-shadow var(--duration), transform 160ms var(--ease-out);
}

.row:hover {
  box-shadow: var(--shadow-lg);
}

.row--active {
  box-shadow: var(--shadow-card), inset 0 0 0 2px var(--accent);
}

.row__open {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 14px;
  min-width: 0;
  padding: 0;
  border: 0;
  border-radius: var(--radius-md);
  background: transparent;
  text-align: left;
}

.row__open:active {
  transform: scale(0.99);
}

/* Icon tile, as in the app's list rows: here it holds the code itself. */
.row__thumb {
  flex-shrink: 0;
  display: grid;
  place-items: center;
  width: 68px;
  height: 68px;
  border-radius: 18px;
  background: var(--surface-2);
}

.row__thumb img {
  width: 50px;
  height: 50px;
  border-radius: 6px;
  object-fit: contain;
}

.row__body {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.row__title {
  overflow: hidden;
  font-size: 16px;
  font-weight: 700;
  letter-spacing: -0.01em;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.row__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 10px;
  color: var(--text-subtle);
  font-size: 13px;
}

.chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 24px;
  padding: 0 9px;
  border-radius: var(--radius-pill);
  background: var(--accent-soft);
  color: var(--accent-text);
  font-size: 12px;
  font-weight: 700;
}

.row__actions {
  display: flex;
  flex-shrink: 0;
  gap: 6px;
}

.row__action {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: var(--surface-2);
  color: var(--text-muted);
  transition: background-color var(--duration), color var(--duration), transform 120ms var(--ease-out);
}

.row__action:hover {
  background: var(--surface-hover);
  color: var(--text);
}

.row__action--danger:hover {
  background: var(--danger-soft);
  color: var(--danger);
}

.row__action:active {
  transform: scale(0.94);
}

@media (max-width: 420px) {
  .row__date {
    display: none;
  }

  .row__thumb {
    width: 56px;
    height: 56px;
    border-radius: 16px;
  }

  .row__thumb img {
    width: 42px;
    height: 42px;
  }

  .row__action {
    width: 40px;
    height: 40px;
  }
}
</style>
