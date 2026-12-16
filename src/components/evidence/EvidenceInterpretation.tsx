import { useState } from 'react'
import { Card } from '../ui/Shared'
import { useStudyStore } from '../../store/studyStore'
import { interpretEvidence, type InterpretationScope } from '../../services/interpretationService'
import type { PowerInputs } from '../../services/simulationService'
export default function EvidenceInterpretation({scope,candidateId,inputs}:{scope:InterpretationScope;candidateId?:string;inputs?:PowerInputs}) {
  const studyId=useStudyStore(s=>s.activeStudy)
  const readiness=useStudyStore(s=>s.getReadiness(s.activeStudy))
  const discrepancies=useStudyStore(s=>s.discrepancies)
  const [expanded,setExpanded]=useState(true)
  const sections=interpretEvidence(studyId,readiness,discrepancies,scope,candidateId,inputs)
  return <Card title="Detailed evidence interpretation" description="Structured scientific assessment · deterministic Stage 1 demonstration">
    <div className="table-toolbar"><span className="badge badge-warning">Synthetic evidence · expert review required</span><button className="btn-secondary" onClick={()=>setExpanded(!expanded)}>{expanded?'Hide':'Show'} assessment</button></div>
    {expanded && <div className="evidence-assessment">{sections.map(section=><article key={section.title}><h3>{section.title}</h3>{section.paragraphs.map((paragraph,i)=><p key={i}>{paragraph}</p>)}<small>Evidence source: {section.source}</small></article>)}</div>}
  </Card>
}
