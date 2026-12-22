export interface QrImage {
  options: QrOptions
  blob: Blob
  /** Object URL of `blob`; revoked when the image is replaced. */
  url: string
}

const CLIENT_TIMEOUT_MS = 15_000

/** Resolves once the browser has actually decoded the image, so a broken file never counts as success. */
function decodeImage(url: string): Promise<void> {
  const image = new Image()
  image.src = url
  return image.decode()
}

/**
 * Fetches a QR code through /api/qr and keeps the latest one.
 * Only the most recent request can update the state, so fast repeated clicks never show a stale image.
 */
export function useQrImage() {
  const image = shallowRef<QrImage | null>(null)
  const error = ref<QrError | null>(null)
  const loading = ref(false)
  let latestRequest = 0

  function replaceImage(next: QrImage | null) {
    if (image.value) URL.revokeObjectURL(image.value.url)
    image.value = next
  }

  async function generate(options: QrOptions): Promise<QrImage | null> {
    const request = ++latestRequest
    loading.value = true
    error.value = null

    let failure: QrError | null = null
    let result: QrImage | null = null
    try {
      const response = await fetch(buildQrProxyPath(options), { signal: AbortSignal.timeout(CLIENT_TIMEOUT_MS) })
      if (!response.ok) {
        failure = await qrErrorFromResponse(response)
      }
      else {
        const blob = await response.blob()
        const url = URL.createObjectURL(blob)
        try {
          await decodeImage(url)
          result = { options, blob, url }
        }
        catch {
          URL.revokeObjectURL(url)
          failure = QR_ERRORS.unreadableImage
        }
      }
    }
    catch (cause) {
      failure = cause instanceof DOMException && cause.name === 'TimeoutError' ? QR_ERRORS.timeout : QR_ERRORS.offline
    }

    if (request !== latestRequest) {
      if (result) URL.revokeObjectURL(result.url)
      return null
    }
    loading.value = false
    error.value = failure
    replaceImage(result)
    return result
  }

  onScopeDispose(() => replaceImage(null))

  return { image: readonly(image), error: readonly(error), loading: readonly(loading), generate }
}
