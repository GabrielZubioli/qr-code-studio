export type Theme = 'light' | 'dark'

const STORAGE_KEY = 'qrcs:theme'

/**
 * Light/dark theme. Until the user picks one, the OS preference applies (via CSS media query);
 * the choice is stored and re-applied before first paint by the inline script in nuxt.config.
 */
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
