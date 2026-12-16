interface ForestRow {
  label: string
  estimate: number
  lower: number
  upper: number
  detail?: string
}

interface ForestPlotProps {
  rows: ForestRow[]
  unit: string
  threshold?: number
}

export default function ForestPlot({
  rows,
  unit,
  threshold,
}: ForestPlotProps) {
  const width = 900
  const left = 240
  const right = 165
  const plotWidth = width - left - right

  const minimum =
    Math.floor(
      Math.min(...rows.map((row) => row.lower), -0.1) * 1.15,
    )

  const maximum =
    Math.max(
      1,
      Math.ceil(
        Math.max(...rows.map((row) => row.upper), 0),
      ),
    )

  const scale = (value: number) =>
    left +
    ((value - minimum) / (maximum - minimum)) *
      plotWidth

  const rowHeight = 49
  const height = rows.length * rowHeight + 105
  const axisY = height - 48

  const ticks = Array.from(
    { length: 6 },
    (_, i) =>
      minimum + ((maximum - minimum) * i) / 5,
  )

  return (
    <div className="forest-container">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`Forest plot of treatment effects in ${unit}`}
      >
        <rect
          x={left}
          y={24}
          width={plotWidth}
          height={axisY - 24}
          fill="#f8fafc"
        />

        <line
          x1={scale(0)}
          x2={scale(0)}
          y1={24}
          y2={axisY}
          stroke="#64748b"
          strokeDasharray="5 5"
          strokeWidth={1.5}
        />

        {threshold !== undefined &&
          -threshold >= minimum && (
            <line
              x1={scale(-threshold)}
              x2={scale(-threshold)}
              y1={24}
              y2={axisY}
              stroke="#d97706"
              strokeDasharray="4 4"
              strokeWidth={1.5}
            />
          )}

        {rows.map((row, index) => {
          const y = 49 + index * rowHeight

          return (
            <g key={`${row.label}-${index}`}>
              <text
                x={8}
                y={y - 3}
                fontSize={12}
                fontWeight={600}
                fill="#172b4d"
              >
                {row.label}
              </text>

              {row.detail && (
                <text
                  x={8}
                  y={y + 13}
                  fontSize={10}
                  fill="#64748b"
                >
                  {row.detail}
                </text>
              )}

              <line
                x1={scale(row.lower)}
                x2={scale(row.upper)}
                y1={y}
                y2={y}
                stroke="#087f8c"
                strokeWidth={2}
              />

              {[row.lower, row.upper].map((value, i) => (
                <line
                  key={i}
                  x1={scale(value)}
                  x2={scale(value)}
                  y1={y - 6}
                  y2={y + 6}
                  stroke="#087f8c"
                  strokeWidth={2}
                />
              ))}

              <rect
                x={scale(row.estimate) - 5}
                y={y - 5}
                width={10}
                height={10}
                rx={1}
                fill="#087f8c"
              />

              <text
                x={width - 5}
                y={y + 4}
                textAnchor="end"
                fontSize={11}
                fill="#172b4d"
              >
                {row.estimate.toFixed(2)} [
                {row.lower.toFixed(2)}, {row.upper.toFixed(2)}]
              </text>
            </g>
          )
        })}

        <line
          x1={left}
          x2={width - right}
          y1={axisY}
          y2={axisY}
          stroke="#94a3b8"
        />

        {ticks.map((tick, index) => (
          <g key={index}>
            <line
              x1={scale(tick)}
              x2={scale(tick)}
              y1={axisY}
              y2={axisY + 5}
              stroke="#94a3b8"
            />

            <text
              x={scale(tick)}
              y={axisY + 20}
              textAnchor="middle"
              fontSize={10}
              fill="#64748b"
            >
              {tick.toFixed(1)}
            </text>
          </g>
        ))}

        <text
          x={left + plotWidth / 2}
          y={height - 6}
          textAnchor="middle"
          fontSize={11}
          fill="#64748b"
        >
          Treatment minus placebo ({unit})
        </text>
      </svg>

      <div className="forest-legend">
        <span>
          <i className="legend-square" />
          Estimate and 95% CI
        </span>

        <span>
          <i className="legend-null" />
          Null effect
        </span>

        {threshold !== undefined && (
          <span>
            <i className="legend-threshold" />
            Illustrative clinical threshold
          </span>
        )}
      </div>
    </div>
  )
}