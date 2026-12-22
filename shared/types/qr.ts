/** Image formats offered by the app. goQR.me also supports EPS, but browsers can't preview it. */
export type QrFormat = 'png' | 'svg' | 'jpeg' | 'gif'

/** Error correction level: share of the symbol that can be damaged and still be read. */
export type QrEccLevel = 'L' | 'M' | 'Q' | 'H'

/** Everything needed to request one QR code from goQR.me. Colors are 6-digit lowercase hex, without `#`. */
export interface QrOptions {
  data: string
  size: number
  color: string
  bgcolor: string
  format: QrFormat
  ecc: QrEccLevel
}

/** The visual settings of a QR code, i.e. everything except its content. */
export type QrDesign = Omit<QrOptions, 'data'>

export type QrOptionField = keyof QrOptions

export interface QrValidationIssue {
  field: QrOptionField
  message: string
}

export type QrValidationResult =
  | { ok: true, value: QrOptions }
  | { ok: false, issues: QrValidationIssue[] }

/** Body of an error response from `/api/qr` (the `data` field of the h3 error). */
export interface QrApiErrorData {
  code: QrApiErrorCode
  issues?: QrValidationIssue[]
}

export type QrApiErrorCode =
  | 'INVALID_OPTIONS'
  | 'UPSTREAM_TIMEOUT'
  | 'UPSTREAM_UNREACHABLE'
  | 'UPSTREAM_ERROR'
  | 'UPSTREAM_INVALID_RESPONSE'
