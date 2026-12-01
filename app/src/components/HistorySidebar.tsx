import { useMemo } from 'react'
import {
  FilmStrip,
  GitDiff,
  HardDrive,
  MagnifyingGlass,
  Trash,
  X,
} from '@phosphor-icons/react'
import type { TimelineInfo, Version } from '../types'

type Props = {
  timelines: TimelineInfo[]
  activeTimeline: string | null
  onSelectTimeline: (timelineName: string | null) => void
  log: Version[]
  selected: Version | null
  onSelectVersion: (v: Version) => void
  onCompareVersion: (hash: string) => void
  compareBase: string
  onDeleteVersion: (v: Version) => void
  searchQuery: string
  setSearchQuery: (q: string) => void
}

export default function HistorySidebar({
  timelines,
  activeTimeline,
  onSelectTimeline,
  log,
  selected,
  onSelectVersion,
  onCompareVersion,
  compareBase,
  onDeleteVersion,
  searchQuery,
  setSearchQuery,
}: Props) {
  const filteredLog = useMemo(() => {
    if (!searchQuery.trim()) return log
    const q = searchQuery.toLowerCase()
    return log.filter(
      v =>
        v.message.toLowerCase().includes(q) ||
        v.short.toLowerCase().includes(q) ||
        (v.timeline && v.timeline.toLowerCase().includes(q)),
    )
  }, [log, searchQuery])

  const groups = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10)
    const yest = new Date(Date.now() - 864e5).toISOString().slice(0, 10)
    const out: Record<string, Version[]> = {}
    for (const v of filteredLog) {
      let k = v.date
      if (k === today) k = 'Today'
      else if (k === yest) k = 'Yesterday'
      out[k] = out[k] || []
      out[k].push(v)
    }
    return out
  }, [filteredLog])

  return (
    <aside className="historySidebar" aria-label="Timelines and snapshot history">
      {/* Timelines Navigation Drawer Section */}
      <div className="sidebarSection timelinesSection">
        <div className="sidebarHeaderRow">
          <span className="sidebarTitle">Timelines</span>
          {activeTimeline && <span className="activeTlBadge">{activeTimeline}</span>}
        </div>

        <div className="timelineList">
          <button
            type="button"
            className={`timelineItemBtn ${activeTimeline === null ? 'active' : ''}`}
            onClick={() => onSelectTimeline(null)}
          >
            <md-ripple />
            <span className="timelineItemName">All Timelines</span>
            <span className="timelineItemCount">{timelines.length}</span>
          </button>

          {timelines.map(t => (
            <button
              key={t.file || t.name}
              type="button"
              className={`timelineItemBtn ${activeTimeline === t.name ? 'active' : ''} ${t.has_changes ? 'hasChanges' : ''}`}
              onClick={() => onSelectTimeline(t.name)}
            >
              <md-ripple />
              <div className="timelineItemLeft">
                {t.has_changes && <span className="dotAmberSmall" title="Unsaved changes in this timeline" />}
                <span className="timelineItemName">{t.name}</span>
              </div>
              {t.has_changes && <span className="timelineItemStatus">unsaved</span>}
            </button>
          ))}
        </div>
      </div>

      <md-divider />

      {/* Snapshots Section */}
      <div className="sidebarSection snapshotsSection">
        <div className="sidebarHeaderRow">
          <span className="sidebarTitle">Snapshots</span>
          <span className="snapshotsCount">{filteredLog.length} saves</span>
        </div>

        {/* Material 3 Search Bar Pill */}
        <div className="snapshotFilterWrapper">
          <MagnifyingGlass size={14} className="searchFieldIcon" />
          <input
            type="text"
            className="snapshotFilterInput"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search notes, hash, timeline..."
            aria-label="Filter snapshots"
          />
          {searchQuery && (
            <button
              type="button"
              className="clearSearchBtn"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
            >
              <X size={13} />
            </button>
          )}
        </div>

        {/* Grouped Snapshot List */}
        <div className="snapshotScrollList">
          {Object.entries(groups).map(([dateLabel, versions]) => (
            <div key={dateLabel} className="snapshotGroup">
              <div className="gdate">{dateLabel}</div>
              {versions.map(v => {
                const isSelected = selected?.hash === v.hash
                const isComparingThis = compareBase === v.hash

                return (
                  <div
                    key={v.hash}
                    role="button"
                    tabIndex={0}
                    className={`row ${isSelected ? 'sel' : ''}`}
                    onClick={() => onSelectVersion(v)}
                    onKeyDown={e => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        onSelectVersion(v)
                      }
                    }}
                  >
                    <md-ripple />
                    <div className="thumb">
                      <FilmStrip size={15} weight={isSelected ? 'duotone' : 'regular'} />
                    </div>

                    <div className="meta">
                      <div className="msg" title={v.message}>
                        <span className="msgText">{v.message}</span>
                        {!activeTimeline && v.timeline && v.timeline !== 'timeline' && (
                          <span className="tlTag">{v.timeline}</span>
                        )}
                        {v.legacy && <span className="sharedTag">shared</span>}
                      </div>
                      <div className="sub">
                        <span>{v.date}</span>
                        <span className="subHash">{v.short}</span>
                      </div>
                    </div>

                    <div className="rowActions">
                      {!isSelected && (
                        <button
                          type="button"
                          className={`compareBtn ${isComparingThis ? 'active' : ''}`}
                          title={`Compare selected cut against ${v.short}`}
                          onClick={e => {
                            e.stopPropagation()
                            onCompareVersion(v.hash)
                          }}
                        >
                          <GitDiff size={12} />
                          <span>{isComparingThis ? 'Base' : 'Compare'}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        className="delBtn"
                        title="Delete snapshot"
                        aria-label={`Delete ${v.short}`}
                        onClick={e => {
                          e.stopPropagation()
                          onDeleteVersion(v)
                        }}
                      >
                        <Trash size={13} />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          ))}

          {filteredLog.length === 0 && (
            <div className="empty">
              {searchQuery ? 'No matching snapshots found.' : 'No snapshots yet. Save one from the top bar.'}
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <footer className="historySidebarFooter">
        <HardDrive size={12} />
        <span className="privacyNotice">Local media, Git timeline history</span>
      </footer>
    </aside>
  )
}
