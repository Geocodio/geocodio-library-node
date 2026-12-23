# Changelog

All notable changes to `geocodio-library-node` will be documented in this file

## 3.0.0 - 2026-12-23

### Breaking

- **`err.code` is now the API's error code (a string), not the HTTP status.** The HTTP status moved to `err.status`. An old check such as `err.code === 403` does not fail loudly, it just stops matching. Replace it with `err.status === 403`.

  ```javascript
  // Before
  if (err.code === 403) { ... }

  // After
  if (err.status === 403) { ... }
  // or match the reason
  if (err.code === 'credits_exhausted') { ... }
  ```

  In TypeScript, `GeocodioError.code` changed from `number` to an optional `string`. A rate limit (429) has no `code`.

- **The census types match what the API returns.** `fields.census` is keyed by census year, and `place_fips` is replaced by `place`.

  ```typescript
  // Before
  const tract = result.fields?.census?.tract_code;
  const placeCode = result.fields?.census?.place_fips;

  // After
  const tract = result.fields?.census?.['2024']?.tract_code;
  const placeCode = result.fields?.census?.['2024']?.place?.fips;
  ```

  The response itself has not changed, only the types.

### Added

- Errors carry `status`, `reference`, `resetsAt` and `actionUrl`, including errors from failed downloads.
- A rate limit (429) has the message "Too many requests" instead of "Error".
- `geocoder.balance` holds the last-seen account balance.
- Types: `Balance`, `CensusPlace`, `CountySubdivision`, `address_lines` on `GeocodedAddress`, `error` and `code` on failed batch items, and top-level `_warnings` on batch, `distance()` and `distanceMatrix()` responses.
- `FieldOption` accepts field names that are newer than the library.

The type changes are based on [pull request #46](https://github.com/Geocodio/geocodio-library-node/pull/46) by [Sparticuz](https://github.com/Sparticuz).

## 2.5.0 - 2026-12-01

- Updated default API version to v2.2

## 2.4.0 - 2026-11-17

- Brought the `FieldOption` type in line with every field the API accepts. Added Australia appends (`au-census`, `au-census2021`, `au-demographics`, `au-housing`, `au-income`, `au-federal-electorate`, `au-federal-electorate-next`, `au-state-electorate`), plus `uk-census`, `statcan`, `ffiec`, `gazetteer`, `riding-next`, `provriding-next`, `stateleg-next`, the `+legislators` variants of `cd` and `stateleg`, `cd117`–`cd120`, `census2021`–`census2025`, and ACS geography variants such as `acs-economics-tract` (via the new `ACSCategory` and `ACSGeography` types). (No runtime changes — the client already passed these fields through.)
- The User-Agent header now reports the installed version from `package.json`.
- README examples include Australia and New Zealand addresses and the Australian field appends.
- 2.3.0 was tagged but never published to npm. This release includes its distance `calculationType` option.

## 2.3.0 - 2026-10-12

- Added a `calculationType` option to `distanceMatrix()` and `createDistanceMatrixJob()`, with a new `DistanceCalculationType` enum (`Matrix`, `Pairs`). `Pairs` measures origin i against destination i only, instead of every origin against every destination. Added the `DistanceMatrixOptions` type and an optional `calculation_type` field on the distance matrix job response types.

## 2.2.0 - 2026-10-06

- Documented the API's `_warnings` response key, including where warnings appear on single, batch, per-result, list and distance matrix job responses.
- Added `_warnings?: Warnings` to every response type that can carry it: individual geocoding results (`GeocodedAddress`), list responses and distance matrix job responses. Batch items already inherited it from `SingleGeocodeResponse`/`ReverseGeocodeResponse`.
- Added `ListStatusResponse`, `ListsResponse` and `DeleteResponse` types; `list.status()`, `list.all()`, `list.delete()` and `deleteDistanceMatrixJob()` previously resolved to `unknown`/`void`.
- Errors thrown for API error responses now carry a `warnings` array (typed via the new `GeocodioError` interface), exposing warnings that were previously discarded.
- Added tests locking in `_warnings` passthrough on every response shape.
- Added United Kingdom data append support to the TypeScript definitions: the `uk-westminster`, `uk-westminster-next`, `uk-devolved`, `uk-devolved-next`, `uk-local`, and `uk-local-next` field options, a `UKLegislativeDistrict` interface, and `uk_westminster`/`uk_devolved`/`uk_local` on the `Fields` response type. (No runtime changes — the client already passed these fields through.)

## 2.0.0 - 2026-06-05

- **Breaking:** Migrated to Geocodio API v2 (base URL version prefix is now `v2`).
- **Breaking:** The top-level `input` object has been removed from `/geocode` and `/reverse` responses. The parsed input address is now available in `results[].address_components`.
- **Breaking:** Renamed address component keys in `address_components` and `address_components_secondary`: `zip` → `postal_code`, `state` → `state_province`, `secondaryunit` → `unit_type`, `secondarynumber` → `unit_number`.
- Added `state_province` as an accepted address input component (the old `state` field continues to work for backwards compatibility).

## 1.15.1 - 2026-05-28

- **Security:** Patched transitive `tmp` dependency to `^0.2.4` to address path traversal vulnerability (CVE-2026-44705). Dev-only dependency; no runtime impact.

## 1.15.0 - 2026-03-12

- Updated default API version to v1.11

## 1.14.0 - 2026-02-24

- Added support for Geocodio API v1.10

## 1.11.0 - 2025-05-21

- Enhanced TypeScript type definitions
- Fixed input type constraints to match expected properties

## 1.10.0 - 2025-05-20

- Added support for Geocodio API v1.8

## 1.9.1 - 2025-03-06

- Updated typescript definitions thanks to contribution by [Adrastopoulos](https://github.com/Geocodio/geocodio-library-node/pull/43)
- Bumped `jest` from 26.6.3 to 29.7.0

## 1.8.0 - 2025-03-06

- feat(ci): Add GH Actions by @sixlive in https://github.com/Geocodio/geocodio-library-node/pull/41
- feat(auth): Use Authorization header for auth by @sixlive in https://github.com/Geocodio/geocodio-library-node/pull/40
- chore(deps): Bump axios from 1.6.7 to 1.7.4 by @dependabot in https://github.com/Geocodio/geocodio-library-node/pull/42

## 1.7.0 - 2025-02-25

- Added typescript definitions thanks to contribution by [Adrastopoulos](https://github.com/Geocodio/geocodio-library-node/pull/39)

## 1.6.1 - 2024-03-04

- **Fix:** Axios `require` error with some Node versions

## 1.6.0 - 2024-02-07

- Updated npm depencies

## 1.5.0 - 2022-10-24

- Added support for [Lists API](https://www.geocod.io/docs/#geocoding-lists)

## 1.4.0 - 2021-11-13

- Added support for Geocodio API v1.7

## 1.3.3 - 2021-04-16
## 1.3.2

- Updated dependencies and fixed package.json configuration error

## 1.3.1 - 2021-01-05

- Updated dependencies

## 1.3.0 - 2020-06-03

- Added support for Geocodio API v1.6

## 1.2.1 - 2020-05-14

- Updated npm dependencies

## 1.2.0 - 2020-05-14

- Added support for Geocodio API v1.5

## 1.1.0 - 2020-02-24

- **Fix:** Fixed issue where batch requests did not allow custom keys

## 1.0.0 - 2019-09-19

- First official release
