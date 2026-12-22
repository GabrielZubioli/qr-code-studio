/** WCAG relative luminance of a 6-digit hex color (no `#`). */
function luminance(hex: string): number {
  const channels = [0, 2, 4].map((start) => {
    const value = parseInt(hex.slice(start, start + 2), 16) / 255
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  const [r = 0, g = 0, b = 0] = channels
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrastRatio(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]
  return (light + 0.05) / (dark + 0.05)
}

export type ColorWarning = 'low-contrast' | 'inverted'

/**
 * Scanners need strong contrast and many expect dark modules on a light background.
 * Returns the most serious problem with a foreground/background pair, if any.
 */
export function qrColorWarning(color: string, bgcolor: string): ColorWarning | null {
  if (contrastRatio(color, bgcolor) < 3) return 'low-contrast'
  if (luminance(color) > luminance(bgcolor)) return 'inverted'
  return null
}
