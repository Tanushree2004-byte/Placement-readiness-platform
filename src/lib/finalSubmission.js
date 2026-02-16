const STORAGE_KEY = 'prp_final_submission'

const EMPTY = {
  lovableProjectUrl: '',
  githubUrl: '',
  liveUrl: '',
  updatedAt: '',
}

export function loadFinalSubmission() {
  if (typeof window === 'undefined') return { ...EMPTY }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...EMPTY }
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return { ...EMPTY }
    return {
      ...EMPTY,
      ...parsed,
    }
  } catch {
    return { ...EMPTY }
  }
}

export function isValidUrl(url) {
  if (!url || typeof url !== 'string') return false
  const trimmed = url.trim()
  if (!trimmed) return false
  try {
    const u = new URL(trimmed)
    return u.protocol === 'http:' || u.protocol === 'https:'
  } catch {
    return false
  }
}

export function saveFinalSubmission(update) {
  if (typeof window === 'undefined') return
  const current = loadFinalSubmission()
  const next = {
    ...current,
    ...update,
    updatedAt: new Date().toISOString(),
  }
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
}

