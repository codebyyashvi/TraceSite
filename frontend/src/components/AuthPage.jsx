import { useState } from 'react'
import { GoogleLogin } from '@react-oauth/google'

export default function AuthPage({
  mode,
  onSwitchMode,
  onBackHome,
  onLocalSubmit,
  onGoogleSuccess,
  onGoogleError,
  error,
  loading,
  clientIdConfigured,
}) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const isSignup = mode === 'signup'

  const handleModeToggle = () => {
    setPassword('')
    onSwitchMode(isSignup ? 'login' : 'signup')
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onLocalSubmit({ name, email, password })
  }

  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-md">
        <button
          type="button"
          onClick={onBackHome}
          className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-[#5C534A] transition hover:text-[#1F1A17]"
        >
          <span aria-hidden="true">←</span> Back to home
        </button>

        <div className="rounded-2xl border border-[#E7DFD3] bg-white p-8 shadow-[0_20px_50px_-24px_rgba(61,44,30,0.18)]">
          <div className="mb-6 text-center">
            <span className="inline-flex items-center rounded-full border border-[#E7DFD3] bg-[#F5EFE6] px-3 py-1 text-xs font-medium text-[#8C4A2E]">
              TraceSite
            </span>
            <h1 className="mt-4 text-2xl font-semibold tracking-tight text-[#1F1A17]">
              {isSignup ? 'Create account' : 'Sign in'}
            </h1>
            <p className="mt-1.5 text-sm text-[#5C534A]">
              {isSignup
                ? 'Create a new TraceSite account to get started.'
                : 'Sign in with your email and password.'}
            </p>
          </div>

          {!clientIdConfigured && (
            <div className="mb-5 rounded-xl border border-[#E6C79C] bg-[#FDF6EC] p-3 text-sm text-[#7A4F17]">
              Missing <code className="font-mono">VITE_GOOGLE_CLIENT_ID</code> in{' '}
              <code className="font-mono">frontend/.env</code>.
            </div>
          )}

          {error && (
            <div className="mb-5 rounded-xl border border-[#E5B8B2] bg-[#FDF2F0] p-3 text-sm text-[#8F2D22]">
              {error}
            </div>
          )}

          <div className="space-y-5">
            <form onSubmit={handleSubmit} className="space-y-4">
              {isSignup && (
                <div>
                  <label
                    htmlFor="name"
                    className="mb-1.5 block text-xs font-medium text-[#4A423B]"
                  >
                    Name
                  </label>
                  <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    disabled={loading}
                    className="w-full rounded-xl border border-[#DDD3C5] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#1F1A17] placeholder-[#9B8E82] focus:border-[#C26D4A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C26D4A]/20 disabled:opacity-50"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-xs font-medium text-[#4A423B]"
                >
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
                  className="w-full rounded-xl border border-[#DDD3C5] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#1F1A17] placeholder-[#9B8E82] focus:border-[#C26D4A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C26D4A]/20 disabled:opacity-50"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-xs font-medium text-[#4A423B]"
                >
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
                  className="w-full rounded-xl border border-[#DDD3C5] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#1F1A17] placeholder-[#9B8E82] focus:border-[#C26D4A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C26D4A]/20 disabled:opacity-50"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#C26D4A] px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-[#AD5D3C] focus:outline-none focus:ring-2 focus:ring-[#C26D4A] focus:ring-offset-2 focus:ring-offset-white disabled:opacity-50"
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
              <div className="flex-grow border-t border-[#EAE2D6]" />
              <span className="mx-3 text-xs font-medium uppercase tracking-wider text-[#8B7F73]">
                Or
              </span>
              <div className="flex-grow border-t border-[#EAE2D6]" />
            </div>

            <div className="flex justify-center">
              {clientIdConfigured && !loading && (
                <GoogleLogin
                  onSuccess={onGoogleSuccess}
                  onError={onGoogleError}
                  theme="outline"
                  size="large"
                  shape="rectangular"
                  text={isSignup ? 'signup_with' : 'signin_with'}
                />
              )}
            </div>

            <p className="text-center text-sm text-[#5C534A]">
              {isSignup ? 'Already have an account?' : "Don't have an account?"}{' '}
              <button
                type="button"
                onClick={handleModeToggle}
                disabled={loading}
                className="font-medium text-[#C26D4A] transition hover:text-[#9E5233] focus:outline-none disabled:opacity-50"
              >
                {isSignup ? 'Sign in' : 'Sign up'}
              </button>
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}
