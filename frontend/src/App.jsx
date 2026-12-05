import { useEffect, useState } from 'react'
import { googleLogout } from '@react-oauth/google'
import { jwtDecode } from 'jwt-decode'
import Navbar from './components/Navbar'
import HomePage from './components/HomePage'
import AuthPage from './components/AuthPage'
import Dashboard from './components/Dashboard'

const STORAGE_KEY = 'tracesite_google_auth'
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

function getInitialUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null

    const parsed = JSON.parse(raw)
    if (!parsed?.accessToken || !parsed?.exp || parsed.exp * 1000 <= Date.now()) {
      localStorage.removeItem(STORAGE_KEY)
      return null
    }
    return parsed
  } catch {
    localStorage.removeItem(STORAGE_KEY)
    return null
  }
}

function App() {
  const [user, setUser] = useState(getInitialUser)
  const [view, setView] = useState('home')
  const [authMode, setAuthMode] = useState('signup')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const clientIdConfigured = Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID)

  const saveSession = (userData, accessToken) => {
    const decoded = jwtDecode(accessToken)
    const sessionUser = { ...userData, accessToken, exp: decoded.exp }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessionUser))
    setUser(sessionUser)
  }

  useEffect(() => {
    const token = user?.accessToken
    if (!token) return

    let active = true
    fetch(`${API_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        if (!active) return
        if (res.status === 401) {
          localStorage.removeItem(STORAGE_KEY)
          setUser(null)
          return
        }
        if (res.ok) {
          const data = await res.json().catch(() => null)
          if (data?.user && active) {
            saveSession({ ...data.user, isNewUser: user.isNewUser }, token)
          }
        }
      })
      .catch(() => {
        // Keep cached session if backend is temporarily offline
      })

    return () => {
      active = false
    }
    // Only validate stored token on initial mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const openAuth = (mode = 'signup') => {
    setAuthMode(mode)
    setError('')
    setView('auth')
  }

  const navigateHome = () => {
    setError('')
    setView('home')
  }

  const handleLocalSubmit = async ({ name, email, password }) => {
    setError('')
    setLoading(true)

    const endpoint = authMode === 'signup' ? '/api/auth/signup' : '/api/auth/login'
    const payload =
      authMode === 'signup'
        ? { name, email, password }
        : { email, password }

    try {
      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await response.json().catch(() => ({}))
      if (!response.ok || !data?.user || !data?.accessToken) {
        throw new Error(data?.detail || data?.error || 'Authentication failed.')
      }

      saveSession({ ...data.user, isNewUser: Boolean(data.isNewUser) }, data.accessToken)
      setView('home')
    } catch (err) {
      setError(err.message || 'Unable to connect to the backend server.')
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleSuccess = async (credentialResponse) => {
    setError('')
    if (!credentialResponse?.credential) {
      setError('Google did not return a credential token.')
      return
    }

    setLoading(true)
    try {
      const response = await fetch(`${API_URL}/api/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential: credentialResponse.credential }),
      })

      const data = await response.json().catch(() => ({}))
      if (!response.ok || !data?.user || !data?.accessToken) {
        throw new Error(data?.detail || data?.error || 'Failed to authenticate with backend.')
      }

      saveSession({ ...data.user, isNewUser: Boolean(data.isNewUser) }, data.accessToken)
      setView('home')
    } catch (err) {
      setError(err.message || 'Unable to sign in. Please ensure the backend server is running.')
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleError = () => {
    setError('Google sign-in failed or was cancelled. Please try again.')
  }

  const handleLogout = () => {
    if (user?.authProvider === 'google') {
      googleLogout()
    }
    localStorage.removeItem(STORAGE_KEY)
    setUser(null)
    setError('')
    setView('home')
  }

  if (user) {
    return <Dashboard user={user} onLogout={handleLogout} />
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#1F1A17] antialiased">
      <Navbar
        user={null}
        onNavigateHome={navigateHome}
        onOpenAuth={openAuth}
        onLogout={handleLogout}
      />

        { view === 'auth' ? (
          <AuthPage
            mode={authMode}
            onSwitchMode={(nextMode) => {
              setAuthMode(nextMode)
              setError('')
            }}
            onBackHome={navigateHome}
            onLocalSubmit={handleLocalSubmit}
            onGoogleSuccess={handleGoogleSuccess}
            onGoogleError={handleGoogleError}
            error={error}
            loading={loading}
            clientIdConfigured={clientIdConfigured}
          />
        ) : (
          <HomePage onOpenAuth={openAuth} />
        )}
    </div>
  )
}

export default App
