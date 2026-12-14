# Team09 integration contract

## Ownership

| Owner | Main files | Work remaining |
|---|---|---|
| Tim | public/index.html, public/styles.css, public/app.js, public/features/budget.js | Budget Planner, UI and integration |
| Emma | public/features/saved.js; future routes/saved.js | Saved Listings and README/testing |
| Daniel | lib/db.js, lib/listings.js; future scripts/index-challenge.js | MongoDB persistence support and index evidence |

Coordinate before editing shared files. Use feature branches and small commits; pull before starting. Never force-push shared work. The modules in public/features currently export placeholder copy only. Replace them with feature behavior and coordinate the small app.js integration with Tim.

## Existing API

`GET /api/listings?q=Porto&page=1`

Returns `{ listings: [{ id, name, location, price, image, rating, roomType, minimumNights }], page, hasMore }`. Price is a number or null; rating is a score out of 100 or null. Images use HTTPS or null. Page size is 24. Invalid input returns 400; database failure returns 503 with a safe error. No raw database errors or credentials go to the browser.

Search builds an escaped, case-insensitive literal substring `$or` over address.market, suburb, government_area, country and street. It projects only card fields, sorts by `_id`, skips previous pages, and requests 25 rows to determine whether another page exists. It does not load reviews. An unanchored substring query will not automatically become selective after adding an ordinary index: Daniel must coordinate a changed query (for example exact destination equality and a nightly price range) with Tim and verify the actual app query with explain. Do not claim an index is used without evidence.

## Planned interfaces — not implemented

Budget: Tim defines destination/currency handling and adds validated maximum nightly price filtering on the server, using Decimal128 comparisons. Client and server must both validate budget and nights; do not imply taxes or fees are included.

Saved: Emma and Daniel add `GET /api/saved`, `POST /api/saved` with `{ listingId }`, and `DELETE /api/saved/:listingId`. Establish a server-validated per-browser identity (for example an HTTP-only cookie), not a shared global favorites list. Store only in `info430_apps.team09_saved`; do not modify listings. Do not accept arbitrary collection names from clients. Define authentication limits honestly: an anonymous browser identity is not a secure user account. Return safe listing DTOs compatible with the existing cards.

Database: Daniel can set LISTINGS_DB and LISTINGS_COLLECTION to a team-owned copy once ready. Default is the shared, read-only sample_airbnb.listingsAndReviews. Copy only needed fields, never the full reviews array. Index only the team copy. Capture the same query/results before and after, including totalDocsExamined and the winning plan. Phase 1 creates no index and performs no writes.

## Verify one result by hand

Search Porto. In MongoDB, run the same filter from lib/listings.js with q=Porto, the same projection, sort `{_id:1}` and limit 25. Compare the first listing name and its Decimal128 price to the first card. Do not compare the 24 displayed rows to the total matching collection size.
