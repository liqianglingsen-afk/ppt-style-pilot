---
name: ppt-style-pilot
description: Automatically analyze presentation briefs, rank and combine 14 high-quality visual styles, create an executable style specification, and orchestrate research, asset sourcing, official Presentations authoring, and visual QA. Use when Codex needs to create or restyle a PowerPoint or Google Slides presentation and the user wants automatic style selection, high aesthetic quality, style recommendations, real-content previews, brand-aware direction, or a complete polished deck without needing design terminology.
---

# PPT Style Pilot

Turn business intent into an explicit design contract before authoring slides. Use the official
Presentations skill as the only PPTX authoring engine; this skill selects the visual route and
coordinates supporting research, imagery, provenance, and QA.

## Workflow

1. Inspect the user's content, existing deck, reference deck, brand assets, and requested output.
2. Build a structured brief using `references/style-schema.md`.
   - Infer obvious fields from supplied content.
   - Ask at most three plain-language questions only when missing information would materially
     change the result.
   - Never require the user to name a design style.
3. Apply hard constraints before aesthetic scoring. Read `references/matching-rules.md`.
4. Save the structured brief as JSON and run:

   ```bash
   node scripts/match-styles.mjs \
     --brief <brief.json> \
     --out <style-ranking.json>
   ```

5. Present three candidates when the user asks to choose, compare, or preview. Otherwise select the
   highest-confidence candidate automatically.
6. Build the executable design contract:

   ```bash
   node scripts/build-style-spec.mjs \
     --ranking <style-ranking.json> \
     --out <style-spec.json>
   ```

7. Plan the narrative and slides before sourcing visuals. Keep one communication task per slide.
8. Follow `references/orchestration-policy.md` to research claims, source or generate visuals,
   preserve provenance, and invoke Presentations.
9. Pass the selected style as explicit custom formatting to Presentations. Do not allow the default
   Codex Grid route to override the selected design contract.
10. Render and inspect every final slide. Apply every gate in `references/qa-standards.md`.

## Required intermediate artifacts

Keep these files in the presentation scratch workspace:

- `brief.json`: normalized intent, audience, content, delivery, and constraint values.
- `style-ranking.json`: ranked styles, scores, penalties, confidence, and pairings.
- `style-spec.json`: palette, typography, layout, imagery, chart, page-type, and prohibition rules.
- `deck-plan.json`: one record per slide with communication goal, content, layout, and asset need.
- `source-ledger.json`: claims, images, case links, licenses, and fallback decisions.
- `qa-report.json`: automated checks plus full-size visual inspection status.

## Decision rules

- Treat a user-provided deck or template as the primary visual authority. Use matching only to fill
  missing rules or recommend a restyle when requested.
- Use a primary style at 70–85% and at most one auxiliary style at 15–30% for the MVP.
- Prefer the most restrained style that satisfies the communication goal when two candidates tie.
- Do not imitate a case study slide-for-slide. Use case links as design research and attribution.
- Do not use unexplained neon gradients, excessive glass cards, dense UI panels, or decorative
  charts unless the selected style explicitly supports them.
- Preserve editable text, charts, tables, and simple diagrams in the delivered PPTX.

## Resources

- Read `references/style-schema.md` when producing or validating a brief.
- Read `references/matching-rules.md` when explaining rankings or adjusting weights.
- Read `references/orchestration-policy.md` before calling research, image, browser, or
  Presentations tools.
- Read `references/qa-standards.md` before delivery.
- Treat `assets/style-library/styles.json` and `assets/style-library/compatibility.json` as the
  canonical style data.
- Run `node scripts/test-matcher.mjs` after modifying scoring logic or style vectors.
