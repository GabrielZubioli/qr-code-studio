// Proxy to goQR.me: validates options (the API silently falls back to defaults or returns an
// error picture with HTTP 200 on bad input), enforces a timeout and checks what comes back.

function fail(statusCode: number, message: string, data: QrApiErrorData): never {
  // statusMessage must stay short and ASCII (it becomes the HTTP reason phrase); the text goes in `message`.
  throw createError({ statusCode, statusMessage: data.code, message, data })
}

export default defineEventHandler(async (event) => {
  const validation = validateQrOptions(getQuery(event))
  if (!validation.ok) {
    fail(422, validation.issues[0]?.message ?? 'Parâmetros inválidos.', { code: 'INVALID_OPTIONS', issues: validation.issues })
  }
  const options = validation.value
  const { qrApiBaseUrl, qrApiTimeoutMs } = useRuntimeConfig(event)

  let response: Response
  try {
    response = await fetch(buildGoQrUrl(qrApiBaseUrl, options), {
      signal: AbortSignal.timeout(Number(qrApiTimeoutMs))
    })
  }
  catch (error) {
    if (error instanceof DOMException && error.name === 'TimeoutError') {
      fail(504, 'O serviço goQR.me demorou demais para responder.', { code: 'UPSTREAM_TIMEOUT' })
    }
    console.error('[api/qr] goQR.me unreachable:', error)
    fail(502, 'Não foi possível conectar ao serviço goQR.me.', { code: 'UPSTREAM_UNREACHABLE' })
  }

  if (!response.ok) {
    const detail = (await response.text().catch(() => '')).slice(0, 200)
    console.error(`[api/qr] goQR.me responded ${response.status}:`, detail)
    fail(502, `O serviço goQR.me recusou a solicitação (HTTP ${response.status}).`, { code: 'UPSTREAM_ERROR' })
  }

  const expectedMime = QR_FORMAT_MIME[options.format]
  const contentType = response.headers.get('content-type') ?? ''
  const body = new Uint8Array(await response.arrayBuffer())
  if (!contentType.startsWith(expectedMime) || body.byteLength === 0) {
    console.error(`[api/qr] unexpected response: "${contentType}", ${body.byteLength} bytes`)
    fail(502, 'O serviço goQR.me retornou uma resposta inesperada.', { code: 'UPSTREAM_INVALID_RESPONSE' })
  }

  setResponseHeaders(event, {
    'content-type': expectedMime,
    // Same options always produce the same image, so browsers may cache it for good.
    'cache-control': 'public, max-age=31536000, immutable',
    'x-content-type-options': 'nosniff',
    // SVG is served from our origin: forbid scripts if someone opens it directly.
    'content-security-policy': 'default-src \'none\'; style-src \'unsafe-inline\''
  })
  return body
})
