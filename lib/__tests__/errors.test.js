const fs = require("fs");
const { PassThrough, Readable } = require("stream");
const axios = require("axios");
const Geocodio = require("../index.js");

const rejectWith = (status, data, headers = {}) => {
  const error = new Error(`Request failed with status code ${status}`);
  error.response = { status, data, headers };

  return jest.spyOn(axios, "get").mockRejectedValue(error);
};

const respondWith = headers =>
  jest
    .spyOn(axios, "get")
    .mockResolvedValue({ status: 200, data: { results: [] }, headers });

const failure = promise =>
  promise.then(
    () => {
      throw new Error("Expected the request to fail");
    },
    error => error
  );

describe("API errors", () => {
  const geocoder = new Geocodio("test-key");

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("exposes the code, status and optional fields of an error", async () => {
    rejectWith(403, {
      error: "You have used your free lookups for today",
      code: "free_tier_exhausted",
      reference: "https://www.geocod.io/docs/",
      resets_at: "2026-12-24T00:00:00Z",
      action_url: "https://dash.geocod.io/billing"
    });

    const error = await failure(geocoder.geocode("22201"));

    expect(error).toMatchObject({
      message: "You have used your free lookups for today",
      status: 403,
      code: "free_tier_exhausted",
      reference: "https://www.geocod.io/docs/",
      resetsAt: "2026-12-24T00:00:00Z",
      actionUrl: "https://dash.geocod.io/billing"
    });
  });

  it("takes the message from `message` when `error` is an object", async () => {
    rejectWith(422, {
      message: "The name field is required.",
      error: { name: ["The name field is required."] },
      code: "validation_failed"
    });

    const error = await failure(geocoder.geocode("22201"));

    expect(error.message).toBe("The name field is required.");
    expect(error.code).toBe("validation_failed");
    expect(error.reference).toBeUndefined();
    expect(error.resetsAt).toBeUndefined();
    expect(error.actionUrl).toBeUndefined();
  });

  it("reports a rate limit with an HTML body", async () => {
    rejectWith(429, "<html><body>429 Too Many Requests</body></html>");

    const error = await failure(geocoder.geocode("22201"));

    expect(error.message).toBe("Too many requests");
    expect(error.status).toBe(429);
    expect(error.code).toBeUndefined();
  });

  it("passes an unknown code through unchanged", async () => {
    rejectWith(400, { error: "Something new", code: "brand_new_code" });

    const error = await failure(geocoder.geocode("22201"));

    expect(error.code).toBe("brand_new_code");
  });

  it("reads the error body of a failed stream download", async () => {
    const body = JSON.stringify({ error: "Not found", code: "not_found" });

    // Downloads call axios() directly, which cannot be spied on
    jest.replaceProperty(axios.defaults, "adapter", () => {
      const error = new Error("Request failed with status code 404");
      error.response = {
        status: 404,
        data: Readable.from([Buffer.from(body)]),
        headers: {}
      };

      return Promise.reject(error);
    });

    jest.spyOn(fs, "createWriteStream").mockReturnValue(new PassThrough());

    const error = await failure(geocoder.list.download(1, "list.csv"));

    expect(error).toMatchObject({
      message: "Not found",
      status: 404,
      code: "not_found"
    });
  });
});

describe("balance", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is null until a response carries a balance header", async () => {
    const geocoder = new Geocodio("test-key");
    respondWith({});

    await geocoder.geocode("22201");

    expect(geocoder.balance).toBeNull();
  });

  it("is read from successful and error responses", async () => {
    const geocoder = new Geocodio("test-key");
    respondWith({
      "x-included-lookups-remaining": "0",
      "x-credits-remaining": "5000"
    });

    await geocoder.geocode("22201");

    expect(geocoder.balance).toEqual({
      includedLookupsRemaining: 0,
      creditsRemaining: 5000,
      usageLimitRemaining: null,
      usageReset: null
    });

    rejectWith(
      422,
      { error: "Could not geocode address", code: "unable_to_geocode" },
      {
        "x-usage-limit-remaining": "10",
        "x-usage-reset": "2027-01-01T00:00:00Z"
      }
    );

    await failure(geocoder.geocode("22201"));

    expect(geocoder.balance).toEqual({
      includedLookupsRemaining: null,
      creditsRemaining: null,
      usageLimitRemaining: 10,
      usageReset: "2027-01-01T00:00:00Z"
    });
  });

  it("is kept after responses without the headers", async () => {
    const geocoder = new Geocodio("test-key");
    respondWith({ "x-credits-remaining": "1" });
    await geocoder.geocode("22201");

    respondWith({});
    await geocoder.geocode("22201");
    rejectWith(403, { error: "No credits", code: "credits_exhausted" });
    await failure(geocoder.geocode("22201"));

    expect(geocoder.balance.creditsRemaining).toBe(1);
  });
});
