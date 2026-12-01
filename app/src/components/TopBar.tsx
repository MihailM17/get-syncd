import { AnimatePresence, motion } from 'motion/react'
import {
  ArrowsClockwise,
  ArrowsLeftRight,
  CaretDown,
  CheckCircle,
  FloppyDisk,
  GitBranch,
  HardDrive,
  Moon,
  Plus,
  SidebarSimple,
  Sun,
} from '@phosphor-icons/react'
import type { ResolveCurrent, Status } from '../types'

type Props = {
  status: Status | null
  resolveCurrent: ResolveCurrent | null
  projects: { name: string; path: string }[]
  currentRepo: string
  activeTimeline: string | null
  onSelectProject: (path: string) => void
  onScanResolve: () => void
  onSyncResolve: () => void
  onSave: () => void
  onSyncGit: () => void
  isSyncing: boolean
  isBusy: boolean
  onSwitchBranch: () => void
  onToggleLeftSidebar: () => void
  onToggleRightSidebar: () => void
  leftSidebarOpen: boolean
  rightSidebarOpen: boolean
  resolvePopoverOpen: boolean
  setResolvePopoverOpen: (open: boolean | ((prev: boolean) => boolean)) => void
  theme: 'dark' | 'light'
  onToggleTheme: () => void
}

export default function TopBar({
  status,
  resolveCurrent,
  projects,
  currentRepo,
  activeTimeline,
  onSelectProject,
  onScanResolve,
  onSyncResolve,
  onSave,
  onSyncGit,
  isSyncing,
  isBusy,
  onSwitchBranch,
  onToggleLeftSidebar,
  onToggleRightSidebar,
  leftSidebarOpen,
  rightSidebarOpen,
  resolvePopoverOpen,
  setResolvePopoverOpen,
  theme,
  onToggleTheme,
}: Props) {
  const currentProjectName =
    projects.find(p => p.path === currentRepo)?.name || currentRepo.split('/').pop() || 'Project'
  const isResolveConnected = Boolean(resolveCurrent?.ok && resolveCurrent?.project)
  const changedTimelines = status?.timelines?.filter(t => t.has_changes) || []
  const hasChanges = status?.has_changes || changedTimelines.length > 0

  return (
    <header className="topBarContainer">
      {/* Tier 1: Material 3 Top App Bar */}
      <div className="topTier1">
        <div className="topTier1Left">
          <md-icon-button
            class={`m3-nav-toggle ${leftSidebarOpen ? 'is-open' : ''}`}
            onClick={onToggleLeftSidebar}
            title={leftSidebarOpen ? 'Hide History' : 'Show History'}
            aria-label="Toggle History Sidebar"
          >
            <SidebarSimple size={18} weight={leftSidebarOpen ? 'duotone' : 'regular'} />
          </md-icon-button>

          <div className="brandGroup">
            <img src="/getsyncd-icon.png" alt="Get Syncd" className="brandLogo" />
            <span className="brandName">Get Syncd</span>
          </div>

          <button
            type="button"
            className="m3-tonal-pill branchPill"
            onClick={onSwitchBranch}
            title="Switch or create cut branch"
          >
            <md-ripple />
            <GitBranch size={14} />
            <span>{status?.current_branch || 'main'}</span>
            <CaretDown size={12} className="pillCaret" />
          </button>

          {/* Live Resolve Status Chip */}
          <div className="resolveStatusWrapper">
            <button
              type="button"
              className={`m3-tonal-pill resolveStatusPill ${isResolveConnected ? 'online' : 'offline'}`}
              onClick={() => setResolvePopoverOpen(prev => !prev)}
              title="Inspect DaVinci Resolve connection status"
            >
              <md-ripple />
              <span className="statusDot" />
              <span className="resolveStatusLabel">
                {isResolveConnected ? `Resolve: ${resolveCurrent?.project}` : 'Resolve offline'}
              </span>
            </button>

            <AnimatePresence>
              {resolvePopoverOpen && (
                <motion.div
                  className="resolvePopover"
                  initial={{ opacity: 0, y: -6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.97 }}
                  transition={{ duration: 0.18, ease: [0.05, 0.7, 0.1, 1] }}
                >
                  <div className="resolvePopoverHeader">
                    <span className="resolvePopoverTitle">DaVinci Resolve</span>
                    <span className={`resolveStatusBadge ${isResolveConnected ? 'online' : 'offline'}`}>
                      {isResolveConnected ? 'Connected' : 'Offline'}
                    </span>
                  </div>
                  <div className="resolvePopoverBody">
                    {isResolveConnected ? (
                      <>
                        <div className="resolveRow">
                          <span className="resolveKey">Project</span>
                          <span className="resolveVal">{resolveCurrent?.project}</span>
                        </div>
                        <div className="resolveRow">
                          <span className="resolveKey">Active timeline</span>
                          <span className="resolveVal">{resolveCurrent?.current_timeline || 'None'}</span>
                        </div>
                        <div className="resolveRow">
                          <span className="resolveKey">Timelines</span>
                          <span className="resolveVal monoNum">{resolveCurrent?.timelines.length || 0}</span>
                        </div>
                      </>
                    ) : (
                      <div className="resolveOfflineMsg">
                        Resolve scripting API is not reachable. Open a project in Resolve and enable Preferences &gt;
                        System &gt; General &gt; External scripting.
                      </div>
                    )}
                  </div>
                  <md-divider class="popoverDivider" />
                  <div className="resolvePopoverActions">
                    <md-text-button
                      onClick={() => {
                        setResolvePopoverOpen(false)
                        onScanResolve()
                      }}
                    >
                      <Plus size={14} slot="icon" />
                      Scan Resolve projects
                    </md-text-button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="topTier1Right">
          {hasChanges ? (
            <span className="statusChanged">
              <span className="dotAmber" />
              <span>
                {changedTimelines.length > 0
                  ? `${changedTimelines.length} timeline${changedTimelines.length > 1 ? 's' : ''} changed`
                  : 'Unsaved edits'}
              </span>
            </span>
          ) : (
            <span className="statusUpToDate">
              <CheckCircle size={15} weight="duotone" />
              <span>Up to date</span>
            </span>
          )}

          <md-filled-button
            class="m3-save-btn"
            onClick={onSave}
            title="Save Snapshot (Cmd+S / Ctrl+S)"
          >
            <FloppyDisk size={16} slot="icon" />
            Save Snapshot
          </md-filled-button>

          <md-outlined-button
            class={`m3-sync-btn ${isSyncing ? 'isSyncing' : ''}`}
            onClick={onSyncGit}
            disabled={isSyncing}
            title="Push snapshots to GitHub remote"
          >
            <ArrowsClockwise size={15} slot="icon" className={isSyncing ? 'spin' : ''} />
            Sync
          </md-outlined-button>

          <md-icon-button
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'Switch to Light Studio theme' : 'Switch to Dark Studio theme'}
            aria-label="Toggle color theme"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </md-icon-button>

          <md-icon-button
            class={`m3-nav-toggle ${rightSidebarOpen ? 'is-open' : ''}`}
            onClick={onToggleRightSidebar}
            title={rightSidebarOpen ? 'Hide Cut Tree' : 'Show Cut Tree'}
            aria-label="Toggle Cut Tree Sidebar"
          >
            <SidebarSimple size={18} weight={rightSidebarOpen ? 'duotone' : 'regular'} className="flipH" />
          </md-icon-button>
        </div>
      </div>

      {/* Tier 2: Workspace Project Strip */}
      <nav className="topTier2" aria-label="Projects">
        <div className="topTier2Left">
          <div className="projectTabs">
            {projects.map(p => {
              const isActive = currentRepo === p.path
              return (
                <button
                  key={p.path}
                  type="button"
                  className={`projTab ${isActive ? 'active' : ''}`}
                  onClick={() => onSelectProject(p.path)}
                >
                  <md-ripple />
                  {isActive && (
                    <motion.span
                      layoutId="activeProjectPill"
                      className="projTabIndicator"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className="projTabLabel">{p.name}</span>
                </button>
              )
            })}
            <button
              type="button"
              className="projTab action"
              onClick={onScanResolve}
              title="Scan DaVinci Resolve library and create project folders"
            >
              <md-ripple />
              <Plus size={13} />
              <span>Scan Resolve</span>
            </button>
            <button
              type="button"
              className="projTab action"
              onClick={onSyncResolve}
              title="Sync timeline list from the open Resolve project"
            >
              <md-ripple />
              <ArrowsLeftRight size={13} />
              <span>Sync Resolve</span>
            </button>
          </div>
        </div>

        <div className="topTier2Right">
          <HardDrive size={13} className="pathIcon" />
          <span className="localPathMonospace">
            ~/GetSyncd/{currentProjectName}
            {activeTimeline && activeTimeline !== 'timeline' ? `/timelines/${activeTimeline}.otio` : ''}
          </span>
          <span className="localPathBadge">Media stays local</span>
        </div>
      </nav>

      {/* Material 3 Indeterminate Progress Bar */}
      {isBusy && <md-linear-progress indeterminate class="topProgressBar" />}
    </header>
  )
}
