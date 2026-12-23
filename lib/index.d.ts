declare module 'geocodio-library-node' {
  // Distance API Enums
  export enum DistanceMode {
    Straightline = 'straightline',
    Driving = 'driving',
    Haversine = 'haversine'  // Alias for straightline (backward compat)
  }

  export enum DistanceUnits {
    Miles = 'miles',
    Kilometers = 'km',
    Km = 'km'  // Alias
  }

  export enum DistanceOrderBy {
    Distance = 'distance',
    Duration = 'duration'
  }

  export enum DistanceSortOrder {
    Asc = 'asc',
    Desc = 'desc'
  }

  // Distance matrix only: Pairs measures origin i against destination i only
  export enum DistanceCalculationType {
    Matrix = 'matrix',
    Pairs = 'pairs'
  }

  // Coordinate class for distance calculations
  export class Coordinate {
    readonly lat: number;
    readonly lng: number;
    readonly id?: string;

    constructor(lat: number, lng: number, id?: string);

    static from(input: CoordinateInput): Coordinate;
    static fromString(input: string): Coordinate;
    static fromArray(input: [number, number] | [number, number, string]): Coordinate;

    toString(): string;
    toObject(): { lat: number; lng: number; id?: string };
  }

  // Non-fatal advisories the API returns under the `_warnings` key, e.g. an
  // unrecognized field name, a superseded API version, or a skipped append.
  // The key is only present when at least one warning was raised.
  export type Warnings = string[];

  // Errors thrown for non-2xx API responses. Network errors (no response) are
  // passed through from axios and carry no status.
  export interface GeocodioError extends Error {
    // The API's error code, e.g. "credits_exhausted". Missing on a rate limit (429).
    code?: string;
    // HTTP status
    status: number;
    reference?: string;
    // ISO 8601
    resetsAt?: string;
    actionUrl?: string;
    warnings: Warnings;
  }

  // Last-seen account balance. A value the API did not send is null.
  export interface Balance {
    includedLookupsRemaining: number | null;
    creditsRemaining: number | null;
    usageLimitRemaining: number | null;
    // ISO 8601
    usageReset: string | null;
  }

  // Coordinate input types (accept multiple formats)
  export type CoordinateInput =
    | Coordinate
    | string                           // "lat,lng" or "lat,lng,id"
    | [number, number]                 // [lat, lng]
    | [number, number, string]         // [lat, lng, id]
    | { lat: number; lng: number; id?: string };

  // Distance API Response Types
  export interface DistanceDestination {
    query: string;
    location: [number, number];
    id?: string;
    distance_miles: number;
    distance_km: number;
    duration_seconds?: number;  // Only with driving mode
  }

  export interface DistanceOrigin {
    query: string;
    location: [number, number];
    id?: string;
  }

  export interface DistanceResponse {
    origin: DistanceOrigin;
    mode: string;
    destinations: DistanceDestination[];
    _warnings?: Warnings;
  }

  export interface DistanceMatrixResult {
    origin: DistanceOrigin;
    destinations: DistanceDestination[];
  }

  export interface DistanceMatrixResponse {
    mode: string;
    results: DistanceMatrixResult[];
    _warnings?: Warnings;
  }

  // Distance options
  export interface DistanceOptions {
    mode?: DistanceMode | 'straightline' | 'driving' | 'haversine';
    units?: DistanceUnits | 'miles' | 'kilometers';
    maxResults?: number;
    maxDistance?: number;
    maxDuration?: number;
    minDistance?: number;
    minDuration?: number;
    orderBy?: DistanceOrderBy | 'distance' | 'duration';
    sortOrder?: DistanceSortOrder | 'asc' | 'desc';
  }

  // Distance matrix options (POST /distance-matrix and /distance-jobs)
  export interface DistanceMatrixOptions extends DistanceOptions {
    // "pairs" requires equal-length origins and destinations and does not
    // support the maxResults/maxDistance/maxDuration/minDistance/minDuration filters
    calculationType?: DistanceCalculationType | 'matrix' | 'pairs';
  }

  // Distance Job Types
  export interface DistanceJobResponse {
    id: number;
    identifier: string;
    status: 'ENQUEUED' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
    name: string;
    created_at: string;
    origins_count: number;
    destinations_count: number;
    total_calculations: number;
    calculation_type?: 'matrix' | 'pairs';
    _warnings?: Warnings;
  }

  export interface DistanceJobStatusResponse {
    data: {
      id: number;
      identifier: string;
      name: string;
      status: 'ENQUEUED' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
      progress: number;
      download_url?: string;
      total_calculations: number;
      calculations_completed: number;
      calculation_type?: 'matrix' | 'pairs';
    };
    _warnings?: Warnings;
  }

  export interface DistanceJobsListResponse {
    current_page: number;
    data: Array<{
      id: number;
      identifier: string;
      name: string;
      status: 'ENQUEUED' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
      progress: number;
      total_calculations: number;
      calculations_completed: number;
      created_at: string;
      calculation_type?: 'matrix' | 'pairs';
    }>;
    first_page_url: string;
    from: number;
    last_page: number;
    last_page_url: string;
    next_page_url: string | null;
    path: string;
    per_page: number;
    prev_page_url: string | null;
    to: number;
    total: number;
    _warnings?: Warnings;
  }

  export interface DistanceJobOptions extends DistanceMatrixOptions {
    callbackUrl?: string;
  }

  // Geocode with distance options
  export interface GeocodeDistanceOptions {
    destinations?: CoordinateInput[];
    distanceMode?: DistanceMode | 'straightline' | 'driving' | 'haversine';
    distanceUnits?: DistanceUnits | 'miles' | 'kilometers';
    distanceMaxResults?: number;
    distanceMaxDistance?: number;
    distanceMaxDuration?: number;
    distanceMinDistance?: number;
    distanceMinDuration?: number;
    distanceOrderBy?: DistanceOrderBy | 'distance' | 'duration';
    distanceSortOrder?: DistanceSortOrder | 'asc' | 'desc';
  }

  // Enhanced geocoded address with distance info
  export interface GeocodedAddressWithDistance extends GeocodedAddress {
    destinations?: DistanceDestination[];
  }

  export interface SingleGeocodeResponseWithDistance extends SingleGeocodeResponse {
    results: GeocodedAddressWithDistance[];
  }

  export interface ReverseGeocodeResponseWithDistance extends ReverseGeocodeResponse {
    results: GeocodedAddressWithDistance[];
  }

  export interface AddressComponents {
    number?: string;
    predirectional?: string;
    prefix?: string;
    street?: string;
    suffix?: string;
    postdirectional?: string;
    unit_type?: string;
    unit_number?: string;
    formatted_street?: string;
    city?: string;
    county?: string;
    state_province?: string;
    postal_code?: string;
    country?: string;
  }

  // Address input components accepted by the geocode endpoint.
  // `state` is still accepted by the API for backwards compatibility,
  // but `state_province` is the v2 field name.
  export type AddressInputComponents =
    Pick<AddressComponents, "street" | "city" | "county" | "state_province" | "postal_code" | "country"> & {
      state?: string;
    }

  export type GeocodeAccuracyType =
    | 'rooftop'
    | 'point'
    | 'range_interpolation'
    | 'nearest_rooftop_match'
    | 'street_center'
    | 'place'
    | 'state';

  export interface Location {
    lat: number;
    lng: number;
  }

  export interface Legislator {
    type: string;
    bio: {
      last_name: string;
      first_name: string;
      birthday: string;
      gender: string;
      party: string;
    };
    contact: {
      url: string;
      address: string;
      phone: string;
      contact_form?: string;
    };
    social: {
      rss_url?: string;
      twitter?: string;
      facebook?: string;
      youtube?: string;
      youtube_id?: string;
    };
    references: {
      bioguide_id?: string;
      thomas_id?: string;
      opensecrets_id?: string;
      lis_id?: string;
      cspan_id?: string;
      govtrack_id?: string;
      votesmart_id?: string;
      ballotpedia_id?: string;
      washington_post_id?: string;
      icpsr_id?: string;
      wikipedia_id?: string;
    };
    source: string;
  }

  export interface CongressionalDistrict {
    name: string;
    district_number: number;
    ocd_id: string;
    congress_number: string;
    congress_years: string;
    proportion: number;
    current_legislators: Legislator[];
  }

  export interface StateLegislativeDistrict {
    name: string;
    district_number: string;
    ocd_id: string;
    is_upcoming_state_legislative_district: boolean;
    proportion: number;
  }

  export interface StateLegislativeDistricts {
    senate?: StateLegislativeDistrict[];
    house?: StateLegislativeDistrict[];
  }

  export interface SchoolDistrict {
    name: string;
    lea_code: string;
    grade_low: string;
    grade_high: string;
  }

  export interface SchoolDistricts {
    elementary?: SchoolDistrict;
    secondary?: SchoolDistrict;
    unified?: SchoolDistrict;
  }

  export interface Timezone {
    name: string;
    utc_offset: number;
    observes_dst: boolean;
    abbreviation: string;
    source: string;
  }

  export interface MetroArea {
    name: string;
    area_code: string;
    type?: 'metropolitan' | 'micropolitan';
  }

  export interface StatisticalArea {
    name: string;
    area_code: string;
  }

  export interface CensusPlace {
    name: string;
    fips: string;
  }

  export interface CountySubdivision {
    name: string;
    fips: string;
    fips_class: {
      class_code: string;
      description: string;
    };
  }

  export interface Census {
    census_year: number;
    state_fips: string;
    county_fips: string;
    tract_code: string;
    block_code: string;
    block_group: string;
    full_fips: string;
    place?: CensusPlace;
    county_subdivision?: CountySubdivision;
    metro_micro_statistical_area?: MetroArea;
    combined_statistical_area?: StatisticalArea;
    metropolitan_division?: StatisticalArea;
    source: string;
  }

  export interface RecordType {
    code: string;
    description: string;
  }

  export interface CarrierRoute {
    id: string;
    description: string;
  }

  export interface FacilityCode {
    code: string;
    description: string;
  }

  export interface Zip4 {
    record_type: RecordType;
    carrier_route: CarrierRoute;
    building_or_firm_name: string;
    plus4: string[];
    zip9: string[];
    government_building: boolean;
    facility_code: FacilityCode;
    city_delivery: boolean;
    valid_delivery_area: boolean;
    exact_match: boolean;
  }

  export interface UKLegislativeDistrict {
    district_type: string;
    gss_code: string;
    ocd_id: string;
    name: string;
    is_upcoming_district: boolean;
    source: string;
  }

  export interface Fields {
    congressional_districts?: CongressionalDistrict[];
    state_legislative_districts?: StateLegislativeDistricts;
    school_districts?: SchoolDistricts;
    timezone?: Timezone;
    // Keyed by census year, e.g. census["2024"]
    census?: Record<string, Census>;
    zip4?: Zip4;
    uk_westminster?: UKLegislativeDistrict[];
    uk_devolved?: UKLegislativeDistrict[];
    uk_local?: UKLegislativeDistrict[];
    [key: string]: unknown;
  }

  export interface GeocodedAddress {
    address_components: AddressComponents;
    address_lines: string[];
    formatted_address: string;
    location: Location;
    accuracy: number;
    accuracy_type: GeocodeAccuracyType;
    source?: string;
    fields?: Fields;
    _warnings?: Warnings;
  }

  export type ACSCategory = 'demographics' | 'economics' | 'families' | 'housing' | 'social';

  export type ACSGeography =
    | 'block_group'
    | 'tract'
    | 'zcta'
    | 'place'
    | 'msa'
    | 'county'
    | 'county_subdivision'
    | 'state'
    | 'division'
    | 'region'
    | 'nation';

  export type FieldOption =
    | 'cd'
    | 'cd+legislators'
    | 'cd120'
    | 'cd119'
    | 'cd118'
    | 'cd117'
    | 'cd116'
    | 'cd115'
    | 'cd114'
    | 'cd113'
    | 'stateleg'
    | 'stateleg-next'
    | 'stateleg+legislators'
    | 'stateleg-next+legislators'
    | 'school'
    | 'timezone'
    | 'census'
    | 'census2000'
    | 'census2010'
    | 'census2011'
    | 'census2012'
    | 'census2013'
    | 'census2014'
    | 'census2015'
    | 'census2016'
    | 'census2017'
    | 'census2018'
    | 'census2019'
    | 'census2020'
    | 'census2021'
    | 'census2022'
    | 'census2023'
    | 'census2024'
    | 'census2025'
    | 'ffiec'
    | 'zip4'
    | `acs-${ACSCategory}`
    | `acs-${ACSCategory}-${ACSGeography}`
    | 'riding'
    | 'riding-next'
    | 'provriding'
    | 'provriding-next'
    | 'statcan'
    | 'uk-westminster'
    | 'uk-westminster-next'
    | 'uk-devolved'
    | 'uk-devolved-next'
    | 'uk-local'
    | 'uk-local-next'
    | 'uk-census'
    | 'au-census'
    | 'au-census2021'
    | 'au-demographics'
    | 'au-housing'
    | 'au-income'
    | 'au-federal-electorate'
    | 'au-federal-electorate-next'
    | 'au-state-electorate'
    | 'gazetteer'
    // Accepts newer fields while keeping autocomplete for the ones above
    | (string & {});

  export interface SingleGeocodeResponse {
    results: GeocodedAddress[];
    _warnings?: Warnings;
  }

  // A failed batch item carries its own error and code; nothing is thrown
  export interface BatchItemError {
    error?: string;
    code?: string;
  }

  export interface BatchGeocodeResponse<Q extends string | AddressInputComponents, T extends Array<Q> | Record<string, Q>> {
    results: T extends Array<Q> ? Array<{
      query: Q;
      response: SingleGeocodeResponse & BatchItemError;
    }> : Record<keyof T, {
      response: SingleGeocodeResponse & BatchItemError;
    }>;
    _warnings?: Warnings;
  }

  export interface ReverseGeocodeResponse {
    results: GeocodedAddress[];
    _warnings?: Warnings;
  }

  export interface BatchReverseGeocodeResponse<Q extends string | [number, number], T extends Array<Q> | Record<string, Q>> {
    results: T extends Array<Q> ? Array<{
      query: Q;
      response: ReverseGeocodeResponse & BatchItemError;
    }> : Record<keyof T, {
      response: ReverseGeocodeResponse & BatchItemError;
    }>;
    _warnings?: Warnings;
  }

  // List API types
  export interface ListResponse {
    id: number;
    file: {
      filename: string;
    };
    _warnings?: Warnings;
  }

  export interface ListStatusResponse {
    id: number;
    _warnings?: Warnings;
    [key: string]: unknown;
  }

  export interface ListsResponse {
    data: unknown[];
    _warnings?: Warnings;
    [key: string]: unknown;
  }

  export interface DeleteResponse {
    success: boolean;
    _warnings?: Warnings;
  }

  export default class Geocodio {
    constructor(apiKey?: string, hostname?: string, apiVersion?: string);

    // Null until a response carries at least one balance header
    readonly balance: Balance | null;

    // Geocoding methods
    geocode(query: string | AddressInputComponents, fields?: FieldOption[], limit?: number): Promise<SingleGeocodeResponse>;
    geocode<Q extends string | AddressInputComponents, T extends Array<Q> | Record<string, Q>>(query: T, fields?: FieldOption[], limit?: number): Promise<BatchGeocodeResponse<Q, T>>;

    // Geocode with distance
    geocode(
      query: string | AddressInputComponents,
      fields?: FieldOption[],
      limit?: number,
      distanceOptions?: GeocodeDistanceOptions
    ): Promise<SingleGeocodeResponseWithDistance>;

    // Reverse geocoding methods
    reverse(query: string | [number, number], fields?: FieldOption[], limit?: number): Promise<ReverseGeocodeResponse>;
    reverse<Q extends string | [number, number], T extends Array<Q> | Record<string, Q>>(query: T, fields?: FieldOption[], limit?: number): Promise<BatchReverseGeocodeResponse<Q, T>>;

    // Reverse with distance
    reverse(
      query: string | [number, number],
      fields?: FieldOption[],
      limit?: number,
      distanceOptions?: GeocodeDistanceOptions
    ): Promise<ReverseGeocodeResponseWithDistance>;

    // Distance API - Single origin to multiple destinations (GET)
    distance(
      origin: CoordinateInput,
      destinations: CoordinateInput[],
      options?: DistanceOptions
    ): Promise<DistanceResponse>;

    // Distance Matrix API - Multiple origins × destinations (POST)
    distanceMatrix(
      origins: CoordinateInput[],
      destinations: CoordinateInput[],
      options?: DistanceMatrixOptions
    ): Promise<DistanceMatrixResponse>;

    // Async Distance Matrix Job methods
    createDistanceMatrixJob(
      name: string,
      origins: CoordinateInput[] | number,  // Array or list ID
      destinations: CoordinateInput[] | number,
      options?: DistanceJobOptions
    ): Promise<DistanceJobResponse>;

    distanceMatrixJobStatus(id: string | number): Promise<DistanceJobStatusResponse>;

    distanceMatrixJobs(page?: number): Promise<DistanceJobsListResponse>;

    getDistanceMatrixJobResults(id: string | number): Promise<DistanceMatrixResponse>;

    downloadDistanceMatrixJob(id: string | number, filePath: string): Promise<void>;

    deleteDistanceMatrixJob(id: string | number): Promise<DeleteResponse>;

    // List API
    list: {
      create(filename: string, direction: string, format: string, callback: string): Promise<ListResponse>;
      status(listId: number): Promise<ListStatusResponse>;
      all(): Promise<ListsResponse>;
      download(listId: number, output: string): Promise<unknown>;
      delete(listId: number): Promise<DeleteResponse>;
      deleteList(listId: number): Promise<DeleteResponse>; // Alias for delete
    };
  }
}
