import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { parseSetCookie } from "cookie";

const privateRoutes = ["/notes", "/profile"];
const publicRoutes = ["/sign-in", "/sign-up"];

const matchesRoute = (
  pathname: string,
  routes: string[]
): boolean => {
  return routes.some(
    (route) =>
      pathname === route ||
      pathname.startsWith(`${route}/`)
  );
};

const getRouteResponse = (
  request: NextRequest,
  isPrivateRoute: boolean,
  isPublicRoute: boolean,
  isAuthenticated: boolean
): NextResponse => {
  if (isPrivateRoute && !isAuthenticated) {
    return NextResponse.redirect(
      new URL("/sign-in", request.url)
    );
  }

  if (isPublicRoute && isAuthenticated) {
    return NextResponse.redirect(
      new URL("/", request.url)
    );
  }

  return NextResponse.next();
};

const copySetCookies = (
  sourceResponse: Response,
  targetResponse: NextResponse
): void => {
  const setCookieHeaders =
    sourceResponse.headers.getSetCookie();

  for (const cookieHeader of setCookieHeaders) {
    const parsedCookie = parseSetCookie(cookieHeader);

    if (!parsedCookie.name || !parsedCookie.value) {
      continue;
    }

    targetResponse.cookies.set(
      parsedCookie.name,
      parsedCookie.value,
      {
        domain: parsedCookie.domain,
        expires: parsedCookie.expires,
        httpOnly: parsedCookie.httpOnly,
        maxAge: parsedCookie.maxAge,
        path: parsedCookie.path,
        sameSite: parsedCookie.sameSite,
        secure: parsedCookie.secure,
      }
    );
  }
};

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isPrivateRoute = matchesRoute(
    pathname,
    privateRoutes
  );

  const isPublicRoute = matchesRoute(
    pathname,
    publicRoutes
  );

  if (!isPrivateRoute && !isPublicRoute) {
    return NextResponse.next();
  }

  const accessToken =
    request.cookies.get("accessToken")?.value;

  const refreshToken =
    request.cookies.get("refreshToken")?.value;

  /*
   * Якщо accessToken існує, користувача вважаємо
   * авторизованим і не робимо зайвий запит на session.
   */
  if (accessToken) {
    return getRouteResponse(
      request,
      isPrivateRoute,
      isPublicRoute,
      true
    );
  }

  /*
   * Якщо немає ні accessToken, ні refreshToken,
   * оновити сесію неможливо.
   */
  if (!refreshToken) {
    return getRouteResponse(
      request,
      isPrivateRoute,
      isPublicRoute,
      false
    );
  }

  /*
   * Session endpoint викликаємо лише тоді, коли
   * accessToken відсутній, але refreshToken існує.
   */
  try {
    const sessionUrl = new URL(
      "/api/auth/session",
      request.url
    );

    const sessionResponse = await fetch(sessionUrl, {
      method: "GET",
      headers: {
        Cookie: request.headers.get("cookie") ?? "",
      },
      cache: "no-store",
    });

    const sessionData = (await sessionResponse.json()) as {
      success: boolean;
    };

    const response = getRouteResponse(
      request,
      isPrivateRoute,
      isPublicRoute,
      sessionData.success
    );

    /*
     * Після успішного refresh endpoint може повернути
     * нові accessToken і refreshToken у Set-Cookie.
     * Переносимо їх у відповідь Proxy.
     */
    if (sessionData.success) {
      copySetCookies(sessionResponse, response);
    }

    return response;
  } catch {
    return getRouteResponse(
      request,
      isPrivateRoute,
      isPublicRoute,
      false
    );
  }
}

export const config = {
  matcher: [
    "/notes/:path*",
    "/profile/:path*",
    "/sign-in",
    "/sign-up",
  ],
};