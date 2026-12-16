import {
  Activity,
  FileCheck2,
  ShieldCheck,
  ChartNoAxesCombined,
  UsersRound,
  TrendingUp,
  FileText,
  FlaskConical,
} from 'lucide-react'

import { useStudyStore } from '../../store/studyStore'
import type { ModuleId } from '../../types/clinical'

const navigation = [
  {
    id: 'configuration',
    label: 'Study Configuration',
    icon: FileCheck2,
  },
  {
    id: 'integrity',
    label: 'Data Integrity',
    icon: ShieldCheck,
  },
  {
    id: 'analysis',
    label: 'Clinical Analysis',
    icon: ChartNoAxesCombined,
  },
  {
    id: 'population',
    label: 'Population Assessment',
    icon: UsersRound,
  },
  {
    id: 'outlook',
    label: 'Future Trial Outlook',
    icon: TrendingUp,
  },
  {
    id: 'reports',
    label: 'Evidence & Reports',
    icon: FileText,
  },
] as const

export default function Sidebar() {
  const activeModule = useStudyStore((s) => s.activeModule)
  const setModule = useStudyStore((s) => s.setModule)

  return (
    <aside className="sidebar no-print">
      <div className="brand">
        <div className="brand-icon">
          <Activity size={25} />
        </div>

        <div>
          <div className="brand-name">
            Evidence<span>IQ</span>
          </div>
          <div className="brand-subtitle">
            Clinical Intelligence
          </div>
        </div>
      </div>

      <div className="sidebar-section-label">
        STUDY WORKSPACE
      </div>

      <nav className="navigation">
        {navigation.map((item, index) => {
          const Icon = item.icon
          const active = activeModule === item.id

          return (
            <button
              key={item.id}
              className={`nav-item ${active ? 'active' : ''}`}
              onClick={() => setModule(item.id as ModuleId)}
              aria-current={active ? 'page' : undefined}
            >
              <Icon size={19} strokeWidth={1.8} />
              <span>{item.label}</span>
              <small>{String(index + 1).padStart(2, '0')}</small>
            </button>
          )
        })}
      </nav>

      <div className="sidebar-bottom">
        <div className="demo-notice">
          <FlaskConical size={19} />

          <div>
            <strong>Research Sandbox</strong>
            <p>Synthetic clinical data only</p>
          </div>
        </div>

        <div className="sidebar-footer">
          EvidenceIQ v0.1
          <br />
          JPM 2027 Benchmark Challenge
          <br />
          Stage 1 Prototype
        </div>
      </div>
    </aside>
  )
}