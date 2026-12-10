# DAIRA status

**Release:** R0 — private walking skeleton  
**State:** Repository bootstrap prepared; R0 kernel not yet implemented or verified.  
**Last updated:** 2026-12-10

## Baseline
- This starter was assembled from the approved Master Brief.
- No project code has been run on Fajer's Windows machine.
- No GitHub repository, remote, branch protection, or collaborator invitation has been created from this environment.
- `package-lock.json` is intentionally not fabricated; generate it on the project machine with `npm install` and commit it after review.

## Done
- [x] R0 repository rules and minimal package skeleton prepared.
- [x] Master Brief copied to `docs/MASTER_PROMPT.md`.
- [x] First R0 Task Card drafted.

## In progress
- [ ] Install and verify Node 22.23.5, Git, GitHub CLI, and OpenCode on each contributor machine.
- [ ] Initialize Git with each human's own identity and create the GitHub remote.
- [ ] Execute Task Card T-0001: event-driven kernel and gates.

## Next
1. Generate `package-lock.json` locally and run `npm run check`.
2. Create the GitHub repository and push the bootstrap commit.
3. Create `agent/T-0001-fajer`, then run the R0 kickoff with `auto:architect`.

## Known issues / not verified
- No kernel implementation or known-answer tests exist yet.
- No `npm run demo` implementation exists yet; it is part of T-0001.
- No GitHub Actions workflow exists yet; do not require a CI status check until the actual workflow check name exists.
- Node 22 is Maintenance LTS with a scheduled 2027-04-30 end-of-life; the brief specifies Node 22, so this starter follows it, but the team should decide by ADR whether to move to Node 26 before the v1.0 window.
- FreeLLMAPI chains and OpenCode tool-calling have not been probed on the human's machine.

## Needs the human
- GitHub organisation name and two contributor GitHub usernames.
- GitHub noreply email copied from account settings.
