import { useEffect, useState } from 'react'
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '../components/ui/card.jsx'
import { loadSteps, saveSteps, STEP_ITEMS } from '../lib/steps.js'
import {
  loadFinalSubmission,
  saveFinalSubmission,
  isValidUrl,
} from '../lib/finalSubmission.js'

function buildExportText({ lovableProjectUrl, githubUrl, liveUrl }) {
  return [
    '------------------------------------------',
    'Placement Readiness Platform — Final Submission',
    '',
    `Lovable Project: ${lovableProjectUrl}`,
    `GitHub Repository: ${githubUrl}`,
    `Live Deployment: ${liveUrl}`,
    '',
    'Core Capabilities:',
    '- JD skill extraction (deterministic)',
    '- Round mapping engine',
    '- 7-day prep plan',
    '- Interactive readiness scoring',
    '- History persistence',
    '------------------------------------------',
  ].join('\n')
}

async function copyToClipboard(text) {
  if (!text) return
  if (navigator.clipboard && navigator.clipboard.writeText) {
    await navigator.clipboard.writeText(text)
  }
}

export default function ProofPage() {
  const [steps, setSteps] = useState(() => loadSteps())
  const [lovableProjectUrl, setLovableProjectUrl] = useState('')
  const [githubUrl, setGithubUrl] = useState('')
  const [liveUrl, setLiveUrl] = useState('')
  const [errors, setErrors] = useState({ lovable: '', github: '', live: '' })
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    setSteps(loadSteps())
    const proof = loadFinalSubmission()
    setLovableProjectUrl(proof.lovableProjectUrl || '')
    setGithubUrl(proof.githubUrl || '')
    setLiveUrl(proof.liveUrl || '')
  }, [])

  const completedCount = steps.filter((s) => s.done).length

  const toggleStep = (id) => {
    setSteps((prev) => {
      const next = prev.map((step) =>
        step.id === id ? { ...step, done: !step.done } : step,
      )
      saveSteps(next)
      return next
    })
  }

  const updateUrl = (field, value) => {
    setCopied(false)
    const nextErrors = { ...errors }
    if (field === 'lovable') {
      setLovableProjectUrl(value)
      saveFinalSubmission({ lovableProjectUrl: value })
      nextErrors.lovable = ''
    } else if (field === 'github') {
      setGithubUrl(value)
      saveFinalSubmission({ githubUrl: value })
      nextErrors.github = ''
    } else if (field === 'live') {
      setLiveUrl(value)
      saveFinalSubmission({ liveUrl: value })
      nextErrors.live = ''
    }
    setErrors(nextErrors)
  }

  const handleCopySubmission = async () => {
    const nextErrors = { lovable: '', github: '', live: '' }
    let hasError = false

    if (!isValidUrl(lovableProjectUrl)) {
      nextErrors.lovable = 'Enter a valid Lovable project URL (http/https).'
      hasError = true
    }
    if (!isValidUrl(githubUrl)) {
      nextErrors.github = 'Enter a valid GitHub repository URL (http/https).'
      hasError = true
    }
    if (!isValidUrl(liveUrl)) {
      nextErrors.live = 'Enter a valid live deployment URL (http/https).'
      hasError = true
    }

    setErrors(nextErrors)

    if (hasError) {
      setCopied(false)
      return
    }

    const text = buildExportText({ lovableProjectUrl, githubUrl, liveUrl })
    await copyToClipboard(text)
    setCopied(true)
  }

  return (
    <div className="min-h-screen bg-page text-ink">
      <div className="mx-auto max-w-4xl px-6 py-10 space-y-6">
        <header className="space-y-2">
          <h1 className="text-2xl font-semibold font-heading text-ink">
            Proof & Submission
          </h1>
          <p className="max-w-text text-base text-[rgba(17,17,17,0.7)]">
            Capture final proof for your Placement Readiness Platform and prepare a
            single, exportable submission.
          </p>
        </header>

        <Card>
          <CardHeader>
            <CardTitle>Step Completion Overview</CardTitle>
            <CardDescription>
              {completedCount} / {STEP_ITEMS.length} steps marked as completed.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {steps.map((step) => (
                <li key={step.id} className="flex items-center gap-3">
                  <input
                    id={step.id}
                    type="checkbox"
                    checked={!!step.done}
                    onChange={() => toggleStep(step.id)}
                    className="h-4 w-4 rounded border border-[rgba(17,17,17,0.3)] text-primary"
                  />
                  <label
                    htmlFor={step.id}
                    className="text-sm font-medium text-ink"
                  >
                    {step.label}
                  </label>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Artifact Inputs</CardTitle>
            <CardDescription>
              These links are required for your project to be considered ready to ship.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-ink">
                  Lovable Project Link
                </label>
                <input
                  type="url"
                  value={lovableProjectUrl}
                  onChange={(e) => updateUrl('lovable', e.target.value)}
                  placeholder="https://lovable.dev/..."
                  className="w-full rounded-md border border-[rgba(17,17,17,0.16)] bg-white px-3 py-2 text-sm text-ink outline-none transition-colors duration-150 ease-in-out focus:border-primary"
                />
                {errors.lovable && (
                  <p className="text-xs text-[rgba(139,0,0,0.9)]">{errors.lovable}</p>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-ink">
                  GitHub Repository Link
                </label>
                <input
                  type="url"
                  value={githubUrl}
                  onChange={(e) => updateUrl('github', e.target.value)}
                  placeholder="https://github.com/..."
                  className="w-full rounded-md border border-[rgba(17,17,17,0.16)] bg-white px-3 py-2 text-sm text-ink outline-none transition-colors duration-150 ease-in-out focus:border-primary"
                />
                {errors.github && (
                  <p className="text-xs text-[rgba(139,0,0,0.9)]">{errors.github}</p>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-ink">Deployed URL</label>
                <input
                  type="url"
                  value={liveUrl}
                  onChange={(e) => updateUrl('live', e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-md border border-[rgba(17,17,17,0.16)] bg-white px-3 py-2 text-sm text-ink outline-none transition-colors duration-150 ease-in-out focus:border-primary"
                />
                {errors.live && (
                  <p className="text-xs text-[rgba(139,0,0,0.9)]">{errors.live}</p>
                )}
              </div>

              <button
                type="button"
                onClick={handleCopySubmission}
                className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors duration-200 ease-in-out hover:bg-[#6D0000]"
              >
                Copy Final Submission
              </button>
              {copied && !errors.lovable && !errors.github && !errors.live && (
                <p className="text-xs text-[rgba(47,107,79,0.9)]">
                  Final submission copied to clipboard.
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

