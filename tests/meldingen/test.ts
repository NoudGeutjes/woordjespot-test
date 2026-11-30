// End-to-end test van de Edge Function "meldingen" met een nep-Supabase en een nep-pushdienst.
// Draaien: NODE_TLS_REJECT_UNAUTHORIZED=0 deno run -A --unsafely-ignore-certificate-errors=localhost tests/meldingen/test.ts
// (eerst een zelf ondertekend certificaat: openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:prime256v1 -nodes -keyout /tmp/k.pem -out /tmp/c.pem -days 2 -subj "/CN=localhost")
// deno run -A tests/meldingen/test.ts   → eindigt met "MELDINGEN OK"
import ece from "npm:http_ece@1.2.0";
import { Buffer } from "node:buffer";
import crypto from "node:crypto";

const db: Record<string, unknown> = { public_key: null, private_key: null, secret: "geheim123", fn_url: null };
const gone: string[] = []; const received: Record<string, unknown>[] = []; let initCalls = 0;
// abonnement van een "telefoon"
const ecdh = crypto.createECDH("prime256v1"); ecdh.generateKeys();
const authSecret = crypto.randomBytes(16);
const p256dh = ecdh.getPublicKey().toString("base64url"), auth = authSecret.toString("base64url");

const handler = async (req: Request) => {
  const u = new URL(req.url);
  if (u.pathname === "/rest/v1/rpc/push_keys_get") return Response.json(db);
  if (u.pathname === "/rest/v1/rpc/push_keys_init") { initCalls++; const b = await req.json(); db.public_key ??= b.p_public; db.private_key ??= b.p_private; db.fn_url = b.p_url; return Response.json(db); }
  if (u.pathname === "/rest/v1/rpc/push_gone") { const b = await req.json(); gone.push(...b.p_endpoints); return new Response(null, { status: 204 }); }
  if (u.pathname.startsWith("/push/")) {
    if (!req.headers.get("authorization")?.startsWith("vapid t=")) return new Response("geen vapid", { status: 401 });
    if (u.pathname === "/push/weg") return new Response("", { status: 410 });
    const buf = Buffer.from(await req.arrayBuffer());
    const plain = ece.decrypt(buf, { version: "aes128gcm", privateKey: ecdh, authSecret });
    received.push({ ttl: req.headers.get("ttl"), ...JSON.parse(plain.toString("utf8")) });
    return new Response("", { status: 201 });
  }
  return new Response("?", { status: 404 });
};
Deno.serve({ port: 54329, onListen() {} }, handler);
// https-kopie voor de echte pushberichten (zelf ondertekend certificaat: tests/meldingen/README)
Deno.serve({ port: 54330, onListen() {}, cert: Deno.readTextFileSync("/tmp/c.pem"), key: Deno.readTextFileSync("/tmp/k.pem") }, handler);
Deno.env.set("SUPABASE_URL", "http://127.0.0.1:54329");
Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", "service");
Deno.env.set("PUSH_FN_URL", "https://x.supabase.co/functions/v1/meldingen");
await import("../../supabase/functions/meldingen/index.ts");   // luistert op 8000
await new Promise(r => setTimeout(r, 300));
const fn = (body: unknown, h: Record<string, string> = {}) => fetch("http://127.0.0.1:8000", { method: "POST", headers: { "Content-Type": "application/json", ...h }, body: JSON.stringify(body) });
const fail: string[] = []; const ok = (c: boolean, m: string) => { if (!c) fail.push(m); };

let r = await fn({ action: "init" }); const j = await r.json();
ok(r.status === 200 && typeof j.publicKey === "string" && j.publicKey.length > 80, "init geeft sleutel");
ok(db.fn_url === "https://x.supabase.co/functions/v1/meldingen", "init bewaart adres");
const pub = j.publicKey;
r = await fn({ action: "init" }); ok((await r.json()).publicKey === pub && initCalls === 1, "tweede init zelfde sleutel, geen nieuwe");
r = await fn({ action: "send", messages: [] }); ok(r.status === 401, "send zonder geheim geweigerd"); await r.body?.cancel();
r = await fn({ action: "send", messages: [] }, { "x-push-secret": "geheim12" }); ok(r.status === 401, "fout geheim geweigerd"); await r.body?.cancel();
const base = "http://127.0.0.1:54329/push/";
// web-push weigert http-endpoints niet; de functie zelf eist https → eerst controleren dat http geweigerd wordt
r = await fn({ action: "send", messages: [{ endpoint: base + "ok", p256dh, auth, title: "T", body: "B" }] }, { "x-push-secret": "geheim123" });
let s = await r.json(); ok(s.failed === 1 && received.length === 0, "http-endpoint geweigerd");
r = await fn({ action: "bla" }); ok(r.status === 400, "onbekende actie"); await r.body?.cancel();
r = await fetch("http://127.0.0.1:8000", { method: "OPTIONS" }); ok(r.headers.get("access-control-allow-origin") === "*", "cors"); await r.body?.cancel();
// echte versleuteling via https
const sb = "https://localhost:54330/push/";
r = await fn({ action: "send", messages: [
  { endpoint: sb + "ok", p256dh, auth, title: "🎉 Daan heeft het puntendoel gehaald!", body: "Prijs: Ijsje.", url: "./", tag: "goal-1" },
  { endpoint: sb + "ok2", p256dh, auth, title: "✏️ Tijd voor je woordjes!", body: "Emma heeft vandaag nog niet geoefend.", tag: "remind" },
  { endpoint: sb + "weg", p256dh, auth, title: "x" },
  { endpoint: "https://x", p256dh: "", auth, title: "kapot" } ] }, { "x-push-secret": "geheim123" });
s = await r.json();
ok(s.ok === 2 && s.gone === 1 && s.failed === 1, "send telt: " + JSON.stringify(s));
ok(gone.length === 1 && gone[0] === sb + "weg", "verlopen opgeruimd");
const g = received.find(x => x.tag === "goal-1"), m = received.find(x => x.tag === "remind");
ok(g?.title === "🎉 Daan heeft het puntendoel gehaald!" && g?.body === "Prijs: Ijsje." && g?.url === "./" && g?.ttl === "86400", "doel ontsleuteld: " + JSON.stringify(g));
ok(m?.ttl === "10800", "herinnering korte TTL");
console.log(fail.length ? "FOUT: " + fail.join("; ") : "MELDINGEN OK");
Deno.exit(fail.length ? 1 : 0);
