import {
  ChevronDown,
  Database,
  FileText,
  ShieldCheck,
  Clock3,
} from 'lucide-react'

import { studies } from '../../data/studies'
import { useStudyStore } from '../../store/studyStore'
import type { StudyId } from '../../types/clinical'

export default function Header() {
  const activeStudy = useStudyStore((s) => s.activeStudy)
  const setStudy = useStudyStore((s) => s.setStudy)
  const approvedStudies = useStudyStore((s) => s.approvedStudies)

  const study = studies.find((s) => s.id === activeStudy)!
  const approved = approvedStudies[activeStudy]

  return (
    <header className="workspace-header no-print">
      <div className="header-main">
        <div className="study-selector">
          <div className="field-caption">ACTIVE STUDY</div>

          <div className="select-wrapper">
            <select
              aria-label="Active clinical study"
              value={activeStudy}
              onChange={(e) =>
                setStudy(e.target.value as StudyId)
              }
            >
              {studies.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} — {item.phase}
                </option>
              ))}
            </select>

            <ChevronDown size={15} />
          </div>
        </div>

        <div className="header-indication">
          <strong>{study.studyCode}</strong>
          <span>{study.indication}</span>
        </div>

        <div className="header-right">
          <span className="badge badge-neutral">
            Synthetic demonstration
          </span>

          <span
            className={`badge ${
              approved ? 'badge-success' : 'badge-warning'
            }`}
          >
            {approved ? (
              <ShieldCheck size={14} />
            ) : (
              <Clock3 size={14} />
            )}

            {approved
              ? 'Configuration approved'
              : 'Configuration pending'}
          </span>
        </div>
      </div>

      <div className="header-metadata">
        <span>
          <FileText size={14} />
          Protocol v{study.protocolVersion}
        </span>

        <span>
          <FileText size={14} />
          SAP v{study.sapVersion}
        </span>

        <span>
          <Database size={14} />
          Dataset v{study.datasetVersion}
        </span>

        <span>
          {study.participants.toLocaleString()} randomized participants
        </span>

        <span>Week {study.targetWeek} primary endpoint</span>
      </div>
    </header>
  )
}