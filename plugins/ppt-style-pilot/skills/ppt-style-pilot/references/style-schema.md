# Brief and style-spec schemas

## Brief

Create a JSON object with this shape:

```json
{
  "title": "Example presentation",
  "objective": "Raise a seed round",
  "audience": ["venture investors"],
  "industry": "software",
  "delivery": "live",
  "content": {
    "slideCount": 15,
    "dataIntensity": "high",
    "photoIntensity": "low",
    "readingIntensity": "medium"
  },
  "targets": {
    "clarity": 9,
    "trust": 9,
    "emotion": 5,
    "premium": 7,
    "innovation": 7,
    "warmth": 4,
    "density": 7,
    "data": 8,
    "photography": 3,
    "stage": 8,
    "reading": 6,
    "experimentation": 4
  },
  "weights": {
    "clarity": 1.4,
    "trust": 1.4,
    "data": 1.3
  },
  "constraints": {
    "regulated": false,
    "requiresData": true,
    "requiresPhotography": false,
    "minTrust": 7,
    "maxExperimentation": 6,
    "blockedStyles": []
  }
}
```

All target values use an integer scale from 1 to 10. Omitted weights default to `1`. Omitted
constraints default to permissive values. Populate targets from communication needs, not from a
style name the user happens to mention.

## Style specification

The build script emits:

```json
{
  "schemaVersion": "1.0",
  "selection": {
    "primary": "swiss-style",
    "secondary": "data-storytelling",
    "ratio": {
      "primary": 0.75,
      "secondary": 0.25
    }
  },
  "palette": {},
  "typography": {},
  "layout": {},
  "imagery": {},
  "charts": {},
  "pageTypes": [],
  "forbidden": [],
  "caseLinks": []
}
```

Treat it as a design contract. When primary and secondary rules conflict, primary rules win.
Secondary rules may influence chart treatment, selected page types, or restrained accent details,
but must not create a second visual identity.
