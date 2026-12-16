export type ModuleId =
  | 'configuration'
  | 'integrity'
  | 'analysis'
  | 'population'
  | 'outlook'
  | 'reports'

export type StudyId = 'gluco-x' | 'metabo-x'

export type ReadinessStatus =
  | 'pending'
  | 'ready'
  | 'qualified'
  | 'blocked'

export type DiscrepancyType =
  | 'missing_endpoint'
  | 'incorrect_subgroup'
  | 'inconsistent_units'
  | 'visit_window'

export type ReviewStatus =
  | 'pending'
  | 'approved'
  | 'retained'
  | 'unresolved'

export interface Study {
  id: StudyId
  studyCode: string
  name: string
  indication: string
  phase: string
  design: string
  participants: number
  endpoint: string
  unit: string
  targetWeek: number
  protocolVersion: string
  sapVersion: string
  datasetVersion: string
  synthetic: boolean
}

export interface Discrepancy {
  id: string
  studyId: StudyId
  participantId: string
  type: DiscrepancyType
  title: string
  severity: 'high' | 'medium' | 'low'
  originalValue: string
  expectedValue: string
  sourceReference: string
  affectedAnalyses: string[]
  proposedAction: string
  status: ReviewStatus
}

export interface TreatmentEffect {
  label: string
  estimate: number
  lowerCI: number
  upperCI: number
  unit: string
  sampleSize: number
  illustrative: boolean
}

export interface AuditEntry {
  id: string
  timestamp: string
  studyId: StudyId
  action: string
  details: string
}

export interface TrialScenario {
  population: string
  sampleSize: number
  dropoutRate: number
  expectedEffect: number
  standardDeviation: number
  alpha: number
}