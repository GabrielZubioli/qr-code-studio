const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit'
})

export function formatDateTime(iso: string): string {
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? '' : dateFormatter.format(date)
}

export function slugify(text: string, maxLength = 40): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, maxLength)
    .replace(/^-+|-+$/g, '')
}

const FILE_EXTENSION: Readonly<Record<QrFormat, string>> = { png: 'png', svg: 'svg', jpeg: 'jpg', gif: 'gif' }

export function qrFileName(options: QrOptions, label: string): string {
  const slug = slugify(label) || 'conteudo'
  return `qrcode-${slug}-${options.size}px.${FILE_EXTENSION[options.format]}`
}

// crypto.randomUUID needs HTTPS or localhost.
export function createId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}
