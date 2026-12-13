const http = require("http");
const fs = require("fs");
const path = require("path");
const { URL } = require("url");

const ROOT = path.join(__dirname, "dist");
const cars = require("./data/cars.json");
const PORT = process.env.PORT || 3000;

function loadDotEnv() {
  const envPath = path.join(__dirname, ".env");
  if (!fs.existsSync(envPath)) return;

  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const index = trimmed.indexOf("=");
    if (index === -1) continue;

    const key = trimmed.slice(0, index).trim();
    let value = trimmed.slice(index + 1).trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    if (!process.env[key]) process.env[key] = value;
  }
}

loadDotEnv();

const API_KEY = process.env.GNEWS_API_KEY?.trim();
const news = require("./runtime/news.cjs").createNews(API_KEY);

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

function sendJson(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(JSON.stringify(data));
}

async function getNews(res) {
  try {
    sendJson(res, 200, await news());
  } catch {
    sendJson(res, 503, { error: "News providers unavailable. Please retry." });
  }
}

function serveStatic(req, res) {
  let pathname = decodeURIComponent(
    new URL(req.url, `http://${req.headers.host}`).pathname,
  );

  if (!path.extname(pathname)) pathname = "/index.html";

  const filePath = path.resolve(ROOT, `.${pathname}`);

  if (!filePath.startsWith(path.resolve(ROOT) + path.sep)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.stat(filePath, (error, stats) => {
    if (error || !stats.isFile()) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not found");
      return;
    }

    const extension = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      "Content-Type": mimeTypes[extension] || "application/octet-stream",
    });
    fs.createReadStream(filePath).pipe(res);
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === "GET" && req.url.startsWith("/api/cars")) {
    const query =
      new URL(req.url, "http://localhost").searchParams
        .get("q")
        ?.trim()
        .toLowerCase() || "";
    return sendJson(
      res,
      200,
      cars.filter((car) =>
        [car.model, car.brand, car.engine]
          .join(" ")
          .toLowerCase()
          .includes(query),
      ),
    );
  }
  const requestUrl = new URL(req.url, `http://${req.headers.host}`);

  if (req.method === "GET" && requestUrl.pathname === "/api/news") {
    await getNews(res);
    return;
  }

  if (req.method === "GET") {
    try {
      serveStatic(req, res);
    } catch {
      sendJson(res, 400, { error: "Invalid path" });
    }
    return;
  }

  res.writeHead(405, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Method Not Allowed");
});

server.listen(PORT, () => {
  console.log(`NOIR is running at http://localhost:${PORT}`);
  if (!API_KEY) {
    console.warn("Journal is using public automotive RSS feeds.");
  }
});
