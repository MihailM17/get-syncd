import { useState } from 'react'
import { CloudArrowUp, Plus } from '@phosphor-icons/react'
import type { Graph, GraphCommit, Status, Version } from '../types'

const LANE_COLORS = [
  'var(--md-sys-color-primary)',
  'var(--diff-added)',
  'var(--diff-modified)',
  'var(--diff-removed)',
  'var(--md-sys-color-secondary)',
]

type Props = {
  graph: Graph | null
  log: Version[]
  status: Status | null
  selected: Version | null
  activeTimeline: string | null
  onSelectVersion: (v: Version) => void
  onOpenNewBranch: () => void
  onSyncRemote: () => void
}

export default function CutTreeRail({
  graph,
  log,
  status,
  selected,
  activeTimeline,
  onSelectVersion,
  onOpenNewBranch,
  onSyncRemote,
}: Props) {
  const [showTech, setShowTech] = useState(false)

  const ROW = 64
  const LANE_STEP = 20
  const START_X = 18

  const commits: GraphCommit[] = graph?.commits?.length
    ? graph.commits
    : log.map((v, i) => ({
        hash: v.hash,
        short: v.short,
        message: v.message,
        date: v.date,
        lane: 0,
        branchName: status?.current_branch || 'main',
        isBranch: false,
        isFork: false,
        isCurrent: i === 0,
      }))

  const maxLane = commits.reduce((m, c) => Math.max(m, c.lane || 0), 0)
  const svgW = Math.max(48, START_X + (maxLane + 1) * LANE_STEP + 10)
  const svgH = Math.max(commits.length * ROW, 120)

  const coords = new Map<string, { x: number; y: number; color: string; lane: number }>()
  commits.forEach((c, idx) => {
    const lane = c.lane || 0
    coords.set(c.hash, {
      x: START_X + lane * LANE_STEP,
      y: idx * ROW + ROW / 2,
      color: LANE_COLORS[lane % LANE_COLORS.length],
      lane,
    })
  })

  const selectedCommit = commits.find(c => c.hash === selected?.hash)

  return (
    <aside className="gitRail" aria-label="Cut tree and remote backup">
      <div className="gitRailHeader">
        <div>
          <div className="sidebarTitle">Cut Tree</div>
          <div className="gitRailSubtitle">
            {(graph?.branches || status?.branches || ['main']).length} cuts, {commits.length} saves
          </div>
        </div>
        <md-filled-tonal-button class="m3-compact-btn" touch-target="none" onClick={onOpenNewBranch}>
          <Plus size={13} slot="icon" />
          New Cut
        </md-filled-tonal-button>
      </div>

      <div className="gitRailScroll">
        <div className="gitGraphStage" style={{ minHeight: svgH }}>
          <svg width={svgW} height={svgH} className="gitGraphSvg" aria-hidden="true">
            {commits.map(c => {
              const cur = coords.get(c.hash)
              if (!cur) return null
              return (c.parents || []).map(ph => {
                const par = coords.get(ph)
                if (!par) return null
                if (cur.x === par.x) {
                  return (
                    <line
                      key={`${c.hash}-${ph}`}
                      x1={cur.x}
                      y1={cur.y}
                      x2={par.x}
                      y2={par.y}
                      stroke={cur.color}
                      strokeWidth={2}
                      strokeOpacity={0.75}
                    />
                  )
                }
                const midY = (cur.y + par.y) / 2
                return (
                  <path
                    key={`${c.hash}-${ph}`}
                    d={`M ${cur.x} ${cur.y} C ${cur.x} ${midY}, ${par.x} ${midY}, ${par.x} ${par.y}`}
                    fill="none"
                    stroke={cur.color}
                    strokeWidth={2}
                    strokeOpacity={0.82}
                  />
                )
              })
            })}

            {commits.map(c => {
              const pos = coords.get(c.hash)
              if (!pos) return null
              const isSel = selected?.hash === c.hash
              return (
                <g key={c.hash}>
                  {(isSel || c.isCurrent) && (
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r={9.5}
                      fill={pos.color}
                      fillOpacity={0.18}
                      stroke={pos.color}
                      strokeWidth={1.35}
                    />
                  )}
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={isSel ? 4.4 : 3.6}
                    fill={isSel ? 'var(--md-sys-color-on-surface)' : pos.color}
                    stroke="var(--md-sys-color-surface-container-low)"
                    strokeWidth={1.6}
                  />
                </g>
              )
            })}
          </svg>

          <div>
            {commits.map(c => {
              const isSel = selected?.hash === c.hash
              const logMatch = log.find(v => v.hash === c.hash)

              return (
                <button
                  key={c.hash}
                  type="button"
                  className={`gitRowBtn ${isSel ? 'is-sel' : ''}`}
                  style={{ height: ROW, paddingLeft: svgW + 6 }}
                  onClick={() => {
                    if (logMatch) onSelectVersion(logMatch)
                  }}
                >
                  <md-ripple />
                  <div className="gitRowTitle">{c.message}</div>
                  <div className="gitRowMeta">
                    <span className="gitBranchBadge">
                      {c.branchName || status?.current_branch || 'main'}
                    </span>
                    {c.isCurrent && <span className="gitCurrentBadge">In Resolve</span>}
                    <span className="gitRelTime">{c.relative || c.date}</span>
                  </div>
                </button>
              )
            })}
            {commits.length === 0 && <div className="empty">No saves yet.</div>}
          </div>
        </div>
      </div>

      <md-divider />

      <div className="gitRailFooter">
        <label className="techToggleRow">
          <span>Technical Git / OTIO details</span>
          <md-switch
            selected={showTech}
            aria-label="Show technical Git and OTIO details"
            onInput={e => {
              const target = e.currentTarget as unknown as { selected: boolean }
              setShowTech(Boolean(target.selected))
            }}
            onChange={e => {
              const target = e.currentTarget as unknown as { selected: boolean }
              setShowTech(Boolean(target.selected))
            }}
          />
        </label>

        {showTech && selected && (
          <div className="techBox">
            <div className="techRow">
              <span className="techKey">Commit</span>
              <span className="techVal">{selected.short}</span>
            </div>
            <div className="techRow">
              <span className="techKey">Parent</span>
              <span className="techVal">{selectedCommit?.parents?.[0]?.slice(0, 8) || 'root'}</span>
            </div>
            <div className="techRow">
              <span className="techKey">File</span>
              <span className="techVal accent">
                {selected.file || (activeTimeline ? `timelines/${activeTimeline}.otio` : 'timeline.otio')}
              </span>
            </div>
          </div>
        )}

        <div className="remoteCard">
          <div className="remoteCardHeader">
            <span className="remoteCardTitle">GitHub Backup</span>
            <span className={`remoteStatusText ${status?.remote_url ? 'connected' : ''}`}>
              {status?.remote_url ? 'Connected' : 'Local only'}
            </span>
          </div>
          <div className="remoteUrlText">
            {status?.remote_url || 'No remote linked. Saves stay local.'}
          </div>
          <div className="remoteCardFooter">
            <span className="remoteHint">Timelines only, media local</span>
            <md-filled-tonal-button class="m3-compact-btn" touch-target="none" onClick={onSyncRemote}>
              <CloudArrowUp size={14} slot="icon" />
              Push
            </md-filled-tonal-button>
          </div>
        </div>
      </div>
    </aside>
  )
}
