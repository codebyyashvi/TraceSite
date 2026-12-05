export default function Dashboard({ user, onLogout }) {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-12">
      <div className="rounded-2xl border border-[#E7DFD3] bg-white p-8 shadow-[0_20px_50px_-24px_rgba(61,44,30,0.16)]">
        <div className="flex flex-col justify-between gap-6 border-b border-[#EFE8DC] pb-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            {user.picture ? (
              <img
                src={user.picture}
                alt={user.name || 'Profile'}
                referrerPolicy="no-referrer"
                className="h-14 w-14 rounded-full border border-[#DDD3C5] object-cover"
              />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#C26D4A] text-xl font-semibold text-white">
                {(user.name || user.email || 'U').charAt(0).toUpperCase()}
              </div>
            )}

            <div>
              <span className="inline-flex items-center rounded-full bg-[#EEF6F0] px-2.5 py-0.5 text-xs font-medium text-[#2E6F40]">
                {user.isNewUser ? 'Account created' : 'Signed in'}
              </span>
              <h1 className="mt-1.5 text-xl font-semibold text-[#1F1A17]">
                {user.name || 'TraceSite User'}
              </h1>
              <p className="text-sm text-[#5C534A]">{user.email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="rounded-xl border border-[#DDD3C5] bg-[#FAF7F2] px-5 py-2.5 text-sm font-medium text-[#1F1A17] transition hover:bg-[#EFE8DC]"
          >
            Sign out
          </button>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-[#EFE8DC] bg-[#FAF7F2] p-4">
            <p className="text-xs font-medium text-[#7D7267]">Workspace</p>
            <p className="mt-1 text-base font-semibold text-[#1F1A17]">TraceSite</p>
          </div>
          <div className="rounded-xl border border-[#EFE8DC] bg-[#FAF7F2] p-4">
            <p className="text-xs font-medium text-[#7D7267]">Auth Method</p>
            <p className="mt-1 text-base font-semibold capitalize text-[#1F1A17]">
              {user.authProvider || 'local'}
            </p>
          </div>
          <div className="rounded-xl border border-[#EFE8DC] bg-[#FAF7F2] p-4">
            <p className="text-xs font-medium text-[#7D7267]">Session</p>
            <p className="mt-1 text-base font-semibold text-[#2E6F40]">JWT Active</p>
          </div>
        </div>
      </div>
    </main>
  )
}
