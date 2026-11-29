import { type NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Validate the user's Better Auth session.
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  const adminOnlyPaths = [
    "/admin",
    "/card-add",
    "/card-update",
    "/customer-add",
  ];
  const isAdminPath = adminOnlyPaths.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );

  if (pathname === "/") {
    return NextResponse.next();
  }

  if (!session) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  if (isAdminPath && session.user.role !== "admin") {
    return NextResponse.redirect(new URL("/card-list", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api/auth|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
