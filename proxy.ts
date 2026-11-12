import { type NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Validate the user's Better Auth session.
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  const isAuthenticated = Boolean(session);

  // Redirect logged-in users away from the login page.
  if (pathname === "/") {
    if (isAuthenticated) {
      return NextResponse.redirect(new URL("/card-list", request.url));
    }

    return NextResponse.next();
  }

  // Redirect unauthenticated users to login.
  if (!isAuthenticated) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api/auth|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
