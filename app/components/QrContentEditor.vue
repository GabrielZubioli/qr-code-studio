<script setup lang="ts">
import { ContactRound, Link2, Type, Wifi } from 'lucide-vue-next'

defineProps<{
  errors: QrContentErrors
  /** Over-capacity error coming from the options validation. */
  dataError?: string
  byteLength: number
  byteLimit: number
}>()

const kind = defineModel<QrContentKind>('kind', { required: true })
const drafts = defineModel<QrContentDrafts>('drafts', { required: true })

const tabs = [
  { kind: 'url', label: 'Link', icon: Link2 },
  { kind: 'text', label: 'Texto', icon: Type },
  { kind: 'wifi', label: 'Wi-Fi', icon: Wifi },
  { kind: 'contact', label: 'Contato', icon: ContactRound }
] as const satisfies readonly { kind: QrContentKind, label: string, icon: unknown }[]

const tabsId = useId()

/** Arrow-key navigation between tabs (WAI-ARIA tabs pattern). */
function onTabKeydown(event: KeyboardEvent) {
  const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key]
  if (!step) return
  event.preventDefault()
  const index = QR_CONTENT_KINDS.indexOf(kind.value)
  const next = QR_CONTENT_KINDS[(index + step + QR_CONTENT_KINDS.length) % QR_CONTENT_KINDS.length]
  if (!next) return
  kind.value = next
  nextTick(() => document.getElementById(`${tabsId}-${next}`)?.focus())
}
</script>

<template>
  <div class="content-editor">
    <div class="tabs" role="tablist" aria-label="Tipo de conteúdo" @keydown="onTabKeydown">
      <button
        v-for="tab in tabs"
        :id="`${tabsId}-${tab.kind}`"
        :key="tab.kind"
        type="button"
        role="tab"
        class="tab"
        :class="{ 'tab--active': kind === tab.kind }"
        :aria-selected="kind === tab.kind"
        :aria-controls="`${tabsId}-panel`"
        :tabindex="kind === tab.kind ? 0 : -1"
        @click="kind = tab.kind"
      >
        <component :is="tab.icon" :size="15" aria-hidden="true" />
        {{ tab.label }}
      </button>
    </div>

    <div :id="`${tabsId}-panel`" class="panel" role="tabpanel" :aria-labelledby="`${tabsId}-${kind}`">
      <UiField
        v-if="kind === 'url'"
        label="Endereço"
        hint="Se você omitir o protocolo, usamos https://."
        :error="errors.url ?? dataError"
      >
        <template #default="{ id, describedBy, invalid }">
          <input
            :id="id"
            v-model="drafts.url.url"
            class="input"
            type="url"
            inputmode="url"
            placeholder="https://supranet.com.br"
            autocomplete="url"
            spellcheck="false"
            :aria-invalid="invalid"
            :aria-describedby="describedBy"
          >
        </template>
      </UiField>

      <UiField v-else-if="kind === 'text'" label="Texto" :error="errors.text ?? dataError">
        <template #default="{ id, describedBy, invalid }">
          <textarea
            :id="id"
            v-model="drafts.text.text"
            class="input"
            rows="4"
            placeholder="Qualquer texto: um cupom, uma mensagem, um código…"
            :aria-invalid="invalid"
            :aria-describedby="describedBy"
          />
        </template>
      </UiField>

      <ContentWifiFields v-else-if="kind === 'wifi'" v-model="drafts.wifi" :errors="errors" :data-error="dataError" />

      <ContentContactFields v-else v-model="drafts.contact" :errors="errors" :data-error="dataError" />

      <div class="capacity" :class="{ 'capacity--over': byteLength > byteLimit }">
        <span class="capacity__bar" aria-hidden="true">
          <span :style="{ width: `${Math.min(100, (byteLength / byteLimit) * 100)}%` }" />
        </span>
        <p class="capacity__text mono">
          <span class="sr-only">Capacidade usada:</span>
          <strong>{{ byteLength.toLocaleString('pt-BR') }}</strong>/{{ byteLimit.toLocaleString('pt-BR') }} bytes
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.content-editor {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* Pill switch with a filled accent pill, as in the app's main switches. */
.tabs {
  display: flex;
  gap: 2px;
  padding: 4px;
  border-radius: var(--radius-pill);
  background: var(--surface-2);
}

.tab {
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  min-width: 0;
  height: 42px;
  padding: 0 10px;
  border: 0;
  border-radius: var(--radius-pill);
  background: transparent;
  color: var(--text-muted);
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
  transition: color var(--duration), background-color var(--duration), box-shadow var(--duration);
}

.tab:hover {
  color: var(--text);
}

.tab--active,
.tab--active:hover {
  background: var(--primary);
  color: var(--primary-text);
  box-shadow: 0 6px 14px -8px var(--primary);
}

.panel {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.capacity {
  display: flex;
  align-items: center;
  gap: 12px;
}

.capacity__bar {
  position: relative;
  flex: 1;
  height: 6px;
  overflow: hidden;
  border-radius: var(--radius-pill);
  background: var(--surface-2);
}

.capacity__bar span {
  position: absolute;
  inset: 0 auto 0 0;
  min-width: 6px;
  border-radius: inherit;
  background: var(--accent);
  transition: width 240ms var(--ease-out);
}

.capacity__text {
  color: var(--text-subtle);
  font-size: 12.5px;
  white-space: nowrap;
}

.capacity__text strong {
  color: var(--text);
  font-weight: 700;
}

.capacity--over .capacity__bar span {
  background: var(--danger);
}

.capacity--over .capacity__text,
.capacity--over .capacity__text strong {
  color: var(--danger);
}

@container (max-width: 420px) {
  .tab svg {
    display: none;
  }

  .tab {
    padding: 0 6px;
    font-size: 13.5px;
  }
}
</style>
