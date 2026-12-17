# Phase 1 verification — December 13, 2026

## Real database

`npm run check` passed using the ignored local .env: sample_airbnb.listingsAndReviews reported **5,555 documents**. Two records were inspected before writing code. Only read operations were used; no collections, records or indexes were created or changed.

## HTTP checks against the real database

| Request | Observed result |
|---|---|
| q=Porto | 200; 24 cards; hasMore=true; first record 10006546, Ribeira Charming Duplex, price 80, rating 89/100 |
| q=Montreal | 200; 24 cards; first record 10057447, price 50, missing rating represented as null |
| q=Porto&page=2 | 200; 24 cards; first record 1209353; different from page 1 |
| q=zzzz-no-city-987654321 | 200; zero results; hasMore=false |
| q=.* | 200; zero results; literal characters did not match every record |
| q[$ne]=x | 400; object-shaped search rejected |
| page=-1 | 400; invalid page rejected |

## Automated checks

`npm test`: 2 tests passed. Tests cover literal regex escaping, operator-shaped input rejection, Decimal128 conversion, missing values and unsafe image schemes. A separate injected database failure check returned 503 without leaking the injected private error text. This simulated failure check is not a real Atlas outage.

`npm install` after upgrading the MongoDB driver reported 0 vulnerabilities. This is a dependency audit result, not a guarantee that the application has no security issues.

## Browser observation

In-app browser loaded the real listings. Clicking Porto showed 24 results, including the verified first listing. A broken historical image displayed the fallback message. Budget Planner and Saved Listings navigation displayed explicitly marked coming-soon pages. A narrow viewport screenshot showed the mobile search layout without horizontal clipping in the visible area.

## Still to verify

Full desktop and mobile visual review, loading/error accessibility behavior, teammate Codespaces setup, saved-data persistence and isolation, index execution statistics, screenshot and final demo. At the Phase 1 checkpoint neither planned feature nor database challenge was completed; the later section records the implemented Budget Planner.


# Budget Planner and visual update — December 13, 2026

`npm test`: all 4 tests passed, including exact cents rounding and invalid budget/night/destination validation. Existing literal-search and Decimal128 tests still pass.

Real HTTP/database checks passed:

- Porto, 500 EUR / 5 nights: 24 returned rows, nightly cap 100.
- Porto, 100 EUR / 3 nights: 24 returned rows, nightly cap 33.33.
- Montreal, 300 CAD / 4 nights: 24 returned rows, nightly cap 75.
- Porto, 0.05 EUR / 5 nights: zero results, nightly cap 0.01.
- Every returned row was checked against the nightly cap, total budget and minimum-night constraint.
- Negative budget, zero nights, missing nights, object-shaped market and budget below one cent per night returned 400.
- Ordinary Porto search still returned 200.

Browser verified the actual planner form, 500 EUR / 5-night result cards, and 100 EUR / 3-night summary displaying 33.33 EUR. Desktop home screenshot saved in docs/images. A 390px mobile budget view had document width 390px (no horizontal overflow) and a readable single-column form. Desktop viewport restored after testing.

An initial test incorrectly expected a total budget of 0.01 for 5 nights to succeed; the server correctly rejected it because the rounded nightly cap would be zero. The test was corrected to use 0.05 for the valid empty-result case, and the invalid case was verified separately. No failing checks were counted as passes.

Remaining integration checks: Emma’s Saved Listings, Daniel’s team copy and index evidence, and end-to-end regression after both merge. No course records were written and no index was created.

# Final integration — December 17, 2026

## GitHub review

Fetched origin and inspected Daniel’s PR #1 / commit 80735ac. It added index creation/comparison scripts and documentation; it had not yet been integrated into main. Fast-forwarded it locally before implementing the remaining feature. Saved Listings had remained a placeholder.

## Real database and index evidence

Source and team copy both contain 5,555 records. Confirmed the team copy has card fields, minimum_nights and country code. Existing indexes include _id_, idx_market_country_price and idx_market_country_id. No index was created or dropped during integration.

Updated compareIndexes.js to import the same budget filter/projection as the app. Real results: natural scan 5,555 documents examined; _id_ baseline 397; Daniel index 29; automatic plan 29. Each returned the same 25 ordered IDs. Automatic winning index: idx_market_country_id. Full sanitized output is docs/index-results.json. The old 364/28 figures omitted the minimum-night condition and therefore did not describe the complete current app query.

## Real MongoDB/HTTP test

`npm run test:integration` passed: base Porto search, exact budget cap 33.33, returned minimum-night eligibility, save/read directly in MongoDB, four concurrent saves produce one saved ID, a different cookie sees an empty list, operator-shaped ID rejected (400), nonexistent listing rejected (404), missing mutation header rejected (403), malformed JSON rejected (400), remove returns empty list. Only the generated test identity’s document was deleted afterward; shared listings and other shortlists were untouched.

`npm test`: all 4 unit tests passed.

## Browser flow

Saved Ribeira Charming Duplex from the real Search results; opened Saved Listings; reloaded the page and observed the same listing still present with 1 saved stay. Removed it and observed the designed empty state. Then ran Porto 500/5 in Budget Planner, saved the result there, and reopened Saved Listings. The browser flow makes actual HTTP requests to MongoDB, not localStorage mocks. A sample favorite is retained for the browser demo.

Saved-page screenshot: docs/images/staysmart-saved.jpg. At a 390px responsive viewport, document width was 390px (no horizontal overflow); viewport reset afterward. Existing historical image URLs may fail, in which case the fallback remains available.

## Remaining non-app deliverables

Video recording/upload, video URL in README, shared-link access check and Canvas submission. No video completion, instructor exception or submission is claimed.
