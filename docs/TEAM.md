# Team09 integration contract

## Ownership

| Owner | Main files | Work remaining |
|---|---|---|
| Tim | public/index.html, public/styles.css, public/app.js, public/features/budget.js | Budget Planner and UI complete; final team integration pending |
| Emma | public/features/saved.js; future routes/saved.js | Saved Listings and README/testing |
| Daniel | lib/db.js, lib/listings.js; future scripts/index-challenge.js | MongoDB persistence support and index evidence |

Coordinate before editing shared files. Use feature branches and small commits; pull before starting. Never force-push shared work. Budget Planner is implemented in public/features/budget.js via initBudget({card}). Saved Listings still exports placeholder copy; coordinate its small app.js integration with Tim. The shared card(stay, plan) renderer supports ordinary and budget cards.

## Existing API

`GET /api/listings?q=Porto&page=1`

Returns `{ listings: [{ id, name, location, price, image, rating, roomType, minimumNights }], page, hasMore }`. Price is a number or null; rating is a score out of 100 or null. Images use HTTPS or null. Page size is 24. Invalid input returns 400; database failure returns 503 with a safe error. No raw database errors or credentials go to the browser.

Search builds an escaped, case-insensitive literal substring `$or` over address.market, suburb, government_area, country and street. It projects only card fields, sorts by `_id`, skips previous pages, and requests 25 rows to determine whether another page exists. It does not load reviews. An unanchored substring query will not automatically become selective after adding an ordinary index: Daniel must coordinate a changed query (for example exact destination equality and a nightly price range) with Tim and verify the actual app query with explain. Do not claim an index is used without evidence.

## Budget API and remaining Saved Listings interface

Budget is implemented: `GET /api/destinations` supplies supported market/country/currency selections. `GET /api/listings?market=Porto&budget=500&nights=5&page=1` returns the existing card DTOs plus `plan: {market,currency,totalBudget,nights,maxNightly}`. lib/budget.js validates a positive budget (at most two decimals, at most 1,000,000) and 1–365 whole nights. It calculates cents with integer arithmetic and rounds the nightly cap down. The MongoDB filter uses exact market/country equality and a Decimal128 price range, plus `$expr` / `$convert` for the dataset’s string minimum_nights field. Invalid or missing minimum_nights values are excluded. Client validation supplements server validation. Taxes/fees and availability are excluded. Daniel must retain minimum_nights and address.country_code in any projected team copy.

For the fast-search challenge, the budget query now provides exact destination equality plus price range in the actual UI. Daniel should use lib/budget.js to build the same filter and measure the winning plan and documents examined. Test indexes on the team copy only; no index has been created here.

Saved: Emma and Daniel add `GET /api/saved`, `POST /api/saved` with `{ listingId }`, and `DELETE /api/saved/:listingId`. Establish a server-validated per-browser identity (for example an HTTP-only cookie), not a shared global favorites list. Store only in `info430_apps.team09_saved`; do not modify listings. Do not accept arbitrary collection names from clients. Define authentication limits honestly: an anonymous browser identity is not a secure user account. Return safe listing DTOs compatible with the existing cards.

Database: Daniel can set LISTINGS_DB and LISTINGS_COLLECTION to a team-owned copy once ready. Default is the shared, read-only sample_airbnb.listingsAndReviews. Copy only needed fields, never the full reviews array. Index only the team copy. Capture the same query/results before and after, including totalDocsExamined and the winning plan. Phase 1 creates no index and performs no writes.

## Verify one result by hand

Search Porto. In MongoDB, run the same filter from lib/listings.js with q=Porto, the same projection, sort `{_id:1}` and limit 25. Compare the first listing name and its Decimal128 price to the first card. Do not compare the 24 displayed rows to the total matching collection size.
