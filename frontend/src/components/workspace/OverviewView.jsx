import { useState } from 'react'

const ACTIVITY_POINTS = [
  { time: '00:00', requests: 620, errors: 2 },
  { time: '02:00', requests: 980, errors: 3 },
  { time: '04:00', requests: 810, errors: 1 },
  { time: '06:00', requests: 1640, errors: 5 },
  { time: '08:00', requests: 1320, errors: 4 },
  { time: '10:00', requests: 2150, errors: 9 },
  { time: '12:00', requests: 1580, errors: 6 },
  { time: '14:00', requests: 2680, errors: 14 },
  { time: '16:00', requests: 2120, errors: 8 },
  { time: '18:00', requests: 2490, errors: 7 },
  { time: '20:00', requests: 1840, errors: 4 },
  { time: '22:00', requests: 2890, errors: 11 },
  { time: '23:59', requests: 2540, errors: 6 },
]

export default function OverviewView({
  projects,
  openIssueCount,
  onNewProject,
  onSelectProject,
}) {
  const [hoveredIdx, setHoveredIdx] = useState(null)

  const maxReq = 3200
  const width = 720
  const height = 210
  const coords = ACTIVITY_POINTS.map((pt, i) => {
    const x = (i / (ACTIVITY_POINTS.length - 1)) * width
    const y = height - (pt.requests / maxReq) * (height - 24) - 10
    return { ...pt, x, y }
  })

  const linePath = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ')
  const areaPath = `${linePath} L ${width} ${height} L 0 ${height} Z`

  if (projects.length === 0) {
    return (
      <div className="rounded-2xl border border-[#E7DFD3] bg-white p-10 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F5EFE6] text-lg font-semibold text-[#C26D4A]">
          +
        </div>
        <h2 className="mt-5 text-2xl font-semibold text-[#1F1A17]">
          Monitor your first application
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#5C534A]">
          Create a project and connect your application to start detecting errors, monitoring
          dependencies, and receiving AI-powered insights.
        </p>
        <button
          type="button"
          onClick={onNewProject}
          className="mt-6 rounded-xl bg-[#C26D4A] px-6 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-[#AD5D3C]"
        >
          + Create your first project
        </button>

        <div className="mt-10 grid gap-4 border-t border-[#EFE8DC] pt-6 text-xs font-medium text-[#5C534A] sm:grid-cols-3">
          <div>1. Create project</div>
          <div>2. Install SDK</div>
          <div>3. Start monitoring</div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#1F1A17]">Overview</h1>
        <p className="mt-1 text-sm text-[#5C534A]">
          Monitor your applications, dependencies, and incidents in real time.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Total projects', value: String(projects.length), tone: 'text-[#1F1A17]' },
          {
            label: 'Active incidents',
            value: String(openIssueCount),
            tone: openIssueCount > 0 ? 'text-[#9F3124]' : 'text-[#2E6F40]',
          },
          { label: 'Total requests (24h)', value: '24.8K', tone: 'text-[#1F1A17]' },
          { label: 'Error rate', value: '0.42%', tone: 'text-[#2E6F40]' },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl border border-[#E7DFD3] bg-white p-5 shadow-sm"
          >
            <p className="text-xs font-medium text-[#7D7267]">{kpi.label}</p>
            <p className={`mt-2 text-2xl font-semibold tracking-tight ${kpi.tone}`}>
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      {/* Request Activity Chart */}
      <div className="rounded-2xl border border-[#E7DFD3] bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-[#1F1A17]">Request activity</h2>
            <p className="text-xs text-[#7D7267]">
              {hoveredIdx !== null
                ? `${coords[hoveredIdx].time} · ${coords[hoveredIdx].requests.toLocaleString()} requests · ${coords[hoveredIdx].errors} errors`
                : 'Hover any point to inspect hourly request volume'}
            </p>
          </div>
          <span className="rounded-full bg-[#F5EFE6] px-3 py-1 text-xs font-medium text-[#8C4A2E]">
            Last 24 hours
          </span>
        </div>

        <div className="mt-5">
          <svg viewBox={`0 0 ${width} ${height}`} className="h-52 w-full overflow-visible">
            <defs>
              <linearGradient id="traceArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#C26D4A" stopOpacity="0.24" />
                <stop offset="100%" stopColor="#C26D4A" stopOpacity="0.01" />
              </linearGradient>
            </defs>

            {[0.25, 0.5, 0.75].map((ratio) => (
              <line
                key={ratio}
                x1="0"
                y1={height * ratio}
                x2={width}
                y2={height * ratio}
                stroke="#EFE8DC"
                strokeDasharray="5 5"
              />
            ))}

            <path d={areaPath} fill="url(#traceArea)" />
            <path
              d={linePath}
              fill="none"
              stroke="#C26D4A"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {coords.map((pt, idx) => (
              <g key={pt.time}>
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={hoveredIdx === idx ? 6 : 3.5}
                  fill={hoveredIdx === idx ? '#9E4F30' : '#C26D4A'}
                  className="transition-all"
                />
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={16}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                />
              </g>
            ))}
          </svg>
          <div className="mt-2 flex justify-between text-xs text-[#8B7F73]">
            <span>00:00</span>
            <span>12:00</span>
            <span>23:59</span>
          </div>
        </div>
      </div>

      {/* Your Projects */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold text-[#1F1A17]">Your projects</h2>
          <button
            type="button"
            onClick={onNewProject}
            className="rounded-xl bg-[#C26D4A] px-4 py-2 text-xs font-medium text-white shadow-sm transition hover:bg-[#AD5D3C]"
          >
            + New project
          </button>
        </div>

        <div className="space-y-3">
          {projects.map((proj) => {
            const healthy = proj.status === 'Healthy'
            return (
              <button
                key={proj.id}
                type="button"
                onClick={() => onSelectProject(proj)}
                className="flex w-full items-center justify-between rounded-2xl border border-[#E7DFD3] bg-white px-5 py-4 text-left shadow-sm transition hover:border-[#D4C7B5] hover:bg-[#FAF7F2]"
              >
                <div>
                  <p className="text-sm font-semibold text-[#1F1A17]">{proj.name}</p>
                  <p className="mt-0.5 text-xs text-[#7D7267]">
                    {proj.platform} · {proj.environment}
                  </p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    healthy
                      ? 'bg-[#EEF6F0] text-[#2E6F40]'
                      : 'bg-[#FDF6EC] text-[#8A5612]'
                  }`}
                >
                  {proj.status}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
