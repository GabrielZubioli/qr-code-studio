<script setup lang="ts">
const props = defineProps<{
  items: QrHistoryItem[]
  loaded: boolean
  activeKey: string | null
}>()

const emit = defineEmits<{
  select: [item: QrHistoryItem]
  download: [item: QrHistoryItem]
  remove: [item: QrHistoryItem]
  clear: []
}>()

const confirmOpen = ref(false)

const clearDescription = computed(() => {
  const subject = props.items.length === 1
    ? 'O QR Code salvo será removido'
    : `Os ${props.items.length} QR Codes salvos serão removidos`
  return `${subject} deste navegador. Essa ação não pode ser desfeita.`
})
</script>

<template>
  <section id="historico" class="history" aria-labelledby="history-title">
    <div class="container">
      <header class="history__header">
        <div class="history__heading">
          <p class="eyebrow">
            Recentes
          </p>
          <h2 id="history-title" class="history__title display">
            Histórico
          </h2>
          <p class="history__lead">
            Seus últimos {{ HISTORY_LIMIT }} códigos ficam salvos neste navegador.
          </p>
        </div>
        <div class="history__tools">
          <span class="history__count mono" aria-live="polite">{{ items.length }} de {{ HISTORY_LIMIT }}</span>
          <UiButton v-if="items.length" variant="ghost" size="sm" class="history__clear" @click="confirmOpen = true">
            Limpar
          </UiButton>
        </div>
      </header>

      <ul v-if="!loaded" class="list" aria-hidden="true">
        <li v-for="n in 4" :key="n" class="skeleton card" />
      </ul>

      <div v-else-if="!items.length" class="empty card">
        <p class="empty__title">
          Nada por aqui ainda
        </p>
        <p class="empty__text">
          Cada QR Code gerado aparece nesta lista, pronto para abrir de novo ou baixar.
        </p>
      </div>

      <TransitionGroup v-else tag="ul" name="row" class="list">
        <QrHistoryItem
          v-for="item in items"
          :key="item.id"
          :item="item"
          :active="activeKey === qrOptionsKey(item.options)"
          @select="emit('select', item)"
          @download="emit('download', item)"
          @remove="emit('remove', item)"
        />
      </TransitionGroup>
    </div>

    <UiConfirmDialog
      v-model:open="confirmOpen"
      title="Limpar o histórico?"
      :description="clearDescription"
      confirm-label="Limpar tudo"
      @confirm="emit('clear')"
    />
  </section>
</template>

<style scoped>
.history {
  margin-top: 88px;
}

.history__header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px 24px;
  margin-bottom: 20px;
  padding: 0 4px;
}

.history__heading {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.history__title {
  font-size: clamp(32px, 3.6vw, 44px);
}

.history__lead {
  color: var(--text-muted);
}

.history__tools {
  display: flex;
  align-items: center;
  gap: 10px;
}

.history__count {
  display: inline-flex;
  align-items: center;
  height: 36px;
  padding: 0 14px;
  border-radius: var(--radius-pill);
  background: var(--accent-soft);
  color: var(--accent-text);
  font-size: 13.5px;
  font-weight: 700;
}

.history__clear {
  background: var(--surface);
  color: var(--text);
  box-shadow: var(--shadow-sm), inset 0 0 0 1px var(--border);
}

.list {
  position: relative;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.empty {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 28px;
}

.empty__title {
  font-size: 17px;
  font-weight: 700;
}

.empty__text {
  color: var(--text-muted);
}

.skeleton {
  height: 96px;
  animation: pulse 1.4s ease-in-out infinite;
}

@media (max-width: 859px) {
  .history {
    margin-top: 64px;
  }

  .list {
    grid-template-columns: minmax(0, 1fr);
  }
}

/* ---------- Motion ---------- */
.row-enter-active,
.row-leave-active {
  transition: opacity 200ms var(--ease-out), transform 200ms var(--ease-out);
}

.row-move {
  transition: transform 260ms var(--ease-out);
}

.row-enter-from,
.row-leave-to {
  opacity: 0;
  transform: scale(0.98);
}

@keyframes pulse {
  50% {
    opacity: 0.5;
  }
}
</style>
