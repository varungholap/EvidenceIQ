import EvidenceInterpretation from '../components/evidence/EvidenceInterpretation'
import { useState } from 'react'

import {
  TrendingDown,
  UsersRound,
  Target,
  ShieldCheck,
  ArrowRight,
  AlertTriangle,
  BarChart3,
} from 'lucide-react'

import {
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'

import { studies } from '../data/studies'
import { analysisFixtures } from '../data/analysis'
import { useStudyStore } from '../store/studyStore'

import ForestPlot from '../components/charts/ForestPlot'

import {
  PageHeading,
  Card,
  MetricCard,
  Notice,
} from '../components/ui/Shared'

type AnalysisTab =
  | 'overall'
  | 'comparison'
  | 'subgroups'
  | 'sensitivity'

const tabs: {
  id: AnalysisTab
  label: string
}[] = [
  { id: 'overall', label: 'Overall efficacy' },
  { id: 'comparison', label: 'Reconciliation impact' },
  { id: 'subgroups', label: 'Subgroup analysis' },
  { id: 'sensitivity', label: 'Sensitivity analysis' },
]

export default function ClinicalAnalysis() {
  const activeStudy = useStudyStore((s) => s.activeStudy)
  const configurationApproved = useStudyStore(
    (s) => s.approvedStudies[s.activeStudy],
  )
  const studyValidated = useStudyStore(
    (s) => s.validatedStudies[s.activeStudy],
  )

  const readiness = useStudyStore(
    (s) => s.getReadiness(s.activeStudy),
  )

  const discrepancies = useStudyStore(
    (s) => s.discrepancies,
  )

  const setModule = useStudyStore((s) => s.setModule)

  const [tab, setTab] =
    useState<AnalysisTab>('overall')

  const [subgroupFilter, setSubgroupFilter] =
    useState('prespecified')


  const study = studies.find(
    (item) => item.id === activeStudy,
  )!

  const data = analysisFixtures[activeStudy]

  const canProceed =
    readiness === 'ready' ||
    readiness === 'qualified'

  const studyDiscrepancies = discrepancies.filter(
    (item) => item.studyId === activeStudy,
  )

  const effect = data.reviewed

  const missingRate =
    ((data.randomized - data.observed) /
      data.randomized) *
    100

  const change =
    data.reviewed.estimate -
    data.original.estimate

  const selectedSubgroups = data.subgroups.filter(
    (item) =>
      subgroupFilter === 'all' ||
      (subgroupFilter === 'prespecified' &&
        item.prespecified) ||
      (subgroupFilter === 'exploratory' &&
        !item.prespecified),
  )

  const unresolvedMaterialCount = studyDiscrepancies.filter(
    (item) => item.severity === 'high' && item.status !== 'approved',
  ).length

  if (!canProceed) {
    const checkpoints = [
      {
        label: 'Study configuration',
        detail: configurationApproved ? 'Completed' : 'Approval required',
        complete: configurationApproved,
        icon: ShieldCheck,
      },
      {
        label: 'Material discrepancy review',
        detail: `${unresolvedMaterialCount} unresolved material issues`,
        complete: unresolvedMaterialCount === 0,
        icon: AlertTriangle,
      },
      {
        label: 'Readiness re-evaluation',
        detail: studyValidated ? 'Rules evaluated' : 'Revalidation required',
        complete: studyValidated,
        icon: BarChart3,
      },
    ]

    return (
      <div className="page-content">
        <PageHeading
          eyebrow="03 / STATISTICAL REVIEW"
          title="Clinical Analysis"
          description="Review overall efficacy, subgroup effects and statistical robustness."
        />
        <Notice title="Analysis review is blocked" tone="warning">
          Complete the study configuration, review material discrepancies
          and revalidate the study before accessing the reviewed demonstration results.
        </Notice>
        <Card title="Required upstream actions">
          <div className="feature-grid">
            {checkpoints.map(({ label, detail, complete, icon: Icon }) => (
              <div className="feature-item" key={label}>
                <Icon size={18} />
                <div>
                  <strong>{label}</strong>
                  <div className="muted-text">{detail}</div>
                </div>
                <span className={`badge ${complete ? 'badge-success' : 'badge-warning'}`}>
                  {complete ? 'Complete' : 'Pending'}
                </span>
              </div>
            ))}
          </div>
          <div className="inline-actions">
            <button className="btn-primary" onClick={() => setModule('integrity')}>
              Return to Data Integrity
            </button>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="page-content">
      <PageHeading
        eyebrow="03 / STATISTICAL REVIEW"
        title="Clinical Analysis"
        description="Evaluate treatment effects, reconciliation impact, subgroup consistency and sensitivity to analytical assumptions."
        action={
          <span className="badge badge-warning">
            Illustrative statistical results
          </span>
        }
      />

      <Notice
        title="Stage 1 statistical demonstration"
        tone="info"
      >
        All numerical results are predefined synthetic
        examples. Review decisions unlock the demonstration;
        they do not trigger a statistical computation.
      </Notice>

      <div className="metric-grid">
        <MetricCard
          label="Adjusted treatment difference"
          value={effect.estimate.toFixed(2)}
          detail={data.unit}
          icon={<TrendingDown size={20} />}
        />

        <MetricCard
          label="95% confidence interval"
          value={`${effect.lower.toFixed(2)} to ${effect.upper.toFixed(2)}`}
          detail="Illustrative adjusted estimate"
          icon={<BarChart3 size={20} />}
        />

        <MetricCard
          label="Randomized population"
          value={data.randomized}
          detail={`${data.observed} observed endpoint measurements`}
          icon={<UsersRound size={20} />}
        />

        <MetricCard
          label="Missing endpoint rate"
          value={`${missingRate.toFixed(1)}%`}
          detail="Requires missing-data assessment"
          icon={<Target size={20} />}
        />
      </div>

      <div className="analysis-tabs no-print">
        {tabs.map((item) => (
          <button
            key={item.id}
            className={`analysis-tab ${
              tab === item.id ? 'selected' : ''
            }`}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'overall' && (
        <>
          <Card
            title="Longitudinal treatment response"
            description={`Illustrative endpoint change from baseline across scheduled assessments.`}
          >
            <div className="chart-wrapper">
              <ResponsiveContainer
                width="100%"
                height={320}
              >
                <LineChart data={data.longitudinal}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#e2e8f0"
                  />

                  <XAxis
                    dataKey="week"
                    tickFormatter={(week) => `W${week}`}
                    fontSize={12}
                  />

                  <YAxis fontSize={12} />

                  <Tooltip
                    labelFormatter={(week) =>
                      `Week ${week}`
                    }
                  />

                  <Legend />

                  <Line
                    type="linear"
                    dataKey="treatment"
                    name={study.name}
                    stroke="#087f8c"
                    strokeWidth={3}
                    dot={{ r: 4 }}
                  />

                  <Line
                    type="linear"
                    dataKey="placebo"
                    name="Placebo"
                    stroke="#94a3b8"
                    strokeWidth={2}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <p className="muted-text">
              Descriptive trajectories are illustrative and
              are not adjusted model estimates.
            </p>
          </Card>

          <Card
            title="Primary treatment effect"
            description="Adjusted between-group difference in mean change from baseline."
          >
            <ForestPlot
              rows={[
                {
                  label: 'Overall treatment effect',
                  detail: `Randomized N = ${data.randomized}`,
                  ...effect,
                },
              ]}
              unit={data.unit}
              threshold={data.threshold}
            />

            <div className="definition-grid">
              {[
                ['Statistical model', 'ANCOVA'],
                ['Adjustment', 'Baseline endpoint'],
                [
                  'Missing-data strategy',
                  'Multiple imputation under MAR',
                ],
                [
                  'Analysis population',
                  'All randomized participants',
                ],
                [
                  'Illustrative clinical threshold',
                  `${data.threshold} ${data.unit}`,
                ],
                [
                  'Primary assessment',
                  `Week ${study.targetWeek}`,
                ],
              ].map(([label, value]) => (
                <div
                  className="definition-item"
                  key={label}
                >
                  <span>{label}</span>
                  <strong>{value}</strong>
                </div>
              ))}
            </div>
          </Card>
        </>
      )}

      {tab === 'comparison' && (
        <>
          <Card
            title="Before-and-after reconciliation"
            description="Illustrates how approved discrepancy handling could influence the estimated treatment effect."
          >
            <ForestPlot
              rows={[
                {
                  label: 'Original dataset scenario',
                  ...data.original,
                },
                {
                  label: 'Reviewed dataset scenario',
                  ...data.reviewed,
                },
              ]}
              unit={data.unit}
              threshold={data.threshold}
            />

            <div className="comparison-grid">
              <div className="comparison-box comparison-original">
                <span>Original estimate</span>
                <strong>
                  {data.original.estimate.toFixed(2)}
                </strong>
              </div>

              <div className="comparison-box comparison-expected">
                <span>Reviewed estimate</span>
                <strong>
                  {data.reviewed.estimate.toFixed(2)}
                </strong>
              </div>
            </div>

            <div className="analysis-summary">
              <strong>
                Illustrative change: {change.toFixed(2)}{' '}
                {data.unit}
              </strong>

              <p>
                Both scenarios favor treatment. The
                difference demonstrates why analytical
                conclusions should be reassessed following
                data reconciliation.
              </p>
            </div>
          </Card>

          <Card
            title="Discrepancy-to-analysis traceability"
            description="Links proposed handling and recorded review status to potentially affected analytical outputs."
          >
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Discrepancy</th>
                    <th>Proposed handling</th>
                    <th>Potential impact</th>
                    <th>Review status</th>
                  </tr>
                </thead>

                <tbody>
                  {studyDiscrepancies.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <code>{item.id}</code>
                        <div>{item.title}</div>
                      </td>

                      <td>{item.proposedAction}</td>

                      <td>
                        {item.affectedAnalyses.join('; ')}
                      </td>

                      <td>
                        <span className={`badge ${item.status === 'approved' ? 'badge-success' : 'badge-warning'}`}>
                          {item.status === 'approved' ? 'Action approved' : item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="muted-text">
              Individual numerical contributions are not
              calculated in this prototype. The aggregate
              comparison is an illustrative scenario.
            </p>
          </Card>
        </>
      )}

      {tab === 'subgroups' && (
        <>
          <Card
            title="Treatment effect by subgroup"
            description="Evaluate heterogeneity without confusing within-subgroup significance with evidence of interaction."
          >
            <div className="table-toolbar">
              <span className="badge badge-neutral">
                95% confidence intervals
              </span>

              <select
                className="filter-select"
                aria-label="Subgroup classification"
                value={subgroupFilter}
                onChange={(e) =>
                  setSubgroupFilter(e.target.value)
                }
              >
                <option value="prespecified">
                  Prespecified subgroups
                </option>

                <option value="exploratory">
                  Exploratory subgroups
                </option>

                <option value="all">
                  All subgroups
                </option>
              </select>
            </div>

            {selectedSubgroups.length > 0 ? (
              <ForestPlot
                rows={[
                  {
                    label: 'Overall population',
                    ...effect,
                  },
                  ...selectedSubgroups.map((item) => ({
                    label: item.label,
                    estimate: item.estimate,
                    lower: item.lower,
                    upper: item.upper,
                    detail: `${item.category} · N=${item.n}`,
                  })),
                ]}
                unit={data.unit}
                threshold={data.threshold}
              />
            ) : (
              <Notice title="No exploratory results">
                This synthetic study does not include
                exploratory subgroup fixtures.
              </Notice>
            )}
          </Card>

          <Card
            title="Subgroup interaction assessment"
            description="Interaction p-values assess evidence of differential treatment effects between subgroup categories."
          >
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Subgroup</th>
                    <th>Randomized N</th>
                    <th>Effect</th>
                    <th>95% CI</th>
                    <th>Interaction p</th>
                    <th>Classification</th>
                  </tr>
                </thead>

                <tbody>
                  {selectedSubgroups.map((item) => (
                    <tr key={item.label}>
                      <td>{item.label}</td>
                      <td>{item.n}</td>
                      <td>{item.estimate.toFixed(2)}</td>
                      <td>
                        {item.lower.toFixed(2)} to{' '}
                        {item.upper.toFixed(2)}
                      </td>
                      <td>
                        {item.interactionP?.toFixed(2) ??
                          'Not available'}
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            item.prespecified
                              ? 'badge-neutral'
                              : 'badge-warning'
                          }`}
                        >
                          {item.prespecified
                            ? 'Prespecified'
                            : 'Exploratory'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Notice
            title="Subgroup interpretation safeguard"
            tone="warning"
          >
            A larger estimated effect in one subgroup does
            not establish that the subgroup responds
            differently. Interaction testing, multiplicity,
            sample size, clinical plausibility and external
            validation must be considered. These illustrative
            results do not establish a confirmatory subgroup
            benefit.
          </Notice>
        </>
      )}

      {tab === 'sensitivity' && (
        <>
          <Card
            title="Robustness across analytical assumptions"
            description="Compare the primary analysis with alternative missing-data and study-specific handling assumptions."
          >
            <ForestPlot
              rows={data.sensitivity.map((item) => ({
                label: item.method,
                estimate: item.estimate,
                lower: item.lower,
                upper: item.upper,
              }))}
              unit={data.unit}
              threshold={data.threshold}
            />
          </Card>

          <Card title="Sensitivity analysis results">
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Method</th>
                    <th>Assumption</th>
                    <th>Estimate</th>
                    <th>95% CI</th>
                    <th>Clinical threshold</th>
                  </tr>
                </thead>

                <tbody>
                  {data.sensitivity.map((item) => (
                    <tr key={item.method}>
                      <td>
                        <strong>{item.method}</strong>
                      </td>

                      <td>{item.assumption}</td>

                      <td>{item.estimate.toFixed(2)}</td>

                      <td>
                        {item.lower.toFixed(2)} to{' '}
                        {item.upper.toFixed(2)}
                      </td>

                      <td>
                        <span
                          className={`badge ${
                            item.upper <= -data.threshold
                              ? 'badge-success'
                              : 'badge-warning'
                          }`}
                        >
                          {item.upper <= -data.threshold
                            ? 'Entire CI favors benefit beyond threshold'
                            : 'Threshold uncertain'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Notice
            title="Robustness does not eliminate uncertainty"
            tone="warning"
          >
            The illustrative estimates consistently favor
            treatment, but clinical relevance is less certain
            under some alternative assumptions. Missingness
            mechanisms cannot be established solely from
            observed data.
          </Notice>
        </>
      )}

      <EvidenceInterpretation scope="clinical" />

      <div className="page-actions">
        <button
          className="btn-secondary"
          onClick={() => setModule('integrity')}
        >
          Back to Data Integrity
        </button>

        <button
          className="btn-primary"
          onClick={() => setModule('population')}
        >
          Continue to Population Assessment
          <ArrowRight size={17} />
        </button>
      </div>

      <div className="page-disclaimer">
        <ShieldCheck size={15} />
        Stage 1 prototype. No statistical model has been
        executed. All numerical results and AI interpretations
        are illustrative.
      </div>
    </div>
  )
}