// @ts-nocheck
import { createRequire as __cr } from "node:module";
import { Buffer as __Buf } from "node:buffer";
import __proc from "node:process";
const require = __cr("file:///src/index.ts");
globalThis.Buffer = globalThis.Buffer || __Buf;
globalThis.process = globalThis.process || __proc;
var xc = Object.create;
var Lo = Object.defineProperty;
var qc = Object.getOwnPropertyDescriptor;
var jc = Object.getOwnPropertyNames;
var Gc = Object.getPrototypeOf, Hc = Object.prototype.hasOwnProperty;
var ve = /* @__PURE__ */ ((e) => typeof require < "u" ? require : typeof Proxy < "u" ? new Proxy(e, {
  get: (t, a) => (typeof require < "u" ? require : t)[a]
}) : e)(function(e) {
  if (typeof require < "u") return require.apply(this, arguments);
  throw Error('Dynamic require of "' + e + '" is not supported');
});
var C = (e, t) => () => {
  try {
    return t || e((t = { exports: {} }).exports, t), t.exports;
  } catch (a) {
    throw t = 0, a;
  }
};
var Fc = (e, t, a, n) => {
  if (t && typeof t == "object" || typeof t == "function")
    for (let s of jc(t))
      !Hc.call(e, s) && s !== a && Lo(e, s, { get: () => t[s], enumerable: !(n = qc(t, s)) || n.enumerable });
  return e;
};
var xo = (e, t, a) => (a = e != null ? xc(Gc(e)) : {}, Fc(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  t || !e || !e.__esModule ? Lo(a, "default", { value: e, enumerable: !0 }) : a,
  e
));

// src/trace.js
var ms = C((an) => {
  "use strict";
  var { AsyncLocalStorage: Wc } = ve("async_hooks"), ls = new Wc();
  an.run = (e) => ls.run({ t0: Date.now(), marks: [] }, e);
  an.mark = (e) => {
    let t = ls.getStore();
    t && t.marks.length < 40 && t.marks.push(`${e}@${Date.now() - t.t0}`);
  };
  an.summary = () => {
    let e = ls.getStore();
    return e ? e.marks.join(" ") : "";
  };
});

// supa/pgdb.js
var ba = C((om, Go) => {
  "use strict";
  var Kc = ve("crypto"), { mark: Et } = ms(), zc = {
    increment: (e) => ({ __op: "inc", n: e }),
    serverTimestamp: () => ({ __op: "ts" })
  }, Vc = {
    count: () => ({ aggregateType: "count" }),
    sum: (e) => ({ aggregateType: "sum", _field: e })
  }, Yc = (e) => Object.defineProperties({ __ts: e }, {
    toMillis: { value: () => e },
    toDate: { value: () => new Date(e) },
    seconds: { value: Math.floor(e / 1e3) },
    nanoseconds: { value: e % 1e3 * 1e6 }
  });
  function nn(e) {
    if (Array.isArray(e)) return e.map(nn);
    if (e && typeof e == "object") {
      if (typeof e.__ts == "number" && Object.keys(e).length === 1) return Yc(e.__ts);
      let t = {};
      for (let [a, n] of Object.entries(e)) t[a] = nn(n);
      return t;
    }
    return e;
  }
  function et(e) {
    if (e instanceof Date) return { __ts: e.getTime() };
    if (Array.isArray(e)) return e.map(et);
    if (e && typeof e == "object") {
      if (e.__op) return e;
      if (typeof e.toMillis == "function" && typeof e.__ts == "number") return { __ts: e.__ts };
      let t = {};
      for (let [a, n] of Object.entries(e)) n !== void 0 && (t[a] = et(n));
      return t;
    }
    return e;
  }
  function sn(e, t) {
    if (t && t.__op === "inc") return (Number(e) || 0) + t.n;
    if (t && t.__op === "ts") return { __ts: Date.now() };
    if (Array.isArray(t)) return t.map((a) => sn(void 0, a));
    if (t && typeof t == "object" && typeof t.__ts != "number") {
      let a = {};
      for (let [n, s] of Object.entries(t)) a[n] = sn(void 0, s);
      return a;
    }
    return t;
  }
  function qo(e, t, a) {
    let n = t.split("."), s = e;
    for (let i = 0; i < n.length - 1; i++)
      (typeof s[n[i]] != "object" || s[n[i]] === null) && (s[n[i]] = {}), s = s[n[i]];
    let o = n[n.length - 1];
    s[o] = sn(s[o], a);
  }
  function Dt(e, t) {
    for (let [a, n] of Object.entries(t))
      n && typeof n == "object" && !n.__op && !Array.isArray(n) && typeof n.__ts != "number" && e[a] && typeof e[a] == "object" && !Array.isArray(e[a]) && typeof e[a].__ts != "number" ? Dt(e[a], n) : e[a] = sn(e[a], n);
    return e;
  }
  var fs = (e) => {
    let t = e.lastIndexOf("/");
    return { collection: e.slice(0, t), id: e.slice(t + 1) };
  }, Vt = class {
    constructor(t, a) {
      this.ref = t, this.id = t.id, this._d = a, this.exists = a !== void 0;
    }
    data() {
      return this._d === void 0 ? void 0 : nn(JSON.parse(JSON.stringify(this._d)));
    }
  }, jo = (e) => {
    let t = new Error("ALREADY_EXISTS " + e);
    return t.code = 6, t;
  }, Jc = (e) => {
    let t = new Error("NOT_FOUND " + e);
    return t.code = 5, t;
  }, ps = class {
    /** @param sql a `postgres` (porsager) client */
    constructor(t) {
      this.sql = t;
    }
    doc(t) {
      return new Yt(this, t);
    }
    collection(t) {
      return new on(this, t);
    }
    batch() {
      let t = [], a = {
        set: (n, s, o = {}) => (t.push({ type: "set", path: n.path, data: s, merge: !!o.merge }), a),
        update: (n, s) => (t.push({ type: "update", path: n.path, data: s }), a),
        delete: (n) => (t.push({ type: "delete", path: n.path }), a),
        commit: async () => {
          await this.sql.begin((n) => this._applyAll(n, t));
        }
      };
      return a;
    }
    async _lockRead(t, a) {
      let [, n] = await Promise.all([t`select pg_advisory_xact_lock(hashtextextended(${a}, 0))`, t`select data from public.docs where path = ${a}`]);
      return Et("get"), n.length ? n[0].data : void 0;
    }
    /**
     * Apply a list of buffered ops with a constant number of round trips (the DB may be far from the Edge Function):
     * 1 sorted advisory-lock statement, 1 read of every touched doc, 1 bulk upsert (+1 bulk delete, pipelined).
     * Ops on the same path are folded in order in memory, so semantics equal the old one-op-at-a-time loop.
     */
    async _applyAll(t, a) {
      if (!a.length) return;
      let n = [...new Set(a.map((c) => c.path))].sort(), [, s] = await Promise.all([
        t`select pg_advisory_xact_lock(hashtextextended(s.p, 0)) from (select p from unnest(${n}::text[]) as p order by p) s`,
        t`select path, data from public.docs where path = any(${n}::text[])`
      ]);
      Et("lock+read");
      let o = /* @__PURE__ */ new Map();
      for (let c of s) o.set(c.path, c.data);
      for (let c of a) {
        let u = o.get(c.path);
        if (c.type === "delete") {
          o.set(c.path, void 0);
          continue;
        }
        let l;
        if (c.type === "create") {
          if (u !== void 0) throw jo(c.path);
          l = Dt({}, et(c.data));
        } else if (c.type === "set") l = c.merge && u ? Dt(JSON.parse(JSON.stringify(u)), et(c.data)) : Dt({}, et(c.data));
        else if (c.type === "update") {
          if (u === void 0) throw Jc(c.path);
          l = JSON.parse(JSON.stringify(u));
          for (let [m, f] of Object.entries(et(c.data))) qo(l, m, f);
        } else throw new Error("bad op " + c.type);
        o.set(c.path, l);
      }
      let i = [], r = [];
      for (let c of n) {
        let u = o.get(c);
        if (u === void 0) {
          s.some((f) => f.path === c) && r.push(c);
          continue;
        }
        let { collection: l, id: m } = fs(c);
        i.push({ path: c, collection: l, id: m, data: u });
      }
      let d = [];
      i.length && d.push(t`insert into public.docs (path, collection, id, data)
        select t.path, t.collection, t.id, t.data from jsonb_to_recordset(${t.json(i)}::jsonb) as t(path text, collection text, id text, data jsonb)
        on conflict (path) do update set data = excluded.data`), r.length && d.push(t`delete from public.docs where path = any(${r}::text[])`), await Promise.all(d), Et("write");
    }
    async _one(t) {
      return this.sql.begin((a) => this._applyAll(a, [t]));
    }
    /** Reads first, writes buffered and applied atomically (retried on deadlock / serialization failure like Firestore). */
    async runTransaction(t) {
      for (let a = 0; ; a++)
        try {
          return await this.sql.begin(async (n) => {
            Et("txopen");
            let s = [], o = {
              get: async (r) => r instanceof Yt ? new Vt(r, await this._lockRead(n, r.path)) : typeof r._exec == "function" ? r._exec(n) : r.get(),
              getAll: async (...r) => Promise.all(r.map(async (d) => new Vt(d, await this._lockRead(n, d.path)))),
              set: (r, d, c = {}) => (s.push({ type: "set", path: r.path, data: d, merge: !!c.merge }), o),
              update: (r, d) => (s.push({ type: "update", path: r.path, data: d }), o),
              create: (r, d) => (s.push({ type: "create", path: r.path, data: d }), o),
              delete: (r) => (s.push({ type: "delete", path: r.path }), o)
            }, i = await t(o);
            return Et("fn"), await this._applyAll(n, s), Et("applied"), i;
          });
        } catch (n) {
          if ((n.code === "40P01" || n.code === "40001") && a < 4) {
            await new Promise((s) => setTimeout(s, 30 * (a + 1) + Math.random() * 40));
            continue;
          }
          throw n;
        }
    }
  }, Yt = class {
    constructor(t, a) {
      this.db = t, this.path = a, this.id = a.split("/").pop();
    }
    async get() {
      let t = await this.db.sql`select data from public.docs where path = ${this.path}`;
      return new Vt(this, t.length ? t[0].data : void 0);
    }
    /** Plain overwrite = one atomic upsert statement (1 round trip, no transaction). */
    async set(t, a = {}) {
      if (a.merge) return this.db._one({ type: "set", path: this.path, data: t, merge: !0 });
      let { collection: n, id: s } = fs(this.path);
      await this.db.sql`insert into public.docs (path, collection, id, data) values (${this.path}, ${n}, ${s}, ${this.db.sql.json(Dt({}, et(t)))}::jsonb)
                      on conflict (path) do update set data = excluded.data`;
    }
    update(t) {
      return this.db._one({ type: "update", path: this.path, data: t });
    }
    /** create = one `insert … on conflict do nothing` (1 round trip); no row back → ALREADY_EXISTS. */
    async create(t) {
      let { collection: a, id: n } = fs(this.path), s = await this.db.sql`insert into public.docs (path, collection, id, data) values (${this.path}, ${a}, ${n}, ${this.db.sql.json(Dt({}, et(t)))}::jsonb)
                                on conflict (path) do nothing returning path`;
      if (Et("create"), !s.length) throw jo(this.path);
    }
    delete() {
      return this.db._one({ type: "delete", path: this.path });
    }
    collection(t) {
      return new on(this.db, `${this.path}/${t}`);
    }
  }, ws = class e {
    constructor(t, a, n = [], s = [], o = null, i = null) {
      Object.assign(this, { db: t, path: a, f: n, o: s, lim: o, after: i });
    }
    where(t, a, n) {
      return new e(this.db, this.path, [...this.f, [t, a, et(n)]], this.o, this.lim, this.after);
    }
    orderBy(t, a = "asc") {
      return new e(this.db, this.path, this.f, [...this.o, [t, a]], this.lim, this.after);
    }
    limit(t) {
      return new e(this.db, this.path, this.f, this.o, t, this.after);
    }
    startAfter(t) {
      return new e(this.db, this.path, this.f, this.o, this.lim, t);
    }
    async _exec(t) {
      let n = (await t`select * from public.fs_query(${this.path}::text, ${t.json(this.f)}::jsonb, ${t.json(this.o)}::jsonb, ${this.lim}::int, ${this.after ? this.after.ref.path : null}::text)`).map((s) => new Vt(new Yt(this.db, s.path), s.data));
      return { docs: n, empty: !n.length, size: n.length, forEach: (s) => n.forEach(s) };
    }
    get() {
      return this._exec(this.db.sql);
    }
    count() {
      return { get: async () => {
        let t = await this.db.sql`select public.fs_agg(${this.path}::text, ${this.db.sql.json(this.f)}::jsonb, null::text) as a`;
        return { data: () => ({ count: Number(t[0].a.count) }) };
      } };
    }
    aggregate(t) {
      return { get: async () => {
        let a = {};
        for (let [n, s] of Object.entries(t)) {
          let o = await this.db.sql`select public.fs_agg(${this.path}::text, ${this.db.sql.json(this.f)}::jsonb, ${s.aggregateType === "sum" ? s._field : null}::text) as a`;
          a[n] = s.aggregateType === "count" ? Number(o[0].a.count) : Number(o[0].a.sum);
        }
        return { data: () => a };
      } };
    }
  }, on = class extends ws {
    constructor(t, a) {
      super(t, a);
    }
    doc(t) {
      return new Yt(this.db, `${this.path}/${t || Kc.randomBytes(10).toString("hex")}`);
    }
    async add(t) {
      let a = this.doc();
      return await a.set(t), a;
    }
  };
  Go.exports = { PgDb: ps, FieldValue: zc, AggregateField: Vc, revive: nn, plain: et, merge: Dt, setPath: qo };
});

// supa/runtime.js
var Mt = C((im, Ho) => {
  "use strict";
  var tt = { sql: null, db: null, env: {}, fetch: (...e) => fetch(...e) };
  tt.configure = ({ sql: e, env: t, fetch: a }) => {
    let { PgDb: n } = ba();
    return tt.sql = e, tt.db = new n(e), tt.env = t || {}, globalThis.__ENV = tt.env, a && (tt.fetch = a), tt;
  };
  tt.requireVerified = () => String(tt.env.REQUIRE_VERIFIED || "0") === "1";
  Ho.exports = tt;
});

// supa/shims/functions-https.js
var Q = C((rm, Fo) => {
  "use strict";
  var hs = class extends Error {
    constructor(t, a, n) {
      super(a), this.code = t, this.details = n, this.name = "HttpsError";
    }
  }, Xc = (e, t) => {
    let a = typeof e == "function" ? e : t;
    return a.__kind = "call", a;
  }, Zc = (e, t) => {
    let a = typeof e == "function" ? e : t;
    return a.__kind = "request", a;
  };
  Fo.exports = { HttpsError: hs, onCall: Xc, onRequest: Zc };
});

// supa/shims/functions-v1.js
var zo = C((cm, Ko) => {
  "use strict";
  var Wo = () => {
    let e = () => {
    };
    return e.__kind = "trigger", e;
  };
  Ko.exports = { region: () => ({ auth: { user: () => ({ onCreate: Wo, onDelete: Wo }) } }) };
});

// supa/shims/firebase-admin.js
var ei = C((dm, gs) => {
  "use strict";
  var te = Mt(), { FieldValue: Xo, AggregateField: Qc } = ba(), Zo = () => te.db;
  Zo.FieldValue = Xo;
  var ed = new Proxy(Zo, { get: (e, t) => t === "FieldValue" ? Xo : t === "AggregateField" ? Qc : te.db[t] && typeof te.db[t] == "function" ? te.db[t].bind(te.db) : e[t] }), Vo = (e) => e && {
    uid: e.id,
    email: e.email || "",
    emailVerified: !!e.email_confirmed_at || !te.requireVerified(),
    displayName: e.raw_user_meta_data && (e.raw_user_meta_data.displayName || e.raw_user_meta_data.name) || "",
    disabled: !!e.banned_until && new Date(e.banned_until).getTime() > Date.now(),
    customClaims: e.raw_app_meta_data || {}
  }, Yo = (e) => {
    let t = new Error(e || "There is no user record");
    return t.code = "auth/user-not-found", t;
  }, td = {
    async getUser(e) {
      let t = await te.sql`select * from auth.users where id = ${e}::uuid`;
      if (!t.length) throw Yo();
      return Vo(t[0]);
    },
    async getUserByEmail(e) {
      let t = await te.sql`select * from auth.users where lower(email) = lower(${e}) limit 1`;
      if (!t.length) throw Yo();
      return Vo(t[0]);
    },
    async updateUser(e, t) {
      t.displayName !== void 0 && await te.sql`update auth.users set raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb) || ${te.sql.json({ displayName: t.displayName })}::jsonb where id = ${e}::uuid`, t.disabled !== void 0 && (await te.sql`update auth.users set banned_until = case when ${!!t.disabled}::boolean then 'infinity'::timestamptz else null end where id = ${e}::uuid`, te.tokenCache && te.tokenCache.clear());
    },
    async setCustomUserClaims(e, t) {
      await te.sql`update auth.users set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || ${te.sql.json(t)}::jsonb where id = ${e}::uuid`;
    },
    /** Kills every session of the user: their refresh tokens stop working and the access token is rejected on the next call. */
    async revokeRefreshTokens(e) {
      await te.sql`delete from auth.sessions where user_id = ${e}::uuid`, te.tokenCache && te.tokenCache.clear();
    }
  }, Jo = (e) => e.startsWith("deposits/") ? { bucket: "deposits", name: e.slice(9) } : { bucket: "pub", name: e }, ad = () => ({
    bucket: () => ({
      file: (e) => ({
        async exists() {
          let t = Jo(e);
          return [(await te.sql`select 1 from storage.objects where bucket_id = ${t.bucket} and name = ${t.name}`).length > 0];
        },
        async getMetadata() {
          let t = Jo(e), a = await te.sql`select metadata from storage.objects where bucket_id = ${t.bucket} and name = ${t.name}`, n = a[0] && a[0].metadata || {};
          return [{ contentType: n.mimetype || n.contentType || "", size: Number(n.size) || 0 }];
        }
      })
    })
  }), nd = () => ({ sendEachForMulticast: async () => ({ responses: [] }) }), Qo = { apps: [1], initializeApp() {
  }, firestore: ed, auth: () => td, storage: ad, messaging: nd };
  gs.exports = Qo;
  gs.exports.default = Qo;
});

// src/staffperm.js
var Aa = C((um, ai) => {
  "use strict";
  var bs = {
    deposits: ["reviewDeposit", "markDepositProcessing", "refundDeposit", "adminTrxSearch", "paymentAccountHistory"],
    withdraws: ["reviewWithdrawal", "saveWithdrawSettings", "payoutAssign", "payoutAutoAssign", "payoutUnassign", "payoutReview", "payoutAgents", "payoutReport", "adminTrxSearch"],
    trx: ["adminTrxSearch"],
    books: ["adminBooks", "adminBookDay", "adminBooksUsers", "adminReconcile", "adminUserOverview"],
    users: ["adminUserOverview", "setUserStatus", "adminSignOutUser", "adminForceLogout"],
    balance: ["adminAdjustBalance"],
    payments: ["paymentAccountAction", "paymentAccountHistory"],
    support: ["adminSupportList", "adminSupportThread", "adminSupportReply", "adminSupportClose", "adminUserOverview"],
    notify: ["adminNotify"],
    lottery: ["adminDrawLottery", "adminCancelLottery"],
    bonus: [],
    content: [],
    games: ["adminSyncGames", "adminAgGameRecords"],
    archive: ["adminArchiveStatus", "adminArchiveDay", "adminArchiveDownload", "adminArchiveSearch", "adminBackups"]
  }, ti = Object.keys(bs), ys = {};
  for (let [e, t] of Object.entries(bs)) for (let a of t) (ys[a] = ys[a] || []).push(e);
  var As = (e) => e && Array.isArray(e.lim) ? e.lim.filter((t) => ti.includes(t)) : [];
  function sd(e, t) {
    let a = ys[t];
    if (!a) return !1;
    let n = As(e);
    return a.some((s) => n.includes(s));
  }
  function od(e, t) {
    let a = As(e), n = String(t).split("/"), s = (...o) => o.some((i) => a.includes(i));
    return n[0] === "paymentMethods" || n[0] === "paymentAccounts" ? s("payments") : n[0] === "banners" || n[0] === "legal" ? s("content") : n[0] === "bonuses" ? s("bonus") : n[0] === "lotteries" ? s("lottery") : n[0] === "games" ? s("games") : n[0] === "settings" && /^ban_/.test(n[1] || "") ? s("content") : n[0] === "settings" && n[1] === "support" ? s("support") : n[0] === "settings" && n[1] === "content" ? s("content", "support", "games") : !1;
  }
  ai.exports = { APPS: bs, KEYS: ti, staffMay: sd, staffMayWrite: od, limOf: As };
});

// src/util.js
var H = C((lm, si) => {
  "use strict";
  var ka = ei(), { HttpsError: yt } = Q();
  ka.apps.length || ka.initializeApp();
  var Jt = ka.firestore(), Xt = ka.firestore.FieldValue, id = "asia-south1", ni = ["main", "winning", "referral", "commission"], rd = ["super", "finance", "support", "content", "payout", "staff"], gt = (e) => Math.round((Number(e) + Number.EPSILON) * 100) / 100, Rt = (e) => new yt("invalid-argument", e);
  function ks(e) {
    if (!e.auth) throw new yt("unauthenticated", "Please sign in.");
    return e.auth.uid;
  }
  function cd(e) {
    let t = ks(e);
    if (!e.auth.token.email_verified) throw new yt("failed-precondition", "Please verify your email first.");
    return t;
  }
  function dd(e, t) {
    let a = ks(e), n = e.auth.token;
    if (n.admin === !0 && n.role === "staff" && t.some((s) => s !== "payout") && Aa().staffMay(n, e.fn)) return a;
    if (n.admin !== !0 || !t.includes(n.role)) throw new yt("permission-denied", "You do not have permission.");
    return a;
  }
  function ud(e, { min: t = 0.01, max: a = 1e9, label: n = "Amount" } = {}) {
    let s = Number(e);
    if (!Number.isFinite(s)) throw Rt(`${n} must be a number.`);
    if (s < t) throw Rt(`${n} must be at least ${t}.`);
    if (s > a) throw Rt(`${n} must be at most ${a}.`);
    return gt(s);
  }
  function ld(e, { min: t = 1, max: a = 200, label: n = "Value", pattern: s = null } = {}) {
    if (typeof e != "string") throw Rt(`${n} is required.`);
    let o = e.trim();
    if (o.length < t || o.length > a) throw Rt(`${n} must be ${t}-${a} characters.`);
    if (s && !s.test(o)) throw Rt(`${n} has an invalid format.`);
    return o;
  }
  function md(e) {
    if (!e) throw new yt("not-found", "User profile not found.");
    if (e.status !== "active") throw new yt("permission-denied", "This account is not active.");
  }
  function fd(e, t, a = ["main", "winning"]) {
    let n = gt(t);
    if (gt(a.reduce((i, r) => i + (Number(e?.[r]) || 0), 0)) < n) throw new yt("failed-precondition", "Insufficient balance.");
    let o = {};
    for (let i of a) {
      let r = Math.min(Number(e?.[i]) || 0, n);
      if (r > 0 && (o[i] = gt(r), n = gt(n - r)), n <= 0) break;
    }
    return o;
  }
  function pd(e, t, a) {
    let n = {};
    for (let [s, o] of Object.entries(a)) {
      if (!ni.includes(s)) throw new Error("bad bucket " + s);
      n[`balances.${s}`] = Xt.increment(gt(o));
    }
    e.update(t, n);
  }
  function wd(e, { uid: t, type: a, direction: n, amount: s, bucket: o = "main", note: i = "", ref: r = "" }) {
    e.set(Jt.collection("transactions").doc(), {
      uid: t,
      type: a,
      direction: n,
      amount: gt(s),
      bucket: o,
      note: i,
      ref: r,
      createdAt: Xt.serverTimestamp()
    });
  }
  function hd(e, t, a, n, s = "info") {
    e.set(Jt.collection("users").doc(t).collection("notifications").doc(), {
      title: a,
      body: n,
      type: s,
      read: !1,
      createdAt: Xt.serverTimestamp()
    });
  }
  function gd(e, t) {
    let a = {};
    for (let [n, s] of Object.entries(t)) a[n] = Xt.increment(s);
    e.set(Jt.doc("stats/global"), a, { merge: !0 });
  }
  function yd(e, t, a, n = {}) {
    let s = Jt.collection("auditLogs").doc(), o = { actorUid: t, action: a, detail: n, at: Xt.serverTimestamp() };
    e ? e.set(s, o) : s.set(o);
  }
  async function bd() {
    let e = await Jt.doc("settings/site").get();
    return e.exists ? e.data() : {};
  }
  si.exports = {
    admin: ka,
    db: Jt,
    FieldValue: Xt,
    HttpsError: yt,
    REGION: id,
    BUCKETS: ni,
    STAFF_ROLES: rd,
    round2: gt,
    bad: Rt,
    authUid: ks,
    requireVerified: cd,
    requireRole: dd,
    amountOf: ud,
    str: ld,
    assertActive: md,
    planDebit: fd,
    applyDelta: pd,
    ledger: wd,
    notify: hd,
    bumpStats: gd,
    audit: yd,
    siteSettings: bd
  };
});

// supa/shims/functions-scheduler.js
var Zt = C((mm, oi) => {
  "use strict";
  oi.exports = { onSchedule: (e, t) => {
    let a = typeof e == "function" ? e : t;
    return a.__kind = "schedule", a;
  } };
});

// src/lotdraw.js
var cn = C((fm, di) => {
  "use strict";
  var ii = ve("crypto"), Ot = H(), { db: ut, FieldValue: Ad, HttpsError: _s } = Ot, rn = (e) => ii.createHash("sha256").update(String(e)).digest("hex"), ri = (e, t, a) => parseInt(rn(`${e}:${t}:${a}`).slice(0, 12), 16) % a;
  async function ci(e) {
    let t = ut.doc(`lotteries/${e}/private/seed`), a = await t.get();
    if (a.exists) return a.data();
    let n = ii.randomBytes(32).toString("hex"), s = rn(n);
    try {
      await t.create({ seed: n, hash: s, at: Date.now() });
    } catch (i) {
      let r = await t.get();
      if (r.exists) return r.data();
      throw i;
    }
    let o = await ut.doc(`lotteries/${e}`).get();
    return o.exists && !o.data().seedHash && await ut.doc(`lotteries/${e}`).update({ seedHash: s }), { seed: n, hash: s };
  }
  async function kd(e, t) {
    if (!(await ut.doc(`lotteries/${e}`).get()).exists) throw new _s("not-found", "Lottery not found.");
    return await ci(e), ut.runTransaction(async (n) => {
      let s = ut.doc(`lotteries/${e}`), o = await n.get(s), i = o.data();
      if (!o.exists || !["open", "closed"].includes(i.status)) throw new _s("failed-precondition", "Lottery cannot be drawn.");
      let d = (await n.get(ut.doc(`lotteries/${e}/private/seed`))).data().seed, c = await n.get(ut.collection("lotteryTickets").where("lotteryId", "==", e).where("status", "==", "active"));
      if (c.empty) throw new _s("failed-precondition", "No tickets sold.");
      let u = c.docs.slice().sort((y, h) => (Number(y.data().number) || 0) - (Number(h.data().number) || 0)), l = u[ri(d, e, u.length)], m = l.data(), f = Ot.round2(i.prize), p = ut.doc(`users/${m.uid}`), w = await n.get(p);
      return Ot.applyDelta(n, p, { winning: f }), Ot.ledger(n, { uid: m.uid, type: "lottery_win", direction: "in", amount: f, bucket: "winning", note: i.title, ref: e }), Ot.notify(n, m.uid, "You won the lottery! \u{1F389}", `${i.title}: ${f} added to your winnings.`, "lottery"), n.update(l.ref, { status: "won" }), n.update(s, {
        status: "drawn",
        winnerUid: m.uid,
        winnerName: w.data().username || "",
        winnerTicket: m.number,
        drawnAt: Ad.serverTimestamp(),
        drawSeed: d,
        seedHash: rn(d),
        drawCount: u.length,
        drawBy: t === "auto" ? "auto" : "admin"
      }), Ot.bumpStats(n, { lotteryPayout: f }), Ot.audit(n, t === "auto" ? "system" : t, "lottery_drawn", { lotteryId: e, winner: m.uid, prize: f, auto: t === "auto" }), { winnerTicket: m.number, winnerUid: m.uid };
    });
  }
  di.exports = { sha: rn, pickIndex: ri, ensureSeed: ci, drawLottery: kd };
});

// src/features.js
var Qt = C((pm, li) => {
  "use strict";
  var _d = H(), { db: Td, HttpsError: Sd } = _d, Ts = { lottery: !0, bonus: !0, referral: !0, refms: !0, checkin: !0, board: !0, livedraw: !0, chat: !0, whatsapp: !0, histgames: !1, sound: !0 }, _a = { at: 0, v: null };
  async function ui() {
    if (_a.v && Date.now() - _a.at < 15e3) return _a.v;
    let e = await Td.doc("settings/content").get(), t = e.exists && e.data().features || {}, a = {};
    return Object.keys(Ts).forEach((n) => {
      a[n] = typeof t[n] == "boolean" ? t[n] : Ts[n];
    }), _a = { at: Date.now(), v: a }, a;
  }
  var vd = { lottery: "\u09B2\u099F\u09BE\u09B0\u09BF", bonus: "\u09AC\u09CB\u09A8\u09BE\u09B8", referral: "\u09B0\u09C7\u09AB\u09BE\u09B0\u09C7\u09B2", refms: "\u0987\u09A8\u09AD\u09BE\u0987\u099F \u09AA\u09C1\u09B0\u09B8\u09CD\u0995\u09BE\u09B0", checkin: "\u09A6\u09C8\u09A8\u09BF\u0995 \u099A\u09C7\u0995-\u0987\u09A8", chat: "\u09B8\u09BE\u09AA\u09CB\u09B0\u09CD\u099F \u099A\u09CD\u09AF\u09BE\u099F" };
  async function $d(e) {
    if (!(await ui())[e]) throw new Sd("failed-precondition", `${vd[e] || e} \u098F\u0996\u09A8 \u09AC\u09A8\u09CD\u09A7 \u0986\u099B\u09C7\u0964 (This feature is turned off.)`);
  }
  li.exports = { features: ui, requireFeature: $d, DEFAULTS: Ts, _reset: () => {
    _a = { at: 0, v: null };
  } };
});

// src/growth.js
var Ns = C((ie) => {
  "use strict";
  var { onCall: $e } = Q(), { onSchedule: Nd } = Zt(), S = H(), Cd = cn(), { db: $, FieldValue: mi, HttpsError: Le, REGION: Ae } = S, K = (e) => {
    let t = Number(e);
    return Number.isFinite(t) ? t : 0;
  }, ta = (e) => e && typeof e == "object" && e.__ts ? e.__ts : e && e.toMillis ? e.toMillis() : typeof e == "number" ? e : 0, vs = (e) => (e = String(e || ""), e ? e.slice(0, 2) + "***" : "***"), Ut = () => globalThis.__ENV || process.env;
  async function wi() {
    let e = await $.doc("settings/content").get();
    return e.exists ? e.data() : {};
  }
  function hi(e) {
    let t = e && e.refMs || {}, a = (Array.isArray(t.steps) ? t.steps : []).map((s) => ({ count: Math.round(K(s && s.count)), reward: S.round2(K(s && s.reward)) })).filter((s) => s.count >= 1 && s.count <= 1e5 && s.reward > 0 && s.reward <= 1e6).sort((s, o) => s.count - o.count).slice(0, 20), n = a.filter((s, o) => o === 0 || s.count !== a[o - 1].count);
    return { enabled: !!t.enabled && n.length > 0, minDeposit: Math.max(0, K(t.minDeposit)), bucket: t.bucket === "main" ? "main" : "referral", steps: n };
  }
  async function gi(e) {
    let a = (await $.collection("users").where("referredBy", "==", e).limit(3e3).get()).docs.map((n) => ({ uid: n.id, username: n.data().username || "", at: ta(n.data().createdAt), deposited: 0 }));
    for (let n = 0; n < a.length; n += 100) {
      let s = a.slice(n, n + 100), o = s.map((c) => c.uid), i = await $.collection("deposits").where("uid", "in", o).where("status", "==", "approved").get(), r = {};
      i.docs.forEach((c) => {
        let u = c.data();
        r[u.uid] = (r[u.uid] || 0) + K(u.amount);
      }), (await Promise.all(o.map((c) => $.doc(`userBooks/${c}`).get()))).forEach((c) => {
        c.exists && (r[c.id] = Math.max(r[c.id] || 0, K(c.data().dep)));
      }), s.forEach((c) => {
        c.deposited = S.round2(r[c.uid] || 0);
      });
    }
    return a;
  }
  var yi = (e, t) => e.filter((a) => t.minDeposit > 0 ? a.deposited >= t.minDeposit : a.deposited > 0 || t.minDeposit === 0).length;
  ie.refProgress = $e({ region: Ae }, async (e) => {
    let t = S.authUid(e), a = hi(await wi()), n = await gi(t), s = yi(n, a), o = await $.doc(`bonusClaims/${t}_refms`).get(), i = o.exists && Array.isArray(o.data().claimed) ? o.data().claimed : [];
    return {
      enabled: a.enabled,
      minDeposit: a.minDeposit,
      steps: a.steps,
      total: n.length,
      active: s,
      claimed: i,
      friends: n.sort((r, d) => d.at - r.at).slice(0, 100).map((r) => ({ name: vs(r.username), at: r.at, active: a.minDeposit > 0 ? r.deposited >= a.minDeposit : !0, deposited: r.deposited > 0 }))
    };
  });
  ie.claimRefMilestone = $e({ region: Ae }, async (e) => {
    await Qt().requireFeature("refms");
    let t = S.requireVerified(e), a = Math.round(K((e.data || {}).count)), n = hi(await wi());
    if (!n.enabled) throw new Le("failed-precondition", "Invite rewards are off.");
    let s = n.steps.find((i) => i.count === a);
    if (!s) throw S.bad("Unknown reward step.");
    let o = yi(await gi(t), n);
    if (o < s.count) throw new Le("failed-precondition", `\u0986\u09B0\u0993 ${s.count - o} \u099C\u09A8 \u09B8\u0995\u09CD\u09B0\u09BF\u09AF\u09BC \u09AC\u09A8\u09CD\u09A7\u09C1 \u09A6\u09B0\u0995\u09BE\u09B0\u0964`);
    return await $.runTransaction(async (i) => {
      let r = $.doc(`bonusClaims/${t}_refms`), d = $.doc(`users/${t}`), [c, u] = await Promise.all([i.get(r), i.get(d)]);
      S.assertActive(u.data());
      let l = c.exists && Array.isArray(c.data().claimed) ? c.data().claimed : [];
      if (l.includes(s.count)) throw new Le("already-exists", "\u098F\u0987 \u09AA\u09C1\u09B0\u09B8\u09CD\u0995\u09BE\u09B0 \u0986\u0997\u09C7\u0987 \u09A8\u09C7\u0993\u09AF\u09BC\u09BE \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964");
      S.applyDelta(i, d, { [n.bucket]: s.reward }), S.ledger(i, { uid: t, type: "referral", direction: "in", amount: s.reward, bucket: n.bucket, note: `Invite reward \xB7 ${s.count} friends`, ref: "refms" }), S.notify(i, t, "Invite reward \u{1F389}", `${s.count} friends joined. +${s.reward}`, "referral"), i.set(r, { uid: t, kind: "refms", claimed: [...l, s.count], updatedAt: Date.now() }), S.bumpStats(i, { bonusPaid: s.reward });
    }), { ok: !0, reward: s.reward };
  });
  var fi = { mobile: /^01[3-9]\d{8}$/, bank: /^[0-9A-Za-z\- ]{6,30}$/, crypto: /^[0-9A-Za-z]{20,100}$/ };
  ie.wdCardList = $e({ region: Ae }, async (e) => {
    let t = S.authUid(e), a = await $.doc(`users/${t}/private/wdCards`).get(), n = a.exists && Array.isArray(a.data().list) ? a.data().list : [], s = await Promise.all(n.map((o) => $.doc(`paymentMethods/${o.methodId}`).get()));
    return { cards: n.map((o, i) => ({ ...o, index: i, fee: s[i].exists ? Math.max(0, K(s[i].data().cardChangeFee)) : 0, lock: s[i].exists ? s[i].data().cardLock === !0 : !1 })) };
  });
  ie.wdCardChange = $e({ region: Ae }, async (e) => {
    let t = S.requireVerified(e), a = e.data || {}, n = Math.round(K(a.index));
    if (n < 0 || n > 5) throw S.bad("Invalid card.");
    let s = S.str(a.methodId, { max: 80, label: "Method" }), o = S.str(a.accountNumber, { min: 6, max: 34, label: "Account number", pattern: /^[0-9A-Za-z+\- ]+$/ }).replace(/\s+/g, " "), i = S.str(a.holderName, { min: 2, max: 60, label: "Name" }), r = typeof a.bankName == "string" ? a.bankName.trim().slice(0, 60) : "", d = typeof a.branch == "string" ? a.branch.trim().slice(0, 60) : "", c = 0;
    return await $.runTransaction(async (u) => {
      let l = $.doc(`users/${t}/private/wdCards`), m = $.doc(`users/${t}`), [f, p, w] = await Promise.all([u.get(l), u.get(m), u.get($.doc(`paymentMethods/${s}`))]);
      S.assertActive(p.data());
      let y = f.exists && Array.isArray(f.data().list) ? f.data().list.slice() : [], h = y[n];
      if (!h) throw new Le("not-found", "Card not found.");
      let T = await u.get($.doc(`paymentMethods/${h.methodId}`)), _ = w.data();
      if (!w.exists || _.enabled !== !0 || !["withdraw", "both"].includes(_.type || "both")) throw S.bad("This method is not available.");
      let g = _.kind || "mobile", A = g === "mobile" ? o.replace(/\s/g, "") : o;
      if (fi[g] && !fi[g].test(A)) throw S.bad(g === "mobile" ? "\u09AE\u09CB\u09AC\u09BE\u0987\u09B2 \u09A8\u09AE\u09CD\u09AC\u09B0 \u09E7\u09E7 \u09A1\u09BF\u099C\u09BF\u099F, 01 \u09A6\u09BF\u09AF\u09BC\u09C7 \u09B6\u09C1\u09B0\u09C1\u0964" : "\u09B8\u09A0\u09BF\u0995 \u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F \u09A8\u09AE\u09CD\u09AC\u09B0 \u09A6\u09BF\u09A8\u0964");
      if (g === "bank" && (r.length < 2 || d.length < 2)) throw S.bad("\u09AC\u09CD\u09AF\u09BE\u0982\u0995\u09C7\u09B0 \u09A8\u09BE\u09AE \u0993 \u09B6\u09BE\u0996\u09BE \u09A6\u09BF\u09A8\u0964");
      if (y.some((k, N) => N !== n && k.methodId === s)) throw S.bad("\u098F\u0987 \u09AE\u09C7\u09A5\u09A1\u09C7 \u0986\u0997\u09C7\u0987 \u0986\u09B0\u09C7\u0995\u099F\u09BE \u0995\u09BE\u09B0\u09CD\u09A1 \u0986\u099B\u09C7\u0964");
      if (h.methodId === s && h.accountNumber === A && (h.holderName || "") === i && (h.bankName || "") === r && (h.branch || "") === d) throw S.bad("\u0995\u09BF\u099B\u09C1 \u09AC\u09A6\u09B2\u09BE\u09AF\u09BC\u09A8\u09BF\u0964");
      if (c = T.exists ? Math.min(1e5, Math.max(0, S.round2(K(T.data().cardChangeFee)))) : 0, c > 0) {
        let k = S.planDebit(p.data().balances, c, ["main", "winning", "referral", "commission"]), N = {};
        for (let [D, M] of Object.entries(k)) N[D] = -M;
        S.applyDelta(u, m, N);
        for (let [D, M] of Object.entries(k)) S.ledger(u, { uid: t, type: "fee", direction: "out", amount: M, bucket: D, note: "Card number change", ref: "wdcard" });
        S.bumpStats(u, { feesCollected: c });
      }
      y[n] = { methodId: s, accountNumber: A, holderName: i, ...r ? { bankName: r, branch: d } : {}, savedAt: h.savedAt || Date.now(), changedAt: Date.now() }, u.set(l, { list: y, updatedAt: Date.now() }), S.notify(u, t, "Card updated", c > 0 ? `Withdraw card changed. Fee ${c}.` : "Withdraw card changed.", "withdraw"), S.audit(u, t, "wd_card_changed", { index: n, from: h.methodId, to: s, fee: c });
    }), { ok: !0, fee: c };
  });
  var Ss = /* @__PURE__ */ new Map();
  async function Id(e) {
    let t = Ss.get(e);
    if (t && t.at > Date.now() - 15e3) return t.v;
    let n = (await $.collection("lotteryTickets").where("lotteryId", "==", e).limit(3e3).get()).docs.map((r) => r.data()).filter((r) => r.status === "active" || r.status === "won").sort((r, d) => K(r.number) - K(d.number)), s = [...new Set(n.map((r) => r.uid))], o = {};
    for (let r = 0; r < s.length; r += 50)
      (await Promise.all(s.slice(r, r + 50).map((c) => $.doc(`users/${c}`).get()))).forEach((c) => {
        c.exists && (o[c.id] = c.data().username || "");
      });
    let i = { players: s.length, entries: n.slice(0, 600).map((r) => ({ t: r.number, n: vs(o[r.uid]), uid: r.uid })) };
    return Ss.set(e, { at: Date.now(), v: i }), i;
  }
  async function bi(e, t) {
    if (!t || t.autoDraw !== !0 || t.status !== "open" || !ta(t.endsAt) || ta(t.endsAt) > Date.now() || !(K(t.sold) > 0)) return !1;
    try {
      return await Cd.drawLottery(e, "auto"), Ss.delete(e), !0;
    } catch {
      return !1;
    }
  }
  ie.lotteryLive = $e({ region: Ae }, async (e) => {
    let t = S.authUid(e), a = S.str((e.data || {}).lotteryId, { max: 80 }), n = await $.doc(`lotteries/${a}`).get();
    if (!n.exists) throw new Le("not-found", "Lottery not found.");
    await bi(a, n.data()) && (n = await $.doc(`lotteries/${a}`).get());
    let s = n.data(), o = await Id(a);
    return {
      id: a,
      title: s.title || "",
      prize: K(s.prize),
      price: K(s.price),
      sold: K(s.sold),
      total: K(s.totalTickets),
      status: s.status,
      endsAt: ta(s.endsAt),
      now: Date.now(),
      autoDraw: s.autoDraw === !0,
      seedHash: s.seedHash || "",
      drawSeed: s.status === "drawn" && s.drawSeed || "",
      drawCount: K(s.drawCount),
      winnerTicket: s.winnerTicket || null,
      winnerName: s.status === "drawn" ? vs(s.winnerName) : "",
      winnerIsMe: s.status === "drawn" && s.winnerUid === t,
      players: o.players,
      mine: o.entries.filter((i) => i.uid === t).map((i) => i.t),
      entries: o.entries.map((i) => ({ t: i.t, n: i.n }))
    };
  });
  async function Ai() {
    let e = await $.collection("lotteries").where("status", "==", "open").limit(100).get(), t = 0;
    for (let a of e.docs) await bi(a.id, a.data()) && t++;
    return t;
  }
  ie.lotteryTick = Nd({ region: Ae, schedule: "every 1 minutes", timeZone: "Asia/Dhaka", timeoutSeconds: 120 }, async () => {
    await Ai();
  });
  ie.lotteryAutoCheck = $e({ region: Ae }, async (e) => (S.authUid(e), { drawn: await Ai() }));
  var Ed = ["deposit", "withdraw", "account", "game", "other"], Dd = { deposit: "\u09A1\u09BF\u09AA\u09CB\u099C\u09BF\u099F", withdraw: "\u0989\u0987\u09A5\u09A1\u09CD\u09B0", account: "\u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F", game: "\u0997\u09C7\u09AE", other: "\u0985\u09A8\u09CD\u09AF\u09BE\u09A8\u09CD\u09AF" }, ki = { fetch: (...e) => fetch(...e) };
  async function ea(e, t) {
    let a = Ut().TELEGRAM_BOT_TOKEN;
    if (!a) return null;
    try {
      return await (await ki.fetch(`https://api.telegram.org/bot${a}/${e}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(t) })).json();
    } catch {
      return null;
    }
  }
  function _i(e) {
    if (!e) return "\u099F\u09C7\u09B2\u09BF\u0997\u09CD\u09B0\u09BE\u09AE\u09C7 \u09AA\u09CC\u0981\u099B\u09BE\u09A8\u09CB \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF (\u099F\u09CB\u0995\u09C7\u09A8 \u09A8\u09C7\u0987 \u09AC\u09BE \u09A8\u09C7\u099F\u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u0995 \u09B8\u09AE\u09B8\u09CD\u09AF\u09BE)\u0964";
    if (e.ok) return "";
    let t = String(e.description || ""), a = e.parameters && e.parameters.migrate_to_chat_id;
    return a ? `\u0997\u09CD\u09B0\u09C1\u09AA\u099F\u09BE \u09B8\u09C1\u09AA\u09BE\u09B0\u0997\u09CD\u09B0\u09C1\u09AA \u09B9\u09AF\u09BC\u09C7 \u0997\u09C7\u099B\u09C7, \u09A8\u09A4\u09C1\u09A8 \u0986\u0987\u09A1\u09BF ${a}\u0964 Supabase Secrets \u098F TELEGRAM_CHAT_ID \u098F\u099F\u09BE \u09A6\u09BF\u09AF\u09BC\u09C7 \u09AC\u09A6\u09B2\u09BE\u09A8\u0964` : /chat not found/i.test(t) ? "TELEGRAM_CHAT_ID \u09AD\u09C1\u09B2, \u0985\u09A5\u09AC\u09BE \u09AC\u099F \u0997\u09CD\u09B0\u09C1\u09AA\u09C7 \u09AF\u09CB\u0997 \u0995\u09B0\u09BE \u09A8\u09C7\u0987\u0964 \u0997\u09CD\u09B0\u09C1\u09AA\u09C7 /id \u09B2\u09BF\u0996\u09C7 \u09B8\u09A0\u09BF\u0995 \u0986\u0987\u09A1\u09BF \u09A8\u09BF\u09A8\u0964" : /kicked|not a member|bot was blocked/i.test(t) ? "\u09AC\u099F\u0995\u09C7 \u0997\u09CD\u09B0\u09C1\u09AA \u09A5\u09C7\u0995\u09C7 \u09B8\u09B0\u09BE\u09A8\u09CB \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964 \u0986\u09AC\u09BE\u09B0 \u0997\u09CD\u09B0\u09C1\u09AA\u09C7 \u09AF\u09CB\u0997 \u0995\u09B0\u09C1\u09A8\u0964" : /not enough rights|have no rights/i.test(t) ? "\u0997\u09CD\u09B0\u09C1\u09AA\u09C7 \u09AC\u099F\u09C7\u09B0 \u09AE\u09C7\u09B8\u09C7\u099C \u09AA\u09BE\u09A0\u09BE\u09A8\u09CB\u09B0 \u0985\u09A8\u09C1\u09AE\u09A4\u09BF \u09A8\u09C7\u0987\u0964 \u09AC\u099F\u0995\u09C7 Admin \u09AC\u09BE\u09A8\u09BE\u09A8\u0964" : /unauthorized/i.test(t) ? "TELEGRAM_BOT_TOKEN \u09AD\u09C1\u09B2\u0964 BotFather \u09A5\u09C7\u0995\u09C7 \u0986\u09AC\u09BE\u09B0 \u099F\u09CB\u0995\u09C7\u09A8 \u09A8\u09BF\u09A8\u0964" : "\u099F\u09C7\u09B2\u09BF\u0997\u09CD\u09B0\u09BE\u09AE \u09AC\u09B2\u099B\u09C7: " + t.slice(0, 160);
  }
  async function Ti(e) {
    let t = _i(e), a = $.doc("tgStatus/last");
    try {
      await a.set(t ? { error: t, at: Date.now() } : { error: "", okAt: Date.now() }, { merge: !0 });
    } catch {
    }
  }
  async function $s(e, t, a, n = {}) {
    let s = $.doc(`supportThreads/${e}`), o = Date.now();
    await $.collection(`supportThreads/${e}/msgs`).doc().set({ from: t, text: a, at: o, ...n });
    let i = { lastAt: o, lastText: a.slice(0, 120), lastFrom: t };
    t === "user" ? (i.unreadStaff = mi.increment(1), i.status = "open") : (i.unreadUser = mi.increment(1), i.unreadStaff = 0), await s.set(i, { merge: !0 });
  }
  ie.supportSend = $e({ region: Ae }, async (e) => {
    await Qt().requireFeature("chat");
    let t = S.authUid(e), a = e.data || {}, n = S.str(a.text, { min: 1, max: 1e3, label: "Message" }), s = Ed.includes(a.topic) ? a.topic : "other", o = (await $.doc(`users/${t}`).get()).data() || {}, i = $.doc(`supportThreads/${t}`), r = await i.get(), d = r.exists ? r.data() : {}, c = Math.floor(Date.now() / 36e5), u = d.rateHour === c ? K(d.rateCount) : 0;
    if (u >= 30) throw new Le("resource-exhausted", "\u0985\u09A8\u09C7\u0995 \u09AE\u09C7\u09B8\u09C7\u099C \u09AA\u09BE\u09A0\u09BF\u09AF\u09BC\u09C7\u099B\u09C7\u09A8, \u098F\u0995\u099F\u09C1 \u09AA\u09B0\u09C7 \u0986\u09AC\u09BE\u09B0 \u09B2\u09BF\u0996\u09C1\u09A8\u0964");
    r.exists || await i.set({ uid: t, username: o.username || "", createdAt: Date.now(), unreadUser: 0, unreadStaff: 0 }), await i.set({ rateHour: c, rateCount: u + 1, topic: s, username: o.username || "" }, { merge: !0 }), await $s(t, "user", n, { topic: s });
    let l = Ut().TELEGRAM_CHAT_ID;
    if (l) {
      let m = await ea("sendMessage", { chat_id: l, text: `\u{1F198} ${o.username || "player"} \xB7 ${Dd[s]}

${n}

#U${t.slice(0, 8)} \u2014 \u098F\u0987 \u09AE\u09C7\u09B8\u09C7\u099C\u09C7 Reply \u09A6\u09BF\u09B2\u09C7 \u09AA\u09CD\u09B2\u09C7\u09AF\u09BC\u09BE\u09B0 \u09B8\u09BE\u0987\u099F\u09C7 \u0989\u09A4\u09CD\u09A4\u09B0 \u09AA\u09BE\u09AC\u09C7` });
      m && m.ok && m.result && await $.doc(`tgMap/${m.result.message_id}`).set({ uid: t, at: Date.now() }), await Ti(m);
    }
    return { ok: !0 };
  });
  ie.supportMine = $e({ region: Ae }, async (e) => {
    let t = S.authUid(e), a = await $.collection(`supportThreads/${t}/msgs`).orderBy("at", "desc").limit(60).get(), n = await $.doc(`supportThreads/${t}`).get();
    return n.exists && K(n.data().unreadUser) && await $.doc(`supportThreads/${t}`).update({ unreadUser: 0 }), { msgs: a.docs.map((s) => {
      let o = s.data();
      return { from: o.from, text: o.text, at: o.at, via: o.via || "" };
    }).reverse() };
  });
  ie.adminSupportList = $e({ region: Ae }, async (e) => (S.requireRole(e, ["super", "support"]), {
    threads: (await $.collection("supportThreads").orderBy("lastAt", "desc").limit(100).get()).docs.map((a) => {
      let n = a.data();
      return { uid: a.id, username: n.username || "", lastAt: n.lastAt || 0, lastText: n.lastText || "", lastFrom: n.lastFrom || "", unread: K(n.unreadStaff), topic: n.topic || "" };
    }),
    telegram: !!(Ut().TELEGRAM_BOT_TOKEN && Ut().TELEGRAM_CHAT_ID),
    tgError: await (async () => {
      try {
        let a = await $.doc("tgStatus/last").get();
        return a.exists ? String(a.data().error || "") : "";
      } catch {
        return "";
      }
    })()
  }));
  ie.adminSupportThread = $e({ region: Ae }, async (e) => {
    S.requireRole(e, ["super", "support"]);
    let t = S.str((e.data || {}).uid, { max: 80 }), a = await $.collection(`supportThreads/${t}/msgs`).orderBy("at", "desc").limit(100).get(), n = await $.doc(`supportThreads/${t}`).get();
    return n.exists && K(n.data().unreadStaff) && await $.doc(`supportThreads/${t}`).update({ unreadStaff: 0 }), { username: n.exists && n.data().username || "", msgs: a.docs.map((s) => {
      let o = s.data();
      return { from: o.from, text: o.text, at: o.at, via: o.via || "" };
    }).reverse() };
  });
  ie.adminSupportReply = $e({ region: Ae }, async (e) => {
    let t = S.requireRole(e, ["super", "support"]), a = e.data || {}, n = S.str(a.uid, { max: 80 }), s = S.str(a.text, { min: 1, max: 1e3, label: "Message" });
    if (!(await $.doc(`supportThreads/${n}`).get()).exists) throw new Le("not-found", "Chat not found.");
    return await $s(n, "staff", s, { by: t, via: "panel" }), await $.runTransaction(async (o) => {
      S.notify(o, n, "Support replied", s.slice(0, 140), "support");
    }), { ok: !0 };
  });
  ie.adminSupportClose = $e({ region: Ae }, async (e) => {
    S.requireRole(e, ["super", "support"]);
    let t = S.str((e.data || {}).uid, { max: 80 });
    return await $.doc(`supportThreads/${t}`).set({ status: "closed", unreadStaff: 0 }, { merge: !0 }), { ok: !0 };
  });
  ie.adminTelegramSetup = $e({ region: Ae }, async (e) => {
    S.requireRole(e, ["super"]);
    let t = Ut();
    if (!t.TELEGRAM_BOT_TOKEN) throw new Le("failed-precondition", "Supabase Secrets \u098F TELEGRAM_BOT_TOKEN \u09A8\u09C7\u0987\u0964");
    if (!t.TELEGRAM_WEBHOOK_SECRET) throw new Le("failed-precondition", "Supabase Secrets \u098F TELEGRAM_WEBHOOK_SECRET \u09A8\u09C7\u0987\u0964");
    let a = await ea("getMe", {});
    if (!a || !a.ok) throw new Le("failed-precondition", "\u09AC\u099F\u09C7\u09B0 \u099F\u09CB\u0995\u09C7\u09A8 \u0995\u09BE\u099C \u0995\u09B0\u099B\u09C7 \u09A8\u09BE\u0964");
    let n = `${String(t.SUPABASE_URL || "").replace(/\/+$/, "")}/functions/v1/api/tg`, s = await ea("setWebhook", { url: n, secret_token: t.TELEGRAM_WEBHOOK_SECRET, allowed_updates: ["message"] });
    if (!s || !s.ok) throw new Le("failed-precondition", "Webhook \u09B8\u09C7\u099F \u09B9\u09AF\u09BC\u09A8\u09BF: " + (s && s.description || "unknown"));
    if (!t.TELEGRAM_CHAT_ID)
      return { ok: !0, bot: a.result.username, chat: !1 };
    let o = await ea("sendMessage", { chat_id: t.TELEGRAM_CHAT_ID, text: "\u2705 DEEMBD \u09B8\u09BE\u09AA\u09CB\u09B0\u09CD\u099F \u09AC\u099F \u099A\u09BE\u09B2\u09C1 \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964" });
    if (await Ti(o), !o || !o.ok) throw new Le("failed-precondition", "\u09AC\u099F \u09B8\u0982\u09AF\u09C1\u0995\u09CD\u09A4 \u09B9\u09AF\u09BC\u09C7\u099B\u09C7, \u0995\u09BF\u09A8\u09CD\u09A4\u09C1 \u0997\u09CD\u09B0\u09C1\u09AA\u09C7 \u09AE\u09C7\u09B8\u09C7\u099C \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF: " + _i(o));
    return { ok: !0, bot: a.result.username, chat: !0 };
  });
  async function Si(e) {
    let t = e && e.message;
    if (!t || typeof t.text != "string") return;
    let a = String(t.chat && t.chat.id), n = t.text.trim();
    if (/^\/(id|start)\b/.test(n)) {
      await ea("sendMessage", { chat_id: a, text: `\u098F\u0987 \u099A\u09CD\u09AF\u09BE\u099F\u09C7\u09B0 \u0986\u0987\u09A1\u09BF: ${a}
\u098F\u099F\u09BE Supabase Secrets \u098F TELEGRAM_CHAT_ID \u09B9\u09BF\u09B8\u09C7\u09AC\u09C7 \u09AC\u09B8\u09BE\u09A8\u0964` });
      return;
    }
    if (!Ut().TELEGRAM_CHAT_ID || a !== String(Ut().TELEGRAM_CHAT_ID)) return;
    let s = t.reply_to_message;
    if (!s) return;
    let o = await $.doc(`tgMap/${s.message_id}`).get();
    if (!o.exists) return;
    let i = o.data().uid, r = t.from && (t.from.first_name || t.from.username) || "Support";
    await $s(i, "staff", n.slice(0, 1e3), { via: "telegram", by: `tg:${r}` }), await $.runTransaction(async (d) => {
      S.notify(d, i, "Support replied", n.slice(0, 140), "support");
    }), await ea("sendMessage", { chat_id: a, text: "\u2713 \u09AA\u09CD\u09B2\u09C7\u09AF\u09BC\u09BE\u09B0\u0995\u09C7 \u09AA\u09BE\u09A0\u09BE\u09A8\u09CB \u09B9\u09AF\u09BC\u09C7\u099B\u09C7", reply_to_message_id: t.message_id });
  }
  Si.__kind = "hook";
  ie.telegramHook = Si;
  ie.__net = ki;
  var Ta = null;
  try {
    Ta = Mt();
  } catch {
    Ta = null;
  }
  var vi = (e) => ta(e && e.createdAt), Md = () => {
    let e = new Date(Date.now() + 216e5);
    return e.setUTCHours(0, 0, 0, 0), e.getTime() - 6 * 36e5;
  }, pi = (e, t) => ({
    kind: "deposit",
    id: e,
    trxId: t.trxId || "",
    username: t.username || "",
    uid: t.uid || "",
    method: t.methodName || t.methodId || "",
    amount: K(t.amount),
    from: t.senderNumber || "",
    to: t.accountNumber || "",
    holder: t.holderName || "",
    status: t.status || "",
    at: vi(t),
    reviewedBy: t.reviewedBy || "",
    shot: t.screenshotPath || "",
    shotStore: t.screenshotStore || "",
    bank: t.bankName ? `${t.bankName}${t.branch ? ", " + t.branch : ""}` : ""
  }), Rd = (e, t) => ({
    kind: "withdraw",
    id: e,
    trxId: t.payTrxId || "",
    username: t.username || "",
    uid: t.uid || "",
    method: t.methodName || t.methodId || "",
    amount: K(t.net || t.amount),
    from: t.fromNumber || "",
    to: t.accountNumber || "",
    holder: t.holderName || "",
    status: t.status || "",
    at: vi(t),
    reviewedBy: t.reviewedBy || "",
    shot: t.proofKey || "",
    shotStore: t.proofKey ? "s3" : "",
    bank: t.bankName ? `${t.bankName}${t.branch ? ", " + t.branch : ""}` : ""
  });
  async function Od(e, t, a, n) {
    let s = "%" + a.replace(/[\\%_]/g, (r) => "\\" + r) + "%", o = t.map((r, d) => `coalesce(data->>'${r}','') ilike $1`).join(" or ");
    return (await Ta.sql.unsafe(`select id, data from public.docs where collection = $2 and (${o}) order by coalesce((data->'createdAt'->>'__ts')::bigint, 0) desc limit ${n}`, [s, e])).map((r) => [r.id, r.data]);
  }
  async function Ud(e, t, a, n) {
    let s = await $.collection(e).orderBy("createdAt", "desc").limit(5e3).get(), o = a.toLowerCase();
    return s.docs.filter((i) => t.some((r) => String(i.data()[r] || "").toLowerCase().includes(o))).slice(0, n).map((i) => [i.id, i.data()]);
  }
  ie.adminTrxSearch = $e({ region: Ae, timeoutSeconds: 60 }, async (e) => {
    S.requireRole(e, ["super", "finance", "support"]);
    let t = e.data || {}, a = ["deposit", "withdraw"].includes(t.kind) ? t.kind : "all", n = ["today", "approved", "pending", "dup"].includes(t.list) ? t.list : "";
    if (n === "dup") {
      let r = await $.collection("auditLogs").where("action", "==", "duplicate_trx_attempt").orderBy("at", "desc").limit(60).get(), d = [...new Set(r.docs.map((u) => u.data().actorUid).filter(Boolean))], c = {};
      return (await Promise.all(d.map((u) => $.doc(`users/${u}`).get()))).forEach((u) => {
        u.exists && (c[u.id] = u.data().username || "");
      }), { results: r.docs.map((u) => {
        let l = u.data(), m = l.detail || {};
        return { kind: "dup", id: u.id, trxId: m.trxId || "", method: m.methodId || "", username: c[l.actorUid] || "", uid: l.actorUid || "", count: K(m.count), at: ta(l.at) };
      }) };
    }
    if (n) {
      let d = (await $.collection("deposits").where("createdAt", ">=", Md()).orderBy("createdAt", "desc").limit(500).get()).docs.map((c) => pi(c.id, c.data()));
      return n !== "today" && (d = d.filter((c) => c.status === n)), { results: d.slice(0, 200) };
    }
    let s = S.str(t.q, { min: 2, max: 60, label: "Search" }), o = Ta && Ta.sql ? Od : Ud, i = [];
    return a !== "withdraw" && (await o("deposits", ["trxId", "senderNumber", "username", "accountNumber"], s, 40)).forEach(([r, d]) => i.push(pi(r, d))), a !== "deposit" && (await o("withdrawals", ["payTrxId", "accountNumber", "username", "fromNumber"], s, 40)).forEach(([r, d]) => i.push(Rd(r, d))), i.sort((r, d) => d.at - r.at), { results: i.slice(0, 60) };
  });
});

// src/tgadmin.js
var Sa = C((Pt) => {
  "use strict";
  var { onCall: mn } = Q(), at = H(), { db: Y, admin: Ni, HttpsError: Bt, REGION: fn } = at, Fe = () => globalThis.__ENV || process.env, Ci = { fetch: (...e) => fetch(...e) }, Cs = (e) => Number.isFinite(Number(e)) ? Number(e) : 0, $i = () => new Date(Date.now() + 6 * 36e5).toISOString().slice(0, 10), Is = (e) => {
    let t = String(e || "");
    return t.length > 7 ? t.slice(0, 3) + "xxxx" + t.slice(-3) : t;
  }, un = (e) => "\u09F3" + Number(e || 0).toLocaleString("en-IN"), re = (e) => String(e ?? "").replace(/[&<>]/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[t]), aa = () => !!(Fe().TELEGRAM_ADMIN_BOT_TOKEN && Fe().TELEGRAM_ADMIN_CHAT_ID);
  async function lt(e, t) {
    let a = Fe().TELEGRAM_ADMIN_BOT_TOKEN;
    if (!a) return null;
    try {
      return await (await Ci.fetch(`https://api.telegram.org/bot${a}/${e}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(t) })).json();
    } catch {
      return null;
    }
  }
  var pn = (e, t = {}) => lt("sendMessage", { chat_id: Fe().TELEGRAM_ADMIN_CHAT_ID, text: e, parse_mode: "HTML", disable_web_page_preview: !0, ...t }), xe = (e, t, a = {}) => lt("sendMessage", { chat_id: e, text: t, parse_mode: "HTML", disable_web_page_preview: !0, ...a }), ln = (e) => ({ reply_markup: { inline_keyboard: e } });
  async function Ii(e) {
    let t = await Y.doc(`tgAdmins/${e}`).get();
    if (!t.exists) return null;
    let a = t.data().uid, n = null;
    try {
      n = await Ni.auth().getUser(a);
    } catch {
      return null;
    }
    let s = n.customClaims || {};
    return n.disabled || s.admin !== !0 ? null : { uid: a, claims: s, name: t.data().name || "" };
  }
  async function dn(e, t, a) {
    let n = Ds()[t];
    if (!n) throw new Bt("not-found", "Unknown action.");
    return n({ data: a, auth: { uid: e.uid, token: { ...e.claims, uid: e.uid } }, fn: t, rawRequest: { headers: { "user-agent": "telegram-admin-bot" }, ip: "" } });
  }
  var Es = async (e) => await bt().__ctl.ownerUid() === e;
  async function Ei(e, t, a) {
    a && a.ok && a.result && await Y.doc(`tgAdminMsg/${e}_${t}`).set({ chat: a.result.chat.id, mid: a.result.message_id, at: Date.now() });
  }
  async function Bd(e) {
    if (!aa()) return;
    let t = await Y.doc(`deposits/${e}`).get();
    if (!t.exists) return;
    let a = t.data(), n = `\u{1F4B0} <b>\u09A8\u09A4\u09C1\u09A8 \u09A1\u09BF\u09AA\u09CB\u099C\u09BF\u099F</b> #${re(e.slice(-6))}
${re(a.username || "")} \xB7 <b>${un(a.amount)}</b> \xB7 ${re(a.methodName || a.methodId)}
TrxID: <code>${re(a.trxId)}</code>
\u09AA\u09BE\u09A0\u09BE\u09A8\u09CB: ${re(Is(a.senderNumber))} \u2192 ${re(Is(a.accountNumber))}`;
    await Ei("dep", e, await pn(n, ln([[{ text: "\u2705 \u0985\u09A8\u09C1\u09AE\u09CB\u09A6\u09A8", callback_data: `d:a:${e}` }, { text: "\u274C \u09AC\u09BE\u09A4\u09BF\u09B2", callback_data: `d:r:${e}` }], [{ text: "\u23F3 \u09AA\u09CD\u09B0\u09B8\u09C7\u09B8\u09BF\u0982", callback_data: `d:p:${e}` }]])));
  }
  async function Pd(e) {
    if (!aa()) return;
    let t = await Y.doc(`withdrawals/${e}`).get();
    if (!t.exists) return;
    let a = t.data(), n = `\u{1F4E4} <b>\u09A8\u09A4\u09C1\u09A8 \u0989\u0987\u09A5\u09A1\u09CD\u09B0</b> #${re(e.slice(-6))}
${re(a.username || "")} \xB7 <b>${un(a.net || a.amount)}</b> \u09AA\u09BE\u09A0\u09BE\u09A4\u09C7 \u09B9\u09AC\u09C7 \xB7 ${re(a.methodName || a.methodId)}
\u09A8\u09AE\u09CD\u09AC\u09B0: <code>${re(a.accountNumber)}</code>${a.holderName ? " \xB7 " + re(a.holderName) : ""}
(\u099F\u09BE\u0995\u09BE \u09AA\u09BE\u09A0\u09BE\u09A8\u09CB\u09B0 \u09AA\u09B0\u09C7\u0987 "\u09AA\u09BE\u09A0\u09BE\u09A8\u09CB \u09B9\u09AF\u09BC\u09C7\u099B\u09C7" \u099A\u09BE\u09AA\u09C1\u09A8)`;
    await Ei("wd", e, await pn(n, ln([[{ text: "\u2705 \u09AA\u09BE\u09A0\u09BE\u09A8\u09CB \u09B9\u09AF\u09BC\u09C7\u099B\u09C7", callback_data: `w:a:${e}` }, { text: "\u274C \u09AC\u09BE\u09A4\u09BF\u09B2", callback_data: `w:r:${e}` }]])));
  }
  async function Di(e, t, a) {
    if (!aa()) return;
    let n = await Y.doc(`tgAdminMsg/${e}_${t}`).get();
    if (!n.exists) return;
    let { chat: s, mid: o } = n.data();
    await lt("editMessageReplyMarkup", { chat_id: s, message_id: o, reply_markup: { inline_keyboard: [] } }), await lt("sendMessage", { chat_id: s, text: a, reply_to_message_id: o, parse_mode: "HTML" }), await n.ref.delete();
  }
  async function Ld(e, t, a, n) {
    if (!aa()) return;
    let s = await Y.doc(`users/${a}`).get(), o = re(s.exists && (s.data().name || s.data().username) || "\u09B8\u09CD\u099F\u09BE\u09AB"), i = new Date(Date.now() + 6 * 36e5).toISOString().slice(11, 16);
    return Di(e, t, `${n ? "\u2705" : "\u274C"} ${o} ${e === "dep" ? n ? "\u0985\u09A8\u09C1\u09AE\u09CB\u09A6\u09A8 \u0995\u09B0\u09C7\u099B\u09C7\u09A8" : "\u09AC\u09BE\u09A4\u09BF\u09B2 \u0995\u09B0\u09C7\u099B\u09C7\u09A8" : n ? "\u09AA\u09BE\u09A0\u09BE\u09A8\u09CB \u09B9\u09AF\u09BC\u09C7\u099B\u09C7 \u09B2\u09BF\u0996\u09C7\u099B\u09C7\u09A8" : "\u09AC\u09BE\u09A4\u09BF\u09B2 \u0995\u09B0\u09C7\u099B\u09C7\u09A8"} \xB7 ${i}`);
  }
  var xd = (e) => {
    Promise.resolve().then(e).catch(() => {
    });
  };
  async function qd(e) {
    if (aa()) return pn(re(e));
    let t = Ns();
    if (t.__net && Fe().TELEGRAM_BOT_TOKEN && Fe().TELEGRAM_CHAT_ID)
      try {
        await t.__net.fetch(`https://api.telegram.org/bot${Fe().TELEGRAM_BOT_TOKEN}/sendMessage`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ chat_id: Fe().TELEGRAM_CHAT_ID, text: e }) });
      } catch {
      }
    return null;
  }
  Pt.adminTgLinkCode = mn({ region: fn }, async (e) => {
    let t = at.authUid(e);
    if (e.auth.token.admin !== !0 || e.auth.token.role === "payout") throw new Bt("permission-denied", "\u09B6\u09C1\u09A7\u09C1 \u0985\u09CD\u09AF\u09BE\u09A1\u09AE\u09BF\u09A8\u09B0\u09BE \u099F\u09C7\u09B2\u09BF\u0997\u09CD\u09B0\u09BE\u09AE \u09B2\u09BF\u0982\u0995 \u0995\u09B0\u09A4\u09C7 \u09AA\u09BE\u09B0\u09AC\u09C7\u09A8\u0964");
    let a = String(1e5 + Math.floor(Math.random() * 9e5));
    await Y.doc(`tgLinkCodes/${a}`).set({ uid: t, exp: Date.now() + 10 * 6e4 });
    let n = await Y.doc(`users/${t}`).get();
    return { code: a, linked: !!(n.exists && n.data().tgAdminId), bot: Fe().TELEGRAM_ADMIN_BOT_NAME || "" };
  });
  Pt.adminTgUnlink = mn({ region: fn }, async (e) => {
    let t = at.authUid(e);
    if (e.auth.token.admin !== !0) throw new Bt("permission-denied", "Not allowed.");
    let a = typeof (e.data || {}).uid == "string" && e.data.uid ? e.data.uid : t;
    if (a !== t && !await Es(t)) throw new Bt("permission-denied", "\u0985\u09A8\u09CD\u09AF\u09C7\u09B0 \u09B2\u09BF\u0982\u0995 \u09B6\u09C1\u09A7\u09C1 \u09AE\u09BE\u09B2\u09BF\u0995 \u0995\u09BE\u099F\u09A4\u09C7 \u09AA\u09BE\u09B0\u09AC\u09C7\u09A8\u0964");
    let n = await Y.doc(`users/${a}`).get(), s = n.exists ? n.data().tgAdminId : "";
    return s && await Y.doc(`tgAdmins/${s}`).delete(), await Y.doc(`users/${a}`).set({ tgAdminId: "" }, { merge: !0 }), at.audit(null, t, "tg_unlinked", { uid: a }), { ok: !0 };
  });
  Pt.adminTgSetup = mn({ region: fn }, async (e) => {
    let t = await bt().__ctl.requireOwner(e), a = Fe(), n = ["TELEGRAM_ADMIN_BOT_TOKEN", "TELEGRAM_ADMIN_CHAT_ID", "TELEGRAM_ADMIN_WEBHOOK_SECRET"].filter((d) => !a[d]);
    if (n.length) throw new Bt("failed-precondition", "Supabase Secrets \u098F \u09A8\u09C7\u0987: " + n.join(", "));
    let s = (a.SUPABASE_URL || "").replace(/\/+$/, ""), o = await lt("setWebhook", { url: `${s}/functions/v1/api/tgadmin`, secret_token: a.TELEGRAM_ADMIN_WEBHOOK_SECRET, allowed_updates: ["message", "callback_query"] });
    if (!o || !o.ok) throw new Bt("failed-precondition", "\u099F\u09C7\u09B2\u09BF\u0997\u09CD\u09B0\u09BE\u09AE webhook \u09AC\u09B8\u09C7\u09A8\u09BF: " + (o && o.description || "\u099F\u09CB\u0995\u09C7\u09A8 \u09AD\u09C1\u09B2 \u09AC\u09BE \u09A8\u09C7\u099F\u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u0995 \u09B8\u09AE\u09B8\u09CD\u09AF\u09BE"));
    let i = await pn("\u2705 DEEMBD \u0985\u09CD\u09AF\u09BE\u09A1\u09AE\u09BF\u09A8 \u09AC\u099F \u099A\u09BE\u09B2\u09C1 \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964 \u09AA\u09CD\u09B0\u09A4\u09CD\u09AF\u09C7\u0995\u09C7 \u09B8\u09BE\u0987\u099F\u09C7\u09B0 Roles \u09AA\u09C7\u099C \u09A5\u09C7\u0995\u09C7 \u0995\u09CB\u09A1 \u09A8\u09BF\u09AF\u09BC\u09C7 \u098F\u0996\u09BE\u09A8\u09C7 /link \u0995\u09CB\u09A1 \u09B2\u09BF\u0996\u09C1\u09A8\u0964");
    if (!i || !i.ok) throw new Bt("failed-precondition", "\u0997\u09CD\u09B0\u09C1\u09AA\u09C7 \u09AE\u09C7\u09B8\u09C7\u099C \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF: " + (i && i.description || "") + " \u2014 TELEGRAM_ADMIN_CHAT_ID \u09A0\u09BF\u0995 \u0986\u099B\u09C7 \u0995\u09BF\u09A8\u09BE, \u09AC\u099F \u0997\u09CD\u09B0\u09C1\u09AA\u09C7 Admin \u0995\u09BF\u09A8\u09BE \u09A6\u09C7\u0996\u09C1\u09A8\u0964");
    let r = await Y.collection("tgAdmins").limit(50).get();
    return at.audit(null, t, "tg_setup", {}), { ok: !0, linked: r.size };
  });
  Pt.adminTgStatus = mn({ region: fn }, async (e) => {
    at.requireRole(e, ["super"]);
    let t = await Y.collection("tgAdmins").limit(50).get();
    return { configured: aa(), webhookSecret: !!Fe().TELEGRAM_ADMIN_WEBHOOK_SECRET, linked: t.docs.map((a) => ({ tgId: a.id, uid: a.data().uid, name: a.data().name || "" })) };
  });
  async function jd(e) {
    let t = e.chat && e.chat.id, a = e.from || {}, n = String(e.text || "").trim(), [s, ...o] = n.split(/\s+/), i = s.replace(/@\w+$/, "").toLowerCase();
    if (i === "/id" || i === "/start") return xe(t, `\u098F\u0987 \u099A\u09CD\u09AF\u09BE\u099F\u09C7\u09B0 \u0986\u0987\u09A1\u09BF: <code>${t}</code>
\u0986\u09AA\u09A8\u09BE\u09B0 \u099F\u09C7\u09B2\u09BF\u0997\u09CD\u09B0\u09BE\u09AE \u0986\u0987\u09A1\u09BF: <code>${a.id}</code>`);
    if (i === "/link") {
      let u = String(o[0] || "").replace(/\D/g, ""), l = Y.doc(`tgLinkCodes/${u}`), m = u ? await l.get() : null;
      if (!m || !m.exists || Cs(m.data().exp) < Date.now()) return xe(t, "\u274C \u0995\u09CB\u09A1 \u09AD\u09C1\u09B2 \u09AC\u09BE \u09AE\u09C7\u09AF\u09BC\u09BE\u09A6 \u09B6\u09C7\u09B7\u0964 \u09B8\u09BE\u0987\u099F \u09A5\u09C7\u0995\u09C7 \u09A8\u09A4\u09C1\u09A8 \u0995\u09CB\u09A1 \u09A8\u09BF\u09A8\u0964");
      let f = m.data().uid;
      await l.delete();
      let p = await Y.doc(`users/${f}`).get(), w = p.exists ? p.data().tgAdminId : "";
      w && w !== String(a.id) && await Y.doc(`tgAdmins/${w}`).delete();
      let y = null;
      try {
        y = await Ni.auth().getUser(f);
      } catch {
      }
      let h = y && y.customClaims || {};
      if (!y || y.disabled || h.admin !== !0) return xe(t, "\u274C \u098F\u0987 \u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F \u09B8\u09CD\u099F\u09BE\u09AB \u09A8\u09AF\u09BC \u09AC\u09BE \u09AC\u09CD\u09B2\u0995 \u0995\u09B0\u09BE\u0964");
      let T = p.exists && (p.data().name || p.data().username) || "";
      return await Y.doc(`tgAdmins/${a.id}`).set({ uid: f, name: T, role: h.role || "", at: Date.now() }), await Y.doc(`users/${f}`).set({ tgAdminId: String(a.id) }, { merge: !0 }), at.audit(null, f, "tg_linked", { tgId: a.id }), xe(t, `\u2705 \u09B2\u09BF\u0982\u0995 \u09B9\u09AF\u09BC\u09C7\u099B\u09C7: ${re(T)} \xB7 ${re(h.role || "")}`);
    }
    let r = await Ii(a.id);
    if (!r)
      return i.startsWith("/") ? xe(t, "\u0986\u09AA\u09A8\u09BF \u09B2\u09BF\u0982\u0995 \u0995\u09B0\u09BE \u09A8\u09C7\u0987\u0964 \u09B8\u09BE\u0987\u099F\u09C7\u09B0 Roles \u09AA\u09C7\u099C \u09A5\u09C7\u0995\u09C7 \u0995\u09CB\u09A1 \u09A8\u09BF\u09AF\u09BC\u09C7 /link \u0995\u09CB\u09A1 \u09B2\u09BF\u0996\u09C1\u09A8\u0964") : null;
    let d = await Es(r.uid);
    if (["/aaj", "/block", "/unblock", "/stop", "/start_wd"].includes(i) && !d) return xe(t, "\u{1F512} \u098F\u0987 \u0995\u09AE\u09BE\u09A8\u09CD\u09A1 \u09B6\u09C1\u09A7\u09C1 \u09B8\u09BE\u0987\u099F\u09C7\u09B0 \u09AE\u09BE\u09B2\u09BF\u0995 (Super Admin) \u09A6\u09BF\u09A4\u09C7 \u09AA\u09BE\u09B0\u09AC\u09C7\u09A8\u0964");
    if (i === "/aaj") {
      let u = await Y.doc(`books/d_${$i()}`).get(), l = u.exists ? u.data() : {}, [m, f] = await Promise.all([Y.collection("deposits").where("status", "==", "pending").limit(500).get(), Y.collection("withdrawals").where("status", "==", "pending").limit(500).get()]);
      return xe(t, `\u{1F4CA} <b>\u0986\u099C (${$i()})</b>
\u09A1\u09BF\u09AA\u09CB\u099C\u09BF\u099F: ${un(l.dep)} (${Cs(l.depN)}\u099F\u09BE)
\u0989\u0987\u09A5\u09A1\u09CD\u09B0: ${un(l.wdNet)} (${Cs(l.wdN)}\u099F\u09BE)
\u09AC\u09BE\u0995\u09BF: \u09A1\u09BF\u09AA\u09CB\u099C\u09BF\u099F ${m.size}\u099F\u09BE \xB7 \u0989\u0987\u09A5\u09A1\u09CD\u09B0 ${f.size}\u099F\u09BE
<i>\u09B9\u09BF\u09B8\u09BE\u09AC \u09AA\u09CD\u09B0\u09A4\u09BF \u09E7\u09EB \u09AE\u09BF\u09A8\u09BF\u099F\u09C7 \u0986\u09AA\u09A1\u09C7\u099F \u09B9\u09AF\u09BC\u0964</i>`);
    }
    if (i === "/block" || i === "/unblock") {
      let u = String(o[0] || "").replace(/^@/, "").toLowerCase();
      if (!u) return xe(t, "\u09B2\u09BF\u0996\u09C1\u09A8: /block username");
      let l = await Y.collection("users").where("username", "==", u).limit(1).get();
      if (l.empty) return xe(t, "\u274C \u098F\u0987 username \u09AA\u09BE\u0993\u09AF\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964");
      let m = l.docs[0], f = i === "/block";
      return xe(t, `${f ? "\u26D4 \u09AC\u09CD\u09B2\u0995" : "\u2705 \u0986\u09A8\u09AC\u09CD\u09B2\u0995"} \u0995\u09B0\u09AC\u09C7\u09A8? ${re(m.data().name || u)} (${re(m.data().role || "")})`, ln([[{ text: f ? "\u09B9\u09CD\u09AF\u09BE\u0981, \u09AC\u09CD\u09B2\u0995" : "\u09B9\u09CD\u09AF\u09BE\u0981, \u0986\u09A8\u09AC\u09CD\u09B2\u0995", callback_data: `b:${f ? 1 : 0}:${m.id}` }, { text: "\u09A8\u09BE", callback_data: "x" }]]));
    }
    if (i === "/stop" || i === "/start_wd") {
      let u = i === "/stop";
      return xe(t, u ? "\u{1F6D1} \u09B8\u09AC \u0989\u0987\u09A5\u09A1\u09CD\u09B0 \u09B8\u09BE\u09AE\u09AF\u09BC\u09BF\u0995 \u09AC\u09A8\u09CD\u09A7 \u0995\u09B0\u09AC\u09C7\u09A8?" : "\u25B6\uFE0F \u0989\u0987\u09A5\u09A1\u09CD\u09B0 \u0986\u09AC\u09BE\u09B0 \u099A\u09BE\u09B2\u09C1 \u0995\u09B0\u09AC\u09C7\u09A8?", ln([[{ text: u ? "\u09B9\u09CD\u09AF\u09BE\u0981, \u09AC\u09A8\u09CD\u09A7" : "\u09B9\u09CD\u09AF\u09BE\u0981, \u099A\u09BE\u09B2\u09C1", callback_data: u ? "s:1" : "s:0" }, { text: "\u09A8\u09BE", callback_data: "x" }]]));
    }
    return i === "/help" || i.startsWith("/") ? xe(t, `\u0995\u09AE\u09BE\u09A8\u09CD\u09A1:
/id \u2014 \u0986\u0987\u09A1\u09BF \u09A6\u09C7\u0996\u09C1\u09A8
/link \u0995\u09CB\u09A1 \u2014 \u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F \u09B2\u09BF\u0982\u0995${d ? `
/aaj \u2014 \u0986\u099C\u0995\u09C7\u09B0 \u09B9\u09BF\u09B8\u09BE\u09AC
/block username \xB7 /unblock username
/stop \u2014 \u09B8\u09AC \u0989\u0987\u09A5\u09A1\u09CD\u09B0 \u09AC\u09A8\u09CD\u09A7 \xB7 /start_wd \u2014 \u099A\u09BE\u09B2\u09C1` : ""}`) : null;
  }
  async function Gd(e) {
    let t = String(e.data || ""), a = (d, c) => lt("answerCallbackQuery", { callback_query_id: e.id, text: d, show_alert: !!c });
    if (t === "x")
      return e.message && await lt("editMessageReplyMarkup", { chat_id: e.message.chat.id, message_id: e.message.message_id, reply_markup: { inline_keyboard: [] } }), a("\u09A0\u09BF\u0995 \u0986\u099B\u09C7");
    let n = await Ii(e.from && e.from.id);
    if (!n) return a("\u0986\u09AA\u09A8\u09BF \u09B2\u09BF\u0982\u0995 \u0995\u09B0\u09BE \u09A8\u09C7\u0987 \u09AC\u09BE \u09AC\u09CD\u09B2\u0995 \u0995\u09B0\u09BE\u0964", !0);
    let s = re(n.name || "\u09B8\u09CD\u099F\u09BE\u09AB"), [o, i, r] = t.split(":");
    try {
      if (o === "d")
        return i === "p" ? (await dn(n, "markDepositProcessing", { depositId: r }), a("\u09AA\u09CD\u09B0\u09B8\u09C7\u09B8\u09BF\u0982 \u09A6\u09C7\u0996\u09BE\u09A8\u09CB \u09B9\u099A\u09CD\u099B\u09C7")) : (await dn(n, "reviewDeposit", { depositId: r, action: i === "a" ? "approve" : "reject", note: i === "r" ? "Rejected from Telegram" : "" }), at.audit(null, n.uid, "tg_action", { kind: "deposit", id: r, action: i }), a(i === "a" ? "\u2705 \u0985\u09A8\u09C1\u09AE\u09CB\u09A6\u09A8 \u09B9\u09AF\u09BC\u09C7\u099B\u09C7" : "\u274C \u09AC\u09BE\u09A4\u09BF\u09B2 \u09B9\u09AF\u09BC\u09C7\u099B\u09C7"));
      if (o === "w")
        return await dn(n, "reviewWithdrawal", { withdrawalId: r, action: i === "a" ? "approve" : "reject", note: i === "r" ? "Rejected from Telegram" : "" }), at.audit(null, n.uid, "tg_action", { kind: "withdraw", id: r, action: i }), a(i === "a" ? "\u2705 \u09AA\u09BE\u09A0\u09BE\u09A8\u09CB \u09B9\u09AF\u09BC\u09C7\u099B\u09C7 \u09AC\u09B2\u09C7 \u09B2\u09C7\u0996\u09BE \u09B9\u09B2\u09CB" : "\u274C \u09AC\u09BE\u09A4\u09BF\u09B2 \u09B9\u09AF\u09BC\u09C7\u099B\u09C7");
      if (o === "b")
        return await dn(n, "setStaffBlocked", { uid: r, blocked: i === "1", reason: "Telegram" }), e.message && await lt("editMessageText", { chat_id: e.message.chat.id, message_id: e.message.message_id, text: `${i === "1" ? "\u26D4 \u09AC\u09CD\u09B2\u0995" : "\u2705 \u0986\u09A8\u09AC\u09CD\u09B2\u0995"} \u09B9\u09AF\u09BC\u09C7\u099B\u09C7 \u2014 ${s}`, parse_mode: "HTML" }), a("\u09B9\u09AF\u09BC\u09C7\u099B\u09C7");
      if (o === "s") {
        if (!await Es(n.uid)) return a("\u09B6\u09C1\u09A7\u09C1 \u09AE\u09BE\u09B2\u09BF\u0995", !0);
        let d = i === "1";
        return await Y.doc("settings/site").set({ withdraw: d ? { enabled: !1, notice: "\u0989\u0987\u09A5\u09A1\u09CD\u09B0 \u09B8\u09BE\u09AE\u09AF\u09BC\u09BF\u0995 \u09AC\u09A8\u09CD\u09A7 \u0986\u099B\u09C7\u0964 \u098F\u0995\u099F\u09C1 \u09AA\u09B0\u09C7 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09C1\u09A8\u0964" } : { enabled: !0 } }, { merge: !0 }), at.audit(null, n.uid, d ? "wd_paused" : "wd_resumed", {}), e.message && await lt("editMessageText", { chat_id: e.message.chat.id, message_id: e.message.message_id, text: d ? "\u{1F6D1} \u09B8\u09AC \u0989\u0987\u09A5\u09A1\u09CD\u09B0 \u09AC\u09A8\u09CD\u09A7\u0964 \u099A\u09BE\u09B2\u09C1 \u0995\u09B0\u09A4\u09C7 /start_wd" : "\u25B6\uFE0F \u0989\u0987\u09A5\u09A1\u09CD\u09B0 \u0986\u09AC\u09BE\u09B0 \u099A\u09BE\u09B2\u09C1", parse_mode: "HTML" }), a("\u09B9\u09AF\u09BC\u09C7\u099B\u09C7");
      }
    } catch (d) {
      return a("\u274C " + String(d.message || d).slice(0, 180), !0);
    }
    return a("");
  }
  async function Hd(e) {
    if (e) {
      if (e.callback_query) return Gd(e.callback_query);
      if (e.message && e.message.text) return jd(e.message);
    }
  }
  Pt.tgadminHook = Hd;
  Pt.__tga = { newDeposit: Bd, newWithdraw: Pd, done: Di, doneBy: Ld, alert: qd, net: Ci, mask: Is, later: xd };
});

// src/adminctl.js
var bt = C((At) => {
  "use strict";
  var { onCall: na } = Q(), ce = H(), { db: qe, admin: wn, FieldValue: Mi, HttpsError: hn, REGION: sa } = ce, mt = (e) => Number.isFinite(Number(e)) ? Number(e) : 0, Ms = () => new Date(Date.now() + 6 * 36e5).toISOString().slice(0, 10), Ri = "settings/owner", Oi = "settings/staffLimits";
  async function oa() {
    let e = await qe.doc(Ri).get();
    return e.exists && e.data().uid || "";
  }
  async function gn(e) {
    let t = ce.requireRole(e, ["super"]);
    if (e.auth.token.role !== "super") throw new hn("permission-denied", "\u09B6\u09C1\u09A7\u09C1 Super Admin \u09AA\u09BE\u09B0\u09AC\u09C7\u09A8\u0964");
    let a = await oa();
    if (a && a !== t) throw new hn("permission-denied", "\u09B6\u09C1\u09A7\u09C1 \u09B8\u09BE\u0987\u099F\u09C7\u09B0 \u09AE\u09BE\u09B2\u09BF\u0995 (Super Admin) \u098F\u099F\u09BE \u0995\u09B0\u09A4\u09C7 \u09AA\u09BE\u09B0\u09AC\u09C7\u09A8\u0964");
    return t;
  }
  At.ownerInfo = na({ region: sa }, async (e) => {
    let t = ce.requireRole(e, ["super", "finance", "support", "content"]), a = await oa();
    !a && e.auth.token.role === "super" && (await qe.runTransaction(async (s) => {
      let o = qe.doc(Ri), i = await s.get(o);
      if (i.exists && i.data().uid) {
        a = i.data().uid;
        return;
      }
      s.set(o, { uid: t, at: Date.now() }), a = t;
    }), ce.audit(null, t, "owner_set", { uid: t }));
    let n = await yn();
    return { ownerUid: a, isOwner: a === t, limits: n };
  });
  async function yn() {
    let e = await qe.doc(Oi).get(), t = e.exists ? e.data() : {};
    return { on: t.on === !0, maxOne: mt(t.maxOne), maxDay: mt(t.maxDay), credit: t.credit !== !1, idleMin: t.idleMin === void 0 ? 30 : mt(t.idleMin) };
  }
  At.saveStaffLimits = na({ region: sa }, async (e) => {
    let t = await gn(e), a = e.data || {}, n = (i, r) => {
      let d = Math.round(mt(i));
      if (d < 0 || d > 1e9) throw ce.bad(r + " \u09A0\u09BF\u0995 \u09A8\u09AF\u09BC\u0964");
      return d;
    }, s = Math.round(mt(a.idleMin === void 0 ? 30 : a.idleMin));
    if (s < 0 || s > 240) throw ce.bad("\u0985\u099F\u09CB \u09B2\u0997\u0986\u0989\u099F\u09C7\u09B0 \u09B8\u09AE\u09AF\u09BC \u09E6\u2013\u09E8\u09EA\u09E6 \u09AE\u09BF\u09A8\u09BF\u099F\u0964");
    let o = { on: a.on === !0, maxOne: n(a.maxOne, "\u098F\u0995\u09AC\u09BE\u09B0\u09C7\u09B0 \u09B8\u09C0\u09AE\u09BE"), maxDay: n(a.maxDay, "\u09A6\u09BF\u09A8\u09C7\u09B0 \u09B8\u09C0\u09AE\u09BE"), credit: a.credit !== !1, idleMin: s, updatedAt: Date.now(), updatedBy: t };
    if (o.on && (!o.maxOne || !o.maxDay)) throw ce.bad("\u09B8\u09C0\u09AE\u09BE \u099A\u09BE\u09B2\u09C1 \u0995\u09B0\u09A4\u09C7 \u09A6\u09C1\u099F\u09CB \u0985\u0999\u09CD\u0995\u0987 \u09A6\u09BF\u09A8\u0964");
    if (o.on && o.maxOne > o.maxDay) throw ce.bad("\u098F\u0995\u09AC\u09BE\u09B0\u09C7\u09B0 \u09B8\u09C0\u09AE\u09BE \u09A6\u09BF\u09A8\u09C7\u09B0 \u09B8\u09C0\u09AE\u09BE\u09B0 \u099A\u09C7\u09AF\u09BC\u09C7 \u09AC\u09C7\u09B6\u09BF \u09B9\u09A4\u09C7 \u09AA\u09BE\u09B0\u09C7 \u09A8\u09BE\u0964");
    return await qe.doc(Oi).set(o), ce.audit(null, t, "staff_limits", o), { ok: !0 };
  });
  At.staffSession = na({ region: sa }, async (e) => {
    if (ce.authUid(e), e.auth.token.admin !== !0) return { idleMin: 0 };
    let t = await yn();
    return { idleMin: await oa() === e.auth.uid ? 0 : t.idleMin };
  });
  At.setStaffBlocked = na({ region: sa }, async (e) => {
    let t = await gn(e), a = e.data || {}, n = ce.str(a.uid, { max: 128 }), s = a.blocked === !0, o = typeof a.reason == "string" ? a.reason.trim().slice(0, 200) : "";
    if (n === t) throw ce.bad("\u09A8\u09BF\u099C\u09C7\u0995\u09C7 \u09AC\u09CD\u09B2\u0995 \u0995\u09B0\u09BE \u09AF\u09BE\u09AC\u09C7 \u09A8\u09BE\u0964");
    let i = await wn.auth().getUser(n);
    if (!i.customClaims || i.customClaims.admin !== !0) throw ce.bad("\u098F\u099F\u09BE \u09B8\u09CD\u099F\u09BE\u09AB \u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F \u09A8\u09AF\u09BC\u0964");
    return await wn.auth().updateUser(n, { disabled: s }), await wn.auth().revokeRefreshTokens(n), await qe.doc(`users/${n}`).set({ staffBlocked: s, staffBlockReason: s ? o : "", staffBlockedAt: s ? Date.now() : 0 }, { merge: !0 }), ce.audit(null, t, s ? "staff_blocked" : "staff_unblocked", { uid: n, reason: o }), { ok: !0 };
  });
  At.staffSignOutAll = na({ region: sa }, async (e) => {
    let t = await gn(e), a = ce.str((e.data || {}).uid, { max: 128 });
    return await wn.auth().revokeRefreshTokens(a), ce.audit(null, t, "staff_signed_out", { uid: a }), { ok: !0 };
  });
  var va = class extends hn {
    constructor(t) {
      super("failed-precondition", t), this.overLimit = !0;
    }
  }, Fd = async (e) => e.auth.token.role === "super" && await oa() === e.auth.uid;
  async function Wd(e) {
    if (e.auth.token.role === "super") {
      let a = await oa();
      if (!a || a === e.auth.uid) return null;
    }
    let t = await yn();
    return t.on ? t : null;
  }
  async function Kd(e, t, a, n) {
    if (!t) return null;
    let s = qe.doc(`staffDaily/${a}_${Ms()}`), o = await e.get(s), i = o.exists ? mt(o.data().approved) : 0, r = mt(n);
    if (r > t.maxOne) throw new va(`\u09F3${r} \u0986\u09AA\u09A8\u09BE\u09B0 \u098F\u0995\u09AC\u09BE\u09B0\u09C7\u09B0 \u09B8\u09C0\u09AE\u09BE\u09B0 (\u09F3${t.maxOne}) \u09AC\u09C7\u09B6\u09BF \u2014 Super Admin-\u098F\u09B0 \u0985\u09A8\u09C1\u09AE\u09A4\u09BF\u09B0 \u099C\u09A8\u09CD\u09AF \u09AA\u09BE\u09A0\u09BE\u09A8\u09CB \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964`);
    if (i + r > t.maxDay) throw new va(`\u0986\u099C \u0986\u09AA\u09A8\u09BE\u09B0 \u09A6\u09BF\u09A8\u09C7\u09B0 \u09B8\u09C0\u09AE\u09BE (\u09F3${t.maxDay}) \u09AA\u09BE\u09B0 \u09B9\u09AF\u09BC\u09C7 \u09AF\u09BE\u09AC\u09C7 \u2014 Super Admin-\u098F\u09B0 \u0985\u09A8\u09C1\u09AE\u09A4\u09BF\u09B0 \u099C\u09A8\u09CD\u09AF \u09AA\u09BE\u09A0\u09BE\u09A8\u09CB \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964`);
    return () => e.set(s, { uid: a, day: Ms(), approved: Mi.increment(r), count: Mi.increment(1), at: Date.now() }, { merge: !0 });
  }
  async function zd(e, t, a) {
    if (!(!e || !e.overLimit))
      try {
        await qe.doc(t).update({ needsSuper: !0, needsSuperBy: a, needsSuperAt: Date.now(), needsSuperWhy: e.message }), ce.audit(null, a, "over_limit", { path: t });
      } catch {
      }
  }
  var Vd = (e) => e && typeof e == "object" && e.__ts ? e.__ts : e && e.toMillis ? e.toMillis() : typeof e == "number" ? e : 0, Ui = {
    deposit_approved: "\u09A1\u09BF\u09AA\u09CB\u099C\u09BF\u099F \u0985\u09A8\u09C1\u09AE\u09CB\u09A6\u09A8",
    deposit_rejected: "\u09A1\u09BF\u09AA\u09CB\u099C\u09BF\u099F \u09AC\u09BE\u09A4\u09BF\u09B2",
    deposit_refunded: "\u09A1\u09BF\u09AA\u09CB\u099C\u09BF\u099F \u09AB\u09C7\u09B0\u09A4",
    withdraw_approved: "\u0989\u0987\u09A5\u09A1\u09CD\u09B0 \u09AA\u09BE\u09A0\u09BE\u09A8\u09CB",
    withdraw_rejected: "\u0989\u0987\u09A5\u09A1\u09CD\u09B0 \u09AC\u09BE\u09A4\u09BF\u09B2",
    payout_approved: "\u09AA\u09C7\u0986\u0989\u099F \u0985\u09A8\u09C1\u09AE\u09CB\u09A6\u09A8",
    payout_sent_back: "\u09AA\u09C7\u0986\u0989\u099F \u09AB\u09C7\u09B0\u09A4 \u09AA\u09BE\u09A0\u09BE\u09A8\u09CB",
    balance_adjust: "\u09AC\u09CD\u09AF\u09BE\u09B2\u09C7\u09A8\u09CD\u09B8 \u09AC\u09A6\u09B2",
    user_banned: "\u09AA\u09CD\u09B2\u09C7\u09AF\u09BC\u09BE\u09B0 \u09AC\u09CD\u09B2\u0995",
    user_unbanned: "\u09AA\u09CD\u09B2\u09C7\u09AF\u09BC\u09BE\u09B0 \u0986\u09A8\u09AC\u09CD\u09B2\u0995",
    staff_role: "\u09B8\u09CD\u099F\u09BE\u09AB\u09C7\u09B0 \u09B0\u09CB\u09B2 \u09AC\u09A6\u09B2",
    staff_blocked: "\u09B8\u09CD\u099F\u09BE\u09AB \u09AC\u09CD\u09B2\u0995",
    staff_unblocked: "\u09B8\u09CD\u099F\u09BE\u09AB \u0986\u09A8\u09AC\u09CD\u09B2\u0995",
    staff_signed_out: "\u09B8\u09CD\u099F\u09BE\u09AB \u09B2\u0997\u0986\u0989\u099F",
    staff_limits: "\u099F\u09BE\u0995\u09BE\u09B0 \u09B8\u09C0\u09AE\u09BE \u09AC\u09A6\u09B2",
    over_limit: "\u09B8\u09C0\u09AE\u09BE\u09B0 \u09AC\u09C7\u09B6\u09BF \u2014 \u0985\u09A8\u09C1\u09AE\u09A4\u09BF\u09B0 \u0985\u09AA\u09C7\u0995\u09CD\u09B7\u09BE\u09AF\u09BC",
    owner_set: "\u09AE\u09BE\u09B2\u09BF\u0995 \u09A0\u09BF\u0995 \u09B9\u09B2\u09CB",
    notify: "\u09A8\u09CB\u099F\u09BF\u09AB\u09BF\u0995\u09C7\u09B6\u09A8 \u09AA\u09BE\u09A0\u09BE\u09A8\u09CB",
    user_signed_out: "\u09AA\u09CD\u09B2\u09C7\u09AF\u09BC\u09BE\u09B0 \u09B2\u0997\u0986\u0989\u099F",
    tg_action: "\u099F\u09C7\u09B2\u09BF\u0997\u09CD\u09B0\u09BE\u09AE \u09A5\u09C7\u0995\u09C7 \u0995\u09BE\u099C",
    wd_paused: "\u09B8\u09AC \u0989\u0987\u09A5\u09A1\u09CD\u09B0 \u09AC\u09A8\u09CD\u09A7",
    wd_resumed: "\u0989\u0987\u09A5\u09A1\u09CD\u09B0 \u099A\u09BE\u09B2\u09C1",
    tg_linked: "\u099F\u09C7\u09B2\u09BF\u0997\u09CD\u09B0\u09BE\u09AE \u09B2\u09BF\u0982\u0995",
    tg_unlinked: "\u099F\u09C7\u09B2\u09BF\u0997\u09CD\u09B0\u09BE\u09AE \u09B2\u09BF\u0982\u0995 \u0995\u09BE\u099F\u09BE"
  }, Yd = { deposit_approved: "dep", withdraw_approved: "wd", payout_approved: "wd" };
  At.auditList = na({ region: sa }, async (e) => {
    if (ce.requireRole(e, ["super"]), e.auth.token.role !== "super") throw new hn("permission-denied", "\u09B6\u09C1\u09A7\u09C1 Super Admin\u0964");
    let t = e.data || {}, a = typeof t.actor == "string" ? t.actor.slice(0, 128) : "", n = typeof t.day == "string" && /^\d{4}-\d{2}-\d{2}$/.test(t.day) ? t.day : "", s = await qe.collection("auditLogs").orderBy("at", "desc").limit(1500).get(), o = Ms(), i = (m) => new Date(m + 6 * 36e5).toISOString().slice(0, 10), r = s.docs.map((m) => {
      let f = m.data(), p = Vd(f.at);
      return { id: m.id, at: p, day: i(p), actor: f.actorUid || "", action: f.action || "", label: Ui[f.action] || f.action || "", amount: mt(f.detail && (f.detail.amount ?? f.detail.net ?? f.detail.delta)), detail: f.detail || {} };
    }), d = {};
    r.filter((m) => m.day === o && m.actor).forEach((m) => {
      let f = d[m.actor] = d[m.actor] || { actor: m.actor, actions: 0, dep: 0, depN: 0, wd: 0, wdN: 0 };
      f.actions++;
      let p = Yd[m.action];
      p && (f[p] += Math.abs(m.amount), f[p + "N"]++);
    });
    let c = [...new Set(r.map((m) => m.actor).concat(Object.keys(d)).filter(Boolean))].slice(0, 200), u = {};
    return await Promise.all(c.map(async (m) => {
      let f = await qe.doc(`users/${m}`).get();
      f.exists && (u[m] = f.data().name || f.data().username || "");
    })), { list: r.filter((m) => (!a || m.actor === a) && (!n || m.day === n)).slice(0, Math.min(300, Math.max(20, mt(t.limit) || 120))).map((m) => ({ ...m, name: u[m.actor] || (m.actor ? "\u09B8\u09BF\u09B8\u09CD\u099F\u09C7\u09AE/\u0985\u099C\u09BE\u09A8\u09BE" : "\u09B8\u09BF\u09B8\u09CD\u099F\u09C7\u09AE"), detail: void 0, uid: m.detail.uid || "", ref: m.detail.depositId || m.detail.withdrawalId || m.detail.path || "" })), today: Object.values(d).map((m) => ({ ...m, name: u[m.actor] || "" })), names: u };
  });
  async function Jd(e, t, a, n) {
    if (!t || t.admin !== !0) return;
    let s = String(a || "").replace(/\d+(\.\d+)+/g, "").slice(0, 200), o = qe.doc(`staffDevices/${e}`), i = await o.get(), r = i.exists ? i.data().list || [] : [];
    if (r.includes(s) || (await o.set({ list: [s, ...r].slice(0, 12), at: Date.now() }, { merge: !0 }), !r.length)) return;
    let d = (await qe.doc(`users/${e}`).get()).data() || {};
    try {
      await Sa().__tga.alert(`\u{1F514} \u09A8\u09A4\u09C1\u09A8 \u09A1\u09BF\u09AD\u09BE\u0987\u09B8 \u09A5\u09C7\u0995\u09C7 \u09B8\u09CD\u099F\u09BE\u09AB \u09B2\u0997\u0987\u09A8
${d.name || d.username || e} (${t.role || ""})
${String(a || "").slice(0, 120)}
IP: ${n || "-"}
\u0986\u09AA\u09A8\u09BF \u09A8\u09BE \u099A\u09BF\u09A8\u09B2\u09C7 \u09B8\u09BE\u0987\u099F \u09A5\u09C7\u0995\u09C7 \u09AC\u09CD\u09B2\u0995 \u0995\u09B0\u09C1\u09A8\u0964`);
    } catch {
    }
  }
  At.__ctl = { staffLoginCheck: Jd, ACT_BN: Ui, ownerUid: oa, requireOwner: gn, getLimits: yn, prep: Wd, txCheck: Kd, markWaiting: zd, isOwnerCall: Fd, OverLimit: va };
});

// src/auth.js
var Li = C(($a) => {
  "use strict";
  var Xd = zo(), { onCall: Pi } = Q(), we = H(), { db: Me, admin: Rs, FieldValue: Lt, HttpsError: Os, REGION: Us } = we, Bi = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", Zd = () => Array.from({ length: 8 }, () => Bi[ve("crypto").randomInt(0, Bi.length)]).join("");
  async function bn(e, t = "", a = "") {
    let n = Me.doc(`users/${e}`);
    if ((await n.get()).exists) return;
    let s = null;
    for (let o = 0; o < 8 && !s; o++) {
      let i = Zd();
      try {
        await Me.doc(`referralCodes/${i}`).create({ uid: e }), s = i;
      } catch (r) {
        if (r.code !== 6 && !/ALREADY_EXISTS/.test(String(r))) throw r;
      }
    }
    if (!s) throw new Os("internal", "Could not allocate referral code.");
    await Me.runTransaction(async (o) => {
      (await o.get(n)).exists || (o.set(n, {
        email: t,
        name: a,
        username: "",
        phone: "",
        photoURL: "",
        role: "user",
        status: "active",
        referralCode: s,
        referredBy: "",
        profileComplete: !1,
        signupRewardsGiven: !1,
        balances: { main: 0, winning: 0, referral: 0, commission: 0 },
        createdAt: Lt.serverTimestamp(),
        lastLoginAt: null,
        lastSeenAt: null
      }), we.bumpStats(o, { totalUsers: 1 }));
    });
  }
  $a.onAuthCreate = Xd.region(Us).auth.user().onCreate((e) => bn(e.uid, e.email || "", e.displayName || ""));
  $a.completeRegistration = Pi({ region: Us }, async (e) => {
    let t = we.authUid(e), a = e.data || {}, n = we.str(a.name, { min: 2, max: 60, label: "Name" }), s = we.str(a.username, { min: 3, max: 20, label: "Username", pattern: /^[A-Za-z0-9_]+$/ }).toLowerCase(), o = we.str(a.phone, { min: 8, max: 16, label: "Phone", pattern: /^\+?[0-9]{8,15}$/ }), i = typeof a.referralCode == "string" ? a.referralCode.trim().toUpperCase() : "", r = await Rs.auth().getUser(t);
    await bn(t, r.email || "", n);
    let d = "";
    if (i) {
      let c = await Me.doc(`referralCodes/${i}`).get();
      if (!c.exists) throw we.bad("Referral code not found.");
      if (c.data().uid === t) throw we.bad("You cannot use your own referral code.");
      d = c.data().uid;
    }
    return await Me.runTransaction(async (c) => {
      let u = Me.doc(`users/${t}`);
      if ((await c.get(u)).data().profileComplete) return;
      let m = Me.doc(`usernames/${s}`);
      if ((await c.get(m)).exists) throw new Os("already-exists", "Username is already taken.");
      c.set(m, { uid: t }), c.update(u, { name: n, username: s, phone: o, referredBy: d, profileComplete: !0 });
    }), await Rs.auth().updateUser(t, { displayName: n }), { ok: !0 };
  });
  $a.bootstrap = Pi({ region: Us }, async (e) => {
    let t = we.authUid(e), a = await Rs.auth().getUser(t);
    await bn(t, a.email || "", a.displayName || "");
    let n = Me.doc(`users/${t}`), s = await we.siteSettings(), o = we.round2(Number(s.welcomeBonus) || 0), i = we.round2(Number(s.referral?.signupReward) || 0);
    if ((await Me.runTransaction(async (c) => {
      let l = (await c.get(n)).data();
      if (l.status !== "active") return { banned: !0 };
      let m = a.emailVerified && l.profileComplete && !l.signupRewardsGiven, f = null;
      m && l.referredBy && i > 0 && (f = await c.get(Me.doc(`users/${l.referredBy}`)));
      let p = { lastLoginAt: Lt.serverTimestamp(), lastSeenAt: Lt.serverTimestamp() };
      if (m && (p.signupRewardsGiven = !0, o > 0 && (p["balances.main"] = Lt.increment(o), we.ledger(c, { uid: t, type: "bonus", direction: "in", amount: o, bucket: "main", note: "Welcome bonus" }), we.notify(c, t, "Welcome!", `${o} welcome bonus has been added to your wallet.`, "bonus")), f && f.exists && f.data().status === "active")) {
        let w = l.referredBy;
        c.update(Me.doc(`users/${w}`), { "balances.referral": Lt.increment(i) }), we.ledger(c, { uid: w, type: "referral", direction: "in", amount: i, bucket: "referral", note: `Referral: ${l.username}` }), we.notify(c, w, "New referral", `${l.username} joined with your code. +${i}`, "referral"), c.set(Me.doc(`referrals/${t}`), {
          referrerUid: w,
          referredUid: t,
          referredName: l.username,
          rewardAmount: i,
          commissionTotal: 0,
          createdAt: Lt.serverTimestamp()
        }), we.bumpStats(c, { totalReferrals: 1 });
      }
      return c.update(n, p), { banned: !1 };
    })).banned) throw new Os("permission-denied", "This account is banned.");
    let d = (e.rawRequest?.headers?.["x-forwarded-for"] || e.rawRequest?.ip || "").toString().split(",")[0].trim();
    await Me.collection("loginHistory").add({
      uid: t,
      at: Lt.serverTimestamp(),
      ip: d,
      ua: (e.rawRequest?.headers?.["user-agent"] || "").toString().slice(0, 300)
    });
    try {
      await bt().__ctl.staffLoginCheck(t, e.auth.token, (e.rawRequest?.headers?.["user-agent"] || "").toString(), d);
    } catch {
    }
    return { ok: !0, emailVerified: a.emailVerified };
  });
  $a.ensureUserDoc = bn;
});

// src/payrot.js
var Ls = C((bm, Hi) => {
  "use strict";
  var xt = H(), { db: Na } = xt, qi = 864e5, Qd = 25e3, ji = 30, P = (e) => Number.isFinite(Number(e)) ? Number(e) : 0, Bs = (e) => new Date(e + 6 * 36e5).toISOString().slice(0, 10), qt = (e) => P(e.cycleLimit) > 0, An = (e) => P(e.cycleReceived), Ps = (e) => P(e.cycleReserved), Gi = (e) => qt(e) ? Math.max(0, xt.round2(P(e.cycleLimit) - An(e) - Ps(e))) : 1 / 0, xi = (e, t) => P(e.priority) - P(t.priority) || P(e.lastActivatedAt) - P(t.lastActivatedAt) || P(e.createdAt) - P(t.createdAt) || String(e.id).localeCompare(String(t.id));
  function eu(e, t = {}) {
    return {
      accountId: e.id,
      methodId: e.methodId,
      cycleNo: P(e.cycleNo) || 1,
      receivedAmount: An(e),
      limit: P(e.cycleLimit),
      activatedAt: P(e.lastActivatedAt),
      limitReachedAt: P(e.limitReachedAt),
      cooldownStartedAt: P(e.cooldownStartedAt),
      cooldownEndsAt: P(e.cooldownUntil),
      ...t
    };
  }
  async function tu(e, t, a = {}) {
    let n = a.now || Date.now(), s = Math.max(1, P(a.min) || 1), o = await e.get(Na.doc(`paymentMethods/${t}`)), i = await e.get(Na.collection("paymentAccounts").where("methodId", "==", t)), r = o.exists ? o.data() : null, d = !r || r.autoRotation !== !1, u = (i.docs.length ? await e.getAll(...i.docs.map((g) => g.ref)) : []).filter((g) => g.exists).map((g) => ({ id: g.id, ref: g.ref, ...g.data() })), l = /* @__PURE__ */ new Map(), m = [], f = (g) => u.find((A) => A.id === g), p = (g, A) => {
      Object.assign(g, A), l.set(g.id, { ...l.get(g.id) || {}, ...A });
    }, w = (g, A) => {
      e.set(Na.doc(`paymentCycles/${g.id}_${P(g.cycleNo) || 1}`), eu(g, { endReason: A, closedAt: n }), { merge: !0 });
    }, y = a.settle;
    if (y) {
      let g = f(y.accountId);
      if (g) {
        let A = {};
        qt(g) && (A.cycleReserved = Math.max(0, xt.round2(Ps(g) - y.amount)), y.outcome === "approve" && (A.cycleReceived = xt.round2(An(g) + y.amount))), y.outcome === "release" && (g.usedTodayKey === Bs(n) && (A.usedToday = Math.max(0, xt.round2(P(g.usedToday) - y.amount))), g.usedMonthKey === Bs(n).slice(0, 7) && (A.usedMonth = Math.max(0, xt.round2(P(g.usedMonth) - y.amount))), A.totalCollected = Math.max(0, xt.round2(P(g.totalCollected) - y.amount)), A.totalDeposits = Math.max(0, P(g.totalDeposits) - 1)), p(g, A);
      }
    }
    let h = a.force || {};
    if (h.reset) {
      let g = f(h.reset);
      g && (w(g, "manual_reset"), p(g, { cycleReceived: 0, cycleNo: (P(g.cycleNo) || 1) + 1, limitReachedAt: 0, cooldownStartedAt: 0, cooldownUntil: 0, ...g.status === "cooldown" ? { status: "standby" } : {} }));
    }
    if (h.pause) {
      let g = f(h.pause);
      g && p(g, { status: "paused" });
    }
    if (h.resume) {
      let g = f(h.resume);
      g && g.status === "paused" && p(g, { status: "standby" });
    }
    if (h.activate) {
      let g = f(h.activate);
      if (g) {
        for (let A of u) A.id !== g.id && A.status === "active" && qt(A) && d && p(A, { status: "standby" });
        p(g, { status: "active", lastActivatedAt: n, cooldownStartedAt: 0, cooldownUntil: 0, limitReachedAt: 0 }), m.push({ old: "", next: g.id, reason: "manual" });
      }
    }
    for (let g of u)
      qt(g) && g.status === "cooldown" && P(g.cooldownUntil) && P(g.cooldownUntil) <= n && (e.set(Na.doc(`paymentCycles/${g.id}_${P(g.cycleNo) || 1}`), { completedAt: n, endReason: "cooldown_ended" }, { merge: !0 }), p(g, { status: "standby", cycleReceived: 0, cycleNo: (P(g.cycleNo) || 1) + 1, limitReachedAt: 0, cooldownStartedAt: 0, cooldownUntil: 0 }));
    let T = "", _ = "";
    if (d) {
      for (let k of u)
        if (qt(k) && k.status === "active" && (T = T || k.id, P(k.cycleLimit) - An(k) < s && Ps(k) <= 0)) {
          let N = P(k.cooldownDays) > 0 ? P(k.cooldownDays) : ji;
          p(k, { status: "cooldown", limitReachedAt: n, cooldownStartedAt: n, cooldownUntil: n + N * qi }), w(k, "limit_reached"), _ = _ || k.id;
        }
      let g = u.filter(qt), A = g.filter((k) => k.status === "active").sort((k, N) => P(N.lastActivatedAt) - P(k.lastActivatedAt) || xi(k, N));
      for (let k of A.slice(1)) p(k, { status: "standby" });
      if (!A.length) {
        let k = g.filter((N) => N.status === "standby" && Gi(N) >= s).sort(xi)[0];
        k ? (p(k, { status: "active", lastActivatedAt: n }), m.push({ old: _ || T, next: k.id, reason: _ ? "limit_reached" : a.reason || "no_active" })) : _ && m.push({ old: _, next: "", reason: "limit_reached_no_standby" });
      }
    }
    for (let [g, A] of l) e.update(f(g).ref, { ...A, updatedAt: n });
    for (let g of m)
      !g.next && !g.old || e.set(Na.collection("paymentRotationLogs").doc(), { methodId: t, oldAccountId: g.old || "", newAccountId: g.next || "", reason: g.reason, at: n });
    return { changed: [...l.keys()], activated: (m.find((g) => g.next) || {}).next || null, accounts: u };
  }
  Hi.exports = { rotateTx: tu, cycleOn: qt, room: Gi, n0: P, dayKey: Bs, DAY: qi, DEFAULT_LIMIT: Qd, DEFAULT_COOLDOWN_DAYS: ji };
});

// src/storage.js
var Ea = C((Tn, Xi) => {
  "use strict";
  var { onCall: js } = Q(), Re = H(), { HttpsError: jt, REGION: Gs } = Re, au = () => globalThis.__ENV || process.env, Fi = () => {
    let e = au(), a = { endpoint: String(e.S3_ENDPOINT || "").replace(/\/+$/, ""), bucket: String(e.S3_BUCKET || ""), key: String(e.S3_ACCESS_KEY_ID || ""), secret: String(e.S3_SECRET_ACCESS_KEY || ""), region: String(e.S3_REGION || "auto") };
    return a.ok = !!(a.endpoint && /^https:\/\//.test(a.endpoint) && a.bucket && a.key && a.secret), a;
  }, Hs = () => Fi().ok, xs = new TextEncoder(), Wi = (e) => [...new Uint8Array(e)].map((t) => t.toString(16).padStart(2, "0")).join(""), qs = () => globalThis.crypto && globalThis.crypto.subtle || ve("node:crypto").webcrypto.subtle, nu = async (e) => Wi(await qs().digest("SHA-256", xs.encode(e))), Ca = async (e, t) => {
    let a = await qs().importKey("raw", typeof e == "string" ? xs.encode(e) : e, { name: "HMAC", hash: "SHA-256" }, !1, ["sign"]);
    return qs().sign("HMAC", a, xs.encode(t));
  }, kn = (e) => encodeURIComponent(e).replace(/[!'()*]/g, (t) => "%" + t.charCodeAt(0).toString(16).toUpperCase());
  async function Ia(e, t, { expires: a = 300, contentType: n = "", now: s = Date.now() } = {}) {
    let o = Fi();
    if (!o.ok) throw new jt("failed-precondition", "File storage is not set up yet.");
    let i = new URL(o.endpoint), r = i.host, c = `${i.pathname.replace(/\/+$/, "")}/${kn(o.bucket)}/${t.split("/").map(kn).join("/")}`, u = new Date(s).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, ""), l = u.slice(0, 8), m = `${l}/${o.region}/s3/aws4_request`, f = n ? "content-type;host" : "host", p = { "X-Amz-Algorithm": "AWS4-HMAC-SHA256", "X-Amz-Credential": `${o.key}/${m}`, "X-Amz-Date": u, "X-Amz-Expires": String(a), "X-Amz-SignedHeaders": f }, w = Object.keys(p).sort().map((A) => `${kn(A)}=${kn(p[A])}`).join("&"), y = (n ? `content-type:${n}
` : "") + `host:${r}
`, h = [e, c, w, y, f, "UNSIGNED-PAYLOAD"].join(`
`), T = ["AWS4-HMAC-SHA256", u, m, await nu(h)].join(`
`), _ = await Ca("AWS4" + o.secret, l);
    _ = await Ca(_, o.region), _ = await Ca(_, "s3"), _ = await Ca(_, "aws4_request");
    let g = Wi(await Ca(_, T));
    return `${i.protocol}//${r}${c}?${w}&X-Amz-Signature=${g}`;
  }
  var Ki = (...e) => (Re.storageFetch || globalThis.fetch)(...e);
  async function zi(e) {
    let t = await Ki(await Ia("HEAD", e, { expires: 60 }), { method: "HEAD" });
    if (t.status === 404) return { exists: !1 };
    if (!t.ok) throw new jt("unavailable", "File storage did not answer. Please try again.");
    let a = (n) => (t.headers && t.headers.get ? t.headers.get(n) : "") || "";
    return { exists: !0, contentType: a("content-type"), size: Number(a("content-length")) || 0 };
  }
  async function Vi(e) {
    try {
      await Ki(await Ia("DELETE", e, { expires: 60 }), { method: "DELETE" });
    } catch {
    }
  }
  var Fs = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }, _n = 3 * 1024 * 1024, Yi = (e) => typeof e == "string" && e.length <= 220 && /^[A-Za-z0-9_\-/.]+$/.test(e) && !e.includes("..") && !e.startsWith("/");
  async function su(e) {
    let t = await zi(e);
    if (!t.exists) throw new jt("failed-precondition", "The screenshot upload was not found. Please upload again.");
    if (!Fs[String(t.contentType).split(";")[0]] || t.size > _n)
      throw await Vi(e), Re.bad("Screenshot must be a JPG/PNG/WEBP image under 3 MB.");
    return t;
  }
  var Ji = (e) => {
    let t = e.auth && e.auth.token || {};
    return t.admin === !0 ? t.role : null;
  };
  async function ou(e, t) {
    let a = Re.authUid(e), n = Ji(e), s = t.split("/");
    if (s[0] === "deposits") return s[1] === a || ["super", "finance", "support"].includes(n);
    if (s[0] === "payouts") {
      if (["super", "finance"].includes(n)) return !0;
      if (n === "payout") {
        let o = await Re.db.doc(`withdrawals/${s[1]}`).get();
        return o.exists && o.data().assignedTo === a;
      }
      return !1;
    }
    return s[0] === "staff" ? !!n && n !== "payout" : !1;
  }
  Tn.storageStatus = js({ region: Gs }, async (e) => (Re.authUid(e), { configured: Hs(), maxBytes: _n, types: Object.keys(Fs) }));
  Tn.storageUploadUrl = js({ region: Gs }, async (e) => {
    let t = Re.authUid(e), a = e.data || {}, n = Ji(e);
    if (!Hs()) throw new jt("failed-precondition", "File storage is not set up yet.");
    let s = String(a.contentType || ""), o = Fs[s];
    if (!o) throw Re.bad("Only JPG, PNG or WEBP images.");
    let i = Number(a.size) || 0;
    if (i <= 0 || i > _n) throw Re.bad("Image must be under 3 MB.");
    let r = Math.random().toString(36).slice(2, 10), d = Date.now(), c;
    if (a.kind === "deposit") c = `deposits/${t}/${d}-${r}.${o}`;
    else if (a.kind === "payout") {
      let u = Re.str(a.withdrawalId, { max: 80, label: "Withdrawal" }), l = await Re.db.doc(`withdrawals/${u}`).get();
      if (!l.exists || l.data().assignedTo !== t || l.data().status !== "pending") throw new jt("permission-denied", "This task is not assigned to you.");
      c = `payouts/${u}/${t}-${d}-${r}.${o}`;
    } else if (a.kind === "staff") {
      if (!n || n === "payout") throw new jt("permission-denied", "Staff only.");
      c = `staff/${t}/${d}-${r}.${o}`;
    } else throw Re.bad("Unknown upload type.");
    return { url: await Ia("PUT", c, { expires: 300, contentType: s }), key: c, contentType: s, expiresIn: 300 };
  });
  Tn.storageViewUrl = js({ region: Gs }, async (e) => {
    let t = e.data && e.data.key;
    if (!Yi(t)) throw Re.bad("Invalid file.");
    if (!await ou(e, t)) throw new jt("permission-denied", "You cannot view this file.");
    return { url: await Ia("GET", t, { expires: 300 }), expiresIn: 300 };
  });
  Xi.exports.helpers = { presign: Ia, headObject: zi, deleteObject: Vi, verifyImage: su, configured: Hs, safeKey: Yi, MAX_BYTES: _n };
});

// src/wdcore.js
var Ws = C((Am, Zi) => {
  "use strict";
  var kt = H(), { db: iu, FieldValue: ru } = kt, _t = (e) => Number.isFinite(Number(e)) ? Number(e) : 0;
  function cu(e = Date.now()) {
    let t = new Date(e + 216e5);
    return t.setUTCHours(0, 0, 0, 0), new Date(t.getTime() - 6 * 36e5);
  }
  function du(e) {
    let t = e && e.withdraw || {};
    return {
      enabled: t.enabled !== !1,
      min: _t(t.min),
      max: _t(t.max),
      feePct: _t(t.feePct),
      feeFlat: _t(t.feeFlat),
      allowedBuckets: Array.isArray(t.allowedBuckets) && t.allowedBuckets.length ? t.allowedBuckets : ["winning", "referral", "commission"],
      dailyLimit: _t(t.dailyLimit),
      dailyCount: _t(t.dailyCount),
      maxPending: _t(t.maxPending) || 3,
      processingText: typeof t.processingText == "string" ? t.processingText : "",
      notice: typeof t.notice == "string" ? t.notice : ""
    };
  }
  function uu(e, t, a, n, s, o, i = {}) {
    e.update(t, { status: n ? "approved" : "rejected", stage: n ? "done" : "rejected", note: o, reviewedAt: ru.serverTimestamp(), reviewedBy: s, ...i }), n ? (kt.notify(e, a.uid, "Withdrawal approved", `${a.net} has been sent to ${a.accountNumber}.`, "withdraw"), kt.ledger(e, { uid: a.uid, type: "withdraw", direction: "out", amount: 0, bucket: a.bucket, note: `Paid ${a.net} (fee ${a.fee})`, ref: t.id }), kt.bumpStats(e, { totalWithdrawals: a.amount, feesCollected: a.fee, withdrawCount: 1, pendingWithdrawals: -1 })) : (kt.applyDelta(e, iu.doc(`users/${a.uid}`), a.plan && Object.keys(a.plan).length ? a.plan : { [a.bucket]: a.amount }), kt.ledger(e, { uid: a.uid, type: "withdraw_refund", direction: "in", amount: a.amount, bucket: a.bucket, note: "Withdrawal rejected", ref: t.id }), kt.notify(e, a.uid, "Withdrawal rejected", o || "Your withdrawal was rejected and the amount was returned.", "withdraw"), kt.bumpStats(e, { pendingWithdrawals: -1 }));
  }
  Zi.exports = { n0: _t, startOfDhakaDay: cu, withdrawSettings: du, finalize: uu };
});

// src/wallet.js
var Qi = C((pt) => {
  "use strict";
  var { onCall: Tt } = Q(), b = H(), { db: O, admin: lu, FieldValue: ft, HttpsError: V, REGION: St } = b, Da = Ls(), ia = () => bt().__ctl, mu = () => Sa().__tga, $n = async (e) => {
    try {
      await e(mu());
    } catch {
    }
  }, zs = (e, t) => e && e.enabled === !0 && [t, "both"].includes(e.type || "both"), vn = () => new Date(Date.now() + 6 * 36e5).toISOString().slice(0, 10), Ks = () => vn().slice(0, 7), z = (e) => Number.isFinite(Number(e)) ? Number(e) : 0;
  pt.depositPick = Tt({ region: St }, async (e) => {
    b.authUid(e);
    let t = e.data || {}, a = b.str(t.methodId, { max: 80, label: "Method" }), n = Number(t.amount);
    if (!Number.isFinite(n) || n <= 0 || n > 1e8) throw b.bad("Invalid amount.");
    let s = await O.doc(`paymentMethods/${a}`).get();
    if (!s.exists || !zs(s.data(), "deposit")) throw new V("failed-precondition", "This payment method is not available.");
    let o = await O.collection("paymentAccounts").where("methodId", "==", a).where("status", "==", "active").get(), i = (u) => ({ day: z(u.dailyLimit) - (u.usedTodayKey === vn() ? z(u.usedToday) : 0), month: z(u.monthlyLimit) - (u.usedMonthKey === Ks() ? z(u.usedMonth) : 0) }), d = o.docs.map((u) => ({ id: u.id, ...u.data() })).filter((u) => {
      let l = i(u);
      return l.day >= n && l.month >= n && Da.room(u) >= n;
    }).sort((u, l) => z(u.priority) - z(l.priority) || i(l).day - i(u).day || z(u.lastUsedAt) - z(l.lastUsedAt))[0];
    if (!d) return { account: null };
    let c = { id: d.id, methodId: d.methodId, accountType: d.accountType || "", accountName: d.accountName || "", holderName: d.holderName || "", accountNumber: d.accountNumber || "" };
    return d.bankName && (c.bankName = d.bankName, c.branch = d.branch || ""), { account: c };
  });
  pt.submitDeposit = Tt({ region: St }, async (e) => {
    let t = b.requireVerified(e), a = e.data || {}, n = b.str(a.methodId, { max: 80, label: "Method" }), s = a.accountId ? b.str(a.accountId, { max: 120, label: "Account" }) : "", o = b.amountOf(a.amount), i = b.str(a.trxId, { min: 4, max: 40, label: "Transaction ID", pattern: /^[A-Za-z0-9_-]+$/ }).toUpperCase(), r = typeof a.senderNumber == "string" ? a.senderNumber.trim().slice(0, 30) : "", d = typeof a.screenshotPath == "string" ? a.screenshotPath.trim().slice(0, 200) : "";
    if (d) {
      if (!d.startsWith(`deposits/${t}/`) || d.includes("..")) throw b.bad("Invalid screenshot path.");
      let k = Ea().helpers;
      if (k.configured() && a.store === "s3") await k.verifyImage(d);
      else {
        let N = lu.storage().bucket().file(d), [D] = await N.exists();
        if (!D) throw new V("failed-precondition", "Screenshot upload was not found. Please upload again.");
        let [M] = await N.getMetadata();
        if (!String(M.contentType || "").startsWith("image/")) throw b.bad("Screenshot must be an image.");
      }
    }
    let c = d && a.store === "s3" ? "s3" : "", l = (await b.siteSettings()).deposit || {}, m = z(l.min) || 1, f = z(l.max) || 1e7;
    if (o < m || o > f) throw b.bad(`Amount must be between ${m} and ${f}.`);
    if ((await O.collection("deposits").where("uid", "==", t).where("status", "==", "pending").count().get()).data().count >= 5) throw new V("resource-exhausted", "Too many pending deposits. Please wait for review.");
    let w = new Date(Date.now() + 6 * 36e5);
    w.setUTCHours(0, 0, 0, 0);
    let y = new Date(w.getTime() - 6 * 36e5), T = (await O.collection("deposits").where("uid", "==", t).where("createdAt", ">=", y).get()).docs.filter((k) => k.data().status !== "rejected").reduce((k, N) => k + z(N.data().amount), 0), g = (await O.doc(`users/${t}`).get()).data()?.dupTrx || {};
    if (g.blockedUntil && g.blockedUntil > Date.now()) throw new V("permission-denied", `Deposits are blocked until ${new Date(g.blockedUntil).toISOString().slice(0, 16).replace("T", " ")} UTC because of repeated duplicate transaction IDs.`);
    if ((await O.doc(`trxIndex/${n}_${i}`).get()).exists) {
      let k = g.lastAt && g.lastAt > Date.now() - 864e5 ? (g.count || 0) + 1 : 1, N = { "dupTrx.count": k, "dupTrx.lastAt": Date.now() };
      throw k >= 2 && (N["dupTrx.blockedUntil"] = Date.now() + 864e5), await O.doc(`users/${t}`).update(N), await O.doc("stats/global").set({ duplicateAttempts: ft.increment(1) }, { merge: !0 }), b.audit(null, t, "duplicate_trx_attempt", { methodId: n, trxId: i, count: k }), new V("already-exists", k >= 2 ? "This transaction ID was already used. Deposits are blocked for 24 hours." : "This transaction ID was already used. Another attempt will block deposits for 24 hours.");
    }
    let A = O.collection("deposits").doc();
    return await O.runTransaction(async (k) => {
      let N = [k.get(O.doc(`paymentMethods/${n}`)), k.get(O.doc(`users/${t}`)), k.get(O.doc(`trxIndex/${n}_${i}`))];
      s && N.push(k.get(O.doc(`paymentAccounts/${s}`)));
      let [D, M, ee, me] = await Promise.all(N);
      b.assertActive(M.data());
      let Z = D.data();
      if (!D.exists || !zs(Z, "deposit")) throw b.bad("This payment method is not available.");
      if (Z.minAmount && o < Z.minAmount) throw b.bad(`Minimum for ${Z.name} is ${Z.minAmount}.`);
      if (Z.maxAmount && o > Z.maxAmount) throw b.bad(`Maximum for ${Z.name} is ${Z.maxAmount}.`);
      let fe = M.data().rg || {}, dt = fe.pendingLimitAt && fe.pendingLimitAt <= Date.now() ? z(fe.pendingLimit) : z(fe.dailyDepositLimit);
      if (dt > 0 && T + o > dt) throw new V("failed-precondition", `Your daily deposit limit is ${dt}. Remaining today: ${Math.max(0, b.round2(dt - T))}.`);
      if (ee.exists) throw new V("already-exists", "This transaction ID has already been submitted.");
      let en = Z.accountNumber || "", tn = "", us = "", Uo = "";
      if (s) {
        let pe = me && me.exists ? me.data() : null;
        if (!pe || pe.status !== "active" || pe.methodId !== n) throw new V("failed-precondition", "This payment account is no longer available. Please choose again.");
        let Bo = pe.usedTodayKey === vn() ? z(pe.usedToday) : 0, Po = pe.usedMonthKey === Ks() ? z(pe.usedMonth) : 0;
        if (Bo + o > z(pe.dailyLimit) || Po + o > z(pe.monthlyLimit)) throw new V("failed-precondition", "This account reached its limit. Please choose again.");
        let Lc = Da.cycleOn(pe) ? { cycleReserved: b.round2(z(pe.cycleReserved) + o) } : {};
        if (Da.cycleOn(pe) && o > Da.room(pe)) throw new V("failed-precondition", "This payment number has reached its limit. Please try again shortly.");
        k.update(me.ref, {
          usedToday: b.round2(Bo + o),
          usedTodayKey: vn(),
          usedMonth: b.round2(Po + o),
          usedMonthKey: Ks(),
          totalDeposits: ft.increment(1),
          totalCollected: ft.increment(o),
          lastUsedAt: Date.now(),
          ...Lc
        }), en = pe.accountNumber || "", tn = pe.holderName || "", us = pe.bankName || "", Uo = pe.branch || "";
      }
      k.set(O.doc(`trxIndex/${n}_${i}`), { uid: t, depositId: A.id }), k.set(A, {
        uid: t,
        username: M.data().username,
        methodId: n,
        methodName: Z.name,
        accountId: s,
        accountNumber: en,
        holderName: tn,
        ...us ? { bankName: us, branch: Uo } : {},
        amount: o,
        trxId: i,
        senderNumber: r,
        screenshotPath: d,
        screenshotStore: c,
        status: "pending",
        note: "",
        createdAt: ft.serverTimestamp(),
        reviewedAt: null,
        reviewedBy: null
      }), b.notify(k, t, "Deposit submitted", `${o} is waiting for approval.`, "deposit"), b.bumpStats(k, { pendingDeposits: 1 });
    }), await $n((k) => k.newDeposit(A.id)), { ok: !0, depositId: A.id };
  });
  pt.reviewDeposit = Tt({ region: St }, async (e) => {
    let t = b.requireRole(e, ["super", "finance"]), a = e.data || {}, n = b.str(a.depositId, { max: 80 }), s = a.action === "approve";
    if (!s && a.action !== "reject") throw b.bad("Invalid action.");
    let o = typeof a.note == "string" ? a.note.trim().slice(0, 300) : "", i = await b.siteSettings(), r = Number(i.referral?.depositCommissionPct) || 0, d = s ? await ia().prep(e) : null;
    try {
      await O.runTransaction(async (c) => {
        let u = O.doc(`deposits/${n}`), l = await c.get(u);
        if (!l.exists) throw new V("not-found", "Deposit not found.");
        let m = l.data();
        if (m.status !== "pending") throw new V("failed-precondition", `Already ${m.status}.`);
        let f = await ia().txCheck(c, d, t, m.amount), p = O.doc(`users/${m.uid}`), w = await c.get(p), y = null, h = null;
        s && r > 0 && w.data().referredBy && (y = await c.get(O.doc(`users/${w.data().referredBy}`)), h = await c.get(O.doc(`referrals/${m.uid}`))), m.accountId && await Da.rotateTx(c, m.methodId, { now: Date.now(), min: Math.max(1, z((i.deposit || {}).min) || 1), settle: { accountId: m.accountId, amount: m.amount, outcome: s ? "approve" : "release" } });
        let T = { status: s ? "approved" : "rejected", note: o, reviewedAt: ft.serverTimestamp(), reviewedBy: t, needsSuper: !1 };
        if (c.update(u, T), f && f(), s) {
          if (b.applyDelta(c, p, { main: m.amount }), b.ledger(c, { uid: m.uid, type: "deposit", direction: "in", amount: m.amount, bucket: "main", note: m.methodName, ref: n }), b.notify(c, m.uid, "Deposit approved", `${m.amount} has been added to your wallet.`, "deposit"), b.bumpStats(c, { totalDeposits: m.amount, depositCount: 1, pendingDeposits: -1 }), y && y.exists && y.data().status === "active") {
            let _ = b.round2(m.amount * r / 100);
            _ > 0 && (b.applyDelta(c, y.ref, { commission: _ }), b.ledger(c, { uid: y.id, type: "commission", direction: "in", amount: _, bucket: "commission", note: `Deposit by ${w.data().username}`, ref: n }), b.notify(c, y.id, "Referral commission", `+${_} from ${w.data().username}'s deposit.`, "referral"), h && h.exists && c.update(h.ref, { commissionTotal: ft.increment(_) }), b.bumpStats(c, { commissionPaid: _ }));
          }
        } else
          c.delete(O.doc(`trxIndex/${m.methodId}_${m.trxId}`)), b.notify(c, m.uid, "Deposit rejected", o || "Your deposit request was rejected.", "deposit"), b.bumpStats(c, { pendingDeposits: -1 });
        b.audit(c, t, s ? "deposit_approved" : "deposit_rejected", { depositId: n, amount: m.amount, uid: m.uid });
      });
    } catch (c) {
      throw await ia().markWaiting(c, `deposits/${n}`, t), c;
    }
    return await $n((c) => c.doneBy("dep", n, t, s)), { ok: !0 };
  });
  pt.markDepositProcessing = Tt({ region: St }, async (e) => {
    let t = b.requireRole(e, ["super", "finance"]), a = b.str((e.data || {}).depositId, { max: 80 });
    return await O.runTransaction(async (n) => {
      let s = O.doc(`deposits/${a}`), o = await n.get(s), i = o.exists ? o.data() : null;
      if (!i || i.status !== "pending") throw new V("failed-precondition", "Only a pending deposit can be marked processing.");
      i.stage !== "processing" && (n.update(s, { stage: "processing", processingAt: Date.now(), processingBy: t }), b.notify(n, i.uid, "Deposit processing", `Your deposit of ${i.amount} is being checked.`, "deposit"), b.audit(n, t, "deposit_processing", { depositId: a }));
    }), { ok: !0 };
  });
  pt.refundDeposit = Tt({ region: St }, async (e) => {
    let t = b.requireRole(e, ["super", "finance"]), a = e.data || {}, n = b.str(a.depositId, { max: 80 }), s = b.str(a.note, { min: 3, max: 300, label: "Reason" });
    return await O.runTransaction(async (o) => {
      let i = O.doc(`deposits/${n}`), r = await o.get(i), d = r.exists ? r.data() : null;
      if (!d || d.status !== "approved") throw new V("failed-precondition", "Only an approved deposit can be refunded.");
      let c = O.doc(`users/${d.uid}`), u = await o.get(c), l = z(u.data()?.balances?.main);
      if (l + 1e-9 < z(d.amount)) throw new V("failed-precondition", `The player's main wallet has only ${b.round2(l)} \u2014 they already used part of this deposit.`);
      o.update(i, { status: "refunded", refundNote: s, refundedAt: ft.serverTimestamp(), refundedBy: t }), b.applyDelta(o, c, { main: -z(d.amount) }), b.ledger(o, { uid: d.uid, type: "deposit_refund", direction: "out", amount: d.amount, bucket: "main", note: s, ref: n }), b.notify(o, d.uid, "Deposit refunded", `${d.amount} was returned to you. ${s}`, "deposit"), b.bumpStats(o, { totalDeposits: -z(d.amount), depositCount: -1, depositsRefunded: z(d.amount) }), b.audit(o, t, "deposit_refunded", { depositId: n, amount: d.amount, uid: d.uid, note: s });
    }), { ok: !0 };
  });
  var Sn = Ws();
  pt.requestWithdraw = Tt({ region: St }, async (e) => {
    let t = b.requireVerified(e), a = e.data || {}, n = b.str(a.methodId, { max: 80, label: "Method" }), s = a.bucket ? b.str(a.bucket, { max: 20, label: "Wallet" }) : "auto", o = b.amountOf(a.amount), i = b.str(a.accountNumber, { min: 6, max: 34, label: "Account number", pattern: /^[0-9A-Za-z+\- ]+$/ }), r = typeof a.holderName == "string" ? a.holderName.trim().slice(0, 60) : "", d = typeof a.bankName == "string" ? a.bankName.trim().slice(0, 60) : "", c = typeof a.branch == "string" ? a.branch.trim().slice(0, 60) : "", u = await b.siteSettings(), l = Sn.withdrawSettings(u);
    if (!l.enabled) throw new V("failed-precondition", l.notice || "Withdrawals are paused right now. Please try again later.");
    let m = l.allowedBuckets;
    if (s !== "auto" && !m.includes(s)) throw b.bad("This wallet cannot be withdrawn from.");
    let f = b.round2(o * l.feePct / 100 + l.feeFlat);
    if (f >= o) throw b.bad("Amount is too small after fees.");
    if ((await O.collection("withdrawals").where("uid", "==", t).where("status", "==", "pending").count().get()).data().count >= l.maxPending) throw new V("resource-exhausted", `You already have ${l.maxPending} pending withdrawal(s). Please wait until they are processed.`);
    if (l.dailyLimit > 0 || l.dailyCount > 0) {
      let h = (await O.collection("withdrawals").where("uid", "==", t).where("createdAt", ">=", Sn.startOfDhakaDay()).get()).docs.filter((_) => _.data().status !== "rejected"), T = h.reduce((_, g) => _ + Sn.n0(g.data().amount), 0);
      if (l.dailyCount > 0 && h.length >= l.dailyCount) throw new V("failed-precondition", `Daily limit reached: ${l.dailyCount} withdrawal(s) per day. Try again tomorrow.`);
      if (l.dailyLimit > 0 && T + o > l.dailyLimit) throw new V("failed-precondition", `Daily withdraw limit is ${l.dailyLimit}. You can withdraw ${Math.max(0, b.round2(l.dailyLimit - T))} more today.`);
    }
    let w = O.collection("withdrawals").doc();
    return await O.runTransaction(async (y) => {
      let h = O.doc(`users/${t}/private/wdCards`), [T, _, g] = await Promise.all([y.get(O.doc(`paymentMethods/${n}`)), y.get(O.doc(`users/${t}`)), y.get(h)]);
      b.assertActive(_.data());
      let A = T.data();
      if (!T.exists || !zs(A, "withdraw")) throw b.bad("This withdraw method is not available.");
      let k = g.exists && Array.isArray(g.data().list) ? g.data().list : [], N = k.find((fe) => fe.methodId === n);
      if (N && A.cardLock === !0 && String(N.accountNumber).replace(/\s+/g, "") !== String(i).replace(/\s+/g, ""))
        throw new V("failed-precondition", '\u098F\u0987 \u09AE\u09C7\u09A5\u09A1\u09C7 \u0986\u09AA\u09A8\u09BE\u09B0 \u09B8\u09C7\u09AD \u0995\u09B0\u09BE \u0995\u09BE\u09B0\u09CD\u09A1 \u0986\u099B\u09C7\u0964 \u0985\u09A8\u09CD\u09AF \u09A8\u09AE\u09CD\u09AC\u09B0\u09C7 \u09A4\u09C1\u09B2\u09A4\u09C7 \u0995\u09BE\u09B0\u09CD\u09A1 \u09A5\u09C7\u0995\u09C7 "\u09A8\u09AE\u09CD\u09AC\u09B0 \u09AC\u09A6\u09B2\u09BE\u09A8" \u09AC\u09CD\u09AF\u09AC\u09B9\u09BE\u09B0 \u0995\u09B0\u09C1\u09A8\u0964 (Use the saved card or change its number.)');
      if (!N && k.length < 6 && y.set(h, { list: [...k, { methodId: n, accountNumber: i, holderName: r, ...d ? { bankName: d, branch: c } : {}, savedAt: Date.now() }], updatedAt: Date.now() }), A.kind === "bank" && (d.length < 2 || c.length < 2 || r.length < 2)) throw b.bad("Bank name, branch and account holder name are required for a bank withdrawal.");
      let D = Math.max(l.min || 0, A.withdrawMin || 0), M = Math.min(l.max || 1 / 0, A.withdrawMax || 1 / 0);
      if (o < D || o > M) throw b.bad(`Amount must be between ${D} and ${M === 1 / 0 ? "\u221E" : M}.`);
      let ee = s === "auto" ? m : [s], me = b.planDebit(_.data().balances, o, ee), Z = {};
      for (let [fe, dt] of Object.entries(me)) Z[fe] = -dt;
      b.applyDelta(y, _.ref, Z), b.ledger(y, { uid: t, type: "withdraw_hold", direction: "out", amount: o, bucket: Object.keys(me)[0], note: A.name, ref: w.id }), b.notify(y, t, "Withdrawal requested", `${o} is waiting for approval (you receive ${b.round2(o - f)}).`, "withdraw"), y.set(w, {
        uid: t,
        username: _.data().username,
        methodId: n,
        methodName: A.name,
        bucket: Object.keys(me)[0],
        plan: me,
        holderName: r,
        accountNumber: i,
        ...d ? { bankName: d, branch: c } : {},
        amount: o,
        fee: f,
        net: b.round2(o - f),
        status: "pending",
        stage: "new",
        note: "",
        createdAt: ft.serverTimestamp(),
        reviewedAt: null,
        reviewedBy: null
      }), b.bumpStats(y, { pendingWithdrawals: 1 });
    }), await $n((y) => y.newWithdraw(w.id)), { ok: !0, withdrawalId: w.id, fee: f, net: b.round2(o - f) };
  });
  pt.reviewWithdrawal = Tt({ region: St }, async (e) => {
    let t = b.requireRole(e, ["super", "finance"]), a = e.data || {}, n = b.str(a.withdrawalId, { max: 80 }), s = a.action === "approve";
    if (!s && a.action !== "reject") throw b.bad("Invalid action.");
    let o = typeof a.note == "string" ? a.note.trim().slice(0, 300) : "", i = s ? await ia().prep(e) : null;
    try {
      await O.runTransaction(async (r) => {
        let d = O.doc(`withdrawals/${n}`), c = await r.get(d);
        if (!c.exists) throw new V("not-found", "Withdrawal not found.");
        let u = c.data();
        if (u.status !== "pending") throw new V("failed-precondition", `Already ${u.status}.`);
        let l = s && !u.assignedTo && u.stage !== "paid_review" ? await ia().txCheck(r, i, t, u.amount) : null;
        if (u.stage === "paid_review") throw new V("failed-precondition", "An agent already paid this. Review it in Payout Review.");
        if (u.assignedTo && s) throw new V("failed-precondition", "This request is assigned to a payout agent. Unassign it first.");
        u.assignedTo && r.update(O.doc(`payoutAgents/${u.assignedTo}`), { openCount: ft.increment(-1) }), Sn.finalize(r, d, u, s, t, o), l && l(), b.audit(r, t, s ? "withdraw_approved" : "withdraw_rejected", { withdrawalId: n, amount: u.amount, uid: u.uid });
      });
    } catch (r) {
      throw await ia().markWaiting(r, `withdrawals/${n}`, t), r;
    }
    return await $n((r) => r.doneBy("wd", n, t, s)), { ok: !0 };
  });
  pt.saveWithdrawSettings = Tt({ region: St }, async (e) => {
    let t = b.requireRole(e, ["super", "finance"]), a = e.data || {}, n = (d, c, u, l) => {
      let m = Number(d);
      if (!Number.isFinite(m) || m < c || m > u) throw b.bad(`${l} must be between ${c} and ${u}.`);
      return b.round2(m);
    }, s = {
      enabled: a.enabled !== !1,
      min: n(a.min ?? 0, 0, 1e7, "Minimum"),
      max: n(a.max ?? 0, 0, 1e8, "Maximum"),
      feePct: n(a.feePct ?? 0, 0, 50, "Fee %"),
      feeFlat: n(a.feeFlat ?? 0, 0, 1e5, "Flat fee"),
      dailyLimit: n(a.dailyLimit ?? 0, 0, 1e8, "Daily limit"),
      dailyCount: Math.floor(n(a.dailyCount ?? 0, 0, 100, "Withdrawals per day")),
      maxPending: Math.floor(n(a.maxPending ?? 3, 1, 20, "Pending at once")),
      processingText: typeof a.processingText == "string" ? a.processingText.trim().slice(0, 80) : "",
      notice: typeof a.notice == "string" ? a.notice.trim().slice(0, 200) : ""
    };
    if (s.max > 0 && s.min > s.max) throw b.bad("Minimum cannot be bigger than maximum.");
    let o = Array.isArray(a.allowedBuckets) ? a.allowedBuckets.filter((d) => ["main", "winning", "referral", "commission"].includes(d)) : null;
    if (o) {
      if (!o.length) throw b.bad("Pick at least one wallet.");
      s.allowedBuckets = o;
    }
    let i = O.doc("settings/site"), r = (await i.get()).data() || {};
    return await i.set({ withdraw: { ...r.withdraw || {}, ...s } }, { merge: !0 }), b.audit(null, t, "withdraw_settings", s), { ok: !0, withdraw: { ...r.withdraw || {}, ...s } };
  });
});

// supa/shims/functions-firestore.js
var tr = C((_m, er) => {
  "use strict";
  er.exports = { onDocumentCreated: (e, t) => {
    let a = typeof e == "function" ? e : t;
    return a.__kind = "trigger", a;
  } };
});

// src/admin.js
var ar = C((ra) => {
  "use strict";
  var { onCall: Cn } = Q(), { onDocumentCreated: fu } = tr(), x = H(), { db: We, admin: Gt, FieldValue: pu, HttpsError: Ma, REGION: Ra } = x, Nn = () => bt().__ctl;
  ra.adminAdjustBalance = Cn({ region: Ra }, async (e) => {
    let t = x.requireRole(e, ["super", "finance"]), a = e.data || {}, n = x.str(a.uid, { max: 128 }), s = x.str(a.bucket, { max: 20 });
    if (!x.BUCKETS.includes(s)) throw x.bad("Invalid wallet.");
    let o = x.amountOf(Math.abs(Number(a.delta)), { min: 0.01, max: 1e7, label: "Amount" }) * (Number(a.delta) < 0 ? -1 : 1), i = x.str(a.reason, { min: 3, max: 200, label: "Reason" }), r = o > 0 ? await Nn().prep(e) : null;
    if (r && !r.credit) throw new Ma("permission-denied", "\u0993\u09AF\u09BC\u09BE\u09B2\u09C7\u099F\u09C7 \u099F\u09BE\u0995\u09BE \u09AF\u09CB\u0997 \u0995\u09B0\u09BE\u09B0 \u0985\u09A8\u09C1\u09AE\u09A4\u09BF Super Admin \u09AC\u09A8\u09CD\u09A7 \u09B0\u09C7\u0996\u09C7\u099B\u09C7\u09A8\u0964");
    return await We.runTransaction(async (d) => {
      let c = We.doc(`users/${n}`), u = await d.get(c), l = r ? await Nn().txCheck(d, r, t, o) : null;
      if (l && l(), !u.exists) throw new Ma("not-found", "User not found.");
      if (x.round2((u.data().balances?.[s] || 0) + o) < 0) throw x.bad("Balance cannot go below zero.");
      x.applyDelta(d, c, { [s]: o }), x.ledger(d, { uid: n, type: "admin_adjust", direction: o > 0 ? "in" : "out", amount: Math.abs(o), bucket: s, note: i }), x.notify(d, n, "Balance updated", `${o > 0 ? "+" : ""}${o} (${i})`, "info"), x.audit(d, t, "balance_adjust", { uid: n, bucket: s, delta: o, reason: i });
    }), { ok: !0 };
  });
  ra.setUserStatus = Cn({ region: Ra }, async (e) => {
    let t = x.requireRole(e, ["super", "support"]), a = e.data || {}, n = x.str(a.uid, { max: 128 }), s = a.banned === !0, o = typeof a.reason == "string" ? a.reason.trim().slice(0, 200) : "";
    if ((await Gt.auth().getUser(n)).customClaims?.admin) throw new Ma("permission-denied", "Staff accounts cannot be banned here.");
    return await We.doc(`users/${n}`).update({ status: s ? "banned" : "active", banReason: s ? o : "" }), await Gt.auth().updateUser(n, { disabled: s }), s && await Gt.auth().revokeRefreshTokens(n), x.audit(null, t, s ? "user_banned" : "user_unbanned", { uid: n, reason: o }), { ok: !0 };
  });
  ra.setStaffRole = Cn({ region: Ra }, async (e) => {
    let t = await Nn().requireOwner(e), a = e.data || {}, n = await Gt.auth().getUserByEmail(x.str(a.email, { max: 200, label: "Email" })), s = a.role === null ? null : x.str(a.role, { max: 20 });
    if (s && !x.STAFF_ROLES.includes(s)) throw x.bad("Invalid role.");
    let o = await Nn().ownerUid();
    if (o && n.uid === o && s !== "super") throw new Ma("permission-denied", "\u09B8\u09BE\u0987\u099F\u09C7\u09B0 \u09AE\u09BE\u09B2\u09BF\u0995\u09C7\u09B0 (Super Admin) \u09B0\u09CB\u09B2 \u09AC\u09A6\u09B2\u09BE\u09A8\u09CB \u09AF\u09BE\u09AC\u09C7 \u09A8\u09BE\u0964");
    if (o && s === "super" && n.uid !== o) throw new Ma("permission-denied", "Super Admin \u09B6\u09C1\u09A7\u09C1 \u098F\u0995\u099C\u09A8 \u2014 \u09B8\u09BE\u0987\u099F\u09C7\u09B0 \u09AE\u09BE\u09B2\u09BF\u0995\u0964 \u0985\u09A8\u09CD\u09AF \u0995\u09BE\u0989\u0995\u09C7 Super Admin \u0995\u09B0\u09BE \u09AF\u09BE\u09AC\u09C7 \u09A8\u09BE\u0964");
    if (n.uid === t && s !== "super") throw x.bad("You cannot demote yourself.");
    let i = Aa(), r = s === "staff" ? [...new Set((Array.isArray(a.apps) ? a.apps : []).filter((u) => i.KEYS.includes(u)))] : null;
    if (s === "staff" && !r.length) throw x.bad("\u0985\u09A8\u09CD\u09A4\u09A4 \u098F\u0995\u099F\u09BE \u0985\u09CD\u09AF\u09BE\u09AA \u09AC\u09C7\u099B\u09C7 \u09A8\u09BF\u09A8\u0964");
    if (s === "staff" && n.uid === t) throw x.bad("You cannot demote yourself.");
    await Gt.auth().setCustomUserClaims(n.uid, s === "staff" ? { admin: !0, role: s, lim: r } : s ? { admin: !0, role: s } : { admin: !1, role: null }), await Gt.auth().revokeRefreshTokens(n.uid), await We.doc(`users/${n.uid}`).set({ role: s || "user", staffApps: r || [] }, { merge: !0 });
    let d = We.doc(`payoutAgents/${n.uid}`), c = await d.get();
    if (s === "payout") {
      let u = (await We.doc(`users/${n.uid}`).get()).data() || {};
      await d.set(c.exists ? { active: !0, name: u.name || n.displayName || "", email: n.email } : { active: !0, name: u.name || n.displayName || "", email: n.email, methods: [], floatGiven: 0, floatReturned: 0, paidTotal: 0, paidCount: 0, reviewTotal: 0, reviewCount: 0, openCount: 0, createdAt: Date.now() }, { merge: !0 });
    } else c.exists && await d.set({ active: !1 }, { merge: !0 });
    return x.audit(null, t, "staff_role", { uid: n.uid, role: s, apps: r }), { ok: !0 };
  });
  ra.adminNotify = Cn({ region: Ra, timeoutSeconds: 300 }, async (e) => {
    let t = x.requireRole(e, ["super", "support"]), a = e.data || {}, n = x.str(a.title, { max: 80, label: "Title" }), s = x.str(a.body, { max: 400, label: "Message" }), o = (r) => ({ ref: We.collection("users").doc(r).collection("notifications").doc(), data: { title: n, body: s, type: "announcement", read: !1, createdAt: pu.serverTimestamp() } }), i = 0;
    if (a.uid) {
      let r = o(String(a.uid));
      await r.ref.set(r.data), i = 1;
    } else {
      let r = null;
      for (; ; ) {
        let d = We.collection("users").where("status", "==", "active").orderBy("__name__").limit(400);
        r && (d = d.startAfter(r));
        let c = await d.get();
        if (c.empty) break;
        let u = We.batch();
        c.docs.forEach((l) => {
          let m = o(l.id);
          u.set(m.ref, m.data);
        }), await u.commit(), i += c.size, r = c.docs[c.docs.length - 1];
      }
    }
    return x.audit(null, t, "notify", { title: n, recipients: i }), { ok: !0, recipients: i };
  });
  ra.pushOnNotification = fu({ document: "users/{uid}/notifications/{nid}", region: Ra }, async (e) => {
    let t = e.data?.data();
    if (!t) return;
    let n = (await We.collection("users").doc(e.params.uid).collection("devices").get()).docs.map((i) => i.id);
    if (!n.length) return;
    let s = await Gt.messaging().sendEachForMulticast({ tokens: n, notification: { title: t.title, body: t.body } }), o = [];
    s.responses.forEach((i, r) => {
      !i.success && /registration-token-not-registered|invalid-registration-token/.test(i.error?.code || "") && o.push(n[r]);
    }), await Promise.all(o.map((i) => We.doc(`users/${e.params.uid}/devices/${i}`).delete()));
  });
});

// src/math.js
var ir = C((Sm, or) => {
  "use strict";
  var nr = ve("crypto"), Vs = {
    rtp: 0.96,
    plinko: { enabled: !0, minBet: 10, maxBet: 1e4, rows: [8, 10, 12, 14, 16], maxMultiplier: 1e3 },
    wheel: {
      enabled: !0,
      minBet: 10,
      maxBet: 1e4,
      segments: [
        { label: "0x", mult: 0, weight: 26 },
        { label: "0.5x", mult: 0.5, weight: 25 },
        { label: "1x", mult: 1, weight: 20 },
        { label: "1.5x", mult: 1.5, weight: 14 },
        { label: "2x", mult: 2, weight: 9 },
        { label: "3x", mult: 3, weight: 4 },
        { label: "5x", mult: 5, weight: 1.5 },
        { label: "10x", mult: 10, weight: 0.5 }
      ]
    },
    rocket: { enabled: !0, minBet: 10, maxBet: 1e4, growth: 12e-5, maxMultiplier: 1e3 }
  }, wu = 0.99, Ys = () => nr.randomInt(0, 2 ** 32) / 2 ** 32;
  function Js(e) {
    let t = [], a = 1;
    for (let n = 0; n <= e; n++)
      t.push(a / 2 ** e), a = a * (e - n) / (n + 1);
    return t;
  }
  var hu = { low: { base: 1, spread: 4, e: 2 }, medium: { base: 0.4, spread: 30, e: 3 }, high: { base: 0.15, spread: 300, e: 4.5 } };
  function sr(e, t, a, n = 1e3) {
    let s = hu[t];
    if (!s) throw new Error("bad risk");
    let o = Js(e), i = o.map((d, c) => s.base + Math.pow(Math.abs(c - e / 2) / (e / 2), s.e) * s.spread), r = i.reduce((d, c, u) => d + c * o[u], 0);
    return i.map((d) => Math.min(n, Math.round(d * a / r * 100) / 100));
  }
  function gu(e, t, a, n) {
    let s = sr(e, t, a, n), o = Js(e);
    return s.reduce((i, r, d) => i + r * o[d], 0);
  }
  function yu(e) {
    let t = [];
    for (let a = 0; a < e; a++) t.push(nr.randomInt(0, 2));
    return { path: t, slot: t.reduce((a, n) => a + n, 0) };
  }
  function bu(e) {
    let t = e.reduce((a, n) => a + n.weight, 0);
    return e.reduce((a, n) => a + n.mult * n.weight, 0) / t;
  }
  function Au(e) {
    let t = e.reduce((n, s) => n + s.weight, 0), a = Ys() * t;
    for (let n = 0; n < e.length; n++)
      if (a -= e[n].weight, a < 0) return n;
    return e.length - 1;
  }
  function ku(e, t = 1e3) {
    let a = Ys();
    return Math.min(t, Math.max(1, Math.floor(100 * e / (1 - a)) / 100));
  }
  var _u = (e, t) => Math.floor(Math.exp(t * e) * 100) / 100, Tu = (e, t) => Math.log(e) / t;
  function Su(e = {}) {
    let t = { ...Vs, ...e };
    for (let a of ["plinko", "wheel", "rocket"]) t[a] = { ...Vs[a], ...e[a] || {} };
    return t;
  }
  or.exports = {
    DEFAULTS: Vs,
    MAX_RTP: wu,
    binomProbs: Js,
    plinkoTable: sr,
    plinkoRtp: gu,
    plinkoDrop: yu,
    wheelRtp: bu,
    wheelSpin: Au,
    rocketCrashPoint: ku,
    rocketMultiplierAt: _u,
    rocketCrashTimeMs: Tu,
    mergeConfig: Su,
    randFloat: Ys
  };
});

// src/games.js
var cr = C((Ht) => {
  "use strict";
  var { onCall: ca } = Q(), j = H(), Ke = ir(), { db: de, FieldValue: Xs, HttpsError: In, REGION: da } = j;
  async function En() {
    let e = await de.doc("settings/games").get();
    return Ke.mergeConfig(e.exists ? e.data() : {});
  }
  function Zs(e, t, a) {
    let n = e[t];
    if (!n.enabled) throw new In("failed-precondition", "This game is currently disabled.");
    if (e.rtp > Ke.MAX_RTP) throw new In("failed-precondition", "Game configuration is invalid.");
    if (a < n.minBet || a > n.maxBet) throw j.bad(`Bet must be between ${n.minBet} and ${n.maxBet}.`);
  }
  function Qs(e, t, a, n, s, o, i) {
    let r = j.planDebit(a.balances, s, ["main", "winning"]), d = {};
    for (let [c, u] of Object.entries(r)) d[c] = -u;
    j.applyDelta(e, t, d), j.ledger(e, { uid: n, type: "bet", direction: "out", amount: s, bucket: Object.keys(r)[0], note: o, ref: i }), j.bumpStats(e, { betVolume: s });
  }
  function eo(e, t, a, n, s, o) {
    n <= 0 || (j.applyDelta(e, t, { winning: n }), j.ledger(e, { uid: a, type: "win", direction: "in", amount: n, bucket: "winning", note: s, ref: o }), j.bumpStats(e, { winPayout: n }));
  }
  Ht.getGameConfig = ca({ region: da }, async (e) => {
    j.authUid(e);
    let t = await En(), a = {};
    for (let n of t.plinko.rows) {
      a[n] = {};
      for (let s of ["low", "medium", "high"]) a[n][s] = Ke.plinkoTable(n, s, t.rtp, t.plinko.maxMultiplier);
    }
    return { rtp: t.rtp, plinko: { ...t.plinko, tables: a }, wheel: t.wheel, rocket: t.rocket };
  });
  Ht.playPlinko = ca({ region: da }, async (e) => {
    let t = j.requireVerified(e), a = e.data || {}, n = await En(), s = j.amountOf(a.bet, { label: "Bet" });
    Zs(n, "plinko", s);
    let o = Number(a.rows), i = String(a.risk);
    if (!n.plinko.rows.includes(o) || !["low", "medium", "high"].includes(i)) throw j.bad("Invalid Plinko settings.");
    let r = Ke.plinkoTable(o, i, n.rtp, n.plinko.maxMultiplier), d = Ke.plinkoDrop(o), c = r[d.slot], u = j.round2(s * c), l = de.collection("gameHistory").doc();
    return await de.runTransaction(async (m) => {
      let f = de.doc(`users/${t}`), p = await m.get(f);
      j.assertActive(p.data()), Qs(m, f, p.data(), t, s, "plinko", l.id), eo(m, f, t, u, "plinko", l.id), m.set(l, { uid: t, game: "plinko", bet: s, payout: u, multiplier: c, status: "settled", detail: { rows: o, risk: i, path: d.path, slot: d.slot }, at: Xs.serverTimestamp() });
    }), { path: d.path, slot: d.slot, multiplier: c, payout: u, historyId: l.id };
  });
  Ht.playWheel = ca({ region: da }, async (e) => {
    let t = j.requireVerified(e), a = e.data || {}, n = await En(), s = j.amountOf(a.bet, { label: "Bet" });
    Zs(n, "wheel", s);
    let o = n.wheel.segments;
    if (!Array.isArray(o) || o.length < 2 || Ke.wheelRtp(o) > Ke.MAX_RTP) throw new In("failed-precondition", "Wheel configuration is invalid.");
    let i = Ke.wheelSpin(o), r = o[i].mult, d = j.round2(s * r), c = de.collection("gameHistory").doc();
    return await de.runTransaction(async (u) => {
      let l = de.doc(`users/${t}`), m = await u.get(l);
      j.assertActive(m.data()), Qs(u, l, m.data(), t, s, "wheel", c.id), eo(u, l, t, d, "wheel", c.id), u.set(c, { uid: t, game: "wheel", bet: s, payout: d, multiplier: r, status: "settled", detail: { segment: i, label: o[i].label }, at: Xs.serverTimestamp() });
    }), { segment: i, label: o[i].label, multiplier: r, payout: d, historyId: c.id };
  });
  Ht.rocketStart = ca({ region: da }, async (e) => {
    let t = j.requireVerified(e), a = e.data || {}, n = await En(), s = j.amountOf(a.bet, { label: "Bet" });
    Zs(n, "rocket", s);
    let o = Ke.rocketCrashPoint(n.rtp, n.rocket.maxMultiplier), i = de.collection("rocketRounds").doc().id, r = Date.now();
    return await de.runTransaction(async (d) => {
      let c = de.doc(`users/${t}`), u = await d.get(c);
      j.assertActive(u.data()), Qs(d, c, u.data(), t, s, "rocket", i), d.set(de.doc(`rocketRounds/${i}`), { uid: t, bet: s, startedAt: r, status: "running", growth: n.rocket.growth }), d.set(de.doc(`rocketSecrets/${i}`), { crash: o }), d.set(de.doc(`gameHistory/${i}`), { uid: t, game: "rocket", bet: s, payout: 0, multiplier: 0, status: "running", detail: {}, at: Xs.serverTimestamp() });
    }), { roundId: i, startedAt: r, growth: n.rocket.growth };
  });
  async function rr(e, t, a) {
    return de.runTransaction(async (n) => {
      let s = de.doc(`rocketRounds/${t}`), [o, i] = await Promise.all([n.get(s), n.get(de.doc(`rocketSecrets/${t}`))]);
      if (!o.exists || o.data().uid !== e) throw new In("not-found", "Round not found.");
      let r = o.data(), d = i.data().crash;
      if (r.status !== "running") return { status: r.status, crash: r.status === "running" ? void 0 : d, multiplier: r.cashedAt || null, payout: r.payout || 0 };
      let c = Date.now() - r.startedAt, u = Ke.rocketCrashTimeMs(d, r.growth), l = de.doc(`gameHistory/${t}`);
      if (c >= u)
        return n.update(s, { status: "crashed", payout: 0 }), n.update(l, { status: "settled", detail: { crash: d } }), { status: "crashed", crash: d, payout: 0 };
      let m = Ke.rocketMultiplierAt(c, r.growth);
      if (!a) return { status: "running", multiplier: m };
      let f = j.round2(r.bet * m);
      return eo(n, de.doc(`users/${e}`), e, f, "rocket", t), n.update(s, { status: "cashed", payout: f, cashedAt: m }), n.update(l, { status: "settled", payout: f, multiplier: m, detail: { crash: d } }), { status: "cashed", multiplier: m, payout: f, crash: d };
    });
  }
  Ht.rocketPoll = ca({ region: da }, (e) => rr(j.authUid(e), j.str((e.data || {}).roundId, { max: 80 }), !1));
  Ht.rocketCashout = ca({ region: da }, (e) => rr(j.requireVerified(e), j.str((e.data || {}).roundId, { max: 80 }), !0));
});

// src/engagement.js
var lr = C((Oa) => {
  "use strict";
  var $m = ve("crypto"), { onCall: Mn } = Q(), G = H(), { db: ke, FieldValue: Dn, HttpsError: nt, REGION: Rn } = G;
  Oa.buyLotteryTickets = Mn({ region: Rn }, async (e) => {
    await Qt().requireFeature("lottery");
    let t = G.requireVerified(e), a = e.data || {}, n = G.str(a.lotteryId, { max: 80 }), s = Math.floor(G.amountOf(a.qty, { min: 1, max: 50, label: "Quantity" })), o = [];
    return (await ke.doc(`lotteries/${n}`).get()).exists && await cn().ensureSeed(n), await ke.runTransaction(async (i) => {
      let r = ke.doc(`lotteries/${n}`), d = ke.doc(`users/${t}`), [c, u] = await Promise.all([i.get(r), i.get(d)]);
      G.assertActive(u.data());
      let l = c.data();
      if (!c.exists || l.status !== "open") throw new nt("failed-precondition", "This lottery is closed.");
      if (l.endsAt && l.endsAt.toMillis() <= Date.now()) throw new nt("failed-precondition", "This lottery has ended.");
      if ((l.sold || 0) + s > l.totalTickets) throw new nt("failed-precondition", "Not enough tickets left.");
      let m = u.data().rg?.excludedUntil;
      if ((m?.toMillis ? m.toMillis() : Number(m) || 0) > Date.now()) throw new nt("failed-precondition", "You are on a self-exclusion break.");
      if (Number(l.maxPerUser) > 0 && (await i.get(ke.collection("lotteryTickets").where("lotteryId", "==", n).where("uid", "==", t).count())).data().count + s > Number(l.maxPerUser))
        throw new nt("failed-precondition", `Maximum ${l.maxPerUser} tickets per player.`);
      let f = G.round2(l.price * s), p = G.planDebit(u.data().balances, f, ["main", "winning"]), w = {};
      for (let [y, h] of Object.entries(p)) w[y] = -h;
      G.applyDelta(i, d, w), G.ledger(i, { uid: t, type: "lottery", direction: "out", amount: f, bucket: Object.keys(p)[0], note: l.title, ref: n });
      for (let y = 1; y <= s; y++) {
        let h = (l.sold || 0) + y;
        o.push(h), i.set(ke.collection("lotteryTickets").doc(), { lotteryId: n, lotteryTitle: l.title, uid: t, number: h, price: l.price, status: "active", createdAt: Dn.serverTimestamp() });
      }
      i.update(r, { sold: Dn.increment(s) }), G.bumpStats(i, { lotterySales: f });
    }), { ok: !0, numbers: o };
  });
  Oa.adminDrawLottery = Mn({ region: Rn, timeoutSeconds: 120 }, async (e) => {
    let t = G.requireRole(e, ["super", "finance"]), a = G.str((e.data || {}).lotteryId, { max: 80 });
    return { ok: !0, winnerTicket: (await cn().drawLottery(a, t)).winnerTicket };
  });
  Oa.adminCancelLottery = Mn({ region: Rn, timeoutSeconds: 300 }, async (e) => {
    let t = G.requireRole(e, ["super", "finance"]), a = G.str((e.data || {}).lotteryId, { max: 80 });
    await ke.runTransaction(async (s) => {
      let o = await s.get(ke.doc(`lotteries/${a}`));
      if (!o.exists || !["open", "closed"].includes(o.data().status)) throw new nt("failed-precondition", "Lottery cannot be cancelled.");
      s.update(o.ref, { status: "cancelled" });
    });
    let n = 0;
    for (; ; ) {
      let s = await ke.collection("lotteryTickets").where("lotteryId", "==", a).where("status", "==", "active").limit(100).get();
      if (s.empty) break;
      let o = {};
      s.docs.forEach((i) => {
        (o[i.data().uid] ||= []).push(i);
      });
      for (let [i, r] of Object.entries(o))
        await ke.runTransaction(async (d) => {
          let u = (await d.getAll(...r.map((m) => m.ref))).filter((m) => m.data().status === "active");
          if (!u.length) return;
          let l = G.round2(u.reduce((m, f) => m + f.data().price, 0));
          G.applyDelta(d, ke.doc(`users/${i}`), { main: l }), G.ledger(d, { uid: i, type: "lottery_refund", direction: "in", amount: l, bucket: "main", note: "Lottery cancelled", ref: a }), G.notify(d, i, "Lottery cancelled", `${l} was refunded to your wallet.`, "lottery"), u.forEach((m) => d.update(m.ref, { status: "refunded" })), n += u.length;
        });
    }
    return G.audit(null, t, "lottery_cancelled", { lotteryId: a, refundedTickets: n }), { ok: !0, refundedTickets: n };
  });
  function ur(e, t) {
    let a = globalThis.crypto && globalThis.crypto.getRandomValues ? globalThis.crypto : ve("node:crypto").webcrypto, n = t - e + 1, s = new Uint32Array(1), o = Math.floor(4294967296 / n) * n, i;
    do
      a.getRandomValues(s), i = s[0];
    while (i >= o);
    return e + i % n;
  }
  function vu(e) {
    let t = e.reduce((n, s) => n + s.weight, 0), a = ur(1, t);
    for (let n = 0; n < e.length; n++)
      if (a -= e[n].weight, a <= 0) return n;
    return e.length - 1;
  }
  var $u = (e) => (Array.isArray(e) ? e : []).map((t) => ({ amount: Math.round(Number(t && t.amount)), weight: Math.round(Number(t && t.weight)) })).filter((t) => t.amount > 0 && t.amount <= 1e6 && t.weight > 0 && t.weight <= 1e5).slice(0, 12), dr = (e) => new Date(e + 6 * 36e5).toISOString().slice(0, 7);
  Oa.claimBonus = Mn({ region: Rn }, async (e) => {
    await Qt().requireFeature("bonus");
    let t = G.requireVerified(e), a = G.str((e.data || {}).bonusId, { max: 80 }), n = { once: 1 / 0, daily: 24 * 36e5, weekly: 168 * 36e5, monthly: 0 }, s = 0, o = -1;
    return await ke.runTransaction(async (i) => {
      let [r, d, c] = await Promise.all([i.get(ke.doc(`bonuses/${a}`)), i.get(ke.doc(`users/${t}`)), i.get(ke.doc(`bonusClaims/${t}_${a}`))]);
      G.assertActive(d.data());
      let u = r.data();
      if (!r.exists || !u.enabled) throw new nt("failed-precondition", "This bonus is not available.");
      let l = u.type in n ? u.type : "once";
      if (c.exists) {
        if (l === "once") throw new nt("already-exists", "You already claimed this bonus.");
        let f = c.data().lastClaimAt && c.data().lastClaimAt.toMillis ? c.data().lastClaimAt.toMillis() : Number(c.data().lastClaimMs) || 0;
        if (l === "monthly") {
          if (dr(f) === dr(Date.now())) throw new nt("failed-precondition", "Already claimed this month. Available again next month.");
        } else {
          let p = f + n[l] - Date.now();
          if (p > 0) throw new nt("failed-precondition", `Available again in ${Math.ceil(p / 6e4)} min.`);
        }
      }
      let m = $u(u.prizes);
      u.kind === "lucky" && m.length ? (o = vu(m), s = m[o].amount) : u.kind === "random" && Number(u.maxAmount) > Number(u.amount) ? s = ur(Math.max(1, Math.round(u.amount)), Math.round(u.maxAmount)) : s = G.round2(u.amount), G.applyDelta(i, d.ref, { main: s }), G.ledger(i, { uid: t, type: "bonus", direction: "in", amount: s, bucket: "main", note: u.title, ref: a }), i.set(c.ref, { uid: t, bonusId: a, lastClaimAt: Dn.serverTimestamp(), lastClaimMs: Date.now(), lastAmount: s, count: Dn.increment(1) }, { merge: !0 }), G.bumpStats(i, { bonusPaid: s });
    }), { ok: !0, amount: s, prizeIndex: o };
  });
});

// src/ads.js
var fr = C((mr) => {
  "use strict";
  var { onCall: Nu } = Q(), ua = H(), { db: On, FieldValue: Un } = ua;
  mr.adEvent = Nu({ region: ua.REGION }, async (e) => {
    let t = ua.authUid(e), a = e.data || {}, n = ua.str(a.adId, { max: 80, label: "Ad" }), s = a.type === "click" ? "click" : a.type === "view" ? "view" : "";
    if (!s) throw ua.bad("Invalid event.");
    let o = await On.doc("settings/content").get();
    if (!(o.exists && Array.isArray(o.data().ads) ? o.data().ads : []).some((r) => r && r.id === n)) throw ua.bad("Unknown ad.");
    return await On.runTransaction(async (r) => {
      let d = On.doc(`adSeen/${n}_${t}`), c = await r.get(d), u = c.exists ? c.data() : {}, l = { updatedAt: Date.now() };
      s === "view" ? (l.views = Un.increment(1), u.viewedAt || (l.uniqueViews = Un.increment(1))) : (l.clicks = Un.increment(1), u.clickedAt || (l.uniqueClicks = Un.increment(1))), r.set(On.doc(`stats/ad_${n}`), l, { merge: !0 }), r.set(d, { uid: t, [s === "view" ? "viewedAt" : "clickedAt"]: Date.now() }, { merge: !0 });
    }), { ok: !0 };
  });
});

// supa/shims/firebase-admin-firestore.js
var wr = C((Im, pr) => {
  "use strict";
  var { AggregateField: Cu, FieldValue: Iu } = ba();
  pr.exports = { AggregateField: Cu, FieldValue: Iu };
});

// src/ag/errors.js
var la = C((Em, gr) => {
  "use strict";
  var Bn = {
    C10000: { msg: "Request succeeded", en: "Success", bn: "\u09B8\u09AB\u09B2 \u09B9\u09AF\u09BC\u09C7\u099B\u09C7" },
    C10001: { msg: "General failure within the underlying infrastructure", retry: !0, en: "The game server is busy. Please try again.", bn: "\u0997\u09C7\u09AE \u09B8\u09BE\u09B0\u09CD\u09AD\u09BE\u09B0 \u09AC\u09CD\u09AF\u09B8\u09CD\u09A4\u0964 \u098F\u0995\u099F\u09C1 \u09AA\u09B0\u09C7 \u0986\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09C1\u09A8\u0964" },
    C10002: { msg: "Invalid Request Parameters", en: "Invalid request.", bn: "\u0985\u09A8\u09C1\u09B0\u09CB\u09A7\u099F\u09BF \u09B8\u09A0\u09BF\u0995 \u09A8\u09AF\u09BC\u0964" },
    C10003: { msg: "Invalid HTTP Header", en: "Invalid request.", bn: "\u0985\u09A8\u09C1\u09B0\u09CB\u09A7\u099F\u09BF \u09B8\u09A0\u09BF\u0995 \u09A8\u09AF\u09BC\u0964" },
    C10004: { msg: "Invalid Signature", en: "Security check failed.", bn: "\u09A8\u09BF\u09B0\u09BE\u09AA\u09A4\u09CD\u09A4\u09BE \u09AF\u09BE\u099A\u09BE\u0987 \u09AC\u09CD\u09AF\u09B0\u09CD\u09A5 \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964" },
    C10005: { msg: "Invalid Signature (legacy)", en: "Security check failed.", bn: "\u09A8\u09BF\u09B0\u09BE\u09AA\u09A4\u09CD\u09A4\u09BE \u09AF\u09BE\u099A\u09BE\u0987 \u09AC\u09CD\u09AF\u09B0\u09CD\u09A5 \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964" },
    C20001: { msg: "Merchant Code Not Found", en: "Game service is not configured.", bn: "\u0997\u09C7\u09AE \u09B8\u09BE\u09B0\u09CD\u09AD\u09BF\u09B8 \u098F\u0996\u09A8\u09CB \u09B8\u09C7\u099F\u0986\u09AA \u09B9\u09AF\u09BC\u09A8\u09BF\u0964" },
    C40000: { msg: "Invalid Parameters", en: "Invalid request.", bn: "\u0985\u09A8\u09C1\u09B0\u09CB\u09A7\u099F\u09BF \u09B8\u09A0\u09BF\u0995 \u09A8\u09AF\u09BC\u0964" },
    G10001: { msg: "Game Service Error", retry: !0, en: "The game service had a problem. Please try again.", bn: "\u0997\u09C7\u09AE \u09B8\u09BE\u09B0\u09CD\u09AD\u09BF\u09B8\u09C7 \u09B8\u09AE\u09B8\u09CD\u09AF\u09BE \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964 \u0986\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09C1\u09A8\u0964" },
    G10002: { msg: "Error invoking game service", retry: !0, en: "The game service had a problem. Please try again.", bn: "\u0997\u09C7\u09AE \u09B8\u09BE\u09B0\u09CD\u09AD\u09BF\u09B8\u09C7 \u09B8\u09AE\u09B8\u09CD\u09AF\u09BE \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964 \u0986\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09C1\u09A8\u0964" },
    G20001: { msg: "Player is Empty", en: "Player account missing.", bn: "\u09AA\u09CD\u09B2\u09C7\u09AF\u09BC\u09BE\u09B0 \u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F \u09AA\u09BE\u0993\u09AF\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964" },
    G20002: { msg: "Game ID Not Found", en: "This game does not exist.", bn: "\u098F\u0987 \u0997\u09C7\u09AE\u099F\u09BF \u09AA\u09BE\u0993\u09AF\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964" },
    G20003: { msg: "Game Offline", en: "This game is offline.", bn: "\u098F\u0987 \u0997\u09C7\u09AE\u099F\u09BF \u098F\u0996\u09A8 \u09AC\u09A8\u09CD\u09A7 \u0986\u099B\u09C7\u0964" },
    G20004: { msg: "Sub-merchant disabled", en: "Games are temporarily unavailable.", bn: "\u0997\u09C7\u09AE \u09B8\u09BE\u09AE\u09AF\u09BC\u09BF\u0995\u09AD\u09BE\u09AC\u09C7 \u09AC\u09A8\u09CD\u09A7 \u0986\u099B\u09C7\u0964" },
    G20005: { msg: "Wallet does not exist", en: "Wallet not found for this currency.", bn: "\u098F\u0987 \u0995\u09BE\u09B0\u09C7\u09A8\u09CD\u09B8\u09BF\u09B0 \u0993\u09AF\u09BC\u09BE\u09B2\u09C7\u099F \u09AA\u09BE\u0993\u09AF\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964" },
    G20006: { msg: "Player does not exist", en: "Player account not found.", bn: "\u09AA\u09CD\u09B2\u09C7\u09AF\u09BC\u09BE\u09B0 \u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F \u09AA\u09BE\u0993\u09AF\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964" },
    G20007: { msg: "Sub-merchant does not exist", en: "Games are temporarily unavailable.", bn: "\u0997\u09C7\u09AE \u09B8\u09BE\u09AE\u09AF\u09BC\u09BF\u0995\u09AD\u09BE\u09AC\u09C7 \u09AC\u09A8\u09CD\u09A7 \u0986\u099B\u09C7\u0964" },
    G20008: { msg: "Balance query error", retry: !0, en: "Could not read your balance. Please try again.", bn: "\u09AC\u09CD\u09AF\u09BE\u09B2\u09C7\u09A8\u09CD\u09B8 \u09AA\u09A1\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964 \u0986\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09C1\u09A8\u0964" },
    G20009: { msg: "RTP out of range", en: "RTP value is outside the allowed range.", bn: "RTP \u09AE\u09BE\u09A8 \u0985\u09A8\u09C1\u09AE\u09CB\u09A6\u09BF\u09A4 \u09B8\u09C0\u09AE\u09BE\u09B0 \u09AC\u09BE\u0987\u09B0\u09C7\u0964" },
    G20010: { msg: "Game under maintenance", en: "This game is under maintenance.", bn: "\u098F\u0987 \u0997\u09C7\u09AE\u099F\u09BF\u09B0 \u09B0\u0995\u09CD\u09B7\u09A3\u09BE\u09AC\u09C7\u0995\u09CD\u09B7\u09A3 \u099A\u09B2\u099B\u09C7\u0964" },
    G20011: { msg: "Game category does not exist", en: "Category not found.", bn: "\u0995\u09CD\u09AF\u09BE\u099F\u09BE\u0997\u09B0\u09BF \u09AA\u09BE\u0993\u09AF\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964" },
    G20012: { msg: "Game category disabled", en: "This category is disabled.", bn: "\u098F\u0987 \u0995\u09CD\u09AF\u09BE\u099F\u09BE\u0997\u09B0\u09BF \u09AC\u09A8\u09CD\u09A7 \u0986\u099B\u09C7\u0964" },
    G20013: { msg: "Merchant info query failed", retry: !0, en: "Game service is busy. Please try again.", bn: "\u0997\u09C7\u09AE \u09B8\u09BE\u09B0\u09CD\u09AD\u09BF\u09B8 \u09AC\u09CD\u09AF\u09B8\u09CD\u09A4\u0964 \u0986\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09C1\u09A8\u0964" },
    G30001: { msg: "Session Expired", en: "Your game session expired. Please open the game again.", bn: "\u0997\u09C7\u09AE \u09B8\u09C7\u09B6\u09A8 \u09B6\u09C7\u09B7 \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964 \u0997\u09C7\u09AE\u099F\u09BF \u0986\u09AC\u09BE\u09B0 \u0996\u09C1\u09B2\u09C1\u09A8\u0964" },
    G30002: { msg: "Insufficient Merchant Balance", en: "Games are temporarily unavailable.", bn: "\u0997\u09C7\u09AE \u09B8\u09BE\u09AE\u09AF\u09BC\u09BF\u0995\u09AD\u09BE\u09AC\u09C7 \u09AC\u09A8\u09CD\u09A7 \u0986\u099B\u09C7\u0964" },
    G30003: { msg: "Insufficient Player Balance", en: "Insufficient balance.", bn: "\u09AA\u09B0\u09CD\u09AF\u09BE\u09AA\u09CD\u09A4 \u09AC\u09CD\u09AF\u09BE\u09B2\u09C7\u09A8\u09CD\u09B8 \u09A8\u09C7\u0987\u0964" },
    G30004: { msg: "Launch parameters do not exist", en: "Could not start the game.", bn: "\u0997\u09C7\u09AE \u099A\u09BE\u09B2\u09C1 \u0995\u09B0\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964" },
    G30005: { msg: "Monthly call quota exhausted", en: "Games are temporarily unavailable.", bn: "\u0997\u09C7\u09AE \u09B8\u09BE\u09AE\u09AF\u09BC\u09BF\u0995\u09AD\u09BE\u09AC\u09C7 \u09AC\u09A8\u09CD\u09A7 \u0986\u099B\u09C7\u0964" },
    G30006: { msg: "Merchant does not support this API mode", en: "Game service is misconfigured.", bn: "\u0997\u09C7\u09AE \u09B8\u09BE\u09B0\u09CD\u09AD\u09BF\u09B8 \u09B8\u09C7\u099F\u0986\u09AA\u09C7 \u09B8\u09AE\u09B8\u09CD\u09AF\u09BE\u0964" },
    G30007: { msg: "Player account does not exist", en: "Player account not found.", bn: "\u09AA\u09CD\u09B2\u09C7\u09AF\u09BC\u09BE\u09B0 \u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F \u09AA\u09BE\u0993\u09AF\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964" },
    G30008: { msg: "Player balance query error", retry: !0, en: "Could not read your balance. Please try again.", bn: "\u09AC\u09CD\u09AF\u09BE\u09B2\u09C7\u09A8\u09CD\u09B8 \u09AA\u09A1\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964 \u0986\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09C1\u09A8\u0964" },
    G30009: { msg: "Player balance insufficient", en: "Insufficient balance.", bn: "\u09AA\u09B0\u09CD\u09AF\u09BE\u09AA\u09CD\u09A4 \u09AC\u09CD\u09AF\u09BE\u09B2\u09C7\u09A8\u09CD\u09B8 \u09A8\u09C7\u0987\u0964" },
    G300010: { msg: "Player withdrawal failed", en: "Transfer failed.", bn: "\u099F\u09CD\u09B0\u09BE\u09A8\u09CD\u09B8\u09AB\u09BE\u09B0 \u09AC\u09CD\u09AF\u09B0\u09CD\u09A5 \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964" },
    G300011: { msg: "Player account creation failed", retry: !0, en: "Could not create your game account. Please try again.", bn: "\u0997\u09C7\u09AE \u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F \u09A4\u09C8\u09B0\u09BF \u0995\u09B0\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964 \u0986\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09C1\u09A8\u0964" },
    G300012: { msg: "Player deposit failed", en: "Transfer failed.", bn: "\u099F\u09CD\u09B0\u09BE\u09A8\u09CD\u09B8\u09AB\u09BE\u09B0 \u09AC\u09CD\u09AF\u09B0\u09CD\u09A5 \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964" },
    G300013: { msg: "Player bet failed", en: "Bet failed.", bn: "\u09AC\u09C7\u099F \u09AC\u09CD\u09AF\u09B0\u09CD\u09A5 \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964" },
    G300015: { msg: "Player full withdrawal failed", en: "Transfer failed.", bn: "\u099F\u09CD\u09B0\u09BE\u09A8\u09CD\u09B8\u09AB\u09BE\u09B0 \u09AC\u09CD\u09AF\u09B0\u09CD\u09A5 \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964" },
    G300016: { msg: "Merchant order already exists", en: "Duplicate request.", bn: "\u098F\u0995\u0987 \u0985\u09A8\u09C1\u09B0\u09CB\u09A7 \u0986\u0997\u09C7\u0987 \u098F\u09B8\u09C7\u099B\u09C7\u0964" },
    G300017: { msg: "No RTP information found", en: "No RTP setting found.", bn: "\u0995\u09CB\u09A8\u09CB RTP \u09B8\u09C7\u099F\u09BF\u0982 \u09AA\u09BE\u0993\u09AF\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964" },
    G40001: { msg: "Third-party Service Error", retry: !0, en: "The game provider had a problem. Please try again.", bn: "\u0997\u09C7\u09AE \u09AA\u09CD\u09B0\u09CB\u09AD\u09BE\u0987\u09A1\u09BE\u09B0\u09C7 \u09B8\u09AE\u09B8\u09CD\u09AF\u09BE \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964 \u0986\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09C1\u09A8\u0964" }
  }, hr = (e) => Bn[e] || { msg: "Unknown error", en: "Something went wrong. Please try again.", bn: "\u0995\u09BF\u099B\u09C1 \u098F\u0995\u099F\u09BE \u09B8\u09AE\u09B8\u09CD\u09AF\u09BE \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964 \u0986\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09C1\u09A8\u0964" }, Eu = (e) => !!(Bn[e] && Bn[e].retry), to = class extends Error {
    constructor(t, a = "") {
      super(`${t} ${hr(t).msg}${a ? ` \u2014 ${a}` : ""}`), this.code = t, this.detail = a;
    }
  };
  gr.exports = { CODES: Bn, info: hr, isRetryable: Eu, AgError: to };
});

// src/ag/config.js
var Ln = C((Dm, Ar) => {
  "use strict";
  var { db: yr } = H(), { AgError: Du } = la(), Mu = 30 * 1e3, Pn = null, ao = 0, br = {
    baseUrl: "",
    merchantCode: "",
    currencyCode: "BD_BDT",
    lang: "bn",
    subMerchantCode: "site",
    terminalType: "PHONE",
    siteUrl: "",
    env: "staging",
    timestampToleranceSec: 300,
    // callbacks older/newer than this are rejected
    verifyResponseSign: "auto",
    // auto = verify when the platform sends X-SIGN; strict = require it; off
    callbackIpWhitelist: [],
    // optional; empty = accept any IP (signature is still required)
    categoryMap: {}
  };
  async function Ru({ fresh: e = !1, requireSecret: t = !0 } = {}) {
    if (!e && Pn && Date.now() - ao < Mu) return Pn;
    let [a, n] = await Promise.all([yr.doc("adminConfig/gameApi").get(), yr.doc("adminPrivate/gameApi").get()]), s = { ...br, ...a.exists ? a.data() : {}, secretKey: n.exists ? String(n.data().secretKey || "") : "" };
    if (s.terminalType = s.terminalType === "PC" ? "PC" : "PHONE", Pn = s, ao = Date.now(), t && (!s.baseUrl || !s.merchantCode || !s.secretKey)) throw new Du("C20001", "Game API is not configured (base URL, merchant code, secret key).");
    return s;
  }
  function Ou() {
    Pn = null, ao = 0;
  }
  Ar.exports = { loadConfig: Ru, clearConfigCache: Ou, DEFAULTS: br };
});

// src/ag/sign.js
var oo = C((Mm, Sr) => {
  "use strict";
  var no = ve("crypto"), xn = "HmacSHA256", Uu = {
    merchant: "x-merchant-code",
    timestamp: "x-timestamp",
    nonce: "x-nonce",
    sign: "x-sign",
    signType: "x-content-processing-type"
  };
  function kr(e, t, a, n, s) {
    let o = s == null ? "" : Buffer.isBuffer(s) ? s.toString("utf8") : String(s);
    return String(e) + String(t) + String(a) + String(n) + o;
  }
  function so(e, t, a, n, s, o = xn) {
    if (!e) throw new Error("Secret key missing");
    return no.createHmac("sha256", Buffer.from(String(e), "utf8")).update(Buffer.from(kr(t, a, n, o, s), "utf8")).digest("hex");
  }
  function _r(e, t) {
    let a = String(e || "").toLowerCase(), n = String(t || "").toLowerCase();
    return !/^[0-9a-f]+$/.test(a) || a.length !== n.length ? !1 : no.timingSafeEqual(Buffer.from(a, "utf8"), Buffer.from(n, "utf8"));
  }
  function Bu(e, t, a, n, s, o, i = xn) {
    return _r(so(e, t, a, n, s, i), o);
  }
  var Tr = () => no.randomBytes(16).toString("hex");
  function Pu(e, t, a) {
    let n = Date.now().toString(), s = Tr();
    return {
      "X-MERCHANT-CODE": t,
      "X-TIMESTAMP": n,
      "X-NONCE": s,
      "X-SIGN": so(e, t, n, s, a),
      "X-CONTENT-PROCESSING-TYPE": xn
    };
  }
  function Lu(e, t) {
    if (!e) return "";
    if (typeof e.get == "function") return e.get(t) || "";
    let a = e[t] ?? e[t.toLowerCase()] ?? e[t.toUpperCase()];
    return Array.isArray(a) ? String(a[0]) : a == null ? "" : String(a);
  }
  Sr.exports = { SIGN_TYPE: xn, HEADERS: Uu, rawString: kr, sign: so, verify: Bu, safeEqualHex: _r, newNonce: Tr, signedHeaders: Pu, header: Lu };
});

// src/ag/client.js
var ro = C((Rm, Ir) => {
  "use strict";
  var xu = ve("crypto"), vt = oo(), vr = la(), { db: qu, FieldValue: ju } = H(), io = 12e3, Gu = [400, 1200, 2500], Hu = 30, $r = () => "TRACE_" + xu.randomBytes(10).toString("hex").toUpperCase(), ze = class extends Error {
    /** kind: timeout | network | http | badjson | badsign | provider */
    constructor(t, a, n = {}) {
      super(a), this.kind = t, Object.assign(this, n);
    }
  }, Nr = (e) => e instanceof ze && ["timeout", "network"].includes(e.kind) || e instanceof ze && e.kind === "http" && e.status >= 500 || e instanceof ze && e.kind === "provider" && vr.isRetryable(e.code), Fu = (e) => new Promise((t) => setTimeout(t, e)), Cr = (e) => e && e.success !== !1 && (e.code === "C10000" || e.code == null && e.success === !0);
  async function Wu(e, t, a, n) {
    let s = { "Content-Type": "application/json", ...vt.signedHeaders(e.secretKey, e.merchantCode, a) }, o = new AbortController(), i = setTimeout(() => o.abort(), io), r, d;
    try {
      r = await n(e.baseUrl.replace(/\/+$/, "") + t, { method: "POST", headers: s, body: a, signal: o.signal }), d = await r.text();
    } catch (m) {
      throw new ze(
        m.name === "AbortError" ? "timeout" : "network",
        m.name === "AbortError" ? `Provider timed out after ${io / 1e3}s` : `Could not reach provider: ${m.cause?.code || m.message}`
      );
    } finally {
      clearTimeout(i);
    }
    if (!r.ok) throw new ze("http", `Provider returned HTTP ${r.status}`, { status: r.status, body: String(d).slice(0, 300) });
    let c = vt.header(r.headers, "X-SIGN"), u = e.verifyResponseSign || "auto";
    if (u !== "off" && (c || u === "strict") && !(c && vt.verify(
      e.secretKey,
      vt.header(r.headers, "X-MERCHANT-CODE") || e.merchantCode,
      vt.header(r.headers, "X-TIMESTAMP"),
      vt.header(r.headers, "X-NONCE"),
      d,
      c,
      vt.header(r.headers, "X-CONTENT-PROCESSING-TYPE") || vt.SIGN_TYPE
    )))
      throw new ze("badsign", "Provider response signature is invalid");
    let l;
    try {
      l = JSON.parse(d);
    } catch {
      throw new ze("badjson", "Provider returned a non-JSON response", { body: String(d).slice(0, 300) });
    }
    if (!Cr(l)) throw new ze("provider", `${l.code || "ERROR"}: ${l.msg || vr.info(l.code).msg}`, { code: l.code || "C10001", providerMsg: l.msg });
    return l;
  }
  async function Ku(e, t, a = {}, n = {}) {
    let s = n.fetchImpl || fetch, o = n.retries ?? 2, i = { reqTraceId: $r(), ...a }, r = JSON.stringify(i), d = Date.now(), c = 0, u = null, l = null;
    for (; c <= o; c++)
      try {
        l = await Wu(e, t, r, s), u = null;
        break;
      } catch (m) {
        if (u = m, !Nr(m) || c === o) break;
        await Fu(Gu[c] || 2500);
      }
    if (n.log !== !1) {
      let m = {
        endpoint: t,
        reqTraceId: i.reqTraceId,
        attempts: Math.min(c + 1, o + 1),
        ok: !u,
        code: u ? u.code || u.kind : l.code,
        message: u ? u.message : "",
        latencyMs: Date.now() - d,
        request: r.slice(0, 2e3),
        at: ju.serverTimestamp(),
        expireAt: new Date(Date.now() + Hu * 864e5)
      };
      qu.collection("agApiLogs").add(m).catch(() => {
      });
    }
    if (u) throw u;
    return l;
  }
  Ir.exports = { call: Ku, trace: $r, ClientError: ze, isSuccess: Cr, transient: Nr, TIMEOUT_MS: io };
});

// src/ag/engine.js
var Gr = C((Om, jr) => {
  "use strict";
  var Ua = ve("crypto"), { AgError: q } = la(), F = (e) => Math.round((Number(e) + Number.EPSILON) * 100) / 100, Ba = (e) => F(Math.max(0, e)).toFixed(2), zu = /^[A-Za-z0-9_\-.]{1,128}$/, Mr = 10;
  function he(e, t, a = 128) {
    let n = e[t];
    if (n == null || String(n).trim() === "") throw new q(t === "playerId" ? "G20001" : "C10002", `${t} is required`);
    let s = String(n).trim();
    if (s.length > a) throw new q("C10002", `${t} too long`);
    return s;
  }
  function qn(e, t) {
    let a = e[t];
    if (a == null || a === "") throw new q("C10002", `${t} is required`);
    if (typeof a != "number" && !/^\d+(\.\d+)?$/.test(String(a).trim())) throw new q("C10002", `${t} must be a non-negative decimal`);
    let n = Number(a);
    if (!Number.isFinite(n) || n < 0 || n > 1e12) throw new q("C10002", `${t} out of range`);
    return F(n);
  }
  function Er(e, t, a) {
    let n = e[t];
    if (n == null || n === "") {
      if (a !== void 0) return a;
      throw new q("C10002", `${t} is required`);
    }
    let s = String(n).trim().toLowerCase();
    if (n === !0 || n === 1 || ["true", "1", "y", "yes"].includes(s)) return !0;
    if (n === !1 || n === 0 || ["false", "0", "n", "no"].includes(s)) return !1;
    throw new q("C10002", `${t} must be boolean (got ${typeof n}: ${JSON.stringify(n).slice(0, 40)})`);
  }
  function Dr(e, t) {
    let a = e[t];
    if (a == null || a === "") throw new q("C10002", `${t} is required`);
    let n = Number(a);
    if (!Number.isFinite(n) || n < 0) throw new q("C10002", `${t} must be a Unix ms timestamp`);
    return n;
  }
  function Pa(e) {
    let t = he(e, "playerId");
    if (!zu.test(t)) throw new q("G20006", "playerId has an invalid format");
    return t;
  }
  function La(e, t) {
    let a = he(e, "currencyCode", 16);
    if (t.currencyCode && a !== t.currencyCode) throw new q("G20005", `wallet currency is ${t.currencyCode}, got ${a}`);
    return a;
  }
  function Ft(e) {
    let t = String(e);
    return /^[A-Za-z0-9_\-.:]{1,200}$/.test(t) && !/^\.+$/.test(t) && !t.startsWith("__") ? t : "h_" + Ua.createHash("sha256").update(t).digest("hex");
  }
  function Rr(e) {
    let t = Object.keys(e || {}).filter((a) => a !== "reqTraceId").sort();
    return Ua.createHash("sha256").update(JSON.stringify(t.map((a) => [a, e[a]]))).digest("hex");
  }
  var $t = (e) => F((Number(e?.main) || 0) + (Number(e?.winning) || 0));
  function co(e, t) {
    if ($t(e) + 1e-9 < t) return null;
    let a = F(t), n = {};
    for (let s of ["main", "winning"]) {
      let o = F(Math.min(Math.max(Number(e?.[s]) || 0, 0), a));
      o > 0 && (n[s] = o, a = F(a - o));
    }
    return a > 0 ? null : n;
  }
  function uo(e, t, a) {
    let { db: n, FieldValue: s } = e, o = {}, i = {}, r = s.serverTimestamp();
    return {
      delta(d, c) {
        o[d] = F((o[d] || 0) + c);
      },
      stat(d, c) {
        i[d] = F((i[d] || 0) + c);
      },
      ledger(d, c, u, l, m, f, p) {
        l > 0 && t.set(n.collection("transactions").doc(), { uid: d, type: c, direction: u, amount: F(l), bucket: m, note: f, ref: p, createdAt: r });
      },
      flush() {
        let d = {};
        for (let [u, l] of Object.entries(o)) l !== 0 && (d[`balances.${u}`] = s.increment(l));
        Object.keys(d).length && t.update(a, d);
        let c = {};
        for (let [u, l] of Object.entries(i)) l !== 0 && (c[u] = s.increment(l));
        Object.keys(c).length && t.set(n.doc(`statsShards/ag_${Ua.randomInt(0, Mr)}`), c, { merge: !0 });
      },
      after(d) {
        let c = { ...d || {} };
        for (let [u, l] of Object.entries(o)) c[u] = F((Number(c[u]) || 0) + l);
        return c;
      }
    };
  }
  function Or(e) {
    return "MB" + Ua.createHash("sha1").update(String(e) + Ua.randomBytes(4).toString("hex")).digest("hex").slice(0, 18).toUpperCase();
  }
  function Ur(e, t, a) {
    if (e.status !== "active") throw new q("G30001", `account is ${e.status}`);
    let n = e.rg?.excludedUntil;
    if ((n?.toMillis ? n.toMillis() : Number(n) || 0) > a) throw new q("G30001", "player is self-excluded");
    if (t && t.status === "forced") throw new q("G30001", "session was force-logged-out");
  }
  async function lo(e, t, a, n, s) {
    let { db: o, FieldValue: i } = e, r = Rr(a);
    return o.runTransaction(async (d) => {
      let c = o.doc(`agTransactions/${t}`), u = await d.get(c);
      if (u.exists) {
        let f = u.data();
        if (f.requestHash !== r) throw new q("G300016", `transactionId already used with a different payload (${t})`);
        return { data: f.response, replay: !0 };
      }
      let { data: l, record: m } = await s(d);
      return d.set(c, { ...n, ...m, requestHash: r, response: l, createdAt: i.serverTimestamp(), at: e.now }), { data: l, replay: !1 };
    });
  }
  async function Br(e, t) {
    let a = Pa(t);
    La(t, e.cfg);
    let n = await e.db.doc(`users/${a}`).get();
    if (!n.exists) throw new q("G20006", a);
    return { balance: Ba($t(n.data().balances)) };
  }
  async function Pr(e, t) {
    let a = Pa(t);
    La(t, e.cfg);
    let n = await e.db.doc(`users/${a}`).get();
    if (!n.exists) throw new q("G20006", a);
    let s = n.data(), o = String(e.cfg.siteUrl || "").replace(/\/+$/, ""), i = /^https:\/\//.test(s.photoURL || "") ? s.photoURL : e.cfg.defaultAvatarUrl || (o ? `${o}/icons/icon-192.png` : "");
    return { nickName: String(s.username || s.name || "Player").slice(0, 32), avatarUrl: i };
  }
  async function Lr(e, t) {
    let a = Pa(t), n = La(t, e.cfg), s = he(t, "gameCode"), o = he(t, "roundId"), i = he(t, "betId"), r = he(t, "transactionId"), d = qn(t, "betAmount"), c = he(t, "timestamp", 40), { db: u } = e;
    return lo(e, `bet_${Ft(r)}`, t, { kind: "bet", transactionId: r, betId: i, roundId: o, gameCode: s, playerId: a, uid: a, currencyCode: n, betAmount: d, providerTime: c }, async (l) => {
      let m = u.doc(`users/${a}`), f = u.doc(`agBets/${Ft(i)}`), p = u.doc(`agSessions/${a}`), [w, y, h] = await Promise.all([l.get(m), l.get(f), l.get(p)]);
      if (!w.exists) throw new q("G20006", a);
      let T = w.data();
      Ur(T, h.exists ? h.data() : null, e.now);
      let _ = y.exists ? y.data() : null;
      if (_ && _.status === "cancelled") throw new q("C10002", `bet ${i} was already cancelled`);
      if (_ && _.uid !== a) throw new q("C10002", `bet ${i} belongs to another player`);
      let g = co(T.balances, d);
      if (!g) throw new q("G30003", `needs ${d}, has ${$t(T.balances)}`);
      let A = uo(e, l, m);
      for (let [M, ee] of Object.entries(g)) A.delta(M, -ee);
      A.ledger(a, "game_bet", "out", d, Object.keys(g)[0] || "main", s, i), A.stat("agBetVolume", d), A.stat("agBetCount", 1);
      let k = _?.merchantBetId || Or(i), N = _?.debitPlan || {};
      l.set(f, {
        betId: i,
        merchantBetId: k,
        uid: a,
        playerId: a,
        gameCode: s,
        roundId: o,
        currencyCode: n,
        betAmount: F((_?.betAmount || 0) + d),
        debitPlan: { main: F((N.main || 0) + (g.main || 0)), winning: F((N.winning || 0) + (g.winning || 0)) },
        winAmount: _?.winAmount || 0,
        winReversed: _?.winReversed || 0,
        betRefunded: !1,
        status: _?.status === "settled" ? "settled" : "placed",
        isFree: !1,
        createdAt: _?.createdAt || e.FieldValue.serverTimestamp(),
        updatedAt: e.FieldValue.serverTimestamp(),
        at: _?.at || e.now
      }, { merge: !0 }), A.flush();
      let D = { merchantBetId: k, balance: Ba($t(A.after(T.balances))) };
      return { data: D, record: { merchantBetId: k, balanceAfter: D.balance, debitPlan: g } };
    });
  }
  async function xr(e, t) {
    let a = Pa(t), n = La(t, e.cfg), s = he(t, "gameCode"), o = he(t, "roundId"), i = he(t, "betId"), r = he(t, "transactionId"), d = qn(t, "betAmount"), c = qn(t, "winAmount"), u = Er(t, "isFree", !1), l = Er(t, "isEnd"), m = Dr(t, "betTime"), f = Dr(t, "settledTime"), p = he(t, "type", 16);
    if (!["win", "bet_win"].includes(p)) throw new q("C10002", "type must be win or bet_win");
    let { db: w } = e;
    return lo(e, `win_${Ft(r)}`, t, { kind: "win", type: p, transactionId: r, betId: i, roundId: o, gameCode: s, playerId: a, uid: a, currencyCode: n, betAmount: d, winAmount: c, isFree: u, isEnd: l, betTime: m, settledTime: f }, async (y) => {
      let h = w.doc(`users/${a}`), T = w.doc(`agBets/${Ft(i)}`), _ = w.doc(`agSessions/${a}`), [g, A, k] = await Promise.all([y.get(h), y.get(T), y.get(_)]);
      if (!g.exists) throw new q("G20006", a);
      let N = g.data(), D = A.exists ? A.data() : null;
      if (D && D.uid !== a) throw new q("C10002", `bet ${i} belongs to another player`);
      if (D && D.status === "cancelled") throw new q("C10002", `bet ${i} was cancelled`);
      let M = uo(e, y, h), ee = {}, me = p === "bet_win" && !u && d > 0;
      if (me) {
        if (Ur(N, k.exists ? k.data() : null, e.now), ee = co(N.balances, d), !ee) throw new q("G30003", `needs ${d}, has ${$t(N.balances)}`);
        for (let [en, tn] of Object.entries(ee)) M.delta(en, -tn);
        M.ledger(a, "game_bet", "out", d, Object.keys(ee)[0] || "main", s, i), M.stat("agBetVolume", d), M.stat("agBetCount", 1);
      }
      c > 0 && (M.delta("winning", c), M.ledger(a, "game_win", "in", c, "winning", s + (u ? " (free spin)" : ""), i), M.stat("agWinPayout", c)), !D && p === "win" && M.stat("agOrphanWins", 1);
      let Z = D?.merchantBetId || Or(i), fe = D?.debitPlan || {};
      y.set(T, {
        betId: i,
        merchantBetId: Z,
        uid: a,
        playerId: a,
        gameCode: s,
        roundId: o,
        currencyCode: n,
        betAmount: F((D?.betAmount || 0) + (me ? d : 0)),
        declaredBetAmount: d,
        debitPlan: { main: F((fe.main || 0) + (ee.main || 0)), winning: F((fe.winning || 0) + (ee.winning || 0)) },
        winAmount: F((D?.winAmount || 0) + c),
        winReversed: D?.winReversed || 0,
        betRefunded: D?.betRefunded || !1,
        isFree: u,
        isEnd: l,
        status: l ? "settled" : D?.status || "placed",
        betTime: m,
        settledTime: l ? f : D?.settledTime || null,
        createdAt: D?.createdAt || e.FieldValue.serverTimestamp(),
        updatedAt: e.FieldValue.serverTimestamp(),
        at: D?.at || e.now
      }, { merge: !0 }), M.flush();
      let dt = { merchantBetId: Z, balance: Ba($t(M.after(N.balances))) };
      return { data: dt, record: { merchantBetId: Z, balanceAfter: dt.balance, debitPlan: ee } };
    });
  }
  async function qr(e, t) {
    let a = Pa(t), n = La(t, e.cfg), s = he(t, "gameCode"), o = he(t, "betId"), i = he(t, "merchantBetId"), r = qn(t, "betAmount"), d = he(t, "cancelType", 8).toUpperCase(), c = he(t, "transactionId");
    if (!["BET", "WIN"].includes(d)) throw new q("C10002", "cancelType must be BET or WIN");
    let { db: u } = e;
    return lo(e, `cancel_${Ft(c)}`, t, { kind: "cancel", cancelType: d, transactionId: c, betId: o, gameCode: s, playerId: a, uid: a, currencyCode: n, betAmount: r, merchantBetId: i }, async (l) => {
      let m = u.doc(`users/${a}`), f = u.doc(`agBets/${Ft(o)}`), [p, w] = await Promise.all([l.get(m), l.get(f)]);
      if (!p.exists) throw new q("G20006", a);
      let y = p.data(), h = uo(e, l, m), T = w.exists ? w.data() : null;
      if (T && T.uid !== a) throw new q("C10002", `bet ${o} belongs to another player`);
      let _ = 0, g = 0, A = "", k = e.FieldValue.serverTimestamp();
      if (!T)
        l.set(f, {
          betId: o,
          merchantBetId: i,
          uid: a,
          playerId: a,
          gameCode: s,
          currencyCode: n,
          betAmount: 0,
          debitPlan: {},
          winAmount: 0,
          winReversed: 0,
          betRefunded: d === "BET",
          status: d === "BET" ? "cancelled" : "placed",
          cancelledBeforeBet: !0,
          createdAt: k,
          updatedAt: k,
          at: e.now
        }), A = "no matching bet; tombstone stored";
      else if (d === "BET") {
        if (T.betRefunded)
          A = "bet already refunded";
        else {
          let M = T.debitPlan || {};
          for (let ee of ["main", "winning"]) M[ee] > 0 && h.delta(ee, M[ee]);
          _ = F((M.main || 0) + (M.winning || 0)), h.ledger(a, "game_refund", "in", _, "main", `${s} bet cancelled`, o), h.stat("agBetVolume", -_), h.stat("agCancelCount", 1), Math.abs(_ - r) > 1e-3 && (A = `refunded the ${_} actually debited (request said ${r})`);
        }
        l.set(f, { status: "cancelled", betRefunded: !0, cancelledAt: k, updatedAt: k }, { merge: !0 });
      } else {
        let M = F((T.winAmount || 0) - (T.winReversed || 0));
        if (M > 0) {
          let ee = y.balances || {}, me = F(Math.min(Math.max(Number(ee.winning) || 0, 0), M)), Z = F(Math.min(Math.max(Number(ee.main) || 0, 0), F(M - me))), fe = F(M - me - Z);
          me + fe > 0 && h.delta("winning", -(me + fe)), Z > 0 && h.delta("main", -Z), g = M, h.ledger(a, "game_win_reversal", "out", g, "winning", `${s} win cancelled`, o), h.stat("agWinPayout", -g), h.stat("agCancelCount", 1), fe > 0 && (A = `player balance short by ${fe}; recorded as negative winning balance`, h.stat("agDebt", fe));
        } else A = "nothing to reverse";
        l.set(f, { winReversed: F((T.winReversed || 0) + g), winCancelledAt: k, updatedAt: k }, { merge: !0 });
      }
      h.flush();
      let D = { merchantBetId: T?.merchantBetId || i, betId: o, balance: Ba($t(h.after(y.balances))), currencyCode: n };
      return { data: D, record: { refunded: _, reversed: g, note: A, balanceAfter: D.balance } };
    });
  }
  var Vu = {
    "/wallet/balance": (e, t) => Br(e, t),
    "/player/info": (e, t) => Pr(e, t),
    "/wallet/bet": async (e, t) => (await Lr(e, t)).data,
    "/wallet/win": async (e, t) => (await xr(e, t)).data,
    "/wallet/cancel": async (e, t) => (await qr(e, t)).data
  };
  jr.exports = { ROUTES: Vu, STAT_SHARDS: Mr, balance: Br, playerInfo: Pr, bet: Lr, win: xr, cancel: qr, planDebit: co, safeId: Ft, requestHash: Rr, playable: $t, round2: F, money: Ba };
});

// src/ag/callbacks.js
var Kr = C((Um, Wr) => {
  "use strict";
  var Yu = ve("crypto"), wt = oo(), _e = la(), { ROUTES: Hr, requestHash: Ju } = Gr(), Xu = 24 * 36e5, Zu = 90;
  function jn(e, t = null, a) {
    return { success: e === "C10000", code: e, msg: a || _e.info(e).msg, data: e === "C10000" ? t : null };
  }
  function Fr(e) {
    let t = String(e || "").split("?")[0].replace(/\/+$/, "");
    return Object.keys(Hr).find((a) => t === a || t.endsWith(a)) || null;
  }
  function Qu(e, t) {
    let a = wt.header(e, "x-forwarded-for");
    return (a ? a.split(",")[0] : t || "").trim();
  }
  var mo = ms(), el = (e, t) => mo.run(() => tl(e, t));
  async function tl(e, t) {
    let a = Date.now(), n = Fr(t.path), s = Buffer.isBuffer(t.rawBody) ? t.rawBody.toString("utf8") : String(t.rawBody ?? ""), o = null, i, r = "";
    try {
      if (t.method !== "POST") throw new _e.AgError("C10003", "POST required");
      if (!n) throw new _e.AgError("C10002", `unknown endpoint ${t.path}`);
      let m = t.headers || {}, f = wt.header(m, "X-MERCHANT-CODE"), p = wt.header(m, "X-TIMESTAMP"), w = wt.header(m, "X-NONCE"), y = wt.header(m, "X-SIGN"), h = wt.header(m, "X-CONTENT-PROCESSING-TYPE");
      if (!f || !p || !w || !y || !h) throw new _e.AgError("C10003", "missing signature headers");
      if (w.length > 64 || y.length > 256) throw new _e.AgError("C10003", "header too long");
      if (!e.cfg.merchantCode || !e.cfg.secretKey) throw new _e.AgError("C20001", "merchant not configured on our side");
      if (f !== e.cfg.merchantCode) throw new _e.AgError("C20001", `unknown merchant ${f}`);
      if (h !== wt.SIGN_TYPE) throw new _e.AgError("C10003", `unsupported signType ${h}`);
      let T = Number(p), _ = (Number(e.cfg.timestampToleranceSec) || 300) * 1e3;
      if (!/^\d{10,16}$/.test(p) || !Number.isFinite(T) || Math.abs(e.now - T) > _) throw new _e.AgError("C10003", "timestamp outside allowed window");
      if (!wt.verify(e.cfg.secretKey, f, p, w, s, y, h)) throw new _e.AgError("C10004");
      let g = Array.isArray(e.cfg.callbackIpWhitelist) ? e.cfg.callbackIpWhitelist.filter(Boolean) : [];
      if (g.length && !g.includes(t.ip)) throw new _e.AgError("C10003", `IP ${t.ip} not allowed`);
      try {
        o = JSON.parse(s || "{}");
      } catch {
        throw new _e.AgError("C10002", "body is not valid JSON");
      }
      if (!o || typeof o != "object" || Array.isArray(o)) throw new _e.AgError("C10002", "body must be a JSON object");
      let A = e.db.doc(`agNonces/${Yu.createHash("sha256").update(f + ":" + w).digest("hex")}`), k = Ju(o);
      try {
        await A.create({ route: n, bodyHash: k, at: e.now, expireAt: new Date(e.now + Xu) });
      } catch (D) {
        if (!(D.code === 6 || /ALREADY_EXISTS/i.test(String(D.message || D)))) throw D;
        let M = await A.get();
        if (!M.exists || M.data().bodyHash !== k) throw new _e.AgError("C10003", "nonce already used (replay)");
        r = "identical retry (same nonce + payload)";
      }
      let N = await Hr[n](e, o);
      i = jn("C10000", N);
    } catch (m) {
      m instanceof _e.AgError ? (i = jn(m.code), r = m.detail || r) : (i = jn("C10001"), r = String(m && m.stack || m).slice(0, 500));
    }
    mo.mark("done");
    let d = mo.summary();
    d && Date.now() - a > 1500 && (r = (r ? r + " | " : "") + "timing " + d);
    let c = JSON.stringify(i), u = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };
    e.cfg.secretKey && e.cfg.merchantCode && Object.assign(u, wt.signedHeaders(e.cfg.secretKey, e.cfg.merchantCode, c));
    let l = {
      route: n || String(t.path || "").slice(0, 100),
      code: i.code,
      ok: i.code === "C10000",
      detail: r,
      playerId: o?.playerId || "",
      transactionId: o?.transactionId || "",
      betId: o?.betId || "",
      reqTraceId: o?.reqTraceId || "",
      ip: t.ip || "",
      latencyMs: Date.now() - a,
      request: s.slice(0, 2e3),
      response: c.slice(0, 1e3),
      at: e.now,
      expireAt: new Date(e.now + Zu * 864e5)
    };
    return { status: t.method === "POST" ? 200 : 405, headers: u, body: c, log: l };
  }
  Wr.exports = { handle: el, wrap: jn, routeOf: Fr, clientIp: Qu };
});

// src/ag/platform.js
var po = C((ge) => {
  "use strict";
  var Vr = ve("net"), { onCall: Ve, onRequest: al, HttpsError: Nt } = Q(), { onSchedule: Yr } = Zt(), { AggregateField: ma } = wr(), v = H(), { db: U, admin: nl, FieldValue: ue, REGION: Ne } = v, fa = la(), { loadConfig: ht, clearConfigCache: sl, DEFAULTS: Jr } = Ln(), Te = ro(), zr = Kr(), ol = ["slots", "live", "sports", "fishing", "lottery", "cards", "crash"], il = (e = "", t = "", a = "") => {
    let n = `${e} ${t} ${a}`.toUpperCase();
    return /LIVE|BACCARAT|ROULETTE/.test(n) ? "live" : /SPORT/.test(n) ? "sports" : /FISH/.test(n) ? "fishing" : /LOTT|KENO|BINGO/.test(n) ? "lottery" : /CARD|POKER|RUMMY|TEEN|ANDAR|TABLE/.test(n) ? "cards" : /CRASH|AVIATOR|ROCKET/.test(n) ? "crash" : "slots";
  }, Gn = (e) => String(e).replace(/[\/\s]/g, "_").slice(0, 400), rl = ["BR_BRL", "GB_GBP", "DK_DKK", "DE_EUR", "ES_EUR", "FI_EUR", "FR_EUR", "ID_IDR", "IT_EUR", "NL_EUR", "NO_NOK", "PL_PLN", "PT_EUR", "TH_THB", "TR_TRY", "VN_VND", "MM_MMK", "SG_SGD", "NG_NGN", "US_USD", "PK_PKR", "CO_COP", "PH_PHP", "MX_MXN", "AR_ARS", "KE_KES", "CL_CLP", "ZA_ZAR", "BD_BDT", "IN_INR", "LK_LKR"], Xr = ["en", "ar", "az", "bg", "bn", "cs", "da", "de", "el", "en-stkus", "es", "et", "fa", "fi", "fr", "hi", "hu", "hy", "id", "it", "ja", "ko", "lo", "lt", "mn", "my", "ms", "nl", "no", "pl", "pt", "pt-br", "ro", "ru", "sh", "si", "sk", "sq", "sv", "th", "tr", "uk", "ur", "uz", "vi"];
  function fo(e, t = "Game service error") {
    if (e instanceof Nt) return e;
    if (e instanceof fa.AgError || e instanceof Te.ClientError && e.kind === "provider") {
      let a = e.code || "C10001", n = fa.info(a);
      return new Nt("failed-precondition", n.en, { agCode: a, bn: n.bn, providerMsg: e.providerMsg || e.detail || "", retry: fa.isRetryable(a) });
    }
    if (e instanceof Te.ClientError) {
      let a = {
        timeout: "The game provider did not respond in time. Please try again.",
        network: "Could not reach the game provider. Please try again.",
        http: `The game provider returned an error (HTTP ${e.status}).`,
        badjson: "The game provider sent an invalid response.",
        badsign: "The game provider response failed the security check."
      }[e.kind] || t;
      return new Nt("unavailable", a, { kind: e.kind, status: e.status || null, retry: ["timeout", "network", "http"].includes(e.kind) });
    }
    return console.error(e), new Nt("internal", t);
  }
  var st = (e) => async (t) => {
    try {
      return await e(t);
    } catch (a) {
      throw fo(a);
    }
  }, cl = (e) => {
    let a = String(e.rawRequest?.headers?.["x-forwarded-for"] || "").split(",")[0].trim() || String(e.rawRequest?.ip || "").replace(/^::ffff:/, "");
    return Vr.isIP(a) ? a : "";
  }, Wt = (e, t, a, n) => {
    let s = Number(e);
    if (!Number.isInteger(s) || s < t || s > a) throw v.bad(`${n} must be a whole number ${t}-${a}.`);
    return s;
  }, Fn = (e, t) => {
    let a = v.str(e, { max: 40, label: t }), n = Date.parse(a);
    if (!Number.isFinite(n)) throw v.bad(`${t} must be an ISO-8601 date/time.`);
    return { s: new Date(n).toISOString(), ms: n };
  }, Hn = /^[A-Za-z0-9-]{1,50}$/, xa = /^[A-Za-z0-9_\-.]{1,128}$/;
  ge.agCallback = al({ region: Ne, timeoutSeconds: 30, memory: "256MiB", minInstances: 0, concurrency: 80, invoker: "public" }, async (e, t) => {
    let a;
    try {
      a = await ht({ requireSecret: !1 });
    } catch {
      a = { ...Jr };
    }
    let n = await zr.handle({ db: U, FieldValue: ue, cfg: a, now: Date.now() }, {
      method: e.method,
      path: e.path || e.url,
      headers: e.headers,
      rawBody: e.rawBody || Buffer.from(""),
      ip: zr.clientIp(e.headers, e.ip)
    });
    U.collection("agCallbackLogs").add({ ...n.log, at: ue.serverTimestamp(), atMs: n.log.at }).catch((s) => console.error("log", s.message)), n.log.code === "C10001" && console.error("agCallback internal error", n.log.detail), t.status(n.status).set(n.headers).send(n.body);
  });
  ge.adminSaveGameApiConfig = Ve({ region: Ne }, st(async (e) => {
    let t = v.requireRole(e, ["super"]), a = e.data || {}, n = v.str(a.baseUrl, { max: 200, label: "Base URL", pattern: /^https:\/\/[^\s]+$/ }).replace(/\/+$/, ""), s = v.str(a.currencyCode || "BD_BDT", { max: 20, label: "Currency" });
    if (!rl.includes(s)) throw v.bad("Unsupported currency code (see PDF \xA72.7).");
    let o = v.str(a.lang || "bn", { max: 10, label: "Language" });
    if (!Xr.includes(o)) throw v.bad("Unsupported language (see PDF \xA72.8).");
    let i = v.str(a.subMerchantCode || "site", { max: 50, label: "Sub-merchant code", pattern: Hn }), r = a.siteUrl ? v.str(a.siteUrl, { max: 200, label: "Site URL", pattern: /^https:\/\/[^\s/]+(\/[^\s]*)?$/ }).replace(/\/+$/, "") : "", d = (Array.isArray(a.callbackIpWhitelist) ? a.callbackIpWhitelist : String(a.callbackIpWhitelist || "").split(/[\s,]+/)).map((l) => String(l).trim()).filter(Boolean);
    if (d.some((l) => !Vr.isIP(l))) throw v.bad("IP allow-list contains an invalid IP address.");
    let c = {
      baseUrl: n,
      merchantCode: v.str(a.merchantCode, { max: 64, label: "Merchant code" }),
      currencyCode: s,
      lang: o,
      subMerchantCode: i,
      siteUrl: r,
      terminalType: a.terminalType === "PC" ? "PC" : "PHONE",
      env: a.env === "prod" ? "prod" : "staging",
      verifyResponseSign: ["auto", "strict", "off"].includes(a.verifyResponseSign) ? a.verifyResponseSign : "auto",
      timestampToleranceSec: Wt(a.timestampToleranceSec ?? 300, 30, 900, "Timestamp tolerance"),
      callbackIpWhitelist: d.slice(0, 50),
      categoryMap: typeof a.categoryMap == "object" && a.categoryMap ? a.categoryMap : {},
      updatedAt: ue.serverTimestamp(),
      updatedBy: t
    };
    await U.doc("adminConfig/gameApi").set(c, { merge: !0 });
    let u = typeof a.secretKey == "string" && a.secretKey.trim().length > 0;
    return u && await U.doc("adminPrivate/gameApi").set({ secretKey: a.secretKey.trim(), rotatedAt: ue.serverTimestamp() }), await U.doc("adminConfig/gameApiStatus").set({ ok: !1, testedAt: null, message: "Configuration changed \u2014 run the connection test." }), sl(), v.audit(null, t, "game_api_config", { baseUrl: n, merchantCode: c.merchantCode, env: c.env, secretChanged: u }), { ok: !0 };
  }));
  ge.adminGetGameApiConfig = Ve({ region: Ne }, st(async (e) => {
    v.requireRole(e, ["super"]);
    let [t, a, n, s] = await Promise.all([U.doc("adminConfig/gameApi").get(), U.doc("adminPrivate/gameApi").get(), U.doc("adminConfig/gameApiStatus").get(), U.doc("adminConfig/agMerchant").get()]), o = String((globalThis.__ENV || process.env).SUPABASE_URL || "").replace(/\/+$/, ""), i = { ...Jr, ...t.exists ? t.data() : {} };
    return delete i.updatedAt, {
      config: i,
      secretSet: a.exists && !!a.data().secretKey,
      status: n.exists ? { ...n.data(), testedAt: n.data().testedAt?.toMillis?.() || null } : null,
      merchant: s.exists ? { ...s.data(), syncedAt: s.data().syncedAt?.toMillis?.() || null } : null,
      callbackUrls: [o ? `${o}/functions/v1/api/agw` : null].filter(Boolean)
    };
  }));
  ge.adminTestGameApi = Ve({ region: Ne, timeoutSeconds: 60 }, async (e) => {
    v.requireRole(e, ["super"]);
    let t = Date.now(), a;
    try {
      let n = await ht({ fresh: !0 }), o = ((await Te.call(n, "/game/v5/providers", {}, { retries: 0 })).data?.providers || []).length;
      a = { ok: !0, latencyMs: Date.now() - t, message: `Connected \u2014 ${o} provider(s) returned.`, providerCount: o };
    } catch (n) {
      let s = fo(n);
      a = { ok: !1, latencyMs: Date.now() - t, message: n.message || s.message, agCode: s.details?.agCode || null, kind: n.kind || s.details?.kind || "config", httpStatus: n.status || null };
    }
    return await U.doc("adminConfig/gameApiStatus").set({ ...a, testedAt: ue.serverTimestamp() }), a;
  });
  ge.adminSyncGames = Ve({ region: Ne, timeoutSeconds: 540, memory: "512MiB" }, st(async (e) => {
    let t = v.requireRole(e, ["super", "content"]), a = await ht({ fresh: !0 }), s = ((await Te.call(a, "/game/v5/providers", {})).data?.providers || []).map((l) => typeof l == "string" ? { name: l, code: l } : l);
    await U.doc("adminConfig/agProviders").set({ providers: s, syncedAt: ue.serverTimestamp() });
    let o = (await Te.call(a, "/game/v5/categories", { currencyCode: a.currencyCode, lang: a.lang })).data?.categoryDataList || [], i = 0, r = [], d = /* @__PURE__ */ new Set(), c = new Set((await U.collection("games").limit(2e4).get()).docs.map((l) => l.id));
    for (let l of o) {
      let m = l.categoryCode || l.code;
      if (!m) continue;
      let f = (a.categoryMap || {})[m] || il(m, l.categoryName), p = 0;
      for (let w = 1; w <= 200; w++) {
        let y = await Te.call(a, "/game/v5/games", { categoryCode: m, currencyCode: a.currencyCode, lang: a.lang, pageIndex: w }), h = y.data?.gameItemList || y.data?.gameltemList || [];
        if (!h.length) break;
        let T = U.batch();
        for (let g of h) {
          let A = g.gameCode;
          if (!A) continue;
          let k = Number.isInteger(Number(g.status)) ? Number(g.status) : 1;
          T.set(U.doc(`games/${Gn(A)}`), {
            gameCode: String(A),
            name: g.gameName || g.name || String(A),
            gameType: g.gameType || "",
            status: k,
            imageUrl: g.imageUrl || g.gameIcon || g.iconUrl || "",
            provider: g.providerCode || g.provider || "",
            categoryCode: m,
            categoryName: l.categoryName || m,
            lobbyCategory: f,
            syncedAt: ue.serverTimestamp(),
            ...c.has(Gn(A)) ? {} : { addedAt: Date.now() }
          }, { merge: !0 }), d.add(String(A)), i++, p++;
        }
        await T.commit();
        let _ = Number(y.data?.totalSize) || 0;
        if (_ && p >= _) break;
      }
      r.push({ code: m, name: l.categoryName || m, lobby: f, count: p });
    }
    let u = U.batch();
    return r.forEach((l) => u.set(U.doc(`gameCategories/${Gn(l.code)}`), { ...l, syncedAt: ue.serverTimestamp() }, { merge: !0 })), await u.commit(), v.audit(null, t, "games_synced", { providers: s.length, categories: r.length, games: i, unique: d.size }), { ok: !0, providers: s.length, categories: r.length, games: d.size };
  }));
  function dl(e, t) {
    let a = String(e.rawRequest?.headers?.origin || "").replace(/\/+$/, ""), n = [t.siteUrl, String((globalThis.__ENV || process.env).SITE_URL || "").replace(/\/+$/, "")].filter(Boolean);
    if (a && (n.includes(a) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(a))) return a;
    if (t.siteUrl) return t.siteUrl;
    throw new Nt("failed-precondition", "Set the Site URL in Admin \u2192 Game API (needed for the game exit page).");
  }
  ge.launchGame = Ve({ region: Ne, timeoutSeconds: 30 }, st(async (e) => {
    let t = v.requireVerified(e), a = e.data || {}, n = v.str(a.gameCode, { max: 120, label: "Game" }), [s, o, i] = await Promise.all([U.doc(`games/${Gn(n)}`).get(), U.doc(`users/${t}`).get(), ht()]), r = o.data();
    v.assertActive(r);
    let d = r.rg?.excludedUntil;
    if ((d?.toMillis ? d.toMillis() : Number(d) || 0) > Date.now()) throw new Nt("failed-precondition", "You are on a self-exclusion break. Games are unavailable until it ends.");
    if (!s.exists || s.data().enabled === !1) throw new fa.AgError("G20002");
    if (s.data().status === 0) throw new fa.AgError("G20003");
    if (s.data().status === 2) throw new fa.AgError("G20010");
    let c = cl(e);
    if (!c) throw new Nt("failed-precondition", "Could not determine your IP address.");
    let u = a.terminalType === "PC" ? "PC" : a.terminalType === "PHONE" ? "PHONE" : i.terminalType, l = dl(e, i), m = {
      gameCode: s.data().gameCode,
      playerId: t,
      currencyCode: i.currencyCode,
      language: Xr.includes(a.language) ? a.language : i.lang,
      terminalType: u,
      returnUrl: `${l}/exitGame.html?game=${encodeURIComponent(s.data().gameCode)}`,
      ipAddress: c,
      subMerchantCode: i.subMerchantCode || "site",
      nickName: String(r.username || r.name || "Player").slice(0, 32)
    };
    /^https:\/\//.test(r.photoURL || "") && (m.avatarUrl = r.photoURL);
    let f = await Te.call(i, "/game/v5/game/url", m), p = f.data?.gameUrl || f.data?.url;
    if (!p || !/^https?:\/\//.test(p)) throw new Nt("unavailable", "The game provider did not return a game URL.");
    return await U.doc(`agSessions/${t}`).set({
      uid: t,
      status: "active",
      gameCode: s.data().gameCode,
      gameName: s.data().name || "",
      terminalType: u,
      ip: c,
      expireTime: f.data?.expireTime || null,
      launchedAt: ue.serverTimestamp(),
      launchedAtMs: Date.now(),
      closedAt: null,
      forcedAt: null
    }, { merge: !0 }), await U.collection("gameHistory").add({ uid: t, game: s.data().gameCode, provider: "ag", status: "launched", at: ue.serverTimestamp() }), { gameUrl: p, gameCode: s.data().gameCode, gameName: s.data().name || "", expireTime: f.data?.expireTime || null };
  }));
  ge.agExitGame = Ve({ region: Ne }, st(async (e) => {
    let t = v.authUid(e), a = U.doc(`agSessions/${t}`);
    return await U.runTransaction(async (n) => {
      let s = await n.get(a);
      s.exists && s.data().status === "active" && n.update(a, { status: "closed", closedAt: ue.serverTimestamp() });
    }), { ok: !0 };
  }));
  async function Zr(e, t, a, { revokeTokens: n = !1, reason: s = "" } = {}) {
    let o = "SKIPPED", i = "";
    try {
      let r = await Te.call(e, "/game/v5/player/force/logout", { playerId: t });
      o = r.data?.logoutStatus || "SUCCESS", i = r.data?.message || "";
    } catch (r) {
      o = "FAILED", i = fo(r).message;
    }
    return await U.doc(`agSessions/${t}`).set({ uid: t, status: "forced", forcedAt: ue.serverTimestamp(), forcedBy: a, forceReason: s, providerLogout: o }, { merge: !0 }), n && (await nl.auth().revokeRefreshTokens(t), await U.doc(`users/${t}`).set({ sessionsRevokedAt: ue.serverTimestamp() }, { merge: !0 })), await U.collection("users").doc(t).collection("notifications").add({
      title: "Signed out of games",
      body: s || "Your game session was ended by support.",
      type: "security",
      read: !1,
      createdAt: ue.serverTimestamp()
    }), { playerId: t, logoutStatus: o, message: i };
  }
  ge.adminForceLogout = Ve({ region: Ne, timeoutSeconds: 300 }, st(async (e) => {
    let t = v.requireRole(e, ["super", "support"]), a = e.data || {}, n = await ht(), s = typeof a.reason == "string" ? a.reason.trim().slice(0, 200) : "", o = [];
    a.all === !0 ? o = (await U.collection("agSessions").where("status", "==", "active").limit(200).get()).docs.map((d) => d.id) : o = [v.str(a.uid, { max: 128, label: "Player", pattern: xa })];
    let i = [];
    for (let r of o) i.push(await Zr(n, r, t, { revokeTokens: a.revokeTokens === !0, reason: s }));
    return v.audit(null, t, "ag_force_logout", { count: i.length, all: a.all === !0, revokeTokens: a.revokeTokens === !0, failed: i.filter((r) => r.logoutStatus === "FAILED").length }), { ok: !0, results: i };
  }));
  ge.forceLogoutOne = Zr;
  ge.adminAgRtp = Ve({ region: Ne, timeoutSeconds: 60 }, st(async (e) => {
    let t = v.requireRole(e, ["super", "finance"]), a = e.data || {}, n = await ht(), s = n.currencyCode, o, i = null;
    switch (a.action) {
      case "subMerchant": {
        let r = v.str(a.subMerchantCode || n.subMerchantCode, { max: 50, label: "Sub-merchant", pattern: Hn }), d = Wt(a.rtp, 1, 100, "RTP");
        o = await Te.call(n, "/game/v5/set/sub/merchant/rtp", { subMerchantCode: r, rtp: d, currencyCode: s }), i = { scope: "SUB_MERCHANT", subMerchantCode: r, rtp: d, changed: o.data?.changedRtpValue };
        break;
      }
      case "player": {
        let r = v.str(a.playerId, { max: 128, label: "Player", pattern: xa }), d = Wt(a.rtp, 1, 100, "RTP");
        o = await Te.call(n, "/game/v5/set/player/rtp", { currencyCode: s, rtp: d, playerId: r }), i = { scope: "PLAYER", playerId: r, rtp: d, changed: o.data?.changedRtpValue };
        break;
      }
      case "batch": {
        let r = [...new Set((Array.isArray(a.playerIds) ? a.playerIds : []).map((c) => String(c).trim()).filter(Boolean))];
        if (!r.length || r.length > 50) throw v.bad("Provide 1-50 player IDs.");
        if (r.some((c) => !xa.test(c))) throw v.bad("One of the player IDs is invalid.");
        let d = Wt(a.rtp, 1, 100, "RTP");
        o = await Te.call(n, "/game/v5/batch/set/player/rtp", { currencyCode: s, rtp: d, playerIds: r }), i = { scope: "BATCH", playerIds: r, rtp: d, accepted: !0 };
        break;
      }
      case "effective": {
        let r = { currencyCode: s };
        a.subMerchantCode && (r.subMerchantCode = v.str(a.subMerchantCode, { max: 50, pattern: Hn, label: "Sub-merchant" })), a.playerId && (r.playerId = v.str(a.playerId, { max: 128, pattern: xa, label: "Player" })), o = await Te.call(n, "/game/v5/rtp/effective", r);
        break;
      }
      case "history": {
        let r = Fn(a.startTime, "Start time"), d = Fn(a.endTime, "End time");
        if (r.ms >= d.ms) throw v.bad("Start time must be before end time.");
        if (r.ms < Date.now() - 31 * 864e5) throw v.bad("Only the past month can be queried (PDF \xA75.4.4).");
        let c = { currencyCode: s, startTime: r.s, endTime: d.s, pageSize: Wt(a.pageSize ?? 20, 1, 100, "Page size") };
        a.cursor && (c.cursor = v.str(a.cursor, { max: 200, label: "Cursor" })), a.subMerchantCode && (c.subMerchantCode = v.str(a.subMerchantCode, { max: 50, pattern: Hn, label: "Sub-merchant" })), a.playerId && (c.playerId = v.str(a.playerId, { max: 128, pattern: xa, label: "Player" })), Array.isArray(a.playerIds) && a.playerIds.length && (c.playerIds = a.playerIds.slice(0, 50).map(String)), o = await Te.call(n, "/game/v5/rtp/change/history", c);
        break;
      }
      default:
        throw v.bad("Unknown RTP action.");
    }
    return i && (await U.collection("agRtpChanges").add({ ...i, currencyCode: s, by: t, at: ue.serverTimestamp() }), v.audit(null, t, "ag_rtp_change", i)), { ok: !0, data: o.data ?? {} };
  }));
  async function Qr(e, { startIso: t, endIso: a, pageNum: n, pageSize: s, sort: o }) {
    let r = (await Te.call(e, "/game/v5/game/record", { pageNum: n, pageSize: s, reqData: { startTime: t, endTime: a, sort: o } })).data?.gameRecordList || [];
    if (r.length) {
      let d = U.batch();
      for (let c of r) {
        if (c.orderNo === void 0 || c.orderNo === null) continue;
        let u = c.playerId || c.playerUniqueId || "", l = Number(c.betAmount) || 0, m = Number(c.winAmount) || 0;
        d.set(U.doc(`agGameRecords/${String(c.orderNo)}`), {
          orderNo: String(c.orderNo),
          playerId: u,
          uid: u,
          betAmount: l,
          winAmount: m,
          ggr: Math.round((l - m) * 100) / 100,
          betTime: c.betTime || "",
          winTime: c.winTime || "",
          betTimeMs: Date.parse(c.betTime) || 0,
          gameCode: c.gameCode || "",
          currencyCode: c.currencyCode || "",
          roundId: c.roundId || "",
          syncedAt: ue.serverTimestamp()
        }, { merge: !0 });
      }
      await d.commit();
    }
    return r;
  }
  ge.adminAgGameRecords = Ve({ region: Ne, timeoutSeconds: 120 }, st(async (e) => {
    v.requireRole(e, ["super", "finance", "support"]);
    let t = e.data || {}, a = await ht(), n = Fn(t.startTime, "Start time"), s = Fn(t.endTime, "End time");
    if (n.ms >= s.ms) throw v.bad("Start time must be before end time.");
    let o = await Qr(a, { startIso: n.s, endIso: s.s, pageNum: Wt(t.pageNum ?? 1, 1, 1e5, "Page"), pageSize: Wt(t.pageSize ?? 20, 1, 100, "Page size"), sort: t.sort !== !1 });
    return { ok: !0, records: o, hasMore: o.length >= (Number(t.pageSize) || 20) };
  }));
  async function ec(e) {
    let a = (await Te.call(e, "/game/v5/merchant/info", {})).data || {}, n = a.apiType === 0 || a.apiType === "0" || a.apiType === "SINGLE_WALLET" ? "SINGLE_WALLET" : a.apiType === 1 || a.apiType === "1" || a.apiType === "TRANSFER_WALLET" ? "TRANSFER_WALLET" : String(a.apiType ?? ""), s = (a.walletInfos || []).map((r) => ({ billingMode: r.billingMode || "", rtp: Number(r.rtp) || null, currencyCode: r.currencyCode || "", balance: Number(r.balance) || 0 })), o = s.find((r) => r.currencyCode === e.currencyCode), i = {
      merchantName: a.merchantName || "",
      merchantCode: a.merchantCode || e.merchantCode,
      apiType: n,
      apiTypeOk: n === "SINGLE_WALLET",
      singleControlInGlobal: !!a.singleControlInGlobal,
      callbackUrl: a.callbackUrl || "",
      whiteIps: a.whiteIps || "",
      walletInfos: s,
      balance: o ? o.balance : null,
      currencyCode: e.currencyCode,
      status: o ? o.balance > 0 ? "ACTIVE" : "NO_BALANCE" : "NO_WALLET_FOR_CURRENCY",
      syncedAt: ue.serverTimestamp()
    };
    return await U.doc("adminConfig/agMerchant").set(i), i;
  }
  ge.adminAgMerchantInfo = Ve({ region: Ne, timeoutSeconds: 60 }, st(async (e) => (v.requireRole(e, ["super", "finance"]), { ok: !0, merchant: { ...await ec(await ht({ fresh: !0 })), syncedAt: Date.now() } })));
  ge.adminAgReport = Ve({ region: Ne, timeoutSeconds: 60 }, st(async (e) => {
    v.requireRole(e, ["super", "finance"]);
    let t = e.data || {}, a = Number(t.from) || Date.now() - 864e5, n = Number(t.to) || Date.now();
    if (a >= n || n - a > 400 * 864e5) throw v.bad("Invalid date range.");
    let s = U.collection("agBets").where("at", ">=", a).where("at", "<", n), [o, i, r, d] = await Promise.all([
      s.aggregate({ bets: ma.sum("betAmount"), wins: ma.sum("winAmount"), reversed: ma.sum("winReversed"), n: ma.count() }).get(),
      s.where("status", "==", "cancelled").aggregate({ refunded: ma.sum("betAmount"), n: ma.count() }).get(),
      U.collection("statsShards").get(),
      U.collection("agSessions").where("status", "==", "active").count().get()
    ]), c = o.data(), u = i.data(), l = (c.bets || 0) - (u.refunded || 0), m = (c.wins || 0) - (c.reversed || 0), f = {};
    return r.docs.filter((p) => p.id.startsWith("ag_")).forEach((p) => {
      for (let [w, y] of Object.entries(p.data())) f[w] = Math.round(((f[w] || 0) + (Number(y) || 0)) * 100) / 100;
    }), {
      ok: !0,
      range: { from: a, to: n },
      betCount: c.n || 0,
      cancelledCount: u.n || 0,
      turnover: Math.round(l * 100) / 100,
      payout: Math.round(m * 100) / 100,
      ggr: Math.round((l - m) * 100) / 100,
      rtpActual: l > 0 ? Math.round(m / l * 1e4) / 100 : null,
      activeSessions: d.data().count,
      lifetime: f
    };
  }));
  ge.agScheduledSync = Yr({ region: Ne, schedule: "every 30 minutes", timeZone: "Asia/Dhaka", timeoutSeconds: 300 }, async () => {
    let e;
    try {
      e = await ht({ fresh: !0 });
    } catch {
      return;
    }
    try {
      await ec(e);
    } catch (a) {
      console.error("merchant sync", a.message);
    }
    try {
      let a = /* @__PURE__ */ new Date(), n = new Date(a.getTime() - 40 * 6e4);
      for (let s = 1; s <= 50 && !((await Qr(e, { startIso: n.toISOString(), endIso: a.toISOString(), pageNum: s, pageSize: 100, sort: !1 })).length < 100); s++)
        ;
    } catch (a) {
      console.error("records sync", a.message);
    }
    let t = await U.collection("agSessions").where("status", "==", "active").where("launchedAtMs", "<", Date.now() - 12 * 36e5).limit(400).get();
    if (!t.empty) {
      let a = U.batch();
      t.docs.forEach((n) => a.update(n.ref, { status: "expired", closedAt: ue.serverTimestamp() })), await a.commit();
    }
  });
  ge.agCleanup = Yr({ region: Ne, schedule: "every day 04:10", timeZone: "Asia/Dhaka", timeoutSeconds: 540 }, async () => {
    let e = /* @__PURE__ */ new Date();
    for (let t of ["agNonces", "agCallbackLogs", "agApiLogs"])
      for (let a = 0; a < 40; a++) {
        let n = await U.collection(t).where("expireAt", "<", e).limit(400).get();
        if (n.empty) break;
        let s = U.batch();
        n.docs.forEach((o) => s.delete(o.ref)), await s.commit();
      }
  });
  ge.LOBBY = ol;
});

// src/account.js
var tc = C((qa) => {
  "use strict";
  var { onCall: Kn } = Q(), Oe = H(), { db: Kt, admin: wo, FieldValue: Wn, HttpsError: ul, REGION: zn } = Oe;
  qa.setResponsibleGaming = Kn({ region: zn }, async (e) => {
    let t = Oe.authUid(e), a = e.data || {}, n = Kt.doc(`users/${t}`), s = {};
    if (await Kt.runTransaction(async (o) => {
      let i = await o.get(n);
      Oe.assertActive(i.data());
      let r = { ...i.data().rg || {} }, d = Date.now();
      if (r.pendingLimitAt && r.pendingLimitAt <= d && (r.dailyDepositLimit = r.pendingLimit, delete r.pendingLimit, delete r.pendingLimitAt), a.dailyDepositLimit !== void 0) {
        let c = Number(a.dailyDepositLimit) || 0;
        if (c < 0 || c > 1e8) throw Oe.bad("Invalid limit.");
        let u = Number(r.dailyDepositLimit) || 0;
        c > 0 && (u === 0 || c < u) ? (r.dailyDepositLimit = Oe.round2(c), delete r.pendingLimit, delete r.pendingLimitAt, s.applied = "now") : c !== u && (r.pendingLimit = Oe.round2(c), r.pendingLimitAt = d + 24 * 36e5, s.applied = "in24h");
      }
      if (a.excludeDays !== void 0) {
        let c = Number(a.excludeDays);
        if (![1, 7, 30, 90, 180, 365].includes(c)) throw Oe.bad("Choose 1, 7, 30, 90, 180 or 365 days.");
        let u = d + c * 864e5, l = r.excludedUntil?.toMillis ? r.excludedUntil.toMillis() : Number(r.excludedUntil) || 0;
        r.excludedUntil = Math.max(l, u), s.excludedUntil = r.excludedUntil, o.set(Kt.doc(`agSessions/${t}`), { uid: t, status: "forced", forcedAt: Wn.serverTimestamp(), forceReason: "self-exclusion" }, { merge: !0 });
      }
      o.update(n, { rg: r }), s.rg = r;
    }), s.excludedUntil)
      try {
        let { loadConfig: o } = Ln();
        await ro().call(await o(), "/game/v5/player/force/logout", { playerId: t }, { retries: 1 });
      } catch (o) {
        console.warn("self-exclusion provider logout", o.message);
      }
    return { ok: !0, ...s };
  });
  qa.revokeMySessions = Kn({ region: zn }, async (e) => {
    let t = Oe.authUid(e);
    return await wo.auth().revokeRefreshTokens(t), await Kt.doc(`users/${t}`).set({ sessionsRevokedAt: Wn.serverTimestamp() }, { merge: !0 }), await Kt.collection("loginHistory").add({ uid: t, event: "logout_all", at: Wn.serverTimestamp() }), { ok: !0 };
  });
  qa.adminListStaff = Kn({ region: zn }, async (e) => (Oe.requireRole(e, ["super"]), { staff: (await Kt.collection("users").where("role", "in", Oe.STAFF_ROLES).limit(100).get()).docs.map((a) => ({ uid: a.id, name: a.data().name || "", username: a.data().username || "", email: a.data().email || "", role: a.data().role, status: a.data().status, apps: a.data().staffApps || [], blocked: a.data().staffBlocked === !0, blockReason: a.data().staffBlockReason || "" })) }));
  qa.adminSignOutUser = Kn({ region: zn, timeoutSeconds: 60 }, async (e) => {
    let t = Oe.requireRole(e, ["super", "support"]), a = Oe.str((e.data || {}).uid, { max: 128, label: "User" });
    if (!await wo.auth().getUser(a).catch(() => null)) throw new ul("not-found", "User not found.");
    await wo.auth().revokeRefreshTokens(a), await Kt.doc(`users/${a}`).set({ sessionsRevokedAt: Wn.serverTimestamp() }, { merge: !0 });
    try {
      let { loadConfig: s } = Ln(), { forceLogoutOne: o } = po();
      await o(await s(), a, t, { reason: "Signed out by support" });
    } catch (s) {
      console.warn("provider logout", s.message);
    }
    return Oe.audit(null, t, "user_signed_out", { uid: a }), { ok: !0 };
  });
});

// src/fswrite.js
var rc = C((ic) => {
  "use strict";
  var { onCall: ll } = Q(), zt = H(), { db: ac, HttpsError: sc, REGION: ml } = zt, { merge: nc, setPath: fl, plain: pl } = ba(), Ce = (e) => typeof e == "number" && Number.isFinite(e), ot = (e) => typeof e == "string", ho = (e) => {
    let t = e.auth && e.auth.token || {};
    return t.admin === !0 ? t.role : null;
  }, je = (e, t) => t.includes(ho(e)) || ho(e) === "staff" && e.__path && Aa().staffMayWrite(e.auth.token, e.__path), oc = (e) => new sc("permission-denied", e || "You do not have permission."), wl = (e, t) => [.../* @__PURE__ */ new Set([...Object.keys(e || {}), ...Object.keys(t || {})])].filter((n) => JSON.stringify((e || {})[n]) !== JSON.stringify((t || {})[n])), Vn = (e, t, a) => wl(e, t).every((n) => a.includes(n)), I = (e, t) => {
    if (!e) throw oc(t);
  };
  function hl(e, t, a, n, s, o) {
    e.__path = a;
    let i = a.split("/"), r = ho(e) !== null;
    if (i[0] === "users" && i.length === 2) {
      I(n === "update" && t === i[1], "Not allowed."), I(Vn(s, o, ["name", "phone", "photoURL", "lastSeenAt"]), "You cannot change that field."), I(ot(o.name) && o.name.length >= 2 && o.name.length <= 60, "Name must be 2-60 characters."), I(ot(o.phone) && /^\+?[0-9]{8,15}$/.test(o.phone), "Invalid phone number."), I(ot(o.photoURL) && o.photoURL.length < 600, "Invalid photo."), I(o.photoURL === (s || {}).photoURL || o.photoURL === "" || /^https:\/\/[^\s"'<>]+$/.test(o.photoURL), "Invalid photo.");
      return;
    }
    if (i[0] === "users" && i[2] === "notifications" && i.length === 4) {
      if (I(t === i[1], "Not allowed."), n === "delete") return;
      I(n === "update" && Vn(s, o, ["read"]) && typeof o.read == "boolean", "Not allowed.");
      return;
    }
    if (i[0] === "users" && i[2] === "devices" && i.length === 4) {
      if (I(t === i[1], "Not allowed."), n === "delete") return;
      I(Object.keys(o).every((d) => ["platform", "updatedAt"].includes(d)) && ot(o.platform) && o.platform.length <= 40, "Invalid device.");
      return;
    }
    if (i[0] === "users" && i[2] === "private" && i[3] === "withdrawAccounts" && i.length === 4) {
      if (I(t === i[1], "Not allowed."), n === "delete") return;
      I(Object.keys(o).every((d) => ["list", "updatedAt"].includes(d)) && Array.isArray(o.list) && o.list.length <= 6, "Invalid saved accounts."), I(o.list.every((d) => d && typeof d == "object" && !Array.isArray(d) && Object.keys(d).length <= 8 && JSON.stringify(d).length <= 400 && Object.values(d).every((c) => ["string", "number", "boolean"].includes(typeof c))), "Invalid saved accounts.");
      return;
    }
    if (i[0] === "paymentMethods" && i.length === 2) {
      if (I(je(e, ["super", "finance"])), n === "delete") return;
      I(ot(o.name) && o.name.length > 0 && o.name.length <= 60 && typeof o.enabled == "boolean", "Invalid payment method."), I(o.type === void 0 || ["deposit", "withdraw", "both"].includes(o.type), "Invalid type."), I(o.minAmount === void 0 || Ce(o.minAmount) && o.minAmount >= 0, "Invalid minimum."), I(o.cardChangeFee === void 0 || Ce(o.cardChangeFee) && o.cardChangeFee >= 0 && o.cardChangeFee <= 1e5, "Invalid card change fee."), I(o.cardLock === void 0 || typeof o.cardLock == "boolean", "Invalid card lock."), I(["logo", "cardBg"].every((d) => o[d] === void 0 || ot(o[d]) && o[d].length <= 300), "Invalid logo.");
      return;
    }
    if (i[0] === "paymentAccounts" && i.length === 2) {
      if (I(je(e, ["super", "finance"])), n === "delete") return;
      I(ot(o.methodId) && ot(o.accountNumber) && ["active", "standby", "cooldown", "paused", "disabled", "maintenance", "locked", "archived"].includes(o.status) && Ce(o.dailyLimit) && Ce(o.monthlyLimit), "Invalid payment account."), I(["bankName", "branch"].every((d) => o[d] === void 0 || typeof o[d] == "string" && o[d].length <= 60), "Invalid bank details."), I(o.cycleLimit === void 0 || Ce(o.cycleLimit) && o.cycleLimit >= 0 && o.cycleLimit <= 1e8, "Invalid cycle limit."), I(o.cooldownDays === void 0 || Ce(o.cooldownDays) && o.cooldownDays >= 0 && o.cooldownDays <= 365, "Invalid cooldown.");
      return;
    }
    if (i[0] === "paymentAccounts" && i[2] === "private" && i.length === 4) {
      I(je(e, ["super", "finance"]));
      return;
    }
    if ((i[0] === "banners" || i[0] === "legal") && i.length === 2) {
      I(je(e, ["super", "content"]));
      return;
    }
    if (i[0] === "bonuses" && i.length === 2) {
      if (I(je(e, ["super", "content", "finance"])), n === "delete") return;
      I(ot(o.title) && Ce(o.amount) && o.amount > 0 && o.amount <= 1e6 && ["once", "daily", "weekly", "monthly"].includes(o.type) && typeof o.enabled == "boolean", "Invalid bonus."), I(o.kind === void 0 || ["fixed", "random", "lucky"].includes(o.kind), "Invalid bonus kind."), I(o.maxAmount === void 0 || Ce(o.maxAmount) && o.maxAmount >= o.amount && o.maxAmount <= 1e6, "Maximum must be \u2265 minimum (up to 1,000,000)."), I(o.prizes === void 0 || Array.isArray(o.prizes) && o.prizes.length <= 12 && o.prizes.every((d) => d && Ce(d.amount) && d.amount > 0 && d.amount <= 1e6 && Ce(d.weight) && d.weight > 0 && d.weight <= 1e5), "Invalid prizes (max 12)."), I(o.kind !== "lucky" || Array.isArray(o.prizes) && o.prizes.length >= 2, "A lucky draw needs at least 2 prizes.");
      return;
    }
    if (i[0] === "lotteries" && i.length === 2) {
      if (I(je(e, ["super", "content"])), n === "delete") {
        I(s && s.sold === 0, "Tickets were already sold.");
        return;
      }
      if (!s) {
        I(o.sold === 0 && o.status === "open" && Ce(o.price) && Ce(o.prize) && Ce(o.totalTickets), "Invalid lottery.");
        return;
      }
      I(Vn(s, o, ["title", "price", "prize", "endsAt", "totalTickets", "maxPerUser", "imageUrl", "status", "autoDraw"]), "You cannot change that field."), I(["open", "closed"].includes(o.status) && ["open", "closed"].includes(s.status) && o.totalTickets >= s.sold, "Invalid lottery.");
      return;
    }
    if (i[0] === "games" && i.length === 2) {
      I(n === "update" && je(e, ["super", "content"]) && Vn(s, o, ["enabled", "featured", "sort", "lobbyCategory", "name", "imageUrl"]), "Not allowed.");
      return;
    }
    if (i[0] === "settings" && i.length === 2 && /^ban_/.test(i[1])) {
      if (I(je(e, ["super", "content"]) && /^ban_[a-z0-9_]{2,40}$/.test(i[1]), "Not allowed."), n === "delete") return;
      I(ot(o.data) && /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(o.data) && o.data.length <= 7e5 && Ce(o.v), "Picture must be a WEBP/JPG/PNG under 500 KB.");
      return;
    }
    if (i[0] === "settings" && i.length === 2) {
      let d = i[1];
      I(d === "support" && je(e, ["super", "support"]) || d === "content" && je(e, ["super", "content", "support"]) || d === "site" && je(e, ["super", "finance"]) || !["support", "content", "site"].includes(d) && je(e, ["super"]), "Not allowed.");
      return;
    }
    throw oc("Not allowed.");
  }
  ic.fsWrite = ll({ region: ml }, async (e) => {
    let t = zt.authUid(e), a = (e.data || {}).ops;
    if (!Array.isArray(a) || !a.length || a.length > 400) throw zt.bad("Invalid request.");
    return await ac.runTransaction(async (n) => {
      let s = [];
      for (let o of a) {
        let i = zt.str(o.path, { max: 300, label: "Path" });
        if (!/^[A-Za-z0-9_\-./]+$/.test(i) || i.includes("..") || i.split("/").length % 2 !== 0) throw zt.bad("Invalid path.");
        let r = ac.doc(i), d = await n.get(r), c = d.exists ? d.data() : void 0, u = o.op === "create" ? "set" : o.op;
        if (!["set", "update", "delete"].includes(u)) throw zt.bad("Invalid operation.");
        let l;
        if (u === "delete") l = void 0;
        else {
          let m = pl(o.data || {});
          if (typeof m != "object" || Array.isArray(m)) throw zt.bad("Invalid data.");
          if (u === "update") {
            if (!c) throw new sc("not-found", "Document not found.");
            l = JSON.parse(JSON.stringify(c));
            for (let [f, p] of Object.entries(m)) fl(l, f, p);
          } else l = o.merge && c ? nc(JSON.parse(JSON.stringify(c)), m) : nc({}, m);
        }
        hl(e, t, i, u === "delete" ? "delete" : c ? "update" : "create", c, l), s.push({ ref: r, type: u, data: o.data, merge: !!o.merge });
      }
      for (let o of s)
        o.type === "delete" ? n.delete(o.ref) : o.type === "update" ? n.update(o.ref, o.data) : n.set(o.ref, o.data, { merge: o.merge });
    }), { ok: !0 };
  });
});

// src/rotation.js
var lc = C((ja) => {
  "use strict";
  var { onCall: yo } = Q(), { onSchedule: gl } = Zt(), Ue = H(), Yn = Ls(), { db: Ye, FieldValue: yl, HttpsError: go, REGION: Jn } = Ue, Xn = Yn.n0, cc = async () => {
    let e = await Ue.siteSettings();
    return Math.max(1, Xn((e.deposit || {}).min) || 1);
  }, dc = (e) => e && typeof e.toMillis == "function" ? e.toMillis() : Xn(e);
  async function uc(e = Date.now()) {
    let t = await cc(), a = await Ye.collection("paymentMethods").get(), n = 0;
    for (let r of a.docs)
      (await Ye.runTransaction((c) => Yn.rotateTx(c, r.id, { now: e, min: t, reason: "tick" }))).changed.length && n++;
    let s = await Ue.siteSettings(), o = Xn((s.deposit || {}).expireHours), i = 0;
    if (o > 0) {
      let r = await Ye.collection("deposits").where("status", "==", "pending").limit(200).get();
      for (let d of r.docs) {
        let c = d.data();
        if (!c.createdAt || dc(c.createdAt) > e - o * 36e5) continue;
        await Ye.runTransaction(async (l) => {
          let m = await l.get(d.ref);
          return !m.exists || m.data().status !== "pending" ? !1 : (c.accountId && await Yn.rotateTx(l, c.methodId, { now: e, min: t, settle: { accountId: c.accountId, amount: c.amount, outcome: "release" } }), l.update(d.ref, { status: "expired", note: "Expired: not reviewed in time", reviewedAt: yl.serverTimestamp(), reviewedBy: "system" }), Ue.notify(l, c.uid, "Deposit expired", "Your deposit request expired. Please contact support if you already paid.", "deposit"), Ue.bumpStats(l, { pendingDeposits: -1 }), Ue.audit(l, "system", "deposit_expired", { depositId: d.id, amount: c.amount }), !0);
        }) && i++;
      }
    }
    return { rotated: n, expired: i };
  }
  ja.paymentRotationTick = gl({ region: Jn, schedule: "every 10 minutes", timeZone: "Asia/Dhaka", timeoutSeconds: 300 }, async () => {
    await uc();
  });
  ja.paymentSync = yo({ region: Jn }, async (e) => {
    let t = Ue.authUid(e), a = e.auth.token.admin === !0 && (["super", "finance"].includes(e.auth.token.role) || e.auth.token.role === "staff" && Aa().limOf(e.auth.token).includes("payments")), n = Ye.doc("system/paymentTick"), s = await n.get(), o = s.exists ? Xn(s.data().at) : 0;
    return !(a && (e.data || {}).force) && Date.now() - o < 45e3 ? { ok: !0, skipped: !0 } : (await n.set({ at: Date.now(), by: t }, { merge: !0 }), { ok: !0, ...await uc() });
  });
  var bl = ["activate", "pause", "resume", "reset"];
  ja.paymentAccountAction = yo({ region: Jn }, async (e) => {
    let t = Ue.requireRole(e, ["super", "finance"]), a = e.data || {}, n = Ue.str(a.accountId, { max: 120, label: "Account" }), s = a.action;
    if (!bl.includes(s)) throw Ue.bad("Invalid action.");
    let o = await cc(), r = await Ye.doc(`paymentAccounts/${n}`).get();
    if (!r.exists) throw new go("not-found", "Account not found.");
    let d = r.data().methodId;
    return await Ye.runTransaction(async (c) => {
      let l = (await Yn.rotateTx(c, d, { now: Date.now(), min: o, force: { [s]: n }, reason: "manual" })).accounts.find((m) => m.id === n);
      if (!l) throw new go("not-found", "Account not found.");
      Ue.audit(c, t, `payment_account_${s}`, { accountId: n, number: l.accountNumber || "", methodId: d });
    }).catch((c) => {
      throw c;
    }), { ok: !0 };
  });
  ja.paymentAccountHistory = yo({ region: Jn }, async (e) => {
    Ue.requireRole(e, ["super", "finance"]);
    let t = Ue.str((e.data || {}).accountId, { max: 120, label: "Account" }), a = await Ye.doc(`paymentAccounts/${t}`).get();
    if (!a.exists) throw new go("not-found", "Account not found.");
    let [n, s, o] = await Promise.all([
      Ye.collection("paymentCycles").where("accountId", "==", t).get(),
      Ye.collection("deposits").where("accountId", "==", t).limit(200).get(),
      Ye.collection("paymentRotationLogs").where("methodId", "==", a.data().methodId).limit(200).get()
    ]), i = (r) => JSON.parse(JSON.stringify(r));
    return {
      cycles: n.docs.map((r) => i(r.data())).sort((r, d) => d.cycleNo - r.cycleNo),
      deposits: s.docs.map((r) => ({ id: r.id, amount: r.data().amount, status: r.data().status, trxId: r.data().trxId, username: r.data().username, at: dc(r.data().createdAt) })).sort((r, d) => d.at - r.at).slice(0, 100),
      logs: o.docs.map((r) => i(r.data())).filter((r) => r.oldAccountId === t || r.newAccountId === t).sort((r, d) => d.at - r.at).slice(0, 50)
    };
  });
});

// src/payout.js
var fc = C((Ge) => {
  "use strict";
  var { onCall: Je } = Q(), E = H(), Ao = Ws(), Ga = Ea().helpers, { db: ae, FieldValue: ye, HttpsError: be, REGION: Xe } = E, bo = () => bt().__ctl, Al = () => Sa().__tga, kl = async (e) => {
    try {
      await e(Al());
    } catch {
    }
  }, se = Ao.n0, Ie = (e) => ae.doc(`payoutAgents/${e}`), wa = ["super", "finance"], pa = (e) => e && typeof e == "object" && e.__ts ? e.__ts : e && e.toMillis ? e.toMillis() : typeof e == "number" ? e : 0;
  async function ko(e) {
    let t = E.requireRole(e, ["payout"]), a = await Ie(t).get();
    if (!a.exists || a.data().active === !1) throw new be("permission-denied", "Your payout access is turned off.");
    return t;
  }
  var _l = (e, t) => ({
    id: e,
    methodId: t.methodId,
    methodName: t.methodName,
    accountNumber: t.accountNumber,
    holderName: t.holderName || "",
    bankName: t.bankName || "",
    branch: t.branch || "",
    amount: t.net,
    stage: t.stage,
    createdAt: pa(t.createdAt),
    assignedAt: pa(t.assignedAt),
    reviewNote: t.reviewNote || "",
    paidAt: pa(t.paidAt),
    payTrxId: t.payTrxId || "",
    hasProof: !!t.proofKey,
    status: t.status
  });
  Ge.payoutMyTasks = Je({ region: Xe }, async (e) => {
    let t = await ko(e), n = (await ae.collection("withdrawals").where("assignedTo", "==", t).limit(300).get()).docs.map((i) => _l(i.id, i.data())), s = (await Ie(t).get()).data() || {}, o = Ao.startOfDhakaDay().getTime();
    return {
      open: n.filter((i) => i.status === "pending" && i.stage === "assigned").sort((i, r) => i.assignedAt - r.assignedAt),
      review: n.filter((i) => i.status === "pending" && i.stage === "paid_review").sort((i, r) => r.paidAt - i.paidAt),
      done: n.filter((i) => i.status === "approved").sort((i, r) => r.paidAt - i.paidAt).slice(0, 50),
      today: n.filter((i) => i.status === "approved" && i.paidAt >= o).reduce((i, r) => ({ count: i.count + 1, total: E.round2(i.total + se(r.amount)) }), { count: 0, total: 0 }),
      me: { name: s.name || "", methods: s.methods || [], ...Zn(s) },
      storage: Ga.configured()
    };
  });
  function Zn(e) {
    let t = se(e.floatGiven), a = se(e.floatReturned), n = se(e.paidTotal), s = se(e.reviewTotal);
    return { floatGiven: t, floatReturned: a, paidTotal: n, paidCount: se(e.paidCount), reviewTotal: s, reviewCount: se(e.reviewCount), remaining: E.round2(t - a - n - s), openCount: Math.max(0, se(e.openCount)) };
  }
  Ge.payoutMarkPaid = Je({ region: Xe }, async (e) => {
    let t = await ko(e), a = e.data || {}, n = E.str(a.withdrawalId, { max: 80 }), s = E.str(a.trxId, { min: 4, max: 40, label: "Transaction ID", pattern: /^[A-Za-z0-9_-]+$/ }).toUpperCase(), o = typeof a.fromNumber == "string" ? a.fromNumber.replace(/[^0-9+]/g, "").slice(0, 20) : "", i = typeof a.proofKey == "string" ? a.proofKey.trim() : "";
    if (Ga.configured()) {
      if (!i) throw E.bad("Please upload the payment screenshot.");
      if (!Ga.safeKey(i) || !i.startsWith(`payouts/${n}/${t}-`)) throw E.bad("Invalid screenshot.");
      await Ga.verifyImage(i);
    }
    return await ae.runTransaction(async (r) => {
      let d = ae.doc(`withdrawals/${n}`), c = await r.get(d), u = c.exists ? c.data() : null;
      if (!u || u.assignedTo !== t) throw new be("permission-denied", "This task is not assigned to you.");
      if (u.status !== "pending" || u.stage !== "assigned") throw new be("failed-precondition", "This task is not waiting for payment.");
      r.update(d, { stage: "paid_review", paidBy: t, paidAt: Date.now(), payTrxId: s, fromNumber: o, proofKey: i, reviewNote: "" }), r.update(Ie(t), { reviewTotal: ye.increment(se(u.net)), reviewCount: ye.increment(1), openCount: ye.increment(-1), lastPaidAt: Date.now() }), E.audit(r, t, "payout_paid", { withdrawalId: n, net: u.net, trx: s });
    }), { ok: !0 };
  });
  Ge.payoutReturn = Je({ region: Xe }, async (e) => {
    let t = await ko(e), a = e.data || {}, n = E.str(a.withdrawalId, { max: 80 }), s = E.str(a.reason, { min: 3, max: 200, label: "Reason" });
    return await ae.runTransaction(async (o) => {
      let i = ae.doc(`withdrawals/${n}`), r = await o.get(i), d = r.exists ? r.data() : null;
      if (!d || d.assignedTo !== t) throw new be("permission-denied", "This task is not assigned to you.");
      if (d.status !== "pending" || d.stage !== "assigned") throw new be("failed-precondition", "You can only return a task you have not paid yet.");
      o.update(i, { stage: "new", assignedTo: null, assignedName: "", assignedAt: null, returnReason: s, returnedBy: t, returnedAt: Date.now() }), o.update(Ie(t), { openCount: ye.increment(-1), returnedCount: ye.increment(1) }), E.audit(o, t, "payout_returned", { withdrawalId: n, reason: s });
    }), { ok: !0 };
  });
  async function mc(e, t, a) {
    await ae.runTransaction(async (n) => {
      let s = ae.doc(`withdrawals/${e}`), [o, i] = await Promise.all([n.get(s), n.get(Ie(t))]), r = o.exists ? o.data() : null;
      if (!i.exists || i.data().active === !1) throw new be("failed-precondition", "That agent is not active.");
      if (!r || r.status !== "pending") throw new be("failed-precondition", "This request is no longer pending.");
      if (r.stage === "paid_review") throw new be("failed-precondition", "Already paid \u2014 waiting for review.");
      r.assignedTo !== t && (r.assignedTo && n.update(Ie(r.assignedTo), { openCount: ye.increment(-1) }), n.update(s, { stage: "assigned", assignedTo: t, assignedName: i.data().name || "", assignedAt: Date.now(), assignedBy: a }), n.update(Ie(t), { openCount: ye.increment(1) }), E.notify(n, t, "New payout task", `Send ${r.net} by ${r.methodName}.`, "payout"));
    });
  }
  Ge.payoutAssign = Je({ region: Xe }, async (e) => {
    let t = E.requireRole(e, wa), a = e.data || {}, n = Array.isArray(a.withdrawalIds) ? a.withdrawalIds.slice(0, 100).map((i) => E.str(i, { max: 80 })) : [];
    if (!n.length) throw E.bad("Pick at least one request.");
    let s = E.str(a.agentUid, { max: 80, label: "Agent" }), o = { ok: 0, failed: [] };
    for (let i of n)
      try {
        await mc(i, s, t), o.ok++;
      } catch (r) {
        o.failed.push({ id: i, error: r.message });
      }
    return E.audit(null, t, "payout_assign", { agentUid: s, count: o.ok }), o;
  });
  Ge.payoutAutoAssign = Je({ region: Xe }, async (e) => {
    let t = E.requireRole(e, wa), a = e.data || {}, n = a.mode === "method" ? "method" : "equal", s = Array.isArray(a.agentUids) && a.agentUids.length ? new Set(a.agentUids.map(String)) : null, o = (await ae.collection("payoutAgents").where("active", "==", !0).get()).docs.map((d) => ({ uid: d.id, methods: d.data().methods || [], load: Math.max(0, se(d.data().openCount)) })).filter((d) => !s || s.has(d.uid));
    if (!o.length) throw new be("failed-precondition", "No active payout agents.");
    let i = (await ae.collection("withdrawals").where("status", "==", "pending").limit(500).get()).docs.filter((d) => !d.data().assignedTo && d.data().stage !== "paid_review").sort((d, c) => pa(d.data().createdAt) - pa(c.data().createdAt)), r = { ok: 0, skipped: 0, failed: [] };
    for (let d of i) {
      let c = n === "method" ? o.filter((l) => !l.methods.length || l.methods.includes(d.data().methodId)) : o;
      if (!c.length) {
        r.skipped++;
        continue;
      }
      let u = c.reduce((l, m) => m.load < l.load ? m : l, c[0]);
      try {
        await mc(d.id, u.uid, t), u.load++, r.ok++;
      } catch (l) {
        r.failed.push({ id: d.id, error: l.message });
      }
    }
    return E.audit(null, t, "payout_auto_assign", { mode: n, count: r.ok }), r;
  });
  Ge.payoutUnassign = Je({ region: Xe }, async (e) => {
    let t = E.requireRole(e, wa), a = E.str((e.data || {}).withdrawalId, { max: 80 });
    return await ae.runTransaction(async (n) => {
      let s = ae.doc(`withdrawals/${a}`), o = await n.get(s), i = o.exists ? o.data() : null;
      if (!i || i.status !== "pending" || !i.assignedTo) throw new be("failed-precondition", "Nothing to unassign.");
      if (i.stage === "paid_review") throw new be("failed-precondition", "Already paid \u2014 review it instead.");
      n.update(s, { stage: "new", assignedTo: null, assignedName: "", assignedAt: null }), n.update(Ie(i.assignedTo), { openCount: ye.increment(-1) }), E.audit(n, t, "payout_unassign", { withdrawalId: a });
    }), { ok: !0 };
  });
  Ge.payoutReview = Je({ region: Xe }, async (e) => {
    let t = E.requireRole(e, wa), a = e.data || {}, n = E.str(a.withdrawalId, { max: 80 }), s = a.action;
    if (!["approve", "send_back"].includes(s)) throw E.bad("Invalid action.");
    let o = typeof a.note == "string" ? a.note.trim().slice(0, 300) : "";
    if (s === "send_back" && o.length < 3) throw E.bad("Write why it is sent back.");
    let i = s === "approve" ? await bo().prep(e) : null;
    try {
      await ae.runTransaction(async (r) => {
        let d = ae.doc(`withdrawals/${n}`), c = await r.get(d), u = c.exists ? c.data() : null;
        if (!u || u.status !== "pending" || u.stage !== "paid_review") throw new be("failed-precondition", "This payment is not waiting for review.");
        let l = s === "approve" ? await bo().txCheck(r, i, t, u.amount) : null;
        if (u.paidBy === t) throw new be("permission-denied", "You cannot approve a payment you made yourself.");
        let m = se(u.net);
        s === "approve" ? (Ao.finalize(r, d, u, !0, t, o, { approvedBy: t }), l && l(), r.update(Ie(u.paidBy), { reviewTotal: ye.increment(-m), reviewCount: ye.increment(-1), paidTotal: ye.increment(m), paidCount: ye.increment(1) })) : (r.update(d, { stage: "assigned", reviewNote: o, sentBackAt: Date.now(), sentBackBy: t }), r.update(Ie(u.paidBy), { reviewTotal: ye.increment(-m), reviewCount: ye.increment(-1), openCount: ye.increment(1) }), E.notify(r, u.paidBy, "Payout sent back", o, "payout")), E.audit(r, t, s === "approve" ? "payout_approved" : "payout_sent_back", { withdrawalId: n, net: m, agent: u.paidBy });
      });
    } catch (r) {
      throw await bo().markWaiting(r, `withdrawals/${n}`, t), r;
    }
    return s === "approve" && await kl((r) => r.doneBy("wd", n, t, !0)), { ok: !0 };
  });
  Ge.payoutAgents = Je({ region: Xe }, async (e) => {
    E.requireRole(e, wa);
    let t = await ae.collection("payoutAgents").limit(50).get(), a = (await ae.collection("withdrawals").where("status", "==", "pending").limit(500).get()).docs.map((o) => ({ id: o.id, ...o.data() })), n = t.docs.map((o) => {
      let i = o.data(), r = a.filter((d) => d.assignedTo === o.id);
      return {
        uid: o.id,
        name: i.name || "",
        email: i.email || "",
        active: i.active !== !1,
        methods: i.methods || [],
        ...Zn(i),
        openCount: r.filter((d) => d.stage === "assigned").length,
        reviewCount: r.filter((d) => d.stage === "paid_review").length,
        lastPaidAt: se(i.lastPaidAt)
      };
    }), s = a.map((o) => ({
      id: o.id,
      username: o.username || "",
      methodId: o.methodId,
      methodName: o.methodName,
      accountNumber: o.accountNumber,
      holderName: o.holderName || "",
      bankName: o.bankName || "",
      branch: o.branch || "",
      amount: o.amount,
      net: o.net,
      stage: o.stage || "new",
      assignedTo: o.assignedTo || "",
      assignedName: o.assignedName || "",
      createdAt: pa(o.createdAt),
      paidBy: o.paidBy || "",
      paidAt: se(o.paidAt),
      payTrxId: o.payTrxId || "",
      fromNumber: o.fromNumber || "",
      proofKey: o.proofKey || "",
      returnReason: o.returnReason || "",
      reviewNote: o.reviewNote || ""
    })).sort((o, i) => o.createdAt - i.createdAt);
    return { agents: n, queue: s, storage: Ga.configured() };
  });
  Ge.payoutAgentSave = Je({ region: Xe }, async (e) => {
    let t = E.requireRole(e, ["super"]), a = e.data || {}, n = E.str(a.agentUid, { max: 80 }), s = Ie(n);
    if (!(await s.get()).exists) throw new be("not-found", "Agent not found.");
    let i = {};
    return typeof a.active == "boolean" && (i.active = a.active), Array.isArray(a.methods) && (i.methods = a.methods.slice(0, 20).map((r) => E.str(r, { max: 80 }))), await s.update(i), E.audit(null, t, "payout_agent_save", { uid: n, ...i }), { ok: !0 };
  });
  Ge.payoutFloat = Je({ region: Xe }, async (e) => {
    let t = E.requireRole(e, ["super"]), a = e.data || {}, n = E.str(a.agentUid, { max: 80 }), s = E.amountOf(a.amount, { max: 1e8 }), o = a.direction === "take" ? "take" : "give", i = typeof a.note == "string" ? a.note.trim().slice(0, 200) : "";
    return await ae.runTransaction(async (r) => {
      let d = await r.get(Ie(n));
      if (!d.exists) throw new be("not-found", "Agent not found.");
      if (o === "take" && s > Zn(d.data()).remaining + 1e-9) throw E.bad("Cannot take back more than the agent has left.");
      r.update(Ie(n), o === "give" ? { floatGiven: ye.increment(s) } : { floatReturned: ye.increment(s) }), r.set(ae.collection("payoutFloat").doc(), { agentUid: n, amount: s, direction: o, note: i, by: t, at: Date.now() }), E.audit(r, t, "payout_float", { uid: n, amount: s, dir: o });
    }), { ok: !0 };
  });
  Ge.payoutReport = Je({ region: Xe }, async (e) => {
    E.requireRole(e, wa);
    let t = e.data || {}, a = E.str(t.agentUid, { max: 80 }), n = se(t.from), s = se(t.to) || Date.now() + 864e5, o = await Ie(a).get();
    if (!o.exists) throw new be("not-found", "Agent not found.");
    let i = (await ae.collection("withdrawals").where("paidBy", "==", a).limit(1e3).get()).docs.map((c) => ({ id: c.id, ...c.data() })).filter((c) => se(c.paidAt) >= n && se(c.paidAt) <= s).map((c) => ({ id: c.id, methodName: c.methodName, accountNumber: c.accountNumber, net: c.net, status: c.status, stage: c.stage, payTrxId: c.payTrxId || "", fromNumber: c.fromNumber || "", proofKey: c.proofKey || "", paidAt: se(c.paidAt), approvedBy: c.approvedBy || c.reviewedBy || "" })).sort((c, u) => u.paidAt - c.paidAt), r = (await ae.collection("payoutFloat").where("agentUid", "==", a).limit(300).get()).docs.map((c) => c.data()).sort((c, u) => u.at - c.at), d = {};
    for (let c of i.filter((u) => u.status === "approved")) {
      let u = c.accountNumber;
      d[u] = d[u] || { accountNumber: u, methodName: c.methodName, count: 0, total: 0 }, d[u].count++, d[u].total = E.round2(d[u].total + se(c.net));
    }
    return { agent: { uid: a, name: o.data().name || "", ...Zn(o.data()) }, rows: i, float: r, byNumber: Object.values(d).sort((c, u) => u.total - c.total) };
  });
});

// src/community.js
var bc = C((ha) => {
  "use strict";
  var { onCall: Wa } = Q(), W = H(), { db: ne, FieldValue: pc, HttpsError: _o, REGION: Ka } = W, hc = 24 * 36e5, Tl = 6 * 36e5, wc = (e) => new Date(e + Tl).toISOString().slice(0, 10), Fa = (e) => e && typeof e == "object" && e.__ts ? e.__ts : e && e.toMillis ? e.toMillis() : typeof e == "number" ? e : 0, L = (e) => {
    let t = Number(e);
    return Number.isFinite(t) ? t : 0;
  }, Sl = ["super", "finance", "support"];
  async function gc() {
    let e = await ne.doc("settings/content").get();
    return e.exists ? e.data() : {};
  }
  var vl = (e) => (Array.isArray(e) ? e : []).slice(0, 7).map((t) => Math.max(0, Math.min(1e5, Math.round(L(t)))));
  function yc(e, t, a) {
    let n = vl(e && e.rewards), s = !!(e && e.enabled) && n.some((l) => l > 0), o = wc(a), i = wc(a - hc), r = t ? L(t.streak) : 0, d = t ? t.lastDay : "", c = d === o;
    !c && d !== i && (r = 0);
    let u = r % 7;
    return { enabled: s, rewards: n, streak: r, claimedToday: c, today: o, nextIndex: u, lastDay: d || "" };
  }
  ha.checkinStatus = Wa({ region: Ka }, async (e) => {
    let t = W.authUid(e), [a, n] = await Promise.all([gc(), ne.doc(`bonusClaims/${t}_checkin`).get()]), s = yc(a.checkin, n.exists ? n.data() : null, Date.now());
    return { enabled: s.enabled, rewards: s.rewards, streak: s.streak, claimedToday: s.claimedToday, nextIndex: s.nextIndex };
  });
  ha.claimCheckin = Wa({ region: Ka }, async (e) => {
    await Qt().requireFeature("checkin");
    let t = W.requireVerified(e), a = 0, n = 0, s = 0;
    return await ne.runTransaction(async (o) => {
      let [i, r, d] = await Promise.all([o.get(ne.doc("settings/content")), o.get(ne.doc(`users/${t}`)), o.get(ne.doc(`bonusClaims/${t}_checkin`))]);
      W.assertActive(r.data());
      let c = Date.now(), u = yc((i.exists ? i.data() : {}).checkin, d.exists ? d.data() : null, c);
      if (!u.enabled) throw new _o("failed-precondition", "Daily check-in is not available right now.");
      if (u.claimedToday) throw new _o("failed-precondition", "You already checked in today. Come back tomorrow.");
      n = u.nextIndex, s = u.streak + 1, a = W.round2(u.rewards[n] || 0), a > 0 && (W.applyDelta(o, r.ref, { main: a }), W.ledger(o, { uid: t, type: "bonus", direction: "in", amount: a, bucket: "main", note: `Daily check-in \xB7 day ${n + 1}`, ref: "checkin" }), W.bumpStats(o, { bonusPaid: a })), o.set(d.ref, { uid: t, bonusId: "checkin", lastDay: u.today, streak: s, best: Math.max(s, L(d.exists ? d.data().best : 0)), lastClaimAt: pc.serverTimestamp(), lastClaimMs: c, lastAmount: a, count: pc.increment(1) }, { merge: !0 });
    }), { ok: !0, amount: a, day: n, streak: s };
  });
  var $l = (e) => {
    let t = String(e || "").trim();
    return t ? t.slice(0, Math.min(2, t.length)) + "***" : "Player";
  }, Ha = { at: 0, data: null };
  ha.publicBoard = Wa({ region: Ka }, async (e) => {
    W.authUid(e);
    let t = (await gc()).board || {};
    if (!t.enabled) return { enabled: !1, weekly: [], latest: [] };
    if (Ha.data && Date.now() - Ha.at < 6e4 && Ha.min === L(t.minShow)) return Ha.data;
    let a = Math.max(0, L(t.minShow)), n = Date.now() - 7 * hc, o = (await ne.collection("transactions").where("type", "in", ["win", "game_win"]).where("createdAt", ">=", n).orderBy("createdAt", "desc").limit(4e3).get()).docs.map((m) => m.data()).filter((m) => L(m.amount) >= a && L(m.amount) > 0), i = /* @__PURE__ */ new Map();
    for (let m of o) {
      let f = i.get(m.uid);
      (!f || L(m.amount) > f.amount) && i.set(m.uid, { uid: m.uid, amount: L(m.amount), game: m.note || "" });
    }
    let r = [...i.values()].sort((m, f) => f.amount - m.amount).slice(0, 10), d = o.slice(0, 20), c = [.../* @__PURE__ */ new Set([...r.map((m) => m.uid), ...d.map((m) => m.uid)])], u = /* @__PURE__ */ new Map();
    await Promise.all(c.map(async (m) => {
      let f = await ne.doc(`users/${m}`).get(), p = f.exists ? f.data() : {};
      u.set(m, $l(p.username || p.name));
    }));
    let l = {
      enabled: !0,
      weekly: r.map((m) => ({ name: u.get(m.uid), amount: m.amount, game: m.game })),
      latest: d.map((m) => ({ name: u.get(m.uid), amount: L(m.amount), game: m.note || "", at: Fa(m.createdAt) }))
    };
    return Ha = { at: Date.now(), data: l, min: L(t.minShow) }, l;
  });
  var Ze = ["main", "winning", "referral", "commission"];
  ha.adminReconcile = Wa({ region: Ka, timeoutSeconds: 120 }, async (e) => {
    W.requireRole(e, ["super", "finance"]);
    let t = 6e4, [a, n] = await Promise.all([ne.collection("users").limit(2e4).get(), ne.collection("transactions").orderBy("createdAt", "desc").limit(t).get()]), s = /* @__PURE__ */ new Map();
    for (let u of n.docs) {
      let l = u.data();
      if (!l.uid) continue;
      let m = L(l.amount) * (l.direction === "out" ? -1 : 1), f = Ze.includes(l.bucket) ? l.bucket : "main", p = s.get(l.uid) || { main: 0, winning: 0, referral: 0, commission: 0 };
      p[f] += m, s.set(l.uid, p);
    }
    let o = await ne.collection("userBooks").limit(5e4).get();
    for (let u of o.docs) {
      let l = u.data().carry;
      if (!l) continue;
      let m = s.get(u.id) || { main: 0, winning: 0, referral: 0, commission: 0 };
      for (let f of Ze) m[f] += L(l[f]);
      s.set(u.id, m);
    }
    let i = n.docs.length >= t, r = { main: 0, winning: 0, referral: 0, commission: 0 }, d = [];
    for (let u of a.docs) {
      let l = u.data(), m = l.balances || {};
      for (let y of Ze) r[y] += L(m[y]);
      let f = s.get(u.id) || { main: 0, winning: 0, referral: 0, commission: 0 }, p = {}, w = !1;
      for (let y of Ze)
        p[y] = W.round2(L(m[y]) - f[y]), Math.abs(p[y]) >= 0.01 && (w = !0);
      w && d.push({ uid: u.id, name: l.username || l.name || l.email || u.id, balances: Ze.reduce((y, h) => ({ ...y, [h]: W.round2(L(m[h])) }), {}), ledger: Ze.reduce((y, h) => ({ ...y, [h]: W.round2(f[h]) }), {}), diff: p });
    }
    d.sort((u, l) => Math.max(...Ze.map((m) => Math.abs(l.diff[m]))) - Math.max(...Ze.map((m) => Math.abs(u.diff[m]))));
    let c = (await ne.doc("stats/global").get()).data() || {};
    return {
      at: Date.now(),
      users: a.size,
      ledgerRows: n.size,
      partial: i,
      totals: Ze.reduce((u, l) => ({ ...u, [l]: W.round2(r[l]) }), {}),
      allBalances: W.round2(Ze.reduce((u, l) => u + r[l], 0)),
      deposits: L(c.totalDeposits),
      withdrawals: L(c.totalWithdrawals),
      bonusPaid: L(c.bonusPaid),
      mismatched: d.length,
      diffs: d.slice(0, 50)
    };
  });
  ha.adminUserOverview = Wa({ region: Ka }, async (e) => {
    W.requireRole(e, Sl);
    let t = W.str((e.data || {}).uid, { max: 128, label: "User" }), a = await ne.doc(`users/${t}`).get();
    if (!a.exists) throw new _o("not-found", "User not found.");
    let n = a.data(), [s, o, i, r, d, c] = await Promise.all([
      ne.collection("transactions").where("uid", "==", t).orderBy("createdAt", "desc").limit(25).get(),
      ne.collection("deposits").where("uid", "==", t).orderBy("createdAt", "desc").limit(200).get(),
      ne.collection("withdrawals").where("uid", "==", t).orderBy("createdAt", "desc").limit(200).get(),
      ne.collection("loginHistory").where("uid", "==", t).orderBy("at", "desc").limit(10).get(),
      ne.collection("referrals").where("referrerUid", "==", t).limit(500).get(),
      ne.doc(`bonusClaims/${t}_checkin`).get()
    ]), u = await ne.doc(`userBooks/${t}`).get(), l = u.exists ? u.data() : {}, m = (w, y) => w.filter((h) => y(h.data())).reduce((h, T) => h + L(T.data().amount), 0), f = o.docs, p = i.docs;
    return {
      user: { uid: t, name: n.name || "", username: n.username || "", email: n.email || "", phone: n.phone || "", status: n.status || "active", role: n.role || "user", createdAt: Fa(n.createdAt), lastLoginAt: Fa(n.lastLoginAt), referredBy: n.referredBy || "" },
      balances: Ze.reduce((w, y) => ({ ...w, [y]: W.round2(L((n.balances || {})[y])) }), {}),
      totals: {
        deposited: W.round2(Math.max(L(l.dep), m(f, (w) => w.status === "approved"))),
        depositCount: Math.max(L(l.depN), f.filter((w) => w.data().status === "approved").length),
        withdrawn: W.round2(Math.max(L(l.wd), m(p, (w) => w.status === "approved" || w.status === "paid"))),
        withdrawCount: Math.max(L(l.wdN), p.filter((w) => ["approved", "paid"].includes(w.data().status)).length),
        pendingDeposits: f.filter((w) => w.data().status === "pending").length,
        pendingWithdraws: p.filter((w) => w.data().status === "pending").length,
        referrals: d.size,
        checkinStreak: c.exists ? L(c.data().streak) : 0
      },
      books: { dep: W.round2(l.dep), depN: L(l.depN), wd: W.round2(l.wd), wdN: L(l.wdN), bonus: W.round2(l.bonus), bet: W.round2(l.bet), win: W.round2(l.win), firstDep: L(l.firstDep), lastDep: L(l.lastDep), lastWd: L(l.lastWd) },
      ledger: s.docs.map((w) => {
        let y = w.data();
        return { type: y.type, direction: y.direction, amount: L(y.amount), bucket: y.bucket, note: y.note || "", at: Fa(y.createdAt) };
      }),
      logins: r.docs.map((w) => {
        let y = w.data();
        return { at: Fa(y.at), ok: y.success !== !1, device: y.device || y.ua || "", ip: y.ip || "" };
      })
    };
  });
});

// src/books.js
var ts = C((ga) => {
  "use strict";
  var { onCall: So } = Q(), { onSchedule: Nl } = Zt(), Va = H(), { db: Cl, HttpsError: Il, REGION: Qn } = Va, le = null;
  try {
    le = Mt();
  } catch {
    le = null;
  }
  var vo = 864e5, Tc = 6 * 36e5, Ya = (e) => new Date(e + Tc).toISOString().slice(0, 10), El = (e) => Date.parse(e + "T00:00:00Z") - Tc, R = (e) => {
    let t = Number(e);
    return Number.isFinite(t) ? t : 0;
  }, De = (e) => Math.round(R(e) * 100) / 100, Dl = (e, t = "createdAt") => {
    let a = e && e[t];
    return a && typeof a == "object" && a.__ts ? a.__ts : typeof a == "number" ? a : 0;
  }, Ml = ["bet", "win", "game_bet", "game_win", "game_refund", "game_win_reversal"], $o = ["super", "finance"], Ee = (e) => `coalesce((data->'${e}'->>'__ts')::numeric::bigint, case when jsonb_typeof(data->'${e}') = 'number' then (data->>'${e}')::numeric::bigint end, 0)`, Ac = (e) => String(e || "other").trim().toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 24) || "other", Rl = (e) => {
    let t = /Paid\s+([\d.]+)\s*\(fee\s*([\d.]+)\)/i.exec(String(e || ""));
    return t ? { net: R(t[1]), fee: R(t[2]) } : null;
  };
  function Sc(e) {
    let t = R(e.amount);
    switch (e.type) {
      case "deposit":
        return { dep: t, depN: 1 };
      case "deposit_refund":
        return { depRef: t, depRefN: 1 };
      case "bonus":
        return e.ref === "checkin" ? { checkin: t } : { bonus: t };
      case "referral":
        return { ref: t };
      case "commission":
        return { com: t };
      case "lottery":
        return { lotSell: t, lotN: 1 };
      case "lottery_win":
        return { lotWin: t };
      case "lottery_refund":
        return { lotRef: t };
      case "fee":
        return { fee: t };
      case "admin_adjust":
        return e.direction === "out" ? { adjOut: t } : { adjIn: t };
      case "bet":
      case "game_bet":
        return { bet: t, betN: 1 };
      case "win":
      case "game_win":
        return { win: t };
      case "game_refund":
        return { bet: -t };
      case "game_win_reversal":
        return { win: -t };
      case "game_day":
        return e.direction === "out" ? { bet: t, betN: R(e.rounds) } : { win: t };
      default:
        return null;
    }
  }
  var Ol = /* @__PURE__ */ new Set(["firstDep", "firstAt"]), Ul = /* @__PURE__ */ new Set(["lastDep", "lastWd", "lastAt"]);
  function Ja(e, t) {
    for (let [a, n] of Object.entries(t))
      n != null && (typeof n == "number" ? Ol.has(a) ? e[a] = e[a] ? Math.min(e[a], n) : n : Ul.has(a) ? e[a] = Math.max(R(e[a]), n) : e[a] = De(R(e[a]) + n) : typeof n == "object" ? (e[a] = e[a] && typeof e[a] == "object" ? e[a] : {}, Ja(e[a], n)) : typeof n == "string" && (e[a] || (e[a] = n)));
    return e;
  }
  async function Bl(e, t) {
    for (let a = 0; a < t.length; a += 500) {
      let n = t.slice(a, a + 500);
      await e`insert into public.docs (path, collection, id, data) select * from jsonb_to_recordset(${e.json(n)}::jsonb) as x(path text, collection text, id text, data jsonb)
      on conflict (path) do update set data = excluded.data`;
    }
  }
  async function vc(e, t) {
    let a = [...t.keys()];
    if (!a.length) return;
    let n = /* @__PURE__ */ new Map();
    for (let o = 0; o < a.length; o += 2e3) (await e`select path, data from public.docs where path = any(${a.slice(o, o + 2e3)}) for update`).forEach((i) => n.set(i.path, i.data));
    let s = a.map((o) => {
      let [i, r] = o.split("/");
      return { path: o, collection: i, id: r, data: Ja(n.get(o) || {}, t.get(o)) };
    });
    await Bl(e, s);
  }
  var za = null;
  async function es() {
    return !le || !le.sql ? { ok: !1, error: "db" } : za || (za = (async () => {
      let e = 0;
      for (let t = 0; t < 20; t++) {
        let a = await Pl();
        if (e += a.rows, !a.more) return { ok: !0, rows: e, upTo: a.upTo };
      }
      return { ok: !0, rows: e, more: !0 };
    })().finally(() => {
      za = null;
    }), za);
  }
  async function Pl() {
    return le.sql.begin(async (t) => {
      await t`insert into public.docs (path, collection, id, data) values ('books/meta', 'books', 'meta', '{"upTo":0}'::jsonb) on conflict (path) do nothing`;
      let [a] = await t`select data from public.docs where path = 'books/meta' for update`, n = R(a.data.upTo), s = Date.now() - 12e4;
      if (s <= n) return { rows: 0, upTo: n };
      let o = await t.unsafe(`select id, data, ${Ee("createdAt")} as ts from public.docs where collection = 'transactions' and ${Ee("createdAt")} >= $1 and ${Ee("createdAt")} < $2 order by 3 limit 20001`, [n, s]), i = !1;
      if (o.length > 2e4) {
        for (i = !0, s = Number(o[2e4].ts); o.length && Number(o[o.length - 1].ts) >= s; ) o.pop();
        o.length || (o.push(...await t.unsafe(`select id, data, ${Ee("createdAt")} as ts from public.docs where collection = 'transactions' and ${Ee("createdAt")} = $1`, [s])), s += 1);
      }
      let r = await t.unsafe(`select id, data, ${Ee("reviewedAt")} as ts from public.docs where collection = 'withdrawals' and data->>'status' in ('approved','rejected') and ${Ee("reviewedAt")} >= $1 and ${Ee("reviewedAt")} < $2`, [n, s]), d = await t.unsafe(`select id, data, ${Ee("reviewedAt")} as ts from public.docs where collection = 'deposits' and data->>'status' = 'rejected' and ${Ee("reviewedAt")} >= $1 and ${Ee("reviewedAt")} < $2`, [n, s]), c = /* @__PURE__ */ new Map(), u = (m, f) => {
        c.has(m) || c.set(m, {}), Ja(c.get(m), f);
      }, l = (m, f, p) => {
        u("books/all", f), u("books/d_" + Ya(m), p ? { ...f, ...p } : f);
      };
      for (let m of o) {
        let f = m.data, p = Number(m.ts), w = Sc(f);
        if (!w || !f.uid) continue;
        let y = {};
        f.type === "deposit" && (w.m = { [Ac(f.note)]: { n: String(f.note || "").slice(0, 30), i: R(f.amount), iN: 1 } }, y.depU = { [f.uid]: 1 }), l(p, w, y);
        let h = {};
        f.type === "deposit" ? Object.assign(h, { dep: R(f.amount), depN: 1, firstDep: p, lastDep: p }) : f.type === "deposit_refund" ? Object.assign(h, { dep: -R(f.amount), depN: -1 }) : ["bonus", "referral", "commission"].includes(f.type) ? h.bonus = R(f.amount) : f.type === "lottery" ? h.lotSell = R(f.amount) : f.type === "lottery_win" ? h.lotWin = R(f.amount) : f.type === "lottery_refund" ? h.lotSell = -R(f.amount) : w.bet !== void 0 ? h.bet = w.bet : w.win !== void 0 ? h.win = w.win : f.type === "fee" ? h.fee = R(f.amount) : f.type === "admin_adjust" && (h[f.direction === "out" ? "adjOut" : "adjIn"] = R(f.amount)), Object.keys(h).length && u("userBooks/" + f.uid, h);
      }
      for (let m of r) {
        let f = m.data, p = Number(m.ts);
        f.status === "approved" ? (l(p, { wd: R(f.amount), wdNet: R(f.net), wdFee: R(f.fee), wdN: 1, m: { [Ac(f.methodName)]: { n: String(f.methodName || "").slice(0, 30), o: R(f.net), oN: 1 } } }, { wdU: { [f.uid]: 1 } }), u("userBooks/" + f.uid, { wd: R(f.amount), wdN: 1, lastWd: p })) : l(p, { wdRejN: 1 });
      }
      for (let m of d) l(Number(m.ts), { depRejN: 1 });
      return await vc(t, c), await t`update public.docs set data = data || ${t.json({ upTo: s, at: Date.now() })}::jsonb where path = 'books/meta'`, { rows: o.length + r.length + d.length, upTo: s, more: i };
    });
  }
  async function $c() {
    let e = await Cl.doc("books/meta").get();
    return e.exists ? R(e.data().upTo) : 0;
  }
  var Ll = (e) => e.reduce((t, a) => Ja(t, Object.fromEntries(Object.entries(a).filter(([n]) => !["depU", "wdU", "at", "upTo"].includes(n)))), {});
  function To(e, t) {
    e = e || {};
    let a = { ...e };
    return delete a.depU, delete a.wdU, a.depUsers = e.depU ? Object.keys(e.depU).length : void 0, a.wdUsers = e.wdU ? Object.keys(e.wdU).length : void 0, a.netCash = De(R(e.dep) - R(e.depRef) - R(e.wdNet)), Object.assign(a, t || {});
  }
  ga.booksTick = Nl({ region: Qn, schedule: "every 15 minutes", timeZone: "Asia/Dhaka", timeoutSeconds: 120 }, async () => {
    await es();
  });
  ga.adminBooks = So({ region: Qn, timeoutSeconds: 120 }, async (e) => {
    Va.requireRole(e, $o);
    let t = e.data || {};
    if (!le || !le.sql) throw new Il("unavailable", "Database not ready.");
    let a = await es().catch((w) => ({ ok: !1, error: String(w.message || w) })), n = /^\d{4}-\d{2}-\d{2}$/, s = n.test(t.from || "") ? t.from : null, o = n.test(t.to || "") ? t.to : Ya(Date.now()), [i] = await le.sql`select data from public.docs where path = 'books/all'`, r = s || Ya(Date.now() - 365 * vo), d = await le.sql`select id, data from public.docs where collection = 'books' and id >= ${"d_" + r} and id <= ${"d_" + o} order by id`, c = s ? To(Ll(d.map((w) => w.data)), {
      depUsers: new Set(d.flatMap((w) => Object.keys(w.data.depU || {}))).size,
      wdUsers: new Set(d.flatMap((w) => Object.keys(w.data.wdU || {}))).size
    }) : null, u = d.slice(-62).map((w) => ({ day: w.id.slice(2), dep: De(w.data.dep), wd: De(w.data.wdNet), depN: R(w.data.depN), wdN: R(w.data.wdN) })), [l] = await le.sql`select count(*) filter (where (data->>'depN')::numeric > 0)::int as dep, count(*) filter (where (data->>'wdN')::numeric > 0)::int as wd from public.docs where collection = 'userBooks'`, [m] = await le.sql`select coalesce(sum(coalesce((data->'balances'->>'main')::numeric,0) + coalesce((data->'balances'->>'winning')::numeric,0) + coalesce((data->'balances'->>'referral')::numeric,0) + coalesce((data->'balances'->>'commission')::numeric,0)),0)::float as b, count(*)::int as n from public.docs where collection = 'users'`, f = await le.sql`select collection, count(*)::int as n, coalesce(sum((data->>'amount')::numeric),0)::float as a from public.docs where collection in ('deposits','withdrawals') and data->>'status' = 'pending' group by collection`, p = Object.fromEntries(f.map((w) => [w.collection, { n: w.n, a: De(w.a) }]));
    return {
      all: To(i ? i.data : {}, { depUsers: l.dep, wdUsers: l.wd }),
      period: c,
      from: s,
      to: o,
      series: u,
      balances: De(m.b),
      players: m.n,
      pending: { deposits: p.deposits || { n: 0, a: 0 }, withdrawals: p.withdrawals || { n: 0, a: 0 } },
      upTo: a.upTo || await $c(),
      roll: a.ok ? void 0 : a.error,
      firstDay: (await le.sql`select min(id) as d from public.docs where collection = 'books' and id like 'd\\_%'`)[0].d
    };
  });
  ga.adminBooksUsers = So({ region: Qn }, async (e) => {
    Va.requireRole(e, $o);
    let t = e.data || {}, a = ["dep", "wd", "net", "bonus"].includes(t.sort) ? t.sort : "dep", n = String(t.q || "").trim().slice(0, 40), s = a === "net" ? "coalesce((b.data->>'dep')::numeric,0) - coalesce((b.data->>'wd')::numeric,0)" : `coalesce((b.data->>'${a}')::numeric,0)`, o = "%" + n.replace(/[%_\\]/g, (r) => "\\" + r) + "%", i = await le.sql.unsafe(`select b.id, b.data, u.data->>'username' as username, u.data->>'name' as name, u.data->>'phone' as phone from public.docs b
    left join public.docs u on u.path = 'users/' || b.id where b.collection = 'userBooks' ${n ? "and (u.data->>'username' ilike $1 or u.data->>'name' ilike $1 or u.data->>'phone' ilike $1 or b.id = $2)" : ""}
    order by ${s} desc limit 100`, n ? [o, n] : []);
    return { sort: a, list: i.map((r) => ({
      uid: r.id,
      username: r.username || "",
      name: r.name || "",
      dep: De(r.data.dep),
      depN: R(r.data.depN),
      wd: De(r.data.wd),
      wdN: R(r.data.wdN),
      bonus: De(r.data.bonus),
      bet: De(r.data.bet),
      win: De(r.data.win),
      lot: De(R(r.data.lotSell) - R(r.data.lotWin)),
      firstDep: R(r.data.firstDep),
      lastDep: R(r.data.lastDep),
      lastWd: R(r.data.lastWd),
      net: De(R(r.data.dep) - R(r.data.wd))
    })) };
  });
  var kc = {
    deposit: "\u09A1\u09BF\u09AA\u09CB\u099C\u09BF\u099F",
    deposit_refund: "\u09A1\u09BF\u09AA\u09CB\u099C\u09BF\u099F \u09AB\u09C7\u09B0\u09A4",
    withdraw: "\u0989\u0987\u09A5\u09A1\u09CD\u09B0 \u09AA\u09C7\u09AE\u09C7\u09A8\u09CD\u099F",
    bonus: "\u09AC\u09CB\u09A8\u09BE\u09B8",
    referral: "\u09B0\u09C7\u09AB\u09BE\u09B0 \u09AA\u09C1\u09B0\u09B8\u09CD\u0995\u09BE\u09B0",
    commission: "\u09B0\u09C7\u09AB\u09BE\u09B0 \u0995\u09AE\u09BF\u09B6\u09A8",
    lottery: "\u09B2\u099F\u09BE\u09B0\u09BF \u099F\u09BF\u0995\u09BF\u099F",
    lottery_win: "\u09B2\u099F\u09BE\u09B0\u09BF \u09AA\u09C1\u09B0\u09B8\u09CD\u0995\u09BE\u09B0",
    lottery_refund: "\u09B2\u099F\u09BE\u09B0\u09BF \u09AB\u09C7\u09B0\u09A4",
    fee: "\u09AB\u09BF",
    admin_adjust: "\u0985\u09CD\u09AF\u09BE\u09A1\u09AE\u09BF\u09A8 \u09B8\u09AE\u09A8\u09CD\u09AC\u09AF\u09BC"
  };
  function _c(e, t) {
    let a = e.type;
    if (!kc[a]) return null;
    let n = R(e.amount), s;
    if (a === "withdraw") {
      let i = Rl(e.note);
      if (!i) return null;
      n = i.net, s = -1;
    } else a === "deposit" || a === "lottery" || a === "fee" ? s = 1 : a === "admin_adjust" ? s = e.direction === "out" ? 1 : -1 : s = -1;
    let o = a === "bonus" && e.ref === "checkin" ? "\u099A\u09C7\u0995-\u0987\u09A8" : kc[a];
    return { t: Dl(e), ty: a, label: o, u: t || "", uid: e.uid, a: De(n), s, note: a === "deposit" ? String(e.note || "") : a === "bonus" ? String(e.note || "").slice(0, 40) : "" };
  }
  async function xl(e, t) {
    let a = El(e), n = a + vo, s = /* @__PURE__ */ new Map(), o = await le.sql.unsafe(`select id, data from public.docs where collection = 'transactions' and data->>'type' not in (${Ml.map((c) => `'${c}'`).join(",")}, 'game_day') and ${Ee("createdAt")} >= $1 and ${Ee("createdAt")} < $2 order by ${Ee("createdAt")} limit 5000`, [a, n]), i = {}, r = [...new Set(o.map((c) => c.data.uid))].filter(Boolean);
    for (let c = 0; c < r.length; c += 500) (await le.sql`select id, data->>'username' as u from public.docs where collection = 'users' and id = any(${r.slice(c, c + 500)})`).forEach((u) => {
      i[u.id] = u.u;
    });
    o.forEach((c) => {
      let u = _c(c.data, i[c.data.uid]);
      u && s.set(c.id, u);
    });
    let d = 0;
    if (t) for (let c of await t(e)) {
      if (c.c !== "tx" || s.has(c.id)) continue;
      let u = _c(c.d || c, c.u);
      u && (s.set(c.id, u), d++);
    }
    return { lines: [...s.values()].sort((c, u) => c.t - u.t), fromArchive: d };
  }
  ga.adminBookDay = So({ region: Qn, timeoutSeconds: 120 }, async (e) => {
    Va.requireRole(e, $o);
    let t = String((e.data || {}).day || "");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(t)) throw Va.bad("Invalid day.");
    t >= Ya(Date.now() - 3 * vo) && await es().catch(() => null);
    let [a] = await le.sql`select data from public.docs where path = ${"books/d_" + t}`, n = No().__archive, { lines: s, fromArchive: o } = await xl(t, n && n.moneyOfDay), [i] = await le.sql`select min(id) as d from public.docs where collection = 'books' and id like 'd\\_%'`;
    return { day: t, book: To(a ? a.data : {}), lines: s.slice(0, 3e3), more: s.length > 3e3, count: s.length, fromArchive: o, firstDay: i.d ? i.d.slice(2) : null };
  });
  ga.__books = { rollup: es, dayKey: Ya, txEffect: Sc, upToNow: $c, mergeDocs: vc, add: Ja };
});

// src/archive.js
var No = C((He) => {
  "use strict";
  var Za = ve("zlib"), { onCall: It } = Q(), { onSchedule: Nc } = Zt(), Se = H(), Be = Ea().helpers, { db: J, HttpsError: ya, REGION: ct } = Se, oe = null;
  try {
    oe = Mt();
  } catch {
    oe = null;
  }
  var Cc = ["bet", "win", "game_bet", "game_win", "game_refund", "game_win_reversal"], Ct = 864e5, Ic = 6 * 36e5, rt = (e) => new Date(e + Ic).toISOString().slice(0, 10), Xa = (e) => Date.parse(e + "T00:00:00Z") - Ic, B = (e) => {
    let t = Number(e);
    return Number.isFinite(t) ? t : 0;
  }, ss = (e, t = "createdAt") => {
    let a = e && e[t];
    return a && typeof a == "object" && a.__ts ? a.__ts : typeof a == "number" ? a : 0;
  }, Co = { fetch: (...e) => (Se.storageFetch || globalThis.fetch)(...e) };
  async function os() {
    let e = await J.doc("settings/archive").get(), t = e.exists ? e.data() : {};
    return {
      enabled: t.enabled !== !1,
      afterDays: Math.max(1, Math.min(30, Math.round(B(t.afterDays) || 1))),
      keepDays: Math.max(1, Math.min(365, Math.round(B(t.keepDays) || 90))),
      moneyDays: Math.max(2, Math.min(90, Math.round(B(t.moneyDays) || 7))),
      moneyKeep: Math.max(0, Math.min(3650, Math.round(B(t.moneyKeep) || 0))),
      backupKeep: Math.max(1, Math.min(30, Math.round(B(t.backupKeep) || 7))),
      backup: t.backup !== !1
    };
  }
  async function is(e, t) {
    let a = await Be.presign("PUT", e, { expires: 300, contentType: "application/gzip" }), n = await Co.fetch(a, { method: "PUT", headers: { "content-type": "application/gzip" }, body: t });
    if (!n.ok) throw new Error("upload failed " + n.status);
    let s = await Be.headObject(e);
    if (!s.exists || s.size && s.size !== t.length) throw new Error("upload not confirmed");
  }
  async function Ec(e) {
    let t = await Co.fetch(await Be.presign("GET", e, { expires: 120 }), { method: "GET" });
    if (!t.ok) throw new ya("unavailable", "\u0986\u09B0\u09CD\u0995\u09BE\u0987\u09AD \u09AB\u09BE\u0987\u09B2 \u09AA\u09A1\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964");
    let a = await t.arrayBuffer();
    return Za.gunzipSync(Buffer.from(a)).toString("utf8");
  }
  async function Dc(e) {
    let t = {}, a = [...new Set(e)].filter(Boolean);
    for (let n = 0; n < a.length; n += 500)
      (await oe.sql`select id, data->>'username' as u from public.docs where collection = 'users' and id = any(${a.slice(n, n + 500)})`).forEach((o) => {
        t[o.id] = o.u || "";
      });
    return t;
  }
  async function Io(e, t) {
    let a = J.doc(`archiveDays/${e}`), n = await a.get(), s = n.exists ? n.data() : { day: e, parts: [], rows: 0, ag: 0, bytes: 0 };
    t.money ? (s.money = [...s.money || [], t.key], s.mrows = B(s.mrows) + B(t.rows), s.mbytes = B(s.mbytes) + B(t.bytes)) : (s.parts = [...s.parts || [], t.key], s.rows = B(s.rows) + B(t.rows), s.ag = B(s.ag) + B(t.ag), s.bytes = B(s.bytes) + B(t.bytes)), s.updatedAt = Date.now(), await a.set(s);
  }
  async function ql(e) {
    let t = await oe.sql`select path, id, data from public.docs where collection = 'transactions' and data->>'type' = any(${Cc})
    and coalesce((data->'createdAt'->>'__ts')::numeric::bigint, 0) < ${e} order by coalesce((data->'createdAt'->>'__ts')::numeric::bigint, 0) limit 20000`;
    if (!t.length) return 0;
    let a = await Dc(t.map((s) => s.data.uid)), n = /* @__PURE__ */ new Map();
    t.forEach((s) => {
      let o = rt(ss(s.data) || e - 1);
      n.has(o) || n.set(o, []), n.get(o).push(s);
    });
    for (let [s, o] of n) {
      let i = o.map((m) => {
        let f = m.data;
        return JSON.stringify({ c: "tx", id: m.id, t: ss(f), uid: f.uid, u: a[f.uid] || "", ty: f.type, d: f.direction, a: B(f.amount), b: f.bucket || "main", g: f.note || "", r: f.ref || "" });
      }), r = Za.gzipSync(Buffer.from(i.join(`
`) + `
`, "utf8")), d = `archive/rounds/${s}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.jsonl.gz`;
      await is(d, r);
      let c = /* @__PURE__ */ new Map();
      o.forEach((m) => {
        let f = m.data, p = String(f.note || "").replace(/ \(free spin\)$| bet cancelled$| win cancelled$/, ""), w = [f.uid, p, f.bucket || "main", f.direction === "out" ? "out" : "in"].join("|"), y = c.get(w) || { uid: f.uid, g: p, b: f.bucket || "main", d: f.direction === "out" ? "out" : "in", a: 0, n: 0 };
        y.a += B(f.amount), /bet$/.test(f.type) && (y.n += 1), c.set(w, y);
      });
      let u = Xa(s) + Ct - 1e3, l = [...c.values()].filter((m) => m.a > 0).map((m, f) => {
        let p = `gd_${s.replace(/-/g, "")}_${Date.now().toString(36)}_${f}`;
        return { path: `transactions/${p}`, collection: "transactions", id: p, data: {
          uid: m.uid,
          type: "game_day",
          direction: m.d,
          amount: Math.round(m.a * 100) / 100,
          bucket: m.b,
          note: m.g,
          gameCode: m.g,
          rounds: m.n,
          day: s,
          ref: "day:" + s,
          createdAt: { __ts: u }
        } };
      });
      await oe.sql.begin(async (m) => {
        for (let p = 0; p < l.length; p += 500) {
          let w = l.slice(p, p + 500);
          await m`insert into public.docs (path, collection, id, data) select * from jsonb_to_recordset(${m.json(w)}::jsonb) as x(path text, collection text, id text, data jsonb)`;
        }
        let f = o.map((p) => p.path);
        for (let p = 0; p < f.length; p += 5e3) await m`delete from public.docs where path = any(${f.slice(p, p + 5e3)})`;
      }), await Io(s, { key: d, rows: o.length, bytes: r.length });
    }
    return t.length;
  }
  async function jl(e) {
    let t = await oe.sql`select path, id, data from public.docs where collection = 'agTransactions' and coalesce((data->>'at')::numeric::bigint, 0) < ${e} order by coalesce((data->>'at')::numeric::bigint, 0) limit 20000`;
    if (!t.length) return 0;
    let a = /* @__PURE__ */ new Map();
    t.forEach((n) => {
      let s = rt(B(n.data.at) || e - 1);
      a.has(s) || a.set(s, []), a.get(s).push(n);
    });
    for (let [n, s] of a) {
      let o = Za.gzipSync(Buffer.from(s.map((d) => JSON.stringify({ c: "ag", id: d.id, ...d.data })).join(`
`) + `
`, "utf8")), i = `archive/rounds/${n}/${Date.now()}-ag-${Math.random().toString(36).slice(2, 7)}.jsonl.gz`;
      await is(i, o);
      let r = s.map((d) => d.path);
      for (let d = 0; d < r.length; d += 5e3) await oe.sql`delete from public.docs where path = any(${r.slice(d, d + 5e3)})`;
      await Io(n, { key: i, ag: s.length, bytes: o.length });
    }
    return t.length;
  }
  async function Gl(e, t) {
    let a = rt(Date.now() - e * Ct), n = t > 0 ? rt(Date.now() - t * Ct) : "", s = await J.collection("archiveDays").get(), o = 0;
    for (let i of s.docs) {
      let r = i.data(), d = i.id < a && (r.parts || []).length, c = n && i.id < n && (r.money || []).length;
      if (!(!d && !c)) {
        if (d) {
          for (let u of r.parts || []) await Be.deleteObject(u);
          r.parts = [], r.rows = 0, r.ag = 0, r.bytes = 0, r.gamePurgedAt = Date.now();
        }
        if (c) {
          for (let u of r.money || []) await Be.deleteObject(u);
          r.money = [], r.mrows = 0, r.mbytes = 0;
        }
        !(r.parts || []).length && !(r.money || []).length ? await J.doc(`archiveDays/${i.id}`).delete() : await J.doc(`archiveDays/${i.id}`).set(r), o++;
      }
    }
    return o;
  }
  var as = (e, t) => `select path, id, data from public.docs where collection = '${e}' ${t}`, it = (e) => `coalesce((data->'${e}'->>'__ts')::numeric::bigint, case when jsonb_typeof(data->'${e}') = 'number' then (data->>'${e}')::numeric::bigint end, 0)`;
  async function Hl(e, t) {
    let n = Math.min(e, t), s = Cc.map((f) => `'${f}'`).join(","), o = await oe.sql.unsafe(as("transactions", `and data->>'type' not in (${s}) and ${it("createdAt")} < $1 order by ${it("createdAt")} limit 8000`), [n]), i = await oe.sql.unsafe(as("deposits", `and data->>'status' <> 'pending' and ${it("createdAt")} < $1 and ${it("reviewedAt")} < $2 order by ${it("createdAt")} limit 8000`), [n, t]), r = await oe.sql.unsafe(as("withdrawals", `and data->>'status' in ('approved','rejected') and ${it("createdAt")} < $1 and ${it("reviewedAt")} < $2 order by ${it("createdAt")} limit 8000`), [n, t]), d = await oe.sql.unsafe(as("lotteryTickets", `and ${it("createdAt")} < $1 and data->>'lotteryId' in (select id from public.docs where collection = 'lotteries' and data->>'status' in ('drawn','cancelled')) order by ${it("createdAt")} limit 8000`), [n]), c = [...o.map((f) => ["tx", f]), ...i.map((f) => ["dep", f]), ...r.map((f) => ["wd", f]), ...d.map((f) => ["tk", f])];
    if (!c.length) return 0;
    let u = await Dc(c.map(([, f]) => f.data.uid)), l = /* @__PURE__ */ new Map();
    c.forEach(([f, p]) => {
      let w = rt(ss(p.data) || n - 1);
      l.has(w) || l.set(w, []), l.get(w).push([f, p]);
    });
    let m = ts().__books;
    for (let [f, p] of l) {
      let w = p.map(([_, g]) => JSON.stringify({ c: _, id: g.id, t: ss(g.data), u: u[g.data.uid] || g.data.username || "", d: g.data })), y = Za.gzipSync(Buffer.from(w.join(`
`) + `
`, "utf8")), h = `archive/money/${f}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.jsonl.gz`;
      await is(h, y);
      let T = /* @__PURE__ */ new Map();
      p.forEach(([_, g]) => {
        if (_ !== "tx" || !g.data.uid) return;
        let A = g.data, k = ["main", "winning", "referral", "commission"].includes(A.bucket) ? A.bucket : "main", N = "userBooks/" + A.uid;
        T.has(N) || T.set(N, { carry: {} });
        let D = T.get(N).carry;
        D[k] = Math.round((B(D[k]) + B(A.amount) * (A.direction === "out" ? -1 : 1)) * 100) / 100;
      }), await oe.sql.begin(async (_) => {
        await m.mergeDocs(_, T);
        let g = p.map(([, A]) => A.path);
        for (let A = 0; A < g.length; A += 5e3) await _`delete from public.docs where path = any(${g.slice(A, A + 5e3)})`;
      }), await Io(f, { key: h, rows: p.length, bytes: y.length, money: !0 });
    }
    return c.length;
  }
  async function Eo(e) {
    if (!Be.configured()) return [];
    let t = await J.doc(`archiveDays/${e}`).get();
    if (!t.exists) return [];
    let a = [];
    for (let n of t.data().money || []) {
      let s = await Ec(n);
      for (let o of s.split(`
`))
        if (o)
          try {
            a.push(JSON.parse(o));
          } catch {
          }
    }
    return a;
  }
  async function Do(e) {
    let t = J.doc("archiveMeta/backup");
    if (!Be.configured())
      return await t.set({ lastRun: Date.now(), ok: !1, error: "storage", by: e }, { merge: !0 }), { ok: !1, error: "storage" };
    let a = await os();
    if (e === "auto" && !a.backup) return { ok: !1, error: "off" };
    let n = rt(Date.now()), s = Date.now();
    try {
      let o = Za.createGzip({ level: 6 }), i = [];
      o.on("data", (p) => i.push(p));
      let r = new Promise((p, w) => {
        o.on("end", p), o.on("error", w);
      }), d = "", c = 0;
      for (; ; ) {
        let p = await oe.sql`select path, collection, id, data from public.docs where path > ${d} order by path limit 5000`;
        if (!p.length || (o.write(p.map((w) => JSON.stringify(w)).join(`
`) + `
`) || await new Promise((w) => o.once("drain", w)), c += p.length, d = p[p.length - 1].path, p.length < 5e3)) break;
      }
      o.end(), await r;
      let u = Buffer.concat(i), l = `backup/full/${n}-${Date.now().toString(36)}.jsonl.gz`;
      await is(l, u), await J.doc(`backups/${n}`).set({ day: n, key: l, rows: c, bytes: u.length, at: Date.now(), by: e, ms: Date.now() - s });
      let m = (await J.collection("backups").get()).docs.map((p) => ({ id: p.id, ...p.data() })).sort((p, w) => p.id < w.id ? 1 : -1);
      for (let p of m.slice(a.backupKeep))
        await Be.deleteObject(p.key).catch(() => null), await J.doc(`backups/${p.id}`).delete();
      let f = { ok: !0, lastRun: Date.now(), rows: c, bytes: u.length, by: e, error: "" };
      return await t.set(f, { merge: !0 }), f;
    } catch (o) {
      let i = { ok: !1, lastRun: Date.now(), error: String(o && o.message || o).slice(0, 200), by: e };
      return await t.set(i, { merge: !0 }), i;
    }
  }
  async function Mo(e) {
    let t = J.doc("archiveMeta/state");
    if (!Be.configured())
      return await t.set({ lastRun: Date.now(), ok: !1, error: "storage", by: e }, { merge: !0 }), { ok: !1, error: "storage" };
    if (!oe || !oe.sql) return { ok: !1, error: "db" };
    let a = await os();
    if (e === "auto" && !a.enabled) return { ok: !1, error: "off" };
    let n = Xa(rt(Date.now())), s = 0, o = 0, i = 0, r = 0, d = "", c = Date.now();
    try {
      let l = ts().__books;
      await l.rollup();
      let m = await l.upToNow(), f = Math.min(n - (a.afterDays - 1) * Ct, m), p = n - Math.max(3, a.afterDays) * Ct, w = n - (a.moneyDays - 1) * Ct;
      for (let y = 0; y < 40 && Date.now() - c < 9e4; y++) {
        let h = await ql(f);
        if (s += h, h < 2e4) break;
      }
      for (let y = 0; y < 20 && Date.now() - c < 12e4; y++) {
        let h = await Hl(w, m);
        if (i += h, h < 8e3) break;
      }
      for (let y = 0; y < 20 && Date.now() - c < 14e4; y++) {
        let h = await jl(p);
        if (o += h, h < 2e4) break;
      }
      r = await Gl(a.keepDays, a.moneyKeep);
    } catch (l) {
      d = String(l && l.message || l).slice(0, 200);
    }
    let u = { ok: !d, rounds: s, ag: o, money: i, purged: r, error: d, lastRun: Date.now(), by: e };
    return await t.set(u, { merge: !0 }), u;
  }
  He.archiveTick = Nc({ region: ct, schedule: "0 3 * * *", timeZone: "Asia/Dhaka", timeoutSeconds: 300 }, async () => {
    await Mo("auto");
  });
  He.adminArchiveRun = It({ region: ct, timeoutSeconds: 300 }, async (e) => {
    let t = Se.requireRole(e, ["super", "finance"]);
    return Mo(t);
  });
  He.adminArchiveStatus = It({ region: ct }, async (e) => {
    Se.requireRole(e, ["super", "finance"]);
    let [t, a, n] = await Promise.all([os(), J.doc("archiveMeta/state").get(), J.collection("archiveDays").get()]), s = null;
    if (oe && oe.sql)
      try {
        let [o] = await oe.sql`select pg_database_size(current_database())::bigint as b`, i = await oe.sql`select collection, count(*)::int as n from public.docs where collection in ('transactions','agTransactions','notifications','auditLogs','loginEvents','deposits','withdrawals','users') group by collection`;
        s = { bytes: Number(o.b), counts: Object.fromEntries(i.map((r) => [r.collection, r.n])) };
      } catch {
        s = null;
      }
    return {
      configured: Be.configured(),
      cfg: t,
      state: a.exists ? a.data() : null,
      db: s,
      backup: (await J.doc("archiveMeta/backup").get()).data() || null,
      days: n.docs.map((o) => ({
        day: o.id,
        rows: B(o.data().rows),
        ag: B(o.data().ag),
        bytes: B(o.data().bytes) + B(o.data().mbytes),
        parts: (o.data().parts || []).length,
        mrows: B(o.data().mrows),
        mparts: (o.data().money || []).length
      })).sort((o, i) => o.day < i.day ? 1 : -1)
    };
  });
  He.adminArchiveDay = It({ region: ct, timeoutSeconds: 120 }, async (e) => {
    Se.requireRole(e, ["super", "finance", "support"]);
    let t = e.data || {}, a = String(t.day || "");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(a)) throw Se.bad("Invalid day.");
    let n = await J.doc(`archiveDays/${a}`).get();
    if (!n.exists) throw new ya("not-found", "\u098F\u0987 \u09A6\u09BF\u09A8\u09C7\u09B0 \u0986\u09B0\u09CD\u0995\u09BE\u0987\u09AD \u09A8\u09C7\u0987\u0964");
    let s = String(t.q || "").trim().toLowerCase().slice(0, 60), o = String(t.game || "").slice(0, 120), i = 3e3, r = [], d = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map(), u = 0, l = 0, m = 0, f = /* @__PURE__ */ new Set();
    for (let p of n.data().parts || []) {
      if (/-ag-/.test(p)) continue;
      let w = await Ec(p);
      for (let y of w.split(`
`)) {
        if (!y) continue;
        let h;
        try {
          h = JSON.parse(y);
        } catch {
          continue;
        }
        if (h.c !== "tx" || (c.set(h.g, (c.get(h.g) || 0) + 1), o && h.g !== o) || s && !(String(h.u).toLowerCase().includes(s) || String(h.uid).toLowerCase().startsWith(s) || String(h.g).toLowerCase().includes(s))) continue;
        u++, f.add(h.uid), h.d === "out" ? l += h.a : m += h.a;
        let T = h.uid + "|" + h.g, _ = d.get(T) || { u: h.u || h.uid.slice(0, 8), uid: h.uid, g: h.g, n: 0, bet: 0, win: 0 };
        /bet$/.test(h.ty) && _.n++, h.d === "out" ? _.bet += h.a : _.win += h.a, d.set(T, _), r.length < i && r.push({ t: h.t, u: h.u, uid: h.uid, g: h.g, ty: h.ty, d: h.d, a: h.a, b: h.b });
      }
    }
    return r.sort((p, w) => p.t - w.t), {
      day: a,
      total: u,
      players: f.size,
      bet: Math.round(l * 100) / 100,
      win: Math.round(m * 100) / 100,
      truncated: u > r.length,
      rows: r,
      groups: [...d.values()].sort((p, w) => w.bet - p.bet).slice(0, 200),
      games: [...c.entries()].sort((p, w) => w[1] - p[1]).slice(0, 60).map(([p, w]) => ({ g: p, n: w }))
    };
  });
  He.adminArchiveDownload = It({ region: ct }, async (e) => {
    Se.requireRole(e, ["super", "finance"]);
    let t = String((e.data || {}).day || ""), a = await J.doc(`archiveDays/${t}`).get();
    if (!a.exists) throw new ya("not-found", "\u098F\u0987 \u09A6\u09BF\u09A8\u09C7\u09B0 \u0986\u09B0\u09CD\u0995\u09BE\u0987\u09AD \u09A8\u09C7\u0987\u0964");
    return { files: await Promise.all((a.data().parts || []).map(async (n) => ({ name: n.split("/").pop(), url: await Be.presign("GET", n, { expires: 300 }) }))) };
  });
  He.backupTick = Nc({ region: ct, schedule: "30 2 * * *", timeZone: "Asia/Dhaka", timeoutSeconds: 300 }, async () => {
    await Do("auto");
  });
  He.adminBackups = It({ region: ct, timeoutSeconds: 300 }, async (e) => {
    let t = Se.requireRole(e, ["super", "finance"]), a = e.data || {};
    if (a.run) {
      if (e.auth.token.role !== "super") throw new ya("permission-denied", "\u09B6\u09C1\u09A7\u09C1 Super Admin \u098F\u0996\u09A8\u0987 \u09AC\u09CD\u09AF\u09BE\u0995\u0986\u09AA \u099A\u09BE\u09B2\u09BE\u09A4\u09C7 \u09AA\u09BE\u09B0\u09AC\u09C7\u0964");
      await Do(t);
    }
    if (a.download) {
      let o = await J.doc(`backups/${String(a.download).slice(0, 12)}`).get();
      if (!o.exists) throw new ya("not-found", "\u098F\u0987 \u09AC\u09CD\u09AF\u09BE\u0995\u0986\u09AA \u09A8\u09C7\u0987\u0964");
      return Se.audit(null, t, "backup_download", { day: o.id }), { url: await Be.presign("GET", o.data().key, { expires: 300 }) };
    }
    let n = (await J.collection("backups").get()).docs.map((o) => ({ day: o.id, rows: B(o.data().rows), bytes: B(o.data().bytes), at: B(o.data().at), by: o.data().by || "" })).sort((o, i) => o.day < i.day ? 1 : -1), s = await J.doc("archiveMeta/backup").get();
    return { configured: Be.configured(), list: n, state: s.exists ? s.data() : null, cfg: await os() };
  });
  He.adminArchiveSearch = It({ region: ct, timeoutSeconds: 120 }, async (e) => {
    Se.requireRole(e, ["super", "finance", "support"]);
    let t = e.data || {}, a = String(t.q || "").trim().toLowerCase().slice(0, 60);
    if (a.length < 3) throw Se.bad("\u0985\u09A8\u09CD\u09A4\u09A4 \u09E9\u099F\u09BE \u0985\u0995\u09CD\u09B7\u09B0 \u09B2\u09BF\u0996\u09C1\u09A8\u0964");
    let n = /^\d{4}-\d{2}-\d{2}$/, s = n.test(t.to || "") ? t.to : rt(Date.now()), o = n.test(t.from || "") ? t.from : rt(Xa(s) - 30 * Ct);
    if (Xa(s) - Xa(o) > 62 * Ct) throw Se.bad("\u098F\u0995\u09AC\u09BE\u09B0\u09C7 \u09B8\u09B0\u09CD\u09AC\u09CB\u099A\u09CD\u099A \u09EC\u09E8 \u09A6\u09BF\u09A8 \u0996\u09CB\u0981\u099C\u09BE \u09AF\u09BE\u09AF\u09BC\u0964");
    let i = (await J.collection("archiveDays").get()).docs.filter((c) => c.id >= o && c.id <= s && (c.data().money || []).length).map((c) => c.id).sort().reverse(), r = [], d = 0;
    for (let c of i) {
      for (let u of await Eo(c)) {
        d++;
        let l = u.d || {};
        if ([u.u, l.uid, l.username, l.trxId, l.accountNumber, l.senderNumber, l.holderName, l.note, l.ref, u.id].map((f) => String(f || "").toLowerCase()).some((f) => f.includes(a)) && (r.push({ day: c, c: u.c, id: u.id, t: u.t, u: u.u, uid: l.uid, type: l.type || "", status: l.status || "", amount: B(l.amount), net: B(l.net), method: l.methodName || "", trxId: l.trxId || "", account: l.accountNumber || "", direction: l.direction || "", note: String(l.note || "").slice(0, 80), number: l.number }), r.length >= 300))
          break;
      }
      if (r.length >= 300) break;
    }
    return { q: a, from: o, to: s, days: i.length, scanned: d, hits: r };
  });
  He.myOldMonths = It({ region: ct }, async (e) => {
    Se.authUid(e);
    let t = (await J.collection("archiveDays").get()).docs.filter((a) => (a.data().money || []).length).map((a) => a.id.slice(0, 7));
    return { months: [...new Set(t)].sort().reverse() };
  });
  var ns = /* @__PURE__ */ new Map();
  He.myOldHistory = It({ region: ct, timeoutSeconds: 120 }, async (e) => {
    let t = Se.authUid(e), a = String((e.data || {}).month || "");
    if (!/^\d{4}-\d{2}$/.test(a)) throw Se.bad("Invalid month.");
    let n = Date.now(), o = (ns.get(t) || []).filter((u) => n - u < 36e5);
    if (o.length >= 20) throw new ya("resource-exhausted", "\u098F\u0995\u099F\u09C1 \u09AA\u09B0\u09C7 \u0986\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09C1\u09A8\u0964");
    o.push(n), ns.set(t, o), ns.size > 5e3 && ns.clear();
    let i = await J.doc("settings/content").get(), r = i.exists && i.data().features && i.data().features.histgames === !0, d = (await J.collection("archiveDays").get()).docs.filter((u) => u.id.startsWith(a) && (u.data().money || []).length).map((u) => u.id).sort(), c = [];
    for (let u of d) for (let l of await Eo(u)) {
      let m = l.d || {};
      if (m.uid === t)
        if (l.c === "tx") {
          if (!r && m.type === "game_day") continue;
          c.push({ k: "tx", id: l.id, t: l.t, type: m.type, direction: m.direction, amount: B(m.amount), bucket: m.bucket || "main", note: String(m.note || "").slice(0, 80) });
        } else l.c === "dep" ? c.push({ k: "dep", id: l.id, t: l.t, amount: B(m.amount), status: m.status, method: m.methodName || "", trxId: m.trxId || "" }) : l.c === "wd" ? c.push({ k: "wd", id: l.id, t: l.t, amount: B(m.amount), net: B(m.net), status: m.status, method: m.methodName || "", account: String(m.accountNumber || "").replace(/^(.{3}).*(.{3})$/, "$1\u2022\u2022\u2022$2") }) : l.c === "tk" && c.push({ k: "tk", id: l.id, t: l.t, number: m.number, won: !!m.won, lottery: m.lotteryTitle || "" });
    }
    return c.sort((u, l) => l.t - u.t), { month: a, items: c.slice(0, 2e3), more: c.length > 2e3 };
  });
  He.__archive = { runArchive: Mo, runBackup: Do, moneyOfDay: Eo, net: Co, dayKey: rt };
});

// src/index.js
var Ds = C((Qe) => {
  "use strict";
  Object.assign(
    Qe,
    Li(),
    Qi(),
    ar(),
    cr(),
    lr(),
    fr(),
    po(),
    tc(),
    rc(),
    lc(),
    fc(),
    Ea(),
    bc(),
    Ns(),
    No(),
    ts(),
    bt(),
    Sa()
  );
  delete Qe.ensureUserDoc;
  delete Qe.LOBBY;
  delete Qe.forceLogoutOne;
  delete Qe.helpers;
  delete Qe.__net;
  delete Qe.__archive;
  delete Qe.__books;
  delete Qe.__ctl;
  delete Qe.__tga;
});

// supa/handler.js
var Oc = C((Wm, Rc) => {
  "use strict";
  var X = Mt(), { HttpsError: Oo } = Q(), Fl = {
    "invalid-argument": 400,
    "failed-precondition": 400,
    "out-of-range": 400,
    unauthenticated: 401,
    "permission-denied": 403,
    "not-found": 404,
    "already-exists": 409,
    aborted: 409,
    "resource-exhausted": 429,
    cancelled: 499,
    internal: 500,
    unknown: 500,
    "data-loss": 500,
    unimplemented: 501,
    unavailable: 503,
    "deadline-exceeded": 504
  }, Wl = (e) => String(e).toUpperCase().replace(/-/g, "_"), Kl = null, Qa = () => Kl ||= Ds();
  function Mc(e) {
    return {
      "access-control-allow-origin": X.env.ALLOWED_ORIGIN || "*",
      "access-control-allow-headers": "authorization, apikey, content-type, x-client-info, x-supabase-api-version",
      "access-control-allow-methods": "POST, GET, OPTIONS",
      "access-control-max-age": "86400",
      vary: "origin",
      ...e
    };
  }
  var Pe = (e, t, a) => ({ status: e, headers: Mc({ "content-type": "application/json", "cache-control": "no-store", ...a || {} }), body: JSON.stringify(t) }), zl = (e) => e instanceof Oo || e && e.name === "HttpsError" ? Pe(Fl[e.code] || 500, { error: { status: Wl(e.code), code: e.code, message: e.message, details: e.details === void 0 ? null : e.details } }) : (console.error("unhandled", e && e.stack || e), Pe(500, { error: { status: "INTERNAL", code: "internal", message: "Something went wrong on the server. Please try again.", details: null } })), rs = X.tokenCache = /* @__PURE__ */ new Map();
  async function Vl(e) {
    if (X.verifyToken) return X.verifyToken(e);
    let t = rs.get(e);
    if (t && t.exp > Date.now()) return t.user;
    let a = String(X.env.SUPABASE_URL || "").replace(/\/$/, "") + "/auth/v1/user", n = await X.fetch(a, { headers: { apikey: X.env.SUPABASE_ANON_KEY || X.env.SUPABASE_SERVICE_ROLE_KEY || "", authorization: "Bearer " + e } });
    if (!n.ok) return null;
    let s = await n.json();
    if (!s || !s.id) return null;
    let o = { uid: s.id, email: s.email || "", confirmed: !!s.email_confirmed_at, app: s.app_metadata || {}, lastSignIn: s.last_sign_in_at };
    return rs.set(e, { user: o, exp: Date.now() + (Number(X.env.TOKEN_CACHE_MS) >= 0 && X.env.TOKEN_CACHE_MS !== void 0 && X.env.TOKEN_CACHE_MS !== "" ? Number(X.env.TOKEN_CACHE_MS) : 3e3) }), rs.size > 500 && rs.clear(), o;
  }
  var Yl = (e) => e && {
    uid: e.uid,
    token: { uid: e.uid, email: e.email, email_verified: e.confirmed || !X.requireVerified(), admin: e.app.admin === !0, role: e.app.role || null, lim: Array.isArray(e.app.lim) ? e.app.lim : null, auth_time: e.lastSignIn ? Math.floor(Date.parse(e.lastSignIn) / 1e3) : void 0 }
  }, cs = (e) => e == null ? Buffer.alloc(0) : Buffer.from(e), Jl = (e) => {
    let t = {};
    for (let [a, n] of Object.entries(e || {})) t[String(a).toLowerCase()] = n;
    return t;
  }, Ro = (e, t) => {
    if (e = String(e || ""), t = String(t || ""), !e || !t || e.length !== t.length) return !1;
    let a = 0;
    for (let n = 0; n < e.length; n++) a |= e.charCodeAt(n) ^ t.charCodeAt(n);
    return a === 0;
  }, ds = X.rateLimit = X.rateLimit || /* @__PURE__ */ new Map(), Xl = /* @__PURE__ */ new Set(["submitDeposit", "depositPick", "requestWithdraw", "supportSend", "claimBonus", "claimCheckin", "completeRegistration", "wdCardChange", "buyLotteryTickets", "claimRefMilestone", "myOldHistory", "revokeMySessions", "adEvent"]);
  function Zl(e, t) {
    let a = Xl.has(t), n = Number(a ? X.env.RATE_STRICT || 40 : X.env.RATE_ALL || 900);
    if (!(n > 0) || !e) return !1;
    let s = Date.now(), o = e + "|" + (a ? t : "*"), i = ds.get(o);
    return (!i || s - i.t > 6e4) && (i = { t: s, n: 0 }, ds.set(o, i)), ds.size > 2e4 && ds.clear(), ++i.n > n ? (i.n === n + 1 && console.warn("rate-limited", o), !0) : !1;
  }
  async function Ql(e) {
    let t = Jl(e.headers), a = String(e.method || "GET").toUpperCase();
    if (a === "OPTIONS") return { status: 204, headers: Mc(), body: "" };
    let s = new URL(e.url, "http://x").pathname, o = s.indexOf("/api/");
    o >= 0 ? s = s.slice(o + 4) : s.endsWith("/api") && (s = "/"), s = s.replace(/\/+$/, "") || "/";
    try {
      if (s === "/health") return Pe(200, { ok: !0, time: Date.now() });
      if (s === "/agw" || s.startsWith("/agw/")) {
        let p = Qa().agCallback, w = { status: 200, headers: {}, body: "" }, y = { status(h) {
          return w.status = h, y;
        }, set(h) {
          return Object.assign(w.headers, h), y;
        }, send(h) {
          return w.body = h, y;
        } };
        return await p({ method: a, path: s, url: s, headers: t, rawBody: cs(e.body), ip: t["x-forwarded-for"] ? String(t["x-forwarded-for"]).split(",")[0].trim() : "" }, y), { status: w.status, headers: { "cache-control": "no-store", ...w.headers }, body: typeof w.body == "string" ? w.body : JSON.stringify(w.body) };
      }
      if (s === "/tg") {
        if (!X.env.TELEGRAM_WEBHOOK_SECRET || !Ro(t["x-telegram-bot-api-secret-token"], X.env.TELEGRAM_WEBHOOK_SECRET)) return Pe(401, { ok: !1 });
        let p = null;
        try {
          p = JSON.parse(cs(e.body).toString("utf8") || "{}");
        } catch {
          p = null;
        }
        try {
          await Qa().telegramHook(p);
        } catch {
        }
        return Pe(200, { ok: !0 });
      }
      if (s === "/tgadmin") {
        if (!X.env.TELEGRAM_ADMIN_WEBHOOK_SECRET || !Ro(t["x-telegram-bot-api-secret-token"], X.env.TELEGRAM_ADMIN_WEBHOOK_SECRET)) return Pe(401, { ok: !1 });
        let p = null;
        try {
          p = JSON.parse(cs(e.body).toString("utf8") || "{}");
        } catch {
          p = null;
        }
        try {
          await Qa().tgadminHook(p);
        } catch (w) {
          console.error("tgadmin", w && w.message);
        }
        return Pe(200, { ok: !0 });
      }
      if (s.startsWith("/_cron/")) {
        if (!X.env.CRON_SECRET || !Ro(t["x-cron-secret"], X.env.CRON_SECRET)) return Pe(401, { error: { code: "unauthenticated", message: "bad secret" } });
        let p = Qa()[s.slice(7)];
        return !p || p.__kind !== "schedule" ? Pe(404, { error: { code: "not-found", message: "unknown job" } }) : (await p(), Pe(200, { ok: !0 }));
      }
      if (a !== "POST") return Pe(405, { error: { code: "invalid-argument", message: "POST only" } });
      let i = s.slice(1), r = Qa()[i];
      if (!r || r.__kind !== "call") return Pe(404, { error: { status: "NOT_FOUND", code: "not-found", message: "Unknown function." } });
      let d = null, c = /^Bearer\s+(.+)$/i.exec(t.authorization || "");
      if (c) {
        let p = await Vl(c[1]).catch(() => null);
        p && (d = Yl(p));
      }
      let u = {}, l = cs(e.body).toString("utf8");
      if (l)
        try {
          let p = JSON.parse(l);
          u = p && p.data !== void 0 ? p.data : p;
        } catch {
          throw new Oo("invalid-argument", "Bad JSON.");
        }
      let m = t["x-forwarded-for"] ? String(t["x-forwarded-for"]).split(",")[0].trim() : t["cf-connecting-ip"] || "";
      if (d && Zl("u:" + d.uid, i)) throw new Oo("resource-exhausted", "\u0985\u09A8\u09C7\u0995 \u09AC\u09C7\u09B6\u09BF \u0985\u09A8\u09C1\u09B0\u09CB\u09A7 \u2014 \u098F\u0995 \u09AE\u09BF\u09A8\u09BF\u099F \u09AA\u09B0\u09C7 \u0986\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09C1\u09A8\u0964");
      let f = await r({ data: u, auth: d, fn: i, rawRequest: { headers: t, ip: m } });
      return Pe(200, { result: f === void 0 ? null : f });
    } catch (i) {
      return zl(i);
    }
  }
  Rc.exports = { handle: Ql };
});

// supa/entry-deno.mjs
var Uc = xo(Mt(), 1), Bc = xo(Oc(), 1);
import em from "npm:postgres@3.4.4";
var Pc = {};
for (let e of [
  "SUPABASE_URL",
  "SUPABASE_ANON_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
  "CRON_SECRET",
  "REQUIRE_VERIFIED",
  "ALLOWED_ORIGIN",
  "SITE_URL",
  "S3_ENDPOINT",
  "S3_BUCKET",
  "S3_ACCESS_KEY_ID",
  "S3_SECRET_ACCESS_KEY",
  "S3_REGION",
  // v39 fix: the Telegram secrets were never passed in, so the support bot always said "token missing"
  "TELEGRAM_BOT_TOKEN",
  "TELEGRAM_CHAT_ID",
  "TELEGRAM_WEBHOOK_SECRET",
  "TELEGRAM_ADMIN_BOT_TOKEN",
  "TELEGRAM_ADMIN_CHAT_ID",
  "TELEGRAM_ADMIN_WEBHOOK_SECRET",
  "TELEGRAM_ADMIN_BOT_NAME",
  "RATE_ALL",
  "RATE_STRICT",
  "TOKEN_CACHE_MS"
]) Pc[e] = Deno.env.get(e) || "";
var tm = Deno.env.get("DB_URL") || Deno.env.get("SUPABASE_DB_URL"), am = em(tm, { max: 4, prepare: !1, idle_timeout: 20, connect_timeout: 10, onnotice() {
} });
Uc.default.configure({ sql: am, env: Pc });
Deno.serve(async (e) => {
  let t = {};
  e.headers.forEach((s, o) => {
    t[o] = s;
  });
  let a = e.method === "GET" || e.method === "HEAD" || e.method === "OPTIONS" ? void 0 : new Uint8Array(await e.arrayBuffer()), n = await (0, Bc.handle)({ method: e.method, url: e.url, headers: t, body: a });
  return new Response(n.status === 204 ? null : n.body, { status: n.status, headers: n.headers });
});
