# Team09 integrated app

## Contributions and current status

- Tim: repository, base search, design, Trip Budget Planner and final integration.
- Daniel: team-owned listings copy and indexes; PR #1, branch daniel-index-challenge, commit 80735ac incorporated into main history. His original scripts are retained/extended.
- Saved Listings and its testing/documentation were completed during final integration with Tim and AI assistance. The implementation is not attributed as code written by Emma.

## File ownership and integration points

| Area | Files |
|---|---|
| UI and navigation | public/index.html, public/styles.css, public/app.js |
| Budget | public/features/budget.js, lib/budget.js |
| Saved Listings | public/features/saved.js, routes/saved.js |
| MongoDB | lib/db.js, scripts/createIndex.js, scripts/compareIndexes.js |
| Test evidence | test/, scripts/testIntegration.js, docs/TESTING.md, docs/index-results.json |

Pull the latest main before editing. Coordinate shared-file changes. The card(stay, plan) renderer is used in all three views; it adds a shared savedButton(stay). Favorites state and controls are managed by initSaved({card}); the planner uses initBudget({card}).

## API

- `GET /api/listings?q=Porto&page=1`: literal case-insensitive destination substring search. Returns `{listings, page, hasMore}`; 24 cards per page, fetches 25 from MongoDB. No claim that substring search uses the destination index.
- `GET /api/destinations`: `{destinations:[{market,country,currency}]}`.
- `GET /api/listings?market=Porto&budget=500&nights=5&page=1`: exact market/country equality, Decimal128 range and minimum-night check. Also returns `plan:{market,currency,totalBudget,nights,maxNightly}`. Calls lib/budget.js, shared with the index comparison script.
- `GET /api/saved`: `{ids,listings,limit:100}` for the anonymous HTTP-only cookie identity. Creates a cookie if absent; does not create an empty MongoDB document on GET.
- `POST /api/saved`: JSON `{listingId:"10006546"}`; validates the listing exists, atomically adds its ID once. Returns `{saved:true,listingId}`.
- `DELETE /api/saved/:listingId`: removes that ID only for this browser; returns `{saved:false,listingId}`. Repeated deletion is harmless.

All mutation requests require `X-StaySmart: 1`, and POST accepts bounded JSON. No CORS allowance is added. The cookie is random, HTTP-only, SameSite=Lax, and marked Secure when HTTPS is detected. The database stores only a hash of the cookie as the owner key. Anonymous lists are not authenticated user accounts, and do not sync across devices or origins. Request errors are safe JSON; collection/database names cannot be supplied through browser input.

## Storage

Source remains sample_airbnb.listingsAndReviews. Runtime listing default is APP_DB plus TEAM + `_listings`: for team09, info430_apps.team09_listings. Both contain 5,555 records. All writes target APP_DB / TEAM + `_saved` only. Each document has `_id` (hashed browser token), `listingIds` (at most 100 unique IDs), and `updatedAt`. Atomic $addToSet / $pull preserve the list under concurrent writes; MongoDB’s built-in _id uniqueness needs no new favorites index.

Daniel's team copy retains all card and budget fields, including minimum_nights and address.country_code. Existing idx_market_country_id narrows market/country and returns IDs in order. Reproduce the exact current app query with `npm run compare:indexes`; no need to recreate or drop indexes. Original createIndex.js is idempotent and team09-specific; it is not run on app startup.

## Evidence correction

Daniel's original query did not include the planner’s minimum-night condition. Its 364→28 counts are historical evidence for that query. Final integration shares the actual filter/projection and measured 397→29 versus _id_, and 5,555→29 versus a forced collection scan. Automatic selection chose idx_market_country_id and returned the identical ordered 25 IDs. The baseline is a reproduced no-index scan, not a claim that indexes were dropped or that measurements occurred before creation. No execution-time improvement is claimed.
