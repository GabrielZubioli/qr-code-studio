import { describe, expect, test } from 'bun:test'
import {
  buildGoQrUrl,
  normalizeHexColor,
  QR_DATA_MAX_BYTES,
  qrOptionsKey,
  validateQrOptions
} from '../shared/utils/qr'
import { contrastRatio, qrColorWarning } from '../app/utils/color'
import { qrFileName, slugify } from '../app/utils/format'
import {
  contentFromData,
  describeQrContent,
  encodeQrContent,
  isQrContent,
  normalizeUrl,
  validateQrContent
} from '../app/utils/qrContent'

const VALID = { data: 'hello', size: 300, color: '111111', bgcolor: 'ffffff', format: 'png', ecc: 'M' } as const

describe('normalizeHexColor', () => {
  test('accepts short, long and #-prefixed hex, returns lowercase 6 digits', () => {
    expect(normalizeHexColor('#ABC')).toBe('aabbcc')
    expect(normalizeHexColor('1E3A8A')).toBe('1e3a8a')
    expect(normalizeHexColor('  #ff0000 ')).toBe('ff0000')
  })

  test('rejects anything else', () => {
    for (const bad of ['', '#ffff', 'gg0000', '255-0-0', '#1234567']) expect(normalizeHexColor(bad)).toBeNull()
  })
})

describe('validateQrOptions', () => {
  test('returns typed options for valid input, coercing query-string numbers', () => {
    const result = validateQrOptions({ ...VALID, size: '500', color: '#F00' })
    expect(result).toEqual({ ok: true, value: { ...VALID, size: 500, color: 'ff0000' } })
  })

  test('reports every invalid field', () => {
    const result = validateQrOptions({ data: ' ', size: 2000, color: 'nope', bgcolor: 'x', format: 'eps', ecc: 'Z' })
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.issues.map(issue => issue.field).sort()).toEqual(['bgcolor', 'color', 'data', 'ecc', 'format', 'size'])
    }
  })

  test('rejects sizes outside 10..1000 and non-integers', () => {
    for (const size of [9, 1001, 12.5, 'abc']) expect(validateQrOptions({ ...VALID, size }).ok).toBe(false)
    for (const size of [10, 1000]) expect(validateQrOptions({ ...VALID, size }).ok).toBe(true)
  })

  test('enforces the measured capacity in UTF-8 bytes, per ECC level', () => {
    const max = QR_DATA_MAX_BYTES.H
    expect(validateQrOptions({ ...VALID, ecc: 'H', data: 'a'.repeat(max) }).ok).toBe(true)
    expect(validateQrOptions({ ...VALID, ecc: 'H', data: 'a'.repeat(max + 1) }).ok).toBe(false)
    // "é" is 2 bytes: half as many characters fit.
    expect(validateQrOptions({ ...VALID, ecc: 'H', data: 'é'.repeat(max / 2 + 1) }).ok).toBe(false)
    expect(validateQrOptions({ ...VALID, ecc: 'L', data: 'é'.repeat(max / 2 + 1) }).ok).toBe(true)
  })
})

describe('buildGoQrUrl', () => {
  test('maps options to goQR.me parameters', () => {
    const url = new URL(buildGoQrUrl('https://api.qrserver.com/v1/create-qr-code/', { ...VALID, data: 'a&b=c' }))
    expect(url.searchParams.get('data')).toBe('a&b=c')
    expect(url.searchParams.get('size')).toBe('300x300')
    expect(url.searchParams.get('color')).toBe('111111')
    expect(url.searchParams.get('bgcolor')).toBe('ffffff')
    expect(url.searchParams.get('format')).toBe('png')
    expect(url.searchParams.get('ecc')).toBe('M')
  })

  test('qrOptionsKey is equal for equal options and different otherwise', () => {
    expect(qrOptionsKey({ ...VALID })).toBe(qrOptionsKey({ ...VALID }))
    expect(qrOptionsKey({ ...VALID })).not.toBe(qrOptionsKey({ ...VALID, size: 150 }))
  })
})

describe('content encoding', () => {
  test('URL: adds https:// to bare domains, keeps explicit schemes', () => {
    expect(normalizeUrl('supranet.com.br')).toBe('https://supranet.com.br')
    expect(normalizeUrl('http://a.com')).toBe('http://a.com')
    expect(encodeQrContent({ kind: 'url', url: ' nuxt.com/docs ' })).toBe('https://nuxt.com/docs')
  })

  test('Wi-Fi: escapes special characters and omits the password of open networks', () => {
    expect(encodeQrContent({ kind: 'wifi', ssid: 'Café; 5G', password: 'a:b\\c', security: 'WPA', hidden: true }))
      .toBe('WIFI:T:WPA;S:Café\\; 5G;P:a\\:b\\\\c;H:true;;')
    expect(encodeQrContent({ kind: 'wifi', ssid: 'Free', password: 'ignored', security: 'nopass', hidden: false }))
      .toBe('WIFI:T:nopass;S:Free;;')
  })

  test('Contact: builds a vCard 3.0 with only the filled fields', () => {
    const vcard = encodeQrContent({ kind: 'contact', name: 'Ana, Souza', organization: '', phone: '+55 44', email: 'ana@x.com', website: 'x.com' })
    expect(vcard.split('\r\n')).toEqual([
      'BEGIN:VCARD',
      'VERSION:3.0',
      'N:Ana\\, Souza;;;;',
      'FN:Ana\\, Souza',
      'TEL;TYPE=CELL:+55 44',
      'EMAIL:ana@x.com',
      'URL:https://x.com',
      'END:VCARD'
    ])
  })

  test('validation messages per kind', () => {
    expect(validateQrContent({ kind: 'url', url: 'not a url' }).url).toBeDefined()
    expect(validateQrContent({ kind: 'url', url: 'supranet.com.br' })).toEqual({})
    expect(validateQrContent({ kind: 'wifi', ssid: 'x', password: 'short', security: 'WPA', hidden: false }).password).toBeDefined()
    expect(validateQrContent({ kind: 'wifi', ssid: 'x', password: '', security: 'nopass', hidden: false })).toEqual({})
    expect(validateQrContent({ kind: 'contact', name: 'Ana', organization: '', phone: '', email: '', website: '' }).phone).toBeDefined()
  })

  test('describe, guess kind and guard stored content', () => {
    expect(describeQrContent({ kind: 'url', url: 'https://supranet.com.br/' })).toBe('supranet.com.br')
    expect(contentFromData('https://nuxt.com').kind).toBe('url')
    expect(contentFromData('just text').kind).toBe('text')
    expect(isQrContent({ kind: 'text', text: 'ok' })).toBe(true)
    expect(isQrContent({ kind: 'wifi', ssid: 'x' })).toBe(false)
    expect(isQrContent(null)).toBe(false)
  })
})

describe('colors and file names', () => {
  test('contrast ratio follows WCAG (black on white = 21)', () => {
    expect(contrastRatio('000000', 'ffffff')).toBeCloseTo(21, 1)
    expect(contrastRatio('777777', '777777')).toBeCloseTo(1, 5)
  })

  test('warns about low contrast and inverted colors', () => {
    expect(qrColorWarning('111111', 'ffffff')).toBeNull()
    expect(qrColorWarning('dddddd', 'ffffff')).toBe('low-contrast')
    expect(qrColorWarning('ffffff', '111111')).toBe('inverted')
  })

  test('file names are slugged and carry the right extension', () => {
    expect(slugify('Escritório; 5G!')).toBe('escritorio-5g')
    expect(qrFileName({ ...VALID, format: 'jpeg', size: 500 }, 'supranet.com.br')).toBe('qrcode-supranet-com-br-500px.jpg')
    expect(qrFileName({ ...VALID }, '!!!')).toBe('qrcode-conteudo-300px.png')
  })
})
