import { useState } from 'react'
import Sidebar from './workspace/Sidebar'
import OverviewView from './workspace/OverviewView'
import CreateProjectView from './workspace/CreateProjectView'
import WorkspaceViews from './workspace/WorkspaceViews'

const INITIAL_PROJECTS = [
  {
    id: 'proj_1',
    name: 'StudyMinutes',
    description: 'AI study companion API with MongoDB and Qdrant.',
    platform: 'Python · FastAPI',
    environment: 'production',
    status: 'Healthy',
    apiKey: 'ts_live_sm98a2f4d1c7e3b0',
  },
  {
    id: 'proj_2',
    name: 'AI Voice Agent',
    description: 'Real-time voice assistant routing OpenRouter and Groq.',
    platform: 'Python · FastAPI',
    environment: 'production',
    status: 'Degraded',
    apiKey: 'ts_live_va41b9e2f0a8c5d3',
  },
  {
    id: 'proj_3',
    name: 'Demo Backend',
    description: 'Staging telemetry verification service.',
    platform: 'Python · FastAPI',
    environment: 'staging',
    status: 'Healthy',
    apiKey: 'ts_live_db72c6a9e4f1b8d0',
  },
]

const INITIAL_ISSUES = [
  {
    id: 'iss_1',
    title: 'QdrantTimeoutError: vector search timed out (350ms)',
    project: 'AI Voice Agent',
    route: 'POST /api/chat',
    severity: 'P1',
    count: 18,
    lastSeen: '2m ago',
    status: 'open',
  },
  {
    id: 'iss_2',
    title: 'RateLimitError: OpenRouter 429 on chat.completions',
    project: 'AI Voice Agent',
    route: 'POST /api/voice/turn',
    severity: 'P2',
    count: 12,
    lastSeen: '11m ago',
    status: 'open',
  },
  {
    id: 'iss_3',
    title: 'ValidationError: missing audio_duration_ms field',
    project: 'StudyMinutes',
    route: 'POST /api/notes/audio',
    severity: 'P2',
    count: 4,
    lastSeen: '1h ago',
    status: 'acknowledged',
  },
]

export default function Dashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState('overview')
  const [projects, setProjects] = useState(INITIAL_PROJECTS)
  const [issues, setIssues] = useState(INITIAL_ISSUES)
  const [searchQuery, setSearchQuery] = useState('')
  const [projectViewState, setProjectViewState] = useState(null)

  const openIssueCount = issues.filter((i) => i.status === 'open').length

  const handleCreateProject = (newProj) => {
    const randomSuffix = Math.random().toString(36).slice(2, 14)
    const created = {
      id: `proj_${Date.now()}`,
      status: 'Healthy',
      apiKey: `ts_live_${randomSuffix}`,
      ...newProj,
    }
    setProjects((prev) => [created, ...prev])
    return created
  }

  const handleUpdateIssueStatus = (issueId, nextStatus) => {
    setIssues((prev) =>
      prev.map((item) => (item.id === issueId ? { ...item, status: nextStatus } : item))
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF7F2] text-[#1F1A17]">
      {/* Workspace Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#E7DFD3] bg-[#FAF7F2]/95 backdrop-blur-md">
        <div className="flex items-center justify-between gap-4 px-5 py-3.5">
          <button
            type="button"
            onClick={() => {
              setProjectViewState(null)
              setActiveTab('overview')
            }}
            className="flex items-center gap-2.5 text-left"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#C26D4A] text-xs font-bold text-white shadow-sm">
              TS
            </span>
            <span className="text-lg font-semibold tracking-tight text-[#1F1A17]">
              TraceSite
            </span>
          </button>

          <div className="hidden max-w-md flex-1 md:block">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search projects, issues, or logs..."
              className="w-full rounded-xl border border-[#DDD3C5] bg-white px-3.5 py-2 text-xs text-[#1F1A17] placeholder-[#8B7F73] focus:border-[#C26D4A] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setProjectViewState(null)
                setActiveTab('issues')
              }}
              className="relative rounded-xl border border-[#DDD3C5] bg-white px-3 py-1.5 text-xs font-medium text-[#5C534A] hover:bg-[#F5EFE6]"
            >
              Incidents
              {openIssueCount > 0 && (
                <span className="ml-1.5 rounded-full bg-[#FDF2F0] px-1.5 py-0.5 text-[10px] font-semibold text-[#9F3124]">
                  {openIssueCount}
                </span>
              )}
            </button>

            <div className="flex items-center gap-2.5 rounded-xl border border-[#E7DFD3] bg-white px-2.5 py-1.5">
              {user.picture ? (
                <img
                  src={user.picture}
                  alt={user.name || 'Profile'}
                  referrerPolicy="no-referrer"
                  className="h-6 w-6 rounded-full object-cover"
                />
              ) : (
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#C26D4A] text-xs font-semibold text-white">
                  {(user.name || user.email || 'U').charAt(0).toUpperCase()}
                </span>
              )}
              <span className="hidden text-xs font-medium text-[#1F1A17] sm:inline">
                {user.name || user.email}
              </span>
            </div>

            <button
              type="button"
              onClick={onLogout}
              className="rounded-xl border border-[#DDD3C5] bg-white px-3.5 py-1.5 text-xs font-medium text-[#1F1A17] transition hover:bg-[#F5EFE6]"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace Layout */}
      <div className="flex flex-1 flex-col lg:flex-row">
        <Sidebar
          activeTab={activeTab}
          onSelectTab={(tab) => {
            setProjectViewState(null)
            setActiveTab(tab)
          }}
          openIssueCount={openIssueCount}
        />

        <main className="flex-1 p-6 lg:p-8">
          {projectViewState ? (
            <CreateProjectView
              initialProject={projectViewState.project || null}
              onCancel={() => setProjectViewState(null)}
              onCreateProject={handleCreateProject}
              onDone={() => {
                setProjectViewState(null)
                setActiveTab('overview')
              }}
            />
          ) : activeTab === 'overview' ? (
            <OverviewView
              projects={projects}
              openIssueCount={openIssueCount}
              onNewProject={() => setProjectViewState({ mode: 'create' })}
              onSelectProject={(proj) => setProjectViewState({ mode: 'sdk', project: proj })}
            />
          ) : (
            <WorkspaceViews
              activeTab={activeTab}
              projects={projects}
              issues={issues}
              user={user}
              searchQuery={searchQuery}
              onNewProject={() => setProjectViewState({ mode: 'create' })}
              onSelectProject={(proj) => setProjectViewState({ mode: 'sdk', project: proj })}
              onUpdateIssueStatus={handleUpdateIssueStatus}
            />
          )}
        </main>
      </div>
    </div>
  )
}
