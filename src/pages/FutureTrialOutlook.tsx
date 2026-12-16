import EvidenceInterpretation from '../components/evidence/EvidenceInterpretation'
import { useState } from 'react'

import {
  ArrowRight,
  Calculator,
  Target,
  UsersRound,
  TrendingUp,
  ShieldCheck,
} from 'lucide-react'

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Legend,
} from 'recharts'

import { populationFixtures } from '../data/populations'
import { analysisFixtures } from '../data/analysis'
import { useStudyStore } from '../store/studyStore'

import {
  calculatePower,
  requiredSampleSize,
} from '../services/simulationService'

import type {
  PowerInputs,
} from '../services/simulationService'

import {
  Card,
  MetricCard,
  Notice,
  PageHeading,
} from '../components/ui/Shared'

export default function FutureTrialOutlook() {
  const activeStudy = useStudyStore((s) => s.activeStudy)
  const setModule = useStudyStore((s) => s.setModule)
  const addAuditEntry = useStudyStore((s) => s.addAuditEntry)

  const readiness = useStudyStore(
    (s) => s.getReadiness(s.activeStudy),
  )

  const population = populationFixtures[activeStudy]
  const analysis = analysisFixtures[activeStudy]

  const [candidateId, setCandidateId] = useState(() => {
    const stored = sessionStorage.getItem(
      `evidenceiq-candidate-${activeStudy}`,
    )

    return population.candidates.some(
      (item) => item.id === stored,
    )
      ? stored!
      : 'broad'
  })

  const candidate = population.candidates.find(
    (item) => item.id === candidateId,
  )!

  const [sampleSize, setSampleSize] = useState(400)
  const [effect, setEffect] = useState(candidate.effect)
  const [sd, setSd] = useState(candidate.standardDeviation)
  const [dropout, setDropout] = useState(10)
  const [alpha, setAlpha] = useState(0.05)
  const [ratio, setRatio] = useState(1)

  const [threshold, setThreshold] =
    useState(analysis.threshold)

  const [showEvidence, setShowEvidence] = useState(false)
  const [saved, setSaved] = useState(false)

  const inputs: PowerInputs = {
    sampleSize,
    effect,
    standardDeviation: sd,
    dropoutRate: dropout / 100,
    alpha,
    allocationRatio: ratio,
    clinicalThreshold: threshold,
  }

  const result = calculatePower(inputs)

  const n80 = requiredSampleSize(inputs, 0.8)
  const n90 = requiredSampleSize(inputs, 0.9)

  const canProceed =
    readiness === 'ready' || readiness === 'qualified'

  const curve = Array.from(
    { length: 30 },
    (_, index) => {
      const n = (index + 1) * 50

      return {
        n,
        expected: Number(
          (
            calculatePower({
              ...inputs,
              sampleSize: n,
            }).power * 100
          ).toFixed(1),
        ),

        conservative: Number(
          (
            calculatePower({
              ...inputs,
              sampleSize: n,
              effect: effect * 0.75,
            }).power * 100
          ).toFixed(1),
        ),
      }
    },
  )

  if (!canProceed) {
    return (
      <div className="page-content">
        <PageHeading
          eyebrow="05 / TRIAL DESIGN"
          title="Future Trial Outlook"
          description="Explore conditional future trial design assumptions."
        />

        <Notice title="Upstream review required" tone="warning">
          Complete the study configuration and data integrity
          review before accessing the trial planning demonstration.
        </Notice>

        <button
          className="btn-primary"
          onClick={() => setModule('integrity')}
        >
          Return to Data Integrity
        </button>
      </div>
    )
  }

  function selectCandidate(id: string) {
    const selected = population.candidates.find(
      (item) => item.id === id,
    )!

    setCandidateId(id)
    setEffect(selected.effect)
    setSd(selected.standardDeviation)
    setSaved(false)
  }

  function saveScenario() {
    const scenario = {
      studyId: activeStudy,
      candidate: candidate.name,
      inputs,
      result,
      requiredN80: n80,
      requiredN90: n90,
      timestamp: new Date().toISOString(),
    }

    sessionStorage.setItem(
      `evidenceiq-scenario-${activeStudy}`,
      JSON.stringify(scenario),
    )

    addAuditEntry({
      id: crypto.randomUUID(),
      timestamp: scenario.timestamp,
      studyId: activeStudy,
      action: 'Future trial scenario saved',
      details:
        `${candidate.name}; randomized N=${sampleSize}; ` +
        `assumed effect=${effect}; SD=${sd}; ` +
        `conditional power=${(result.power * 100).toFixed(1)}%.`,
    })

    setSaved(true)
  }

  return (
    <div className="page-content">
      <PageHeading
        eyebrow="05 / TRIAL DESIGN"
        title="Future Trial Outlook"
        description="Translate reviewed evidence into transparent, conditional future trial design scenarios."
        action={
          <span className="badge badge-success">
            Live mathematical calculator
          </span>
        }
      />

      <Notice title="Conditional planning, not clinical prediction">
        Power is calculated from the selected assumptions using
        a normal approximation. The source treatment effects and
        variability assumptions are synthetic. These outputs are
        not probabilities of clinical or regulatory success.
      </Notice>

      <div className="metric-grid">
        <MetricCard
          label="Conditional statistical power"
          value={`${(result.power * 100).toFixed(1)}%`}
          detail="Two-sided test of zero effect"
          icon={<TrendingUp size={20} />}
        />

        <MetricCard
          label="Randomized sample size"
          value={sampleSize}
          detail={`${result.effectiveN} expected evaluable`}
          icon={<UsersRound size={20} />}
        />

        <MetricCard
          label="Required N for 80% power"
          value={n80 ?? '>100,000'}
          detail="Under selected assumptions"
          icon={<Calculator size={20} />}
        />

        <MetricCard
          label="Required N for 90% power"
          value={n90 ?? '>100,000'}
          detail="Under selected assumptions"
          icon={<Target size={20} />}
        />
      </div>

      <div className="trial-planning-grid">
        <Card
          title="Trial design assumptions"
          description="Adjust assumptions to explore conditional outcomes."
        >
          <div className="form-field">
            <label htmlFor="candidate-population">
              Candidate population
            </label>

            <select
              id="candidate-population"
              value={candidateId}
              onChange={(e) =>
                selectCandidate(e.target.value)
              }
            >
              {population.candidates.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          <div className="slider-field">
            <label htmlFor="sample-size">
              Randomized sample size
              <strong>{sampleSize}</strong>
            </label>

            <input
              id="sample-size"
              type="range"
              min={100}
              max={1500}
              step={20}
              value={sampleSize}
              onChange={(e) => {
                setSampleSize(Number(e.target.value))
                setSaved(false)
              }}
            />

            <div className="slider-endpoints">
              <span>100</span>
              <span>1,500</span>
            </div>
          </div>

          <div className="slider-field">
            <label htmlFor="expected-effect">
              Assumed treatment benefit
              <strong>
                {Math.abs(effect).toFixed(2)} {analysis.unit}
              </strong>
            </label>

            <input
              id="expected-effect"
              type="range"
              min={0}
              max={activeStudy === 'gluco-x' ? 2 : 10}
              step={activeStudy === 'gluco-x' ? 0.01 : 0.05}
              value={Math.abs(effect)}
              onChange={(e) => {
                setEffect(-Number(e.target.value))
                setSaved(false)
              }}
            />
          </div>

          <div className="slider-field">
            <label htmlFor="standard-deviation">
              Assumed standard deviation
              <strong>{sd.toFixed(1)}</strong>
            </label>

            <input
              id="standard-deviation"
              type="range"
              min={0.5}
              max={activeStudy === 'gluco-x' ? 5 : 20}
              step={0.1}
              value={sd}
              onChange={(e) => {
                setSd(Number(e.target.value))
                setSaved(false)
              }}
            />
          </div>

          <div className="slider-field">
            <label htmlFor="dropout-rate">
              Expected dropout
              <strong>{dropout}%</strong>
            </label>

            <input
              id="dropout-rate"
              type="range"
              min={0}
              max={40}
              step={1}
              value={dropout}
              onChange={(e) => {
                setDropout(Number(e.target.value))
                setSaved(false)
              }}
            />
          </div>

          <div className="form-field">
            <label htmlFor="allocation-ratio">
              Treatment-to-control allocation
            </label>

            <select
              id="allocation-ratio"
              value={ratio}
              onChange={(e) => {
                setRatio(Number(e.target.value))
                setSaved(false)
              }}
            >
              <option value={1}>1:1</option>
              <option value={2}>2:1</option>
              <option value={3}>3:1</option>
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="significance-level">
              Two-sided significance level
            </label>

            <select
              id="significance-level"
              value={alpha}
              onChange={(e) => {
                setAlpha(Number(e.target.value))
                setSaved(false)
              }}
            >
              <option value={0.05}>0.05</option>
              <option value={0.025}>0.025</option>
              <option value={0.01}>0.01</option>
            </select>
          </div>

          <div className="slider-field">
            <label htmlFor="clinical-threshold">
              Clinical relevance threshold
              <strong>
                {threshold.toFixed(2)} {analysis.unit}
              </strong>
            </label>

            <input
              id="clinical-threshold"
              type="range"
              min={0}
              max={activeStudy === 'gluco-x' ? 2 : 10}
              step={activeStudy === 'gluco-x' ? 0.05 : 0.25}
              value={threshold}
              onChange={(e) => {
                setThreshold(Number(e.target.value))
                setSaved(false)
              }}
            />
          </div>

          <button
            className="btn-secondary"
            onClick={() => {
              setSampleSize(400)
              setEffect(candidate.effect)
              setSd(candidate.standardDeviation)
              setDropout(10)
              setAlpha(0.05)
              setRatio(1)
              setThreshold(analysis.threshold)
              setSaved(false)
            }}
          >
            Reset assumptions
          </button>
        </Card>

        <div className="planning-results">
          <Card
            title="Conditional statistical power"
            description="Calculated from the current design assumptions."
          >
            <div className="power-display">
              <div
                className="power-ring"
                style={{
                  background:
                    `conic-gradient(#087f8c ` +
                    `${result.power * 100}%, ` +
                    `#e4eaf0 0)`,
                }}
              >
                <div className="power-ring-inner">
                  <strong>
                    {(result.power * 100).toFixed(1)}%
                  </strong>
                  <span>Conditional power</span>
                </div>
              </div>
            </div>

            <div className="definition-grid">
              <div className="definition-item">
                <span>Expected evaluable treatment N</span>
                <strong>{result.treatmentN}</strong>
              </div>

              <div className="definition-item">
                <span>Expected evaluable control N</span>
                <strong>{result.controlN}</strong>
              </div>

              <div className="definition-item">
                <span>Assumed treatment effect</span>
                <strong>{effect.toFixed(2)} {analysis.unit}</strong>
              </div>

              <div className="definition-item">
                <span>Approximate standard error</span>
                <strong>{result.standardError.toFixed(3)}</strong>
              </div>
            </div>
          </Card>

          <Card
            title="Projected precision"
            description="Approximate 95% confidence interval centered on the assumed true effect."
          >
            <div className="projection-value">
              {result.lower.toFixed(2)} to {result.upper.toFixed(2)}
            </div>

            <p className="muted-text">{analysis.unit}</p>

            <div className="definition-item">
              <span>
                Probability estimated benefit exceeds clinical threshold
              </span>

              <strong>
                {(result.thresholdProbability * 100).toFixed(1)}%
              </strong>
            </div>

            <p className="muted-text">
              This probability is conditional on the assumed true
              effect and variance. It does not integrate uncertainty
              about the underlying treatment effect.
            </p>
          </Card>
        </div>
      </div>

      <Card
        title="Sample size and power sensitivity"
        description="Compare the selected treatment effect assumption with a 25% smaller treatment benefit."
      >
        <ResponsiveContainer width="100%" height={340}>
          <LineChart data={curve}>
            <CartesianGrid strokeDasharray="3 3" />

            <XAxis dataKey="n" fontSize={11} />

            <YAxis
              domain={[0, 100]}
              tickFormatter={(value) => `${value}%`}
              fontSize={11}
            />

            <Tooltip />
            <Legend />

            <ReferenceLine
              y={80}
              stroke="#d97706"
              strokeDasharray="5 5"
              label="80% power"
            />

            <ReferenceLine
              y={90}
              stroke="#64748b"
              strokeDasharray="5 5"
              label="90% power"
            />

            <Line
              type="linear"
              dataKey="expected"
              name="Selected effect"
              stroke="#087f8c"
              strokeWidth={3}
              dot={false}
            />

            <Line
              type="linear"
              dataKey="conservative"
              name="25% smaller benefit"
              stroke="#d97706"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      <Card
        title="Alternative enrollment strategies"
        description="Compare conditional power using each candidate's fictional effect and variability assumptions at the same design settings."
      >
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Population</th>
                <th>Assumed effect</th>
                <th>Assumed SD</th>
                <th>Conditional power</th>
                <th>Recruitment considerations</th>
              </tr>
            </thead>

            <tbody>
              {population.candidates.map((item) => {
                const comparison = calculatePower({
                  ...inputs,
                  effect: item.effect,
                  standardDeviation: item.standardDeviation,
                })

                return (
                  <tr key={item.id}>
                    <td><strong>{item.name}</strong></td>
                    <td>{item.effect.toFixed(2)}</td>
                    <td>{item.standardDeviation.toFixed(1)}</td>
                    <td>
                      {(comparison.power * 100).toFixed(1)}%
                    </td>
                    <td>{item.recruitment}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Card title="Supporting evidence and assumptions">
        <button
          className="btn-secondary"
          onClick={() => setShowEvidence(!showEvidence)}
        >
          {showEvidence
            ? 'Hide supporting evidence'
            : 'View supporting evidence'}
        </button>

        {showEvidence && (
          <div className="definition-grid">
            {[
              ['Evidence source', candidate.evidence],
              ['Supporting participants', String(candidate.participants)],
              ['Source effect', String(candidate.effect)],
              [
                'Source confidence interval',
                `${candidate.lower} to ${candidate.upper}`,
              ],
              ['Assumed variability', String(candidate.standardDeviation)],
              ['Evidence limitations', candidate.limitations],
              [
                'Statistical method',
                'Two-sided independent-group normal approximation',
              ],
              [
                'Uncertainty treatment',
                'Fixed-effect scenarios; no parameter uncertainty integration',
              ],
            ].map(([label, value]) => (
              <div className="definition-item" key={label}>
                <span>{label}</span>
                <strong>{value}</strong>
              </div>
            ))}
          </div>
        )}
      </Card>

      <EvidenceInterpretation scope="planning" candidateId={candidateId} inputs={inputs} />
      <Card title="Save trial scenario">
        <div className="inline-actions">
          <button
            className="btn-primary"
            onClick={saveScenario}
          >
            {saved ? 'Scenario saved' : 'Save planning scenario'}
          </button>
        </div>
      </Card>

      <div className="page-actions">
        <button
          className="btn-secondary"
          onClick={() => setModule('population')}
        >
          Back to Population Assessment
        </button>

        <button
          className="btn-primary"
          onClick={() => setModule('reports')}
        >
          Continue to Evidence & Reports
          <ArrowRight size={17} />
        </button>
      </div>

      <div className="page-disclaimer">
        <ShieldCheck size={15} />
        Power calculations execute locally. Source assumptions
        are fictional and the calculator has not been independently
        validated. Formal trial design requires additional statistical review.
      </div>
    </div>
  )
}