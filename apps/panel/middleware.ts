import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;

  // Rutas de API protegidas → 401 si no hay sesión
  if (
    !user &&
    (pathname.startsWith("/api/envios") ||
      pathname.startsWith("/api/operadores"))
  ) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  // Páginas protegidas → redirige a /login si no hay sesión
  const isProtectedPage =
    pathname === "/" ||
    pathname.startsWith("/cotizador") ||
    pathname.startsWith("/admin");

  if (!user && isProtectedPage) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    return NextResponse.redirect(loginUrl);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/",
    "/cotizador/:path*",
    "/admin/:path*",
    "/api/envios/:path*",
    "/api/operadores/:path*",
  ],
};
