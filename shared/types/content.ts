/** What the user is encoding. Each kind has its own form and is turned into a plain string for the API. */
export type QrContentKind = 'url' | 'text' | 'wifi' | 'contact'

export type WifiSecurity = 'WPA' | 'WEP' | 'nopass'

export interface UrlContent {
  kind: 'url'
  url: string
}

export interface TextContent {
  kind: 'text'
  text: string
}

export interface WifiContent {
  kind: 'wifi'
  ssid: string
  password: string
  security: WifiSecurity
  hidden: boolean
}

export interface ContactContent {
  kind: 'contact'
  name: string
  organization: string
  phone: string
  email: string
  website: string
}

export type QrContent = UrlContent | TextContent | WifiContent | ContactContent

/** One form draft per kind, so switching tabs never loses what was typed. */
export interface QrContentDrafts {
  url: UrlContent
  text: TextContent
  wifi: WifiContent
  contact: ContactContent
}

/** Field name → error message, for the content form of the given kind. */
export type QrContentErrors = Partial<Record<string, string>>

export interface QrHistoryItem {
  id: string
  /** ISO 8601 */
  createdAt: string
  options: QrOptions
  content: QrContent
}
