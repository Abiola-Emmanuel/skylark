import { NextResponse } from "next/server";
import { cookieClient } from "@/lib/auth/supabase";

// Renews the login before pages that read it, and sends visitors who are not logged in to Log in.
// It does not know anyone's role: each page and each private API route checks that for itself.
export async function proxy(request) {
  let response = NextResponse.next({ request });

  const supabase = cookieClient({
    getAll: () => request.cookies.getAll(),
    setAll(changed, headers) {
      changed.forEach(({ name, value }) => request.cookies.set(name, value));
      response = NextResponse.next({ request });
      changed.forEach(({ name, value, options }) =>
        response.cookies.set(name, value, options),
      );
      // Stops a shared cache from giving one person's login to another.
      Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
    },
  });
  const { data } = await supabase.auth.getClaims();

  if (!data?.claims && request.nextUrl.pathname !== "/login")
    return NextResponse.redirect(new URL("/login", request.url));
  return response;
}

// Public pages are left out, so they never wait for this.
export const config = {
  matcher: ["/login", "/waiting/:path*", "/portal/:path*", "/admin/:path*"],
};
