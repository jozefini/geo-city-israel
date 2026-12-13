import { NextResponse } from "next/server";
import { siteOrigin } from "@/lib/backends";

// Opens an event on the tickets site. The page links here, so the site's
// address (read from the backend's) never sits in the page itself.
export async function GET(_req: Request, { params }: { params: Promise<{ env: string; uuid: string }> }) {
  const { env, uuid } = await params;
  const origin = siteOrigin(env);
  if (!origin) return NextResponse.json({ error: `No backend "${env}" on this deployment` }, { status: 400 });
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(uuid)) return NextResponse.json({ error: "Bad event id" }, { status: 400 });
  return NextResponse.redirect(`${origin}/event/${uuid}`, 302);
}
