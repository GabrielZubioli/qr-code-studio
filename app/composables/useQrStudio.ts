const PREFERENCES_KEY = 'qrcs:preferences'

export type QrStudioStatus = 'empty' | 'loading' | 'error' | 'stale' | 'ready'

function readDesignPreferences(): QrDesign | null {
  const stored = readStorage(PREFERENCES_KEY)
  if (!stored.ok || typeof stored.value !== 'object' || stored.value === null) return null
  const validation = validateQrOptions({ ...stored.value, data: 'preferences' })
  if (!validation.ok) return null
  const { data: _data, ...design } = validation.value
  return design
}

function cloneContent<T extends QrContent>(content: T): T {
  return { ...content }
}

/**
 * State and actions of the generator page: the content form, the design settings,
 * the current image and the history. Components only render and emit; the flow lives here.
 */
export function useQrStudio() {
  const toast = useToast()
  const history = useHistoryStore()
  const qr = useQrImage()

  const kind = ref<QrContentKind>('url')
  const drafts = ref<QrContentDrafts>(createEmptyDrafts())
  const design = ref<QrDesign>({ ...DEFAULT_QR_DESIGN })
  /** Errors are only shown after the first attempt, not while the user is still typing. */
  const attempted = ref(false)

  const content = computed<QrContent>(() => drafts.value[kind.value])
  const data = computed(() => encodeQrContent(content.value))
  const byteLength = computed(() => utf8ByteLength(data.value))
  const byteLimit = computed(() => QR_DATA_MAX_BYTES[design.value.ecc])

  const contentErrors = computed<QrContentErrors>(() => (attempted.value ? validateQrContent(content.value) : {}))
  const validation = computed(() => validateQrOptions({ data: data.value, ...design.value }))

  /** Errors for the design controls and the over-capacity error, which matter even before submitting. */
  const optionErrors = computed(() => {
    const errors: Partial<Record<QrOptionField, string>> = {}
    if (validation.value.ok) return errors
    for (const issue of validation.value.issues) {
      if (issue.field === 'data' && byteLength.value <= byteLimit.value) continue // "empty" is reported per field
      errors[issue.field] ??= issue.message
    }
    return errors
  })

  const generatedLabel = computed(() => {
    const item = history.items.find(entry => qr.image.value && qrOptionsKey(entry.options) === qrOptionsKey(qr.image.value.options))
    return item ? describeQrContent(item.content) : (qr.image.value?.options.data ?? '')
  })

  /** The preview no longer matches the form. */
  const isStale = computed(() => {
    const image = qr.image.value
    if (!image) return false
    return !validation.value.ok || qrOptionsKey(validation.value.value) !== qrOptionsKey(image.options)
  })

  /** Single source of truth for what the preview shows and which action is primary. */
  const status = computed<QrStudioStatus>(() => {
    if (qr.loading.value) return 'loading'
    if (qr.error.value) return 'error'
    if (!qr.image.value) return 'empty'
    return isStale.value ? 'stale' : 'ready'
  })

  function focusFirstInvalidField() {
    nextTick(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
  }

  async function render(options: QrOptions, source: QrContent, record: boolean) {
    const image = await qr.generate(options)
    if (!image) return
    if (record) {
      history.add(options, cloneContent(source))
      writeStorage(PREFERENCES_KEY, design.value)
      toast.success('QR Code gerado', 'Salvo no histórico.')
    }
  }

  async function generate() {
    attempted.value = true
    const hasContentErrors = Object.keys(validateQrContent(content.value)).length > 0
    if (hasContentErrors || !validation.value.ok) {
      focusFirstInvalidField()
      return
    }
    await render(validation.value.value, content.value, true)
  }

  function applyToForm(options: QrOptions, source: QrContent) {
    kind.value = source.kind
    drafts.value = { ...drafts.value, [source.kind]: cloneContent(source) }
    const { data: _data, ...nextDesign } = options
    design.value = nextDesign
    attempted.value = false
  }

  /** Brings a history entry back into the form and shows it again (fetched from the API, usually from cache). */
  async function restore(item: QrHistoryItem) {
    applyToForm(item.options, item.content)
    await render(item.options, item.content, false)
    if (qr.image.value) toast.info('Carregado do histórico', describeQrContent(item.content))
  }

  function download() {
    const image = qr.image.value
    if (!image) return
    const fileName = qrFileName(image.options, generatedLabel.value)
    saveBlob(image.blob, fileName)
    toast.success('Download iniciado', fileName)
  }

  /** Downloads a history entry without touching the form or the preview. */
  async function downloadFromHistory(item: QrHistoryItem) {
    try {
      const response = await fetch(buildQrProxyPath(item.options), { signal: AbortSignal.timeout(15_000) })
      if (!response.ok) {
        const failure = await qrErrorFromResponse(response)
        toast.error(failure.title, failure.message)
        return
      }
      const fileName = qrFileName(item.options, describeQrContent(item.content))
      saveBlob(await response.blob(), fileName)
      toast.success('Download iniciado', fileName)
    }
    catch {
      toast.error(QR_ERRORS.offline.title, QR_ERRORS.offline.message)
    }
  }

  /** Fills the form with a ready-made example and generates it. */
  async function loadExample(example: QrExample) {
    kind.value = example.content.kind
    drafts.value = { ...drafts.value, [example.content.kind]: cloneContent(example.content) }
    design.value = { ...design.value, ...example.colors }
    await generate()
  }

  async function copy(text: string, what: string) {
    if (await copyText(text)) toast.success(`${what} copiado`)
    else toast.error('Não foi possível copiar', 'Seu navegador bloqueou o acesso à área de transferência.')
  }

  const copyContent = () => qr.image.value && copy(qr.image.value.options.data, 'Conteúdo')
  const copyShareLink = () => qr.image.value && copy(`${location.origin}/?${qrOptionsKey(qr.image.value.options)}`, 'Link')

  function removeFromHistory(item: QrHistoryItem) {
    history.remove(item.id)
    toast.info('Removido do histórico')
  }

  function clearHistory() {
    history.clear()
    toast.info('Histórico limpo')
  }

  /** Client start-up: stored history and preferences, then a shared link (`/?data=…&size=…`) if present. */
  async function init(query: Record<string, unknown>) {
    history.load()
    const preferences = readDesignPreferences()
    if (preferences) design.value = preferences

    if (typeof query.data !== 'string') return false
    const shared = validateQrOptions(query)
    if (!shared.ok) {
      toast.error('Link inválido', shared.issues[0]?.message)
      return true
    }
    const source = contentFromData(shared.value.data)
    applyToForm(shared.value, source)
    await render(shared.value, source, true)
    return true
  }

  return {
    kind,
    drafts,
    design,
    byteLength,
    byteLimit,
    contentErrors,
    optionErrors,
    isStale,
    status,
    image: qr.image,
    error: qr.error,
    loading: qr.loading,
    history,
    init,
    generate,
    restore,
    download,
    downloadFromHistory,
    loadExample,
    copyContent,
    copyShareLink,
    removeFromHistory,
    clearHistory
  }
}
