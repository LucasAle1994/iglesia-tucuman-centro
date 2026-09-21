import { NextRequest, NextResponse } from "next/server";

const SESSION_COOKIE = "access_token";
const LOGIN_PATH = "/admin/login";
const DASHBOARD_PATH = "/admin";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasSessionCookie = request.cookies.has(SESSION_COOKIE);

  if (pathname === LOGIN_PATH) {
    if (hasSessionCookie) {
      return NextResponse.redirect(new URL(DASHBOARD_PATH, request.url));
    }
    return NextResponse.next();
  }

  if (!hasSessionCookie) {
    return NextResponse.redirect(new URL(LOGIN_PATH, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
