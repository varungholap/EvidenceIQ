import './App.css'

import Sidebar from './components/layout/Sidebar'
import Header from './components/layout/Header'

import StudyConfiguration from './pages/StudyConfiguration'
import DataIntegrity from './pages/DataIntegrity'
import ClinicalAnalysis from './pages/ClinicalAnalysis'
import PopulationAssessment from './pages/PopulationAssessment'
import FutureTrialOutlook from './pages/FutureTrialOutlook'
import EvidenceReports from './pages/EvidenceReports'

import { useStudyStore } from './store/studyStore'

export default function App() {
  const activeModule = useStudyStore((s) => s.activeModule)
  const activeStudy = useStudyStore((s) => s.activeStudy)

  return (
    <div className="app-shell">
      <Sidebar />

      <main className="main-workspace">
        <Header />

        {activeModule === 'configuration' && (
          <StudyConfiguration key={activeStudy} />
        )}

        {activeModule === 'integrity' && (
          <DataIntegrity key={activeStudy} />
        )}

        {activeModule === 'analysis' && (
          <ClinicalAnalysis key={activeStudy} />
        )}

        {activeModule === 'population' && (
          <PopulationAssessment key={activeStudy} />
        )}

        {activeModule === 'outlook' && (
          <FutureTrialOutlook key={activeStudy} />
        )}

        {activeModule === 'reports' && (
          <EvidenceReports key={activeStudy} />
        )}
      </main>
    </div>
  )
}