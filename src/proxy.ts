import { NextResponse } from "next/server";

import { auth } from "@/auth";

const protectedPrefixes = ["/listings/new", "/dashboard", "/messages", "/favorites"];

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const isProtected = protectedPrefixes.some((prefix) =>
    req.nextUrl.pathname.startsWith(prefix),
  );

  if (isProtected && !isLoggedIn) {
    const loginUrl = new URL("/login", req.nextUrl);
    loginUrl.searchParams.set("callbackUrl", req.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
