# SpeakFlow source provenance

The [handoff](source-context.md) identifies 响应式 Web 原型, project `796d1d59-166a-422c-b91e-e8ee5207f6ab`. The copied implementation and product specification are the evidence. The previous DESIGN.md was an unfilled outline. The [original example](../examples/source/index.html) and its ten companion files preserve the supplied implementation and text unchanged. The original root files are also untouched.

| Source in examples/source/ | What it establishes | Reuse |
| --- | --- | --- |
| index.html | Chinese document language, layout primitives, aside, main, dialog, live status, script order | UI kit shell |
| app.js | Mark, sound illustration, outlined glyphs, seed accounts, weekly cells, scheduling and task states | assets/, build/, components and daily preview |
| ui.css | Colors, type stacks, shell thresholds, panels and controls | colors_and_type.css and app styles |
| training.css | Brief, timed call, waveform animation, answer and review rows | Voice and phrase surfaces |
| welcome.js + welcome.css | Three-step guide, four scenarios, extra glyphs, split pane | Onboarding and scenario controls |
| topics.js | One active plan, editable goals, pause and archive flows | Topic management |
| voice.js | English role brief, timed turns, local recording and sample feedback | Practice kit |
| words.js | Stages, mastery, retrieval, evidence and phrase history | Notebook and practice kit |
| progress.js | Chart buckets, comparison, account switching | Progress and settings |
| spec.md | User need, 14-day interview example, assessment boundaries and expected behavior | Product context and language rules |

The asset record is [assets/credits.json](../assets/credits.json). The logo and sound curves are direct SVG extractions with standalone dimensions. The wordmark combines the original square and live type with the onboarding spacing. The avatar is an initial derived at runtime. There were no separate photos, tray icons, binary app icons or font files. The 28 individual SVG glyphs and their JavaScript path table share the original coordinates. No external imagery or font redistribution is involved.

The app kit starts with the populated learner to make the daily screen immediately visible. Its storage is independent of the original. The source opens with a new learner. Both paths remain available. The preview gallery uses English labels, Chinese product copy and English learning examples. Its sample tasks and progress come from the seeded account. Tokens like the spacing scale name repeated measurements in the source. The gallery navigation and specimen labels are documentation conventions.

The product specification describes a future service. The copied code demonstrates local behavior and simulations. Browser audio capabilities vary. No hosted speech recognition, account synchronization or independent scoring service is provided.
