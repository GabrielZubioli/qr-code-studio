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

// One draft per kind, so switching tabs keeps what was typed.
export interface QrContentDrafts {
  url: UrlContent
  text: TextContent
  wifi: WifiContent
  contact: ContactContent
}

export type QrContentErrors = Partial<Record<string, string>>

export interface QrHistoryItem {
  id: string
  /** ISO 8601 */
  createdAt: string
  options: QrOptions
  content: QrContent
}
