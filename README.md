# StaySmart

**Find your stay. Stay within budget.** A web app for budget-conscious travelers to explore 5,555 real Airbnb listings, plan accommodation costs, and keep a persistent shortlist.

![StaySmart home](docs/images/staysmart-home.jpg)

**Demo video:** Pending team recording and upload. Add the viewable-by-link video URL here before final submission.

**Team09:** Tim, Emma, Daniel — UW INFO 430, Milestone 5.

## What works

- **Search:** literal city/neighborhood/country search, real images and listing details, ratings out of 100, 24 cards per page.
- **Trip Budget Planner:** select a destination, enter a total room budget and nights; MongoDB filters by destination, nightly price and recorded minimum nights. Cards show estimated room total and budget left over.
- **Saved Listings:** save/remove from Search or Budget Planner, revisit the shortlist, and refresh without losing it. Records live in `info430_apps.team09_saved`, with a random HTTP-only browser cookie identifying each anonymous shortlist. Up to 100 unique stays per browser.
- **Fast-search challenge:** the actual budget query automatically uses Daniel’s `idx_market_country_id` index on `info430_apps.team09_listings`.

## Run in Codespaces or locally

Requires Node.js 22 or newer. Use your own Codespace from this repository (green **Code → Codespaces → Create codespace on main**), or clone it locally.

1. Run `npm ci`.
2. Copy `.env.example` to `.env`. Replace `PASSWORD` with the course **MongoDB Milestone 5 password** from Canvas. URL-encode the password portion if it contains URI special characters.
3. Set `TEAM=team09`, `MONGODB_DB=sample_airbnb`, and `APP_DB=info430_apps`.
4. Run `npm run check`, then `npm start`.
5. Open the link printed by the server: locally [http://localhost:3000](http://localhost:3000); in Codespaces, the forwarded HTTPS URL.

The application defaults to the existing team-owned `info430_apps.team09_listings` collection, not the shared source. Optional `LISTINGS_DB` / `LISTINGS_COLLECTION` override this for explicit troubleshooting. Daniel’s projected copy and indexes already exist in the course cluster. Do not recreate the copy or modify shared records for normal setup. The original starter and SQL connectivity checker are retained in [starter instructions](docs/STARTER.md); this application uses MongoDB.

Each teammate configures their own ignored `.env`. Never paste credentials into frontend code, GitHub, screenshots or video. MongoDB Atlas works without UW VPN. GitHub stores the code; the app must run locally or in Codespaces to serve pages.

## Try the complete flow

1. Search `Porto` and press **Save** on a listing.
2. Open **Saved Listings**, refresh the page and verify it remains; press **Saved** on the card to remove it.
3. Open **Trip Budget Planner**, choose Porto, enter **500 EUR** and **5 nights**. The cap is **100 EUR/night**; save any result directly from this page.
4. Try **100 EUR / 3 nights**: the cap is **33.33**, rounded down so the room total cannot exceed the entered budget.

These are historical listing amounts, not current offers. Prices use the selected destination’s currency without conversion; estimates exclude taxes, cleaning fees and other charges. Minimum-night compatibility is checked, but date availability and bookings are not implemented. Saved lists belong to this browser/cookie, not a login account; clearing cookies or switching browser starts another list.

## Database challenge: reproduce the actual query

Run `npm run compare:indexes`. It calls the same `budgetPlan`, `budgetFilter` and card projection as the server: Porto/PT, 500 total, 5 nights, price 0–100, minimum nights ≤5, `_id` sort and limit 25. The UI displays 24 and uses row 25 to decide whether another page exists.

Measured December 17, 2026:

| Query strategy | Documents examined | Keys examined | Returned |
|---|---:|---:|---:|
| Forced collection-scan baseline (`$natural`) | 5,555 | 0 | 25 |
| Default `_id_` index baseline | 397 | 397 | 25 |
| Daniel’s destination index | 29 | 29 | 25 |
| Actual automatic selection, no hint | 29 | 29 | 25 |

All four produced the same ordered listing IDs. The automatic winning index was `idx_market_country_id`, with keys `{ "address.market": 1, "address.country_code": 1, "_id": 1 }`. This narrows to one market/country and preserves the requested ID order; MongoDB still checks price and minimum nights on candidate documents. Compared with the collection scan, documents examined fell about **99.5%**. These are work counts, not a speed guarantee.

The collection-scan baseline intentionally bypasses already-existing indexes; it is **not** a literal measurement taken before index creation. No index was dropped for the experiment. Daniel’s earlier 364/28 result used a query without the minimum-night condition; the current 397/29 result includes it and matches the app. Full output: [index-results.json](docs/index-results.json). Free-text substring search is a separate query and is not claimed to benefit from this destination index.

## Verification and architecture

- `npm test`: 4 focused unit tests.
- `npm run test:integration`: opt-in test using real MongoDB and a temporary local HTTP server. It checks search, budget eligibility, persistent saves, concurrent repeat saves, browser isolation, validation, mutation protection and removal. It removes only the anonymous test document it creates.
- `npm run compare:indexes`: read-only query evidence; writes sanitized results to `docs/index-results.json`.

Express serves plain HTML/CSS/JavaScript. Browser calls `/api/listings`, `/api/destinations` and `/api/saved`; only the server connects to MongoDB. Source records are never modified. Favorites use an atomic bounded `$addToSet` in one document per browser, so concurrent repeats cannot create duplicates. Safe JSON errors avoid exposing connection details.

See [team interfaces](docs/TEAM.md), [actual test evidence](docs/TESTING.md), and [AI requests and corrections](PROMPTS.md).

## Remaining submission work

The app and database integration are complete. Record/upload the 3–5 minute team demo, add its link at the top of this README, verify anyone with the link can view it, and submit that video URL plus this public repository URL. Instructor approval is needed for any exception to the stated requirement that every member speaks; no exception has been assumed here.
