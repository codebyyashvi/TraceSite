import { useState } from 'react'
import { GoogleLogin, googleLogout } from '@react-oauth/google'
import { jwtDecode } from 'jwt-decode'

const STORAGE_KEY = 'tracesite_google_auth'
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'
const LOCAL_SESSION_TTL_SECONDS = 60 * 60 * 24 * 7

function getInitialUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null

    const parsed = JSON.parse(raw)
    if (!parsed?.exp || parsed.exp * 1000 <= Date.now()) {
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
  const [mode, setMode] = useState('signup')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const clientIdConfigured = Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID)

  const saveSession = (userData, exp) => {
    const sessionUser = { ...userData, exp }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessionUser))
    setUser(sessionUser)
  }

  const switchMode = (nextMode) => {
    setMode(nextMode)
    setError('')
    setPassword('')
  }

  const handleLocalSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const endpoint = mode === 'signup' ? '/api/auth/signup' : '/api/auth/login'
    const payload =
      mode === 'signup'
        ? { name, email, password }
        : { email, password }

    try {
      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await response.json().catch(() => ({}))
      if (!response.ok || !data?.user) {
        throw new Error(data?.detail || data?.error || 'Authentication failed.')
      }

      const exp = Math.floor(Date.now() / 1000) + LOCAL_SESSION_TTL_SECONDS
      saveSession({ ...data.user, isNewUser: Boolean(data.isNewUser) }, exp)
      setName('')
      setEmail('')
      setPassword('')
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
      if (!response.ok || !data?.user) {
        throw new Error(data?.detail || data?.error || 'Failed to authenticate with backend.')
      }

      const decoded = jwtDecode(credentialResponse.credential)
      saveSession({ ...data.user, isNewUser: Boolean(data.isNewUser) }, decoded.exp)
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
  }

  const isSignup = mode === 'signup'

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl backdrop-blur">
        <div className="mb-6 text-center">
          <span className="inline-flex items-center rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
            TraceSite
          </span>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-white">
            {user ? 'Signed in' : isSignup ? 'Create account' : 'Sign in'}
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            {user
              ? user.isNewUser
                ? 'Account created and saved to MongoDB.'
                : 'Welcome back to TraceSite.'
              : isSignup
                ? 'Create a new account to get started.'
                : 'Sign in with your email and password.'}
          </p>
        </div>

        {!clientIdConfigured && !user && (
          <div className="mb-5 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-200">
            Missing <code className="font-mono">VITE_GOOGLE_CLIENT_ID</code> in{' '}
            <code className="font-mono">frontend/.env</code>.
          </div>
        )}

        {error && (
          <div className="mb-5 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-200">
            {error}
          </div>
        )}

        {user ? (
          <div className="space-y-6">
            <div className="flex items-center gap-4 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
              {user.picture ? (
                <img
                  src={user.picture}
                  alt={user.name || 'Profile'}
                  referrerPolicy="no-referrer"
                  className="h-12 w-12 rounded-full border border-slate-700 object-cover"
                />
              ) : (
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-600 text-lg font-semibold text-white">
                  {(user.name || user.email || 'U').charAt(0).toUpperCase()}
                </div>
              )}

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-white">
                  {user.name || 'TraceSite User'}
                </p>
                <p className="truncate text-xs text-slate-400">{user.email}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-100 transition hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-slate-900"
            >
              Sign out
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            <form onSubmit={handleLocalSubmit} className="space-y-4">
              {isSignup && (
                <div>
                  <label htmlFor="name" className="block text-xs font-medium text-slate-300 mb-1.5">
                    Name
                  </label>
                  <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    disabled={loading}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950/70 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:opacity-50"
                  />
                </div>
              )}

              <div>
                <label htmlFor="email" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  disabled={loading}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950/70 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:opacity-50"
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  disabled={loading}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950/70 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:opacity-50"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:opacity-50"
              >
                {loading
                  ? isSignup
                    ? 'Creating account...'
                    : 'Signing in...'
                  : isSignup
                    ? 'Create account'
                    : 'Sign in'}
              </button>
            </form>

            <div className="relative flex items-center">
              <div className="flex-grow border-t border-slate-800" />
              <span className="mx-3 text-xs uppercase tracking-wider text-slate-500">Or</span>
              <div className="flex-grow border-t border-slate-800" />
            </div>

            <div className="flex justify-center">
              {clientIdConfigured && !loading && (
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={handleGoogleError}
                  theme="filled_black"
                  size="large"
                  shape="rectangular"
                  text={isSignup ? 'signup_with' : 'signin_with'}
                />
              )}
            </div>

            <p className="text-center text-sm text-slate-400">
              {isSignup ? 'Already have an account?' : "Don't have an account?"}{' '}
              <button
                type="button"
                onClick={() => switchMode(isSignup ? 'login' : 'signup')}
                disabled={loading}
                className="font-medium text-indigo-400 hover:text-indigo-300 focus:outline-none disabled:opacity-50"
              >
                {isSignup ? 'Sign in' : 'Sign up'}
              </button>
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export default App
