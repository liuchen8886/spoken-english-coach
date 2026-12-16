# Source Project Context

This design-system workspace was created from an existing OpenDesign project. Treat the copied project files as the primary source evidence for the generated design system.

## Source project

- Source project id: 796d1d59-166a-422c-b91e-e8ee5207f6ab
- Source project name: 响应式 Web 原型
- New design-system project id: 4082e9f0-68d2-4650-8a62-2c83efb2676d
- New design-system id: user:web-design-system
- Source skill id: brainstorming
- Source design system id: (none)

## Source metadata

```json
{
  "kind": "prototype",
  "nameSource": "agent",
  "linkedDirs": [
    "./prototype-design"
  ],
  "strategyBinding": {
    "schemaVersion": 1,
    "provenance": "automatic_default",
    "taskProfile": "prototype",
    "boundAt": 1797230970761
  }
}
```

## Copied files

- topics.js
- progress.js
- app.js
- index.html
- welcome.js
- welcome.css
- words.js
- voice.js
- training.css
- ui.css
- spec.md

## Skipped files

- (none)

## Generation contract

- Read this file before editing design-system outputs.
- Read the copied files directly from the project workspace; they are source evidence, not generated design-system output.
- Preserve high-signal assets, source examples, UI surfaces, copy, tokens, typography, and interaction patterns from the copied project.
- Generate a reusable OpenDesign design-system package in this same project: DESIGN.md, README.md, SKILL.md, colors_and_type.css, context/provenance, focused preview cards, preserved assets/build/fonts when available, and ui_kits/app/.
- Before final response, run `"$OD_NODE_BIN" "$OD_BIN" tools connectors design-system-package-audit --path . --fail-on-warnings` and fix every actionable issue.
