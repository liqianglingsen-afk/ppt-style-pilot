# PPT Style Pilot

PPT Style Pilot is a Codex plugin that turns a presentation brief into an
explicit visual design contract before authoring. It ranks 14 presentation
styles, creates an executable style specification, and coordinates research,
asset sourcing, slide authoring, and visual quality assurance.

It is designed for PowerPoint and Google Slides workflows where a user wants a
polished visual direction without having to know design terminology.

## What it includes

- A 14-style presentation library with compatible and blocked style pairings.
- A deterministic matcher that ranks styles from audience, purpose, content
  density, brand character, and delivery constraints.
- A style-spec builder for palette, typography, layouts, imagery, charts, and
  visual prohibitions.
- Workflow and QA guidance that keeps output editable and asks for source and
  license tracking.
- Node.js validation and matching tests with three representative fixtures.

## Install in Codex

This repository is structured as a Codex marketplace. Clone or download it,
then add the repository root as a plugin marketplace in the current Codex
desktop app or CLI and install `ppt-style-pilot` from the
`ppt-style-pilot-marketplace` marketplace.

The exact import control can vary by plan and workspace. In a Business,
Enterprise, or Edu workspace, an administrator may need to make the plugin
available in **Workspace settings → Plugins**. The plugin is local/Codex
oriented; placing this repository on GitHub alone does not add it to the
public ChatGPT Plugin Directory.

## Use

After installation, use one of the starter prompts:

```text
为这份内容自动匹配最佳 PPT 风格并制作演示文稿。
比较三个适合这份路演的视觉方向，再生成最佳方案。
按照品牌资料规划并制作一份审美高级的 PPT。
```

The plugin uses the host environment's Presentations capability as the PPTX
authoring engine. Availability of that capability depends on the user's
Codex/ChatGPT plan and workspace configuration.

## Development and validation

The scripts have no npm package dependency. With Node.js 20 or later, run:

```bash
node plugins/ppt-style-pilot/skills/ppt-style-pilot/scripts/validate-library.mjs
node plugins/ppt-style-pilot/skills/ppt-style-pilot/scripts/test-matcher.mjs
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for the full manifest check and
contribution rules.

## Privacy, licensing, and status

The bundled matching scripts do not send telemetry or call external services.
They include links to design references but do not fetch them automatically.
Users are responsible for reviewing the licenses and attribution of all
material included in a delivered presentation.

Read the [Privacy Policy](PRIVACY.md), [Terms of Use](TERMS.md), and
[MIT License](LICENSE). This is an independent project and is not affiliated
with or endorsed by OpenAI.

PPT Style Pilot is not yet a public ChatGPT App. Publishing it to the ChatGPT
Plugin Directory will require a separately hosted Apps SDK/MCP application and
OpenAI review.
