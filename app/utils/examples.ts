export interface QrExample {
  id: string
  label: string
  content: QrContent
  colors: Pick<QrDesign, 'color' | 'bgcolor'>
}

/** One-click starting points shown while the preview is empty. */
export const QR_EXAMPLES: readonly QrExample[] = [
  {
    id: 'site',
    label: 'Link de site',
    content: { kind: 'url', url: 'https://supranet.com.br' },
    colors: { color: '111111', bgcolor: 'ffffff' }
  },
  {
    id: 'wifi',
    label: 'Wi-Fi de visitantes',
    content: { kind: 'wifi', ssid: 'Visitantes', password: 'boas-vindas-2026', security: 'WPA', hidden: false },
    colors: { color: '1e3a8a', bgcolor: 'eff6ff' }
  },
  {
    id: 'contact',
    label: 'Cartão de contato',
    content: {
      kind: 'contact',
      name: 'Ana Souza',
      organization: 'Estúdio Aurora',
      phone: '+55 44 99999-0000',
      email: 'ana@exemplo.com.br',
      website: ''
    },
    colors: { color: '14532d', bgcolor: 'f0fdf4' }
  }
]
