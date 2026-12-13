import { useMemo } from 'react'

export default function Snow({ count = 36 }) {
  const flakes = useMemo(
    () => Array.from({ length: count }, () => ({
      left: Math.random() * 100,
      size: 3 + Math.random() * 5,
      dur: 9 + Math.random() * 12,
      delay: -Math.random() * 20,
    })),
    [count]
  )
  return (
    <div className="snow" aria-hidden="true">
      {flakes.map((f, i) => (
        <i key={i} style={{ left: f.left + '%', width: f.size, height: f.size, animationDuration: f.dur + 's', animationDelay: f.delay + 's' }} />
      ))}
    </div>
  )
}
