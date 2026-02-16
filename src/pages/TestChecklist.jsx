import { useEffect, useState } from 'react'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/card.jsx'
import { loadTestChecklist, saveTestChecklist, resetTestChecklist } from '../lib/testChecklist.js'

export default function TestChecklistPage() {
  const [items, setItems] = useState(() => loadTestChecklist())

  useEffect(() => {
    setItems(loadTestChecklist())
  }, [])

  const passedCount = items.filter((item) => item.done).length
  const allPassed = passedCount === items.length

  const toggleItem = (id) => {
    setItems((prev) => {
      const next = prev.map((item) =>
        item.id === id ? { ...item, done: !item.done } : item,
      )
      saveTestChecklist(next)
      return next
    })
  }

  const handleReset = () => {
    const fresh = resetTestChecklist()
    setItems(fresh)
  }

  return (
    <div className="min-h-screen bg-page text-ink">
      <div className="mx-auto max-w-4xl px-6 py-10 space-y-6">
        <header className="space-y-2">
          <h1 className="text-2xl font-semibold font-heading text-ink">
            Test Checklist
          </h1>
          <p className="max-w-text text-base text-[rgba(17,17,17,0.7)]">
            Use this checklist to validate core behavior before shipping changes to the
            Placement Readiness Platform.
          </p>
        </header>

        <Card>
          <CardHeader>
            <CardTitle>Summary</CardTitle>
            <CardDescription>
              Tests Passed: {passedCount} / {items.length}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!allPassed && (
              <p className="text-sm text-[rgba(179,131,47,0.9)]">
                Fix issues before shipping.
              </p>
            )}
            {allPassed && (
              <p className="text-sm text-[rgba(47,107,79,0.9)]">
                All checklist items are marked as passed. You can proceed to ship.
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Core Tests</CardTitle>
            <CardDescription>
              Mark each item only after you&apos;ve verified it manually.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {items.map((item) => (
                <li key={item.id} className="flex items-start gap-3">
                  <input
                    id={item.id}
                    type="checkbox"
                    checked={item.done}
                    onChange={() => toggleItem(item.id)}
                    className="mt-1 h-4 w-4 rounded border border-[rgba(17,17,17,0.3)] text-primary"
                  />
                  <div>
                    <label
                      htmlFor={item.id}
                      className="text-sm font-medium text-ink"
                    >
                      {item.label}
                    </label>
                    {item.hint && (
                      <p className="text-xs text-[rgba(17,17,17,0.7)]">
                        {item.hint}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-4">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center justify-center rounded-md border border-primary px-3 py-1.5 text-xs font-semibold text-primary transition-colors duration-150 ease-in-out hover:bg-[rgba(139,0,0,0.06)]"
              >
                Reset checklist
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

