import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const { pathname } = req.nextUrl;
    const role = req.nextauth.token?.role;

    // Jika user mencoba akses halaman admin tapi bukan ADMIN → redirect ke dashboard user
    if (pathname.startsWith("/admin") && role !== "ADMIN") {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    // Jika admin mencoba akses halaman user → redirect ke dashboard admin
    if (pathname.startsWith("/dashboard") && role === "ADMIN") {
      return NextResponse.redirect(new URL("/admin/dashboard", req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      // Hanya izinkan akses jika token (session) tersedia
      authorized: ({ token }) => !!token,
    },
  }
);

// Route yang diproteksi middleware ini
export const config = {
  matcher: [
    "/dashboard/:path*",
    "/apps/:path*",
    "/cart/:path*",
    "/rentals/:path*",
    "/admin/:path*",
  ],
};