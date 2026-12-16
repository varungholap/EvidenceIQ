import type { ReactNode } from 'react'

interface PageHeadingProps {
  eyebrow?: string
  title: string
  description: string
  action?: ReactNode
}

export function PageHeading({
  eyebrow,
  title,
  description,
  action,
}: PageHeadingProps) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && (
          <div className="eyebrow">{eyebrow}</div>
        )}

        <h1>{title}</h1>
        <p>{description}</p>
      </div>

      {action && <div>{action}</div>}
    </div>
  )
}

interface CardProps {
  title?: string
  description?: string
  children: ReactNode
  className?: string
}

export function Card({
  title,
  description,
  children,
  className = '',
}: CardProps) {
  return (
    <section className={`card ${className}`}>
      {title && (
        <div className="card-heading">
          <h2>{title}</h2>
          {description && <p>{description}</p>}
        </div>
      )}

      {children}
    </section>
  )
}

interface MetricCardProps {
  label: string
  value: string | number
  detail?: string
  icon?: ReactNode
}

export function MetricCard({
  label,
  value,
  detail,
  icon,
}: MetricCardProps) {
  return (
    <div className="metric-card">
      <div className="metric-top">
        <span>{label}</span>
        {icon && <div className="metric-icon">{icon}</div>}
      </div>

      <div className="metric-value">{value}</div>

      {detail && (
        <div className="metric-detail">{detail}</div>
      )}
    </div>
  )
}

interface NoticeProps {
  title: string
  children: ReactNode
  tone?: 'info' | 'warning' | 'success'
}

export function Notice({
  title,
  children,
  tone = 'info',
}: NoticeProps) {
  return (
    <div className={`notice notice-${tone}`}>
      <strong>{title}</strong>
      <div>{children}</div>
    </div>
  )
}