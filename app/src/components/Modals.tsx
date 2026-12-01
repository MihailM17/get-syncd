import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  ArrowCounterClockwise,
  CaretDown,
  CaretUp,
  CheckCircle,
  Copy,
  FilmStrip,
  FloppyDisk,
  GitBranch,
  Info,
  Trash,
  WarningCircle,
  X,
} from '@phosphor-icons/react'
import type { Status, TimelineInfo, Version } from '../types'

type Props = {
  showSave: boolean
  onCloseSave: () => void
  note: string
  setNote: (n: string) => void
  onConfirmSave: () => void
  repo: string
  activeTimeline: string | null
  showRestore: Version | null
  onCloseRestore: () => void
  onConfirmRestore: () => void
  restoreResult: { ok: boolean; auto_import?: boolean; msg: string; filePath: string } | null
  onResetRestoreResult: () => void
  showDelete: Version | null
  onCloseDelete: () => void
  onConfirmDelete: () => void
  showBranch: boolean
  onCloseBranch: () => void
  status: Status | null
  branchInput: string
  setBranchInput: (b: string) => void
  onConfirmSwitchBranch: () => void
  newBranch: string
  setNewBranch: (b: string) => void
  onCreateBranch: () => void
  showDeleteBranch: string | null
  onCloseDeleteBranch: () => void
  onConfirmDeleteBranch: (branch: string) => void
  pendingForceDelete: string | null
  onClosePendingForceDelete: () => void
  onConfirmForceDeleteBranch: (branch: string) => void
  showTimelinePicker: boolean
  onCloseTimelinePicker: () => void
  timelines: TimelineInfo[]
  onSelectTimelineFromPicker: (t: string | null) => void
  infoModal: { title: string; body: string } | null
  onCloseInfoModal: () => void
  onCopyText: (text: string, label: string) => void
}

const dialogVariants = {
  hidden: { opacity: 0, scale: 0.94, y: 8 },
  visible: { opacity: 1, scale: 1, y: 0 },
  exit: { opacity: 0, scale: 0.95, y: 6 },
}

const dialogTransition = {
  duration: 0.2,
  ease: [0.05, 0.7, 0.1, 1] as const,
}

export default function Modals({
  showSave,
  onCloseSave,
  note,
  setNote,
  onConfirmSave,
  repo,
  activeTimeline,
  showRestore,
  onCloseRestore,
  onConfirmRestore,
  restoreResult,
  onResetRestoreResult,
  showDelete,
  onCloseDelete,
  onConfirmDelete,
  showBranch,
  onCloseBranch,
  status,
  branchInput,
  setBranchInput,
  onConfirmSwitchBranch,
  newBranch,
  setNewBranch,
  onCreateBranch,
  showDeleteBranch,
  onCloseDeleteBranch,
  onConfirmDeleteBranch,
  pendingForceDelete,
  onClosePendingForceDelete,
  onConfirmForceDeleteBranch,
  showTimelinePicker,
  onCloseTimelinePicker,
  timelines,
  onSelectTimelineFromPicker,
  infoModal,
  onCloseInfoModal,
  onCopyText,
}: Props) {
  const [showManualInstructions, setShowManualInstructions] = useState(false)

  const activeFilePath =
    activeTimeline && activeTimeline !== 'timeline'
      ? `${repo}/timelines/${activeTimeline}.otio`
      : `${repo}/timeline.otio`

  return (
    <AnimatePresence>
      {/* Save Snapshot Dialog */}
      {showSave && (
        <motion.div
          key="save-modal"
          className="modalBg"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onCloseSave}
        >
          <motion.div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="save-dialog-title"
            variants={dialogVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            transition={dialogTransition}
            onClick={e => e.stopPropagation()}
          >
            <div className="modalHeader">
              <div className="modalIconBadge primary">
                <FloppyDisk size={18} weight="duotone" />
              </div>
              <h3 id="save-dialog-title">Save Snapshot</h3>
            </div>

            <p className="modalLead">
              Captures a checkpoint of <strong>{activeTimeline || 'current timeline'}</strong>.
            </p>

            <div className="targetFileBadge" title={activeFilePath}>
              <span>Target</span>
              <code>{activeFilePath}</code>
            </div>

            <div className="formFieldGroup">
              <label htmlFor="snapshot-note-input" className="formFieldLabel">
                Snapshot note
              </label>
              <textarea
                id="snapshot-note-input"
                value={note}
                onChange={e => setNote(e.target.value)}
                placeholder="e.g. Color grade pass, trimmed scene 3, audio mix"
                rows={3}
                autoFocus
                onKeyDown={e => {
                  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                    e.preventDefault()
                    onConfirmSave()
                  }
                }}
              />
              <span className="formFieldHelper">Press Cmd+Enter or Ctrl+Enter to save immediately.</span>
            </div>

            <div className="modalActions">
              <md-text-button onClick={onCloseSave}>Cancel</md-text-button>
              <md-filled-button onClick={onConfirmSave}>Save Snapshot</md-filled-button>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* 2-Step Restore Dialog */}
      {showRestore && (
        <motion.div
          key="restore-modal"
          className="modalBg"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={() => {
            onResetRestoreResult()
            onCloseRestore()
          }}
        >
          <motion.div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="restore-dialog-title"
            variants={dialogVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            transition={dialogTransition}
            onClick={e => e.stopPropagation()}
          >
            <div className="modalHeader">
              <div className="modalIconBadge primary">
                <ArrowCounterClockwise size={18} weight="duotone" />
              </div>
              <h3 id="restore-dialog-title">Restore to DaVinci Resolve</h3>
            </div>

            <div className="modalSummaryChip">
              <strong>{showRestore.message}</strong>
              <span className="monoMeta">
                {showRestore.short} ({showRestore.date})
              </span>
            </div>

            {!restoreResult ? (
              <>
                <p className="modalLead">
                  Restoring rewrites the project timeline to this cut.
                  {status?.has_changes
                    ? ' A safety snapshot of your unsaved edits will be created automatically first.'
                    : ' You can jump back to your current cut anytime.'}
                </p>
                <div className="modalActions">
                  <md-text-button onClick={onCloseRestore}>Cancel</md-text-button>
                  <md-filled-button onClick={onConfirmRestore}>Restore Cut</md-filled-button>
                </div>
              </>
            ) : (
              <div className="restoreResultWrapper">
                {restoreResult.auto_import ? (
                  <div className="autoImportSuccess">
                    <div className="successBadge">
                      <CheckCircle size={16} weight="duotone" />
                      <span>Auto-imported into Resolve</span>
                    </div>
                    <p className="modalLead">
                      {restoreResult.msg ||
                        'The timeline was loaded directly into your open Resolve project. Switch to Resolve to view it.'}
                    </p>
                  </div>
                ) : (
                  <div className="manualImportRequired">
                    <div className="offlineNotice">
                      <WarningCircle size={15} weight="duotone" />
                      <span>Resolve offline or auto-import unavailable</span>
                    </div>
                    <p className="modalLead">
                      The timeline OTIO file was restored to your project drive:
                    </p>
                    <div className="copyPathBox">
                      <code className="pathCode">{restoreResult.filePath}</code>
                      <md-filled-tonal-button
                        class="m3-compact-btn"
                        touch-target="none"
                        onClick={() => onCopyText(restoreResult.filePath, 'Timeline path')}
                      >
                        <Copy size={13} slot="icon" />
                        Copy Path
                      </md-filled-tonal-button>
                    </div>

                    <button
                      type="button"
                      className="manualToggleBtn"
                      onClick={() => setShowManualInstructions(prev => !prev)}
                    >
                      <span>{showManualInstructions ? 'Hide instructions' : 'Show Resolve import steps'}</span>
                      {showManualInstructions ? <CaretUp size={13} /> : <CaretDown size={13} />}
                    </button>

                    {showManualInstructions && (
                      <ol className="manualSteps">
                        <li>
                          In DaVinci Resolve, open <strong>File &gt; Import Timeline &gt; OpenTimelineIO</strong>.
                        </li>
                        <li>
                          Paste or select <code>{restoreResult.filePath}</code>.
                        </li>
                        <li>
                          Choose <strong>Open</strong> to create the timeline in your project.
                        </li>
                      </ol>
                    )}
                  </div>
                )}

                <div className="modalActions">
                  <md-filled-button
                    onClick={() => {
                      onResetRestoreResult()
                      onCloseRestore()
                    }}
                  >
                    Done
                  </md-filled-button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}

      {/* Delete Snapshot Dialog */}
      {showDelete && (
        <motion.div
          key="delete-modal"
          className="modalBg"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onCloseDelete}
        >
          <motion.div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-dialog-title"
            variants={dialogVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            transition={dialogTransition}
            onClick={e => e.stopPropagation()}
          >
            <div className="modalHeader">
              <div className="modalIconBadge danger">
                <Trash size={18} weight="duotone" />
              </div>
              <h3 id="delete-dialog-title">Delete Snapshot?</h3>
            </div>

            <div className="modalSummaryChip">
              <strong>{showDelete.message}</strong>
              <span className="monoMeta">
                {showDelete.short} ({showDelete.date})
              </span>
            </div>
            <p className="modalLead">
              This removes the snapshot from history. Subsequent saves will receive new commit IDs.
            </p>
            <div className="modalActions">
              <md-text-button onClick={onCloseDelete}>Cancel</md-text-button>
              <md-filled-button class="m3-danger-btn" onClick={onConfirmDelete}>
                Delete
              </md-filled-button>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Branches Dialog */}
      {showBranch && !showDeleteBranch && (
        <motion.div
          key="branch-modal"
          className="modalBg"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onCloseBranch}
        >
          <motion.div
            className="modal modalWide"
            role="dialog"
            aria-modal="true"
            aria-labelledby="branch-dialog-title"
            variants={dialogVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            transition={dialogTransition}
            onClick={e => e.stopPropagation()}
          >
            <div className="modalHeader">
              <div className="modalIconBadge primary">
                <GitBranch size={18} weight="duotone" />
              </div>
              <h3 id="branch-dialog-title">Alternative Cuts &amp; Branches</h3>
            </div>

            <p className="modalLead">
              Current cut: <strong>{status?.current_branch || 'main'}</strong> ({status?.branches?.length || 1} total)
            </p>

            <div className="formFieldGroup">
              <label htmlFor="switch-branch-select" className="formFieldLabel">
                Switch active cut
              </label>
              <div className="inlineFieldRow">
                <select
                  id="switch-branch-select"
                  className="m3Select"
                  value={branchInput}
                  onChange={e => setBranchInput(e.target.value)}
                >
                  {(status?.branches || ['main']).map(b => (
                    <option key={b} value={b}>
                      {b}
                      {b === status?.current_branch ? ' (current)' : ''}
                    </option>
                  ))}
                </select>
                <md-filled-button onClick={onConfirmSwitchBranch}>Switch</md-filled-button>
              </div>
            </div>

            <div className="formFieldGroup">
              <label htmlFor="new-branch-input" className="formFieldLabel">
                Create a new cut branch
              </label>
              <div className="inlineFieldRow">
                <input
                  id="new-branch-input"
                  className="m3Input"
                  value={newBranch}
                  onChange={e => setNewBranch(e.target.value)}
                  placeholder="director-cut"
                  onKeyDown={e => e.key === 'Enter' && onCreateBranch()}
                />
                <md-filled-tonal-button onClick={onCreateBranch}>Create</md-filled-tonal-button>
              </div>
            </div>

            {(status?.branches || []).filter(b => b !== status?.current_branch).length > 0 && (
              <div className="deleteBranchesBlock">
                <md-divider />
                <div className="deleteBranchesTitle">Remove alternative cuts</div>
                <div className="branchPillList">
                  {(status?.branches || [])
                    .filter(b => b !== status?.current_branch)
                    .map(b => (
                      <button
                        key={b}
                        type="button"
                        className="branchDeleteChip"
                        onClick={() => onConfirmDeleteBranch(b)}
                      >
                        <md-ripple />
                        <span>{b}</span>
                        <X size={12} />
                      </button>
                    ))}
                </div>
              </div>
            )}

            <div className="modalActions">
              <md-text-button onClick={onCloseBranch}>Close</md-text-button>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Delete Branch Dialog */}
      {showDeleteBranch && !pendingForceDelete && (
        <motion.div
          key="delete-branch-modal"
          className="modalBg"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onCloseDeleteBranch}
        >
          <motion.div
            className="modal"
            role="dialog"
            aria-modal="true"
            variants={dialogVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            transition={dialogTransition}
            onClick={e => e.stopPropagation()}
          >
            <div className="modalHeader">
              <div className="modalIconBadge danger">
                <Trash size={18} weight="duotone" />
              </div>
              <h3>Delete cut &ldquo;{showDeleteBranch}&rdquo;?</h3>
            </div>
            <p className="modalLead">
              This removes the branch reference. If &ldquo;{showDeleteBranch}&rdquo; is not merged into &ldquo;
              {status?.current_branch}&rdquo;, its commits become unreferenced.
            </p>
            <div className="modalActions">
              <md-text-button onClick={onCloseDeleteBranch}>Cancel</md-text-button>
              <md-filled-button class="m3-danger-btn" onClick={() => onConfirmDeleteBranch(showDeleteBranch)}>
                Delete cut
              </md-filled-button>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Force Delete Branch Dialog */}
      {pendingForceDelete && (
        <motion.div
          key="force-delete-modal"
          className="modalBg"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClosePendingForceDelete}
        >
          <motion.div
            className="modal"
            role="dialog"
            aria-modal="true"
            variants={dialogVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            transition={dialogTransition}
            onClick={e => e.stopPropagation()}
          >
            <div className="modalHeader">
              <div className="modalIconBadge danger">
                <WarningCircle size={18} weight="duotone" />
              </div>
              <h3>Force delete &ldquo;{pendingForceDelete}&rdquo;?</h3>
            </div>
            <p className="modalLead">
              Cut &ldquo;{pendingForceDelete}&rdquo; is not fully merged. Force deleting will orphan its saves.
            </p>
            <div className="modalActions">
              <md-text-button onClick={onClosePendingForceDelete}>Cancel</md-text-button>
              <md-filled-button
                class="m3-danger-btn"
                onClick={() => onConfirmForceDeleteBranch(pendingForceDelete)}
              >
                Force Delete
              </md-filled-button>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Timeline Picker Dialog */}
      {showTimelinePicker && (
        <motion.div
          key="timeline-picker-modal"
          className="modalBg"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onCloseTimelinePicker}
        >
          <motion.div
            className="modal"
            role="dialog"
            aria-modal="true"
            variants={dialogVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            transition={dialogTransition}
            onClick={e => e.stopPropagation()}
          >
            <div className="modalHeader">
              <div className="modalIconBadge primary">
                <FilmStrip size={18} weight="duotone" />
              </div>
              <h3>Switch Active Timeline</h3>
            </div>
            <p className="modalLead">
              Current Resolve timeline: <strong>{status?.current_timeline || activeTimeline || 'None'}</strong>
            </p>

            <div className="timelinePickerList">
              <button
                type="button"
                className={`timelinePickerItem ${!activeTimeline ? 'active' : ''}`}
                onClick={() => onSelectTimelineFromPicker(null)}
              >
                <md-ripple />
                <span>All Timelines ({timelines.length})</span>
              </button>

              {timelines.map(t => (
                <button
                  key={t.name}
                  type="button"
                  className={`timelinePickerItem ${activeTimeline === t.name ? 'active' : ''}`}
                  onClick={() => onSelectTimelineFromPicker(t.name)}
                >
                  <md-ripple />
                  <span className="timelinePickerName">
                    {t.name}
                    {t.name === status?.current_timeline ? ' (active in Resolve)' : ''}
                  </span>
                  <span className={`timelinePickerStatus ${t.has_changes ? 'dirty' : ''}`}>
                    {t.has_changes ? 'unsaved' : 'up to date'}
                  </span>
                </button>
              ))}
            </div>

            <div className="modalActions">
              <md-text-button onClick={onCloseTimelinePicker}>Close</md-text-button>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Info Dialog */}
      {infoModal && (
        <motion.div
          key="info-modal"
          className="modalBg"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onCloseInfoModal}
        >
          <motion.div
            className="modal"
            role="dialog"
            aria-modal="true"
            variants={dialogVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            transition={dialogTransition}
            onClick={e => e.stopPropagation()}
          >
            <div className="modalHeader">
              <div className="modalIconBadge primary">
                <Info size={18} weight="duotone" />
              </div>
              <h3>{infoModal.title}</h3>
            </div>
            <p className="modalLead modalPreWrap">{infoModal.body}</p>
            <div className="modalActions">
              <md-filled-button onClick={onCloseInfoModal}>OK</md-filled-button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
