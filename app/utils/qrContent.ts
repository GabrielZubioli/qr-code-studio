// Turns each kind of content into the string encoded in the QR code, and validates the forms.

export const QR_CONTENT_KINDS: readonly QrContentKind[] = ['url', 'text', 'wifi', 'contact']

export function createEmptyDrafts(): QrContentDrafts {
  return {
    url: { kind: 'url', url: '' },
    text: { kind: 'text', text: '' },
    wifi: { kind: 'wifi', ssid: '', password: '', security: 'WPA', hidden: false },
    contact: { kind: 'contact', name: '', organization: '', phone: '', email: '', website: '' }
  }
}

/** Adds `https://` when the user typed a bare domain such as `supranet.com.br`. */
export function normalizeUrl(input: string): string {
  const url = input.trim()
  if (!url) return ''
  return /^[a-z][a-z\d+.-]*:/i.test(url) ? url : `https://${url}`
}

function isHttpUrl(input: string): boolean {
  try {
    const url = new URL(input)
    return (url.protocol === 'http:' || url.protocol === 'https:') && url.hostname.includes('.')
  }
  catch {
    return false
  }
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Wi-Fi QR escaping (ZXing "WIFI:" format): backslash-escape \ ; , : " */
function escapeWifi(value: string): string {
  return value.replace(/([\\;,:"])/g, '\\$1')
}

/** vCard 3.0 text escaping. */
function escapeVCard(value: string): string {
  return value.trim().replace(/\\/g, '\\\\').replace(/([;,])/g, '\\$1').replace(/\r?\n/g, '\\n')
}

export function encodeQrContent(content: QrContent): string {
  switch (content.kind) {
    case 'url':
      return normalizeUrl(content.url)
    case 'text':
      return content.text
    case 'wifi': {
      const password = content.security === 'nopass' ? '' : `P:${escapeWifi(content.password)};`
      const hidden = content.hidden ? 'H:true;' : ''
      return `WIFI:T:${content.security};S:${escapeWifi(content.ssid)};${password}${hidden};`
    }
    case 'contact': {
      const lines = ['BEGIN:VCARD', 'VERSION:3.0', `N:${escapeVCard(content.name)};;;;`, `FN:${escapeVCard(content.name)}`]
      if (content.organization.trim()) lines.push(`ORG:${escapeVCard(content.organization)}`)
      if (content.phone.trim()) lines.push(`TEL;TYPE=CELL:${escapeVCard(content.phone)}`)
      if (content.email.trim()) lines.push(`EMAIL:${escapeVCard(content.email)}`)
      if (content.website.trim()) lines.push(`URL:${escapeVCard(normalizeUrl(content.website))}`)
      lines.push('END:VCARD')
      return lines.join('\r\n')
    }
  }
}

export function validateQrContent(content: QrContent): QrContentErrors {
  const errors: QrContentErrors = {}
  switch (content.kind) {
    case 'url':
      if (!content.url.trim()) errors.url = 'Informe um link.'
      else if (!isHttpUrl(normalizeUrl(content.url))) errors.url = 'Link inválido. Exemplo: https://supranet.com.br'
      break
    case 'text':
      if (!content.text.trim()) errors.text = 'Digite o texto do QR Code.'
      break
    case 'wifi':
      if (!content.ssid.trim()) errors.ssid = 'Informe o nome da rede.'
      if (content.security === 'WPA' && (content.password.length < 8 || content.password.length > 63)) {
        errors.password = 'Senhas WPA/WPA2 têm de 8 a 63 caracteres.'
      }
      if (content.security === 'WEP' && !content.password) errors.password = 'Informe a senha da rede.'
      break
    case 'contact':
      if (!content.name.trim()) errors.name = 'Informe o nome do contato.'
      if (!content.phone.trim() && !content.email.trim()) errors.phone = 'Informe um telefone ou um e-mail.'
      if (content.email.trim() && !EMAIL.test(content.email.trim())) errors.email = 'E-mail inválido.'
      if (content.website.trim() && !isHttpUrl(normalizeUrl(content.website))) errors.website = 'Site inválido.'
      break
  }
  return errors
}

/** One-line human summary, used by the history list. */
export function describeQrContent(content: QrContent): string {
  switch (content.kind) {
    case 'url':
      return normalizeUrl(content.url).replace(/^https?:\/\//, '').replace(/\/$/, '')
    case 'text':
      return content.text.replace(/\s+/g, ' ').trim()
    case 'wifi':
      return content.ssid
    case 'contact':
      return [content.name, content.organization].filter(part => part.trim()).join(' · ')
  }
}

/** Guess the best form for a raw string (e.g. one received in a shared link). */
export function contentFromData(data: string): QrContent {
  return isHttpUrl(data.trim()) ? { kind: 'url', url: data.trim() } : { kind: 'text', text: data }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function stringFields(value: Record<string, unknown>, fields: readonly string[]): boolean {
  return fields.every(field => typeof value[field] === 'string')
}

/** Runtime guard for content read back from localStorage. */
export function isQrContent(value: unknown): value is QrContent {
  if (!isRecord(value)) return false
  switch (value.kind) {
    case 'url':
      return stringFields(value, ['url'])
    case 'text':
      return stringFields(value, ['text'])
    case 'wifi':
      return stringFields(value, ['ssid', 'password'])
        && ['WPA', 'WEP', 'nopass'].includes(String(value.security))
        && typeof value.hidden === 'boolean'
    case 'contact':
      return stringFields(value, ['name', 'organization', 'phone', 'email', 'website'])
    default:
      return false
  }
}
