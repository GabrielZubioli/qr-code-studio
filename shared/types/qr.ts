// goQR.me also supports EPS, but browsers can't preview it.
export type QrFormat = 'png' | 'svg' | 'jpeg' | 'gif'

export type QrEccLevel = 'L' | 'M' | 'Q' | 'H'

// Colors are 6-digit lowercase hex, without `#`.
export interface QrOptions {
  data: string
  size: number
  color: string
  bgcolor: string
  format: QrFormat
  ecc: QrEccLevel
}

export type QrDesign = Omit<QrOptions, 'data'>

export type QrOptionField = keyof QrOptions

export interface QrValidationIssue {
  field: QrOptionField
  message: string
}

export type QrValidationResult =
  | { ok: true, value: QrOptions }
  | { ok: false, issues: QrValidationIssue[] }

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
