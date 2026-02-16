import { Link } from 'react-router-dom'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/card.jsx'
import { loadTestChecklist } from '../lib/testChecklist.js'

export default function ShipGatePage() {
  const items = loadTestChecklist()
  const passedCount = items.filter((item) => item.done).length
  const allPassed = passedCount === items.length && items.length > 0

  return (
    <div className="min-h-screen bg-page text-ink">
      <div className="mx-auto max-w-4xl px-6 py-10 space-y-6">
        <header className="space-y-2">
          <h1 className="text-2xl font-semibold font-heading text-ink">
            Ship Readiness
          </h1>
          <p className="max-w-text text-base text-[rgba(17,17,17,0.7)]">
            Shipping is locked until all test checklist items are marked as passed.
          </p>
        </header>

        <Card>
          <CardHeader>
            <CardTitle>Test Checklist Status</CardTitle>
            <CardDescription>
              Tests Passed: {passedCount} / {items.length}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!allPassed ? (
              <div className="space-y-3">
                <p className="text-sm text-[rgba(179,131,47,0.9)]">
                  Fix issues before shipping. All 10 tests must be marked as passed to
                  unlock this step.
                </p>
                <Link
                  to="/prp/07-test"
                  className="inline-flex items-center justify-center rounded-md border border-primary px-3 py-1.5 text-xs font-semibold text-primary transition-colors duration-150 ease-in-out hover:bg-[rgba(139,0,0,0.06)]"
                >
                  Go to Test Checklist
                </Link>
              </div>
            ) : (
              <p className="text-sm text-[rgba(17,17,17,0.8)]">
                All core tests are marked as passed. You can proceed with your shipping
                workflow from here.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

