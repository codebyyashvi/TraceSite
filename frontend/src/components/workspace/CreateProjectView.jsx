import { useState } from 'react'

const PLATFORMS = [
  { id: 'FastAPI', label: 'FastAPI', sub: 'Python', available: true },
  { id: 'Flask', label: 'Flask', sub: 'Python · Planned', available: false },
  { id: 'Django', label: 'Django', sub: 'Python · Planned', available: false },
  { id: 'Node.js', label: 'Node.js', sub: 'JavaScript · Planned', available: false },
]

const ENVIRONMENTS = ['Production', 'Development', 'Staging']

export default function CreateProjectView({
  initialProject,
  onCancel,
  onCreateProject,
  onDone,
}) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [platform, setPlatform] = useState('FastAPI')
  const [environment, setEnvironment] = useState('Production')
  const [appUrl, setAppUrl] = useState('')
  const [createdProject, setCreatedProject] = useState(initialProject || null)
  const [showKey, setShowKey] = useState(false)
  const [copiedId, setCopiedId] = useState('')
  const [telemetryConnected, setTelemetryConnected] = useState(false)

  const copyText = (id, text) => {
    navigator.clipboard?.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(''), 1800)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!name.trim()) return
    const proj = onCreateProject({
      name: name.trim(),
      description: description.trim(),
      platform: `Python · ${platform}`,
      environment: environment.toLowerCase(),
      appUrl: appUrl.trim(),
    })
    setCreatedProject(proj)
  }

  if (createdProject) {
    const sdkInitSnippet = `from tracesite import TraceSite

TraceSite.init(
    app=app,
    api_key=os.getenv("TRACESITE_API_KEY"),
    environment="${createdProject.environment}"
)`

    return (
      <div className="max-w-3xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF6F0] px-3 py-1 text-xs font-medium text-[#2E6F40]">
              ✓ Project ready
            </span>
            <h1 className="mt-2 text-2xl font-semibold text-[#1F1A17]">
              {createdProject.name}
            </h1>
            <p className="mt-1 text-sm text-[#5C534A]">
              Connect your application to TraceSite in 4 steps.
            </p>
          </div>
          <button
            type="button"
            onClick={onDone}
            className="rounded-xl border border-[#DDD3C5] bg-white px-4 py-2 text-sm font-medium text-[#1F1A17] hover:bg-[#F5EFE6]"
          >
            Back to overview
          </button>
        </div>

        <div className="space-y-5 rounded-2xl border border-[#E7DFD3] bg-white p-6 shadow-sm">
          {/* Step 1 */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-sm font-semibold text-[#1F1A17]">Step 1 — Install the SDK</p>
              <button
                type="button"
                onClick={() => copyText('pip', 'pip install tracesite')}
                className="text-xs font-medium text-[#C26D4A] hover:underline"
              >
                {copiedId === 'pip' ? 'Copied' : 'Copy'}
              </button>
            </div>
            <pre className="rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] px-4 py-3 font-mono text-xs text-[#1F1A17]">
              pip install tracesite
            </pre>
          </div>

          {/* Step 2 */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-sm font-semibold text-[#1F1A17]">
                Step 2 — Configure your application
              </p>
              <button
                type="button"
                onClick={() => copyText('init', sdkInitSnippet)}
                className="text-xs font-medium text-[#C26D4A] hover:underline"
              >
                {copiedId === 'init' ? 'Copied' : 'Copy'}
              </button>
            </div>
            <pre className="overflow-x-auto rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] px-4 py-3 font-mono text-xs leading-relaxed text-[#1F1A17]">
              {sdkInitSnippet}
            </pre>
          </div>

          {/* Step 3 */}
          <div>
            <p className="mb-2 text-sm font-semibold text-[#1F1A17]">
              Step 3 — Your project API key
            </p>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] px-4 py-3">
              <code className="font-mono text-xs text-[#8C4A2E]">
                {showKey
                  ? createdProject.apiKey
                  : `${createdProject.apiKey.slice(0, 12)}••••••••••••`}
              </code>
              <div className="flex items-center gap-3 text-xs font-medium">
                <button
                  type="button"
                  onClick={() => setShowKey((prev) => !prev)}
                  className="text-[#5C534A] hover:text-[#1F1A17]"
                >
                  {showKey ? 'Hide' : 'Reveal'}
                </button>
                <button
                  type="button"
                  onClick={() => copyText('key', createdProject.apiKey)}
                  className="text-[#C26D4A] hover:underline"
                >
                  {copiedId === 'key' ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>
          </div>

          {/* Step 4 */}
          <div>
            <p className="mb-2 text-sm font-semibold text-[#1F1A17]">
              Step 4 — Verify connection
            </p>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] px-4 py-3">
              {telemetryConnected ? (
                <div className="flex items-center gap-2 text-xs font-medium text-[#2E6F40]">
                  <span className="h-2 w-2 rounded-full bg-[#2E6F40]" />
                  First telemetry event received! TraceSite is actively monitoring.
                </div>
              ) : (
                <div className="flex items-center gap-2 text-xs font-medium text-[#8A5612]">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-[#D48A29]" />
                  Waiting for first telemetry event...
                </div>
              )}

              {!telemetryConnected && (
                <button
                  type="button"
                  onClick={() => setTelemetryConnected(true)}
                  className="rounded-lg bg-[#C26D4A] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-[#AD5D3C]"
                >
                  Simulate test event
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#1F1A17]">Create a new project</h1>
          <p className="mt-1 text-sm text-[#5C534A]">
            Configure the application you want to monitor with TraceSite.
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl border border-[#DDD3C5] bg-white px-4 py-2 text-sm font-medium text-[#5C534A] hover:bg-[#F5EFE6]"
        >
          Cancel
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-[#E7DFD3] bg-white p-6 shadow-sm"
      >
        <div>
          <label htmlFor="proj-name" className="mb-1.5 block text-xs font-semibold text-[#4A423B]">
            Project name
          </label>
          <input
            id="proj-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. StudyMinutes"
            className="w-full rounded-xl border border-[#DDD3C5] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#1F1A17] placeholder-[#9B8E82] focus:border-[#C26D4A] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="proj-desc" className="mb-1.5 block text-xs font-semibold text-[#4A423B]">
            Project description (optional)
          </label>
          <textarea
            id="proj-desc"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe your application"
            className="w-full rounded-xl border border-[#DDD3C5] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#1F1A17] placeholder-[#9B8E82] focus:border-[#C26D4A] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <p className="mb-2 text-xs font-semibold text-[#4A423B]">Select your platform</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {PLATFORMS.map((item) => {
              const selected = platform === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={!item.available}
                  onClick={() => setPlatform(item.id)}
                  className={`rounded-xl border p-4 text-left transition ${
                    selected
                      ? 'border-[#C26D4A] bg-[#FAF7F2] ring-1 ring-[#C26D4A]'
                      : item.available
                        ? 'border-[#E7DFD3] bg-white hover:border-[#D4C7B5]'
                        : 'cursor-not-allowed border-[#EFE8DC] bg-[#FAF7F2]/60 opacity-60'
                  }`}
                >
                  <p className="text-sm font-semibold text-[#1F1A17]">{item.label}</p>
                  <p className="mt-0.5 text-xs text-[#7D7267]">{item.sub}</p>
                </button>
              )
            })}
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-semibold text-[#4A423B]">Environment</p>
          <div className="flex flex-wrap gap-4">
            {ENVIRONMENTS.map((env) => (
              <label key={env} className="flex cursor-pointer items-center gap-2 text-sm text-[#1F1A17]">
                <input
                  type="radio"
                  name="environment"
                  value={env}
                  checked={environment === env}
                  onChange={(e) => setEnvironment(e.target.value)}
                  className="accent-[#C26D4A]"
                />
                {env}
              </label>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="proj-url" className="mb-1.5 block text-xs font-semibold text-[#4A423B]">
            Application URL (optional)
          </label>
          <input
            id="proj-url"
            type="url"
            value={appUrl}
            onChange={(e) => setAppUrl(e.target.value)}
            placeholder="https://api.example.com"
            className="w-full rounded-xl border border-[#DDD3C5] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#1F1A17] placeholder-[#9B8E82] focus:border-[#C26D4A] focus:bg-white focus:outline-none"
          />
        </div>

        <button
          type="submit"
          className="w-full rounded-xl bg-[#C26D4A] px-5 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-[#AD5D3C]"
        >
          Create project
        </button>
      </form>
    </div>
  )
}
