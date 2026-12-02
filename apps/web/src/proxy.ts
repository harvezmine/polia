import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, findUser } from "./lib/session";

/** Gerbang login demo: tanpa cookie user demo yang valid, semua halaman dashboard diarahkan ke /login. */
export function proxy(request: NextRequest) {
  const user = findUser(request.cookies.get(SESSION_COOKIE)?.value);
  if (!user) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  // API punya pemeriksaan sendiri; aset statis dan halaman login dilewatkan.
  matcher: ["/((?!login|api|_next/static|_next/image|icon.svg|favicon.ico|robots.txt).*)"],
};
