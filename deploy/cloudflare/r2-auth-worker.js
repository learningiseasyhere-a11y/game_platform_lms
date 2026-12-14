/**
 * Cloudflare Worker: Secure Private R2 Edge Gateway for XYZSoftware LMS
 *
 * Bindings required in Cloudflare Dashboard -> Worker -> Settings -> Variables:
 *   1. R2 Bucket Binding: Variable name = "R2_BUCKET" -> your private R2 bucket
 *   2. Secret Variable:   Variable name = "SERVER_PEPPER" -> exact SERVER_PEPPER from backend/.env
 *
 * Custom Domain: assets.xyzsoftware.in (or cdn.xyzsoftware.in)
 * Result: 0% VPS bandwidth, $0 R2 egress, 403 on unauthorized private links.
 */

let cachedRules = {};
let rulesFetchedAt = 0;

function base64UrlToUint8Array(str) {
  const b64 = str.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((str.length + 3) % 4);
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

function uint8ArrayToBase64Url(bytes) {
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function verifySignedToken(token, targetPath, pepper) {
  try {
    const parts = token.split(".");
    if (parts.length !== 2) return false;
    const [payload, sig] = parts;

    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey(
      "raw",
      enc.encode(pepper),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );
    const mac = await crypto.subtle.sign("HMAC", key, enc.encode(payload));
    const expectedSig = uint8ArrayToBase64Url(new Uint8Array(mac));
    if (sig !== expectedSig) return false;

    const decoded = JSON.parse(new TextDecoder().decode(base64UrlToUint8Array(payload)));
    if (!decoded.p || !decoded.exp || decoded.exp < Math.floor(Date.now() / 1000)) {
      return false;
    }

    const normTarget = targetPath.replace(/^\/+|\/+$/g, "");
    const normRule = String(decoded.p).replace(/^\/+|\/+$/g, "");
    return normTarget === normRule || normTarget.startsWith(`${normRule}/`);
  } catch {
    return false;
  }
}

async function getVisibilityRules(env) {
  const now = Date.now();
  if (now - rulesFetchedAt < 10000) return cachedRules;
  try {
    const obj = await env.R2_BUCKET.get(".lms-visibility.json");
    if (obj) {
      cachedRules = await obj.json();
    } else {
      cachedRules = {};
    }
    rulesFetchedAt = now;
  } catch {
    // Keep last known rules on transient error
  }
  return cachedRules;
}

function resolveEffectiveVisibility(relPath, rules) {
  if (rules[relPath]) return rules[relPath];
  const parts = relPath.split("/").filter(Boolean);
  for (let i = parts.length - 1; i >= 1; i--) {
    const parent = parts.slice(0, i).join("/");
    if (rules[parent]) return rules[parent];
  }
  return "PUBLIC";
}

function parseCookie(cookieHeader, name) {
  if (!cookieHeader) return null;
  const parts = cookieHeader.split(";");
  for (const part of parts) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return decodeURIComponent(v.join("="));
  }
  return null;
}

export default {
  async fetch(request, env, ctx) {
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
          "Access-Control-Allow-Headers": "Range, Content-Type",
        },
      });
    }

    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method Not Allowed", { status: 405 });
    }

    const url = new URL(request.url);
    let key = decodeURIComponent(url.pathname).replace(/^\/+/, "");
    if (!key || key.startsWith(".")) {
      return new Response("Forbidden", { status: 403 });
    }

    // Resolve directory paths to index.html
    if (url.pathname.endsWith("/")) {
      key = `${key.replace(/\/+$/, "")}/index.html`;
    }

    const rules = await getVisibilityRules(env);
    const visibility = resolveEffectiveVisibility(key, rules);

    let matchedToken = null;
    if (visibility === "PRIVATE") {
      const queryToken = url.searchParams.get("token");
      const cookieToken = parseCookie(request.headers.get("Cookie"), "lms_storage_token");
      const referer = request.headers.get("Referer");
      let refToken = null;
      if (referer) {
        try {
          refToken = new URL(referer).searchParams.get("token");
        } catch {}
      }

      if (queryToken && (await verifySignedToken(queryToken, key, env.SERVER_PEPPER))) {
        matchedToken = queryToken;
      } else if (cookieToken && (await verifySignedToken(cookieToken, key, env.SERVER_PEPPER))) {
        // Valid scoped cookie
      } else if (refToken && (await verifySignedToken(refToken, key, env.SERVER_PEPPER))) {
        matchedToken = refToken;
      } else {
        return new Response("403 Forbidden - Private Content", { status: 403 });
      }
    }

    const rangeHeader = request.headers.get("Range");
    const cache = typeof caches !== "undefined" ? caches.default : null;
    const internalCacheReq =
      cache && request.method === "GET" && !rangeHeader
        ? new Request(`https://r2-edge-cache.internal/${encodeURIComponent(key)}`)
        : null;

    // Try Cloudflare Edge Cache first (only after PRIVATE auth check above has passed)
    if (internalCacheReq) {
      const cached = await cache.match(internalCacheReq);
      if (cached) {
        const hitHeaders = new Headers(cached.headers);
        hitHeaders.set(
          "Cache-Control",
          visibility === "PRIVATE" ? "private, max-age=3600" : "public, max-age=2592000"
        );
        hitHeaders.set("X-Edge-Cache", "HIT");
        if (matchedToken) {
          hitHeaders.append(
            "Set-Cookie",
            `lms_storage_token=${encodeURIComponent(matchedToken)}; Path=/; HttpOnly; Secure; SameSite=None; Max-Age=86400`
          );
        }
        return new Response(cached.body, { status: 200, headers: hitHeaders });
      }
    }

    // Fetch from private R2 bucket (supports Range requests for MP4 streaming)
    let object = await env.R2_BUCKET.get(key, rangeHeader ? { range: request.headers } : undefined);

    if (!object && !url.pathname.endsWith("/") && !key.includes(".")) {
      return Response.redirect(`${url.origin}/${key}/${url.search}`, 301);
    }

    if (!object) {
      return new Response("Not Found", { status: 404 });
    }

    const headers = new Headers();
    object.writeHttpMetadata(headers);
    headers.set("ETag", object.httpEtag);
    headers.set("Accept-Ranges", "bytes");
    headers.set("Access-Control-Allow-Origin", "*");
    headers.set("Cross-Origin-Resource-Policy", "cross-origin");
    headers.set(
      "Cache-Control",
      visibility === "PRIVATE" ? "private, max-age=3600" : "public, max-age=2592000"
    );
    headers.set("X-Edge-Cache", "MISS");

    const status = rangeHeader && object.range ? 206 : 200;
    if (status === 206 && object.range) {
      const start = object.range.offset ?? 0;
      const length = object.range.length ?? object.size;
      headers.set("Content-Range", `bytes ${start}-${start + length - 1}/${object.size}`);
      headers.set("Content-Length", String(length));
    } else {
      headers.set("Content-Length", String(object.size));
    }

    const body = request.method === "HEAD" ? null : object.body;
    const response = new Response(body, { status, headers });

    // Store full 200 response in Cloudflare Edge Cache (without Set-Cookie)
    if (internalCacheReq && status === 200 && ctx && typeof ctx.waitUntil === "function") {
      const cacheHeaders = new Headers(headers);
      cacheHeaders.set("Cache-Control", "public, max-age=3600");
      ctx.waitUntil(cache.put(internalCacheReq, new Response(response.clone().body, { status: 200, headers: cacheHeaders })));
    }

    if (matchedToken) {
      response.headers.append(
        "Set-Cookie",
        `lms_storage_token=${encodeURIComponent(matchedToken)}; Path=/; HttpOnly; Secure; SameSite=None; Max-Age=86400`
      );
    }

    return response;
  },
};
