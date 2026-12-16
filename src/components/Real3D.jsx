import { lazy, Suspense } from 'react'
import * as Art from './Art3D'

const Gift3D = lazy(() => import('./Gift3D'))
const FALLBACK = { open: Art.OpenGift, surprise: Art.Surprise, wrapped: Art.WrappedGift, envelope: Art.Envelope, reveal: Art.WrappedGift }

// Loads the 3D scene on demand. If WebGL is unavailable, the flat illustration is shown instead.
export default function Real3D({ variant = 'wrapped', ...rest }) {
  const Fallback = FALLBACK[variant] || Art.WrappedGift
  return (
    <Suspense fallback={<Fallback />}>
      <Gift3D variant={variant} fallback={<Fallback />} {...rest} />
    </Suspense>
  )
}