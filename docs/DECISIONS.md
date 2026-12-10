# Decision log

One-line index of decisions. The controlling specification is `docs/MASTER_PROMPT.md`; change a decision only through a documented ADR as required by that brief.

- D-01: Strict TypeScript, Node.js 22 LTS, npm workspaces, Vitest, and Vite are the approved project stack (Master Brief §5).
- D-02: R0 is limited to the event-driven digital kernel, gates, tests, and console demo (Master Brief §11).
- D-03: `packages/core` stays independent of browser and DOM APIs (Master Brief §6.1 and §5).
- D-04: Human commits use each contributor's own GitHub noreply identity; no AI co-author trailer by default (Master Brief §16.5).
