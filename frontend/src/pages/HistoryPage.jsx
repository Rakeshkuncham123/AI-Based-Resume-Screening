import { useEffect } from 'react'
import { Clock, Trash2, ChevronRight, Award } from 'lucide-react'
import { useScreening } from '../hooks/useScreening'
import { clearHistory as apiClearHistory } from '../api/screening'
import ScoreRing from '../components/ScoreRing'
import useStore from '../store/useStore'

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return iso
  }
}

function formatSize(bytes) {
  if (!bytes) return ''
  return bytes < 1024 * 1024
    ? `${(bytes / 1024).toFixed(1)} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function DecisionBadge({ decision }) {
  const isHire = decision === 'HIRE'
  return (
    <span
      className="shrink-0 inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider"
      style={
        isHire
          ? {
              background: 'rgba(134,239,172,0.12)',
              color: '#86efac',
              border: '1px solid rgba(134,239,172,0.25)',
            }
          : {
              background: 'rgba(244,114,182,0.10)',
              color: '#f9a8d4',
              border: '1px solid rgba(244,114,182,0.20)',
            }
      }
    >
      {decision ?? 'REJECT'}
    </span>
  )
}

export default function HistoryPage() {
  const { loadHistory } = useScreening()
  const history = useStore((s) => s.history)
  const clearStore = useStore((s) => s.clearHistory)

  useEffect(() => {
    loadHistory()
  }, [loadHistory])

  const avg = history.length
    ? Math.round(history.reduce((a, h) => a + (h.score ?? 0), 0) / history.length)
    : 0

  const best = history.length
    ? Math.max(...history.map((h) => h.score ?? 0))
    : 0

  const handleClear = async () => {
    try { await apiClearHistory() } catch {}
    clearStore()
  }

  /* ───────────────── ROOT WRAPPER (CRITICAL) ───────────────── */
  return (
    <div
      className="w-full max-w-full overflow-x-hidden box-border"
      style={{ maxWidth: '100vw' }}
    >
      {/* Empty State */}
      {!history.length && (
        <div className="flex flex-col items-center justify-center py-24 text-center gap-4">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center"
            style={{
              background: 'rgba(124,58,237,0.10)',
              border: '1px solid rgba(124,58,237,0.18)',
            }}
          >
            <Clock size={28} style={{ color: '#7c3aed' }} />
          </div>
          <h2 className="font-display font-bold text-xl text-white">
            No history yet
          </h2>
          <p className="text-slate-500 text-sm max-w-xs">
            Screen your first resume to see results here.
          </p>
        </div>
      )}

      {!!history.length && (
        <div className="space-y-5 w-full max-w-full overflow-x-hidden box-border mt-12">

          {/* ── Stats Banner ── */}
          <div
            className="w-full max-w-full flex flex-wrap gap-4 rounded-2xl p-6 box-border"
            style={{
              background: 'rgba(124,58,237,0.07)',
              border: '1px solid rgba(124,58,237,0.16)',
            }}
          >
            <div className="min-w-10 flex-2">
              <p className="tag tag-purple mb-2">
                {history.length} resume{history.length !== 1 ? 's' : ''} screened
              </p>
              <h2 className="font-display font-bold text-2xl text-white">
                Session History
              </h2>
            </div>

            <div className="flex gap-6 shrink-0">
              <div className="text-center">
                <Award size={14} style={{ color: '#a78bfa', margin: '0 auto 4px' }} />
                <p className="font-bold text-lg" style={{ color: '#c4b5fd' }}>{avg}%</p>
                <p className="text-xs text-slate-500">avg score</p>
              </div>
              <div className="text-center">
                <Award size={14} style={{ color: '#86efac', margin: '0 auto 4px' }} />
                <p className="font-bold text-lg" style={{ color: '#86efac' }}>{best}%</p>
                <p className="text-xs text-slate-500">best score</p>
              </div>
            </div>
          </div>

          {/* ── History List ── */}
          <div className="space-y-3 w-full max-w-full overflow-x-hidden">
            {history.map((entry) => (
              <div
                key={entry.id}
                className="card p-4 flex items-center gap-4 w-full max-w-full min-w-0 overflow-hidden box-border"
              >
                <div className="shrink-0">
                  <ScoreRing score={entry.score ?? 0} size={60} />
                </div>

                <div className="flex-1 min-w-0 overflow-hidden">
                  <div className="flex items-center gap-2 min-w-0">
                    <p className="font-medium text-sm text-white truncate">
                      {entry.fileName}
                    </p>
                    <DecisionBadge decision={entry.decision} />
                  </div>

                  {entry.summary && (
                    <p className="text-xs text-slate-500 truncate">
                      {entry.summary}
                    </p>
                  )}

                  <div className="flex gap-3 text-xs text-slate-600 truncate">
                    <span className="truncate">
                      <Clock size={10} className="inline mr-1" />
                      {formatDate(entry.timestamp)}
                    </span>
                    {entry.fileSize && <span>{formatSize(entry.fileSize)}</span>}
                  </div>
                </div>

                <ChevronRight size={16} className="shrink-0 text-slate-700" />
              </div>
            ))}
          </div>

          {/* ── Clear Button ── */}
          <button
            onClick={handleClear}
            className="w-full max-w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-medium box-border"
            style={{
              background: 'rgba(244,114,182,0.05)',
              border: '1px solid rgba(244,114,182,0.15)',
              color: 'rgba(249,168,212,0.7)',
            }}
          >
            <Trash2 size={14} />
            Clear all history
          </button>
        </div>
      )}
    </div>
  )
}