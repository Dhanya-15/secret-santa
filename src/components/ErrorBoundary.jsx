import { Component } from 'react'
import { Link } from 'react-router-dom'

// Stops one broken page from blanking the whole site: shows what went wrong and a way back.
export default class ErrorBoundary extends Component {
  state = { error: null }
  static getDerivedStateFromError(error) { return { error } }
  componentDidCatch(error, info) { console.error('Page crashed:', error, info?.componentStack) }
  render() {
    if (!this.state.error) return this.props.children
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: '1.5rem', background: '#FFF8E9' }}>
        <div style={{ maxWidth: '30rem', textAlign: 'center', fontFamily: 'Poppins, sans-serif' }}>
          <h1 style={{ margin: '0 0 .5rem', color: '#073D2E' }}>Something went wrong on this page</h1>
          <p style={{ color: '#4a5d52' }}>The rest of the site is fine. Try again, or go back to your dashboard.</p>
          <pre style={{ whiteSpace: 'pre-wrap', textAlign: 'left', background: '#fff', border: '1px solid #E3C98A', borderRadius: 12, padding: '.8rem', fontSize: '.8rem', color: '#a4161a' }}>{String(this.state.error?.message || this.state.error)}</pre>
          <p>
            <button type="button" onClick={() => window.location.reload()} style={{ marginRight: '.6rem', padding: '.6rem 1.2rem', borderRadius: 999, border: 0, background: '#B92325', color: '#fff', fontWeight: 600, cursor: 'pointer' }}>Reload</button>
            <Link to="/dashboard" onClick={() => this.setState({ error: null })} style={{ color: '#073D2E', fontWeight: 600 }}>Go to dashboard</Link>
          </p>
        </div>
      </div>
    )
  }
}