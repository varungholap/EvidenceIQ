import { useState } from 'react'

import {
  UsersRound,
  CalendarDays,
  Target,
  FlaskConical,
  CheckCircle2,
  FileText,
  ArrowRight,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'

import { studies } from '../data/studies'
import { useStudyStore } from '../store/studyStore'

import {
  PageHeading,
  Card,
  MetricCard,
  Notice,
} from '../components/ui/Shared'

export default function StudyConfiguration() {
  const activeStudy = useStudyStore((s) => s.activeStudy)
  const approvedStudies = useStudyStore((s) => s.approvedStudies)
  const approveConfiguration = useStudyStore(
    (s) => s.approveConfiguration,
  )
  const setModule = useStudyStore((s) => s.setModule)

  const [confirmed, setConfirmed] = useState(false)
  const [openDocument, setOpenDocument] = useState<string | null>(null)

  const study = studies.find((s) => s.id === activeStudy)!
  const approved = approvedStudies[activeStudy]
  const isGluco = study.id === 'gluco-x'

  const documents = [
    {
      name: 'Clinical Study Protocol',
      version: study.protocolVersion,
      reference: `${study.studyCode}-PROTOCOL`,
      content: [
        `Study: ${study.studyCode}`,
        `Design: ${study.design}`,
        `Primary endpoint: ${study.endpoint}`,
        `Target visit: Week ${study.targetWeek}`,
        `Randomization: 1:1`,
        `Visit window: ${isGluco ? '±7' : '±14'} days`,
      ],
    },
    {
      name: 'Statistical Analysis Plan',
      version: study.sapVersion,
      reference: `${study.studyCode}-SAP`,
      content: [
        'Primary model: ANCOVA',
        'Outcome: Change from baseline',
        'Covariates: Baseline endpoint and treatment assignment',
        'Analysis population: All randomized participants',
        'Missing outcomes: Multiple imputation under MAR',
        'Sensitivity: Delta-adjusted multiple imputation',
        'Significance level: Two-sided 0.05',
      ],
    },
    {
      name: 'Clinical Analysis Dataset',
      version: study.datasetVersion,
      reference: `${study.studyCode}-DATA`,
      content: [
        `Randomized participants: ${study.participants}`,
        'Synthetic data specification',
        'Participant identifiers',
        'Baseline and follow-up measurements',
        'Medical and medication history',
        'Adverse event records',
        'Participant-level dataset not yet connected',
      ],
    },
  ]

  const estimand = [
    ['Treatment condition', `${study.name} versus placebo`],
    ['Target population', 'All randomized participants'],
    ['Endpoint variable', study.endpoint],
    ['Target assessment', `Week ${study.targetWeek}`],
    ['Measurement unit', study.unit],
    [
      'Intercurrent event strategy',
      'Treatment policy for rescue medication and discontinuation',
    ],
    [
      'Population-level summary',
      'Adjusted between-group difference in mean change',
    ],
  ]

  const rules = [
    {
      category: 'Eligibility',
      rule: 'Age between 18 and 75 years',
      source: 'Protocol §5.1',
    },
    {
      category: 'Eligibility',
      rule: isGluco
        ? 'Baseline HbA1c between 7.0% and 10.5%'
        : 'Baseline BMI ≥ 30 kg/m²',
      source: 'Protocol §5.1',
    },
    {
      category: 'Endpoint',
      rule: study.endpoint,
      source: 'Protocol §8.2',
    },
    {
      category: 'Visit window',
      rule: `Week ${study.targetWeek} ${
        isGluco ? '±7' : '±14'
      } days`,
      source: 'Protocol §8.3',
    },
    {
      category: 'Analysis population',
      rule: 'All randomized participants, as assigned',
      source: 'SAP §4.1',
    },
    {
      category: 'Primary analysis',
      rule: 'ANCOVA adjusted for baseline endpoint',
      source: 'SAP §6.1',
    },
    {
      category: 'Missing data',
      rule: 'Multiple imputation under MAR',
      source: 'SAP §7.1',
    },
    {
      category: 'Sensitivity',
      rule: 'Delta-adjusted multiple imputation',
      source: 'SAP §7.2',
    },
    {
      category: 'Subgroups',
      rule: isGluco
        ? 'Baseline HbA1c severity, age and sex'
        : 'Baseline BMI category, age and sex',
      source: 'SAP §8.1',
    },
    {
      category: 'Inference',
      rule: 'Two-sided alpha = 0.05; 95% confidence intervals',
      source: 'SAP §6.2',
    },
  ]

  const selectedDocument = documents.find(
    (document) => document.name === openDocument,
  )

  return (
    <div className="page-content">
      <PageHeading
        eyebrow="01 / STUDY SETUP"
        title="Study Configuration"
        description="Review the clinical and statistical requirements governing the analysis."
        action={
          <span
            className={`badge ${
              approved ? 'badge-success' : 'badge-warning'
            }`}
          >
            {approved ? 'Approved' : 'Review required'}
          </span>
        }
      />

      <div className="metric-grid">
        <MetricCard
          label="Randomized participants"
          value={study.participants.toLocaleString()}
          detail="1:1 treatment allocation"
          icon={<UsersRound size={20} />}
        />

        <MetricCard
          label="Study phase"
          value={study.phase}
          detail="Randomized controlled trial"
          icon={<FlaskConical size={20} />}
        />

        <MetricCard
          label="Primary assessment"
          value={`Week ${study.targetWeek}`}
          detail="Protocol-defined visit"
          icon={<CalendarDays size={20} />}
        />

        <MetricCard
          label="Primary endpoint"
          value={isGluco ? 'HbA1c' : 'Body weight'}
          detail={study.unit}
          icon={<Target size={20} />}
        />
      </div>

      <Card
        title="Study documents"
        description="Preloaded synthetic source-document excerpts."
      >
        <div className="document-grid">
          {documents.map((document) => (
            <button
              className="document-card"
              key={document.name}
              onClick={() => setOpenDocument(document.name)}
            >
              <FileText size={25} color="#087f8c" />

              <div>
                <strong>{document.name}</strong>
                <p>Version {document.version}</p>
                <small>{document.reference}</small>
              </div>

              <span className="document-link">View →</span>
            </button>
          ))}
        </div>
      </Card>

      {selectedDocument && (
        <Card
          title={selectedDocument.name}
          description={`Synthetic document excerpt · Version ${selectedDocument.version}`}
        >
          <div className="document-preview">
            {selectedDocument.content.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>

          <button
            className="btn-secondary"
            onClick={() => setOpenDocument(null)}
          >
            Close document
          </button>
        </Card>
      )}

      <Card
        title="Primary estimand"
        description="Defines the clinical treatment effect the analysis intends to estimate."
      >
        <div className="definition-grid">
          {estimand.map(([label, value]) => (
            <div className="definition-item" key={label}>
              <span>{label}</span>
              <strong>{value}</strong>
            </div>
          ))}
        </div>
      </Card>

      <Card
        title="Extracted clinical and statistical requirements"
        description="Review the proposed structured interpretation before approving the configuration."
      >
        <div className="ai-label">
          <Sparkles size={15} />
          Simulated AI-assisted document interpretation
        </div>

        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Extracted requirement</th>
                <th>Source reference</th>
                <th>Review status</th>
              </tr>
            </thead>

            <tbody>
              {rules.map((rule) => (
                <tr key={rule.source + rule.category + rule.rule}>
                  <td>{rule.category}</td>
                  <td>{rule.rule}</td>
                  <td>
                    <code>{rule.source}</code>
                  </td>
                  <td>
                    <span
                      className={`badge ${
                        approved
                          ? 'badge-success'
                          : 'badge-neutral'
                      }`}
                    >
                      {approved ? 'Approved' : 'Pending'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card title="Human review and authorization">
        {approved ? (
          <>
            <Notice title="Study configuration approved" tone="success">
              The synthetic clinical requirements have been accepted.
              Proceed to data integrity assessment.
            </Notice>

            <button
              className="btn-primary"
              onClick={() => setModule('integrity')}
            >
              Continue to Data Integrity
              <ArrowRight size={17} />
            </button>
          </>
        ) : (
          <>
            <Notice title="Expert review required" tone="warning">
              EvidenceIQ does not independently authorize statistical
              methods or clinical assumptions. Review the proposed
              requirements before proceeding.
            </Notice>

            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={confirmed}
                onChange={(e) => setConfirmed(e.target.checked)}
              />

              <span>
                I have reviewed the synthetic protocol and SAP
                requirements, including the estimand, analysis
                population, endpoint and missing-data strategy.
              </span>
            </label>

            <button
              className="btn-primary"
              disabled={!confirmed}
              onClick={approveConfiguration}
            >
              <ShieldCheck size={18} />
              Approve study configuration
            </button>
          </>
        )}
      </Card>

      <div className="page-disclaimer">
        <CheckCircle2 size={15} />
        Stage 1 demonstration. All study documents and clinical
        requirements are fictional. No live LLM extraction has been
        performed.
      </div>
    </div>
  )
}