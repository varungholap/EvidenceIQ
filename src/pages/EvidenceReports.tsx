import { useState } from 'react'

import {
  FileText,
  ClipboardCheck,
  BarChart3,
  UsersRound,
  Calculator,
  Files,
  Download,
  Printer,
  ShieldCheck,
  Database,
  GitBranch,
  ArrowRight,
  Sparkles,
  Clock,
} from 'lucide-react'

import { studies } from '../data/studies'
import { useStudyStore } from '../store/studyStore'

import {
  reportTypes,
  generateEvidenceReport,
  downloadReport,
  readSavedScenario,
} from '../services/reportService'

import type {
  ReportType,
  EvidenceReport,
} from '../services/reportService'

import {
  PageHeading,
  Card,
  MetricCard,
  Notice,
} from '../components/ui/Shared'

const reportIcons = {
  executive: FileText,
  integrity: ClipboardCheck,
  statistical: BarChart3,
  population: UsersRound,
  outlook: Calculator,
  complete: Files,
}

export default function EvidenceReports() {
  const activeStudy = useStudyStore((s) => s.activeStudy)
  const setModule = useStudyStore((s) => s.setModule)

  const approvedStudies = useStudyStore(
    (s) => s.approvedStudies,
  )

  const validatedStudies = useStudyStore(
    (s) => s.validatedStudies,
  )

  const discrepancies = useStudyStore(
    (s) => s.discrepancies,
  )

  const auditLog = useStudyStore((s) => s.auditLog)

  const readiness = useStudyStore(
    (s) => s.getReadiness(s.activeStudy),
  )

  const addAuditEntry = useStudyStore(
    (s) => s.addAuditEntry,
  )

  const resetWorkspace = useStudyStore((s) => s.resetWorkspace)

  const [selectedType, setSelectedType] =
    useState<ReportType>('executive')

  const [report, setReport] =
    useState<EvidenceReport | null>(null)

  const study = studies.find(
    (item) => item.id === activeStudy,
  )!

  const records = discrepancies.filter(
    (item) => item.studyId === activeStudy,
  )

  const history = auditLog.filter(
    (item) => item.studyId === activeStudy,
  )

  const approved = records.filter(
    (item) => item.status === 'approved',
  ).length

  const scenario = readSavedScenario(activeStudy)

  const canProceed =
    readiness === 'ready' ||
    readiness === 'qualified'

  const readinessLabel = {
    blocked: 'Blocked',
    pending: 'Revalidation required',
    qualified: 'Qualified',
    ready: 'Ready',
  }[readiness]

  function generateReport() {
    const nextReport = generateEvidenceReport({
      type: selectedType,
      studyId: activeStudy,
      readiness,
      discrepancies,
      auditLog,
      validated: validatedStudies[activeStudy],
    })

    setReport(nextReport)

    addAuditEntry({
      id: crypto.randomUUID(),
      timestamp: nextReport.generatedAt,
      studyId: activeStudy,
      action: 'Evidence report generated',
      details:
        `${nextReport.title}; report ID=${nextReport.id}; ` +
        `readiness=${readiness}.`,
    })
  }

  return (
    <div className="page-content reports-page">
      <div className="no-print">
        <PageHeading
          eyebrow="06 / EVIDENCE DOCUMENTATION"
          title="Evidence & Reports"
          description="Generate traceable study reports connecting clinical observations, analytical results, expert review and future trial assumptions."
          action={
            <span className="badge badge-neutral">
              Human-supervised evidence
            </span>
          }
        />
      </div>

      <div className="metric-grid no-print">
        <MetricCard
          label="Study readiness"
          value={readinessLabel}
          detail="Prototype review status"
          icon={<ShieldCheck size={20} />}
        />

        <MetricCard
          label="Discrepancy handling"
          value={`${approved}/${records.length}`}
          detail="Approved review decisions"
          icon={<ClipboardCheck size={20} />}
        />

        <MetricCard
          label="Audit events"
          value={history.length}
          detail="Study-specific history"
          icon={<Clock size={20} />}
        />

        <MetricCard
          label="Planning scenario"
          value={scenario ? 'Saved' : 'Not saved'}
          detail="Future trial assumptions"
          icon={<Calculator size={20} />}
        />
      </div>

      <div className="no-print">
        <Notice
          title={
            canProceed
              ? 'Evidence reporting available'
              : 'Restricted evidence reporting'
          }
          tone={canProceed ? 'info' : 'warning'}
        >
          {canProceed
            ? 'Reports include the reviewed demonstration evidence, documented assumptions and limitations.'
            : 'Data integrity reports remain available. Statistical, population and trial planning conclusions are withheld until readiness requirements are satisfied.'}
        </Notice>
      </div>

      <div className="no-print">
        <Card
          title="Report library"
          description="Select the report appropriate for your review objective."
        >
          <div className="report-grid">
            {reportTypes.map((item) => {
              const Icon = reportIcons[item.id]

              return (
                <button
                  key={item.id}
                  className={`report-option ${
                    selectedType === item.id
                      ? 'report-option-selected'
                      : ''
                  }`}
                  onClick={() => {
                    setSelectedType(item.id)
                    setReport(null)
                  }}
                >
                  <div className="report-option-icon">
                    <Icon size={23} />
                  </div>

                  <h3>{item.title}</h3>

                  <p>{item.description}</p>

                  <span className="report-option-footer">
                    {selectedType === item.id
                      ? 'Selected'
                      : 'Select report'}

                    <ArrowRight size={15} />
                  </span>
                </button>
              )
            })}
          </div>

          <div className="inline-actions">
            <button
              className="btn-primary"
              onClick={generateReport}
            >
              <FileText size={17} />
              Generate selected report
            </button>
          </div>
        </Card>
      </div>

      <div className="no-print">
        <Card
          title="Evidence lineage"
          description="Trace the analytical workflow from study requirements to documented conclusions."
        >
          <div className="lineage-flow">
            {[
              {
                icon: FileText,
                title: 'Protocol and SAP',
                detail: `Protocol ${study.protocolVersion} · SAP ${study.sapVersion}`,
                status: approvedStudies[activeStudy]
                  ? 'Approved'
                  : 'Pending',
                complete: approvedStudies[activeStudy],
                module: 'configuration' as const,
              },
              {
                icon: Database,
                title: 'Synthetic source records',
                detail: `Dataset ${study.datasetVersion}`,
                status: 'Preloaded',
                complete: true,
                module: 'configuration' as const,
              },
              {
                icon: ClipboardCheck,
                title: 'Discrepancy review',
                detail: `${approved}/${records.length} approved`,
                status: approved === records.length
                  ? 'Reviewed'
                  : 'Pending',
                complete: approved === records.length,
                module: 'integrity' as const,
              },
              {
                icon: ShieldCheck,
                title: 'Analysis readiness',
                detail: 'Prototype readiness rules',
                status: readinessLabel,
                complete: canProceed,
                module: 'integrity' as const,
              },
              {
                icon: BarChart3,
                title: 'Statistical evidence',
                detail: 'Illustrative efficacy and sensitivity',
                status: canProceed ? 'Available' : 'Blocked',
                complete: canProceed,
                module: 'analysis' as const,
              },
              {
                icon: UsersRound,
                title: 'Population evidence',
                detail: 'Candidate enrollment strategies',
                status: canProceed ? 'Available' : 'Blocked',
                complete: canProceed,
                module: 'population' as const,
              },
              {
                icon: Calculator,
                title: 'Future trial scenario',
                detail: 'Conditional planning assumptions',
                status: scenario ? 'Saved' : 'Not saved',
                complete: Boolean(scenario) && canProceed,
                module: 'outlook' as const,
              },
            ].map((item) => {
              const Icon = item.icon

              return (
                <button
                  key={item.title}
                  className="lineage-node"
                  onClick={() => setModule(item.module)}
                >
                  <div className="lineage-node-icon">
                    <Icon size={20} />
                  </div>

                  <div className="lineage-node-content">
                    <strong>{item.title}</strong>
                    <span>{item.detail}</span>
                  </div>

                  <span
                    className={`badge ${
                      item.complete
                        ? 'badge-success'
                        : 'badge-warning'
                    }`}
                  >
                    {item.status}
                  </span>

                  <ArrowRight size={15} />
                </button>
              )
            })}
          </div>

          <div className="source-reference">
            <GitBranch size={17} />
            Prototype lineage connects workflow stages and source
            references. Participant-level computational lineage
            is planned for Stage 2.
          </div>
        </Card>
      </div>

      {report && (
        <>
          <div className="no-print">
            <Card
              title="Generated report"
              description="Download or print the current report snapshot."
            >
              <div className="report-export-actions">
                <button
                  className="btn-primary"
                  onClick={() => window.print()}
                >
                  <Printer size={17} />
                  Print / Save as PDF
                </button>

                <button
                  className="btn-secondary"
                  onClick={() =>
                    downloadReport(report, 'markdown')
                  }
                >
                  <Download size={17} />
                  Download Markdown
                </button>

                <button
                  className="btn-secondary"
                  onClick={() =>
                    downloadReport(report, 'json')
                  }
                >
                  <Download size={17} />
                  Download JSON
                </button>
              </div>
            </Card>
          </div>

          <article className="report-document">
            <div className="report-document-header">
              <div className="report-brand">
                <ShieldCheck size={30} />

                <div>
                  <strong>EvidenceIQ</strong>
                  <span>Clinical Evidence Intelligence</span>
                </div>
              </div>

              <span className="badge badge-warning">
                Synthetic demonstration
              </span>
            </div>

            <h1>{report.title}</h1>

            <p className="report-study-title">
              {report.studyName} · {report.studyCode}
            </p>

            <div className="report-metadata">
              <div>
                <span>Generated</span>
                <strong>
                  {new Date(
                    report.generatedAt,
                  ).toLocaleString()}
                </strong>
              </div>

              <div>
                <span>Readiness at generation</span>
                <strong>{report.readiness}</strong>
              </div>

              <div>
                <span>Report ID</span>
                <strong>{report.id}</strong>
              </div>
            </div>

            <div className="report-warning">
              SYNTHETIC DEMONSTRATION — NOT FOR CLINICAL USE
            </div>

            {report.sections.map((section, index) => (
              <section
                className="report-section"
                key={`${section.title}-${index}`}
              >
                <h2>
                  {String(index + 1).padStart(2, '0')}.{' '}
                  {section.title}
                </h2>

                {section.paragraphs?.map((paragraph, i) => (
                  <p key={i}>{paragraph}</p>
                ))}

                {section.table && (
                  <div className="table-container">
                    <table className="data-table report-table">
                      <thead>
                        <tr>
                          {section.table.headers.map((header) => (
                            <th key={header}>{header}</th>
                          ))}
                        </tr>
                      </thead>

                      <tbody>
                        {section.table.rows.map((row, i) => (
                          <tr key={i}>
                            {row.map((cell, j) => (
                              <td key={j}>{cell}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            ))}

            <section className="report-section">
              <h2>Limitations and appropriate use</h2>

              <ul className="report-limitations">
                {report.limitations.map((limitation) => (
                  <li key={limitation}>{limitation}</li>
                ))}
              </ul>
            </section>

            <footer className="report-document-footer">
              <strong>EvidenceIQ · Stage 1 Prototype</strong>

              <span>
                JPM 2027 Clinical Dev Benchmark Challenge
              </span>

              <span>Developed by Varun Gholap</span>
            </footer>
          </article>
        </>
      )}

      <div className="no-print">
        <Card title="Evidence governance">
          <div className="ai-label">
            <Sparkles size={15} />
            Reporting safeguards
          </div>

          <div className="interpretation-box">
            EvidenceIQ separates source observations, expert
            decisions, illustrative statistical findings and
            calculated planning outputs. Generated reports
            preserve these distinctions and explicitly disclose
            the limitations of the prototype.
          </div>

          <div className="inline-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                const confirmed = window.confirm(
                  'Reset all synthetic study review decisions, audit history and saved planning scenarios?',
                )

                if (confirmed) {
                  setReport(null)
                  setSelectedType('executive')
                  resetWorkspace()
                }
              }}
            >
              Reset demonstration workspace
            </button>
          </div>
        </Card>
      </div>

      <div className="page-actions no-print">
        <button
          className="btn-secondary"
          onClick={() => setModule('outlook')}
        >
          Back to Future Trial Outlook
        </button>

        <button
          className="btn-primary"
          onClick={() => setModule('configuration')}
        >
          Return to Study Configuration
        </button>
      </div>
    </div>
  )
}