import Snow from './Snow'
import GiftBox from './GiftBox'
import XmasScenery from './Scenery'

// Full-screen Christmas loading scene: night sky, aurora, twinkling stars, snowfall, floating gift, snowy trees.
const STARS = Array.from({ length: 28 }, (_, i) => ({ l: (i * 37) % 100, t: (i * 53) % 55, d: (i % 7) * 0.4, s: 1 + (i % 3) }))
export default function Loader() {
  return (
    <div className="ld" role="status" aria-label="Loading">
      <div className="ld-aurora a1" /><div className="ld-aurora a2" />
      {STARS.map((s, i) => <i key={i} className="ld-star" style={{ left: s.l + '%', top: s.t + '%', width: s.s, height: s.s, animationDelay: s.d + 's' }} />)}
      <XmasScenery inline />
      <Snow count={38} />
      <div className="ld-center">
        <div className="ld-gift"><GiftBox /></div>
        <p className="ld-text">Wrapping up the magic<span className="ld-dots"><i /><i /><i /></span></p>
        <div className="ld-bar"><span /></div>
      </div>
    </div>
  )
}