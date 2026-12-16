import type { StudyId } from '../types/clinical'

export interface PopulationCandidate {
  id: string
  name: string
  description: string
  strategy: 'Broad' | 'Enriched' | 'Stratified'
  participants: number
  effect: number
  lower: number
  upper: number
  standardDeviation: number
  recruitment: string
  generalizability: string
  evidence: string
  limitations: string
}

interface PopulationFixture {
  demographics: {
    label: string
    value: string
  }[]

  characteristics: {
    name: string
    count: number
  }[]

  medications: {
    name: string
    count: number
  }[]

  safety: {
    event: string
    treatment: number
    placebo: number
  }[]

  candidates: PopulationCandidate[]
}

export const populationFixtures: Record<
  StudyId,
  PopulationFixture
> = {
  'gluco-x': {
    demographics: [
      { label: 'Mean age', value: '56.4 years' },
      { label: 'Female participants', value: '49%' },
      { label: 'Mean baseline HbA1c', value: '8.4%' },
      { label: 'Mean disease duration', value: '7.2 years' },
      { label: 'Mean baseline BMI', value: '31.2 kg/m²' },
      { label: 'Age ≥ 65 years', value: '28%' },
    ],

    characteristics: [
      { name: 'HbA1c ≥ 8.5%', count: 420 },
      { name: 'Hypertension', count: 540 },
      { name: 'Dyslipidemia', count: 460 },
      { name: 'Obesity', count: 610 },
      { name: 'Age ≥ 65', count: 280 },
      { name: 'Renal impairment', count: 120 },
    ],

    medications: [
      { name: 'Metformin', count: 640 },
      { name: 'Statins', count: 430 },
      { name: 'ACE inhibitors / ARBs', count: 380 },
      { name: 'SGLT2 inhibitors', count: 190 },
      { name: 'Sulfonylureas', count: 160 },
    ],

    safety: [
      { event: 'Any adverse event', treatment: 32, placebo: 27 },
      { event: 'Gastrointestinal events', treatment: 18, placebo: 9 },
      { event: 'Hypoglycemia', treatment: 5, placebo: 4 },
      { event: 'Serious adverse events', treatment: 2, placebo: 2 },
      { event: 'Treatment discontinuation', treatment: 6, placebo: 4 },
    ],

    candidates: [
      {
        id: 'broad',
        name: 'Broad eligible population',
        description: 'Retain the original eligibility criteria.',
        strategy: 'Broad',
        participants: 1000,
        effect: -0.85,
        lower: -1.12,
        upper: -0.58,
        standardDeviation: 2.1,
        recruitment: 'Broader eligibility',
        generalizability: 'Closest to original trial population',
        evidence: 'Overall randomized treatment effect',
        limitations: 'Potential treatment heterogeneity remains.',
      },
      {
        id: 'enriched',
        name: 'Higher baseline HbA1c',
        description: 'Explore enrollment with baseline HbA1c ≥ 8.5%.',
        strategy: 'Enriched',
        participants: 420,
        effect: -1.03,
        lower: -1.38,
        upper: -0.68,
        standardDeviation: 1.9,
        recruitment: 'Narrower eligible population',
        generalizability: 'Restricted to higher baseline severity',
        evidence: 'Prespecified severity subgroup; interaction p = 0.21',
        limitations:
          'Differential treatment benefit is not established. Independent validation is required.',
      },
      {
        id: 'stratified',
        name: 'Severity-stratified enrollment',
        description: 'Retain broad eligibility and stratify randomization by baseline severity.',
        strategy: 'Stratified',
        participants: 1000,
        effect: -0.85,
        lower: -1.12,
        upper: -0.58,
        standardDeviation: 2.1,
        recruitment: 'Broad eligibility with stratum monitoring',
        generalizability: 'Similar to original trial population',
        evidence: 'Overall effect and prespecified severity categories',
        limitations:
          'Any precision gain requires separate statistical justification.',
      },
    ],
  },

  'metabo-x': {
    demographics: [
      { label: 'Mean age', value: '48.7 years' },
      { label: 'Female participants', value: '55%' },
      { label: 'Mean baseline weight', value: '106.4 kg' },
      { label: 'Mean baseline BMI', value: '36.1 kg/m²' },
      { label: 'BMI ≥ 35', value: '43.3%' },
      { label: 'Age ≥ 65 years', value: '25%' },
    ],

    characteristics: [
      { name: 'BMI ≥ 35', count: 260 },
      { name: 'Hypertension', count: 240 },
      { name: 'Dyslipidemia', count: 210 },
      { name: 'Prediabetes', count: 180 },
      { name: 'Age ≥ 65', count: 150 },
      { name: 'Sleep apnea', count: 110 },
    ],

    medications: [
      { name: 'Statins', count: 180 },
      { name: 'Antihypertensives', count: 210 },
      { name: 'Metformin', count: 90 },
      { name: 'Other lipid-lowering agents', count: 55 },
    ],

    safety: [
      { event: 'Any adverse event', treatment: 38, placebo: 29 },
      { event: 'Gastrointestinal events', treatment: 24, placebo: 10 },
      { event: 'Headache', treatment: 8, placebo: 6 },
      { event: 'Serious adverse events', treatment: 2, placebo: 2 },
      { event: 'Treatment discontinuation', treatment: 8, placebo: 5 },
    ],

    candidates: [
      {
        id: 'broad',
        name: 'Broad eligible population',
        description: 'Retain the original obesity eligibility criteria.',
        strategy: 'Broad',
        participants: 600,
        effect: -4.35,
        lower: -5.52,
        upper: -3.18,
        standardDeviation: 7.5,
        recruitment: 'Broader eligibility',
        generalizability: 'Closest to original trial population',
        evidence: 'Overall randomized treatment effect',
        limitations: 'Population-level response variability remains.',
      },
      {
        id: 'enriched',
        name: 'Higher baseline BMI',
        description: 'Explore enrollment restricted to BMI ≥ 35 kg/m².',
        strategy: 'Enriched',
        participants: 260,
        effect: -5.0,
        lower: -6.65,
        upper: -3.35,
        standardDeviation: 7.0,
        recruitment: 'Narrower eligible population',
        generalizability: 'Restricted to higher BMI categories',
        evidence: 'Prespecified BMI subgroup; interaction p = 0.31',
        limitations:
          'The subgroup difference is exploratory and requires validation.',
      },
      {
        id: 'stratified',
        name: 'BMI-stratified enrollment',
        description: 'Retain broad eligibility and stratify by baseline BMI.',
        strategy: 'Stratified',
        participants: 600,
        effect: -4.35,
        lower: -5.52,
        upper: -3.18,
        standardDeviation: 7.5,
        recruitment: 'Broad eligibility with stratum monitoring',
        generalizability: 'Similar to original trial population',
        evidence: 'Overall effect and prespecified BMI categories',
        limitations:
          'Stratification does not guarantee improved efficacy or power.',
      },
    ],
  },
}