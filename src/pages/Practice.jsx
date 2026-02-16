import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '../components/ui/card.jsx'
import { analyzeJd, buildCompanyIntel, buildRoundMapping } from '../lib/analysis.js'
import {
  loadHistory,
  saveHistoryEntry,
  findHistoryEntry,
  updateHistoryEntry,
} from '../lib/storage.js'

function TextInput({ label, value, onChange, placeholder }) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-ink">{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-md border border-[rgba(17,17,17,0.16)] bg-white px-3 py-2 text-sm text-ink outline-none transition-colors duration-150 ease-in-out focus:border-primary"
      />
    </div>
  )
}

function TextArea({ label, value, onChange, placeholder }) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-ink">{label}</label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={8}
        className="w-full rounded-md border border-[rgba(17,17,17,0.16)] bg-white px-3 py-2 text-sm text-ink outline-none transition-colors duration-150 ease-in-out focus:border-primary"
      />
    </div>
  )
}

function getAllSkills(extractedSkills) {
  if (!extractedSkills) return []
  const set = new Set()
  Object.values(extractedSkills).forEach((value) => {
    if (Array.isArray(value)) {
      value.forEach((skill) => set.add(skill))
    }
  })
  return Array.from(set)
}

function buildDefaultConfidenceMap(skills) {
  const map = {}
  skills.forEach((skill) => {
    map[skill] = 'practice'
  })
  return map
}

function computeAdjustedScore(baseScore, skillConfidenceMap, extractedSkills) {
  if (typeof baseScore !== 'number') return 0
  const skills = getAllSkills(extractedSkills)
  let knowCount = 0
  skills.forEach((skill) => {
    if (skillConfidenceMap[skill] === 'know') {
      knowCount += 1
    }
  })
  const raw = baseScore + knowCount * 2
  return Math.max(0, Math.min(100, raw))
}

function labelForScore(score) {
  if (score >= 86) return 'Interview Ready'
  if (score >= 71) return 'Strong'
  if (score >= 41) return 'Moderate'
  return 'Needs Improvement'
}

function buildChecklistText(checklist) {
  if (!checklist) return ''
  const lines = []
  lines.push('Round 1: Aptitude / Basics')
  ;(checklist.round1 || []).forEach((item) => lines.push(`- ${item}`))
  lines.push('', 'Round 2: DSA + Core CS')
  ;(checklist.round2 || []).forEach((item) => lines.push(`- ${item}`))
  lines.push('', 'Round 3: Tech interview (projects + stack)')
  ;(checklist.round3 || []).forEach((item) => lines.push(`- ${item}`))
  lines.push('', 'Round 4: Managerial / HR')
  ;(checklist.round4 || []).forEach((item) => lines.push(`- ${item}`))
  return lines.join('\n')
}

function buildPlanText(plan) {
  if (!Array.isArray(plan)) return ''
  return plan.map((day) => `${day.day}: ${day.focus}`).join('\n')
}

function buildQuestionsText(questions) {
  if (!Array.isArray(questions)) return ''
  return questions.map((q, index) => `${index + 1}. ${q}`).join('\n')
}

function buildFullExportText({ company, role, analysis }) {
  if (!analysis) return ''
  const parts = []
  parts.push('Placement Readiness Analysis')
  if (company) parts.push(`Company: ${company}`)
  if (role) parts.push(`Role: ${role}`)
  parts.push(`Readiness Score: ${analysis.readinessScore}/100${analysis.readinessLabel ? ` (${analysis.readinessLabel})` : ''}`)
  parts.push('')

  // Skills
  parts.push('Key Skills')
  const entries = Object.entries(analysis.extractedSkills || {})
  entries.forEach(([key, value]) => {
    if (!Array.isArray(value) || value.length === 0) return
    const labelMap = {
      coreCS: 'Core CS',
      languages: 'Languages',
      web: 'Web',
      data: 'Data',
      tools: 'Tools',
    }
    parts.push(`${labelMap[key] || key}: ${value.join(', ')}`)
  })
  parts.push('')

  // Checklist
  parts.push('Round-wise Preparation Checklist')
  parts.push(buildChecklistText(analysis.checklist), '')

  // 7-day plan
  parts.push('7-day Plan')
  parts.push(buildPlanText(analysis.plan), '')

  // Questions
  parts.push('Likely Interview Questions')
  parts.push(buildQuestionsText(analysis.questions))

  return parts.join('\n')
}

async function copyToClipboard(text) {
  if (!text) return
  if (navigator.clipboard && navigator.clipboard.writeText) {
    await navigator.clipboard.writeText(text)
  }
}

function SkillTags({ extractedSkills, skillConfidenceMap, onToggleSkill }) {
  const entries = Object.entries(extractedSkills || {})

  if (entries.length === 0) return null

  return (
    <div className="space-y-3">
      {entries.map(([key, value]) => {
        if (key === 'general' && value && value.label) {
          return (
            <div key={key}>
              <p className="text-sm font-medium text-ink">{value.label}</p>
            </div>
          )
        }

        if (!Array.isArray(value) || value.length === 0) return null

        const labelMap = {
          coreCS: 'Core CS',
          languages: 'Languages',
          web: 'Web',
          data: 'Data',
          cloud: 'Cloud / DevOps',
          testing: 'Testing',
          tools: 'Tools',
          other: 'Other',
        }

        return (
          <div key={key} className="space-y-1">
            <p className="text-sm font-medium text-ink">{labelMap[key] || key}</p>
            <div className="flex flex-wrap gap-2">
              {value.map((skill) => {
                const state = skillConfidenceMap[skill] || 'practice'
                const isKnow = state === 'know'
                return (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => onToggleSkill && onToggleSkill(skill)}
                    className={`rounded-full border px-3 py-1 text-xs transition-colors duration-150 ease-in-out ${
                      isKnow
                        ? 'border-success bg-[rgba(47,107,79,0.12)] text-success'
                        : 'border-[rgba(17,17,17,0.16)] bg-white text-[rgba(17,17,17,0.8)]'
                    }`}
                  >
                    <span className="mr-1 font-medium">{skill}</span>
                    <span className="text-[10px] opacity-70">
                      {isKnow ? 'I know this' : 'Need practice'}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default function PracticePage() {
  const [searchParams] = useSearchParams()
  const selectedId = searchParams.get('id')

  const [company, setCompany] = useState('')
  const [role, setRole] = useState('')
  const [jdText, setJdText] = useState('')
  const [analysis, setAnalysis] = useState(null)
  const [error, setError] = useState('')
  const [warning, setWarning] = useState('')
  const [currentId, setCurrentId] = useState(null)
  const [baseScore, setBaseScore] = useState(null)
  const [skillConfidenceMap, setSkillConfidenceMap] = useState({})

  useEffect(() => {
    const history = loadHistory()
    if (selectedId) {
      const entry = findHistoryEntry(selectedId)
      if (entry) {
        const skills = getAllSkills(entry.extractedSkills || {})
        const defaultMap = buildDefaultConfidenceMap(skills)
        const map = entry.skillConfidenceMap || defaultMap
        const base =
          typeof entry.baseScore === 'number'
            ? entry.baseScore
            : entry.readinessScore
        const adjustedScore = computeAdjustedScore(
          base,
          map,
          entry.extractedSkills || {},
        )
        const label = entry.readinessLabel || labelForScore(adjustedScore)

        const intel =
          entry.companyIntel ||
          buildCompanyIntel({
            company: entry.company,
            extractedSkills: entry.extractedSkills,
            jdText: entry.jdText,
          })
        const rounds =
          entry.roundMapping ||
          buildRoundMapping(entry.extractedSkills, intel?.sizeCategory)

        setCurrentId(entry.id)
        setCompany(entry.company || '')
        setRole(entry.role || '')
        setJdText(entry.jdText || '')
        setBaseScore(base)
        setSkillConfidenceMap(map)
        setAnalysis({
          extractedSkills: entry.extractedSkills,
          groupedSkills: entry.groupedSkills,
          readinessScore: adjustedScore,
          readinessLabel: label,
          checklist: entry.checklist,
          plan: entry.plan,
          questions: entry.questions,
          companyIntel: intel,
          roundMapping: rounds,
        })
        return
      }
    }

    if (history.length > 0 && !analysis) {
      const latest = history[history.length - 1]
      const skills = getAllSkills(latest.extractedSkills || {})
      const defaultMap = buildDefaultConfidenceMap(skills)
      const map = latest.skillConfidenceMap || defaultMap
      const base =
        typeof latest.baseScore === 'number'
          ? latest.baseScore
          : latest.readinessScore
      const adjustedScore = computeAdjustedScore(
        base,
        map,
        latest.extractedSkills || {},
      )
      const label = latest.readinessLabel || labelForScore(adjustedScore)

      const intel =
        latest.companyIntel ||
        buildCompanyIntel({
          company: latest.company,
          extractedSkills: latest.extractedSkills,
          jdText: latest.jdText,
        })
      const rounds =
        latest.roundMapping ||
        buildRoundMapping(latest.extractedSkills, intel?.sizeCategory)

      setCurrentId(latest.id)
      setCompany(latest.company || '')
      setRole(latest.role || '')
      setJdText(latest.jdText || '')
      setBaseScore(base)
      setSkillConfidenceMap(map)
      setAnalysis({
        extractedSkills: latest.extractedSkills,
        groupedSkills: latest.groupedSkills,
        readinessScore: adjustedScore,
        readinessLabel: label,
        checklist: latest.checklist,
        plan: latest.plan,
        questions: latest.questions,
        companyIntel: intel,
        roundMapping: rounds,
      })
    }
  }, [selectedId])

  const handleAnalyze = () => {
    if (!jdText || jdText.trim().length === 0) {
      setError('Please paste the job description before running analysis.')
      setWarning('')
      setAnalysis(null)
      return
    }

    if (jdText.trim().length < 200) {
      setWarning(
        'This JD is too short to analyze deeply. Paste full JD for better output.',
      )
    } else {
      setWarning('')
    }

    const result = analyzeJd({ company, role, jdText })

    if (!result.hasAtLeastOneSkill) {
      setError(
        'No technical skills were detected. Try a more detailed JD or include explicit tech stack keywords.',
      )
      setAnalysis(null)
      return
    }

    setError('')

    const id =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `entry-${Date.now()}`

    const skills = getAllSkills(result.extractedSkills || {})
    const defaultMap = buildDefaultConfidenceMap(skills)
    const base = result.readinessScore
    const adjustedScore = computeAdjustedScore(
      base,
      defaultMap,
      result.extractedSkills || {},
    )
    const label = result.readinessLabel || labelForScore(adjustedScore)

    const companyIntel = buildCompanyIntel({
      company,
      extractedSkills: result.extractedSkills,
      jdText,
    })
    const roundMapping = buildRoundMapping(
      result.extractedSkills,
      companyIntel?.sizeCategory,
    )

    const entry = {
      id,
      createdAt: new Date().toISOString(),
      company,
      role,
      jdText,
      extractedSkills: result.extractedSkills,
      groupedSkills: result.groupedSkills,
      plan: result.plan,
      checklist: result.checklist,
      questions: result.questions,
      readinessScore: adjustedScore,
      readinessLabel: label,
      baseScore: base,
      skillConfidenceMap: defaultMap,
      companyIntel,
      roundMapping,
    }

    saveHistoryEntry(entry)
    setCurrentId(id)
    setBaseScore(base)
    setSkillConfidenceMap(defaultMap)
    setAnalysis({
      extractedSkills: result.extractedSkills,
      groupedSkills: result.groupedSkills,
      readinessScore: adjustedScore,
      readinessLabel: label,
      checklist: result.checklist,
      plan: result.plan,
      questions: result.questions,
      companyIntel,
      roundMapping,
    })
  }

  const rounds = useMemo(() => analysis?.checklist || {}, [analysis])

  const allSkills = useMemo(
    () => getAllSkills(analysis?.extractedSkills || {}),
    [analysis],
  )

  const weakSkills = useMemo(
    () => allSkills.filter((skill) => skillConfidenceMap[skill] !== 'know'),
    [allSkills, skillConfidenceMap],
  )

  const handleToggleSkill = (skill) => {
    if (!analysis) return
    setSkillConfidenceMap((prev) => {
      const next = {
        ...prev,
        [skill]: prev[skill] === 'know' ? 'practice' : 'know',
      }
      const adjustedScore = computeAdjustedScore(
        baseScore ?? analysis.readinessScore ?? 0,
        next,
        analysis.extractedSkills || {},
      )
      const label = labelForScore(adjustedScore)
      setAnalysis((prevAnalysis) =>
        prevAnalysis
          ? {
              ...prevAnalysis,
              readinessScore: adjustedScore,
              readinessLabel: label,
            }
          : prevAnalysis,
      )
      if (currentId) {
        updateHistoryEntry(currentId, {
          skillConfidenceMap: next,
          readinessScore: adjustedScore,
          readinessLabel: label,
        })
      }
      return next
    })
  }

  const handleCopyPlan = async () => {
    if (!analysis) return
    await copyToClipboard(buildPlanText(analysis.plan))
  }

  const handleCopyChecklist = async () => {
    if (!analysis) return
    await copyToClipboard(buildChecklistText(analysis.checklist))
  }

  const handleCopyQuestions = async () => {
    if (!analysis) return
    await copyToClipboard(buildQuestionsText(analysis.questions))
  }

  const handleDownloadTxt = () => {
    if (!analysis) return
    const text = buildFullExportText({ company, role, analysis })
    if (!text) return
    const blob = new Blob([text], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'placement-readiness-analysis.txt'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-xl font-semibold font-heading text-ink">
          JD Analysis & Practice Focus
        </h2>
        <p className="max-w-text text-base text-[rgba(17,17,17,0.7)]">
          Paste a job description to extract key skills, a preparation checklist, and a
          focused 7-day plan.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Job Description</CardTitle>
            <CardDescription>
              Company, role, and JD text remain local to your browser.
            </CardDescription>
          </CardHeader>
            <CardContent>
              <div className="space-y-4">
              <TextInput
                label="Company"
                value={company}
                onChange={setCompany}
                placeholder="e.g. KodNest Labs"
              />
              <TextInput
                label="Role"
                value={role}
                onChange={setRole}
                placeholder="e.g. SDE Intern"
              />
              <TextArea
                label="Job Description"
                value={jdText}
                onChange={setJdText}
                placeholder="Paste the job description here..."
              />
              <button
                type="button"
                onClick={handleAnalyze}
                className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors duration-200 ease-in-out hover:bg-[#6D0000]"
              >
                Analyze
              </button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Summary</CardTitle>
            <CardDescription>
              Readiness score and key skills extracted from the JD.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <p className="text-sm text-[rgba(139,0,0,0.9)]">{error}</p>
            )}
            {!error && warning && (
              <p className="text-sm text-[rgba(179,131,47,0.9)]">{warning}</p>
            )}
            {analysis ? (
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-ink">Readiness Score</p>
                  <p className="text-3xl font-semibold font-heading text-primary">
                    {analysis.readinessScore}/100
                    {analysis.readinessLabel ? ` · ${analysis.readinessLabel}` : ''}
                  </p>
                </div>
                <SkillTags
                  extractedSkills={analysis.extractedSkills}
                  skillConfidenceMap={skillConfidenceMap}
                  onToggleSkill={handleToggleSkill}
                />
              </div>
            ) : !error ? (
              <p className="text-sm text-[rgba(17,17,17,0.7)]">
                Run an analysis to see extracted skills and a readiness score.
              </p>
            ) : null}
          </CardContent>
        </Card>
      </div>

      {analysis && (
        <div className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Round-wise Preparation Checklist</CardTitle>
                <CardDescription>
                  Structured view of what to cover in each round.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm font-medium text-ink">Round 1: Aptitude / Basics</p>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[rgba(17,17,17,0.8)]">
                      {(rounds.round1 || []).map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-ink">
                      Round 2: DSA + Core CS
                    </p>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[rgba(17,17,17,0.8)]">
                      {(rounds.round2 || []).map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-ink">
                      Round 3: Tech interview (projects + stack)
                    </p>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[rgba(17,17,17,0.8)]">
                      {(rounds.round3 || []).map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-ink">
                      Round 4: Managerial / HR
                    </p>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[rgba(17,17,17,0.8)]">
                      {(rounds.round4 || []).map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>7-day Plan</CardTitle>
                <CardDescription>
                  Day-wise focus adapted to the detected stack.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ol className="space-y-2 text-sm text-[rgba(17,17,17,0.8)]">
                  {(analysis.plan || []).map((day) => (
                    <li key={day.day}>
                      <span className="font-medium text-ink">{day.day}: </span>
                      <span>{day.focus}</span>
                    </li>
                  ))}
                </ol>
              </CardContent>
            </Card>
          </div>

          {analysis.companyIntel && (
            <Card>
              <CardHeader>
                <CardTitle>Company Intel</CardTitle>
                <CardDescription>
                  Heuristic snapshot of the company context for this role.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-ink">
                      {analysis.companyIntel.name}
                    </p>
                    <p className="text-xs text-[rgba(17,17,17,0.7)]">
                      Industry: {analysis.companyIntel.industry} · Size:{' '}
                      {analysis.companyIntel.sizeCategory}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-ink">
                      Typical Hiring Focus
                    </p>
                    <p className="text-sm text-[rgba(17,17,17,0.8)]">
                      {analysis.companyIntel.typicalHiringFocus}
                    </p>
                  </div>
                  <p className="text-xs text-[rgba(17,17,17,0.6)]">
                    {analysis.companyIntel.note}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {analysis.roundMapping && analysis.roundMapping.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Round Mapping</CardTitle>
                <CardDescription>
                  Likely interview flow based on company type and detected skills.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analysis.roundMapping.map((round, index) => (
                    <div key={round.id} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <div className="h-3 w-3 rounded-full bg-primary" />
                        {index < analysis.roundMapping.length - 1 && (
                          <div className="mt-1 h-10 w-px bg-[rgba(17,17,17,0.16)]" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-ink">{round.title}</p>
                        <p className="text-xs text-[rgba(17,17,17,0.8)]">
                          <span className="font-medium">
                            Why this round matters:
                          </span>{' '}
                          {round.why}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Likely Interview Questions</CardTitle>
              <CardDescription>
                Questions tailored to the skills highlighted in the JD.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ol className="list-decimal space-y-2 pl-5 text-sm text-[rgba(17,17,17,0.8)]">
                {(analysis.questions || []).map((q, index) => (
                  <li key={`${index}-${q}`}>{q}</li>
                ))}
              </ol>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Export</CardTitle>
              <CardDescription>
                Copy this analysis into your notes or share it with a mentor.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleCopyPlan}
                  className="inline-flex items-center justify-center rounded-md border border-primary px-3 py-1.5 text-xs font-semibold text-primary transition-colors duration-150 ease-in-out hover:bg-[rgba(139,0,0,0.06)]"
                >
                  Copy 7-day plan
                </button>
                <button
                  type="button"
                  onClick={handleCopyChecklist}
                  className="inline-flex items-center justify-center rounded-md border border-primary px-3 py-1.5 text-xs font-semibold text-primary transition-colors duration-150 ease-in-out hover:bg-[rgba(139,0,0,0.06)]"
                >
                  Copy round checklist
                </button>
                <button
                  type="button"
                  onClick={handleCopyQuestions}
                  className="inline-flex items-center justify-center rounded-md border border-primary px-3 py-1.5 text-xs font-semibold text-primary transition-colors duration-150 ease-in-out hover:bg-[rgba(139,0,0,0.06)]"
                >
                  Copy 10 questions
                </button>
                <button
                  type="button"
                  onClick={handleDownloadTxt}
                  className="inline-flex items-center justify-center rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-white transition-colors duration-150 ease-in-out hover:bg-[#6D0000]"
                >
                  Download as TXT
                </button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Action Next</CardTitle>
              <CardDescription>
                Focus on the skills you have marked as needing practice.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {weakSkills.length > 0 ? (
                <div className="space-y-3">
                  <div>
                    <p className="text-sm font-medium text-ink">
                      Top 3 skills to strengthen
                    </p>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[rgba(17,17,17,0.8)]">
                      {weakSkills.slice(0, 3).map((skill) => (
                        <li key={skill}>{skill}</li>
                      ))}
                    </ul>
                  </div>
                  <p className="text-sm text-[rgba(17,17,17,0.8)]">
                    Start Day 1 plan now and deliberately include these skills in your
                    sessions.
                  </p>
                </div>
              ) : (
                <p className="text-sm text-[rgba(17,17,17,0.8)]">
                  You have marked all detected skills as familiar. Use the 7-day plan to
                  keep them sharp and identify any remaining weak spots.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}


