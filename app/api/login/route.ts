import { GATE_COOKIE, gateToken, safeEqual } from "@/lib/gate";

export async function POST(request: Request) {
  const password = process.env.APP_PASSWORD;
  if (!password) return Response.json({ error: "APP_PASSWORD is not set on this deployment." }, { status: 503 });
  const { password: typed } = (await request.json().catch(() => ({}))) as { password?: string };
  // A short pause makes guessing slow.
  await new Promise((done) => setTimeout(done, 400));
  if (typeof typed !== "string" || !safeEqual(typed, password)) {
    return Response.json({ error: "Wrong password." }, { status: 401 });
  }
  const response = Response.json({ ok: true });
  response.headers.append(
    "set-cookie",
    `${GATE_COOKIE}=${await gateToken(password)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${60 * 60 * 24 * 30}${process.env.NODE_ENV === "production" ? "; Secure" : ""}`,
  );
  return response;
}
