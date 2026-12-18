import { useMemo } from 'react'

// contained=true keeps the flakes inside their parent (used in the header); otherwise it covers the viewport.
export default function Snow({ count = 36, contained = false }) {
  const flakes = useMemo(
    () => Array.from({ length: count }, () => ({
      left: Math.random() * 100,
      size: 2 + Math.random() * 4,
      dur: contained ? 5 + Math.random() * 6 : 9 + Math.random() * 12,
      delay: -Math.random() * 14,
      op: 0.5 + Math.random() * 0.4,
    })),
    [count, contained]
  )
  return (
    <div className={contained ? 'snow snow-in' : 'snow'} aria-hidden="true">
      {flakes.map((f, i) => (
        <i key={i} style={{ left: f.left + '%', width: f.size, height: f.size, opacity: f.op, animationDuration: f.dur + 's', animationDelay: f.delay + 's' }} />
      ))}
    </div>
  )
}