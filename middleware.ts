import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";
import { SESSION_SECRET_BYTES, SESSION_COOKIE_NAME } from "@/lib/session-secret";

const PROTECTED_PREFIXES = ["/dashboard", "/resumes/new", "/resumes/build", "/applications"];

export async function middleware(req: NextRequest) {
  const needsAuth = PROTECTED_PREFIXES.some((p) => req.nextUrl.pathname.startsWith(p));
  if (!needsAuth) return NextResponse.next();

  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;

  if (token) {
    try {
      await jwtVerify(token, SESSION_SECRET_BYTES);
      return NextResponse.next();
    } catch {
      // Falls through to the redirect below — an invalid/expired token is
      // treated the same as no token at all.
    }
  }

  const loginUrl = new URL("/login", req.url);
  // Preserve the page they were trying to reach so /login can send them
  // straight back after signing in, instead of dumping them on /dashboard.
  loginUrl.searchParams.set("from", req.nextUrl.pathname);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/dashboard/:path*", "/resumes/new", "/resumes/build", "/applications/:path*"],
};
