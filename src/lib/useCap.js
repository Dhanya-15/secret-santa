import { useLayoutEffect } from 'react'

// Caps a list's height to its first `rows` children (so it scrolls internally past that), measured from the real DOM.
export function useCapHeight(ref, rows, enabled, deps) {
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const calc = () => {
      const kids = el.children
      if (!enabled || kids.length <= rows) { el.style.maxHeight = ''; return }
      const last = kids[rows - 1]
      el.style.maxHeight = last.offsetTop + last.offsetHeight + 8 + 'px'
    }
    calc()
    window.addEventListener('resize', calc)
    document.fonts?.ready.then(calc)
    return () => window.removeEventListener('resize', calc)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}