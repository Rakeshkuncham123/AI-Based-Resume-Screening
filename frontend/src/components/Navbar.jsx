import { Link, useLocation } from 'react-router-dom'
import { Zap, LayoutDashboard, Clock } from 'lucide-react'

const NAV = [
  { to: '/',        label: 'Screen',  Icon: LayoutDashboard },
  { to: '/history', label: 'History', Icon: Clock },
]

export default function Navbar() {
  const { pathname } = useLocation()

  return (
    <header className="fixed top-0 left-0 right-0 z-50">
      <div
        className="mx-auto flex items-center justify-between px-6 py-3"
        style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}
      >
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center glow-purple transition-transform group-hover:scale-105"
            style={{ background: 'linear-gradient(135deg,#7c3aed,#6d28d9)' }}
          >
            <Zap size={15} className="text-white" fill="white" />
          </div>
          <span
            className="font-display font-bold text-lg tracking-tight gradient-text"
          >
            ResumeAI
          </span>
        </Link>

        {/* Nav pills */}
        <nav
          className="flex items-center gap-1 px-1.5 py-1.5 rounded-2xl"
          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}
        >
          {NAV.map(({ to, label, Icon }) => {
            const active = pathname === to
            return (
              <Link
                key={to}
                to={to}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-sm font-medium transition-all duration-200"
                style={active ? {
                  background: 'linear-gradient(135deg,rgba(124,58,237,0.8),rgba(109,40,217,0.8))',
                  color: '#fff',
                  boxShadow: '0 2px 12px rgba(124,58,237,0.4)',
                } : {
                  color: 'rgba(148,163,184,0.8)',
                }}
              >
                <Icon size={13} />
                {label}
              </Link>
            )
          })}
        </nav>
      </div>
    </header>
  )
}
