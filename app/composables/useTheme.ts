export type Theme = 'light' | 'dark'

const STORAGE_KEY = 'qrcs:theme'

// Until the user picks a theme the OS preference applies; the inline script in nuxt.config
// re-applies a stored choice before first paint.
export function useTheme() {
  const theme = useState<Theme | null>('theme', () => null)

  function current(): Theme {
    const explicit = document.documentElement.dataset.theme
    if (explicit === 'light' || explicit === 'dark') return explicit
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }

  onMounted(() => {
    theme.value = current()
  })

  function toggle() {
    const next: Theme = current() === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    writeStorage(STORAGE_KEY, next)
    theme.value = next
  }

  return { theme: readonly(theme), toggle }
}
