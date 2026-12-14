# StaySmart

**Find your stay. Stay within budget.** A destination search for budget-conscious travelers, built on real Airbnb listings with MongoDB Atlas.

![StaySmart home](docs/images/staysmart-home.jpg)
**Demo video:** pending team recording (3–5 minutes, all three members speak).
**Status:** Working listing search and Trip Budget Planner. Saved Listings and the index challenge remain in team development.

## Run locally or in Codespaces

Requires Node.js 22 or newer. The professor's Codespaces configuration is retained.

1. Clone this repository and run `npm ci`.
2. Copy `.env.example` to `.env`. Replace `PASSWORD` with the course **MongoDB Milestone 5 password** from Canvas. For special characters, URL-encode the password portion. Never commit the resulting file.
3. Set `TEAM=team09`. Retain `MONGODB_DB=sample_airbnb` and `APP_DB=info430_apps`.
4. Run `npm run check` to check the connection, then `npm start`.
5. Open the link printed by the server (locally, http://localhost:3000). Search for `Porto` or `Montreal`.

Each teammate needs their own ignored `.env`, including in Codespaces. No database credentials belong in GitHub issues, screenshots, videos, or frontend JavaScript. MongoDB Atlas works without UW VPN. The starter's SQL settings and checker remain available, but this app's Airbnb search uses MongoDB only.

## Current foundation

- City, neighborhood and country search; 24 listing cards per page with pagination.
- Real listing pictures, names, recorded nightly amounts, room types and ratings out of 100.
- Loading, empty, connection error and missing image states; responsive layout and keyboard navigation.
- Trip Budget Planner: destination-specific currency, total budget and nights, database-side price and minimum-night filtering, estimated trip room cost and remaining budget.
- Editorial travel design with responsive layouts and an isolated Saved Listings integration module.
- Read-only queries against the course listings. No new collections, writes or indexes in Phase 1.

The course collection contains 5,555 historical records. Prices are local listing currency amounts, not a common USD currency; taxes, fees and current availability are not represented. Budget planning selects one market and country with an explicitly labeled currency. It does not convert currencies; unusual or unclassified markets are excluded.

## Team development

See [ownership and API contracts](docs/TEAM.md), [test evidence](docs/TESTING.md), [AI prompt log](PROMPTS.md), and the [original starter instructions](docs/STARTER.md). Run `npm test` for focused validation tests. Database checks require network access and a configured `.env`.

## Milestone 5 remaining work

Tim: integrate teammates’ completed features, final regression testing and video assembly. Budget Planner and initial screenshot are complete. Emma: MongoDB-backed Saved Listings, functional testing, final README and AI reflection. Daniel: team-owned collection copy, search index, genuine before/after execution statistics. Record only actual results and actual AI errors. Submit the public repository and publicly viewable video links by December 16, 2026, 11:59 PM Seattle time.
