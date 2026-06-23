import { CheckCircle2, XCircle, Lightbulb, RotateCcw, Download, Share2, ChevronRight } from 'lucide-react'
import ScoreRing from './ScoreRing'
import useStore from '../store/useStore'

/* ── Keyword chip ─────────────────────────────────────── */
function KeywordChip({ word, matched }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-all duration-200"
      style={matched ? {
        background: 'rgba(124,58,237,0.15)',
        border: '1px solid rgba(124,58,237,0.3)',
        color: '#c4b5fd',
      } : {
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.06)',
        color: 'rgba(100,116,139,0.6)',
        textDecoration: 'line-through',
        textDecorationColor: 'rgba(244,114,182,0.4)',
      }}
    >
      {matched
        ? <CheckCircle2 size={9} style={{ color: '#a78bfa' }} />
        : <XCircle     size={9} style={{ color: 'rgba(244,114,182,0.5)' }} />}
      {word}
    </span>
  )
}

/* ── Section card (strengths / weaknesses / suggestions) */
const SECTION_STYLES = {
  strength: {
    Icon: CheckCircle2,
    color: '#86efac',
    bg: 'rgba(134,239,172,0.05)',
    border: 'rgba(134,239,172,0.15)',
    iconBg: 'rgba(134,239,172,0.12)',
    dotColor: '#4ade80',
  },
  weakness: {
    Icon: XCircle,
    color: '#f9a8d4',
    bg: 'rgba(244,114,182,0.05)',
    border: 'rgba(244,114,182,0.15)',
    iconBg: 'rgba(244,114,182,0.10)',
    dotColor: '#f472b6',
  },
  suggestion: {
    Icon: Lightbulb,
    color: '#fde68a',
    bg: 'rgba(251,191,36,0.05)',
    border: 'rgba(251,191,36,0.12)',
    iconBg: 'rgba(251,191,36,0.10)',
    dotColor: '#fbbf24',
  },
}

function ListSection({ title, items = [], type }) {
  if (!items.length) return null
  const s = SECTION_STYLES[type]
  return (
    <div
      className="rounded-2xl p-5"
      style={{ background: s.bg, border: `1px solid ${s.border}` }}
    >
      <div className="flex items-center gap-2.5 mb-4">
        <div
          className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
          style={{ background: s.iconBg }}
        >
          <s.Icon size={14} style={{ color: s.color }} />
        </div>
        <h3 className="font-semibold text-sm" style={{ color: s.color }}>{title}</h3>
      </div>
      <ul className="space-y-2.5">
        {items.map((item, i) => (
          <li key={i} className="flex items-start gap-2.5 text-sm text-slate-300 leading-relaxed">
            <div
              className="w-1.5 h-1.5 rounded-full mt-2 shrink-0"
              style={{ background: s.dotColor }}
            />
            {item}
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ── Mini stat card ──────────────────────────────────── */
function StatCard({ label, value, sub, color }) {
  return (
    <div className="card flex-1 min-w-0 p-4 text-center">
      <p className="font-display font-bold text-2xl" style={{ color }}>{value}</p>
      <p className="text-xs font-medium text-white mt-0.5">{label}</p>
      {sub && <p className="text-xs text-slate-600 mt-0.5">{sub}</p>}
    </div>
  )
}

/* ── Main component ──────────────────────────────────── */
export default function ScreenResult({ result }) {
  const reset = useStore((s) => s.reset)

  const matched   = (result.keywords ?? []).filter((k) => k.matched).length
  const total     = (result.keywords ?? []).length
  const coverage  = total ? Math.round((matched / total) * 100) : 0

  return (
    <div className="space-y-5 animate-fade-up">

      {/* ── Score hero ───────────────────────────────── */}
      <div
        className="rounded-2xl p-8 flex flex-col items-center text-center gap-2"
        style={{
          background: 'rgba(124,58,237,0.06)',
          border: '1px solid rgba(124,58,237,0.18)',
          boxShadow: '0 0 80px rgba(124,58,237,0.08) inset',
        }}
      >
        <p className="tag tag-purple mb-2">Analysis Complete</p>
        <ScoreRing score={result.score} size={176} animated />
        {result.summary && (
          <p className="mt-4 text-sm text-slate-400 max-w-sm leading-relaxed">
            {result.summary}
          </p>
        )}
      </div>

      {/* ── Stats row ────────────────────────────────── */}
      <div className="flex gap-3">
        <StatCard
          label="ATS Score"
          value={`${result.score}%`}
          sub="out of 100"
          color="#c4b5fd"
        />
        <StatCard
          label="Keywords"
          value={`${matched}/${total}`}
          sub={`${coverage}% covered`}
          color="#86efac"
        />
        <StatCard
          label="Improvements"
          value={(result.suggestions ?? []).length}
          sub="suggestions"
          color="#fde68a"
        />
      </div>

      {/* ── Keywords ─────────────────────────────────── */}
      {result.keywords?.length > 0 && (
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-sm text-white">Keyword Analysis</h3>
            <span className="tag tag-purple">{coverage}% coverage</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {result.keywords.map((kw, i) => {
              const word   = typeof kw === 'string' ? kw : kw.word
              const matched = typeof kw === 'string' ? false : kw.matched
              return <KeywordChip key={i} word={word} matched={matched} />
            })}
          </div>
          <div className="flex items-center gap-4 mt-4 pt-4" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            <span className="flex items-center gap-1.5 text-xs text-slate-500">
              <span className="w-2 h-2 rounded-full bg-brand-400 inline-block" />
              Matched keywords
            </span>
            <span className="flex items-center gap-1.5 text-xs text-slate-500">
              <span className="w-2 h-2 rounded-full inline-block" style={{ background: 'rgba(244,114,182,0.5)' }} />
              Missing keywords
            </span>
          </div>
        </div>
      )}

      {/* ── Feature breakdown ──────────────────────────────── */}
      {result.features && (
        <div className="card p-5">
          <h3 className="font-semibold text-sm text-white mb-4">Resume Feature Breakdown</h3>
          <div className="grid grid-cols-2 gap-3">
            {[{ label: 'Skills Detected', value: result.features.numSkills, color: '#c4b5fd' },
              { label: 'Experience (yrs)', value: result.features.experienceYears, color: '#86efac' },
              { label: 'Education', value: result.features.educationLevel, color: '#7dd3fc' },
              { label: 'Projects Mentioned', value: result.features.projectsCount, color: '#fde68a' }]
            .map(({ label, value, color }) => (<div key={label} className="rounded-xl p-3" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}><p className="text-xs text-slate-500 mb-1">{label}</p><p className="font-semibold text-sm" style={{ color }}>{value ?? '—'}</p></div>))}
          </div>
        </div>
      )}

      {/* ── Strengths / Weaknesses / Suggestions ─────── */}
      <ListSection title="Strengths"         items={result.strengths}   type="strength"   />
      <ListSection title="Areas to Improve"  items={result.weaknesses}  type="weakness"   />
      <ListSection title="Suggestions"       items={result.suggestions} type="suggestion" />

      {/* ── Actions ──────────────────────────────────── */}
      <div className="flex gap-3">
        <button
          onClick={reset}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-medium transition-all"
          style={{
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.09)',
            color: 'rgba(148,163,184,0.8)',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.07)'
            e.currentTarget.style.color = '#fff'
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.04)'
            e.currentTarget.style.color = 'rgba(148,163,184,0.8)'
          }}
        >
          <RotateCcw size={14} />
          Screen another
        </button>
      </div>
    </div>
  )
}