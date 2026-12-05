import { useEffect, useState } from 'react'

const LOG_EVENTS = [
  {
    id: 'evt_901',
    time: '15:42:08.114',
    level: 'ERROR',
    service: 'qdrant',
    route: 'POST /api/chat',
    traceId: 'trace_8f2a1c',
    duration: '350 ms',
    message: 'QdrantTimeoutError: vector search timed out after 350ms',
    payload: {
      event_id: 'evt_901',
      event_type: 'dependency_call',
      trace_id: 'trace_8f2a1c',
      service: 'qdrant',
      operation: 'points.search',
      status_code: 504,
      outcome: 'failure',
      duration_ms: 350,
      environment: 'production',
    },
  },
  {
    id: 'evt_902',
    time: '15:42:08.490',
    level: 'WARN',
    service: 'openrouter',
    route: 'POST /api/chat',
    traceId: 'trace_8f2a1c',
    duration: '210 ms',
    message: 'RateLimitError (429): fallback to groq/llama-3.3-70b',
    payload: {
      event_id: 'evt_902',
      event_type: 'llm_call',
      trace_id: 'trace_8f2a1c',
      service: 'openrouter',
      operation: 'chat.completions',
      status_code: 429,
      outcome: 'failure',
      tokens_used: 0,
      duration_ms: 210,
    },
  },
  {
    id: 'evt_903',
    time: '15:42:07.820',
    level: 'INFO',
    service: 'mongodb',
    route: 'POST /api/chat',
    traceId: 'trace_8f2a1c',
    duration: '14 ms',
    message: 'users.find_one completed (sanitized query)',
    payload: {
      event_id: 'evt_903',
      event_type: 'dependency_call',
      trace_id: 'trace_8f2a1c',
      service: 'mongodb',
      operation: 'find_one',
      status_code: 200,
      outcome: 'success',
      duration_ms: 14,
      environment: 'production',
    },
  },
]

const CAPABILITIES = [
  {
    tag: 'SDK & OpenTelemetry',
    title: 'Zero-effort FastAPI instrumentation',
    description:
      'Initialize TraceSite in 4 lines. Automatically captures unhandled exceptions, HTTP 5xx spikes, sanitized stack traces, and request latency.',
  },
  {
    tag: 'Dependencies & LLMs',
    title: 'Database, API & LLM intelligence',
    description:
      'Observe MongoDB, Qdrant, PostgreSQL, Redis, OpenRouter, Groq, OpenAI, and Gemini—tracking failures, rate limits, tokens, and latency.',
  },
  {
    tag: 'Incident Grouping',
    title: 'Smart fingerprinting & correlation',
    description:
      'Groups repeated errors by project, environment, and normalized frames while correlating parent API errors with failing upstream spans.',
  },
  {
    tag: 'Alerting',
    title: 'Automated email alerts with cooldowns',
    description:
      'Independent notification pipeline sends immediate alerts with severity rules, cooldown windows, retries, and full delivery history.',
  },
  {
    tag: 'AI Investigation',
    title: 'Read-only AI root-cause analysis',
    description:
      'An isolated AI agent inspects related logs, dependency health, and past incidents to deliver probable causes and debugging steps.',
  },
  {
    tag: 'Lakehouse Analytics',
    title: 'Kafka, Spark & ClickHouse metrics',
    description:
      'Stream telemetry through Bronze, Silver, and Gold Delta tables into ClickHouse for P50/P95/P99 latency and error-rate trends.',
  },
]

const PIPELINE_STEPS = [
  { step: '01', label: 'App + TraceSite SDK', sub: 'OpenTelemetry spans & redacted logs' },
  { step: '02', label: 'FastAPI Ingestion', sub: 'API key auth & schema validation' },
  { step: '03', label: 'Apache Kafka', sub: 'Partitioned event streaming' },
  { step: '04', label: 'Alert & AI Workers', sub: 'Instant emails + AI investigation' },
  { step: '05', label: 'Spark & ClickHouse', sub: 'P50/P95/P99 & cost analytics' },
]

export default function HomePage({ onOpenAuth }) {
  const [activeLogIndex, setActiveLogIndex] = useState(0)
  const [autoCycle, setAutoCycle] = useState(true)

  useEffect(() => {
    if (!autoCycle) return undefined
    const timer = setInterval(() => {
      setActiveLogIndex((prev) => (prev + 1) % LOG_EVENTS.length)
    }, 3800)
    return () => clearInterval(timer)
  }, [autoCycle])

  const activeLog = LOG_EVENTS[activeLogIndex]

  return (
    <main>
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-6 pb-20 pt-14 md:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="animate-fade-up lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E7DFD3] bg-[#F5EFE6] px-3.5 py-1.5 text-xs font-medium text-[#8C4A2E]">
              <span className="relative flex h-2 w-2">
                <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-[#C26D4A]" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#C26D4A]" />
              </span>
              TraceSite · AI Application Observability
            </div>

            <h1 className="mt-6 text-4xl font-semibold tracking-tight text-[#1F1A17] sm:text-5xl lg:leading-[1.12]">
              Detect errors. Investigate incidents.{' '}
              <span className="text-[#C26D4A]">Alert developers.</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#5C534A] sm:text-lg">
              <strong>TraceSite</strong> is an SDK-first observability platform combining real-time
              error monitoring, database and LLM dependency intelligence, automated email alerts,
              and AI-assisted root-cause investigation.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="rounded-xl bg-[#C26D4A] px-6 py-3 text-sm font-medium text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#AD5D3C]"
              >
                Create account
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="rounded-xl border border-[#DDD3C5] bg-white px-6 py-3 text-sm font-medium text-[#1F1A17] shadow-sm transition hover:bg-[#F5EFE6]"
              >
                Sign in
              </button>
            </div>

            <div className="mt-8 rounded-2xl border border-[#E7DFD3] bg-white p-4 shadow-sm">
              <div className="mb-2 flex items-center justify-between text-[11px] font-medium text-[#7D7267]">
                <span>Quick Python SDK Setup</span>
                <span className="rounded bg-[#F5EFE6] px-2 py-0.5 text-[#8C4A2E]">FastAPI</span>
              </div>
              <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-[#2F2823]">
{`from tracesite import TraceSite

TraceSite.init(app=app, api_key="ts_live_...", environment="production")`}
              </pre>
            </div>
          </div>

          {/* Animated Live Trace Waterfall Card */}
          <div className="lg:col-span-6">
            <div className="animate-float-slow rounded-2xl border border-[#E7DFD3] bg-white p-6 shadow-[0_24px_60px_-24px_rgba(61,44,30,0.2)]">
              <div className="flex items-center justify-between border-b border-[#EFE8DC] pb-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-[#8B7F73]">
                    Correlated Trace · trace_8f2a1c
                  </p>
                  <p className="mt-0.5 text-base font-semibold text-[#1F1A17]">
                    POST /api/chat · 504 Gateway Timeout
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FDF2F0] px-2.5 py-1 text-xs font-medium text-[#9F3124]">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#C24130]" />
                  Incident #142
                </span>
              </div>

              <div className="mt-5 space-y-3">
                {[
                  {
                    service: 'FastAPI Request',
                    op: 'POST /api/chat',
                    width: '100%',
                    ms: '584 ms',
                    barColor: 'bg-[#C26D4A]',
                    badge: '504',
                    badgeStyle: 'bg-[#FDF2F0] text-[#9F3124]',
                  },
                  {
                    service: 'MongoDB',
                    op: 'users.find_one',
                    width: '16%',
                    ms: '14 ms',
                    barColor: 'bg-[#3D8B58]',
                    badge: '200 OK',
                    badgeStyle: 'bg-[#EEF6F0] text-[#2E6F40]',
                  },
                  {
                    service: 'Qdrant Vector DB',
                    op: 'points.search',
                    width: '62%',
                    ms: '350 ms',
                    barColor: 'bg-[#C24130]',
                    badge: 'Timeout',
                    badgeStyle: 'bg-[#FDF2F0] text-[#9F3124]',
                  },
                  {
                    service: 'OpenRouter LLM',
                    op: 'chat.completions',
                    width: '36%',
                    ms: '210 ms',
                    barColor: 'bg-[#D48A29]',
                    badge: '429 Limit',
                    badgeStyle: 'bg-[#FDF6EC] text-[#8A5612]',
                  },
                ].map((span) => (
                  <div
                    key={span.service}
                    className="rounded-xl border border-[#EFE8DC] bg-[#FAF7F2] p-3 transition hover:border-[#DDD3C5]"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <div>
                        <span className="font-semibold text-[#1F1A17]">{span.service}</span>
                        <span className="ml-2 font-mono text-[11px] text-[#7D7267]">
                          {span.op}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[#7D7267]">{span.ms}</span>
                        <span className={`rounded-md px-2 py-0.5 font-medium ${span.badgeStyle}`}>
                          {span.badge}
                        </span>
                      </div>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#EAE2D6]">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${span.barColor}`}
                        style={{ width: span.width }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Logs & Email Alert Visual Showcase */}
      <section id="showcase" className="border-t border-[#E7DFD3] bg-[#F5EFE6]/70 py-16">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#C26D4A]">
                Live Telemetry & Alerts
              </span>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[#1F1A17] sm:text-3xl">
                From sanitized logs to instant developer emails
              </h2>
            </div>
            <p className="max-w-md text-sm text-[#5C534A]">
              Click any log row below to inspect its normalized OpenTelemetry payload alongside the
              automated alert email and AI investigation report.
            </p>
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-12">
            {/* Interactive Logs & Sanitized Event Inspector */}
            <div className="rounded-2xl border border-[#E7DFD3] bg-white p-6 shadow-sm lg:col-span-7">
              <div className="flex items-center justify-between border-b border-[#EFE8DC] pb-4">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#3D8B58]" />
                  <h3 className="text-sm font-semibold text-[#1F1A17]">
                    Live Log & Dependency Stream
                  </h3>
                </div>
                <span className="rounded-full bg-[#FAF7F2] px-2.5 py-1 text-[11px] font-medium text-[#7D7267]">
                  Sensitive fields redacted
                </span>
              </div>

              <div className="mt-4 space-y-2.5">
                {LOG_EVENTS.map((log, index) => {
                  const isSelected = index === activeLogIndex
                  const levelBadge =
                    log.level === 'ERROR'
                      ? 'bg-[#FDF2F0] text-[#9F3124] border-[#E5B8B2]'
                      : log.level === 'WARN'
                        ? 'bg-[#FDF6EC] text-[#8A5612] border-[#E6C79C]'
                        : 'bg-[#EEF6F0] text-[#2E6F40] border-[#BFE0C9]'

                  return (
                    <button
                      key={log.id}
                      type="button"
                      onClick={() => {
                        setAutoCycle(false)
                        setActiveLogIndex(index)
                      }}
                      className={`w-full rounded-xl border p-3 text-left transition ${
                        isSelected
                          ? 'border-[#C26D4A] bg-[#FAF7F2] shadow-sm'
                          : 'border-[#EFE8DC] bg-white hover:border-[#DDD3C5]'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold ${levelBadge}`}
                          >
                            {log.level}
                          </span>
                          <span className="font-mono text-[#7D7267]">{log.time}</span>
                          <span className="rounded bg-[#EFE8DC] px-1.5 py-0.5 font-medium text-[#4A423B]">
                            {log.service}
                          </span>
                        </div>
                        <span className="font-mono text-[#7D7267]">{log.duration}</span>
                      </div>
                      <p className="mt-2 truncate font-mono text-xs text-[#1F1A17]">
                        {log.message}
                      </p>
                    </button>
                  )
                })}
              </div>

              <div className="mt-4 rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] p-4">
                <div className="mb-2 flex items-center justify-between text-[11px] font-medium text-[#7D7267]">
                  <span>Normalized Event Payload ({activeLog.id})</span>
                  <span className="font-mono">{activeLog.traceId}</span>
                </div>
                <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-[#2F2823]">
                  {JSON.stringify(activeLog.payload, null, 2)}
                </pre>
              </div>
            </div>

            {/* Automated Email Alert + AI Investigation Mockup */}
            <div className="rounded-2xl border border-[#E7DFD3] bg-white p-6 shadow-sm lg:col-span-5">
              <div className="flex items-center justify-between border-b border-[#EFE8DC] pb-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-[#8B7F73]">
                    Email Alert Preview
                  </p>
                  <h3 className="mt-0.5 text-sm font-semibold text-[#1F1A17]">
                    Delivered via Resend · 1.2s after error
                  </h3>
                </div>
                <span className="rounded-full bg-[#EEF6F0] px-2.5 py-1 text-[11px] font-medium text-[#2E6F40]">
                  Sent
                </span>
              </div>

              <div className="mt-4 rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] p-4">
                <div className="space-y-1 border-b border-[#EAE2D6] pb-3 text-xs">
                  <p className="text-[#7D7267]">
                    From: <span className="font-medium text-[#1F1A17]">alerts@tracesite.io</span>
                  </p>
                  <p className="text-[#7D7267]">
                    To: <span className="font-medium text-[#1F1A17]">dev-team@company.com</span>
                  </p>
                  <p className="pt-1 font-semibold text-[#1F1A17]">
                    [P1 Incident] QdrantTimeoutError on POST /api/chat
                  </p>
                </div>

                <div className="mt-3 space-y-3 text-xs leading-relaxed text-[#4A423B]">
                  <p>
                    <strong>18 occurrences</strong> in <strong>production</strong> over the last 3
                    minutes. Cooldown active (15m).
                  </p>

                  <div className="rounded-lg border border-[#E7DFD3] bg-white p-3">
                    <p className="font-semibold text-[#C26D4A]">
                      AI Investigation Summary
                    </p>
                    <p className="mt-1 text-[#4A423B]">
                      <strong>Probable cause:</strong> Qdrant vector search calls timed out at
                      350ms while MongoDB queries succeeded (14ms).
                    </p>
                    <p className="mt-1.5 text-[#5C534A]">
                      <strong>Next steps:</strong> Check Qdrant node CPU/memory, verify VPC
                      connectivity, and increase client search timeout.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenAuth('signup')}
                    className="w-full rounded-lg bg-[#C26D4A] px-3 py-2 text-center text-xs font-medium text-white transition hover:bg-[#AD5D3C]"
                  >
                    Open Trace in TraceSite →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities Grid */}
      <section id="features" className="mx-auto max-w-6xl px-6 py-16">
        <div className="max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#C26D4A]">
            Platform Capabilities
          </span>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[#1F1A17] sm:text-3xl">
            Full-stack observability built for modern AI & API apps
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {CAPABILITIES.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-[#E7DFD3] bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#D4C7B5] hover:shadow-md"
            >
              <span className="inline-block rounded-full bg-[#F5EFE6] px-2.5 py-1 text-[11px] font-semibold text-[#8C4A2E]">
                {item.tag}
              </span>
              <h3 className="mt-3 text-base font-semibold text-[#1F1A17]">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#5C534A]">{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Architecture Pipeline */}
      <section id="workflow" className="border-t border-[#E7DFD3] bg-[#F5EFE6]/60 py-16">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#C26D4A]">
              Architecture
            </span>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[#1F1A17]">
              Decoupled alerting and analytics pipeline
            </h2>
            <p className="mt-2 text-sm text-[#5C534A]">
              Alerts fire immediately without waiting for AI investigation or batch ETL jobs.
            </p>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {PIPELINE_STEPS.map((node) => (
              <div
                key={node.step}
                className="rounded-2xl border border-[#E7DFD3] bg-white p-4 shadow-sm"
              >
                <span className="font-mono text-xs font-semibold text-[#C26D4A]">
                  {node.step}
                </span>
                <p className="mt-1.5 text-sm font-semibold text-[#1F1A17]">{node.label}</p>
                <p className="mt-1 text-xs leading-relaxed text-[#5C534A]">{node.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Security & Bottom CTA */}
      <section id="security" className="mx-auto max-w-6xl px-6 py-16">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-[#E7DFD3] bg-white p-8 shadow-sm md:flex-row md:items-center">
          <div className="max-w-xl">
            <h2 className="text-xl font-semibold text-[#1F1A17]">
              Secure by design. Ready for your team.
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#5C534A]">
              Hashed API keys, automatic header & credential redaction, read-only AI investigation
              tools, and tenant-isolated dashboards.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="rounded-xl border border-[#DDD3C5] bg-[#FAF7F2] px-5 py-2.5 text-sm font-medium text-[#1F1A17] transition hover:bg-[#EFE8DC]"
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('signup')}
              className="rounded-xl bg-[#C26D4A] px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-[#AD5D3C]"
            >
              Create account
            </button>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#E7DFD3] py-8 text-center text-xs text-[#7D7267]">
        © {new Date().getFullYear()} TraceSite · AI Application Observability & Dependency
        Intelligence.
      </footer>
    </main>
  )
}
