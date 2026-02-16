const STORAGE_KEY = 'prp-steps-status'

export const STEP_ITEMS = [
  { id: 'step-1-landing', label: '01 — Landing & app shell' },
  { id: 'step-2-dashboard', label: '02 — Dashboard & analytics' },
  { id: 'step-3-practice', label: '03 — JD analysis workspace' },
  { id: 'step-4-history', label: '04 — History & recall' },
  { id: 'step-5-scoring', label: '05 — Interactive readiness scoring' },
  { id: 'step-6-company', label: '06 — Company intel & round mapping' },
  { id: 'step-7-tests', label: '07 — Test checklist' },
  { id: 'step-8-proof', label: '08 — Proof & submission' },
]

export function loadSteps() {
  if (typeof window === 'undefined') {
    return STEP_ITEMS.map((s) => ({ ...s, done: false }))
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return STEP_ITEMS.map((s) => ({ ...s, done: false }))
    }
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      return STEP_ITEMS.map((s) => ({ ...s, done: false }))
    }
    const map = new Map(parsed.map((p) => [p.id, p]))
    return STEP_ITEMS.map((s) => {
      const existing = map.get(s.id)
      return {
        ...s,
        done: !!existing?.done,
      }
    })
  } catch {
    return STEP_ITEMS.map((s) => ({ ...s, done: false }))
  }
}

export function saveSteps(steps) {
  if (typeof window === 'undefined') return
  const payload = steps.map(({ id, done }) => ({ id, done }))
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
}

export function resetSteps() {
  if (typeof window === 'undefined') return STEP_ITEMS.map((s) => ({ ...s, done: false }))
  window.localStorage.removeItem(STORAGE_KEY)
  return STEP_ITEMS.map((s) => ({ ...s, done: false }))
}

