# AI development log

## Building with AI — video summary

### A prompt that worked well

The following is a shortened excerpt of the initial English project request; the detailed request is recorded below.

> Inspect the existing starter repository, README, dependencies, database connection, and file structure before making changes. Preserve the professor's existing database connection configuration and starter architecture. Set up a working Airbnb search page using the real course dataset. Handle loading states, empty search results, missing listing images, and database connection errors. Do not fabricate test results.

**Why it helped:** The request defined the architecture, real-data requirement, and observable success conditions. The agent inspected real records, preserved Express and plain JavaScript, and built a search page that we checked against MongoDB results.

### An AI-generated result we corrected

**Problem:** The original index comparison omitted the minimum-night condition used by the Budget Planner. It measured a simpler query, so its document counts did not describe the complete app query.

**How we caught it:** During integration, we compared the experiment with the server's actual filter in `lib/budget.js` and found the missing condition.

**Correction:** The comparison now imports the same budget filter and projection as the app. We reran all strategies and verified they returned identical ordered listing IDs. The automatic query selected `idx_market_country_id` and examined 29 documents; the forced collection-scan baseline examined 5,555. See [recorded results](docs/index-results.json).

**What we learned:** An AI-generated experiment can run successfully while testing the wrong query. We needed to verify that the experiment represented the feature users actually run.

---

## Request history

Requests originally written in Chinese are presented below as English translations. Summaries and excerpts are labeled; they are not represented as verbatim English prompts.

## 2026-12-13 — Tim: Phase 1 foundation

Student request: Build StaySmart for budget-conscious travelers using the professor's final-app starter. Inspect README, dependencies, database connection and files; preserve architecture and configuration; build real Airbnb search cards and responsive StaySmart branding; add Search, Trip Budget Planner and Saved Listings navigation with clearly labeled placeholders; separate team feature files; document ownership, interfaces and setup; handle loading, empty results, images and connection failures; keep credentials in ignored environment variables; create README and PROMPTS; run real checks, review security and commit. Do not implement either planned feature, create indexes, modify shared listings, expose credentials or fabricate evidence.

Actions: Read starter instructions and inspected real MongoDB documents before implementation. Built read-only Express search and plain JavaScript UI, separated feature placeholders, documented contracts and added focused tests. Preserved course connection template and Codespaces configuration. Updated MongoDB driver after npm audit reported a vulnerability.

## Actual development observations

- Initial database check inside the restricted environment failed at DNS resolution. A network-enabled check succeeded and reported 5,555 documents; this was an environment restriction, not evidence of a bad password.
- AI attempted GitHub collaboration invitations using an unsupported email invitation API, which returned 404. No invitations were sent. Use teammates' GitHub usernames through the collaborators API or repository Settings UI.

## Future team entries

Append each request, the resulting change, actual test evidence, and any actual AI mistake plus how it was detected. Choose a genuine app-development error for the final video; do not invent one or claim a pending test passed.


## 2026-12-13 — Tim: complete my app-building part

Prompt (English translation): “Please continue and complete my part of building this app.” Follow-up (English translation): “Please also make the overall website look polished and distinctive. I do not want it to look like everyone else’s project.”

Implemented Trip Budget Planner with database-side filtering, exact cents rounding, destination-specific currency, minimum-night eligibility and per-card trip estimates. Redesigned the UI as an editorial travel site with paper/pine/terracotta colors, real listing photo, travel-stamp composition and responsive forms. Left Emma’s Saved Listings and Daniel’s index work unimplemented. Read real destination groups before defining supported destinations. Validated actual API results and browser behavior; see docs/TESTING.md.

Actual testing mistake: the AI test initially expected a 0.01 total budget for 5 nights to return 200, but server validation correctly returned 400 because this cannot allow even one cent per night. Updated the empty-result test to 0.05 and separately verified the invalid input. This is a test-expectation error, not a fabricated app bug.

## 2026-12-16 — Team09: create and verify the team-owned index

Prompt: “Please create scripts/createIndex.js to safely create idx_market_country_id on info430_apps.team09_listings with address.market, address.country_code, and _id ascending; run both index scripts and the available tests without modifying sample_airbnb or .env.” Added an idempotent index script, made the comparison script load .env and target only the team collection, and verified both scripts plus all four tests.

## 2026-12-16 — Team09: reproduce index comparison experiment

Prompt: “Correct scripts/compareIndexes.js to reproduce the Porto/PT query with Decimal128 price bounds 0–100 inclusive, `_id` sort, limit 25, hinted `_id_` and `idx_market_country_id`, and an unhinted automatic-plan run; print document/key counts, results, and winning index without changing indexes or .env.” Updated and ran the script; the hinted runs examined 364 and 28 documents respectively, and the automatic plan chose `idx_market_country_id` and examined 28.

## 2026-12-17 — Tim: inspect team progress and complete remaining app

Prompt (English translation): “Please check GitHub to see what work remains, and help us continue Emma’s assigned section.” Follow-up (English translation): “Please complete as much of our app as possible, as soon as you can. We will address the video recording afterward.”

Inspected main, Daniel’s index branch and PR #1. Incorporated commit 80735ac, implemented server-backed anonymous Saved Listings with repeat-save protection and cookie isolation, integrated shared Save buttons into Search and Budget Planner, pointed runtime defaults at the existing team collection, aligned index evidence with the actual app query, and completed integration tests, browser refresh/removal verification, README and current API documentation. Did not record or claim a completed video.

Actual AI-related integration correction: the generated index experiment omitted the app’s minimum-night filter. Comparing it with server.js/lib/budget.js caught the mismatch: the old 364/28 counts were for a different query. The corrected script imports the actual budget filter and projection, returning identical IDs across all strategies; current work counts are 397/29 versus _id_, or 5,555/29 versus forced collection scan. This is suitable for explaining how we checked AI-generated database evidence; it is not a claim that the index itself was broken.


## 2026-12-17 — Tim: prepare the AI-development explanation

Request summary (English translation): Explain how the Building with AI section meets the assignment, translate the Chinese prompt entries into English, and make the documented example clear and meaningful for the video.

Translated the request entries, labeled translations and excerpts, and added a concise video summary of a successful prompt, the actual query mismatch, how it was detected, and the verified correction. Application code and database results were unchanged.


## 2026-12-17 — Tim: add the final demo video

Tim supplied the completed Google Drive video link. Added it near the top of README and replaced the recording placeholder with the final access/submission checklist. Public playback, duration and video contents were not independently verified.
