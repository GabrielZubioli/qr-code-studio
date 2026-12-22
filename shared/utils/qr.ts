// Rules shared by the browser (instant feedback) and the /api/qr proxy (trust boundary).

export const QR_FORMATS: readonly QrFormat[] = ['png', 'svg', 'jpeg', 'gif']
export const QR_ECC_LEVELS: readonly QrEccLevel[] = ['L', 'M', 'Q', 'H']

export const QR_SIZE_MIN = 10
export const QR_SIZE_MAX = 1000

/**
 * Largest payload, in UTF-8 bytes, that goQR.me encodes for each ECC level.
 * Measured against the live API: one byte more and it returns HTTP 200 with an
 * error picture instead of a QR code, so this must be enforced before the call.
 */
export const QR_DATA_MAX_BYTES: Readonly<Record<QrEccLevel, number>> = {
  L: 2938,
  M: 2319,
  Q: 1655,
  H: 1268
}

export const QR_FORMAT_MIME: Readonly<Record<QrFormat, string>> = {
  png: 'image/png',
  svg: 'image/svg+xml',
  jpeg: 'image/jpeg',
  gif: 'image/gif'
}

export const DEFAULT_QR_DESIGN: Readonly<QrDesign> = {
  size: 300,
  color: '111111',
  bgcolor: 'ffffff',
  format: 'png',
  ecc: 'M'
}

const HEX_COLOR = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i

/** `#ABC`, `abc` or `#aabbcc` → `aabbcc`. Returns null for anything else. */
export function normalizeHexColor(input: string): string | null {
  const match = HEX_COLOR.exec(input.trim())
  if (!match?.[1]) return null
  const hex = match[1].toLowerCase()
  return hex.length === 3 ? hex.replace(/./g, c => c + c) : hex
}

export function utf8ByteLength(text: string): number {
  return new TextEncoder().encode(text).length
}

function isQrFormat(value: unknown): value is QrFormat {
  return typeof value === 'string' && (QR_FORMATS as readonly string[]).includes(value)
}

function isQrEccLevel(value: unknown): value is QrEccLevel {
  return typeof value === 'string' && (QR_ECC_LEVELS as readonly string[]).includes(value)
}

/** Accepts raw input (query string, JSON from storage, form state) and returns typed options or every problem found. */
export function validateQrOptions(input: Record<string, unknown>): QrValidationResult {
  const issues: QrValidationIssue[] = []

  const ecc = input.ecc ?? DEFAULT_QR_DESIGN.ecc
  if (!isQrEccLevel(ecc)) issues.push({ field: 'ecc', message: 'Nível de correção inválido. Use L, M, Q ou H.' })

  const data = typeof input.data === 'string' ? input.data : ''
  if (data.trim().length === 0) {
    issues.push({ field: 'data', message: 'Informe o conteúdo do QR Code.' })
  }
  else if (isQrEccLevel(ecc) && utf8ByteLength(data) > QR_DATA_MAX_BYTES[ecc]) {
    issues.push({
      field: 'data',
      message: `Conteúdo longo demais para o nível de correção ${ecc} (máximo de ${QR_DATA_MAX_BYTES[ecc]} bytes).`
    })
  }

  const size = Number(input.size ?? DEFAULT_QR_DESIGN.size)
  if (!Number.isInteger(size) || size < QR_SIZE_MIN || size > QR_SIZE_MAX) {
    issues.push({ field: 'size', message: `O tamanho deve ser um número inteiro entre ${QR_SIZE_MIN} e ${QR_SIZE_MAX} px.` })
  }

  const color = normalizeHexColor(String(input.color ?? DEFAULT_QR_DESIGN.color))
  if (!color) issues.push({ field: 'color', message: 'Cor do QR Code inválida. Use um hexadecimal como #111111.' })

  const bgcolor = normalizeHexColor(String(input.bgcolor ?? DEFAULT_QR_DESIGN.bgcolor))
  if (!bgcolor) issues.push({ field: 'bgcolor', message: 'Cor de fundo inválida. Use um hexadecimal como #ffffff.' })

  const format = input.format ?? DEFAULT_QR_DESIGN.format
  if (!isQrFormat(format)) issues.push({ field: 'format', message: `Formato não suportado. Use ${QR_FORMATS.join(', ')}.` })

  if (issues.length > 0 || !color || !bgcolor || !isQrFormat(format) || !isQrEccLevel(ecc)) {
    return { ok: false, issues }
  }
  return { ok: true, value: { data, size, color, bgcolor, format, ecc } }
}

function toSearchParams(options: QrOptions): URLSearchParams {
  return new URLSearchParams({
    data: options.data,
    size: String(options.size),
    color: options.color,
    bgcolor: options.bgcolor,
    format: options.format,
    ecc: options.ecc
  })
}

/** URL of the goQR.me "create-qr-code" endpoint for these options. */
export function buildGoQrUrl(baseUrl: string, options: QrOptions): string {
  const params = toSearchParams(options)
  // goQR.me expects `size` as WIDTHxHEIGHT. A 2-module quiet zone (works for raster and vector,
  // unlike `margin`) keeps the code scannable when the file is placed on a busy background.
  params.set('size', `${options.size}x${options.size}`)
  params.set('margin', '0')
  params.set('qzone', '2')
  return `${baseUrl}?${params}`
}

/** Path of our own proxy endpoint for these options. Same params, validated server-side. */
export function buildQrProxyPath(options: QrOptions): string {
  return `/api/qr?${toSearchParams(options)}`
}

/** Stable key for "same QR code" comparisons (history de-duplication, stale-preview detection). */
export function qrOptionsKey(options: QrOptions): string {
  return toSearchParams(options).toString()
}
