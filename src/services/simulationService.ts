export interface PowerInputs {
  sampleSize: number
  effect: number
  standardDeviation: number
  dropoutRate: number
  alpha: number
  allocationRatio: number
  clinicalThreshold: number
}

export function normalCDF(x: number): number {
  const sign = x < 0 ? -1 : 1
  const z = Math.abs(x) / Math.sqrt(2)

  const t = 1 / (1 + 0.3275911 * z)

  const erf =
    1 -
    (
      (
        (
          (
            1.061405429 * t -
            1.453152027
          ) * t +
          1.421413741
        ) * t -
        0.284496736
      ) * t +
      0.254829592
    ) *
      t *
      Math.exp(-z * z)

  return 0.5 * (1 + sign * erf)
}

export function normalQuantile(p: number): number {
  let low = -10
  let high = 10

  for (let i = 0; i < 80; i++) {
    const mid = (low + high) / 2

    if (normalCDF(mid) < p) {
      low = mid
    } else {
      high = mid
    }
  }

  return (low + high) / 2
}

export function calculatePower(input: PowerInputs) {
  const treatmentRandomized = Math.round(
    input.sampleSize *
      input.allocationRatio /
      (1 + input.allocationRatio),
  )

  const controlRandomized =
    input.sampleSize - treatmentRandomized

  const treatmentN = Math.max(
    1,
    Math.floor(
      treatmentRandomized * (1 - input.dropoutRate),
    ),
  )

  const controlN = Math.max(
    1,
    Math.floor(
      controlRandomized * (1 - input.dropoutRate),
    ),
  )

  const effectiveN = treatmentN + controlN

  const standardError =
    input.standardDeviation *
    Math.sqrt(1 / treatmentN + 1 / controlN)

  const criticalValue = normalQuantile(
    1 - input.alpha / 2,
  )

  const noncentrality =
    Math.abs(input.effect) / standardError

  const power =
    normalCDF(noncentrality - criticalValue) +
    normalCDF(-noncentrality - criticalValue)

  // Negative effects favor treatment.
  // This is the probability that the estimated effect
  // is more favorable than the selected threshold,
  // assuming the true effect and variance are fixed.

  const thresholdProbability = normalCDF(
    (-input.clinicalThreshold - input.effect) /
      standardError,
  )

  const confidenceCritical = normalQuantile(0.975)

  return {
    power: Math.min(1, Math.max(0, power)),
    effectiveN,
    treatmentN,
    controlN,
    standardError,
    lower: input.effect - confidenceCritical * standardError,
    upper: input.effect + confidenceCritical * standardError,
    thresholdProbability,
  }
}

export function requiredSampleSize(
  input: PowerInputs,
  targetPower = 0.8,
): number | null {
  if (Math.abs(input.effect) < 0.000001) {
    return null
  }

  let low = 4
  let high = 100000

  if (
    calculatePower({
      ...input,
      sampleSize: high,
    }).power < targetPower
  ) {
    return null
  }

  while (low < high) {
    const mid = Math.floor((low + high) / 2)

    const result = calculatePower({
      ...input,
      sampleSize: mid,
    })

    if (result.power >= targetPower) {
      high = mid
    } else {
      low = mid + 1
    }
  }

  return low
}