import { useRef } from 'react'

// Card that tilts toward the pointer and catches the light (mouse and pen only, never on touch or reduced motion)
export default function Tilt({ as: Tag = 'div', className = '', children, ...rest }) {
  const ref = useRef(null)
  const move = (e) => {
    if (e.pointerType === 'touch' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const r = ref.current.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height
    const s = ref.current.style
    s.setProperty('--ry', (px - 0.5) * 10 + 'deg')
    s.setProperty('--rx', -(py - 0.5) * 10 + 'deg')
    s.setProperty('--mx', px * 100 + '%')
    s.setProperty('--my', py * 100 + '%')
  }
  const leave = () => {
    ref.current?.style.setProperty('--rx', '0deg')
    ref.current?.style.setProperty('--ry', '0deg')
  }
  return (
    <Tag ref={ref} className={'tilt ' + className} onPointerMove={move} onPointerLeave={leave} {...rest}>
      {children}
    </Tag>
  )
}