import { useRef } from 'react'

// Card that tilts toward the pointer (mouse and pen only, never on touch or reduced motion)
export default function Tilt({ as: Tag = 'div', className = '', children, ...rest }) {
  const ref = useRef(null)
  const move = (e) => {
    if (e.pointerType === 'touch' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const r = ref.current.getBoundingClientRect()
    ref.current.style.setProperty('--ry', ((e.clientX - r.left) / r.width - 0.5) * 10 + 'deg')
    ref.current.style.setProperty('--rx', -((e.clientY - r.top) / r.height - 0.5) * 10 + 'deg')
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