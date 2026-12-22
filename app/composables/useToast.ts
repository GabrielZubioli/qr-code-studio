export type ToastTone = 'success' | 'error' | 'info'

export interface Toast {
  id: string
  tone: ToastTone
  title: string
  description?: string
}

const MAX_VISIBLE = 3

export function useToast() {
  const toasts = useState<Toast[]>('toasts', () => [])

  function dismiss(id: string) {
    toasts.value = toasts.value.filter(toast => toast.id !== id)
  }

  function push(tone: ToastTone, title: string, description?: string) {
    const toast: Toast = { id: createId(), tone, title, description }
    toasts.value = [...toasts.value.slice(-(MAX_VISIBLE - 1)), toast]
    if (import.meta.client) setTimeout(() => dismiss(toast.id), tone === 'error' ? 7000 : 4000)
  }

  return {
    toasts: readonly(toasts),
    dismiss,
    success: (title: string, description?: string) => push('success', title, description),
    error: (title: string, description?: string) => push('error', title, description),
    info: (title: string, description?: string) => push('info', title, description)
  }
}
