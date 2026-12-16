import { analysisFixtures } from '../data/analysis'
import { populationFixtures } from '../data/populations'
import { studies } from '../data/studies'
import type { StudyId, Discrepancy, ReadinessStatus } from '../types/clinical'
import { calculatePower, type PowerInputs } from './simulationService'

export interface InterpretationSection { title: string; paragraphs: string[]; source: string }
export type InterpretationScope = 'clinical' | 'population' | 'planning'
const fmt = (n: number) => n.toFixed(2)
export function interpretEvidence(studyId: StudyId, readiness: ReadinessStatus, discrepancies: Discrepancy[], scope: InterpretationScope, candidateId = 'broad', inputs?: PowerInputs): InterpretationSection[] {
  if (readiness !== 'ready' && readiness !== 'qualified') return [{title:'Evidence withheld', paragraphs:['Complete upstream review and revalidation before interpreting clinical estimates.'], source:'Workspace readiness rules'}]
  const a = analysisFixtures[studyId], p = populationFixtures[studyId], s = studies.find(x => x.id === studyId)!
  const r = a.reviewed, o = a.original
  const records = discrepancies.filter(x => x.studyId === studyId)
  const candidate = p.candidates.find(x => x.id === candidateId) ?? p.candidates[0]
  const ci = (x: {estimate:number;lower:number;upper:number}) => `${fmt(x.estimate)} ${a.unit} (95% CI ${fmt(x.lower)} to ${fmt(x.upper)})`
  const clinical = (x: {lower:number;upper:number}) => x.upper <= -a.threshold ? 'the entire interval reaches the illustrative benefit threshold' : x.lower > -a.threshold ? 'the interval does not reach the illustrative benefit threshold' : 'the interval spans the illustrative benefit threshold'
  const out: InterpretationSection[] = []
  const add = (title:string, source:string, ...paragraphs:string[]) => out.push({title,source,paragraphs})
  if (scope === 'clinical') {
    add('01 · Executive evidence assessment', 'Study configuration; reviewed analysis fixture', `${s.name}: ${s.endpoint} at week ${s.targetWeek}. Reviewed effect: ${ci(r)}. ${r.upper < 0 ? 'The interval excludes zero in the favorable direction.' : 'A favorable effect is not established by the interval.'} At a benefit threshold of −${a.threshold} ${a.unit}, ${clinical(r)}.`, `Readiness is ${readiness}. This is a workflow status, not a validated efficacy conclusion or expert sign-off.`)
    add('02 · Reconciliation and data completeness', 'Original/reviewed fixtures; current discrepancy decisions', `Original: ${ci(o)}. Reviewed: ${ci(r)}. Signed change: ${fmt(r.estimate-o.estimate)} ${a.unit}; absolute magnitude change: ${fmt(Math.abs(r.estimate)-Math.abs(o.estimate))} ${a.unit}. These are predefined scenarios, not effects recomputed from individual decisions.`, `${a.observed}/${a.randomized} participants have observed endpoints (${((a.randomized-a.observed)/a.randomized*100).toFixed(1)}% missing). Missingness alone does not establish MAR or MNAR.`, ...records.map(x=>`${x.id}: ${x.title} — ${x.status}. Affected analyses: ${x.affectedAnalyses.join(', ')}. Proposed handling: ${x.proposedAction}. Source: ${x.sourceReference}.`))
    add('03 · Treatment heterogeneity', 'Subgroup fixture; interaction tests', ...a.subgroups.map(x=>`${x.label}: N=${x.n}; ${ci(x)}; ${x.prespecified?'prespecified':'exploratory'}; interaction p=${x.interactionP===null?'not available':x.interactionP.toFixed(3)}.`), 'Compare interaction evidence rather than significance within individual subgroups. Account for multiplicity, sparse samples and biological plausibility before proposing enrichment.')
    add('04 · Sensitivity and robustness', 'Sensitivity analysis fixture', ...a.sensitivity.map(x=>`${x.method}: ${ci(x)}; ${clinical(x)}. Assumption: ${x.assumption}.`), 'These scenarios do not identify the true missingness mechanism. Investigate tipping points and verify that sensitivity analyses target the same estimand.')
    add('05 · Recommended scientific review', 'Protocol/SAP and synthetic dataset versions', `Verify endpoint derivation, visit rules and reconciliation rationale against protocol v${s.protocolVersion}, SAP v${s.sapVersion} and dataset v${s.datasetVersion}. Independently reproduce estimates and confidence intervals before using any result for a clinical decision.`)
  } else if (scope === 'population') {
    add('01 · Baseline representation', 'Population demographics and characteristics fixtures', p.demographics.map(x=>`${x.label}: ${x.value}`).join('; ')+'.', p.characteristics.map(x=>`${x.name}: ${x.count} (${(100*x.count/s.participants).toFixed(1)}%)`).join('; ')+'. Categories may overlap. These aggregates cannot establish transportability to excluded populations.')
    add('02 · Safety and tolerability', 'Aggregate safety fixture', ...p.safety.map(x=>`${x.event}: treatment ${x.treatment}%, placebo ${x.placebo}%; descriptive difference ${fmt(x.treatment-x.placebo)} percentage points.`), 'No event-level timing, adjusted comparisons or subgroup safety estimates are available. Do not use post-randomization events as baseline eligibility predictors.')
    add('03 · Enrollment strategy assessment', 'Candidate population fixtures', ...p.candidates.map(x=>`${x.name}: ${x.participants} supporting participants; ${ci({estimate:x.effect,lower:x.lower,upper:x.upper})}. ${x.evidence}. Recruitment: ${x.recruitment}. Generalizability: ${x.generalizability}. Limitation: ${x.limitations}`), `Selected strategy: ${candidate.name}. Candidate estimates overlap and are not independent. No automatic optimal population or validated enrichment claim is supported.`)
  } else {
    add('01 · Planning evidence and assumptions', 'Candidate fixture; scenario inputs', `${candidate.name}: ${candidate.evidence}. Supporting N=${candidate.participants}; ${candidate.limitations}. Future effect assumptions are not validated forecasts.`)
    if (inputs) {
      const v=calculatePower(inputs), conservative=calculatePower({...inputs,effect:inputs.effect*0.75})
      add('02 · Conditional design assessment', 'Normal-approximation calculator', `Randomized N=${inputs.sampleSize}; effective N=${v.effectiveN}; assumed effect ${fmt(inputs.effect)} ${a.unit}; SD ${fmt(inputs.standardDeviation)}; dropout ${(inputs.dropoutRate*100).toFixed(1)}%; allocation ${inputs.allocationRatio}:1; alpha ${inputs.alpha}.`, `Two-sided power ${(v.power*100).toFixed(1)}% (${v.power>=0.8?'meets':'below'} the illustrative 80% target). With a 25% smaller effect magnitude, power becomes ${(conservative.power*100).toFixed(1)}%. ${inputs.effect>=0?'The assumed effect is not in the favorable direction; two-sided power is not evidence of benefit.':''}`, `Probability of an estimated effect beyond the benefit threshold: ${(v.thresholdProbability*100).toFixed(1)}%. This is not probability of regulatory success or proof of clinically meaningful benefit.`)
    } else add('02 · Scenario unavailable','Saved scenario status','Save a planning scenario before interpreting its numerical outputs.')
    add('03 · Development decision safeguards','Planning model limitations','Validate variance, attrition, recruitment feasibility, endpoint and estimand assumptions. Explore uncertainty in effect and variance before committing to a design. Fixed-assumption power is not predictive assurance.')
  }
  return out
}
