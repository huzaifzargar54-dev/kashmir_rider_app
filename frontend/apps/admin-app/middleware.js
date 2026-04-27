import { NextResponse } from "next/server";

export function middleware(request) {
  // 1. Grab the token we saved during login
  const token = request.cookies.get("admin_token")?.value;

  const { pathname } = request.nextUrl;
  const isLoginPage = pathname.startsWith("/login");

  // 2. If they have NO token and are NOT on the login page -> Kick them to login
  if (!token && !isLoginPage) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // 3. If they HAVE a token and try to go to the login page -> Kick them to the dashboard
  if (token && isLoginPage) {
    return NextResponse.redirect(new URL("/drivers", request.url));
  }

  // 4. Otherwise, let them proceed normally
  return NextResponse.next();
}

// 5. Tell Next.js which routes this firewall should monitor
// We exclude API routes and static files (images, fonts) to keep things fast
export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
