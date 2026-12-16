import EvidenceInterpretation from '../components/evidence/EvidenceInterpretation'
import { useState } from 'react'

import {
  ArrowRight,
  UsersRound,
  ShieldCheck,
} from 'lucide-react'

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'

import { populationFixtures } from '../data/populations'
import { studies } from '../data/studies'
import { analysisFixtures } from '../data/analysis'
import { useStudyStore } from '../store/studyStore'

import ForestPlot from '../components/charts/ForestPlot'

import {
  PageHeading,
  Card,
  Notice,
} from '../components/ui/Shared'

export default function PopulationAssessment() {
  const activeStudy = useStudyStore((s) => s.activeStudy)
  const setModule = useStudyStore((s) => s.setModule)

  const readiness = useStudyStore(
    (s) => s.getReadiness(s.activeStudy),
  )

  const [selectedCandidate, setSelectedCandidate] =
    useState('broad')

  const study = studies.find(
    (item) => item.id === activeStudy,
  )!

  const data = populationFixtures[activeStudy]
  const analysis = analysisFixtures[activeStudy]

  const candidate = data.candidates.find(
    (item) => item.id === selectedCandidate,
  )!

  const canProceed =
    readiness === 'ready' || readiness === 'qualified'

  if (!canProceed) {
    return (
      <div className="page-content">
        <PageHeading
          eyebrow="04 / POPULATION INTELLIGENCE"
          title="Population Assessment"
          description="Characterize patient populations and evaluate candidate enrollment strategies."
        />

        <Notice title="Upstream review required" tone="warning">
          Complete the discrepancy review and readiness assessment
          before accessing the population demonstration.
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

  return (
    <div className="page-content">
      <PageHeading
        eyebrow="04 / POPULATION INTELLIGENCE"
        title="Population Assessment"
        description="Characterize the enrolled population, evaluate treatment effect heterogeneity and explore future enrollment strategies."
        action={
          <span className="badge badge-warning">
            Synthetic population evidence
          </span>
        }
      />

      <Notice title="Exploratory population assessment">
        These fictional population characteristics and treatment
        effects illustrate the workflow. They do not establish an
        optimal patient population or a validated enrichment strategy.
      </Notice>

      <Card
        title="Baseline population profile"
        description={`${study.participants} randomized participants`}
      >
        <div className="population-profile-grid">
          {data.demographics.map((item) => (
            <div className="profile-metric" key={item.label}>
              <span>{item.label}</span>
              <strong>{item.value}</strong>
            </div>
          ))}
        </div>
      </Card>

      <div className="two-column-grid">
        <Card
          title="Baseline clinical characteristics"
          description="Percentage of randomized participants"
        >
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              layout="vertical"
              data={data.characteristics.map((item) => ({
                ...item,
                percent: Number(
                  ((item.count / study.participants) * 100)
                    .toFixed(1),
                ),
              }))}
              margin={{ left: 20, right: 20 }}
            >
              <CartesianGrid strokeDasharray="3 3" />

              <XAxis
                type="number"
                domain={[0, 100]}
                tickFormatter={(value) => `${value}%`}
                fontSize={11}
              />

              <YAxis
                type="category"
                dataKey="name"
                width={115}
                fontSize={11}
              />

              <Tooltip />

              <Bar
                dataKey="percent"
                name="Participants (%)"
                fill="#087f8c"
                radius={[0, 4, 4, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card
          title="Baseline medication history"
          description="Medication categories may overlap."
        >
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              layout="vertical"
              data={data.medications.map((item) => ({
                ...item,
                percent: Number(
                  ((item.count / study.participants) * 100)
                    .toFixed(1),
                ),
              }))}
              margin={{ left: 20, right: 20 }}
            >
              <CartesianGrid strokeDasharray="3 3" />

              <XAxis
                type="number"
                domain={[0, 100]}
                tickFormatter={(value) => `${value}%`}
                fontSize={11}
              />

              <YAxis
                type="category"
                dataKey="name"
                width={135}
                fontSize={10}
              />

              <Tooltip />

              <Bar
                dataKey="percent"
                name="Participants (%)"
                fill="#527aab"
                radius={[0, 4, 4, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <Card
        title="Available safety and tolerability evidence"
        description="Illustrative post-randomization event percentages by treatment arm."
      >
        <ResponsiveContainer width="100%" height={320}>
          <BarChart
            data={data.safety}
            layout="vertical"
            margin={{ left: 25, right: 30 }}
          >
            <CartesianGrid strokeDasharray="3 3" />

            <XAxis
              type="number"
              domain={[0, 100]}
              tickFormatter={(value) => `${value}%`}
              fontSize={11}
            />

            <YAxis
              type="category"
              dataKey="event"
              width={145}
              fontSize={11}
            />

            <Tooltip />
            <Legend />

            <Bar
              dataKey="treatment"
              name={study.name}
              fill="#087f8c"
            />

            <Bar
              dataKey="placebo"
              name="Placebo"
              fill="#94a3b8"
            />
          </BarChart>
        </ResponsiveContainer>

        <Notice title="Safety interpretation safeguard" tone="warning">
          Post-randomization events must not be treated as baseline
          predictors for enrollment selection. These aggregate
          percentages are insufficient to establish subgroup-specific
          safety or a favorable benefit-risk profile.
        </Notice>
      </Card>

      <Card
        title="Candidate enrollment strategies"
        description="Compare evidence, uncertainty and operational trade-offs without automatically selecting a preferred population."
      >
        <div className="candidate-grid">
          {data.candidates.map((item) => (
            <button
              key={item.id}
              className={`candidate-card ${
                selectedCandidate === item.id
                  ? 'candidate-selected'
                  : ''
              }`}
              onClick={() => setSelectedCandidate(item.id)}
            >
              <span className="badge badge-neutral">
                {item.strategy}
              </span>

              <h3>{item.name}</h3>
              <p>{item.description}</p>

              <div className="candidate-effect">
                {item.effect.toFixed(2)}
              </div>

              <small>{analysis.unit}</small>

              <div className="candidate-support">
                <UsersRound size={15} />
                {item.participants} supporting participants
              </div>
            </button>
          ))}
        </div>
      </Card>

      <Card
        title="Candidate treatment effect comparison"
        description="Illustrative estimates from the original study population and selected baseline subgroups."
      >
        <ForestPlot
          rows={data.candidates.map((item) => ({
            label: item.name,
            estimate: item.effect,
            lower: item.lower,
            upper: item.upper,
            detail: `Supporting N = ${item.participants}`,
          }))}
          unit={analysis.unit}
          threshold={analysis.threshold}
        />

        <p className="muted-text">
          These candidate estimates are not independent.
          Broad and stratified strategies reuse the overall
          treatment effect. No stratification efficiency gain
          has been assumed.
        </p>
      </Card>

      <Card
        title={candidate.name}
        description="Selected candidate evidence assessment"
      >
        <div className="definition-grid">
          {[
            ['Enrollment strategy', candidate.strategy],
            ['Supporting participants', String(candidate.participants)],
            ['Supporting evidence', candidate.evidence],
            ['Recruitment considerations', candidate.recruitment],
            ['Generalizability', candidate.generalizability],
            ['Evidence limitations', candidate.limitations],
          ].map(([label, value]) => (
            <div className="definition-item" key={label}>
              <span>{label}</span>
              <strong>{value}</strong>
            </div>
          ))}
        </div>
      </Card>

      <EvidenceInterpretation scope="population" candidateId={selectedCandidate} />

      <div className="page-actions">
        <button
          className="btn-secondary"
          onClick={() => setModule('analysis')}
        >
          Back to Clinical Analysis
        </button>

        <button
          className="btn-primary"
          onClick={() => {
            sessionStorage.setItem(
              `evidenceiq-candidate-${activeStudy}`,
              selectedCandidate,
            )

            setModule('outlook')
          }}
        >
          Explore selected trial strategy
          <ArrowRight size={17} />
        </button>
      </div>

      <div className="page-disclaimer">
        <ShieldCheck size={15} />
        All population, medication and safety data are fictional.
        No patient-level population analysis has been performed.
      </div>
    </div>
  )
}