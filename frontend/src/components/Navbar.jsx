export default function Navbar({ user, onNavigateHome, onOpenAuth, onLogout }) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E7DFD3] bg-[#FAF7F2]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <button
          type="button"
          onClick={onNavigateHome}
          className="flex items-center gap-2.5 text-left focus:outline-none"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C26D4A] text-sm font-bold text-white shadow-sm">
            TS
          </span>
          <span className="text-xl font-semibold tracking-tight text-[#1F1A17]">
            TraceSite
          </span>
        </button>

        <nav className="hidden items-center gap-8 text-sm font-medium text-[#5C534A] md:flex">
          <a href="#features" className="transition hover:text-[#1F1A17]">
            Features
          </a>
          <a href="#workflow" className="transition hover:text-[#1F1A17]">
            How it works
          </a>
          <a href="#security" className="transition hover:text-[#1F1A17]">
            Security
          </a>
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <span className="hidden text-sm font-medium text-[#5C534A] sm:inline">
                {user.name || user.email}
              </span>
              <button
                type="button"
                onClick={onLogout}
                className="rounded-lg border border-[#DDD3C5] bg-white px-4 py-2 text-sm font-medium text-[#1F1A17] shadow-sm transition hover:bg-[#F5EFE6]"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="rounded-lg px-4 py-2 text-sm font-medium text-[#4A423B] transition hover:bg-[#EFE8DC] hover:text-[#1F1A17]"
              >
                Sign in
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="rounded-lg bg-[#C26D4A] px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-[#AD5D3C]"
              >
                Create account
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
