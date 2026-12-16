import { Link } from 'react-router-dom'
import Snow from './Snow'
import { ICONS } from './AuthShell'

const Back = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </svg>
)

export default function Shell({ children, wide, back }) {
  const logo = <Link to="/dashboard" className="logo"><span className="logo-gift">{ICONS.gift}</span>Secret Santa</Link>
  return (
    <div className={'page' + (wide ? ' page-wide' : '')}>
      <Snow count={20} />
      <header className="nav">
        {back ? (
          <>
            <Link className="btn btn-outline back" to={back.to}><Back />{back.label}</Link>
            {logo}
          </>
        ) : (
          <>
            {logo}
            <Link className="btn btn-outline back" to="/dashboard"><Back />Dashboard</Link>
          </>
        )}
      </header>
      <main className={'page-main' + (wide ? ' wide' : '')}>{children}</main>
    </div>
  )
}