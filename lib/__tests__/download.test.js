const fs = require("fs");
const http = require("http");
const os = require("os");
const path = require("path");
const Geocodio = require("../index.js");

describe("file downloads", () => {
  let server;
  let handler;
  let directory;
  let geocoder;

  beforeAll(done => {
    server = http.createServer((request, response) => handler(response));
    server.listen(0, "127.0.0.1", done);
  });

  afterAll(done => {
    server.close(done);
  });

  beforeEach(() => {
    directory = fs.mkdtempSync(path.join(os.tmpdir(), "geocodio-"));
    geocoder = new Geocodio("test-key");
    geocoder.formatUrl = endpoint =>
      `http://127.0.0.1:${server.address().port}/${endpoint}`;
  });

  afterEach(() => {
    for (const file of fs.readdirSync(directory)) {
      fs.unlinkSync(path.join(directory, file));
    }

    fs.rmdirSync(directory);
  });

  const downloads = [
    ["list.download", file => geocoder.list.download(1, file)],
    [
      "downloadDistanceMatrixJob",
      file => geocoder.downloadDistanceMatrixJob(1, file)
    ]
  ];

  describe.each(downloads)("%s", (name, download) => {
    it("writes the response to the file", async () => {
      handler = response => response.end("a,b\n1,2\n");
      const file = path.join(directory, "out.csv");

      await download(file);

      expect(fs.readFileSync(file, "utf8")).toBe("a,b\n1,2\n");
    });

    it("keeps an existing file when the request fails", async () => {
      handler = response => {
        response.statusCode = 404;
        response.end("{}");
      };

      const file = path.join(directory, "out.csv");
      fs.writeFileSync(file, "previous");

      await expect(download(file)).rejects.toMatchObject({ code: 404 });
      expect(fs.readFileSync(file, "utf8")).toBe("previous");
    });

    it("rejects when the connection drops mid-download", async () => {
      handler = response => {
        response.writeHead(200, { "Content-Length": "100" });
        response.write("a,b\n", () => {
          setTimeout(() => response.destroy(), 50);
        });
      };

      await expect(download(path.join(directory, "out.csv"))).rejects.toThrow();
    }, 2000);

    it("rejects when the destination cannot be opened", async () => {
      handler = response => response.end("a,b\n");
      const file = path.join(directory, "missing", "out.csv");

      await expect(download(file)).rejects.toMatchObject({ code: "ENOENT" });
    });
  });
});
