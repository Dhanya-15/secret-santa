import { Link } from 'react-router-dom'
import Snow from './Snow'
import UserMenu from './UserMenu'
import { ICONS } from './AuthShell'

// Header: logo on the left; exit icon and profile icon on the right
export default function Shell({ children, wide, back }) {
  const to = back?.to || '/dashboard'
  const label = back?.label || 'Exit to dashboard'
  return (
    <div className={'page' + (wide ? ' page-wide' : '')}>
      <Snow count={20} />
      <header className="nav">
        <Link to="/dashboard" className="logo"><span className="logo-gift">{ICONS.gift}</span>Secret Santa</Link>
        <div className="nav-tools">
          <Link className="iconbtn" to={to} aria-label={label} title={label}>{ICONS.exit}</Link>
          <UserMenu />
        </div>
      </header>
      <main className={'page-main' + (wide ? ' wide' : '')}>{children}</main>
    </div>
  )
}