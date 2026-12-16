import { interpretEvidence } from './interpretationService'
import { studies } from '../data/studies'
import { analysisFixtures } from '../data/analysis'
import { populationFixtures } from '../data/populations'

import type {
  StudyId,
  AuditEntry,
  Discrepancy,
  ReadinessStatus,
} from '../types/clinical'

import type { PowerInputs } from './simulationService'
import { calculatePower } from './simulationService'

export type ReportType =
  | 'executive'
  | 'integrity'
  | 'statistical'
  | 'population'
  | 'outlook'
  | 'complete'

export interface ReportSection {
  title: string
  paragraphs?: string[]
  table?: {
    headers: string[]
    rows: string[][]
  }
}

export interface EvidenceReport {
  id: string
  title: string
  studyId: StudyId
  studyName: string
  studyCode: string
  generatedAt: string
  readiness: ReadinessStatus
  sections: ReportSection[]
  limitations: string[]
}

export interface SavedScenario {
  studyId: StudyId
  candidate: string
  inputs: PowerInputs
  result: ReturnType<typeof calculatePower>
  requiredN80: number | null
  requiredN90: number | null
  timestamp: string
}

export const reportTypes: {
  id: ReportType
  title: string
  description: string
}[] = [
  {
    id: 'executive',
    title: 'Executive Clinical Summary',
    description:
      'Treatment effect, evidence readiness, key findings and limitations.',
  },
  {
    id: 'integrity',
    title: 'Data Integrity Report',
    description:
      'Discrepancies, source evidence, review decisions and audit history.',
  },
  {
    id: 'statistical',
    title: 'Statistical Review Report',
    description:
      'Overall efficacy, reconciliation impact, subgroups and sensitivity.',
  },
  {
    id: 'population',
    title: 'Population Assessment Report',
    description:
      'Baseline characteristics and candidate enrollment strategies.',
  },
  {
    id: 'outlook',
    title: 'Future Trial Planning Report',
    description:
      'Saved design assumptions, conditional power and supporting evidence.',
  },
  {
    id: 'complete',
    title: 'Complete Evidence Dossier',
    description:
      'Integrated report covering all available EvidenceIQ modules.',
  },
]

export function readSavedScenario(
  studyId: StudyId,
): SavedScenario | null {
  try {
    const raw = sessionStorage.getItem(
      `evidenceiq-scenario-${studyId}`,
    )

    if (!raw) return null

    const scenario = JSON.parse(raw) as SavedScenario

    if (
      scenario.studyId !== studyId ||
      !scenario.inputs ||
      !scenario.result
    ) {
      return null
    }

    return scenario
  } catch {
    return null
  }
}

export function generateEvidenceReport({
  type,
  studyId,
  readiness,
  discrepancies,
  auditLog,
  validated,
}: {
  type: ReportType
  studyId: StudyId
  readiness: ReadinessStatus
  discrepancies: Discrepancy[]
  auditLog: AuditEntry[]
  validated: boolean
}): EvidenceReport {
  const study = studies.find(
    (item) => item.id === studyId,
  )!

  const analysis = analysisFixtures[studyId]
  const population = populationFixtures[studyId]

  const records = discrepancies.filter(
    (item) => item.studyId === studyId,
  )

  const history = auditLog.filter(
    (item) => item.studyId === studyId,
  )

  const scenario = readSavedScenario(studyId)

  const approved = records.filter(
    (item) => item.status === 'approved',
  ).length

  const canUseResults =
    readiness === 'ready' ||
    readiness === 'qualified'

  const sections: ReportSection[] = []

  const includes = (section: ReportType) =>
    type === section || type === 'complete'

  const formatEffect = (
    estimate: number,
    lower: number,
    upper: number,
  ) =>
    `${estimate.toFixed(2)} ` +
    `[${lower.toFixed(2)}, ${upper.toFixed(2)}]`

  sections.push({
    title: 'Study identification',
    table: {
      headers: ['Study attribute', 'Value'],
      rows: [
        ['Study', study.name],
        ['Study code', study.studyCode],
        ['Indication', study.indication],
        ['Phase', study.phase],
        ['Design', study.design],
        ['Randomized participants', String(study.participants)],
        ['Primary endpoint', study.endpoint],
        ['Target visit', `Week ${study.targetWeek}`],
        ['Protocol version', study.protocolVersion],
        ['SAP version', study.sapVersion],
        ['Dataset version', study.datasetVersion],
        ['Review readiness', readiness],
        ['Data classification', 'Synthetic demonstration'],
      ],
    },
  })

  if (includes('executive')) {
    sections.push({
      title: 'Executive clinical summary',
      paragraphs: canUseResults
        ? [
            `The ${study.name} demonstration represents a randomized clinical trial evaluating ${study.endpoint.toLowerCase()}.`,
            `The illustrative reviewed treatment effect is ${analysis.reviewed.estimate.toFixed(2)} ${analysis.unit}, with a 95% confidence interval of ${analysis.reviewed.lower.toFixed(2)} to ${analysis.reviewed.upper.toFixed(2)}.`,
            `${approved} of ${records.length} seeded discrepancy handling decisions have been approved.`,
            'The fictional efficacy scenarios favor treatment. However, clinical relevance, subgroup consistency and missing-data assumptions require careful interpretation.',
            'No clinical development or regulatory decision should be made using these demonstration results.',
          ]
        : [
            'The study has not satisfied the prototype readiness requirements.',
            'Statistical and population conclusions are withheld until material discrepancy review and revalidation are complete.',
          ],
    })
  }

  if (includes('integrity')) {
    sections.push({
      title: 'Data integrity assessment',
      paragraphs: [
        `${records.length} seeded discrepancy cases are available for review.`,
        `${approved} handling decisions have been approved.`,
        'The discrepancy records are preloaded synthetic examples, not findings from an executed validation engine.',
      ],
      table: {
        headers: [
          'Discrepancy',
          'Original observation',
          'Expected requirement',
          'Source',
          'Status',
        ],
        rows: records.map((item) => [
          `${item.id}: ${item.title}`,
          item.originalValue,
          item.expectedValue,
          item.sourceReference,
          item.status,
        ]),
      },
    })

    sections.push({
      title: 'Discrepancy handling and analytical impact',
      table: {
        headers: [
          'Discrepancy',
          'Proposed handling',
          'Potentially affected analyses',
        ],
        rows: records.map((item) => [
          item.id,
          item.proposedAction,
          item.affectedAnalyses.join('; '),
        ]),
      },
    })

    sections.push({
      title: 'Review audit history',
      table: {
        headers: ['Timestamp', 'Action', 'Details'],
        rows: history.length
          ? history.map((entry) => [
              entry.timestamp,
              entry.action,
              entry.details,
            ])
          : [['—', 'No review actions recorded', '—']],
      },
    })
  }

  if (includes('statistical')) {
    if (!canUseResults) {
      sections.push({
        title: 'Statistical review withheld',
        paragraphs: [
          'Complete the upstream review and revalidation requirements before accessing the statistical demonstration.',
        ],
      })
    } else {
      sections.push({
        title: 'Overall efficacy and reconciliation impact',
        paragraphs: [
          'The planned primary analysis uses baseline-adjusted ANCOVA with multiple imputation under a missing-at-random assumption.',
          'The following estimates are predefined fictional scenarios. No ANCOVA or imputation model has been executed.',
        ],
        table: {
          headers: ['Scenario', 'Estimate [95% CI]', 'Unit'],
          rows: [
            [
              'Original dataset scenario',
              formatEffect(
                analysis.original.estimate,
                analysis.original.lower,
                analysis.original.upper,
              ),
              analysis.unit,
            ],
            [
              'Reviewed dataset scenario',
              formatEffect(
                analysis.reviewed.estimate,
                analysis.reviewed.lower,
                analysis.reviewed.upper,
              ),
              analysis.unit,
            ],
          ],
        },
      })

      sections.push({
        title: 'Subgroup assessment',
        paragraphs: [
          'Differences between subgroup point estimates do not independently establish treatment effect heterogeneity.',
          'Interaction results, multiplicity, sample size and clinical plausibility must be considered.',
        ],
        table: {
          headers: [
            'Subgroup',
            'N',
            'Estimate [95% CI]',
            'Interaction p',
            'Classification',
          ],
          rows: analysis.subgroups.map((item) => [
            item.label,
            String(item.n),
            formatEffect(
              item.estimate,
              item.lower,
              item.upper,
            ),
            item.interactionP?.toFixed(2) ?? 'Unavailable',
            item.prespecified
              ? 'Prespecified'
              : 'Exploratory',
          ]),
        },
      })

      sections.push({
        title: 'Sensitivity assessment',
        table: {
          headers: [
            'Method',
            'Assumption',
            'Estimate [95% CI]',
            'Clinical threshold',
          ],
          rows: analysis.sensitivity.map((item) => [
            item.method,
            item.assumption,
            formatEffect(
              item.estimate,
              item.lower,
              item.upper,
            ),
            item.upper <= -analysis.threshold
              ? 'Entire CI favors benefit beyond threshold'
              : 'Threshold uncertain',
          ]),
        },
      })
    }
  }

  if (includes('population')) {
    if (!canUseResults) {
      sections.push({
        title: 'Population assessment withheld',
        paragraphs: ['Upstream review is incomplete.'],
      })
    } else {
      sections.push({
        title: 'Baseline population characteristics',
        table: {
          headers: ['Characteristic', 'Value'],
          rows: population.demographics.map((item) => [
            item.label,
            item.value,
          ]),
        },
      })

      sections.push({
        title: 'Baseline clinical and medication characteristics',
        table: {
          headers: ['Characteristic', 'Participants', 'Percentage'],
          rows: [
            ...population.characteristics,
            ...population.medications,
          ].map((item) => [
            item.name,
            String(item.count),
            `${(
              item.count /
              study.participants *
              100
            ).toFixed(1)}%`,
          ]),
        },
      })

      sections.push({
        title: 'Illustrative safety and tolerability',
        paragraphs: [
          'These aggregate fictional event rates do not establish subgroup-specific safety or a validated benefit-risk profile.',
        ],
        table: {
          headers: ['Event', 'Treatment', 'Placebo'],
          rows: population.safety.map((item) => [
            item.event,
            `${item.treatment}%`,
            `${item.placebo}%`,
          ]),
        },
      })

      sections.push({
        title: 'Candidate enrollment strategies',
        paragraphs: [
          'No population is automatically recommended.',
          'Enrichment remains exploratory and requires independent validation.',
        ],
        table: {
          headers: [
            'Candidate',
            'Supporting N',
            'Illustrative effect',
            'Evidence',
            'Limitations',
          ],
          rows: population.candidates.map((item) => [
            item.name,
            String(item.participants),
            item.effect.toFixed(2),
            item.evidence,
            item.limitations,
          ]),
        },
      })
    }
  }

  if (includes('outlook')) {
    if (!canUseResults) {
      sections.push({
        title: 'Future trial planning withheld',
        paragraphs: ['Upstream review is incomplete.'],
      })
    } else if (!scenario) {
      sections.push({
        title: 'Future trial planning',
        paragraphs: [
          'No planning scenario has been saved for this study.',
          'Open Future Trial Outlook, configure the assumptions and save a scenario before generating this report.',
        ],
      })
    } else {
      sections.push({
        title: 'Saved future trial design scenario',
        paragraphs: [
          `Candidate population: ${scenario.candidate}.`,
          `Scenario saved at ${scenario.timestamp}.`,
          'Results describe statistical power under fixed assumptions, not clinical success or regulatory approval probability.',
          'This saved scenario should be reviewed again if upstream evidence or assumptions change.',
        ],
        table: {
          headers: ['Design assumption', 'Value'],
          rows: [
            [
              'Randomized sample size',
              String(scenario.inputs.sampleSize),
            ],
            [
              'Assumed treatment effect',
              `${scenario.inputs.effect} ${analysis.unit}`,
            ],
            [
              'Assumed standard deviation',
              String(scenario.inputs.standardDeviation),
            ],
            [
              'Expected dropout',
              `${scenario.inputs.dropoutRate * 100}%`,
            ],
            [
              'Allocation ratio',
              `${scenario.inputs.allocationRatio}:1`,
            ],
            [
              'Two-sided alpha',
              String(scenario.inputs.alpha),
            ],
            [
              'Clinical relevance threshold',
              String(scenario.inputs.clinicalThreshold),
            ],
          ],
        },
      })

      sections.push({
        title: 'Calculated planning results',
        table: {
          headers: ['Output', 'Value'],
          rows: [
            [
              'Conditional statistical power',
              `${(scenario.result.power * 100).toFixed(1)}%`,
            ],
            [
              'Expected evaluable participants',
              String(scenario.result.effectiveN),
            ],
            [
              'Required N for 80% power',
              String(scenario.requiredN80 ?? 'Not reached'),
            ],
            [
              'Required N for 90% power',
              String(scenario.requiredN90 ?? 'Not reached'),
            ],
            [
              'Approximate projected 95% interval',
              `${scenario.result.lower.toFixed(2)} to ${scenario.result.upper.toFixed(2)}`,
            ],
            [
              'Probability estimate exceeds benefit threshold',
              `${(
                scenario.result.thresholdProbability * 100
              ).toFixed(1)}%`,
            ],
          ],
        },
      })
    }
  }

  if (canUseResults) {
    const scopes = type === 'complete' ? ['clinical', 'population', 'planning'] as const : type === 'executive' || type === 'statistical' ? ['clinical'] as const : type === 'population' ? ['population'] as const : type === 'outlook' ? ['planning'] as const : []
    for (const scope of scopes) {
      for (const item of interpretEvidence(studyId, readiness, records, scope, scenario?.candidate, scenario?.inputs)) {
        sections.push({title: `Evidence interpretation / ${scope} / ${item.title}`, paragraphs: [...item.paragraphs, `Evidence source: ${item.source}`]})
      }
    }
  }

  sections.push({
    title: 'Evidence lineage',
    table: {
      headers: ['Evidence layer', 'Source or status'],
      rows: [
        ['Protocol', `${study.studyCode} · v${study.protocolVersion}`],
        ['Statistical Analysis Plan', `v${study.sapVersion}`],
        ['Analysis dataset', `Synthetic fixture · v${study.datasetVersion}`],
        ['Discrepancy review', `${approved}/${records.length} approved`],
        ['Readiness re-evaluation', validated ? 'Performed' : 'Not performed'],
        ['Statistical results', 'Predefined illustrative fixtures'],
        ['Population evidence', 'Synthetic aggregate fixtures'],
        ['Planning calculator', 'Independent-group normal approximation'],
        ['AI interpretation', 'Scripted prototype explanations'],
        ['Human review', `${history.length} recorded audit events`],
      ],
    },
  })

  return {
    id: crypto.randomUUID(),
    title: reportTypes.find((item) => item.id === type)!.title,
    studyId,
    studyName: study.name,
    studyCode: study.studyCode,
    generatedAt: new Date().toISOString(),
    readiness,
    sections,
    limitations: [
      'All clinical studies, observations and statistical estimates are fictional.',
      'Participant-level statistical analysis has not been executed.',
      'AI investigation and interpretation are scripted demonstrations.',
      'Readiness rules assess review decisions, not statistical validity.',
      'The power calculator uses fixed assumptions and a normal approximation.',
      'The calculator has not been independently statistically validated.',
      'This report is not suitable for clinical, regulatory or patient-care decisions.',
    ],
  }
}

export function reportToMarkdown(
  report: EvidenceReport,
): string {
  const escapeCell = (value: string) =>
    value
      .replace(/\|/g, '\\|')
      .replace(/\r?\n/g, ' ')

  const lines = [
    '# EvidenceIQ',
    `## ${report.title}`,
    '',
    `Study: ${report.studyName} (${report.studyCode})`,
    `Report ID: ${report.id}`,
    `Generated: ${report.generatedAt}`,
    `Readiness: ${report.readiness}`,
    '',
    '**SYNTHETIC DEMONSTRATION — NOT FOR CLINICAL USE**',
    '',
  ]

  for (const section of report.sections) {
    lines.push(`## ${section.title}`, '')

    for (const paragraph of section.paragraphs ?? []) {
      lines.push(paragraph, '')
    }

    if (section.table) {
      lines.push(
        `| ${section.table.headers.map(escapeCell).join(' | ')} |`,
        `| ${section.table.headers.map(() => '---').join(' | ')} |`,
      )

      for (const row of section.table.rows) {
        lines.push(
          `| ${row.map(escapeCell).join(' | ')} |`,
        )
      }

      lines.push('')
    }
  }

  lines.push('## Limitations', '')

  for (const limitation of report.limitations) {
    lines.push(`- ${limitation}`)
  }

  return lines.join('\n')
}

export function downloadReport(
  report: EvidenceReport,
  format: 'markdown' | 'json',
) {
  const content =
    format === 'json'
      ? JSON.stringify(report, null, 2)
      : reportToMarkdown(report)

  const blob = new Blob([content], {
    type:
      format === 'json'
        ? 'application/json'
        : 'text/markdown;charset=utf-8',
  })

  const url = URL.createObjectURL(blob)

  const link = document.createElement('a')

  link.href = url

  link.download =
    `EvidenceIQ_${report.studyCode}_` +
    report.title.replace(/[^a-zA-Z0-9]+/g, '_') +
    (format === 'json' ? '.json' : '.md')

  document.body.appendChild(link)
  link.click()
  link.remove()

  setTimeout(() => URL.revokeObjectURL(url), 1000)
}