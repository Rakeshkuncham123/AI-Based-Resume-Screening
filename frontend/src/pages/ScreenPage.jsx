import { Sparkles, Loader2, AlertCircle, ChevronRight } from 'lucide-react'
import ResumeDropzone from '../components/ResumeDropzone'
import ScreenResult from '../components/ScreenResult'
import useStore from '../store/useStore'
import { useScreening } from '../hooks/useScreening'

/* ── Feature pill ──────────────────────────────────── */
function FeaturePill({ label }) {
  return (
    <span
      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium"
      style={{
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(255,255,255,0.07)',
        color: 'rgba(148,163,184,0.7)',
      }}
    >
      <ChevronRight size={10} style={{ color: '#a78bfa' }} />
      {label}
    </span>
  )
}

/* ── Progress bar ──────────────────────────────────── */
function ProgressBar({ value }) {
  return (
    <div
      className="h-1 rounded-full overflow-hidden"
      style={{ background: 'rgba(255,255,255,0.06)' }}
    >
      <div
        className="h-full rounded-full transition-all duration-300"
        style={{
          width: `${value}%`,
          background: 'linear-gradient(90deg, #7c3aed, #f472b6, #22d3ee)',
          boxShadow: '0 0 10px rgba(124,58,237,0.6)',
        }}
      />
    </div>
  )
}

const LOADING_MESSAGES = [
  'Parsing your resume…',
  'Matching keywords against JD…',
  'Scoring ATS compatibility…',
  'Generating feedback…',
]

export default function ScreenPage() {
  const { jobDescription, setJobDescription, resumeFile, result } = useStore()
  const { run, isLoading, error, progress } = useScreening()

  const canRun = !isLoading && resumeFile && jobDescription.trim().length >= 20

  const loadingLabel =
    progress < 25 ? LOADING_MESSAGES[0]
    : progress < 50 ? LOADING_MESSAGES[1]
    : progress < 75 ? LOADING_MESSAGES[2]
    : LOADING_MESSAGES[3]

  /* ── Show result ─────────────────────────────────── */
  if (result) {
    return (
      <div className="min-h-screen pt-20 pb-16 px-4 flex flex-col items-center">
        <div className="w-full max-w-lg mt-4">
          <ScreenResult result={result} />
        </div>
      </div>
    )
  }

  /* ── Upload form ─────────────────────────────────── */
  return (
    <div className="min-h-screen pt-20 pb-16 px-4 flex flex-col items-center">
      <div className="w-full max-w-lg mt-8">

        {/* ── Hero heading ───────────────────────────── */}
        <div className="text-center mb-10 animate-fade-up">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full mb-5 tag tag-purple">
            <Sparkles size={11} />
            AI-powered ATS screening
          </div>

          <h1 className="font-display font-extrabold text-5xl leading-[1.1] mb-4">
            <span className="gradient-text">Does your resume</span>
            <br />
            <span className="text-white">make the cut?</span>
          </h1>

          <p className="text-sm leading-relaxed max-w-sm mx-auto" style={{ color: 'rgba(100,116,139,0.9)' }}>
            Paste a job description, upload your resume — get an instant ATS score with
            keyword analysis and tailored suggestions.
          </p>

          <div className="flex flex-wrap justify-center gap-2 mt-5">
            {['Keyword Analysis', 'Score Breakdown', 'Instant Feedback', 'Privacy First'].map((f) => (
              <FeaturePill key={f} label={f} />
            ))}
          </div>
        </div>

        {/* ── Form card ──────────────────────────────── */}
        <div
          className="rounded-3xl p-6 space-y-5 animate-fade-up stagger-1"
          style={{
            background: 'rgba(255,255,255,0.025)',
            border: '1px solid rgba(255,255,255,0.07)',
            backdropFilter: 'blur(24px)',
          }}
        >
          {/* Step 1 — JD */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'rgba(148,163,184,0.6)' }}>
                Step 1 — Job Description
              </label>
              <span className="text-xs" style={{ color: jobDescription.length < 20 && jobDescription.length > 0 ? '#fbbf24' : 'rgba(100,116,139,0.5)' }}>
                {jobDescription.length} chars {jobDescription.length < 20 && jobDescription.length > 0 && '(need more)'}
              </span>
            </div>
            <textarea
              className="input-field"
              rows={7}
              placeholder="Paste the full job description here — the more detail, the better the analysis…"
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
            />
          </div>

          {/* Divider */}
          <div className="flex items-center gap-3">
            <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.06)' }} />
            <span className="text-xs" style={{ color: 'rgba(100,116,139,0.5)' }}>then</span>
            <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.06)' }} />
          </div>

          {/* Step 2 — Resume */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: 'rgba(148,163,184,0.6)' }}>
              Step 2 — Your Resume
            </label>
            <ResumeDropzone />
          </div>

          {/* Error */}
          {error && (
            <div
              className="flex items-start gap-3 rounded-xl px-4 py-3 animate-fade-up"
              style={{ background: 'rgba(244,114,182,0.08)', border: '1px solid rgba(244,114,182,0.2)' }}
            >
              <AlertCircle size={15} className="shrink-0 mt-0.5" style={{ color: '#f472b6' }} />
              <p className="text-sm" style={{ color: '#f9a8d4' }}>{error}</p>
            </div>
          )}

          {/* Progress bar (loading) */}
          {isLoading && (
            <div className="space-y-2 animate-fade-up">
              <ProgressBar value={progress} />
              <p className="text-center text-xs" style={{ color: 'rgba(167,139,250,0.8)' }}>
                {loadingLabel}
              </p>
            </div>
          )}

          {/* CTA */}
          <button
            className="btn-primary w-full"
            onClick={run}
            disabled={!canRun}
          >
            {isLoading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                {loadingLabel}
              </>
            ) : (
              <>
                <Sparkles size={16} />
                Screen My Resume
              </>
            )}
          </button>

          <p className="text-center text-xs" style={{ color: 'rgba(100,116,139,0.45)' }}>
            Your file is processed locally and never stored.
          </p>
        </div>
      </div>
    </div>
  )
}
