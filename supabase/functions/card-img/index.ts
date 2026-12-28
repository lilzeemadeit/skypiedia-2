// Card picture relay for Skypiedia 2 (copied from the one Skypiedia 1 used, so v2 doesn't depend on another project).
// Bandai's site doesn't let other websites show its card pictures directly, so the app asks this function,
// which fetches the official picture and passes it back. It only accepts real card numbers (e.g. OP01-001,
// OP01-001_p1, P-063), so it can't be used to fetch anything else. Public on purpose: <img> tags can't sign in.
const ID = /^(?:OP|ST|EB|PRB|PEB|P)\d{0,2}-\d{3}(?:_[pr]\d{1,2})?$/;
const cors = { "Access-Control-Allow-Origin": "*", "Cross-Origin-Resource-Policy": "cross-origin" };

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: { ...cors, "Access-Control-Allow-Methods": "GET" } });
  if (req.method !== "GET") return new Response("GET only", { status: 405, headers: cors });
  const id = (new URL(req.url).searchParams.get("id") || "").toUpperCase().replace(/_([PR])/, (_m, c) => "_" + c.toLowerCase());
  if (!ID.test(id)) return new Response("Not a card number", { status: 400, headers: cors });
  try {
    const r = await fetch(`https://en.onepiece-cardgame.com/images/cardlist/card/${id}.png`, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; card viewer)", "Accept": "image/avif,image/webp,image/png,image/*;q=0.8" },
    });
    if (!r.ok || !(r.headers.get("content-type") || "").startsWith("image/")) {
      return new Response("No picture for " + id, { status: r.status === 404 ? 404 : 502, headers: { ...cors, "Cache-Control": "public, max-age=3600" } });
    }
    return new Response(r.body, {
      headers: { ...cors, "Content-Type": r.headers.get("content-type") || "image/png", "Cache-Control": "public, max-age=2592000, immutable" },
    });
  } catch (_e) {
    return new Response("Couldn't reach Bandai", { status: 502, headers: cors });
  }
});
