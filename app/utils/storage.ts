// localStorage can be missing (private mode, disabled cookies), full, or hold corrupted data.
// These helpers never throw; they tell the caller what went wrong instead.

export type StorageReadResult =
  | { ok: true, value: unknown }
  | { ok: false, reason: 'unavailable' | 'corrupted' }

export type StorageWriteResult =
  | { ok: true }
  | { ok: false, reason: 'unavailable' | 'quota' }

export function readStorage(key: string): StorageReadResult {
  let raw: string | null
  try {
    raw = window.localStorage.getItem(key)
  }
  catch {
    return { ok: false, reason: 'unavailable' }
  }
  if (raw === null) return { ok: true, value: null }
  try {
    return { ok: true, value: JSON.parse(raw) as unknown }
  }
  catch {
    return { ok: false, reason: 'corrupted' }
  }
}

export function writeStorage(key: string, value: unknown): StorageWriteResult {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
    return { ok: true }
  }
  catch (error) {
    const quota = error instanceof DOMException && (error.name === 'QuotaExceededError' || error.code === 22)
    return { ok: false, reason: quota ? 'quota' : 'unavailable' }
  }
}
