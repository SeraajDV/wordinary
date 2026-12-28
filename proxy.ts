import { convexAuthNextjsProxy, nextjsProxyRedirect } from "@/lib/convexAuth";

const signInPages = ["/signin"];

export default convexAuthNextjsProxy(async (request, { isAuthenticated }) => {
  const { pathname } = request.nextUrl;
  if (signInPages.includes(pathname) && (await isAuthenticated())) {
    const next = request.nextUrl.searchParams.get("next");
    return nextjsProxyRedirect(request, next?.startsWith("/") && !next.startsWith("//") && !next.includes("\\") ? next : "/");
  }
});

export const config = {
  // Run on all routes except static assets and the `/auth` route handlers,
  // which set their own cookies.
  matcher: ["/((?!auth(?:/|$)|.*\\..*|_next).*)", "/"],
};
