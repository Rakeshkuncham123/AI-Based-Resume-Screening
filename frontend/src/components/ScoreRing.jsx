import { useEffect, useRef, useState } from 'react'

const TIERS = [
  { min: 80, label: 'Excellent', tagClass: 'tag-green',  from: '#a3e635', to: '#22d3ee', textColor: '#bef264' },
  { min: 60, label: 'Good',      tagClass: 'tag-purple', from: '#a78bfa', to: '#22d3ee', textColor: '#c4b5fd' },
  { min: 40, label: 'Fair',      tagClass: 'tag-amber',  from: '#fbbf24', to: '#f472b6', textColor: '#fde68a' },
  { min:  0, label: 'Weak',      tagClass: 'tag-pink',   from: '#f472b6', to: '#ef4444', textColor: '#f9a8d4' },
]

function getTier(score) {
  return TIERS.find((t) => score >= t.min) ?? TIERS[3]
}

/**
 * Animated conic-gradient score ring — pure CSS, no canvas.
 * @param {number} score   0–100
 * @param {number} size    diameter in px (default 180)
 * @param {boolean} animated  animate on mount
 */
export default function ScoreRing({ score = 0, size = 180, animated = true }) {
  const tier = getTier(score)
  const [displayed, setDisplayed] = useState(animated ? 0 : score)
  const rafRef = useRef(null)

  useEffect(() => {
    if (!animated) { setDisplayed(score); return }
    let current = 0
    const target = Math.min(100, Math.max(0, score))
    const step = () => {
      current = Math.min(current + 1.8, target)
      setDisplayed(Math.round(current))
      if (current < target) rafRef.current = requestAnimationFrame(step)
    }
    const timeout = setTimeout(() => { rafRef.current = requestAnimationFrame(step) }, 200)
    return () => { clearTimeout(timeout); cancelAnimationFrame(rafRef.current) }
  }, [score, animated])

  const pct = Math.min(100, Math.max(0, displayed))
  const deg = pct * 3.6        // 0–360
  const gap = 14
  const inner = size - gap * 2

  const conic = `conic-gradient(from 270deg, ${tier.from}, ${tier.to} ${deg}deg, rgba(255,255,255,0.04) ${deg}deg)`

  return (
    <div className="flex flex-col items-center gap-3">
      {/* Ring */}
      <div
        style={{
          width: size, height: size,
          borderRadius: '50%',
          background: conic,
          padding: gap,
          boxShadow: `0 0 60px rgba(124,58,237,0.25), 0 0 120px rgba(124,58,237,0.10)`,
          transition: 'background 0.08s linear',
        }}
      >
        {/* Inner circle */}
        <div
          style={{
            width: inner, height: inner,
            borderRadius: '50%',
            background: '#080612',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            border: '1px solid rgba(255,255,255,0.05)',
          }}
        >
          <span
            className="font-display font-extrabold leading-none"
            style={{ fontSize: size * 0.22, color: tier.textColor }}
          >
            {pct}
          </span>
          <span style={{ fontSize: 10, color: 'rgba(100,116,139,0.7)', letterSpacing: '0.12em', textTransform: 'uppercase', marginTop: 2 }}>
            score
          </span>
        </div>
      </div>

      {/* Label badge */}
      <span className={`tag ${tier.tagClass}`} style={{ fontSize: '0.72rem', padding: '0.25rem 0.75rem' }}>
        {tier.label} Match
      </span>
    </div>
  )
}
