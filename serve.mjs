// QA City Test: serves index.html and forwards /api/<host>/<path> to the
// tickets API. The API answers a browser preflight only for the tickets
// site's own origin, so a page on localhost can't call it directly.
//
//   node serve.mjs          then open http://localhost:5178 (or index.html
//                           from disk: it calls this proxy either way)

import { createServer } from "node:http";
import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const PORT = Number(process.env.PORT) || 5178;
const HERE = dirname(fileURLToPath(import.meta.url));

// The page names the API host in the path: /api/<host>/<path> goes to
// https://<host>/api/<path>. No host is written here; the user types it.
// The server listens on this computer only.
const HOST_PATTERN = /^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}(:\d+)?$/i;

const FORWARD_HEADERS = ["authorization", "content-type", "accept", "token"];

async function readBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  return Buffer.concat(chunks);
}

const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, POST, OPTIONS",
  "access-control-allow-headers": "authorization, content-type, accept, token",
  "access-control-expose-headers": "x-upstream-url, x-upstream-ms",
  // Chrome asks before a public page (GitHub Pages) may call localhost.
  "access-control-allow-private-network": "true",
};

async function proxy(req, res, url) {
  if (req.method === "OPTIONS") {
    res.writeHead(204, CORS);
    res.end();
    return;
  }
  const [, , host, ...rest] = url.pathname.split("/");
  if (!HOST_PATTERN.test(host || "")) {
    res.writeHead(400, { ...CORS, "content-type": "application/json" });
    res.end(JSON.stringify({ error: "Not an API host" }));
    return;
  }
  const base = `https://${host}/api/`;
  const target = base + rest.join("/") + url.search;
  const headers = {};
  for (const name of FORWARD_HEADERS) {
    if (req.headers[name]) headers[name] = req.headers[name];
  }
  const body =
    req.method === "GET" || req.method === "HEAD" ? undefined : await readBody(req);
  const started = Date.now();
  try {
    const upstream = await fetch(target, { method: req.method, headers, body });
    const text = await upstream.text();
    res.writeHead(upstream.status, {
      ...CORS,
      "content-type": upstream.headers.get("content-type") || "application/json",
      "x-upstream-url": target,
      "x-upstream-ms": String(Date.now() - started),
    });
    res.end(text);
    let note = "";
    try {
      const sent = body ? JSON.parse(String(body)) : null;
      const got = JSON.parse(text)?.response;
      if (sent?.page) note = ` page=${sent.page} -> pages=${got?.pages} first=${got?.data?.[0]?.uuid ?? "-"}`;
    } catch {}
    console.log(`${req.method} ${upstream.status} ${Date.now() - started}ms ${target}${note}`);
  } catch (error) {
    res.writeHead(502, { ...CORS, "content-type": "application/json" });
    res.end(JSON.stringify({ error: String(error?.message || error), target }));
    console.log(`${req.method} FAILED ${target}: ${error?.message || error}`);
  }
}

createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  if (url.pathname.startsWith("/api/")) {
    await proxy(req, res, url);
    return;
  }
  // Places found online, kept in geo-cache.json next to this file so every
  // browser and every reload starts with them.
  if (url.pathname === "/geo-cache") {
    const file = join(HERE, "geo-cache.json");
    let saved = {};
    try { saved = JSON.parse(await readFile(file, "utf8")); } catch {}
    if (req.method === "POST") {
      try {
        const add = JSON.parse(String(await readBody(req)));
        for (const [k, v] of Object.entries(add)) {
          if (Array.isArray(v) && v.length === 2 && v.every(Number.isFinite)) saved[k] = v;
          else if (v === null && !(k in saved)) saved[k] = null;
        }
        await writeFile(file, JSON.stringify(saved, null, 1));
      } catch (error) {
        res.writeHead(400, CORS); res.end(String(error)); return;
      }
    }
    res.writeHead(200, { ...CORS, "content-type": "application/json", "cache-control": "no-store" });
    res.end(JSON.stringify(saved));
    return;
  }
  if (url.pathname === "/" || url.pathname === "/index.html") {
    const html = await readFile(join(HERE, "index.html"));
    res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
    res.end(html);
    return;
  }
  res.writeHead(404);
  res.end();
}).listen(PORT, "127.0.0.1", () => {
  console.log(`QA City Test on http://localhost:${PORT}`);
});
