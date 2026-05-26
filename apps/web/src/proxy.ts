import { NextRequest, NextResponse } from "next/server";

export function proxy(request: NextRequest) {
  const username = process.env.BASIC_AUTH_USERNAME ?? "admin";
  const password = process.env.BASIC_AUTH_PASSWORD ?? "change-me";

  const authHeader = request.headers.get("authorization");
  if (authHeader?.startsWith("Basic ")) {
    const decoded = atob(authHeader.split(" ")[1]);
    const [providedUser, providedPassword] = decoded.split(":");
    if (providedUser === username && providedPassword === password) {
      return NextResponse.next();
    }
  }

  return new NextResponse("Authentication required", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="NU Trade Search"'
    }
  });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api/cron/scan).*)"]
};
