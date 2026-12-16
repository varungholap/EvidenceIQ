import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { discrepancies } from '../data/discrepancies'

import type {
  StudyId,
  ModuleId,
  AuditEntry,
  Discrepancy,
  ReviewStatus,
  ReadinessStatus,
} from '../types/clinical'

interface WorkspaceState {
  activeStudy: StudyId
  activeModule: ModuleId

  approvedStudies: Record<StudyId, boolean>
  validatedStudies: Record<StudyId, boolean>

  discrepancies: Discrepancy[]
  auditLog: AuditEntry[]

  setStudy: (study: StudyId) => void
  setModule: (module: ModuleId) => void

  approveConfiguration: () => void

  reviewDiscrepancy: (
    id: string,
    status: ReviewStatus,
    rationale: string,
  ) => void

  revalidateStudy: () => void

  resetWorkspace: () => void

  getReadiness: (study: StudyId) => ReadinessStatus

  addAuditEntry: (entry: AuditEntry) => void
}

export const useStudyStore = create<WorkspaceState>()(
  persist(
    (set, get) => ({
      activeStudy: 'gluco-x',
      activeModule: 'configuration',

      approvedStudies: {
        'gluco-x': false,
        'metabo-x': false,
      },

      validatedStudies: {
        'gluco-x': false,
        'metabo-x': false,
      },

      discrepancies: discrepancies.map((item) => ({
        ...item,
      })),

      auditLog: [],

      // STUDY NAVIGATION

      setStudy: (study) =>
        set({
          activeStudy: study,
          activeModule: 'configuration',
        }),

      setModule: (module) =>
        set({
          activeModule: module,
        }),

      // STUDY CONFIGURATION

      approveConfiguration: () =>
        set((state) => {
          if (state.approvedStudies[state.activeStudy]) {
            return state
          }

          return {
            approvedStudies: {
              ...state.approvedStudies,
              [state.activeStudy]: true,
            },

            auditLog: [
              ...state.auditLog,
              {
                id: crypto.randomUUID(),
                timestamp: new Date().toISOString(),
                studyId: state.activeStudy,
                action: 'Configuration approved',
                details:
                  'Synthetic protocol and SAP requirements reviewed.',
              },
            ],
          }
        }),

      // DISCREPANCY REVIEW

      reviewDiscrepancy: (id, status, rationale) =>
        set((state) => {
          const item = state.discrepancies.find(
            (entry) => entry.id === id,
          )

          if (
            !item ||
            item.studyId !== state.activeStudy ||
            !state.approvedStudies[item.studyId] ||
            !rationale.trim()
          ) {
            return state
          }

          // Invalidate downstream planning scenarios
          // whenever supporting review decisions change.

          sessionStorage.removeItem(
            `evidenceiq-scenario-${item.studyId}`,
          )

          return {
            discrepancies: state.discrepancies.map(
              (entry) =>
                entry.id === id
                  ? { ...entry, status }
                  : entry,
            ),

            validatedStudies: {
              ...state.validatedStudies,
              [item.studyId]: false,
            },

            auditLog: [
              ...state.auditLog,
              {
                id: crypto.randomUUID(),
                timestamp: new Date().toISOString(),
                studyId: item.studyId,
                action: `${id}: ${status}`,
                details: [
                  item.title,
                  `Original value: ${item.originalValue}`,
                  `Previous status: ${item.status}`,
                  `Decision: ${status}`,
                  `Rationale: ${rationale.trim()}`,
                ].join(' | '),
              },
            ],
          }
        }),

      // STUDY REVALIDATION

      revalidateStudy: () =>
        set((state) => {
          if (!state.approvedStudies[state.activeStudy]) {
            return state
          }

          return {
            validatedStudies: {
              ...state.validatedStudies,
              [state.activeStudy]: true,
            },

            auditLog: [
              ...state.auditLog,
              {
                id: crypto.randomUUID(),
                timestamp: new Date().toISOString(),
                studyId: state.activeStudy,
                action: 'Readiness rules re-evaluated',
                details:
                  'Prototype readiness rules applied to current discrepancy decisions. No participant-level statistical validation performed.',
              },
            ],
          }
        }),

      // ANALYSIS READINESS

      getReadiness: (study) => {
        const state = get()

        if (!state.approvedStudies[study]) {
          return 'blocked'
        }

        const records = state.discrepancies.filter(
          (item) => item.studyId === study,
        )

        const materialUnresolved = records.some(
          (item) =>
            item.severity === 'high' &&
            item.status !== 'approved',
        )

        if (materialUnresolved) {
          return 'blocked'
        }

        if (!state.validatedStudies[study]) {
          return 'pending'
        }

        const requiresQualification = records.some(
          (item) =>
            item.status !== 'approved' ||
            item.type === 'missing_endpoint' ||
            item.type === 'visit_window',
        )

        return requiresQualification
          ? 'qualified'
          : 'ready'
      },

      // RESET DEMONSTRATION WORKSPACE

      resetWorkspace: () => {
        const studyIds: StudyId[] = [
          'gluco-x',
          'metabo-x',
        ]

        for (const study of studyIds) {
          sessionStorage.removeItem(
            `evidenceiq-scenario-${study}`,
          )

          sessionStorage.removeItem(
            `evidenceiq-candidate-${study}`,
          )
        }

        set({
          activeStudy: 'gluco-x',
          activeModule: 'configuration',

          approvedStudies: {
            'gluco-x': false,
            'metabo-x': false,
          },

          validatedStudies: {
            'gluco-x': false,
            'metabo-x': false,
          },

          discrepancies: discrepancies.map((item) => ({
            ...item,
          })),

          auditLog: [],
        })
      },

      // AUDIT HISTORY

      addAuditEntry: (entry) =>
        set((state) => ({
          auditLog: [...state.auditLog, entry],
        })),
    }),

    // PERSISTENT BROWSER STORAGE

    {
      name: 'evidenceiq-workspace-v1',
      version: 1,

      partialize: (state) => ({
        activeStudy: state.activeStudy,
        activeModule: state.activeModule,
        approvedStudies: state.approvedStudies,
        validatedStudies: state.validatedStudies,
        discrepancies: state.discrepancies,
        auditLog: state.auditLog,
      }),
    },
  ),
)