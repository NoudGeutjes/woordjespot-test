/* Nep-Supabase voor schermtests: zelfde vorm als supabase-js, gegevens in het geheugen.
   Instellen via ?role=device|parent&pts=340&goal=500&lists=2&name=...&prize=...&kids=2 */
(function () {
  const Q = new URLSearchParams(location.search);
  const today = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth()+1).padStart(2,"0") + "-" + String(d.getDate()).padStart(2,"0"); };
  const role = Q.get("role") || "device";
  const nLists = +(Q.get("lists") ?? 2);
  const FID = "fam1", K1 = "kid1", K2 = "kid2";
  const words = (n, base) => Array.from({ length: n }, (_, i) => ({ nl: base[i % base.length][0] + (i >= base.length ? " " + i : ""), vt: base[i % base.length][1] + (i >= base.length ? " " + i : "") }));
  const fr = [["de hond", "le chien"], ["de kat", "la chatte"], ["het paard", "le cheval"], ["het huis", "la maison"], ["groot", "grand"], ["klein", "petit"], ["dansen (zij danst)", "danser (elle danse)"], ["geweldig", "formidable; génial"]];
  const en = [["de hond", "the dog"], ["de kat", "the cat"], ["het paard", "the horse"], ["het huis", "the house"], ["groot", "big"], ["klein", "small"]];
  const longTitle = Q.get("longlist") ? "Frans hoofdstuk 3 Magazine Paroles: vrije tijd, sport, muziek en uitgaan in het weekend" : null;
  const db = {
    families: [{ id: FID, name: "Testgezin", settings: { dailyCap: +(Q.get("cap") || 0) }, join_code: "TEST27" }],
    members: role === "none" ? [] : [{ user_id: "u1", family_id: FID, role, kid_id: null, unlocked: role === "device" ? (Q.get("locked") ? [] : [K1]) : null }],
    kids: [
      { id: K1, family_id: FID, name: Q.get("name") || "Sam", color: +(Q.get("color") || 0), avatar: "🦊", goal: +(Q.get("goal") ?? 500), prize: Q.has("prize") ? Q.get("prize") : "Een bioscoopkaartje", langs: (Q.get("langs") || "fr,en").split(","), sort: 0, created_at: "1" },
      ...(Q.get("kids") === "1" ? [] : [{ id: K2, family_id: FID, name: "Robin", color: 2, avatar: "🐼", goal: 300, prize: "Pizza", langs: ["en"], sort: 1, created_at: "2" }]),
      ...(Q.get("kids") === "3" ? [{ id: "kid3", family_id: FID, name: "Noor", color: 3, avatar: "🦄", goal: 300, prize: "Zak pepernoten", langs: ["fr", "en"], sort: 2, created_at: "3" }] : [])
    ],
    lists: [
      ...Array.from({ length: nLists }, (_, i) => ({ id: "l" + i, family_id: FID, kid_id: null, lang: "fr", title: i === 0 && longTitle ? longTitle : `Frans H${i + 1} woordenlijst ${"AB"[i % 2]}`, words: words(8, fr), active: true, created_at: String(10 - i), ...(Q.get("norev") ? {} : { rev: 0 }) })),
      { id: "le", family_id: FID, kid_id: null, lang: "en", title: "Engels Unit 2 Study box", words: words(6, en), active: true, created_at: "3", ...(Q.get("norev") ? {} : { rev: 0 }) }
    ],
    progress: [
      { kid_id: K1, family_id: FID, admin_rev: 0, data: { points: +(Q.get("pts") ?? 340), total: 900, teamEarned: 200, bestStreak: 4, day: { d: today(), e: 25 }, words: { "fr:le chien": { m: 1, s: 3 } }, claims: [] } },
      { kid_id: K2, family_id: FID, admin_rev: 0, data: { points: 120, total: 300, teamEarned: 100, bestStreak: 2, day: { d: today(), e: 0 }, words: {}, claims: [] } }
    ]
  };
  window.FAKE_DB = db; window.FAKE_LOG = [];
  // v64: ?role=none = nog niet ingelogd (welkomstscherm); inloggen met code (123456 is goed) en koppelen (111111 = code, LINK… = koppellink)
  let session = role === "none" ? null : { user: { id: "u1", is_anonymous: role !== "parent" } };
  const addMember = (uid, r) => { if (!db.members.some(m => m.user_id === uid)) db.members.push({ user_id: uid, family_id: FID, role: r, kid_id: null, unlocked: [] }); };
  if (Q.get("waiting")) window.FAKE_WAITING = [{ id: "pw1", device: "Android-telefoon (Pixel 8) · Chrome", at: new Date().toISOString() }];
  function qb(table) {
    let rows = () => db[table] || [], filters = [], cols = [], single = 0, op = "select", payload = null, head = false;
    const api = {
      select(_c, o) { if (o?.head) head = true; return api; },
      eq(c, v) { cols.push(c); filters.push(r => r[c] === v); return api; },
      in(c, v) { filters.push(r => v.includes(r[c])); return api; },
      order() { return api; }, limit() { return api; },
      single() { single = 1; return api; }, maybeSingle() { single = 2; return api; },
      insert(p) { op = "insert"; payload = p; return api; },
      update(p) { op = "update"; payload = p; return api; },
      upsert(p) { op = "insert"; payload = p; return api; },
      delete() { op = "delete"; return api; },
      then(res, rej) {
        window.FAKE_LOG.push({ table, op, payload: payload && JSON.parse(JSON.stringify(payload)), cols: cols.slice() });
        // v46: storingen nabootsen voor automatisch opslaan (alleen lijsten/kinderen schrijven)
        const w = op !== "select" && (table === "lists" || table === "kids");
        const later = r => new Promise(ok => setTimeout(() => ok(r), w ? (window.FAKE_DELAY || 0) : 0)).then(res, rej);
        if (w && window.FAKE_OFFLINE) return later({ data: null, error: { message: "TypeError: Failed to fetch", code: "" } });
        if (w && window.FAKE_FAIL) return later({ data: null, error: { message: "Interne fout", code: "500" } });
        if (w && window.FAKE_DENY) return later({ data: null, error: { message: "new row violates row-level security policy for table \"lists\"", code: "42501" } });
        if (table === "lists" && Q.get("norev") && cols.includes("rev")) return later({ data: null, error: { message: "column lists.rev does not exist", code: "42703" } });
        let out = rows().filter(r => filters.every(f => f(r)));
        if (op === "insert" && table === "lists" && [].concat(payload).some(p => p.id && rows().some(r => r.id === p.id)))
          return later({ data: null, error: { message: "duplicate key value violates unique constraint \"lists_pkey\"", code: "23505" } });
        if (op === "insert") { const add = [].concat(payload).map(p => table === "lists" ? { created_at: new Date().toISOString(), ...(Q.get("norev") ? {} : { rev: 0 }), ...p } : p); (db[table] ||= []).push(...add); out = add; }
        if (op === "update") out.forEach(r => { Object.assign(r, payload); if (table === "lists" && !Q.get("norev")) r.rev = (r.rev || 0) + 1; });
        if (op === "delete") db[table] = rows().filter(r => !out.includes(r));
        let data = JSON.parse(JSON.stringify(out));
        if (single) data = data[0] ?? null;
        const r = { data, error: single === 1 && !data ? { message: "geen rij" } : null, count: out.length };
        if (w && window.FAKE_LOSE_ONCE) { window.FAKE_LOSE_ONCE = false; return later({ data: null, error: { message: "TypeError: Failed to fetch", code: "" } }); }  // wel opgeslagen, antwoord kwijt
        if (w) return later(r);
        return Promise.resolve(head ? { count: out.length, error: null } : r).then(res, rej);
      }
    };
    return api;
  }
  const rpcs = {
    hello_device: () => null, family_devices: () => [], kids_with_pin: () => [K1, K2], my_status: () => "ok",
    family_codes: () => ({ join_code: "TEST27", kids: null }),
    pair_new: a => ({ id: "pc" + (window.FAKE_PN = (window.FAKE_PN || 0) + 1), code: a.p_kind === "link" ? "ABCDEFGHJKLMNPQRSTUV" : "482915", kind: a.p_kind, expires_at: new Date(Date.now() + 6e5).toISOString() }),
    pair_check: () => window.FAKE_CHECK || { status: "open" },
    pair_drop: () => null,
    pair_waiting: () => window.FAKE_WAITING || [],
    pair_decide: a => { window.FAKE_WAITING = (window.FAKE_WAITING || []).filter(x => x.id !== a.p_id); return a.p_ok ? "ok" : "nee"; },
    pair_claim: a => {
      if (a.p_code === "111111") { addMember(session.user.id, "device"); return "ok"; }
      if (/^LINK/i.test(a.p_code)) { window.FAKE_PAIR = "wacht"; return "wacht"; }
      return "fout";
    },
    pair_status: () => {
      if (window.FAKE_APPROVE) { window.FAKE_APPROVE = false; window.FAKE_PAIR = null; addMember(session.user.id, "device"); }
      return db.members.some(m => m.user_id === session?.user.id) ? "ok" : window.FAKE_PAIR || null;
    },
    pair_cancel: () => { window.FAKE_PAIR = null; return null; },
    kid_lock: () => null,
    kid_unlock: a => {
      const D = (window.FAKE_DEV ||= { fails: 0, until: 0 }), codes = { kid1: "2468", kid2: "0123" };
      if (D.until > Date.now()) return { error: "LOCKED", scope: "device", retry_after: Math.ceil((D.until - Date.now()) / 1000) };
      if (!/^[0-9]{4}$/.test(a.p_code)) return { error: "Een code is 4 cijfers" };
      if (a.p_new) { codes[a.p_kid] = a.p_code; db.members[0].unlocked.push(a.p_kid); return { ok: true }; }
      if (a.p_code !== codes[a.p_kid]) {
        if (++D.fails >= 5) { D.fails = 0; const secs = +(Q.get("locksecs") || 300); D.until = Date.now() + secs * 1000; return { error: "LOCKED", scope: "device", retry_after: secs }; }
        return { error: "CODE", attempts_remaining: 5 - D.fails };
      }
      D.fails = 0; db.members[0].unlocked.push(a.p_kid); return { ok: true };
    },
    save_answers: a => {
      const p = db.progress.find(x => x.kid_id === a.p_kid).data;
      const before = p.points;
      p.points = Math.max(0, p.points + a.p_delta); p.total += Math.max(0, a.p_delta); p.teamEarned += Math.max(0, p.points - before);
      if (p.day.d !== today()) p.day = { d: today(), e: 0 };
      p.day.e += p.points - before; Object.assign(p.words, a.p_words); p.bestStreak = Math.max(p.bestStreak, a.p_best);
      p.time = (p.time || 0) + a.p_secs;
      if (window.FAKE_REEKS) p.reeks = window.FAKE_REEKS; if (window.FAKE_DAYS) p.timeDays = window.FAKE_DAYS;   // v72
      return { points: p.points, total: p.total, teamEarned: p.teamEarned, bestStreak: p.bestStreak, day: p.day, time: p.time, timeDays: window.FAKE_DAYS || {}, reeks: window.FAKE_REEKS, rev: 0, added: p.points - before };
    },
    claim_prize: a => {
      if (role !== "parent" && a.p_pin !== "1234") return { error: "Die pincode klopt niet." };
      const k = db.kids.find(x => x.id === a.p_kid), p = db.progress.find(x => x.kid_id === a.p_kid).data;
      p.points -= k.goal; p.claims.push({ d: today(), prize: k.prize }); return { prize: k.prize };
    }
  };
  window.supabase = {
    createClient() {
      return {
        auth: {
          getSession: async () => ({ data: { session } }),
          signInAnonymously: async () => { window.FAKE_LOG.push({ auth: "anon" }); session = { user: { id: "anon1", is_anonymous: true } }; return { data: { session }, error: null }; },
          signInWithOtp: async a => { window.FAKE_LOG.push({ auth: "otp", args: a }); return { error: window.FAKE_OTP_ERR ? { message: window.FAKE_OTP_ERR } : null }; },
          verifyOtp: async a => {
            window.FAKE_LOG.push({ auth: "verify", args: a });
            if (a.token !== "123456") return { data: null, error: { message: "Token has expired or is invalid" } };
            session = { user: { id: "p1", is_anonymous: false } }; addMember("p1", "parent"); return { data: { session }, error: null };
          },
          signInWithPassword: async () => ({ error: { message: "Invalid login credentials" } }),
          onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
          signOut: async () => ({ error: null })
        },
        from: qb,
        rpc: async (n, a) => { window.FAKE_LOG.push({ rpc: n, args: a });
          if (n === "kid_unlock") { await new Promise(r => setTimeout(r, +(Q.get("delay") || 0))); if (window.FAKE_NETFAIL) throw new TypeError("Failed to fetch"); }
          if (window.FAKE_RPC?.[n]) return { data: window.FAKE_RPC[n](a || {}), error: null };   // v56: per test eigen antwoorden
          const f = rpcs[n]; return f ? { data: f(a || {}), error: null } : { data: null, error: { message: "onbekend: " + n } }; },
        functions: { invoke: async (n, o) => { window.FAKE_LOG.push({ fn: n, body: o?.body }); return window.FAKE_FN ? window.FAKE_FN(n, o?.body) : { data: null, error: { message: "geen functie" } }; } },
        storage: { from: () => ({ upload: async () => ({ error: null }), getPublicUrl: () => ({ data: { publicUrl: "" } }) }) },
        channel: () => ({ on() { return this; }, subscribe() { return this; } }), removeChannel() {}
      };
    }
  };
})();
