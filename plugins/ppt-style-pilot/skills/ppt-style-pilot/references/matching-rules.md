# Matching rules

## Scoring

Compare the brief target vector with every style vector using weighted normalized distance:

```text
fit = 100 × (1 - weighted_absolute_distance / 9)
score = fit - hard_constraint_penalties
```

The twelve dimensions are clarity, trust, emotion, premium, innovation, warmth, density, data,
photography, stage, reading, and experimentation.

Use higher weights for the three or four properties most important to the task. Avoid giving every
dimension a large custom weight because that makes the explanation meaningless.

## Constraints

- Block styles explicitly listed in `blockedStyles`.
- Penalize styles above `maxExperimentation`.
- Penalize styles below `minTrust`.
- When `regulated` is true, heavily penalize experimentation above 6.
- When `requiresData` is true, penalize data capability below 7.
- When `requiresPhotography` is true, penalize photography capability below 7.

Constraints reduce scores rather than silently changing style data. Always retain penalty reasons
in the ranking output.

## Pairing

Start with each of the top three eligible primary styles. Select an auxiliary style only from
`recommendedPairs` and never from `blockedPairs`. Favor an auxiliary that:

1. appears in the top half of the ranking,
2. supplies a capability the primary lacks,
3. does not duplicate the primary's entire visual grammar.

Use 75/25 as the default ratio. Reduce the auxiliary to 15–20% for luxury, regulated, or highly
formal contexts.

## Confidence

- High: first place leads second by at least 6 points.
- Medium: lead is 3–5.99 points.
- Low: lead is below 3 points.

For low confidence, recommend three real-content preview slides per candidate before full authoring.
For medium confidence, show candidates unless the user asked for automatic execution. For high
confidence, proceed automatically unless the user requested comparison.
