import { Link } from 'react-router-dom'
import Snow from './Snow'

export default function Shell({ children }) {
  return (
    <div className="page">
      <Snow count={20} />
      <header className="nav">
        <Link to="/dashboard" className="logo"><span className="logo-gift">🎁</span>Secret Santa</Link>
        <Link className="btn btn-outline" to="/dashboard">← Dashboard</Link>
      </header>
      <main className="page-main">{children}</main>
    </div>
  )
}