// Compiled by `npm test` to check the public types. It is never run.
import Geocodio, { FieldOption, GeocodioError } from "geocodio-library-node";

export async function usage(geocoder: Geocodio) {
  const fields: FieldOption[] = ["cd", "uk-westminster-next", "a-newer-field"];
  const response = await geocoder.geocode("1109 N Highland St", fields);
  const [result] = response.results;
  const lines: string[] = result.address_lines;

  const census = result.fields?.census?.["2024"];
  const place: string | undefined = census?.place?.name;
  const classCode: string | undefined =
    census?.county_subdivision?.fips_class.class_code;
  // @ts-expect-error place_fips was replaced by place.fips
  census?.place_fips;

  const batch = await geocoder.geocode(["22201"]);
  const reverseBatch = await geocoder.reverse(["38.9,-77.0"]);
  const distance = await geocoder.distance("38.9,-77.0", ["38.8,-77.1"]);
  const matrix = await geocoder.distanceMatrix(["38.9,-77.0"], ["38.8,-77.1"]);
  const warnings = [batch, reverseBatch, distance, matrix].map(
    each => each._warnings
  );

  const failures = [
    batch.results[0].response.error,
    batch.results[0].response.code,
    reverseBatch.results[0].response.error,
    reverseBatch.results[0].response.code
  ];

  const credits: number | null | undefined = geocoder.balance?.creditsRemaining;

  return { lines, place, classCode, warnings, failures, credits };
}

export function describe(error: GeocodioError) {
  const status: number = error.status;
  // @ts-expect-error code is the API's string code, not the HTTP status
  const code: number = error.code;

  return [status, code, error.reference, error.resetsAt, error.actionUrl];
}
