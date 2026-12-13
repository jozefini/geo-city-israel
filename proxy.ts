import { NextResponse, type NextRequest } from "next/server";
import { GATE_COOKIE, gateToken, safeEqual } from "@/lib/gate";

// Every page and API route needs the gate cookie, except the login page and
// the route that checks the password.
export async function proxy(request: NextRequest) {
  const password = process.env.APP_PASSWORD;
  const isApi = request.nextUrl.pathname.startsWith("/api/");
  if (password) {
    const cookie = request.cookies.get(GATE_COOKIE)?.value ?? "";
    if (safeEqual(cookie, await gateToken(password))) return NextResponse.next();
  }
  if (isApi) return NextResponse.json({ error: "Locked. Enter the password first." }, { status: 401 });
  return NextResponse.redirect(new URL("/login", request.url));
}

export const config = {
  matcher: ["/((?!login|api/login|_next/|favicon).*)"],
};
