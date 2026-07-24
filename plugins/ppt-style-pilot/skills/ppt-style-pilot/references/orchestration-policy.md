# Tool orchestration policy

## Authoring boundary

Use the official Presentations skill as the only PPTX authoring engine. Use its current
`@oai/artifact-tool` JavaScript workflow, workspace conventions, rendering tools, and overlap
checks. Do not introduce `python-pptx` or a parallel slide-generation engine.

Pass `style-spec.json` as explicit custom formatting. User references and templates override the
style library. The selected style overrides the default no-direction template route.

## Research and assets

- Use web research for current facts, precise source attribution, and case links.
- Use image search for photographic assets. Check intended crop and placement before downloading.
- Use image generation when no suitable licensed or sourceable visual exists, or when a custom
  conceptual image is materially better.
- Use Browser or Chrome only for pages requiring interaction or a sourced case screenshot.
- Cache downloaded assets in the presentation scratch workspace.
- Record source URL, creator or publisher, retrieval date, license status, intended use, and local
  filename in `source-ledger.json`.

Do not block an entire deck on one slow website. Use two bounded retries, then switch to an
alternate source or record a fallback.

## Preview mode

When comparison is needed, create three representative slides from the user's real content:

1. title or opening proposition,
2. evidence, data, or product explanation,
3. emotionally or visually distinctive closing or case slide.

Keep copy and facts identical across candidates so the comparison measures visual direction rather
than content differences.

## Output

Deliver the editable PPTX and, when useful, a concise recommendation report. Keep scratch JSON,
source notes, previews, and QA artifacts in the scratch workspace unless the user requests them.
