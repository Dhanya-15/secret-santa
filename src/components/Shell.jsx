import Header from './Header'

export default function Shell({ children, wide, back }) {
  return (
    <div className={'page' + (wide ? ' page-wide' : '')}>
      <Header back={back} />
      <main className={'page-main' + (wide ? ' wide' : '')}>{children}</main>
    </div>
  )
}