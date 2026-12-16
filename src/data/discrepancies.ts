import type { Discrepancy } from '../types/clinical'

export const discrepancies: Discrepancy[] = [
  {
    id: 'GLX-D001',
    studyId: 'gluco-x',
    participantId: 'GLX-0148',
    type: 'missing_endpoint',
    title: 'Missing Week 24 HbA1c measurement',
    severity: 'high',
    originalValue: 'Missing',
    expectedValue: 'Week 24 HbA1c measurement',
    sourceReference: 'SAP §7.1 · Protocol §8.2',
    affectedAnalyses: [
      'Overall treatment effect',
      'Missing-data sensitivity analysis',
    ],
    proposedAction:
      'Retain the missing observation and apply the prespecified missing-data strategy. Do not fabricate a measurement.',
    status: 'pending',
  },
  {
    id: 'GLX-D002',
    studyId: 'gluco-x',
    participantId: 'GLX-0326',
    type: 'incorrect_subgroup',
    title: 'Incorrect baseline severity classification',
    severity: 'high',
    originalValue: 'HbA1c < 8.5%',
    expectedValue: 'HbA1c ≥ 8.5%',
    sourceReference: 'SAP §8.1 · Baseline laboratory record',
    affectedAnalyses: [
      'Baseline severity subgroup',
      'Treatment-by-subgroup interaction',
    ],
    proposedAction:
      'Reclassify the participant using the verified synthetic baseline HbA1c value of 9.1%. Preserve the original classification in the audit record.',
    status: 'pending',
  },
  {
    id: 'GLX-D003',
    studyId: 'gluco-x',
    participantId: 'GLX-0712',
    type: 'missing_endpoint',
    title: 'Endpoint omitted during dataset transfer',
    severity: 'high',
    originalValue: 'Missing',
    expectedValue: 'HbA1c 7.4%',
    sourceReference: 'Synthetic laboratory source record LAB-0712',
    affectedAnalyses: [
      'Overall treatment effect',
      'Baseline severity subgroup',
    ],
    proposedAction:
      'Restore the verified 7.4% measurement from the synthetic laboratory source record. This is a transfer omission, not an unobserved outcome.',
    status: 'pending',
  },
  {
    id: 'MBX-D001',
    studyId: 'metabo-x',
    participantId: 'MBX-0087',
    type: 'inconsistent_units',
    title: 'Body weight recorded in pounds',
    severity: 'high',
    originalValue: '198.4 lb',
    expectedValue: '89.99 kg',
    sourceReference: 'Protocol §8.2 · Measurement unit metadata',
    affectedAnalyses: [
      'Overall treatment effect',
      'BMI subgroup analysis',
    ],
    proposedAction:
      'Convert the verified pound measurement to kilograms using the factor 0.45359237. Preserve the original value and unit.',
    status: 'pending',
  },
  {
    id: 'MBX-D002',
    studyId: 'metabo-x',
    participantId: 'MBX-0241',
    type: 'visit_window',
    title: 'Week 52 assessment outside visit window',
    severity: 'high',
    originalValue: 'Study day 389',
    expectedValue: 'Study day 350–378',
    sourceReference: 'Protocol §8.3 · SAP §7.1',
    affectedAnalyses: [
      'Overall treatment effect',
      'Visit-window sensitivity analysis',
    ],
    proposedAction:
      'Preserve the observed measurement. Flag the assessment as outside the protocol-defined window and apply the approved statistical handling.',
    status: 'pending',
  },
  {
    id: 'MBX-D003',
    studyId: 'metabo-x',
    participantId: 'MBX-0419',
    type: 'inconsistent_units',
    title: 'Baseline body weight unit mismatch',
    severity: 'high',
    originalValue: '242.5 lb',
    expectedValue: '110.00 kg',
    sourceReference: 'Synthetic baseline measurement record',
    affectedAnalyses: [
      'Change from baseline',
      'Overall treatment effect',
      'Baseline BMI subgroup',
    ],
    proposedAction:
      'Standardize the baseline weight to kilograms before deriving the change-from-baseline endpoint.',
    status: 'pending',
  },
]