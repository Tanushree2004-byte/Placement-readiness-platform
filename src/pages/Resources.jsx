import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card.jsx'
import { loadHistoryWithStatus } from '../lib/storage.js'

export default function ResourcesPage() {
  const [history, setHistory] = useState([])
  const [hadCorrupt, setHadCorrupt] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const { entries, hadCorrupt: corrupt } = loadHistoryWithStatus()
    setHistory(entries)
    setHadCorrupt(corrupt)
  }, [])

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-xl font-semibold font-heading text-ink">Analysis History</h2>
        <p className="max-w-text text-base text-[rgba(17,17,17,0.7)]">
          Access previous job description analyses. Selecting an entry will open it in the
          results view.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Saved Analyses</CardTitle>
        </CardHeader>
        <CardContent>
          {hadCorrupt && (
            <p className="mb-3 text-xs text-[rgba(139,0,0,0.8)]">
              One saved entry couldn&apos;t be loaded. Create a new analysis.
            </p>
          )}
          {history.length === 0 ? (
            <p className="text-sm text-[rgba(17,17,17,0.7)]">
              No analyses saved yet. Run an analysis from the JD Analysis page to see it
              appear here.
            </p>
          ) : (
            <ul className="space-y-3">
              {history.map((entry) => {
                const created = entry.createdAt
                  ? new Date(entry.createdAt)
                  : new Date()
                return (
                  <li
                    key={entry.id}
                    className="flex items-center justify-between gap-4 rounded-md border border-[rgba(17,17,17,0.12)] bg-white/70 px-4 py-3"
                  >
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-ink">
                        {entry.company || 'Unknown company'} — {entry.role || 'Role not set'}
                      </p>
                      <p className="text-xs text-[rgba(17,17,17,0.7)]">
                        {created.toLocaleString()} · Score {entry.readinessScore}/100
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate(`/app/practice?id=${entry.id}`)}
                      className="inline-flex items-center justify-center rounded-md border border-primary px-3 py-1.5 text-xs font-semibold text-primary transition-colors duration-150 ease-in-out hover:bg-[rgba(139,0,0,0.06)]"
                    >
                      View
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}


