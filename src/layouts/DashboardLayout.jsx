import { useEffect, useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import {
  LayoutDashboard,
  Code2,
  ClipboardList,
  BookOpen,
  User,
} from 'lucide-react'
import { computeProjectStatus } from '../lib/projectStatus.js'

const navItems = [
  { name: 'Dashboard', to: '/app', icon: LayoutDashboard, exact: true },
  { name: 'Practice', to: '/app/practice', icon: Code2 },
  { name: 'Assessments', to: '/app/assessments', icon: ClipboardList },
  { name: 'Resources', to: '/app/resources', icon: BookOpen },
  { name: 'Profile', to: '/app/profile', icon: User },
]

function SidebarNavItem({ item }) {
  return (
    <NavLink
      to={item.to}
      end={item.exact}
      className={({ isActive }) =>
        [
          'flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors duration-200 ease-in-out',
          isActive
            ? 'bg-[rgba(139,0,0,0.08)] text-primary'
            : 'text-[rgba(17,17,17,0.7)] hover:bg-[rgba(17,17,17,0.06)] hover:text-ink',
        ].join(' ')
      }
    >
      <item.icon className="h-4 w-4" />
      <span>{item.name}</span>
    </NavLink>
  )
}

export default function DashboardLayout() {
  const [status, setStatus] = useState('In Progress')

  useEffect(() => {
    const { status: computed } = computeProjectStatus()
    setStatus(computed)
  }, [])

  const statusClasses =
    status === 'Shipped'
      ? 'rounded-full border border-success bg-[rgba(47,107,79,0.12)] px-3 py-1 text-xs font-medium text-success'
      : 'rounded-full border border-[rgba(17,17,17,0.16)] px-3 py-1 text-xs font-medium text-[rgba(17,17,17,0.7)]'

  return (
    <div className="flex min-h-screen bg-page text-ink">
      {/* Sidebar */}
      <aside className="flex w-64 flex-col border-r border-[rgba(17,17,17,0.12)] bg-page px-4 py-6">
        <div className="mb-8 px-1">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[rgba(17,17,17,0.6)]">
            Placement Prep
          </p>
        </div>
        <nav className="space-y-1">
          {navItems.map((item) => (
            <SidebarNavItem key={item.to} item={item} />
          ))}
        </nav>
      </aside>

      {/* Main content */}
      <div className="flex flex-1 flex-col">
        {/* Header */}
        <header className="flex items-center justify-between border-b border-[rgba(17,17,17,0.12)] bg-page px-6 py-4">
          <div>
            <h1 className="text-sm font-semibold font-heading text-ink">Placement Prep</h1>
            <p className="text-xs text-[rgba(17,17,17,0.6)]">
              Focused workspace for your placement readiness.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className={statusClasses}>{status}</span>
            <div className="h-8 w-8 rounded-full border border-[rgba(17,17,17,0.2)] bg-white/70" />
          </div>
        </header>

        {/* Routed content */}
        <main className="flex-1 bg-page px-6 py-6">
          <div className="mx-auto h-full max-w-5xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}

