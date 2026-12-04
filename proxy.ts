import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const SESSION_COOKIE_NAME = "ds_session";
const SESSION_SECRET_STRING =
  process.env.SESSION_SECRET || "driveschool-pro-super-secret-key-32-chars-min-2026-secure-jwt";
const secretKey = new TextEncoder().encode(SESSION_SECRET_STRING);

// Next.js 16 renamed middleware -> proxy. Export as "proxy" named export.
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Exclude static assets
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api/public") ||
    pathname.includes(".") // image, font, ico, etc.
  ) {
    return NextResponse.next();
  }

  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  let isValidSession = false;

  if (token) {
    try {
      await jwtVerify(token, secretKey, { algorithms: ["HS256"] });
      isValidSession = true;
    } catch {
      isValidSession = false;
    }
  }

  const isPublicRoute = pathname === "/" || pathname === "/login";

  // If already logged in and tries to access /login, redirect to /dashboard
  if (pathname === "/login" && isValidSession) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // If unauthenticated and tries to access protected route
  if (!isPublicRoute && !isValidSession) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/login",
    "/dashboard/:path*",
    "/students/:path*",
    "/settings/:path*",
    "/attendance/:path*",
    "/api/:path*",
  ],
};
