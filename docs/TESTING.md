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

Full desktop and mobile visual review, loading/error accessibility behavior, teammate Codespaces setup, final budget calculations/currency rules, saved-data persistence and isolation, index execution statistics, screenshot and final demo. Neither planned feature nor database challenge has been completed or claimed as tested.
