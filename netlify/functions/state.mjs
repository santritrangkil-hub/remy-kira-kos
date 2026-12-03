import { getStore } from "@netlify/blobs";
import { timingSafeEqual } from "node:crypto";

// The app password lives in the Netlify environment variable APP_PASSWORD.
// If it is not set, every request is refused.
function allowed(sent) {
  const want = process.env.APP_PASSWORD || "";
  if (!want || !sent) return false;
  const a = Buffer.from(sent), b = Buffer.from(want);
  return a.length === b.length && timingSafeEqual(a, b);
}

export default async (req) => {
  if (!allowed(req.headers.get("x-pass"))) {
    return new Response("unauthorized", { status: 401 });
  }
  const store = getStore("remy-kira-kos");
  if (req.method === "GET") {
    const data = await store.get("state", { type: "json" });
    return Response.json(data ?? null);
  }
  if (req.method === "PUT") {
    const body = await req.json();
    await store.setJSON("state", body);
    return Response.json({ ok: true });
  }
  return new Response("method not allowed", { status: 405 });
};
