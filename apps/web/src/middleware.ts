import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_NAME, verifySession } from "@/lib/auth/jwt";

/** First gate: no valid session => login page (pages) or 401 (APIs). Handlers re-verify independently. */
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const normPath = pathname.endsWith("/") && pathname.length > 1 ? pathname.slice(0, -1) : pathname;
  const isApi = normPath.startsWith("/api/admin");
  const isPublicAuth = normPath === "/admin/login" || normPath === "/api/admin/login" || normPath === "/api/admin/logout";
  if (isPublicAuth) return NextResponse.next();

  const session = await verifySession(req.cookies.get(COOKIE_NAME)?.value).catch(() => null);
  if (session) return NextResponse.next();

  if (isApi) return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: { "Cache-Control": "no-store" } });
  const url = req.nextUrl.clone();
  url.pathname = "/admin/login/";
  url.search = "";
  return NextResponse.redirect(url);
}

export const config = { matcher: ["/admin/:path*", "/api/admin/:path*"] };
