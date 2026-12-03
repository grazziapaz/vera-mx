/** Full document URL for a static export. Trailing slash so the host serves index.html, never the RSC index.txt payload. */
export function routeHref(href: string) {
  if (!href || /^(https?:|mailto:|tel:|#)/.test(href)) return href;
  const url = new URL(href, "http://vera.local");
  let path = url.pathname;
  if (path !== "/" && !path.endsWith("/")) path += "/";
  return path + url.search + url.hash;
}
