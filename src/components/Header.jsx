import { Link } from 'react-router-dom'
import Snow from './Snow'
import UserMenu from './UserMenu'
import { ICONS } from './AuthShell'

// One header for every signed-in page: logo left, exit + profile right, snow falling inside the green bar only.
export default function Header({ back }) {
  const showBack = back !== false
  const to = back?.to || '/dashboard'
  const label = back?.label || 'Exit to dashboard'
  return (
    <header className="site-header">
      <Snow count={26} contained />
      <div className="site-header-in">
        <Link to="/dashboard" className="logo"><span className="logo-gift">{ICONS.gift}</span>Secret Santa</Link>
        <div className="nav-tools">
          {showBack && <Link className="iconbtn" to={to} aria-label={label} title={label}>{ICONS.exit}</Link>}
          <UserMenu />
        </div>
      </div>
    </header>
  )
}