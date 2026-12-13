import { backendBase } from "@/lib/backends";

// Forwards /api/<env>/<path> to the backend named <env>. The API answers a
// browser only from the tickets site's own origin, so the page can't call it
// directly; this route calls it from the server.

const FORWARD_HEADERS = ["authorization", "content-type", "accept", "token"];

async function forward(request: Request, { params }: { params: Promise<{ env: string; path: string[] }> }) {
  const { env, path } = await params;
  const base = backendBase(env);
  if (!base) return Response.json({ error: `No backend "${env}" on this deployment` }, { status: 400 });

  const url = new URL(request.url);
  const target = base + path.map(encodeURIComponent).join("/") + url.search;
  const headers = new Headers();
  for (const name of FORWARD_HEADERS) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
  const started = Date.now();
  try {
    const upstream = await fetch(target, {
      method: request.method,
      headers,
      body: request.method === "GET" ? undefined : await request.text(),
      cache: "no-store",
    });
    return new Response(await upstream.text(), {
      status: upstream.status,
      headers: {
        "content-type": upstream.headers.get("content-type") || "application/json",
        "x-upstream-ms": String(Date.now() - started),
        "cache-control": "no-store",
      },
    });
  } catch (error) {
    return Response.json({ error: `Backend not reachable: ${(error as Error).message}` }, { status: 502 });
  }
}

export const GET = forward;
export const POST = forward;
