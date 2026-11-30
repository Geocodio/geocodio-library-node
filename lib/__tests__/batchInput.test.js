const axios = require("axios");
const Geocodio = require("../index.js");

describe("batch input", () => {
  const geocoder = new Geocodio("test-key");
  let post = null;

  beforeEach(() => {
    post = jest
      .spyOn(axios, "post")
      .mockResolvedValue({ status: 200, data: { results: [] } });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("accepts a frozen array of addresses", async () => {
    const queries = Object.freeze(["1109 N Highland St, Arlington VA"]);

    await geocoder.geocode(queries);

    expect(post.mock.calls[0][1]).toEqual(["1109 N Highland St, Arlington VA"]);
  });

  it("does not modify an array of coordinate pairs", async () => {
    const queries = [[35.9746, -77.9658], "32.8793,-96.6303"];

    await geocoder.reverse(queries);

    expect(post.mock.calls[0][1]).toEqual([
      "35.9746,-77.9658",
      "32.8793,-96.6303"
    ]);
    expect(queries).toEqual([[35.9746, -77.9658], "32.8793,-96.6303"]);
  });

  it("does not modify a keyed batch of coordinate pairs", async () => {
    const queries = { home: [35.9746, -77.9658] };

    await geocoder.reverse(queries);

    expect(post.mock.calls[0][1]).toEqual({ home: "35.9746,-77.9658" });
    expect(queries).toEqual({ home: [35.9746, -77.9658] });
  });
});
