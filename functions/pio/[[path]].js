// Plausible proxy (Cloudflare Pages Function), served at /pio/*.
// Canonical copy: www-infra/shared/functions/pio/[[path]].js. Identical across the Cloudflare
// sites except the ANALYTICS_HOSTS line below, which holds that site's production hostname.
// scripts/check-shared.sh ignores that line and checks it against the site's _config.yml url.

// Only the real site counts toward analytics. Every other hostname that serves these pages
// (PR and branch previews on *.pages.dev, the project's own pages.dev alias, local dev) gets an
// inert response instead of a call to Plausible.
const ANALYTICS_HOSTS = ["coding4conservation.org"];

// Only these two Plausible endpoints are proxied; anything else under /pio is a 404.
const SCRIPT_PATH = /^\/js\/pa-[\w-]+\.js$/;
const EVENT_PATH = "/api/event";

// An empty script for the snippet, and the 202 "ok" Plausible itself sends for an accepted
// event, so nothing errors in the page.
function analyticsOff(isEvent) {
  if (isEvent) {
    return new Response("ok", { status: 202, headers: { "Cache-Control": "no-store" } });
  }
  return new Response("/* analytics off on this host */", {
    headers: { "Content-Type": "application/javascript", "Cache-Control": "no-store" },
  });
}

export async function onRequest(context) {
  const { request } = context;
  const url = new URL(request.url);
  const path = url.pathname.replace(/^\/pio/, "");
  const isEvent = path === EVENT_PATH;

  if (!isEvent && !SCRIPT_PATH.test(path)) {
    return new Response("Not found", { status: 404 });
  }

  const allowed = isEvent ? ["POST"] : ["GET", "HEAD"];
  if (!allowed.includes(request.method)) {
    return new Response("Method not allowed", {
      status: 405,
      headers: { Allow: allowed.join(", ") },
    });
  }

  if (!ANALYTICS_HOSTS.includes(url.hostname)) return analyticsOff(isEvent);

  // Copy headers, but remove Host so the fetch sets the correct upstream host. Also forward the
  // real client IP, which Plausible uses for unique visitors and location.
  const headers = new Headers(request.headers);
  headers.delete("host");
  const clientIp = request.headers.get("CF-Connecting-IP");
  if (clientIp) headers.set("X-Forwarded-For", clientIp);

  const response = await fetch("https://plausible.io" + path + url.search, {
    method: request.method,
    headers,
    body: isEvent ? request.body : undefined,
  });

  // Return the upstream response without cookies.
  const responseHeaders = new Headers(response.headers);
  responseHeaders.delete("set-cookie");

  return new Response(response.body, {
    status: response.status,
    headers: responseHeaders,
  });
}
