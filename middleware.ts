import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const secret = process.env.AUTH_SECRET;

if (!secret) {
  throw new Error("AUTH_SECRET is not defined");
}

const secretKey = new TextEncoder().encode(secret);

async function getUserRole(request: NextRequest) {
  const token = request.cookies.get("auth-token")?.value;

  if (!token) {
    return null;
  }

  try {
    const { payload } = await jwtVerify(
      token,
      secretKey
    );

    return {
      id: payload.userId as string,
      role: payload.role as string,
    };
  } catch {
    return null;
  }
}

export async function middleware(
  request: NextRequest
) {
  const { pathname } = request.nextUrl;

  const user = await getUserRole(request);

  /*
   * ADMIN ROUTES
   */
  if (
    pathname.startsWith("/admin") &&
    pathname !== "/admin/login"
  ) {
    if (!user) {
      return NextResponse.redirect(
        new URL("/admin/login", request.url)
      );
    }

    if (user.role !== "ADMIN") {
      return NextResponse.redirect(
        new URL("/", request.url)
      );
    }
  }

  /*
   * RIDER ROUTES
   */
  if (
    pathname.startsWith("/rider") &&
    pathname !== "/rider/login"
  ) {
    if (!user) {
      return NextResponse.redirect(
        new URL("/rider/login", request.url)
      );
    }

    if (user.role !== "RIDER") {
      return NextResponse.redirect(
        new URL("/", request.url)
      );
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/rider/:path*",
  ],
};