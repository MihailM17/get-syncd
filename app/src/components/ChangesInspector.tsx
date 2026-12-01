import {
  ArrowCounterClockwise,
  CaretDown,
  CaretUp,
  ClockCounterClockwise,
  GitBranch,
  Info,
  WarningCircle,
} from '@phosphor-icons/react'
import type { Diff, Version } from '../types'

type Props = {
  diff: Diff | null
  selected: Version | null
  log: Version[]
  compareBase: string
  onCompareBaseChange: (base: string) => void
  diffFilter: string
  onDiffFilterChange: (filter: string) => void
  activeChangeId: number | null
  onSelectChange: (changeId: number | null, timecodeS: number | null) => void
  onPrevChange: () => void
  onNextChange: () => void
  onRestore: () => void
  onBranchFromHere: () => void
  collapsedTracks: Record<string, boolean>
  onToggleTrackCollapse: (trackKey: string) => void
  humanizeWarning: (w: string) => string
  diffError: boolean
  isLoading?: boolean
}

const FILTER_OPTIONS = [
  { id: 'all', label: 'All' },
  { id: 'added', label: 'Added' },
  { id: 'removed', label: 'Removed' },
  { id: 'trimmed', label: 'Trimmed' },
  { id: 'modified', label: 'Modified / Moved' },
] as const

export default function ChangesInspector({
  diff,
  selected,
  log,
  compareBase,
  onCompareBaseChange,
  diffFilter,
  onDiffFilterChange,
  activeChangeId,
  onSelectChange,
  onPrevChange,
  onNextChange,
  onRestore,
  onBranchFromHere,
  collapsedTracks,
  onToggleTrackCollapse,
  humanizeWarning,
  diffError,
  isLoading = false,
}: Props) {
  if (!selected) {
    return (
      <div className="inspectorEmptyState">
        <ClockCounterClockwise size={28} weight="duotone" className="emptyStateIcon" />
        <p className="emptyStateTitle">No snapshot selected</p>
        <p className="muted">Choose a snapshot from the left rail to inspect timeline changes.</p>
      </div>
    )
  }

  const summary = diff?.summary
  const runtimeDelta = summary?.runtime_delta_s ?? 0
  const sections = diff?.sections || []

  const matchesFilter = (type: string) => {
    if (diffFilter === 'all') return true
    if (diffFilter === 'modified') {
      return type === 'modified' || type === 'reordered' || type === 'renamed'
    }
    return type === diffFilter
  }

  return (
    <div className="changesInspectorContainer">
      {/* Snapshot Header Bar */}
      <div className="snapshotHeaderBar">
        <div className="snapshotHeaderLeft">
          <h1 className="snapshotTitle">{selected.message}</h1>
          <div className="snapshotMetaRow">
            <span className="snapshotBranchTag">{selected.timeline || 'Main Timeline'}</span>
            <span className="snapshotHash">{selected.short}</span>

            <div className="compareBaseSelector">
              <label htmlFor="compare-base-select" className="compareLabel">
                vs
              </label>
              <select
                id="compare-base-select"
                className="compareDropdown"
                value={compareBase}
                onChange={e => onCompareBaseChange(e.target.value)}
              >
                <option value="prev">Previous cut</option>
                <option value="empty">Empty timeline (initial)</option>
                {log
                  .filter(v => v.hash !== selected.hash)
                  .map(v => (
                    <option key={v.hash} value={v.hash}>
                      {v.short} - {v.message.slice(0, 32)}
                    </option>
                  ))}
              </select>
            </div>

            <span className="snapshotDate">{selected.date}</span>
            {summary?.new_duration_s != null && summary.new_duration_s > 0 && (
              <span className="snapshotDuration">
                Duration {summary.new_duration_s.toFixed(1)}s
              </span>
            )}
          </div>
        </div>

        <div className="snapshotHeaderRight">
          <md-outlined-button
            onClick={onBranchFromHere}
            title="Create a new cut branch starting from this snapshot"
          >
            <GitBranch size={15} slot="icon" />
            Branch from here
          </md-outlined-button>
          <md-filled-tonal-button
            class="m3-restore-btn"
            onClick={onRestore}
            title="Restore this cut into DaVinci Resolve"
          >
            <ArrowCounterClockwise size={15} slot="icon" />
            Restore to Resolve
          </md-filled-tonal-button>
        </div>
      </div>

      {/* Compact Material 3 Delta Summary Surface */}
      {isLoading && !diff ? (
        <div className="deltaBar skeletonDeltaBar" aria-busy="true">
          <div className="skeletonBlock sk-pill" />
          <div className="skeletonBlock sk-pill" />
          <div className="skeletonBlock sk-runtime" />
        </div>
      ) : (
        summary && (
          <div className="deltaBar">
            <div className="deltaPills">
              {(summary.added ?? 0) > 0 && (
                <span className="deltaPill added">+{summary.added} Added</span>
              )}
              {(summary.removed ?? 0) > 0 && (
                <span className="deltaPill removed">-{summary.removed} Removed</span>
              )}
              {(summary.trimmed ?? 0) > 0 && (
                <span className="deltaPill trimmed">~{summary.trimmed} Trimmed</span>
              )}
              {(summary.reordered ?? 0) + (summary.modified ?? 0) > 0 && (
                <span className="deltaPill modified">
                  {(summary.reordered ?? 0) + (summary.modified ?? 0)} Modified / Moved
                </span>
              )}
              {summary.total_changes === 0 && (
                <span className="deltaPill unchanged">No changes: cuts match</span>
              )}
            </div>

            <div className="deltaRuntime">
              {Math.abs(runtimeDelta) >= 0.05 ? (
                <span className="runtimeText">
                  Runtime: {runtimeDelta > 0 ? `+${runtimeDelta.toFixed(1)}s longer` : `${runtimeDelta.toFixed(1)}s shorter`}
                </span>
              ) : (
                <span className="runtimeText">Runtime: Same length</span>
              )}
            </div>
          </div>
        )
      )}

      {/* Material 3 Filter Chips & J/K Navigation Toolbar */}
      <div className="inspectorToolbar">
        <md-chip-set class="filterChipSet" aria-label="Filter changes by type">
          {FILTER_OPTIONS.map(opt => (
            <md-filter-chip
              key={opt.id}
              label={opt.label}
              selected={diffFilter === opt.id}
              onClick={e => {
                onDiffFilterChange(opt.id)
                const chip = e.currentTarget as unknown as { selected: boolean }
                chip.selected = true
              }}
            />
          ))}
        </md-chip-set>

        <div className="navStepButtons">
          <button
            type="button"
            className="stepBtn"
            onClick={onPrevChange}
            title="Previous Change (K)"
          >
            <md-ripple />
            <CaretUp size={13} />
            <span>Prev</span>
            <kbd className="stepKbd">K</kbd>
          </button>
          <button
            type="button"
            className="stepBtn"
            onClick={onNextChange}
            title="Next Change (J)"
          >
            <md-ripple />
            <CaretDown size={13} />
            <span>Next</span>
            <kbd className="stepKbd">J</kbd>
          </button>
        </div>
      </div>

      {/* Error state */}
      {diffError && (
        <div className="note warn-note inlineAlert" role="alert">
          <WarningCircle size={16} weight="duotone" />
          <span>Could not compare these versions. Select the snapshot again to retry.</span>
        </div>
      )}

      {/* Track Changes List */}
      <div className="trackSectionsWrapper">
        {isLoading && !diff ? (
          <div className="tc-section">
            <div className="tc-head">
              <div className="skeletonBlock sk-title" />
            </div>
            <div className="skeletonEntries">
              <div className="skeletonBlock sk-row" />
              <div className="skeletonBlock sk-row" />
            </div>
          </div>
        ) : (
          sections.map((section, sIdx) => {
            const trackKey = `${section.kind}-${section.track}`
            const isCollapsed = Boolean(collapsedTracks[trackKey])
            const filteredEntries = section.entries.filter(e => matchesFilter(e.type))

            if (filteredEntries.length === 0 && diffFilter !== 'all') {
              return null
            }

            return (
              <div key={trackKey} className="tc-section">
                <button
                  type="button"
                  className="tc-head clickable"
                  onClick={() => onToggleTrackCollapse(trackKey)}
                  aria-expanded={!isCollapsed}
                >
                  <md-ripple />
                  <div className="tcHeadLeft">
                    <CaretDown
                      size={13}
                      className={`collapseArrow ${isCollapsed ? 'collapsed' : ''}`}
                    />
                    <span className={`trackKindPill kind-${section.kind}`}>
                      {section.kind === 'text' ? 'TEXT' : section.track.toUpperCase()}
                    </span>
                  </div>
                  <span className="tc-count">
                    {filteredEntries.length} {filteredEntries.length === 1 ? 'change' : 'changes'}
                  </span>
                </button>

                {!isCollapsed && (
                  <div className="tcEntriesList">
                    {filteredEntries.map((e, eIdx) => {
                      const changeIds = e.change_ids || (e.change_id != null ? [e.change_id] : [])
                      const isActive = activeChangeId != null && changeIds.includes(activeChangeId)

                      return (
                        <div
                          key={`${sIdx}-${eIdx}`}
                          role="button"
                          tabIndex={0}
                          className={`tc-entry ${isActive ? 'is-active' : ''}`}
                          data-change-ids={changeIds.join(' ')}
                          onClick={() => onSelectChange(e.change_id ?? null, e.timecode_s)}
                          onKeyDown={ev => {
                            if (ev.key === 'Enter' || ev.key === ' ') {
                              ev.preventDefault()
                              onSelectChange(e.change_id ?? null, e.timecode_s)
                            }
                          }}
                        >
                          <md-ripple />
                          {e.label ? (
                            <>
                              <div className="tc-entry-head">
                                {e.timecode && <span className="tc-time">{e.timecode}</span>}
                                <span className="tc-clip">{e.label}</span>
                              </div>
                              <div className="tc-lines">
                                {e.lines.map((ln, lIdx) => (
                                  <div key={lIdx} className={`tc-line ${e.type}`}>
                                    <span className="tc-dot" />
                                    <span>{ln}</span>
                                  </div>
                                ))}
                              </div>
                            </>
                          ) : (
                            <div className="tc-lines tc-lines-bare">
                              {e.lines.map((ln, lIdx) => (
                                <div key={lIdx} className={`tc-line ${e.type}`}>
                                  <span className="tc-dot" />
                                  <span>{ln}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })
        )}

        {!isLoading && sections.length === 0 && !diffError && (
          <div className="empty">
            {diff?.is_first_save
              ? 'Initial empty save: no clips in this version.'
              : 'No clip changes: cuts match or only minor spacing adjustments.'}
          </div>
        )}
      </div>

      {/* Warnings & Gap Notes */}
      {diff && (
        <div className="notes">
          {!diff.is_first_save &&
            (diff.changes?.filter(c => c.clip_name?.startsWith('Gap')).length || 0) > 0 && (
              <div className="note gap-note">
                <Info size={15} weight="duotone" />
                <span>
                  {diff.changes?.filter(c => c.clip_name?.startsWith('Gap')).length} gap
                  {(diff.changes?.filter(c => c.clip_name?.startsWith('Gap')).length || 0) > 1 ? 's' : ''} adjusted
                  in timeline spacing.
                </span>
              </div>
            )}
          {diff.warnings && diff.warnings.length > 0 && (
            <div className="note warn-note">
              <WarningCircle size={15} weight="duotone" />
              <span>{diff.warnings.map(w => humanizeWarning(w)).join(' / ')}</span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
