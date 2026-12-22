const STORAGE_KEY = 'qrcs:history'
export const HISTORY_LIMIT = 10

const STORAGE_MESSAGES = {
  unavailable: 'O armazenamento local está indisponível neste navegador. O histórico não será mantido ao recarregar.',
  corrupted: 'O histórico salvo estava corrompido e foi reiniciado.',
  quota: 'O armazenamento local está cheio. O histórico não pôde ser salvo.'
} as const

/** Drops anything in storage that isn't a well-formed history item (old versions, manual edits). */
function parseHistory(value: unknown): QrHistoryItem[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((entry: unknown): QrHistoryItem[] => {
    if (typeof entry !== 'object' || entry === null) return []
    const { id, createdAt, options, content } = entry as Record<string, unknown>
    if (typeof id !== 'string' || typeof createdAt !== 'string' || !isQrContent(content)) return []
    const validation = validateQrOptions(typeof options === 'object' && options !== null ? options as Record<string, unknown> : {})
    return validation.ok ? [{ id, createdAt, options: validation.value, content }] : []
  }).slice(0, HISTORY_LIMIT)
}

export const useHistoryStore = defineStore('history', () => {
  const items = ref<QrHistoryItem[]>([])
  /** False until localStorage has been read (it only exists in the browser). */
  const loaded = ref(false)
  const toast = useToast()

  function persist() {
    const result = writeStorage(STORAGE_KEY, items.value)
    if (!result.ok) toast.error('Histórico não salvo', STORAGE_MESSAGES[result.reason])
  }

  function load() {
    if (loaded.value) return
    const result = readStorage(STORAGE_KEY)
    if (result.ok) {
      items.value = parseHistory(result.value)
    }
    else {
      toast.error('Histórico indisponível', STORAGE_MESSAGES[result.reason])
      if (result.reason === 'corrupted') writeStorage(STORAGE_KEY, [])
    }
    loaded.value = true
  }

  /** Adds a generated QR code on top. Generating the same code again moves it up instead of duplicating it. */
  function add(options: QrOptions, content: QrContent): QrHistoryItem {
    const key = qrOptionsKey(options)
    const item: QrHistoryItem = { id: createId(), createdAt: new Date().toISOString(), options, content }
    items.value = [item, ...items.value.filter(entry => qrOptionsKey(entry.options) !== key)].slice(0, HISTORY_LIMIT)
    persist()
    return item
  }

  function remove(id: string) {
    items.value = items.value.filter(item => item.id !== id)
    persist()
  }

  function clear() {
    items.value = []
    persist()
  }

  return { items, loaded, load, add, remove, clear }
})
