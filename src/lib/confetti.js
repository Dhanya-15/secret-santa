export function fireConfetti(ms = 3200) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const c = document.createElement('canvas')
  Object.assign(c.style, { position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 50 })
  c.width = innerWidth; c.height = innerHeight
  document.body.appendChild(c)
  const g = c.getContext('2d')
  const colors = ['#B83232', '#D6B46A', '#315C43', '#FFF8EB', '#F5DADA']
  const bits = Array.from({ length: 160 }, () => ({
    x: Math.random() * c.width, y: -20 - Math.random() * c.height * 0.5,
    w: 6 + Math.random() * 6, h: 8 + Math.random() * 8,
    vx: -1.5 + Math.random() * 3, vy: 2 + Math.random() * 3,
    r: Math.random() * 6, vr: -0.2 + Math.random() * 0.4,
    color: colors[Math.floor(Math.random() * colors.length)],
  }))
  const end = performance.now() + ms
  const tick = (t) => {
    g.clearRect(0, 0, c.width, c.height)
    for (const b of bits) {
      b.x += b.vx; b.y += b.vy; b.r += b.vr
      g.save(); g.translate(b.x, b.y); g.rotate(b.r)
      g.fillStyle = b.color; g.fillRect(-b.w / 2, -b.h / 2, b.w, b.h); g.restore()
    }
    if (t < end) requestAnimationFrame(tick); else c.remove()
  }
  requestAnimationFrame(tick)
}