# Contributing

## Development principles

- Keep presentation text, charts, tables, and simple diagrams editable.
- Treat supplied templates and brand assets as the primary visual authority.
- Do not add credentials, API keys, or proprietary presentation files to the repository.
- Preserve source and license information for external visual references.

## Checks

Run these from the repository root with Node.js 20 or later:

```bash
node plugins/ppt-style-pilot/skills/ppt-style-pilot/scripts/validate-library.mjs
node plugins/ppt-style-pilot/skills/ppt-style-pilot/scripts/test-matcher.mjs
```

For a full plugin-manifest check, install PyYAML and run:

```bash
python3 -m pip install pyyaml
python3 /path/to/plugin-creator/scripts/validate_plugin.py plugins/ppt-style-pilot
```

Please include an updated fixture when changing style scores, compatibility,
or matching logic.
