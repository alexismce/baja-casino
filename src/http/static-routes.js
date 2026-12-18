import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const MIME_TYPES = Object.freeze({
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".ogg": "audio/ogg",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
});

const COMPRESSIBLE_CONTENT_TYPES = /^(?:text\/|application\/(?:javascript|json|manifest\+json)|image\/svg\+xml)/i;
const MIN_GZIP_BYTES = 1024;

function makeWeakEtag(stat) {
  return `W/"${stat.size.toString(16)}-${Math.trunc(stat.mtimeMs).toString(16)}"`;
}

function isInsideRoot(rootDir, candidatePath) {
  const resolvedRoot = path.resolve(rootDir);
  const resolvedCandidate = path.resolve(candidatePath);
  return (
    resolvedCandidate === resolvedRoot ||
    resolvedCandidate.startsWith(`${resolvedRoot}${path.sep}`)
  );
}

/**
 * Creates a static asset and page request handler for Baja Casino.
 *
 * @param {object} options
 * @param {string} options.rootDir - Repository root directory.
 * @param {string} [options.publicDir] - Directory for public lobby/club/wallet pages.
 * @param {string} [options.clientDir] - Directory for table-room client assets.
 * @param {Map<string, [string, string]>|Record<string, [string, string]>} [options.routeMap] - Explicit URL-to-[relativePath, mimeType] overrides.
 * @param {Record<string, string>} [options.defaultHeaders] - Base security headers applied to responses.
 */
export function createStaticHandler({
  rootDir,
  publicDir = path.join(rootDir, "public"),
  clientDir = path.join(rootDir, "client"),
  routeMap = new Map(),
  defaultHeaders = {},
}) {
  const explicitRoutes =
    routeMap instanceof Map ? routeMap : new Map(Object.entries(routeMap));

  function sendFile(request, response, filePath, contentType, cacheControl) {
    let stat;
    try {
      stat = fs.statSync(filePath);
    } catch {
      return false;
    }

    if (!stat.isFile()) {
      return false;
    }

    const etag = makeWeakEtag(stat);
    const ifNoneMatch = String(request.headers["if-none-match"] ?? "");
    const headers = {
      ...defaultHeaders,
      "Content-Type": contentType,
      "Cache-Control": cacheControl,
      ETag: etag,
    };

    const acceptEncoding = String(request.headers["accept-encoding"] ?? "");
    const compressible =
      stat.size >= MIN_GZIP_BYTES && COMPRESSIBLE_CONTENT_TYPES.test(contentType);
    const useGzip = compressible && /\bgzip\b/i.test(acceptEncoding);
    if (compressible) {
      headers.Vary = "Accept-Encoding";
    }

    if (
      ifNoneMatch &&
      ifNoneMatch
        .split(",")
        .map((tag) => tag.trim())
        .includes(etag)
    ) {
      response.writeHead(304, headers);
      response.end();
      return true;
    }

    if (useGzip) {
      headers["Content-Encoding"] = "gzip";
      response.writeHead(200, headers);
      if (request.method === "HEAD") {
        response.end();
        return true;
      }
      const stream = fs.createReadStream(filePath);
      const gzip = zlib.createGzip({ level: 6 });
      const handleError = () => {
        if (!response.headersSent) {
          response.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
        }
        response.end("Internal Server Error");
      };
      stream.on("error", handleError);
      gzip.on("error", handleError);
      stream.pipe(gzip).pipe(response);
      return true;
    }

    headers["Content-Length"] = stat.size;
    response.writeHead(200, headers);
    if (request.method === "HEAD") {
      response.end();
      return true;
    }

    const stream = fs.createReadStream(filePath);
    stream.on("error", () => {
      if (!response.headersSent) {
        response.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      }
      response.end("Internal Server Error");
    });
    stream.pipe(response);
    return true;
  }

  return function handleStatic(request, response, url) {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return false;
    }

    let pathname;
    try {
      pathname = decodeURIComponent(url.pathname);
    } catch {
      response.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
      response.end("Bad Request");
      return true;
    }

    // 1. Check explicit mapped routes first (e.g., /client/assets/... or clean page aliases)
    if (explicitRoutes.has(pathname)) {
      const [relPath, mimeType] = explicitRoutes.get(pathname);
      const targetPath = path.resolve(rootDir, relPath);
      if (!isInsideRoot(rootDir, targetPath)) {
        response.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
        response.end("Forbidden");
        return true;
      }
      const cache = mimeType.startsWith("text/html")
        ? "no-cache"
        : "public, max-age=3600";
      return sendFile(request, response, targetPath, mimeType, cache);
    }

    // 2. Resolve /client/* requests against clientDir
    if (pathname === "/client" || pathname.startsWith("/client/")) {
      const subPath =
        pathname === "/client" || pathname === "/client/"
          ? "index.html"
          : pathname.slice("/client/".length);
      const targetPath = path.resolve(clientDir, subPath);
      if (isInsideRoot(clientDir, targetPath)) {
        const ext = path.extname(targetPath).toLowerCase();
        const mimeType = MIME_TYPES[ext] || "application/octet-stream";
        const cache = ext === ".html" ? "no-cache" : "public, max-age=3600";
        if (sendFile(request, response, targetPath, mimeType, cache)) {
          return true;
        }
      }
      // Fall through: some /client/* assets (e.g. phaser served via explicit map)
      // may be mapped outside clientDir or not present in clientDir.
    }

    // 3. Resolve general public pages and assets against publicDir
    const cleanRel =
      pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
    const candidates = [cleanRel];
    if (!path.extname(cleanRel)) {
      candidates.push(`${cleanRel}.html`);
    }

    for (const rel of candidates) {
      const targetPath = path.resolve(publicDir, rel);
      if (!isInsideRoot(publicDir, targetPath)) {
        response.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
        response.end("Forbidden");
        return true;
      }
      const canonicalRel = path.relative(publicDir, targetPath).replaceAll("\\", "/");
      if (canonicalRel.toLowerCase().startsWith("assets/aistudio/")) {
        const base = path.posix.basename(canonicalRel);
        if (/^paste_/i.test(base) || /\.(?:txt|pdf)$/i.test(base)) {
          return false;
        }
      }
      const ext = path.extname(targetPath).toLowerCase();
      const mimeType = MIME_TYPES[ext] || "application/octet-stream";
      const cache = ext === ".html" ? "no-cache" : "public, max-age=3600";
      if (sendFile(request, response, targetPath, mimeType, cache)) {
        return true;
      }
    }

    return false;
  };
}
