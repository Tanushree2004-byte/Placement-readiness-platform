import { useEffect, useState } from 'react'
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
} from 'recharts'
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '../components/ui/card.jsx'
import { computeProjectStatus } from '../lib/projectStatus.js'

const skillData = [
  { skill: 'DSA', value: 75 },
  { skill: 'System Design', value: 60 },
  { skill: 'Communication', value: 80 },
  { skill: 'Resume', value: 85 },
  { skill: 'Aptitude', value: 70 },
]

const weeklyDays = [
  { label: 'Mon', active: true },
  { label: 'Tue', active: true },
  { label: 'Wed', active: true },
  { label: 'Thu', active: true },
  { label: 'Fri', active: false },
  { label: 'Sat', active: false },
  { label: 'Sun', active: false },
]

function OverallReadinessCard() {
  const score = 72
  const size = 180
  const strokeWidth = 10
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference * (1 - score / 100)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Overall Readiness</CardTitle>
        <CardDescription>
          Snapshot of your current placement readiness score.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-center">
          <svg width={size} height={size}>
            <circle
              className="readiness-circle-bg"
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              strokeWidth={strokeWidth}
            />
            <circle
              className="readiness-circle-fg"
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
            />
            <text
              x="50%"
              y="48%"
              textAnchor="middle"
              className="font-heading text-3xl font-semibold fill-current"
            >
              {score}
            </text>
            <text
              x="50%"
              y="62%"
              textAnchor="middle"
              className="text-sm fill-[rgba(17,17,17,0.7)]"
            >
              Readiness Score
            </text>
          </svg>
        </div>
      </CardContent>
    </Card>
  )
}

function SkillBreakdownCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Skill Breakdown</CardTitle>
        <CardDescription>
          Relative strength across key placement dimensions.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={skillData}>
              <PolarGrid stroke="rgba(17,17,17,0.16)" />
              <PolarAngleAxis
                dataKey="skill"
                tick={{ fill: 'rgba(17,17,17,0.7)', fontSize: 12 }}
              />
              <PolarRadiusAxis
                angle={30}
                domain={[0, 100]}
                tick={{ fill: 'rgba(17,17,17,0.4)', fontSize: 10 }}
                stroke="rgba(17,17,17,0.16)"
              />
              <Radar
                name="Score"
                dataKey="value"
                stroke="#8B0000"
                fill="#8B0000"
                fillOpacity={0.18}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}

function ContinuePracticeCard() {
  const completed = 3
  const total = 10
  const percent = (completed / total) * 100

  return (
    <Card>
      <CardHeader>
        <CardTitle>Continue Practice</CardTitle>
        <CardDescription>
          Pick up where you left off in your last session.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div>
            <p className="text-sm font-medium text-ink">Dynamic Programming</p>
            <p className="text-xs text-[rgba(17,17,17,0.7)]">
              {completed}/{total} problems completed
            </p>
          </div>
          <div className="h-2 w-full rounded-full bg-[rgba(17,17,17,0.08)]">
            <div
              className="h-2 rounded-full bg-primary"
              style={{ width: `${percent}%` }}
            />
          </div>
          <button
            type="button"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors duration-200 ease-in-out hover:bg-[#6D0000]"
          >
            Continue
          </button>
        </div>
      </CardContent>
    </Card>
  )
}

function WeeklyGoalsCard() {
  const solved = 12
  const target = 20
  const percent = (solved / target) * 100

  return (
    <Card>
      <CardHeader>
        <CardTitle>Weekly Goals</CardTitle>
        <CardDescription>
          Problems solved this week against your target.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <p className="text-sm font-medium text-ink">
              Problems Solved: {solved}/{target} this week
            </p>
          </div>
          <div className="h-2 w-full rounded-full bg-[rgba(17,17,17,0.08)]">
            <div
              className="h-2 rounded-full bg-primary"
              style={{ width: `${percent}%` }}
            />
          </div>
          <div className="flex items-center gap-2">
            {weeklyDays.map((day) => (
              <div
                key={day.label}
                className={`flex h-8 w-8 flex-col items-center justify-center rounded-full border text-[10px] ${
                  day.active
                    ? 'border-primary bg-[rgba(139,0,0,0.08)] text-primary'
                    : 'border-[rgba(17,17,17,0.16)] text-[rgba(17,17,17,0.7)]'
                }`}
              >
                {day.label[0]}
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function UpcomingAssessmentsCard() {
  const items = [
    { title: 'DSA Mock Test', detail: 'Tomorrow, 10:00 AM' },
    { title: 'System Design Review', detail: 'Wed, 2:00 PM' },
    { title: 'HR Interview Prep', detail: 'Friday, 11:00 AM' },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upcoming Assessments</CardTitle>
        <CardDescription>
          Keep track of the next checkpoints in your preparation.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="space-y-3">
          {items.map((item) => (
            <li
              key={item.title}
              className="flex items-center justify-between gap-4 rounded-md border border-[rgba(17,17,17,0.08)] bg-white/60 px-4 py-3"
            >
              <div>
                <p className="text-sm font-medium text-ink">{item.title}</p>
                <p className="text-xs text-[rgba(17,17,17,0.7)]">
                  {item.detail}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}

export default function DashboardPage() {
  const [statusMessage, setStatusMessage] = useState('')

  useEffect(() => {
    const { status } = computeProjectStatus()
    if (status === 'Shipped') {
      setStatusMessage(
        'You built a real product. Not a tutorial. Not a clone. A structured tool that solves a real problem. This is your proof of work.',
      )
    } else {
      setStatusMessage('')
    }
  }, [])

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-xl font-semibold font-heading text-ink">
          Dashboard
        </h2>
        <p className="max-w-text text-base text-[rgba(17,17,17,0.7)]">
          This is your placement readiness overview. As you build out the platform,
          surface recent activity, upcoming assessments, and targeted recommendations
          here.
        </p>
        {statusMessage && (
          <p className="max-w-text text-sm text-[rgba(47,107,79,0.9)]">
            {statusMessage}
          </p>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <OverallReadinessCard />
        <SkillBreakdownCard />
        <ContinuePracticeCard />
        <WeeklyGoalsCard />
        <UpcomingAssessmentsCard />
      </div>
    </div>
  )
}


