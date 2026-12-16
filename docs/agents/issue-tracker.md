# Local Markdown issue tracker

Issues and specs live under `.scratch/` in this project.

## File layout

- Use one directory per feature at `.scratch/<feature-slug>/`.
- Store the spec at `.scratch/<feature-slug>/spec.md`.
- Store each implementation ticket in its own file at `.scratch/<feature-slug>/issues/<NN>-<slug>.md`. Number tickets from `01`.
- Record the issue's current state in a `Status:` line near the top. Use the label strings in `triage-labels.md`.
- After implementation passes acceptance, set the issue's `Status:` to `done`. This satisfies any `Blocked by` condition that references the issue.
- Append conversation history under `## Comments` at the end of the issue.

## Publishing and fetching

When a skill asks you to publish a spec or issue, create its file at the path above and create parent directories as needed. To fetch a ticket, read the referenced file or locate it by number in the relevant feature directory.

## Wayfinding

- Store the map at `.scratch/<effort>/map.md` with `Notes`, `Decisions-so-far`, and `Fog` sections.
- Store one child ticket per file at `.scratch/<effort>/issues/NN-<slug>.md`, numbered from `01`. Put the question in the body. Use `Type:` with `research`, `prototype`, `grilling`, or `task`. Use `Status:` to record `claimed` or `resolved`.
- Record dependencies as `Blocked by: NN, NN`. A ticket is unblocked when each listed dependency has `Status: resolved` or `Status: done`.
- Choose the lowest-numbered open, unblocked, unclaimed ticket. Set `Status: claimed` and save before starting work.
- To resolve a ticket, append the answer under `## Answer`, set `Status: resolved`, and add a brief summary and link to the map's `Decisions-so-far` section.
