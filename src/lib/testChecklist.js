const STORAGE_KEY = 'prp-test-checklist'

export const TEST_ITEMS = [
  {
    id: 'jd-required',
    label: 'JD required validation works',
    hint: 'Try analyzing with an empty JD and confirm a clear error appears.',
  },
  {
    id: 'jd-short-warning',
    label: 'Short JD warning shows for <200 chars',
    hint: 'Use a very short JD and check for the calm warning message.',
  },
  {
    id: 'skills-grouping',
    label: 'Skills extraction groups correctly',
    hint: 'Paste a JD with React, Node.js, SQL and verify grouping by category.',
  },
  {
    id: 'round-mapping',
    label: 'Round mapping changes based on company + skills',
    hint: 'Compare Amazon + DSA vs startup + React/Node flows.',
  },
  {
    id: 'score-deterministic',
    label: 'Score calculation is deterministic',
    hint: 'Re-run the same JD twice and confirm the score is identical.',
  },
  {
    id: 'toggles-update',
    label: 'Skill toggles update score live',
    hint: 'Click skill tags and watch the readiness score adjust in real time.',
  },
  {
    id: 'persist-after-refresh',
    label: 'Changes persist after refresh',
    hint: 'Refresh after toggling skills and confirm state is restored.',
  },
  {
    id: 'history-load',
    label: 'History saves and loads correctly',
    hint: 'Open an entry from History and verify the full analysis matches.',
  },
  {
    id: 'export-correct',
    label: 'Export buttons copy the correct content',
    hint: 'Use the export buttons and paste into a note to verify contents.',
  },
  {
    id: 'no-console-errors',
    label: 'No console errors on core pages',
    hint: 'Navigate through Landing, Dashboard, JD Analysis, History and inspect the console.',
  },
]

export function loadTestChecklist() {
  if (typeof window === 'undefined') return TEST_ITEMS.map((item) => ({ ...item, done: false }))
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return TEST_ITEMS.map((item) => ({ ...item, done: false }))
    }
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      return TEST_ITEMS.map((item) => ({ ...item, done: false }))
    }
    // Ensure we always have all 10 ids
    const map = new Map(parsed.map((p) => [p.id, p]))
    return TEST_ITEMS.map((item) => {
      const existing = map.get(item.id)
      return {
        ...item,
        done: !!existing?.done,
      }
    })
  } catch {
    return TEST_ITEMS.map((item) => ({ ...item, done: false }))
  }
}

export function saveTestChecklist(items) {
  if (typeof window === 'undefined') return
  const payload = items.map(({ id, done }) => ({ id, done }))
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
}

export function resetTestChecklist() {
  if (typeof window === 'undefined') return TEST_ITEMS.map((item) => ({ ...item, done: false }))
  window.localStorage.removeItem(STORAGE_KEY)
  return TEST_ITEMS.map((item) => ({ ...item, done: false }))
}

