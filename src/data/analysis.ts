import type { StudyId } from '../types/clinical'

export interface EffectEstimate {
  estimate: number
  lower: number
  upper: number
}

export interface SubgroupResult extends EffectEstimate {
  label: string
  category: string
  n: number
  interactionP: number | null
  prespecified: boolean
}

export interface AnalysisFixture {
  unit: string
  threshold: number
  randomized: number
  observed: number
  original: EffectEstimate
  reviewed: EffectEstimate
  subgroups: SubgroupResult[]
  longitudinal: {
    week: number
    treatment: number
    placebo: number
  }[]
  sensitivity: {
    method: string
    estimate: number
    lower: number
    upper: number
    assumption: string
  }[]
}

export const analysisFixtures: Record<StudyId, AnalysisFixture> = {
  'gluco-x': {
    unit: 'percentage points',
    threshold: 0.5,
    randomized: 1000,
    observed: 960,

    original: {
      estimate: -0.86,
      lower: -1.13,
      upper: -0.59,
    },

    reviewed: {
      estimate: -0.85,
      lower: -1.12,
      upper: -0.58,
    },

    longitudinal: [
      { week: 0, treatment: 0, placebo: 0 },
      { week: 4, treatment: -0.31, placebo: -0.12 },
      { week: 8, treatment: -0.59, placebo: -0.18 },
      { week: 12, treatment: -0.88, placebo: -0.25 },
      { week: 18, treatment: -1.08, placebo: -0.31 },
      { week: 24, treatment: -1.19, placebo: -0.34 },
    ],

    subgroups: [
      {
        label: 'HbA1c < 8.5%',
        category: 'Baseline severity',
        n: 580,
        estimate: -0.72,
        lower: -1.06,
        upper: -0.38,
        interactionP: 0.21,
        prespecified: true,
      },
      {
        label: 'HbA1c ≥ 8.5%',
        category: 'Baseline severity',
        n: 420,
        estimate: -1.03,
        lower: -1.38,
        upper: -0.68,
        interactionP: 0.21,
        prespecified: true,
      },
      {
        label: 'Age < 65',
        category: 'Age',
        n: 720,
        estimate: -0.89,
        lower: -1.17,
        upper: -0.61,
        interactionP: 0.58,
        prespecified: true,
      },
      {
        label: 'Age ≥ 65',
        category: 'Age',
        n: 280,
        estimate: -0.74,
        lower: -1.18,
        upper: -0.30,
        interactionP: 0.58,
        prespecified: true,
      },
      {
        label: 'Female',
        category: 'Sex',
        n: 490,
        estimate: -0.83,
        lower: -1.19,
        upper: -0.47,
        interactionP: 0.88,
        prespecified: true,
      },
      {
        label: 'Male',
        category: 'Sex',
        n: 510,
        estimate: -0.87,
        lower: -1.22,
        upper: -0.52,
        interactionP: 0.88,
        prespecified: true,
      },
      {
        label: 'Baseline metformin use',
        category: 'Medication history',
        n: 640,
        estimate: -0.94,
        lower: -1.24,
        upper: -0.64,
        interactionP: 0.32,
        prespecified: false,
      },
      {
        label: 'No baseline metformin',
        category: 'Medication history',
        n: 360,
        estimate: -0.69,
        lower: -1.08,
        upper: -0.30,
        interactionP: 0.32,
        prespecified: false,
      },
    ],

    sensitivity: [
      {
        method: 'Primary ANCOVA + MI',
        estimate: -0.85,
        lower: -1.12,
        upper: -0.58,
        assumption: 'Multiple imputation under MAR',
      },
      {
        method: 'Complete-case analysis',
        estimate: -0.82,
        lower: -1.10,
        upper: -0.54,
        assumption: 'Observed endpoint measurements only',
      },
      {
        method: 'Delta-adjusted MI',
        estimate: -0.74,
        lower: -1.03,
        upper: -0.45,
        assumption: 'Less favorable missing treatment outcomes',
      },
      {
        method: 'Conservative MNAR scenario',
        estimate: -0.61,
        lower: -0.91,
        upper: -0.31,
        assumption: 'Stronger adverse missing-outcome assumption',
      },
    ],
  },

  'metabo-x': {
    unit: 'kg',
    threshold: 3,
    randomized: 600,
    observed: 552,

    original: {
      estimate: -4.62,
      lower: -5.88,
      upper: -3.36,
    },

    reviewed: {
      estimate: -4.35,
      lower: -5.52,
      upper: -3.18,
    },

    longitudinal: [
      { week: 0, treatment: 0, placebo: 0 },
      { week: 8, treatment: -1.8, placebo: -0.5 },
      { week: 16, treatment: -3.1, placebo: -0.9 },
      { week: 24, treatment: -4.5, placebo: -1.2 },
      { week: 36, treatment: -5.8, placebo: -1.5 },
      { week: 52, treatment: -6.2, placebo: -1.85 },
    ],

    subgroups: [
      {
        label: 'BMI 30–34.9',
        category: 'Baseline BMI',
        n: 340,
        estimate: -3.85,
        lower: -5.35,
        upper: -2.35,
        interactionP: 0.31,
        prespecified: true,
      },
      {
        label: 'BMI ≥ 35',
        category: 'Baseline BMI',
        n: 260,
        estimate: -5.00,
        lower: -6.65,
        upper: -3.35,
        interactionP: 0.31,
        prespecified: true,
      },
      {
        label: 'Age < 65',
        category: 'Age',
        n: 450,
        estimate: -4.55,
        lower: -5.85,
        upper: -3.25,
        interactionP: 0.49,
        prespecified: true,
      },
      {
        label: 'Age ≥ 65',
        category: 'Age',
        n: 150,
        estimate: -3.75,
        lower: -5.65,
        upper: -1.85,
        interactionP: 0.49,
        prespecified: true,
      },
      {
        label: 'Female',
        category: 'Sex',
        n: 330,
        estimate: -4.50,
        lower: -5.95,
        upper: -3.05,
        interactionP: 0.77,
        prespecified: true,
      },
      {
        label: 'Male',
        category: 'Sex',
        n: 270,
        estimate: -4.17,
        lower: -5.72,
        upper: -2.62,
        interactionP: 0.77,
        prespecified: true,
      },
    ],

    sensitivity: [
      {
        method: 'Primary ANCOVA + MI',
        estimate: -4.35,
        lower: -5.52,
        upper: -3.18,
        assumption: 'Multiple imputation under MAR',
      },
      {
        method: 'Complete-case analysis',
        estimate: -4.18,
        lower: -5.40,
        upper: -2.96,
        assumption: 'Observed endpoint measurements only',
      },
      {
        method: 'Delta-adjusted MI',
        estimate: -3.82,
        lower: -5.08,
        upper: -2.56,
        assumption: 'Less favorable missing treatment outcomes',
      },
      {
        method: 'Visit-window sensitivity',
        estimate: -4.05,
        lower: -5.31,
        upper: -2.79,
        assumption: 'Alternative handling of late assessments',
      },
    ],
  },
}