import { useState } from 'react'

import {
  ShieldCheck,
  AlertTriangle,
  ClipboardCheck,
  Database,
  ArrowRight,
  RefreshCw,
  Search,
  Sparkles,
  X,
  History,
  FileText,
  CheckCircle2,
} from 'lucide-react'

import { studies } from '../data/studies'
import { useStudyStore } from '../store/studyStore'

import type {
  Discrepancy,
  ReviewStatus,
} from '../types/clinical'

import {
  PageHeading,
  Card,
  MetricCard,
  Notice,
} from '../components/ui/Shared'

const statusLabels: Record<ReviewStatus, string> = {
  pending: 'Pending review',
  approved: 'Action approved',
  retained: 'Retained',
  unresolved: 'Investigation required',
}

const typeLabels = {
  missing_endpoint: 'Missing endpoint',
  incorrect_subgroup: 'Subgroup classification',
  inconsistent_units: 'Unit inconsistency',
  visit_window: 'Visit-window deviation',
}

function InvestigationPanel({
  item,
  approved,
  onClose,
}: {
  item: Discrepancy
  approved: boolean
  onClose: () => void
}) {
  const reviewDiscrepancy = useStudyStore(
    (s) => s.reviewDiscrepancy,
  )

  const [decision, setDecision] =
    useState<ReviewStatus>('approved')

  const [rationale, setRationale] = useState('')

  const [confirmed, setConfirmed] = useState(false)

  const potentialCause =
    item.id === 'GLX-D003'
      ? 'A verified source measurement was omitted during dataset transfer.'
      : item.type === 'missing_endpoint'
        ? 'The endpoint may not have been collected. The missingness mechanism cannot be established from this record alone.'
        : item.type === 'incorrect_subgroup'
          ? 'A derived subgroup label conflicts with the baseline measurement.'
          : item.type === 'inconsistent_units'
            ? 'Source measurement units differ from the analysis dataset specification.'
            : 'The assessment occurred outside the protocol-defined target visit window.'

  return (
    <div
      className="investigation-overlay"
      onClick={onClose}
    >
      <section
        className="investigation-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Discrepancy investigation"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="investigation-header">
          <div>
            <div className="eyebrow">
              DISCREPANCY INVESTIGATION
            </div>

            <h2>{item.id}</h2>
            <p>{item.participantId}</p>
          </div>

          <button
            className="icon-button"
            aria-label="Close investigation"
            onClick={onClose}
          >
            <X size={21} />
          </button>
        </div>

        <div className="investigation-body">
          <div>
            <span className="badge badge-danger">
              Material discrepancy
            </span>

            <h3 className="investigation-title">
              {item.title}
            </h3>

            <p className="muted-text">
              {typeLabels[item.type]}
            </p>
          </div>

          <Card title="Source observation">
            <div className="comparison-grid">
              <div className="comparison-box comparison-original">
                <span>Original record</span>
                <strong>{item.originalValue}</strong>
              </div>

              <div className="comparison-box comparison-expected">
                <span>Expected value or requirement</span>
                <strong>{item.expectedValue}</strong>
              </div>
            </div>

            <div className="source-reference">
              <FileText size={16} />
              {item.sourceReference}
            </div>
          </Card>

          <Card title="Potential root cause">
            <div className="ai-label">
              <Sparkles size={15} />
              Simulated AI investigation
            </div>

            <p className="body-text">{potentialCause}</p>
          </Card>

          <Card title="Potential analytical impact">
            <div className="impact-list">
              {item.affectedAnalyses.map((analysis) => (
                <div className="impact-item" key={analysis}>
                  <AlertTriangle size={16} />
                  {analysis}
                </div>
              ))}
            </div>

            {item.type === 'incorrect_subgroup' && (
              <Notice title="Scope of impact">
                A subgroup label correction does not change the
                overall treatment estimate when that label is not
                used in the primary model or population definition.
              </Notice>
            )}

            <p className="muted-text">
              Impact pathways are illustrative. Numerical effects
              require participant-level statistical analysis.
            </p>
          </Card>

          <Card title="Proposed handling">
            <p className="body-text">
              {item.proposedAction}
            </p>
          </Card>

          <Card title="Human review decision">
            {!approved && (
              <Notice
                title="Configuration approval required"
                tone="warning"
              >
                Approve the study configuration before recording
                discrepancy decisions.
              </Notice>
            )}

            <div className="form-field">
              <label htmlFor="review-decision">
                Review decision
              </label>

              <select
                id="review-decision"
                value={decision}
                onChange={(e) =>
                  setDecision(e.target.value as ReviewStatus)
                }
              >
                <option value="approved">
                  Approve proposed handling
                </option>

                <option value="retained">
                  Retain original — impact unresolved
                </option>

                <option value="unresolved">
                  Request further investigation
                </option>
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="review-rationale">
                Decision rationale
              </label>

              <textarea
                id="review-rationale"
                rows={4}
                placeholder="Document the evidence and reasoning supporting your decision..."
                value={rationale}
                onChange={(e) =>
                  setRationale(e.target.value)
                }
              />

              <button
                className="text-button"
                onClick={() =>
                  setRationale(
                    decision === 'approved'
                      ? `Reviewed ${item.sourceReference}. ${item.proposedAction}`
                      : 'Additional source verification and analytical impact assessment are required.',
                  )
                }
              >
                Insert draft rationale
              </button>
            </div>

            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={confirmed}
                onChange={(e) =>
                  setConfirmed(e.target.checked)
                }
              />

              <span>
                I have reviewed the available synthetic evidence
                and accept responsibility for this decision.
              </span>
            </label>

            <button
              className="btn-primary"
              disabled={
                !approved ||
                !confirmed ||
                !rationale.trim()
              }
              onClick={() => {
                reviewDiscrepancy(
                  item.id,
                  decision,
                  rationale,
                )

                onClose()
              }}
            >
              <CheckCircle2 size={17} />
              Record review decision
            </button>
          </Card>
        </div>
      </section>
    </div>
  )
}

export default function DataIntegrity() {
  const activeStudy = useStudyStore((s) => s.activeStudy)

  const approvedStudies = useStudyStore(
    (s) => s.approvedStudies,
  )

  const allDiscrepancies = useStudyStore(
    (s) => s.discrepancies,
  )

  const validatedStudies = useStudyStore(
    (s) => s.validatedStudies,
  )

  const readiness = useStudyStore(
    (s) => s.getReadiness(s.activeStudy),
  )

  const revalidateStudy = useStudyStore(
    (s) => s.revalidateStudy,
  )

  const auditLog = useStudyStore((s) => s.auditLog)
  const setModule = useStudyStore((s) => s.setModule)

  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')

  const [selectedId, setSelectedId] =
    useState<string | null>(null)

  const study = studies.find(
    (item) => item.id === activeStudy,
  )!

  const approved = approvedStudies[activeStudy]

  const records = allDiscrepancies.filter(
    (item) => item.studyId === activeStudy,
  )

  const pending = records.filter(
    (item) => item.status !== 'approved',
  )

  const resolved = records.filter(
    (item) => item.status === 'approved',
  )

  const material = pending.filter(
    (item) => item.severity === 'high',
  )

  const filtered = records.filter((item) => {
    const matchesSearch = [
      item.id,
      item.participantId,
      item.title,
      typeLabels[item.type],
    ]
      .join(' ')
      .toLowerCase()
      .includes(search.toLowerCase())

    const matchesFilter =
      filter === 'all' ||
      (filter === 'pending' && item.status !== 'approved') ||
      (filter === 'approved' && item.status === 'approved')

    return matchesSearch && matchesFilter
  })

  const selected = records.find(
    (item) => item.id === selectedId,
  )

  const history = auditLog.filter(
    (entry) => entry.studyId === activeStudy,
  )

  const canProceed =
    readiness === 'ready' ||
    readiness === 'qualified'

  const readinessText = {
    blocked: 'Analysis blocked',
    pending: 'Revalidation required',
    qualified: 'Ready with qualifications',
    ready: 'Ready for analysis',
  }[readiness]

  return (
    <div className="page-content">
      <PageHeading
        eyebrow="02 / DATA REVIEW"
        title="Data Integrity"
        description="Investigate discrepancies, assess their analytical consequences and document expert-approved handling."
        action={
          <span
            className={`badge ${
              readiness === 'blocked'
                ? 'badge-danger'
                : readiness === 'ready'
                  ? 'badge-success'
                  : 'badge-warning'
            }`}
          >
            {readinessText}
          </span>
        }
      />

      <div className="metric-grid">
        <MetricCard
          label="Randomized participants"
          value={study.participants.toLocaleString()}
          detail="Synthetic study population"
          icon={<Database size={20} />}
        />

        <MetricCard
          label="Seeded discrepancies"
          value={records.length}
          detail="Preloaded demonstration cases"
          icon={<AlertTriangle size={20} />}
        />

        <MetricCard
          label="Material issues unresolved"
          value={material.length}
          detail="Require expert review"
          icon={<ShieldCheck size={20} />}
        />

        <MetricCard
          label="Approved handling decisions"
          value={`${resolved.length}/${records.length}`}
          detail="Human-reviewed actions"
          icon={<ClipboardCheck size={20} />}
        />
      </div>

      <Card
        title="Analysis readiness"
        description="Rule-based assessment of current review decisions."
      >
        <div className="readiness-steps">
          <div
            className={`readiness-step ${
              approved ? 'step-complete' : ''
            }`}
          >
            <CheckCircle2 size={21} />
            <strong>Study configuration</strong>
            <span>
              {approved ? 'Approved' : 'Pending'}
            </span>
          </div>

          <div
            className={`readiness-step ${
              material.length === 0 ? 'step-complete' : ''
            }`}
          >
            <ClipboardCheck size={21} />
            <strong>Material issue review</strong>
            <span>
              {material.length} unresolved
            </span>
          </div>

          <div
            className={`readiness-step ${
              validatedStudies[activeStudy] && canProceed
                ? 'step-complete'
                : ''
            }`}
          >
            <RefreshCw size={21} />
            <strong>Revalidation</strong>
            <span>
              {validatedStudies[activeStudy]
                ? 'Rules evaluated'
                : 'Required'}
            </span>
          </div>

          <div
            className={`readiness-step ${
              canProceed ? 'step-complete' : ''
            }`}
          >
            <ShieldCheck size={21} />
            <strong>Analysis readiness</strong>
            <span>{readinessText}</span>
          </div>
        </div>

        <Notice
          title={readinessText}
          tone={
            readiness === 'ready'
              ? 'success'
              : 'warning'
          }
        >
          {!approved
            ? 'Approve the study configuration before reviewing discrepancies.'
            : readiness === 'blocked'
              ? 'Material discrepancies remain unresolved. Affected analyses must not be treated as verified.'
              : readiness === 'pending'
                ? 'Review decisions have changed. Re-evaluate readiness before continuing.'
                : readiness === 'qualified'
                  ? 'Review decisions are complete. Missing outcomes or protocol deviations still require the approved statistical handling and sensitivity assessment.'
                  : 'All seeded discrepancy handling decisions have been reviewed and readiness rules evaluated.'}
        </Notice>

        <div className="inline-actions">
          {!approved && (
            <button
              className="btn-secondary"
              onClick={() => setModule('configuration')}
            >
              Review configuration
            </button>
          )}

          <button
            className="btn-primary"
            disabled={!approved}
            onClick={revalidateStudy}
          >
            <RefreshCw size={16} />
            Revalidate study
          </button>
        </div>
      </Card>

      <Card
        title="Discrepancy review queue"
        description="Select a discrepancy to inspect its source evidence, proposed handling and affected analyses."
      >
        <div className="table-toolbar">
          <div className="search-box">
            <Search size={17} />

            <input
              aria-label="Search discrepancies"
              placeholder="Search discrepancies..."
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
            />
          </div>

          <select
            className="filter-select"
            aria-label="Filter review status"
            value={filter}
            onChange={(e) =>
              setFilter(e.target.value)
            }
          >
            <option value="all">All discrepancies</option>
            <option value="pending">Unresolved</option>
            <option value="approved">Approved handling</option>
          </select>
        </div>

        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Discrepancy ID</th>
                <th>Participant</th>
                <th>Issue</th>
                <th>Materiality</th>
                <th>Affected analyses</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map((item) => (
                <tr key={item.id}>
                  <td>
                    <code>{item.id}</code>
                  </td>

                  <td>{item.participantId}</td>

                  <td>
                    <strong>{item.title}</strong>

                    <div className="muted-text">
                      {typeLabels[item.type]}
                    </div>
                  </td>

                  <td>
                    <span className="badge badge-danger">
                      {item.severity}
                    </span>
                  </td>

                  <td>
                    {item.affectedAnalyses.map((analysis) => (
                      <div key={analysis}>{analysis}</div>
                    ))}
                  </td>

                  <td>
                    <span
                      className={`badge ${
                        item.status === 'approved'
                          ? 'badge-success'
                          : 'badge-warning'
                      }`}
                    >
                      {statusLabels[item.status]}
                    </span>
                  </td>

                  <td>
                    <button
                      className="btn-secondary"
                      onClick={() =>
                        setSelectedId(item.id)
                      }
                    >
                      Investigate
                    </button>
                  </td>
                </tr>
              ))}

              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7}>
                    No matching discrepancies.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Card
        title="Analytical impact map"
        description="Distinguishes overall efficacy risks from subgroup-specific and sensitivity-analysis risks."
      >
        <div className="impact-map">
          {[
            {
              title: 'Overall treatment effect',
              match: 'Overall treatment effect',
            },
            {
              title: 'Subgroup reliability',
              match: 'subgroup',
            },
            {
              title: 'Sensitivity analyses',
              match: 'sensitivity',
            },
          ].map((category) => {
            const affected = records.filter((item) =>
              item.affectedAnalyses.some((analysis) =>
                analysis.toLowerCase().includes(
                  category.match.toLowerCase(),
                ),
              ),
            )

            const unresolved = affected.filter(
              (item) => item.status !== 'approved',
            ).length

            return (
              <div className="impact-map-card" key={category.title}>
                <strong>{category.title}</strong>

                <div className="impact-count">
                  {affected.length}
                </div>

                <p>Potentially relevant discrepancies</p>

                <span
                  className={`badge ${
                    unresolved
                      ? 'badge-warning'
                      : 'badge-success'
                  }`}
                >
                  {unresolved
                    ? `${unresolved} unresolved`
                    : 'Review complete'}
                </span>
              </div>
            )
          })}
        </div>
      </Card>

      <Card
        title="Review audit trail"
        description="Original observations and review decisions remain traceable."
      >
        {history.length === 0 ? (
          <p className="muted-text">
            No review decisions recorded.
          </p>
        ) : (
          history.slice().reverse().map((entry) => (
            <div className="timeline-entry" key={entry.id}>
              <div className="timeline-icon">
                <History size={16} />
              </div>

              <div>
                <strong>{entry.action}</strong>
                <p>{entry.details}</p>
                <small>
                  {new Date(entry.timestamp).toLocaleString()}
                </small>
              </div>
            </div>
          ))
        )}
      </Card>

      <div className="page-actions">
        <button
          className="btn-secondary"
          onClick={() => setModule('configuration')}
        >
          Back to configuration
        </button>

        <button
          className="btn-primary"
          disabled={!canProceed}
          onClick={() => setModule('analysis')}
        >
          Continue to Clinical Analysis
          <ArrowRight size={17} />
        </button>
      </div>

      <div className="page-disclaimer">
        <CheckCircle2 size={15} />
        Synthetic demonstration. Discrepancies are preloaded,
        not detected by a live validation engine. Readiness
        reflects review decisions, not statistical verification.
      </div>

      {selected && (
        <InvestigationPanel
          key={selected.id}
          item={selected}
          approved={approved}
          onClose={() => setSelectedId(null)}
        />
      )}
    </div>
  )
}