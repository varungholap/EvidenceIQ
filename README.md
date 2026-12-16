# EvidenceIQ

### AI-Assisted Clinical Trial Analysis Review and Evidence-Based Trial Planning

Developed by **Varun Gholap** for the **JPM 2027 Clinical Dev Benchmark Challenge — Clinical Data Analysis Track**.

## Overview

EvidenceIQ is a human-supervised clinical intelligence platform designed to help biostatisticians investigate clinical data discrepancies, review statistical evidence, interpret treatment effects and explore evidence-based future trial strategies.

Its central objective is to connect clinical data integrity with statistical reliability and subsequent clinical development decisions.

## Core Capabilities

| Module | Functionality |
|---|---|
| Study Configuration | Protocol and SAP review, endpoint specifications and expert approval |
| Data Integrity | Discrepancy investigation, reconciliation, analytical impact assessment and audit history |
| Clinical Analysis | Overall efficacy, subgroup effects, sensitivity analysis and structured evidence interpretation |
| Population Assessment | Baseline characteristics, safety evidence and candidate enrollment strategies |
| Future Trial Outlook | Conditional statistical power, sample size exploration and scenario comparison |
| Evidence & Reports | Evidence-linked scientific interpretations, analytical dossiers and report exports |

## Demonstration Studies

- **Gluco-X:** Synthetic Phase II type 2 diabetes trial with HbA1c change as the primary endpoint.
- **Metabo-X:** Synthetic Phase II obesity trial with body weight change as the primary endpoint.

All clinical data are fictional.

## Scientific Design Principles

- Human approval before consequential analytical decisions.
- Preservation of original data and reconciliation history.
- Separation of statistical significance and clinical relevance.
- Interaction-aware subgroup interpretation.
- Explicit sensitivity analysis and uncertainty assessment.
- Conditional rather than guaranteed future trial projections.
- Traceable evidence and transparent limitations.

## Technology Stack

React, TypeScript, Vite, Zustand, Tailwind CSS, Recharts and Lucide React.

## Getting Started

Requirements: Node.js and npm.

```bash
npm ci
npm run dev
```

Production build:

```bash
npm run build
```

Code quality verification:

```bash
npm run lint
```

## Development Status

### Stage 1 — Interactive Prototype

- Six interconnected clinical review modules
- Two synthetic clinical trial scenarios
- Human-supervised discrepancy review
- Readiness-based analytical access
- Structured evidence interpretation
- Conditional trial planning calculator
- Persistent workspace and audit history
- Markdown, JSON and printable report exports

### Proposed Stage 2 — Analytical and AI Integration

- Live LLM orchestration
- Protocol and SAP document extraction
- Participant-level statistical computation
- Independent statistical reference validation
- Automated claim verification
- Controlled benchmark evaluation

## Scientific and Clinical Disclaimer

EvidenceIQ is a research and demonstration prototype. Clinical estimates are illustrative, and AI-assisted interpretations are currently generated through deterministic templates.

The application has not been clinically validated and must not be used for patient care, regulatory submissions or actual clinical development decisions.

## Author

**Varun Gholap**

MS in Data Science — The George Washington University

JPM 2027 Clinical Dev Benchmark Challenge