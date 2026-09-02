import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";

import { routing } from "./i18n/routing";
import { updateSession } from "./lib/supabase-server";

const intlMiddleware = createMiddleware(routing);

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // =====================================================
  // 1. Protect Admin Routes
  // =====================================================

  const isAdminRoute =
    pathname === "/admin" ||
    pathname.startsWith("/admin/");

  if (isAdminRoute) {
    const {
      user,
      response: sessionResponse,
    } = await updateSession(request);

    // ---------------------------------------------------
    // User is NOT authenticated
    // ---------------------------------------------------

    if (!user) {
      const loginUrl = new URL(
        "/login",
        request.url
      );

      loginUrl.searchParams.set(
        "redirect",
        pathname
      );

      const redirectResponse =
        NextResponse.redirect(loginUrl);

      // Preserve Supabase cookies
      sessionResponse.cookies
        .getAll()
        .forEach((cookie) => {
          redirectResponse.cookies.set(
            cookie.name,
            cookie.value,
            cookie
          );
        });

      return redirectResponse;
    }

    // ---------------------------------------------------
    // User IS authenticated
    // ---------------------------------------------------

    const response =
      NextResponse.next({
        request,
      });

    // Preserve refreshed Supabase cookies
    sessionResponse.cookies
      .getAll()
      .forEach((cookie) => {
        response.cookies.set(
          cookie.name,
          cookie.value,
          cookie
        );
      });

    return response;
  }

  // =====================================================
  // 2. Update Supabase Session
  // =====================================================

  const {
    response: sessionResponse,
  } = await updateSession(request);

  // =====================================================
  // 3. Run next-intl
  // =====================================================

  const intlResponse =
    intlMiddleware(request);

  // =====================================================
  // 4. Preserve Supabase Auth Cookies
  // =====================================================

  sessionResponse.cookies
    .getAll()
    .forEach((cookie) => {
      intlResponse.cookies.set(
        cookie.name,
        cookie.value,
        cookie
      );
    });

  return intlResponse;
}

// =====================================================
// Middleware / Proxy Matcher
// =====================================================

export const config = {
  matcher: [
    "/",
    "/(ar|en)/:path*",
    "/admin",
    "/admin/:path*",
  ],
};