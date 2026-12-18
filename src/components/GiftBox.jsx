// Lightweight CSS-3D gift: lit faces, gold ribbon, bow, and a soft ground shadow. No WebGL, no images.
const Faces = ({ c }) => (
  <>
    {['front', 'back', 'left', 'right', 'top'].map((f) => <i key={f} className={`gb-f gb-${f} ${c}`} />)}
  </>
)
export default function GiftBox() {
  return (
    <div className="gb" aria-hidden="true">
      <div className="gb-glow" />
      <div className="gb-float">
        <div className="gb-scene">
          <div className="gb-cube gb-body"><Faces c="b" /></div>
          <div className="gb-cube gb-lid"><Faces c="l" /></div>
        </div>
        <div className="gb-bow">
          <span className="loop l1" /><span className="loop l2" />
          <span className="tail t1" /><span className="tail t2" />
          <span className="knot" />
        </div>
        <i className="gb-spark s1" /><i className="gb-spark s2" /><i className="gb-spark s3" />
      </div>
      <div className="gb-shadow" />
    </div>
  )
}