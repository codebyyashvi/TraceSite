const WORKSPACE_ITEMS = [
  { id: 'overview', label: 'Overview' },
  { id: 'projects', label: 'Projects' },
  { id: 'issues', label: 'Issues' },
  { id: 'dependencies', label: 'Dependencies' },
  { id: 'llm', label: 'LLM Monitoring' },
  { id: 'performance', label: 'Performance' },
  { id: 'ai-insights', label: 'AI Insights' },
  { id: 'alerts', label: 'Alerts' },
  { id: 'logs', label: 'Logs' },
]

const MANAGE_ITEMS = [
  { id: 'api-keys', label: 'API Keys' },
  { id: 'settings', label: 'Settings' },
  { id: 'docs', label: 'Documentation' },
]

export default function Sidebar({ activeTab, onSelectTab, openIssueCount }) {
  const renderItem = (item) => {
    const isActive = activeTab === item.id
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => onSelectTab(item.id)}
        className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-medium transition ${
          isActive
            ? 'bg-[#C26D4A]/12 text-[#9E4F30] ring-1 ring-[#C26D4A]/25'
            : 'text-[#5C534A] hover:bg-[#EFE8DC]/70 hover:text-[#1F1A17]'
        }`}
      >
        <span>{item.label}</span>
        {item.id === 'issues' && openIssueCount > 0 && (
          <span className="rounded-full bg-[#FDF2F0] px-2 py-0.5 text-[11px] font-semibold text-[#9F3124]">
            {openIssueCount}
          </span>
        )}
      </button>
    )
  }

  return (
    <aside className="w-full shrink-0 border-b border-[#E7DFD3] bg-[#F5EFE6]/70 p-4 lg:w-60 lg:border-b-0 lg:border-r lg:p-5">
      <div>
        <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-[#8B7F73]">
          Workspace
        </p>
        <nav className="mt-2 grid grid-cols-2 gap-1 sm:grid-cols-3 lg:grid-cols-1">
          {WORKSPACE_ITEMS.map(renderItem)}
        </nav>
      </div>

      <div className="mt-6 border-t border-[#E7DFD3] pt-5">
        <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-[#8B7F73]">
          Manage
        </p>
        <nav className="mt-2 grid grid-cols-3 gap-1 lg:grid-cols-1">
          {MANAGE_ITEMS.map(renderItem)}
        </nav>
      </div>
    </aside>
  )
}
