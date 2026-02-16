import { useNavigate } from 'react-router-dom'
import { Code2, Video, BarChart3 } from 'lucide-react'

function FeatureCard({ icon: Icon, title, description }) {
  return (
    <div className="rounded-md border border-[rgba(17,17,17,0.12)] bg-page p-6">
      <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[rgba(17,17,17,0.12)] bg-white/40 text-primary">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="mb-2 text-lg font-semibold font-heading text-ink">{title}</h3>
      <p className="max-w-text text-base text-[rgba(17,17,17,0.7)]">{description}</p>
    </div>
  )
}

export default function LandingPage() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-page text-ink">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-6 py-10">
        {/* Hero */}
        <header className="mb-16 flex flex-1 flex-col justify-center">
          <div className="max-w-text">
            <p className="mb-4 text-sm font-medium uppercase tracking-[0.2em] text-[rgba(17,17,17,0.6)]">
              Placement Readiness Platform
            </p>
            <h1 className="mb-4 text-4xl font-semibold tracking-tight font-heading text-ink">
              Ace Your Placement
            </h1>
            <p className="mb-6 max-w-text text-base text-[rgba(17,17,17,0.7)] sm:text-lg">
              Practice, assess, and prepare for your dream job with a focused workspace
              built for serious placement preparation.
            </p>
            <button
              type="button"
              onClick={() => navigate('/app')}
              className="inline-flex items-center justify-center rounded-md bg-primary px-6 py-2 text-sm font-semibold text-white transition-colors duration-200 ease-in-out hover:bg-[#6D0000]"
            >
              Get Started
            </button>
          </div>
        </header>

        {/* Features */}
        <main className="mb-12">
          <div className="grid gap-6 md:grid-cols-3">
            <FeatureCard
              icon={Code2}
              title="Practice Problems"
              description="Solve curated coding questions aligned with real placement expectations."
            />
            <FeatureCard
              icon={Video}
              title="Mock Interviews"
              description="Simulate interview conditions and refine how you think out loud."
            />
            <FeatureCard
              icon={BarChart3}
              title="Track Progress"
              description="See how your skills improve over time, topic by topic."
            />
          </div>
        </main>

        {/* Footer */}
        <footer className="mt-auto border-t border-[rgba(17,17,17,0.12)] pt-6 text-xs text-[rgba(17,17,17,0.6)]">
          <p>© {new Date().getFullYear()} Placement Readiness Platform. All rights reserved.</p>
        </footer>
      </div>
    </div>
  )
}

