# AI development log

## 2026-12-13 — Tim: Phase 1 foundation

Student request: Build StaySmart for budget-conscious travelers using the professor's final-app starter. Inspect README, dependencies, database connection and files; preserve architecture and configuration; build real Airbnb search cards and responsive StaySmart branding; add Search, Trip Budget Planner and Saved Listings navigation with clearly labeled placeholders; separate team feature files; document ownership, interfaces and setup; handle loading, empty results, images and connection failures; keep credentials in ignored environment variables; create README and PROMPTS; run real checks, review security and commit. Do not implement either planned feature, create indexes, modify shared listings, expose credentials or fabricate evidence.

Actions: Read starter instructions and inspected real MongoDB documents before implementation. Built read-only Express search and plain JavaScript UI, separated feature placeholders, documented contracts and added focused tests. Preserved course connection template and Codespaces configuration. Updated MongoDB driver after npm audit reported a vulnerability.

## Actual development observations

- Initial database check inside the restricted environment failed at DNS resolution. A network-enabled check succeeded and reported 5,555 documents; this was an environment restriction, not evidence of a bad password.
- AI attempted GitHub collaboration invitations using an unsupported email invitation API, which returned 404. No invitations were sent. Use teammates' GitHub usernames through the collaborators API or repository Settings UI.

## Future team entries

Append each request, the resulting change, actual test evidence, and any actual AI mistake plus how it was detected. Choose a genuine app-development error for the final video; do not invent one or claim a pending test passed.
