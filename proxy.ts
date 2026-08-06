import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

interface SessionResponse {
  success: boolean;
}

const privateRoutes = ["/notes", "/profile"];
const publicRoutes = ["/sign-in", "/sign-up"];

const matchesRoute = (
  pathname: string,
  routes: string[]
): boolean =>
  routes.some(
    (route) =>
      pathname === route ||
      pathname.startsWith(`${route}/`)
  );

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

  try {
    const sessionUrl = new URL(
      "/api/auth/session",
      request.url
    );

    const response = await fetch(sessionUrl, {
      method: "GET",
      headers: {
        cookie: request.headers.get("cookie") ?? "",
      },
      cache: "no-store",
    });

    const session: SessionResponse = response.ok
      ? await response.json()
      : { success: false };

    const isAuthenticated = session.success;

    if (isPrivateRoute && !isAuthenticated) {
      return NextResponse.redirect(
        new URL("/sign-in", request.url)
      );
    }

    if (isPublicRoute && isAuthenticated) {
      return NextResponse.redirect(
        new URL("/profile", request.url)
      );
    }

    return NextResponse.next();
  } catch {
    if (isPrivateRoute) {
      return NextResponse.redirect(
        new URL("/sign-in", request.url)
      );
    }

    return NextResponse.next();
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