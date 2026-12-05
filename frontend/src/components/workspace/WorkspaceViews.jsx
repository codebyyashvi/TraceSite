import { useState } from 'react'

const DEPENDENCIES = [
  { name: 'MongoDB Atlas', type: 'Database', latency: '14 ms', errorRate: '0.02%', status: 'Healthy' },
  { name: 'Qdrant Vector DB', type: 'Vector Store', latency: '342 ms', errorRate: '2.40%', status: 'Degraded' },
  { name: 'OpenRouter API', type: 'LLM Provider', latency: '680 ms', errorRate: '1.15%', status: 'Degraded' },
  { name: 'PostgreSQL', type: 'Database', latency: '9 ms', errorRate: '0.00%', status: 'Healthy' },
  { name: 'Valkey Cache', type: 'Cache', latency: '2 ms', errorRate: '0.00%', status: 'Healthy' },
]

const LLM_PROVIDERS = [
  { provider: 'OpenRouter', model: 'anthropic/claude-3.5-sonnet', calls: '4,820', tokens: '2.4M', rateLimits: 12, estCost: '$14.20' },
  { provider: 'Groq', model: 'llama-3.3-70b-versatile', calls: '6,190', tokens: '3.1M', rateLimits: 2, estCost: '$2.85' },
  { provider: 'Gemini', model: 'gemini-2.5-flash', calls: '3,410', tokens: '1.8M', rateLimits: 0, estCost: '$1.40' },
]

const ENDPOINTS = [
  { route: 'POST /api/chat', p50: '148 ms', p95: '420 ms', p99: '890 ms', rpm: '412' },
  { route: 'GET /api/notes', p50: '18 ms', p95: '42 ms', p99: '78 ms', rpm: '920' },
  { route: 'POST /api/auth/google', p50: '84 ms', p95: '165 ms', p99: '240 ms', rpm: '64' },
  { route: 'GET /api/health', p50: '4 ms', p95: '9 ms', p99: '15 ms', rpm: '1,240' },
]

const LOG_ENTRIES = [
  { id: 'log_1', time: '15:58:12', level: 'ERROR', project: 'AI Voice Agent', service: 'qdrant', msg: 'QdrantTimeoutError: search timed out after 350ms (trace_8f2a1c)' },
  { id: 'log_2', time: '15:57:44', level: 'WARN', project: 'AI Voice Agent', service: 'openrouter', msg: 'RateLimitError 429 on chat.completions, retrying via Groq fallback' },
  { id: 'log_3', time: '15:56:19', level: 'INFO', project: 'StudyMinutes', service: 'mongodb', msg: 'users.find_one completed in 14ms (sanitized)' },
  { id: 'log_4', time: '15:55:02', level: 'INFO', project: 'Demo Backend', service: 'fastapi', msg: 'POST /api/auth/login 200 OK in 32ms' },
]

function Badge({ tone, children }) {
  const styles = {
    green: 'bg-[#EEF6F0] text-[#2E6F40]',
    amber: 'bg-[#FDF6EC] text-[#8A5612]',
    red: 'bg-[#FDF2F0] text-[#9F3124]',
    neutral: 'bg-[#F5EFE6] text-[#5C534A]',
  }
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${styles[tone] || styles.neutral}`}>
      {children}
    </span>
  )
}

export default function WorkspaceViews({
  activeTab,
  projects,
  issues,
  user,
  searchQuery,
  onNewProject,
  onSelectProject,
  onUpdateIssueStatus,
}) {
  const [issueFilter, setIssueFilter] = useState('all')
  const [logFilter, setLogFilter] = useState('ALL')
  const [alertEmail, setAlertEmail] = useState(user.email || '')
  const [savedSettings, setSavedSettings] = useState(false)

  const q = searchQuery.trim().toLowerCase()

  if (activeTab === 'projects') {
    const filtered = projects.filter(
      (p) => !q || p.name.toLowerCase().includes(q) || p.platform.toLowerCase().includes(q)
    )
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-[#1F1A17]">Projects</h1>
            <p className="mt-1 text-sm text-[#5C534A]">
              Manage monitored applications and SDK configurations.
            </p>
          </div>
          <button
            type="button"
            onClick={onNewProject}
            className="rounded-xl bg-[#C26D4A] px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-[#AD5D3C]"
          >
            + New project
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((proj) => (
            <div
              key={proj.id}
              className="flex flex-col justify-between rounded-2xl border border-[#E7DFD3] bg-white p-5 shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold text-[#1F1A17]">{proj.name}</h2>
                  <Badge tone={proj.status === 'Healthy' ? 'green' : 'amber'}>
                    {proj.status}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-[#7D7267]">
                  {proj.platform} · {proj.environment}
                </p>
                {proj.description && (
                  <p className="mt-2 text-sm text-[#5C534A]">{proj.description}</p>
                )}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#EFE8DC] pt-3">
                <code className="font-mono text-xs text-[#8B7F73]">
                  {proj.apiKey.slice(0, 12)}••••
                </code>
                <button
                  type="button"
                  onClick={() => onSelectProject(proj)}
                  className="text-xs font-medium text-[#C26D4A] hover:underline"
                >
                  SDK & Key →
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (activeTab === 'issues') {
    const filtered = issues.filter((issue) => {
      const matchesStatus = issueFilter === 'all' || issue.status === issueFilter
      const matchesSearch =
        !q ||
        issue.title.toLowerCase().includes(q) ||
        issue.project.toLowerCase().includes(q) ||
        issue.route.toLowerCase().includes(q)
      return matchesStatus && matchesSearch
    })

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-[#1F1A17]">Issues</h1>
            <p className="mt-1 text-sm text-[#5C534A]">
              Grouped error fingerprints and correlated dependency incidents.
            </p>
          </div>
          <div className="flex gap-2">
            {['all', 'open', 'acknowledged', 'resolved'].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setIssueFilter(status)}
                className={`rounded-xl px-3 py-1.5 text-xs font-medium capitalize transition ${
                  issueFilter === status
                    ? 'bg-[#C26D4A] text-white'
                    : 'border border-[#DDD3C5] bg-white text-[#5C534A] hover:bg-[#F5EFE6]'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {filtered.map((issue) => (
            <div
              key={issue.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E7DFD3] bg-white p-5 shadow-sm sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={issue.severity === 'P1' ? 'red' : 'amber'}>
                    {issue.severity}
                  </Badge>
                  <span className="text-sm font-semibold text-[#1F1A17]">{issue.title}</span>
                </div>
                <p className="mt-1 font-mono text-xs text-[#7D7267]">
                  {issue.project} · {issue.route} · {issue.count} events · last seen {issue.lastSeen}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Badge
                  tone={
                    issue.status === 'resolved'
                      ? 'green'
                      : issue.status === 'acknowledged'
                        ? 'amber'
                        : 'red'
                  }
                >
                  {issue.status}
                </Badge>
                {issue.status === 'open' && (
                  <button
                    type="button"
                    onClick={() => onUpdateIssueStatus(issue.id, 'acknowledged')}
                    className="rounded-lg border border-[#DDD3C5] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#1F1A17] hover:bg-[#EFE8DC]"
                  >
                    Acknowledge
                  </button>
                )}
                {issue.status !== 'resolved' && (
                  <button
                    type="button"
                    onClick={() => onUpdateIssueStatus(issue.id, 'resolved')}
                    className="rounded-lg bg-[#C26D4A] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#AD5D3C]"
                  >
                    Resolve
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (activeTab === 'dependencies') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-[#1F1A17]">Dependencies</h1>
          <p className="mt-1 text-sm text-[#5C534A]">
            Passive OpenTelemetry health observed across databases, caches, and external APIs.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {DEPENDENCIES.map((dep) => (
            <div key={dep.name} className="rounded-2xl border border-[#E7DFD3] bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-[#1F1A17]">{dep.name}</p>
                <Badge tone={dep.status === 'Healthy' ? 'green' : 'amber'}>{dep.status}</Badge>
              </div>
              <p className="mt-0.5 text-xs text-[#7D7267]">{dep.type}</p>
              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#EFE8DC] pt-3 text-xs">
                <div>
                  <span className="text-[#7D7267]">P95 Latency</span>
                  <p className="mt-0.5 font-semibold text-[#1F1A17]">{dep.latency}</p>
                </div>
                <div>
                  <span className="text-[#7D7267]">Error Rate</span>
                  <p className="mt-0.5 font-semibold text-[#1F1A17]">{dep.errorRate}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (activeTab === 'llm') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-[#1F1A17]">LLM Monitoring</h1>
          <p className="mt-1 text-sm text-[#5C534A]">
            Model latency, token usage, rate limits, and estimated provider spend.
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#E7DFD3] bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E7DFD3] bg-[#FAF7F2] text-xs uppercase text-[#7D7267]">
              <tr>
                <th className="px-5 py-3.5">Provider</th>
                <th className="px-5 py-3.5">Model</th>
                <th className="px-5 py-3.5">Calls</th>
                <th className="px-5 py-3.5">Tokens</th>
                <th className="px-5 py-3.5">429 Limits</th>
                <th className="px-5 py-3.5">Est. Cost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE8DC]">
              {LLM_PROVIDERS.map((row) => (
                <tr key={row.model}>
                  <td className="px-5 py-3.5 font-semibold text-[#1F1A17]">{row.provider}</td>
                  <td className="px-5 py-3.5 font-mono text-xs text-[#5C534A]">{row.model}</td>
                  <td className="px-5 py-3.5 text-[#1F1A17]">{row.calls}</td>
                  <td className="px-5 py-3.5 text-[#1F1A17]">{row.tokens}</td>
                  <td className="px-5 py-3.5">
                    <Badge tone={row.rateLimits > 0 ? 'amber' : 'green'}>{row.rateLimits}</Badge>
                  </td>
                  <td className="px-5 py-3.5 font-medium text-[#1F1A17]">{row.estCost}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )
  }

  if (activeTab === 'performance') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-[#1F1A17]">Performance</h1>
          <p className="mt-1 text-sm text-[#5C534A]">
            Endpoint latency percentiles (P50 / P95 / P99) and throughput.
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#E7DFD3] bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E7DFD3] bg-[#FAF7F2] text-xs uppercase text-[#7D7267]">
              <tr>
                <th className="px-5 py-3.5">Route</th>
                <th className="px-5 py-3.5">P50</th>
                <th className="px-5 py-3.5">P95</th>
                <th className="px-5 py-3.5">P99</th>
                <th className="px-5 py-3.5">Throughput</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE8DC]">
              {ENDPOINTS.map((ep) => (
                <tr key={ep.route}>
                  <td className="px-5 py-3.5 font-mono text-xs font-semibold text-[#1F1A17]">
                    {ep.route}
                  </td>
                  <td className="px-5 py-3.5 text-[#5C534A]">{ep.p50}</td>
                  <td className="px-5 py-3.5 text-[#5C534A]">{ep.p95}</td>
                  <td className="px-5 py-3.5 font-medium text-[#1F1A17]">{ep.p99}</td>
                  <td className="px-5 py-3.5 text-[#5C534A]">{ep.rpm} rpm</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )
  }

  if (activeTab === 'ai-insights') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-[#1F1A17]">AI Insights</h1>
          <p className="mt-1 text-sm text-[#5C534A]">
            Read-only AI incident investigations grounded in correlated spans and logs.
          </p>
        </div>

        <div className="rounded-2xl border border-[#E7DFD3] bg-white p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-[#1F1A17]">
              Incident #142 · QdrantTimeoutError on POST /api/chat
            </h2>
            <Badge tone="amber">Read-only hypothesis</Badge>
          </div>
          <p className="text-sm leading-relaxed text-[#4A423B]">
            <strong>Probable cause:</strong> Outbound Qdrant vector search spans timed out at 350ms
            in <code className="font-mono">AI Voice Agent</code>, while MongoDB queries in the same
            trace completed in 14ms.
          </p>
          <div className="rounded-xl border border-[#EFE8DC] bg-[#FAF7F2] p-4 text-sm text-[#4A423B]">
            <p className="font-semibold text-[#1F1A17]">Recommended debugging steps</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-relaxed text-[#5C534A]">
              <li>Inspect Qdrant collection memory pressure and HNSW index load.</li>
              <li>Verify VPC/network latency between FastAPI workers and Qdrant host.</li>
              <li>Increase client search timeout or add circuit-breaker fallback.</li>
            </ul>
          </div>
        </div>
      </div>
    )
  }

  if (activeTab === 'alerts') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-[#1F1A17]">Alerts</h1>
          <p className="mt-1 text-sm text-[#5C534A]">
            Email alert rules, cooldowns, and delivery history.
          </p>
        </div>

        <div className="space-y-3">
          {[
            { subject: '[P1] QdrantTimeoutError on POST /api/chat', recipient: user.email, time: '12 mins ago', status: 'Sent' },
            { subject: '[P2] OpenRouter 429 RateLimit spike', recipient: user.email, time: '48 mins ago', status: 'Sent (Cooldown 15m)' },
          ].map((alert) => (
            <div
              key={alert.subject}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E7DFD3] bg-white p-5 shadow-sm"
            >
              <div>
                <p className="text-sm font-semibold text-[#1F1A17]">{alert.subject}</p>
                <p className="mt-0.5 text-xs text-[#7D7267]">
                  To {alert.recipient} · {alert.time}
                </p>
              </div>
              <Badge tone="green">{alert.status}</Badge>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (activeTab === 'logs') {
    const filtered = LOG_ENTRIES.filter((l) => {
      const matchesLevel = logFilter === 'ALL' || l.level === logFilter
      const matchesQuery =
        !q || l.msg.toLowerCase().includes(q) || l.service.toLowerCase().includes(q)
      return matchesLevel && matchesQuery
    })

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-[#1F1A17]">Logs</h1>
            <p className="mt-1 text-sm text-[#5C534A]">
              Sanitized application and dependency telemetry stream.
            </p>
          </div>
          <div className="flex gap-2">
            {['ALL', 'ERROR', 'WARN', 'INFO'].map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setLogFilter(lvl)}
                className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                  logFilter === lvl
                    ? 'bg-[#C26D4A] text-white'
                    : 'border border-[#DDD3C5] bg-white text-[#5C534A] hover:bg-[#F5EFE6]'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2.5">
          {filtered.map((log) => (
            <div
              key={log.id}
              className="rounded-xl border border-[#E7DFD3] bg-white p-4 font-mono text-xs shadow-sm"
            >
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  tone={
                    log.level === 'ERROR' ? 'red' : log.level === 'WARN' ? 'amber' : 'green'
                  }
                >
                  {log.level}
                </Badge>
                <span className="text-[#7D7267]">{log.time}</span>
                <span className="rounded bg-[#F5EFE6] px-2 py-0.5 text-[#8C4A2E]">
                  {log.project}
                </span>
                <span className="text-[#5C534A]">{log.service}</span>
              </div>
              <p className="mt-2 text-[#1F1A17]">{log.msg}</p>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (activeTab === 'api-keys') {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-[#1F1A17]">API Keys</h1>
            <p className="mt-1 text-sm text-[#5C534A]">
              Project-scoped keys used by the TraceSite SDK to ingest telemetry.
            </p>
          </div>
          <button
            type="button"
            onClick={onNewProject}
            className="rounded-xl bg-[#C26D4A] px-4 py-2 text-sm font-medium text-white hover:bg-[#AD5D3C]"
          >
            + New project key
          </button>
        </div>

        <div className="space-y-3">
          {projects.map((p) => (
            <div
              key={p.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E7DFD3] bg-white p-4 shadow-sm"
            >
              <div>
                <p className="text-sm font-semibold text-[#1F1A17]">{p.name}</p>
                <p className="font-mono text-xs text-[#7D7267]">
                  {p.apiKey.slice(0, 12)}••••••••••••
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectProject(p)}
                className="text-xs font-medium text-[#C26D4A] hover:underline"
              >
                Manage key →
              </button>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (activeTab === 'settings') {
    return (
      <div className="max-w-xl space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-[#1F1A17]">Settings</h1>
          <p className="mt-1 text-sm text-[#5C534A]">
            Workspace profile and default alert preferences.
          </p>
        </div>

        <div className="space-y-4 rounded-2xl border border-[#E7DFD3] bg-white p-6 shadow-sm">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#4A423B]">
              Default Alert Email
            </label>
            <input
              type="email"
              value={alertEmail}
              onChange={(e) => {
                setAlertEmail(e.target.value)
                setSavedSettings(false)
              }}
              className="w-full rounded-xl border border-[#DDD3C5] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#1F1A17] focus:border-[#C26D4A] focus:bg-white focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => setSavedSettings(true)}
            className="rounded-xl bg-[#C26D4A] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#AD5D3C]"
          >
            {savedSettings ? 'Saved ✓' : 'Save preferences'}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#1F1A17]">Documentation</h1>
        <p className="mt-1 text-sm text-[#5C534A]">
          Quickstart guide for integrating the TraceSite Python SDK into FastAPI.
        </p>
      </div>
      <div className="rounded-2xl border border-[#E7DFD3] bg-white p-6 shadow-sm">
        <pre className="overflow-x-auto rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] p-4 font-mono text-xs leading-relaxed text-[#1F1A17]">
{`pip install tracesite

from fastapi import FastAPI
from tracesite import TraceSite

app = FastAPI()
TraceSite.init(app=app, api_key="YOUR_PROJECT_API_KEY", environment="production")`}
        </pre>
      </div>
    </div>
  )
}
