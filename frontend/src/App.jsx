import { useState } from 'react'
import { GoogleLogin, googleLogout } from '@react-oauth/google'
import { jwtDecode } from 'jwt-decode'

const STORAGE_KEY = 'tracesite_google_auth'
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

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
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const clientIdConfigured = Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID)

  const handleLoginSuccess = async (credentialResponse) => {
    setError('')
    if (!credentialResponse?.credential) {
      setError('Google did not return a credential token.')
      return
    }

    setLoading(true)
    try {
      const response = await fetch(`${API_URL}/api/auth/google`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          credential: credentialResponse.credential,
        }),
      })

      const data = await response.json().catch(() => ({}))
      if (!response.ok || !data?.user) {
        throw new Error(data?.detail || data?.error || 'Failed to authenticate with backend.')
      }

      const decoded = jwtDecode(credentialResponse.credential)
      const userData = {
        ...data.user,
        isNewUser: Boolean(data.isNewUser),
        exp: decoded.exp,
      }

      localStorage.setItem(STORAGE_KEY, JSON.stringify(userData))
      setUser(userData)
    } catch (err) {
      setError(err.message || 'Unable to sign in. Please ensure the backend server is running.')
    } finally {
      setLoading(false)
    }
  }

  const handleLoginError = () => {
    setError('Google sign-in failed or was cancelled. Please try again.')
  }

  const handleLogout = () => {
    googleLogout()
    localStorage.removeItem(STORAGE_KEY)
    setUser(null)
    setError('')
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl backdrop-blur">
        <div className="mb-6 text-center">
          <span className="inline-flex items-center rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
            TraceSite
          </span>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-white">
            {user ? 'Signed in' : 'Sign in to TraceSite'}
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            {user
              ? user.isNewUser
                ? 'Account created and saved to MongoDB.'
                : 'Your Google account is connected.'
              : 'Continue with your Google account to access your workspace.'}
          </p>
        </div>

        {!clientIdConfigured && (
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
                  {user.name || 'Google User'}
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
          <div className="flex flex-col items-center gap-4">
            {loading ? (
              <p className="text-sm text-slate-300">Signing in and syncing account...</p>
            ) : (
              clientIdConfigured && (
                <GoogleLogin
                  onSuccess={handleLoginSuccess}
                  onError={handleLoginError}
                  theme="filled_black"
                  size="large"
                  shape="rectangular"
                  text="signin_with"
                />
              )
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default App
