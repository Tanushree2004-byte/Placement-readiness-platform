const STORAGE_KEY = 'placement-readiness-history'

function normalizeHistoryEntry(raw) {
  if (!raw || typeof raw !== 'object') return null

  const now = new Date().toISOString()

  const safeString = (value) =>
    typeof value === 'string' ? value : value ? String(value) : ''

  const baseScore =
    typeof raw.baseScore === 'number'
      ? raw.baseScore
      : typeof raw.readinessScore === 'number'
        ? raw.readinessScore
        : 0

  const finalScore =
    typeof raw.finalScore === 'number'
      ? raw.finalScore
      : typeof raw.readinessScore === 'number'
        ? raw.readinessScore
        : baseScore

  const extracted = raw.extractedSkills && typeof raw.extractedSkills === 'object'
    ? raw.extractedSkills
    : {}

  const ensureArray = (arr) => (Array.isArray(arr) ? arr : [])

  const extractedSkills = {
    coreCS: ensureArray(extracted.coreCS),
    languages: ensureArray(extracted.languages),
    web: ensureArray(extracted.web),
    data: ensureArray(extracted.data),
    cloud: ensureArray(extracted.cloud),
    testing: ensureArray(extracted.testing),
    other: ensureArray(extracted.other),
  }

  const roundMapping = ensureArray(raw.roundMapping).map((r) => ({
    roundTitle: safeString(r.roundTitle || r.title),
    focusAreas: ensureArray(r.focusAreas),
    whyItMatters: safeString(r.whyItMatters || r.why),
  }))

  const checklistArray = Array.isArray(raw.checklist)
    ? raw.checklist
    : raw.checklistByRound && typeof raw.checklistByRound === 'object'
      ? [
          {
            roundTitle: 'Round 1: Aptitude / Basics',
            items: ensureArray(raw.checklistByRound.round1),
          },
          {
            roundTitle: 'Round 2: DSA + Core CS',
            items: ensureArray(raw.checklistByRound.round2),
          },
          {
            roundTitle: 'Round 3: Tech interview (projects + stack)',
            items: ensureArray(raw.checklistByRound.round3),
          },
          {
            roundTitle: 'Round 4: Managerial / HR',
            items: ensureArray(raw.checklistByRound.round4),
          },
        ]
      : []

  const plan7Days = Array.isArray(raw.plan7Days)
    ? raw.plan7Days
    : ensureArray(raw.plan).map((d) => ({
        day: safeString(d.day),
        focus: safeString(d.focus),
        tasks: ensureArray(d.tasks),
      }))

  const questions = ensureArray(raw.questions).map((q) => safeString(q))

  const skillConfidenceMap =
    raw.skillConfidenceMap && typeof raw.skillConfidenceMap === 'object'
      ? raw.skillConfidenceMap
      : {}

  return {
    id: safeString(raw.id || `entry-${Date.now()}`),
    createdAt: safeString(raw.createdAt || now),
    updatedAt: safeString(raw.updatedAt || now),
    company: safeString(raw.company),
    role: safeString(raw.role),
    jdText: safeString(raw.jdText),
    extractedSkills,
    roundMapping,
    checklist: checklistArray,
    checklistByRound:
      raw.checklistByRound && typeof raw.checklistByRound === 'object'
        ? raw.checklistByRound
        : undefined,
    plan7Days,
    plan: ensureArray(raw.plan),
    questions,
    baseScore,
    finalScore,
    readinessScore:
      typeof raw.readinessScore === 'number' ? raw.readinessScore : finalScore,
    skillConfidenceMap,
    readinessLabel: safeString(raw.readinessLabel),
    companyIntel: raw.companyIntel || null,
  }
}

export function loadHistoryWithStatus() {
  let hadCorrupt = false
  if (typeof window === 'undefined') return { entries: [], hadCorrupt }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return { entries: [], hadCorrupt }
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return { entries: [], hadCorrupt: true }
    const entries = []
    parsed.forEach((item) => {
      const normalized = normalizeHistoryEntry(item)
      if (normalized) {
        entries.push(normalized)
      } else {
        hadCorrupt = true
      }
    })
    if (hadCorrupt) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
    }
    return { entries, hadCorrupt }
  } catch {
    return { entries: [], hadCorrupt: true }
  }
}

export function loadHistory() {
  return loadHistoryWithStatus().entries
}

export function saveHistoryEntry(entry) {
  if (typeof window === 'undefined') return
  const existing = loadHistory()
  const normalized = normalizeHistoryEntry(entry)
  if (!normalized) return
  const next = [...existing, normalized]
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
}

export function findHistoryEntry(id) {
  const all = loadHistory()
  return all.find((item) => item.id === id) || null
}

export function updateHistoryEntry(id, updates) {
  if (typeof window === 'undefined') return
  const existing = loadHistory()
  const next = existing.map((entry) =>
    entry.id === id ? normalizeHistoryEntry({ ...entry, ...updates }) : entry,
  )
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
}

