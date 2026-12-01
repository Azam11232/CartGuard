/**
 * Local persistence for the CartGuard demo. Everything lives in the browser;
 * nothing is sent to a server.
 */
const KEY = 'cartguard:v1'

export function loadJson<T>(): T | null {
  try {
    const raw = window.localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

export function saveJson(value: unknown): boolean {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function clearStorage(): void {
  try {
    window.localStorage.removeItem(KEY)
  } catch {
    /* storage unavailable */
  }
}
