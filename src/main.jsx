import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AuthProvider, useAuth } from './AuthContext'
import Landing from './pages/Landing'
import Register from './pages/Register'
import Login from './pages/Login'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import Dashboard from './pages/Dashboard'
import CreateRoom from './pages/CreateRoom'
import JoinRoom from './pages/JoinRoom'
import Room from './pages/Room'
import Profile from './pages/Profile'
import Assignment from './pages/Assignment'
import Messages from './pages/Messages'
import MyRooms from './pages/MyRooms'
import Loader from './components/Loader'
import ErrorBoundary from './components/ErrorBoundary'
import './styles.css'

// Chrome's "Desktop site" draws a phone about 980px wide, then zooms out.
// Detect that and let the CSS scale the page back up to a phone-sized look.
const syncDesktopMode = () => {
  const w = window.innerWidth, h = window.innerHeight
  const phoneInDesktopMode = navigator.maxTouchPoints > 0 && w > 861 && h / w > 1.6
  document.documentElement.toggleAttribute('data-dsm', phoneInDesktopMode)
}
syncDesktopMode()
window.addEventListener('resize', syncDesktopMode)

// A new boundary per page, so a crash on one page never blanks the others
function Guarded({ children }) {
  const { pathname } = useLocation()
  return <ErrorBoundary key={pathname}>{children}</ErrorBoundary>
}

function Gate({ need, children }) {
  const { session, loading, hold } = useAuth()
  const location = useLocation()
  if (loading) return <Loader />
  // Logged-out visitors are sent to login, and come back to the invite afterwards
  if (need && !session) return <Navigate to="/login" replace state={{ from: location }} />
  if (!need && session && !hold) return <Navigate to={location.state?.from?.pathname ?? '/dashboard'} replace />
  return children
}

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <AuthProvider>
      <Guarded>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/register" element={<Gate><Register /></Gate>} />
          <Route path="/login" element={<Gate><Login /></Gate>} />
          <Route path="/forgot-password" element={<Gate><ForgotPassword /></Gate>} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/dashboard" element={<Gate need><Dashboard /></Gate>} />
          <Route path="/create-room" element={<Gate need><CreateRoom /></Gate>} />
          <Route path="/room/:token" element={<Gate need><JoinRoom /></Gate>} />
          <Route path="/rooms/:id" element={<Gate need><Room /></Gate>} />
          <Route path="/profile" element={<Gate need><Profile /></Gate>} />
          <Route path="/assignment/:id" element={<Gate need><Assignment /></Gate>} />
          <Route path="/messages/:id" element={<Gate need><Messages /></Gate>} />
          <Route path="/my-rooms" element={<Gate need><MyRooms /></Gate>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Guarded>
    </AuthProvider>
  </BrowserRouter>
)