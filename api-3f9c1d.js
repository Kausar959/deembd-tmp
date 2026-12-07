// @ts-nocheck
import { createRequire as __cr } from "node:module";
import { Buffer as __Buf } from "node:buffer";
import __proc from "node:process";
const require = __cr("file:///src/index.ts");
globalThis.Buffer = globalThis.Buffer || __Buf;
globalThis.process = globalThis.process || __proc;
var Hd = Object.create;
var br = Object.defineProperty;
var Kd = Object.getOwnPropertyDescriptor;
var Wd = Object.getOwnPropertyNames;
var zd = Object.getPrototypeOf, Vd = Object.prototype.hasOwnProperty;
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
var Yd = (e, t, a, n) => {
  if (t && typeof t == "object" || typeof t == "function")
    for (let s of Wd(t))
      !Vd.call(e, s) && s !== a && br(e, s, { get: () => t[s], enumerable: !(n = Kd(t, s)) || n.enumerable });
  return e;
};
var Ar = (e, t, a) => (a = e != null ? Hd(zd(e)) : {}, Yd(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  t || !e || !e.__esModule ? br(a, "default", { value: e, enumerable: !0 }) : a,
  e
));

// src/trace.js
var Ls = C((Tn) => {
  "use strict";
  var { AsyncLocalStorage: Jd } = ve("async_hooks"), Us = new Jd();
  Tn.run = (e) => Us.run({ t0: Date.now(), marks: [] }, e);
  Tn.mark = (e) => {
    let t = Us.getStore();
    t && t.marks.length < 40 && t.marks.push(`${e}@${Date.now() - t.t0}`);
  };
  Tn.summary = () => {
    let e = Us.getStore();
    return e ? e.marks.join(" ") : "";
  };
});

// supa/pgdb.js
var Oa = C((Tf, Sr) => {
  "use strict";
  var Xd = ve("crypto"), { mark: _t } = Ls(), Zd = {
    increment: (e) => ({ __op: "inc", n: e }),
    serverTimestamp: () => ({ __op: "ts" })
  }, Qd = {
    count: () => ({ aggregateType: "count" }),
    sum: (e) => ({ aggregateType: "sum", _field: e })
  }, eu = (e) => Object.defineProperties({ __ts: e }, {
    toMillis: { value: () => e },
    toDate: { value: () => new Date(e) },
    seconds: { value: Math.floor(e / 1e3) },
    nanoseconds: { value: e % 1e3 * 1e6 }
  });
  function vn(e) {
    if (Array.isArray(e)) return e.map(vn);
    if (e && typeof e == "object") {
      if (typeof e.__ts == "number" && Object.keys(e).length === 1) return eu(e.__ts);
      let t = {};
      for (let [a, n] of Object.entries(e)) t[a] = vn(n);
      return t;
    }
    return e;
  }
  function nt(e) {
    if (e instanceof Date) return { __ts: e.getTime() };
    if (Array.isArray(e)) return e.map(nt);
    if (e && typeof e == "object") {
      if (e.__op) return e;
      if (typeof e.toMillis == "function" && typeof e.__ts == "number") return { __ts: e.__ts };
      let t = {};
      for (let [a, n] of Object.entries(e)) n !== void 0 && (t[a] = nt(n));
      return t;
    }
    return e;
  }
  function $n(e, t) {
    if (t && t.__op === "inc") return (Number(e) || 0) + t.n;
    if (t && t.__op === "ts") return { __ts: Date.now() };
    if (Array.isArray(t)) return t.map((a) => $n(void 0, a));
    if (t && typeof t == "object" && typeof t.__ts != "number") {
      let a = {};
      for (let [n, s] of Object.entries(t)) a[n] = $n(void 0, s);
      return a;
    }
    return t;
  }
  function kr(e, t, a) {
    let n = t.split("."), s = e;
    for (let r = 0; r < n.length - 1; r++)
      (typeof s[n[r]] != "object" || s[n[r]] === null) && (s[n[r]] = {}), s = s[n[r]];
    let o = n[n.length - 1];
    s[o] = $n(s[o], a);
  }
  function jt(e, t) {
    for (let [a, n] of Object.entries(t))
      n && typeof n == "object" && !n.__op && !Array.isArray(n) && typeof n.__ts != "number" && e[a] && typeof e[a] == "object" && !Array.isArray(e[a]) && typeof e[a].__ts != "number" ? jt(e[a], n) : e[a] = $n(e[a], n);
    return e;
  }
  var Ps = (e) => {
    let t = e.lastIndexOf("/");
    return { collection: e.slice(0, t), id: e.slice(t + 1) };
  }, sa = class {
    constructor(t, a) {
      this.ref = t, this.id = t.id, this._d = a, this.exists = a !== void 0;
    }
    data() {
      return this._d === void 0 ? void 0 : vn(JSON.parse(JSON.stringify(this._d)));
    }
  }, _r = (e) => {
    let t = new Error("ALREADY_EXISTS " + e);
    return t.code = 6, t;
  }, tu = (e) => {
    let t = new Error("NOT_FOUND " + e);
    return t.code = 5, t;
  }, Bs = class {
    /** @param sql a `postgres` (porsager) client */
    constructor(t) {
      this.sql = t;
    }
    doc(t) {
      return new oa(this, t);
    }
    collection(t) {
      return new Nn(this, t);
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
      return _t("get"), n.length ? n[0].data : void 0;
    }
    /** v43: lock + read many docs in ONE round trip (locks taken in sorted order). Returns Map path → data|undefined. */
    async _lockReadMany(t, a) {
      let n = [...new Set(a)].sort(), s = /* @__PURE__ */ new Map();
      if (!n.length) return s;
      let [, o] = await Promise.all([
        t`select pg_advisory_xact_lock(hashtextextended(s.p, 0)) from (select p from unnest(${n}::text[]) as p order by p) s`,
        t`select path, data from public.docs where path = any(${n}::text[])`
      ]);
      _t("getMany");
      for (let r of n) s.set(r, void 0);
      for (let r of o) s.set(r.path, r.data);
      return s;
    }
    /**
     * Apply a list of buffered ops with a constant number of round trips (the DB may be far from the Edge Function):
     * 1 sorted advisory-lock statement, 1 read of every touched doc, 1 bulk upsert (+1 bulk delete, pipelined).
     * Ops on the same path are folded in order in memory, so semantics equal the old one-op-at-a-time loop.
     */
    async _applyAll(t, a, n) {
      if (!a.length) return;
      let s = [...new Set(a.map((f) => f.path))].sort(), o = /* @__PURE__ */ new Map();
      for (let f of a) o.has(f.path) || o.set(f.path, f);
      let r = (f) => {
        let p = o.get(f);
        return p.type === "set" && !p.merge;
      }, i = s.filter((f) => !(n && n.has(f)) && !r(f)), c = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Set();
      if (n) for (let f of s) n.has(f) && n.get(f) !== void 0 && (c.set(f, JSON.parse(JSON.stringify(n.get(f)))), d.add(f));
      if (i.length) {
        let [, f] = await Promise.all([
          t`select pg_advisory_xact_lock(hashtextextended(s.p, 0)) from (select p from unnest(${i}::text[]) as p order by p) s`,
          t`select path, data from public.docs where path = any(${i}::text[])`
        ]);
        _t("lock+read");
        for (let p of f)
          c.set(p.path, p.data), d.add(p.path);
      }
      for (let f of a) {
        let p = c.get(f.path);
        if (f.type === "delete") {
          c.set(f.path, void 0);
          continue;
        }
        let w;
        if (f.type === "create") {
          if (p !== void 0) throw _r(f.path);
          w = jt({}, nt(f.data));
        } else if (f.type === "set") w = f.merge && p ? jt(JSON.parse(JSON.stringify(p)), nt(f.data)) : jt({}, nt(f.data));
        else if (f.type === "update") {
          if (p === void 0) throw tu(f.path);
          w = JSON.parse(JSON.stringify(p));
          for (let [h, g] of Object.entries(nt(f.data))) kr(w, h, g);
        } else throw new Error("bad op " + f.type);
        c.set(f.path, w);
      }
      let u = [], m = [];
      for (let f of s) {
        let p = c.get(f);
        if (p === void 0) {
          (d.has(f) || r(f) && !(n && n.has(f))) && m.push(f);
          continue;
        }
        let { collection: w, id: h } = Ps(f);
        u.push({ path: f, collection: w, id: h, data: p });
      }
      let l = [];
      u.length && l.push(t`insert into public.docs (path, collection, id, data)
        select t.path, t.collection, t.id, t.data from jsonb_to_recordset(${t.json(u)}::jsonb) as t(path text, collection text, id text, data jsonb)
        on conflict (path) do update set data = excluded.data`), m.length && l.push(t`delete from public.docs where path = any(${m}::text[])`), await Promise.all(l), _t("write");
    }
    async _one(t) {
      return this.sql.begin((a) => this._applyAll(a, [t]));
    }
    /** Reads first, writes buffered and applied atomically (retried on deadlock / serialization failure like Firestore). */
    async runTransaction(t) {
      for (let a = 0; ; a++)
        try {
          return await this.sql.begin(async (n) => {
            _t("txopen");
            let s = [], o = /* @__PURE__ */ new Map(), r = async (l) => {
              let f = l.map((p) => p.path).filter((p) => !o.has(p));
              if (f.length === 1) o.set(f[0], await this._lockRead(n, f[0]));
              else if (f.length > 1) for (let [p, w] of await this._lockReadMany(n, f)) o.set(p, w);
              return l.map((p) => new sa(p, o.get(p.path)));
            }, i = null, c = async () => {
              let l = i;
              i = null;
              try {
                let f = await r(l.map((p) => p.ref));
                l.forEach((p, w) => p.res(f[w]));
              } catch (f) {
                l.forEach((p) => p.rej(f));
              }
            }, d = (l) => new Promise((f, p) => {
              if (o.has(l.path)) {
                f(new sa(l, o.get(l.path)));
                return;
              }
              i || (i = [], queueMicrotask(c)), i.push({ ref: l, res: f, rej: p });
            }), u = {
              get: async (l) => l instanceof oa ? d(l) : typeof l._exec == "function" ? l._exec(n) : l.get(),
              getAll: async (...l) => r(l),
              getMany: async (l) => r(l),
              set: (l, f, p = {}) => (s.push({ type: "set", path: l.path, data: f, merge: !!p.merge }), u),
              update: (l, f) => (s.push({ type: "update", path: l.path, data: f }), u),
              create: (l, f) => (s.push({ type: "create", path: l.path, data: f }), u),
              delete: (l) => (s.push({ type: "delete", path: l.path }), u)
            }, m = await t(u);
            return _t("fn"), await this._applyAll(n, s, o), _t("applied"), m;
          });
        } catch (n) {
          if ((n.code === "40P01" || n.code === "40001") && a < 4) {
            await new Promise((s) => setTimeout(s, 30 * (a + 1) + Math.random() * 40));
            continue;
          }
          throw n;
        }
    }
  }, oa = class {
    constructor(t, a) {
      this.db = t, this.path = a, this.id = a.split("/").pop();
    }
    async get() {
      let t = await this.db.sql`select data from public.docs where path = ${this.path}`;
      return new sa(this, t.length ? t[0].data : void 0);
    }
    /** Plain overwrite = one atomic upsert statement (1 round trip, no transaction). */
    async set(t, a = {}) {
      if (a.merge) return this.db._one({ type: "set", path: this.path, data: t, merge: !0 });
      let { collection: n, id: s } = Ps(this.path);
      await this.db.sql`insert into public.docs (path, collection, id, data) values (${this.path}, ${n}, ${s}, ${this.db.sql.json(jt({}, nt(t)))}::jsonb)
                      on conflict (path) do update set data = excluded.data`;
    }
    update(t) {
      return this.db._one({ type: "update", path: this.path, data: t });
    }
    /** create = one `insert … on conflict do nothing` (1 round trip); no row back → ALREADY_EXISTS. */
    async create(t) {
      let { collection: a, id: n } = Ps(this.path), s = await this.db.sql`insert into public.docs (path, collection, id, data) values (${this.path}, ${a}, ${n}, ${this.db.sql.json(jt({}, nt(t)))}::jsonb)
                                on conflict (path) do nothing returning path`;
      if (_t("create"), !s.length) throw _r(this.path);
    }
    delete() {
      return this.db._one({ type: "delete", path: this.path });
    }
    collection(t) {
      return new Nn(this.db, `${this.path}/${t}`);
    }
  }, xs = class e {
    constructor(t, a, n = [], s = [], o = null, r = null) {
      Object.assign(this, { db: t, path: a, f: n, o: s, lim: o, after: r });
    }
    where(t, a, n) {
      return new e(this.db, this.path, [...this.f, [t, a, nt(n)]], this.o, this.lim, this.after);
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
      let n = (await t`select * from public.fs_query(${this.path}::text, ${t.json(this.f)}::jsonb, ${t.json(this.o)}::jsonb, ${this.lim}::int, ${this.after ? this.after.ref.path : null}::text)`).map((s) => new sa(new oa(this.db, s.path), s.data));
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
  }, Nn = class extends xs {
    constructor(t, a) {
      super(t, a);
    }
    doc(t) {
      return new oa(this.db, `${this.path}/${t || Xd.randomBytes(10).toString("hex")}`);
    }
    async add(t) {
      let a = this.doc();
      return await a.set(t), a;
    }
  };
  Sr.exports = { PgDb: Bs, FieldValue: Zd, AggregateField: Qd, revive: vn, plain: nt, merge: jt, setPath: kr };
});

// supa/runtime.js
var St = C((vf, Tr) => {
  "use strict";
  var st = { sql: null, db: null, env: {}, fetch: (...e) => fetch(...e) };
  st.configure = ({ sql: e, env: t, fetch: a }) => {
    let { PgDb: n } = Oa();
    return st.sql = e, st.db = new n(e), st.env = t || {}, globalThis.__ENV = st.env, a && (st.fetch = a), st;
  };
  st.requireVerified = () => String(st.env.REQUIRE_VERIFIED || "0") === "1";
  Tr.exports = st;
});

// supa/shims/functions-https.js
var z = C(($f, vr) => {
  "use strict";
  var js = class extends Error {
    constructor(t, a, n) {
      super(a), this.code = t, this.details = n, this.name = "HttpsError";
    }
  }, au = (e, t) => {
    let a = typeof e == "function" ? e : t;
    return a.__kind = "call", a;
  }, nu = (e, t) => {
    let a = typeof e == "function" ? e : t;
    return a.__kind = "request", a;
  };
  vr.exports = { HttpsError: js, onCall: au, onRequest: nu };
});

// supa/shims/functions-v1.js
var Cr = C((Nf, Nr) => {
  "use strict";
  var $r = () => {
    let e = () => {
    };
    return e.__kind = "trigger", e;
  };
  Nr.exports = { region: () => ({ auth: { user: () => ({ onCreate: $r, onDelete: $r }) } }) };
});

// supa/shims/firebase-admin.js
var Ur = C((Cf, qs) => {
  "use strict";
  var ne = St(), { FieldValue: Mr, AggregateField: su } = Oa(), Rr = () => ne.db;
  Rr.FieldValue = Mr;
  var ou = new Proxy(Rr, { get: (e, t) => t === "FieldValue" ? Mr : t === "AggregateField" ? su : ne.db[t] && typeof ne.db[t] == "function" ? ne.db[t].bind(ne.db) : e[t] }), Ir = (e) => e && {
    uid: e.id,
    email: e.email || "",
    emailVerified: !!e.email_confirmed_at || !ne.requireVerified(),
    displayName: e.raw_user_meta_data && (e.raw_user_meta_data.displayName || e.raw_user_meta_data.name) || "",
    disabled: !!e.banned_until && new Date(e.banned_until).getTime() > Date.now(),
    customClaims: e.raw_app_meta_data || {}
  }, Er = (e) => {
    let t = new Error(e || "There is no user record");
    return t.code = "auth/user-not-found", t;
  }, ru = {
    async getUser(e) {
      let t = await ne.sql`select * from auth.users where id = ${e}::uuid`;
      if (!t.length) throw Er();
      return Ir(t[0]);
    },
    async getUserByEmail(e) {
      let t = await ne.sql`select * from auth.users where lower(email) = lower(${e}) limit 1`;
      if (!t.length) throw Er();
      return Ir(t[0]);
    },
    async updateUser(e, t) {
      t.displayName !== void 0 && await ne.sql`update auth.users set raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb) || ${ne.sql.json({ displayName: t.displayName })}::jsonb where id = ${e}::uuid`, t.disabled !== void 0 && (await ne.sql`update auth.users set banned_until = case when ${!!t.disabled}::boolean then 'infinity'::timestamptz else null end where id = ${e}::uuid`, ne.tokenCache && ne.tokenCache.clear());
    },
    async setCustomUserClaims(e, t) {
      await ne.sql`update auth.users set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || ${ne.sql.json(t)}::jsonb where id = ${e}::uuid`;
    },
    /** Kills every session of the user: their refresh tokens stop working and the access token is rejected on the next call. */
    async revokeRefreshTokens(e) {
      await ne.sql`delete from auth.sessions where user_id = ${e}::uuid`, ne.tokenCache && ne.tokenCache.clear();
    }
  }, Dr = (e) => e.startsWith("deposits/") ? { bucket: "deposits", name: e.slice(9) } : { bucket: "pub", name: e }, iu = () => ({
    bucket: () => ({
      file: (e) => ({
        async exists() {
          let t = Dr(e);
          return [(await ne.sql`select 1 from storage.objects where bucket_id = ${t.bucket} and name = ${t.name}`).length > 0];
        },
        async getMetadata() {
          let t = Dr(e), a = await ne.sql`select metadata from storage.objects where bucket_id = ${t.bucket} and name = ${t.name}`, n = a[0] && a[0].metadata || {};
          return [{ contentType: n.mimetype || n.contentType || "", size: Number(n.size) || 0 }];
        }
      })
    })
  }), cu = () => ({ sendEachForMulticast: async () => ({ responses: [] }) }), Or = { apps: [1], initializeApp() {
  }, firestore: ou, auth: () => ru, storage: iu, messaging: cu };
  qs.exports = Or;
  qs.exports.default = Or;
});

// src/staffperm.js
var Ua = C((If, Pr) => {
  "use strict";
  var Fs = {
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
  }, Lr = Object.keys(Fs), Gs = {};
  for (let [e, t] of Object.entries(Fs)) for (let a of t) (Gs[a] = Gs[a] || []).push(e);
  var Hs = (e) => e && Array.isArray(e.lim) ? e.lim.filter((t) => Lr.includes(t)) : [];
  function du(e, t) {
    let a = Gs[t];
    if (!a) return !1;
    let n = Hs(e);
    return a.some((s) => n.includes(s));
  }
  function uu(e, t) {
    let a = Hs(e), n = String(t).split("/"), s = (...o) => o.some((r) => a.includes(r));
    return n[0] === "paymentMethods" || n[0] === "paymentAccounts" ? s("payments") : n[0] === "banners" || n[0] === "legal" ? s("content") : n[0] === "bonuses" ? s("bonus") : n[0] === "lotteries" ? s("lottery") : n[0] === "games" ? s("games") : n[0] === "settings" && /^ban_/.test(n[1] || "") ? s("content") : n[0] === "settings" && n[1] === "support" ? s("support") : n[0] === "settings" && n[1] === "content" ? s("content", "support", "games") : !1;
  }
  Pr.exports = { APPS: Fs, KEYS: Lr, staffMay: du, staffMayWrite: uu, limOf: Hs };
});

// src/util.js
var x = C((Ef, xr) => {
  "use strict";
  var La = Ur(), { HttpsError: vt } = z();
  La.apps.length || La.initializeApp();
  var ra = La.firestore(), ia = La.firestore.FieldValue, lu = "asia-south1", Br = ["main", "winning", "referral", "commission"], mu = ["super", "finance", "support", "content", "payout", "staff"], Tt = (e) => Math.round((Number(e) + Number.EPSILON) * 100) / 100, qt = (e) => new vt("invalid-argument", e);
  function Ks(e) {
    if (!e.auth) throw new vt("unauthenticated", "Please sign in.");
    return e.auth.uid;
  }
  function fu(e) {
    let t = Ks(e);
    if (!e.auth.token.email_verified) throw new vt("failed-precondition", "Please verify your email first.");
    return t;
  }
  function pu(e, t) {
    let a = Ks(e), n = e.auth.token;
    if (n.admin === !0 && n.role === "staff" && t.some((s) => s !== "payout") && Ua().staffMay(n, e.fn)) return a;
    if (n.admin !== !0 || !t.includes(n.role)) throw new vt("permission-denied", "You do not have permission.");
    return a;
  }
  function wu(e, { min: t = 0.01, max: a = 1e9, label: n = "Amount" } = {}) {
    let s = Number(e);
    if (!Number.isFinite(s)) throw qt(`${n} must be a number.`);
    if (s < t) throw qt(`${n} must be at least ${t}.`);
    if (s > a) throw qt(`${n} must be at most ${a}.`);
    return Tt(s);
  }
  function hu(e, { min: t = 1, max: a = 200, label: n = "Value", pattern: s = null } = {}) {
    if (typeof e != "string") throw qt(`${n} is required.`);
    let o = e.trim();
    if (o.length < t || o.length > a) throw qt(`${n} must be ${t}-${a} characters.`);
    if (s && !s.test(o)) throw qt(`${n} has an invalid format.`);
    return o;
  }
  function gu(e) {
    if (!e) throw new vt("not-found", "User profile not found.");
    if (e.status !== "active") throw new vt("permission-denied", "This account is not active.");
  }
  function yu(e, t, a = ["main", "winning"]) {
    let n = Tt(t);
    if (Tt(a.reduce((r, i) => r + (Number(e?.[i]) || 0), 0)) < n) throw new vt("failed-precondition", "Insufficient balance.");
    let o = {};
    for (let r of a) {
      let i = Math.min(Number(e?.[r]) || 0, n);
      if (i > 0 && (o[r] = Tt(i), n = Tt(n - i)), n <= 0) break;
    }
    return o;
  }
  function bu(e, t, a) {
    let n = {};
    for (let [s, o] of Object.entries(a)) {
      if (!Br.includes(s)) throw new Error("bad bucket " + s);
      n[`balances.${s}`] = ia.increment(Tt(o));
    }
    e.update(t, n);
  }
  function Au(e, { uid: t, type: a, direction: n, amount: s, bucket: o = "main", note: r = "", ref: i = "" }) {
    e.set(ra.collection("transactions").doc(), {
      uid: t,
      type: a,
      direction: n,
      amount: Tt(s),
      bucket: o,
      note: r,
      ref: i,
      createdAt: ia.serverTimestamp()
    });
  }
  function ku(e, t, a, n, s = "info") {
    e.set(ra.collection("users").doc(t).collection("notifications").doc(), {
      title: a,
      body: n,
      type: s,
      read: !1,
      createdAt: ia.serverTimestamp()
    });
  }
  function _u(e, t) {
    let a = {};
    for (let [n, s] of Object.entries(t)) a[n] = ia.increment(s);
    e.set(ra.doc("stats/global"), a, { merge: !0 });
  }
  function Su(e, t, a, n = {}) {
    let s = ra.collection("auditLogs").doc(), o = { actorUid: t, action: a, detail: n, at: ia.serverTimestamp() };
    e ? e.set(s, o) : s.set(o);
  }
  async function Tu() {
    let e = await ra.doc("settings/site").get();
    return e.exists ? e.data() : {};
  }
  xr.exports = {
    admin: La,
    db: ra,
    FieldValue: ia,
    HttpsError: vt,
    REGION: lu,
    BUCKETS: Br,
    STAFF_ROLES: mu,
    round2: Tt,
    bad: qt,
    authUid: Ks,
    requireVerified: fu,
    requireRole: pu,
    amountOf: wu,
    str: hu,
    assertActive: gu,
    planDebit: yu,
    applyDelta: bu,
    ledger: Au,
    notify: ku,
    bumpStats: _u,
    audit: Su,
    siteSettings: Tu
  };
});

// src/staffcode.js
var Vs = C((Cn) => {
  "use strict";
  var { onCall: qr } = z(), Ws = x(), jr = St(), { db: zs, HttpsError: ca, REGION: Gr } = Ws, vu = "settings/staffLimits", Fr = /* @__PURE__ */ new Set(["staffCodeStatus", "staffCodeVerify", "bootstrap", "ownerInfo"]), da = /* @__PURE__ */ new Map(), Pa = { on: !1, exp: 0 };
  async function Hr() {
    if (Pa.exp > Date.now()) return Pa.on;
    let e = await zs.doc(vu).get();
    return Pa = { on: !!(e.exists && e.data().code === !0), exp: Date.now() + 3e4 }, Pa.on;
  }
  async function Kr(e) {
    let t = e.token.session_id;
    if (!t) return !1;
    let a = da.get(t);
    if (a && a.exp > Date.now()) return a.ok;
    let n = await zs.doc(`staffOk/${t}`).get(), s = !!(n.exists && n.data().uid === e.uid);
    return da.set(t, { ok: s, exp: Date.now() + (s ? 6e4 : 5e3) }), da.size > 2e3 && da.clear(), s;
  }
  async function $u(e, t) {
    if (!(Fr.has(t) || !await Hr()) && !await Kr(e))
      throw new ca("permission-denied", "CODE_REQUIRED: \u0987\u09AE\u09C7\u0987\u09B2\u09C7 \u09AA\u09BE\u09A0\u09BE\u09A8\u09CB \u0995\u09CB\u09A1 \u09A6\u09BF\u09AF\u09BC\u09C7 \u09B2\u0997\u0987\u09A8 \u09A8\u09BF\u09B6\u09CD\u099A\u09BF\u09A4 \u0995\u09B0\u09C1\u09A8\u0964");
  }
  var Wr = (e) => !!(e.auth && e.auth.token && e.auth.token.admin === !0);
  Cn.staffCodeStatus = qr({ region: Gr }, async (e) => {
    if (!e.auth) throw new ca("unauthenticated", "Sign in first.");
    if (!Wr(e)) return { need: !1, ok: !0 };
    let t = await Hr();
    return { need: t, ok: t ? await Kr(e.auth) : !0, email: e.auth.token.email || "" };
  });
  Cn.staffCodeVerify = qr({ region: Gr }, async (e) => {
    if (!e.auth || !Wr(e)) throw new ca("permission-denied", "Admin only.");
    let t = e.auth.token;
    if (!t.session_id) throw new ca("failed-precondition", "\u0986\u09AC\u09BE\u09B0 \u09B2\u0997\u0987\u09A8 \u0995\u09B0\u09C1\u09A8\u0964");
    if (!(t.amr || []).includes("password")) throw new ca("permission-denied", "\u0986\u0997\u09C7 \u09AA\u09BE\u09B8\u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u09A1 \u09A6\u09BF\u09AF\u09BC\u09C7 \u09B2\u0997\u0987\u09A8 \u0995\u09B0\u09C1\u09A8, \u09A4\u09BE\u09B0\u09AA\u09B0 \u0995\u09CB\u09A1 \u09A6\u09BF\u09A8\u0964");
    let a = String((e.data || {}).proof || "");
    if (!a || a.length > 8e3) throw Ws.bad("\u0995\u09CB\u09A1 \u09AF\u09BE\u099A\u09BE\u0987 \u09B9\u09AF\u09BC\u09A8\u09BF\u0964 \u0986\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09C1\u09A8\u0964");
    let n = jr.checkToken ? await jr.checkToken(a).catch(() => null) : null, s = n && n.iat && n.iat * 1e3 > Date.now() - 10 * 6e4;
    if (!n || n.uid !== e.auth.uid || !(n.amr || []).some((o) => o === "otp" || o === "magiclink") || !s) throw new ca("permission-denied", "\u0995\u09CB\u09A1 \u09A0\u09BF\u0995 \u09A8\u09AF\u09BC \u09AC\u09BE \u09AE\u09C7\u09AF\u09BC\u09BE\u09A6 \u09B6\u09C7\u09B7\u0964 \u09A8\u09A4\u09C1\u09A8 \u0995\u09CB\u09A1 \u09A8\u09BF\u09A8\u0964");
    return await zs.doc(`staffOk/${t.session_id}`).set({ uid: e.auth.uid, at: Date.now() }), da.delete(t.session_id), Ws.audit(null, e.auth.uid, "staff_code_ok", { sid: t.session_id.slice(0, 8) }), { ok: !0 };
  });
  Cn.__code = { gate: $u, reset: () => {
    Pa = { on: !1, exp: 0 }, da.clear();
  }, FREE: Fr };
});

// supa/shims/functions-scheduler.js
var ua = C((Mf, zr) => {
  "use strict";
  zr.exports = { onSchedule: (e, t) => {
    let a = typeof e == "function" ? e : t;
    return a.__kind = "schedule", a;
  } };
});

// src/lotdraw.js
var En = C((Rf, Xr) => {
  "use strict";
  var Vr = ve("crypto"), Gt = x(), { db: ft, FieldValue: Nu, HttpsError: Ys } = Gt, In = (e) => Vr.createHash("sha256").update(String(e)).digest("hex"), Yr = (e, t, a) => parseInt(In(`${e}:${t}:${a}`).slice(0, 12), 16) % a;
  async function Jr(e) {
    let t = ft.doc(`lotteries/${e}/private/seed`), a = await t.get();
    if (a.exists) return a.data();
    let n = Vr.randomBytes(32).toString("hex"), s = In(n);
    try {
      await t.create({ seed: n, hash: s, at: Date.now() });
    } catch (r) {
      let i = await t.get();
      if (i.exists) return i.data();
      throw r;
    }
    let o = await ft.doc(`lotteries/${e}`).get();
    return o.exists && !o.data().seedHash && await ft.doc(`lotteries/${e}`).update({ seedHash: s }), { seed: n, hash: s };
  }
  async function Cu(e, t) {
    if (!(await ft.doc(`lotteries/${e}`).get()).exists) throw new Ys("not-found", "Lottery not found.");
    return await Jr(e), ft.runTransaction(async (n) => {
      let s = ft.doc(`lotteries/${e}`), o = await n.get(s), r = o.data();
      if (!o.exists || !["open", "closed"].includes(r.status)) throw new Ys("failed-precondition", "Lottery cannot be drawn.");
      let c = (await n.get(ft.doc(`lotteries/${e}/private/seed`))).data().seed, d = await n.get(ft.collection("lotteryTickets").where("lotteryId", "==", e).where("status", "==", "active"));
      if (d.empty) throw new Ys("failed-precondition", "No tickets sold.");
      let u = d.docs.slice().sort((h, g) => (Number(h.data().number) || 0) - (Number(g.data().number) || 0)), m = u[Yr(c, e, u.length)], l = m.data(), f = Gt.round2(r.prize), p = ft.doc(`users/${l.uid}`), w = await n.get(p);
      return Gt.applyDelta(n, p, { winning: f }), Gt.ledger(n, { uid: l.uid, type: "lottery_win", direction: "in", amount: f, bucket: "winning", note: r.title, ref: e }), Gt.notify(n, l.uid, "You won the lottery! \u{1F389}", `${r.title}: ${f} added to your winnings.`, "lottery"), n.update(m.ref, { status: "won" }), n.update(s, {
        status: "drawn",
        winnerUid: l.uid,
        winnerName: w.data().username || "",
        winnerTicket: l.number,
        drawnAt: Nu.serverTimestamp(),
        drawSeed: c,
        seedHash: In(c),
        drawCount: u.length,
        drawBy: t === "auto" ? "auto" : "admin"
      }), Gt.bumpStats(n, { lotteryPayout: f }), Gt.audit(n, t === "auto" ? "system" : t, "lottery_drawn", { lotteryId: e, winner: l.uid, prize: f, auto: t === "auto" }), { winnerTicket: l.number, winnerUid: l.uid };
    });
  }
  Xr.exports = { sha: In, pickIndex: Yr, ensureSeed: Jr, drawLottery: Cu };
});

// src/features.js
var Ft = C((Of, Qr) => {
  "use strict";
  var Iu = x(), { db: Eu, HttpsError: Du } = Iu, Js = { lottery: !0, bonus: !0, referral: !0, refms: !0, checkin: !0, board: !0, livedraw: !0, chat: !0, whatsapp: !0, histgames: !1, sound: !0, wheel: !0 }, Ba = { at: 0, v: null };
  async function Zr() {
    if (Ba.v && Date.now() - Ba.at < 15e3) return Ba.v;
    let e = await Eu.doc("settings/content").get(), t = e.exists && e.data().features || {}, a = {};
    return Object.keys(Js).forEach((n) => {
      a[n] = typeof t[n] == "boolean" ? t[n] : Js[n];
    }), Ba = { at: Date.now(), v: a }, a;
  }
  var Mu = { lottery: "\u09B2\u099F\u09BE\u09B0\u09BF", bonus: "\u09AC\u09CB\u09A8\u09BE\u09B8", referral: "\u09B0\u09C7\u09AB\u09BE\u09B0\u09C7\u09B2", refms: "\u0987\u09A8\u09AD\u09BE\u0987\u099F \u09AA\u09C1\u09B0\u09B8\u09CD\u0995\u09BE\u09B0", checkin: "\u09A6\u09C8\u09A8\u09BF\u0995 \u099A\u09C7\u0995-\u0987\u09A8", chat: "\u09B8\u09BE\u09AA\u09CB\u09B0\u09CD\u099F \u099A\u09CD\u09AF\u09BE\u099F", wheel: "\u09B2\u09BE\u0995\u09BF \u099A\u09BE\u0995\u09BE" };
  async function Ru(e) {
    if (!(await Zr())[e]) throw new Du("failed-precondition", `${Mu[e] || e} \u098F\u0996\u09A8 \u09AC\u09A8\u09CD\u09A7 \u0986\u099B\u09C7\u0964 (This feature is turned off.)`);
  }
  Qr.exports = { features: Zr, requireFeature: Ru, DEFAULTS: Js, _reset: () => {
    Ba = { at: 0, v: null };
  } };
});

// src/growth.js
var ao = C((ae) => {
  "use strict";
  var { onCall: ke } = z(), { onSchedule: Ou } = ua(), S = x(), Uu = En(), { db: $, FieldValue: Xs, HttpsError: De, REGION: we } = S, G = (e) => {
    let t = Number(e);
    return Number.isFinite(t) ? t : 0;
  }, la = (e) => e && typeof e == "object" && e.__ts ? e.__ts : e && e.toMillis ? e.toMillis() : typeof e == "number" ? e : 0, eo = (e) => (e = String(e || ""), e ? e.slice(0, 2) + "***" : "***"), pt = () => globalThis.__ENV || process.env;
  async function Dn() {
    let e = await $.doc("settings/content").get();
    return e.exists ? e.data() : {};
  }
  function ni(e) {
    let t = e && e.refMs || {}, a = (Array.isArray(t.steps) ? t.steps : []).map((s) => ({ count: Math.round(G(s && s.count)), reward: S.round2(G(s && s.reward)) })).filter((s) => s.count >= 1 && s.count <= 1e5 && s.reward > 0 && s.reward <= 1e6).sort((s, o) => s.count - o.count).slice(0, 20), n = a.filter((s, o) => o === 0 || s.count !== a[o - 1].count);
    return { enabled: !!t.enabled && n.length > 0, minDeposit: Math.max(0, G(t.minDeposit)), bucket: t.bucket === "main" ? "main" : "referral", steps: n };
  }
  async function si(e) {
    let a = (await $.collection("users").where("referredBy", "==", e).limit(3e3).get()).docs.map((n) => ({ uid: n.id, username: n.data().username || "", at: la(n.data().createdAt), deposited: 0 }));
    for (let n = 0; n < a.length; n += 100) {
      let s = a.slice(n, n + 100), o = s.map((d) => d.uid), r = await $.collection("deposits").where("uid", "in", o).where("status", "==", "approved").get(), i = {};
      r.docs.forEach((d) => {
        let u = d.data();
        i[u.uid] = (i[u.uid] || 0) + G(u.amount);
      }), (await Promise.all(o.map((d) => $.doc(`userBooks/${d}`).get()))).forEach((d) => {
        d.exists && (i[d.id] = Math.max(i[d.id] || 0, G(d.data().dep)));
      }), s.forEach((d) => {
        d.deposited = S.round2(i[d.uid] || 0);
      });
    }
    return a;
  }
  var oi = (e, t) => e.filter((a) => t.minDeposit > 0 ? a.deposited >= t.minDeposit : a.deposited > 0 || t.minDeposit === 0).length;
  ae.refProgress = ke({ region: we }, async (e) => {
    let t = S.authUid(e), a = ni(await Dn()), n = await si(t), s = oi(n, a), o = await $.doc(`bonusClaims/${t}_refms`).get(), r = o.exists && Array.isArray(o.data().claimed) ? o.data().claimed : [];
    return {
      enabled: a.enabled,
      minDeposit: a.minDeposit,
      steps: a.steps,
      total: n.length,
      active: s,
      claimed: r,
      friends: n.sort((i, c) => c.at - i.at).slice(0, 100).map((i) => ({ name: eo(i.username), at: i.at, active: a.minDeposit > 0 ? i.deposited >= a.minDeposit : !0, deposited: i.deposited > 0 }))
    };
  });
  ae.claimRefMilestone = ke({ region: we }, async (e) => {
    await Ft().requireFeature("refms");
    let t = S.requireVerified(e), a = Math.round(G((e.data || {}).count)), n = ni(await Dn());
    if (!n.enabled) throw new De("failed-precondition", "Invite rewards are off.");
    let s = n.steps.find((r) => r.count === a);
    if (!s) throw S.bad("Unknown reward step.");
    let o = oi(await si(t), n);
    if (o < s.count) throw new De("failed-precondition", `\u0986\u09B0\u0993 ${s.count - o} \u099C\u09A8 \u09B8\u0995\u09CD\u09B0\u09BF\u09AF\u09BC \u09AC\u09A8\u09CD\u09A7\u09C1 \u09A6\u09B0\u0995\u09BE\u09B0\u0964`);
    return await $.runTransaction(async (r) => {
      let i = $.doc(`bonusClaims/${t}_refms`), c = $.doc(`users/${t}`), [d, u] = await Promise.all([r.get(i), r.get(c)]);
      S.assertActive(u.data());
      let m = d.exists && Array.isArray(d.data().claimed) ? d.data().claimed : [];
      if (m.includes(s.count)) throw new De("already-exists", "\u098F\u0987 \u09AA\u09C1\u09B0\u09B8\u09CD\u0995\u09BE\u09B0 \u0986\u0997\u09C7\u0987 \u09A8\u09C7\u0993\u09AF\u09BC\u09BE \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964");
      S.applyDelta(r, c, { [n.bucket]: s.reward }), S.ledger(r, { uid: t, type: "referral", direction: "in", amount: s.reward, bucket: n.bucket, note: `Invite reward \xB7 ${s.count} friends`, ref: "refms" }), S.notify(r, t, "Invite reward \u{1F389}", `${s.count} friends joined. +${s.reward}`, "referral"), r.set(i, { uid: t, kind: "refms", claimed: [...m, s.count], updatedAt: Date.now() }), S.bumpStats(r, { bonusPaid: s.reward });
    }), { ok: !0, reward: s.reward };
  });
  var ei = { mobile: /^01[3-9]\d{8}$/, bank: /^[0-9A-Za-z\- ]{6,30}$/, crypto: /^[0-9A-Za-z]{20,100}$/ };
  ae.wdCardList = ke({ region: we }, async (e) => {
    let t = S.authUid(e), a = await $.doc(`users/${t}/private/wdCards`).get(), n = a.exists && Array.isArray(a.data().list) ? a.data().list : [], s = await Promise.all(n.map((o) => $.doc(`paymentMethods/${o.methodId}`).get()));
    return { cards: n.map((o, r) => ({ ...o, index: r, fee: s[r].exists ? Math.max(0, G(s[r].data().cardChangeFee)) : 0, lock: s[r].exists ? s[r].data().cardLock === !0 : !1 })) };
  });
  ae.wdCardChange = ke({ region: we }, async (e) => {
    let t = S.requireVerified(e), a = e.data || {}, n = Math.round(G(a.index));
    if (n < 0 || n > 5) throw S.bad("Invalid card.");
    let s = S.str(a.methodId, { max: 80, label: "Method" }), o = S.str(a.accountNumber, { min: 6, max: 34, label: "Account number", pattern: /^[0-9A-Za-z+\- ]+$/ }).replace(/\s+/g, " "), r = S.str(a.holderName, { min: 2, max: 60, label: "Name" }), i = typeof a.bankName == "string" ? a.bankName.trim().slice(0, 60) : "", c = typeof a.branch == "string" ? a.branch.trim().slice(0, 60) : "", d = 0;
    return await $.runTransaction(async (u) => {
      let m = $.doc(`users/${t}/private/wdCards`), l = $.doc(`users/${t}`), [f, p, w] = await Promise.all([u.get(m), u.get(l), u.get($.doc(`paymentMethods/${s}`))]);
      S.assertActive(p.data());
      let h = f.exists && Array.isArray(f.data().list) ? f.data().list.slice() : [], g = h[n];
      if (!g) throw new De("not-found", "Card not found.");
      let T = await u.get($.doc(`paymentMethods/${g.methodId}`)), _ = w.data();
      if (!w.exists || _.enabled !== !0 || !["withdraw", "both"].includes(_.type || "both")) throw S.bad("This method is not available.");
      let y = _.kind || "mobile", A = y === "mobile" ? o.replace(/\s/g, "") : o;
      if (ei[y] && !ei[y].test(A)) throw S.bad(y === "mobile" ? "\u09AE\u09CB\u09AC\u09BE\u0987\u09B2 \u09A8\u09AE\u09CD\u09AC\u09B0 \u09E7\u09E7 \u09A1\u09BF\u099C\u09BF\u099F, 01 \u09A6\u09BF\u09AF\u09BC\u09C7 \u09B6\u09C1\u09B0\u09C1\u0964" : "\u09B8\u09A0\u09BF\u0995 \u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F \u09A8\u09AE\u09CD\u09AC\u09B0 \u09A6\u09BF\u09A8\u0964");
      if (y === "bank" && (i.length < 2 || c.length < 2)) throw S.bad("\u09AC\u09CD\u09AF\u09BE\u0982\u0995\u09C7\u09B0 \u09A8\u09BE\u09AE \u0993 \u09B6\u09BE\u0996\u09BE \u09A6\u09BF\u09A8\u0964");
      if (h.some((k, N) => N !== n && k.methodId === s)) throw S.bad("\u098F\u0987 \u09AE\u09C7\u09A5\u09A1\u09C7 \u0986\u0997\u09C7\u0987 \u0986\u09B0\u09C7\u0995\u099F\u09BE \u0995\u09BE\u09B0\u09CD\u09A1 \u0986\u099B\u09C7\u0964");
      if (g.methodId === s && g.accountNumber === A && (g.holderName || "") === r && (g.bankName || "") === i && (g.branch || "") === c) throw S.bad("\u0995\u09BF\u099B\u09C1 \u09AC\u09A6\u09B2\u09BE\u09AF\u09BC\u09A8\u09BF\u0964");
      if (d = T.exists ? Math.min(1e5, Math.max(0, S.round2(G(T.data().cardChangeFee)))) : 0, d > 0) {
        let k = S.planDebit(p.data().balances, d, ["main", "winning", "referral", "commission"]), N = {};
        for (let [F, E] of Object.entries(k)) N[F] = -E;
        S.applyDelta(u, l, N);
        for (let [F, E] of Object.entries(k)) S.ledger(u, { uid: t, type: "fee", direction: "out", amount: E, bucket: F, note: "Card number change", ref: "wdcard" });
        S.bumpStats(u, { feesCollected: d });
      }
      h[n] = { methodId: s, accountNumber: A, holderName: r, ...i ? { bankName: i, branch: c } : {}, savedAt: g.savedAt || Date.now(), changedAt: Date.now(), ...g.def ? { def: !0 } : {} }, u.set(m, { list: h, updatedAt: Date.now() }), S.notify(u, t, "Card updated", d > 0 ? `Withdraw card changed. Fee ${d}.` : "Withdraw card changed.", "withdraw"), S.audit(u, t, "wd_card_changed", { index: n, from: g.methodId, to: s, fee: d });
    }), { ok: !0, fee: d };
  });
  ae.wdCardDefault = ke({ region: we }, async (e) => {
    let t = S.requireVerified(e), a = Math.round(G((e.data || {}).index));
    if (a < 0 || a > 5) throw S.bad("Invalid card.");
    return await $.runTransaction(async (n) => {
      let s = $.doc(`users/${t}/private/wdCards`), [o, r] = await Promise.all([n.get(s), n.get($.doc(`users/${t}`))]);
      S.assertActive(r.data());
      let i = o.exists && Array.isArray(o.data().list) ? o.data().list.map((c) => ({ ...c })) : [];
      if (!i[a]) throw new De("not-found", "Card not found.");
      i.forEach((c, d) => {
        d === a ? c.def = !0 : delete c.def;
      }), n.set(s, { list: i, updatedAt: Date.now() }), S.audit(n, t, "wd_card_default", { index: a });
    }), { ok: !0 };
  });
  ae.wdCardDelete = ke({ region: we }, async (e) => {
    let t = S.requireVerified(e), a = Math.round(G((e.data || {}).index));
    if (a < 0 || a > 5) throw S.bad("Invalid card.");
    let n = 0;
    return await $.runTransaction(async (s) => {
      let o = $.doc(`users/${t}/private/wdCards`), r = $.doc(`users/${t}`), [i, c] = await Promise.all([s.get(o), s.get(r)]);
      S.assertActive(c.data());
      let d = i.exists && Array.isArray(i.data().list) ? i.data().list.map((l) => ({ ...l })) : [], u = d[a];
      if (!u) throw new De("not-found", "Card not found.");
      let m = await s.get($.doc(`paymentMethods/${u.methodId}`));
      if (n = m.exists ? Math.min(1e5, Math.max(0, S.round2(G(m.data().cardChangeFee)))) : 0, n > 0) {
        let l = S.planDebit(c.data().balances, n, ["main", "winning", "referral", "commission"]), f = {};
        for (let [p, w] of Object.entries(l)) f[p] = -w;
        S.applyDelta(s, r, f);
        for (let [p, w] of Object.entries(l)) S.ledger(s, { uid: t, type: "fee", direction: "out", amount: w, bucket: p, note: "Card removed", ref: "wdcard" });
        S.bumpStats(s, { feesCollected: n });
      }
      d.splice(a, 1), s.set(o, { list: d, updatedAt: Date.now() }), S.notify(s, t, "Card removed", n > 0 ? `Withdraw card removed. Fee ${n}.` : "Withdraw card removed.", "withdraw"), S.audit(s, t, "wd_card_removed", { index: a, method: u.methodId, fee: n });
    }), { ok: !0, fee: n };
  });
  var Zs = /* @__PURE__ */ new Map();
  async function Lu(e) {
    let t = Zs.get(e);
    if (t && t.at > Date.now() - 15e3) return t.v;
    let n = (await $.collection("lotteryTickets").where("lotteryId", "==", e).limit(3e3).get()).docs.map((i) => i.data()).filter((i) => i.status === "active" || i.status === "won").sort((i, c) => G(i.number) - G(c.number)), s = [...new Set(n.map((i) => i.uid))], o = {};
    for (let i = 0; i < s.length; i += 50)
      (await Promise.all(s.slice(i, i + 50).map((d) => $.doc(`users/${d}`).get()))).forEach((d) => {
        d.exists && (o[d.id] = d.data().username || "");
      });
    let r = { players: s.length, entries: n.slice(0, 600).map((i) => ({ t: i.number, n: eo(o[i.uid]), uid: i.uid })) };
    return Zs.set(e, { at: Date.now(), v: r }), r;
  }
  async function ri(e, t) {
    if (!t || t.autoDraw !== !0 || t.status !== "open" || !la(t.endsAt) || la(t.endsAt) > Date.now() || !(G(t.sold) > 0)) return !1;
    try {
      return await Uu.drawLottery(e, "auto"), Zs.delete(e), !0;
    } catch {
      return !1;
    }
  }
  ae.lotteryLive = ke({ region: we }, async (e) => {
    let t = S.authUid(e), a = S.str((e.data || {}).lotteryId, { max: 80 }), n = await $.doc(`lotteries/${a}`).get();
    if (!n.exists) throw new De("not-found", "Lottery not found.");
    await ri(a, n.data()) && (n = await $.doc(`lotteries/${a}`).get());
    let s = n.data(), o = await Lu(a);
    return {
      id: a,
      title: s.title || "",
      prize: G(s.prize),
      price: G(s.price),
      sold: G(s.sold),
      total: G(s.totalTickets),
      status: s.status,
      endsAt: la(s.endsAt),
      now: Date.now(),
      autoDraw: s.autoDraw === !0,
      seedHash: s.seedHash || "",
      drawSeed: s.status === "drawn" && s.drawSeed || "",
      drawCount: G(s.drawCount),
      winnerTicket: s.winnerTicket || null,
      winnerName: s.status === "drawn" ? eo(s.winnerName) : "",
      winnerIsMe: s.status === "drawn" && s.winnerUid === t,
      players: o.players,
      mine: o.entries.filter((r) => r.uid === t).map((r) => r.t),
      entries: o.entries.map((r) => ({ t: r.t, n: r.n }))
    };
  });
  async function ii() {
    let e = await $.collection("lotteries").where("status", "==", "open").limit(100).get(), t = 0;
    for (let a of e.docs) await ri(a.id, a.data()) && t++;
    return t;
  }
  ae.lotteryTick = Ou({ region: we, schedule: "every 1 minutes", timeZone: "Asia/Dhaka", timeoutSeconds: 120 }, async () => {
    await ii();
  });
  ae.lotteryAutoCheck = ke({ region: we }, async (e) => (S.authUid(e), { drawn: await ii() }));
  var Pu = ["deposit", "withdraw", "account", "game", "other"], Bu = { deposit: "\u09A1\u09BF\u09AA\u09CB\u099C\u09BF\u099F", withdraw: "\u0989\u0987\u09A5\u09A1\u09CD\u09B0", account: "\u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F", game: "\u0997\u09C7\u09AE", other: "\u0985\u09A8\u09CD\u09AF\u09BE\u09A8\u09CD\u09AF" }, ci = { fetch: (e, t = {}) => fetch(e, { signal: AbortSignal.timeout(8e3), ...t }) };
  async function Ht(e, t) {
    let a = pt().TELEGRAM_BOT_TOKEN;
    if (!a) return null;
    try {
      return await (await ci.fetch(`https://api.telegram.org/bot${a}/${e}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(t) })).json();
    } catch {
      return null;
    }
  }
  function di(e) {
    if (!e) return "\u099F\u09C7\u09B2\u09BF\u0997\u09CD\u09B0\u09BE\u09AE\u09C7 \u09AA\u09CC\u0981\u099B\u09BE\u09A8\u09CB \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF (\u099F\u09CB\u0995\u09C7\u09A8 \u09A8\u09C7\u0987 \u09AC\u09BE \u09A8\u09C7\u099F\u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u0995 \u09B8\u09AE\u09B8\u09CD\u09AF\u09BE)\u0964";
    if (e.ok) return "";
    let t = String(e.description || ""), a = e.parameters && e.parameters.migrate_to_chat_id;
    return a ? `\u0997\u09CD\u09B0\u09C1\u09AA\u099F\u09BE \u09B8\u09C1\u09AA\u09BE\u09B0\u0997\u09CD\u09B0\u09C1\u09AA \u09B9\u09AF\u09BC\u09C7 \u0997\u09C7\u099B\u09C7, \u09A8\u09A4\u09C1\u09A8 \u0986\u0987\u09A1\u09BF ${a}\u0964 Supabase Secrets \u098F TELEGRAM_CHAT_ID \u098F\u099F\u09BE \u09A6\u09BF\u09AF\u09BC\u09C7 \u09AC\u09A6\u09B2\u09BE\u09A8\u0964` : /chat not found/i.test(t) ? "TELEGRAM_CHAT_ID \u09AD\u09C1\u09B2, \u0985\u09A5\u09AC\u09BE \u09AC\u099F \u0997\u09CD\u09B0\u09C1\u09AA\u09C7 \u09AF\u09CB\u0997 \u0995\u09B0\u09BE \u09A8\u09C7\u0987\u0964 \u0997\u09CD\u09B0\u09C1\u09AA\u09C7 /id \u09B2\u09BF\u0996\u09C7 \u09B8\u09A0\u09BF\u0995 \u0986\u0987\u09A1\u09BF \u09A8\u09BF\u09A8\u0964" : /kicked|not a member|bot was blocked/i.test(t) ? "\u09AC\u099F\u0995\u09C7 \u0997\u09CD\u09B0\u09C1\u09AA \u09A5\u09C7\u0995\u09C7 \u09B8\u09B0\u09BE\u09A8\u09CB \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964 \u0986\u09AC\u09BE\u09B0 \u0997\u09CD\u09B0\u09C1\u09AA\u09C7 \u09AF\u09CB\u0997 \u0995\u09B0\u09C1\u09A8\u0964" : /not enough rights|have no rights/i.test(t) ? "\u0997\u09CD\u09B0\u09C1\u09AA\u09C7 \u09AC\u099F\u09C7\u09B0 \u09AE\u09C7\u09B8\u09C7\u099C \u09AA\u09BE\u09A0\u09BE\u09A8\u09CB\u09B0 \u0985\u09A8\u09C1\u09AE\u09A4\u09BF \u09A8\u09C7\u0987\u0964 \u09AC\u099F\u0995\u09C7 Admin \u09AC\u09BE\u09A8\u09BE\u09A8\u0964" : /unauthorized/i.test(t) ? "TELEGRAM_BOT_TOKEN \u09AD\u09C1\u09B2\u0964 BotFather \u09A5\u09C7\u0995\u09C7 \u0986\u09AC\u09BE\u09B0 \u099F\u09CB\u0995\u09C7\u09A8 \u09A8\u09BF\u09A8\u0964" : "\u099F\u09C7\u09B2\u09BF\u0997\u09CD\u09B0\u09BE\u09AE \u09AC\u09B2\u099B\u09C7: " + t.slice(0, 160);
  }
  async function ui(e) {
    let t = di(e), a = $.doc("tgStatus/last");
    try {
      await a.set(t ? { error: t, at: Date.now() } : { error: "", okAt: Date.now() }, { merge: !0 });
    } catch {
    }
  }
  async function Mn(e, t, a, n = {}) {
    let s = $.doc(`supportThreads/${e}`), o = Date.now();
    await $.collection(`supportThreads/${e}/msgs`).doc().set({ from: t, text: a, at: o, ...n });
    let r = { lastAt: o, lastText: a.slice(0, 120), lastFrom: t };
    t === "user" ? (r.unreadStaff = Xs.increment(1), r.status = "open") : (r.unreadUser = Xs.increment(1), r.unreadStaff = 0), await s.set(r, { merge: !0 });
  }
  var xu = /* @__PURE__ */ new Set(["ki", "kivabe", "keno", "ami", "amar", "the", "is", "how", "what", "to", "a", "and", "my", "i", "\u0995\u09BF", "\u0995\u09C0", "\u0995\u09BF\u09AD\u09BE\u09AC\u09C7", "\u0995\u09C0\u09AD\u09BE\u09AC\u09C7", "\u0995\u09C7\u09A8", "\u0986\u09AE\u09BF", "\u0986\u09AE\u09BE\u09B0", "\u0986\u09AE\u09BE\u0995\u09C7", "\u0995\u09B0\u09AC", "\u0995\u09B0\u09AC\u09CB", "\u0995\u09B0\u09A4\u09C7", "\u09B9\u09AC\u09C7", "\u09AF\u09BE\u09AF\u09BC", "\u09AF\u09BE\u09AC\u09C7", "\u09A8\u09BE", "\u0993", "\u098F\u09AC\u0982", "\u098F\u09B0", "\u098F\u099F\u09BE", "\u0995\u09CB\u09A5\u09BE\u09AF\u09BC", "\u0995\u09A4", "\u099F\u09BE", "\u099F\u09BF", "\u09A6\u09BF\u09AF\u09BC\u09C7", "\u09A5\u09C7\u0995\u09C7", "\u099C\u09A8\u09CD\u09AF", "\u0986\u099B\u09C7", "\u09A8\u09C7\u0987"]), Qs = (e) => String(e || "").toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim(), ti = (e) => Qs(e).split(" ").filter((t) => t.length > 1 && !xu.has(t));
  function to(e, t) {
    let a = " " + Qs(t) + " ", n = new Set(ti(t));
    if (!n.size) return null;
    let s = null, o = 0;
    for (let r of Array.isArray(e) ? e : []) {
      if (!r || !r.answer || r.bot === !1) continue;
      let i = 0;
      for (let u of String(r.keys || "").split(",").map(Qs).filter(Boolean)) (a.includes(" " + u + " ") || u.length >= 4 && a.includes(u)) && (i += 3);
      let c = [...new Set(ti(r.question))], d = c.filter((u) => n.has(u)).length;
      c.length && d >= 2 && d / c.length >= 0.5 && (i += d), i > o && (o = i, s = r);
    }
    return o >= 2 ? s : null;
  }
  async function ju(e, t, a) {
    let n = await Dn();
    if (n.botAuto === !1) return null;
    let s = to(n.faqs, t);
    if (!s) return null;
    let o = String(s.id || s.question).slice(0, 60);
    return a && a.botFaq === o && G(a.botAt) > Date.now() - 30 * 6e4 ? null : (await Mn(e, "staff", `${String(s.answer).slice(0, 900)}

\u{1F916} \u09B8\u09CD\u09AC\u09AF\u09BC\u0982\u0995\u09CD\u09B0\u09BF\u09AF\u09BC \u0989\u09A4\u09CD\u09A4\u09B0\u0964 \u0986\u09B0\u09CB \u09B8\u09BE\u09B9\u09BE\u09AF\u09CD\u09AF \u09B2\u09BE\u0997\u09B2\u09C7 \u09B2\u09BF\u0996\u09C1\u09A8 \u2014 \u09B8\u09BE\u09AA\u09CB\u09B0\u09CD\u099F \u099F\u09BF\u09AE \u09A6\u09C7\u0996\u09AC\u09C7\u0964`, { via: "bot", by: "bot" }), await $.doc(`supportThreads/${e}`).set({ botFaq: o, botAt: Date.now(), unreadStaff: Xs.increment(1) }, { merge: !0 }), s);
  }
  ae.supportSend = ke({ region: we }, async (e) => {
    await Ft().requireFeature("chat");
    let t = S.authUid(e), a = e.data || {}, n = S.str(a.text, { min: 1, max: 1e3, label: "Message" }), s = Pu.includes(a.topic) ? a.topic : "other", o = (await $.doc(`users/${t}`).get()).data() || {}, r = $.doc(`supportThreads/${t}`), i = await r.get(), c = i.exists ? i.data() : {}, d = Math.floor(Date.now() / 36e5), u = c.rateHour === d ? G(c.rateCount) : 0;
    if (u >= 30) throw new De("resource-exhausted", "\u0985\u09A8\u09C7\u0995 \u09AE\u09C7\u09B8\u09C7\u099C \u09AA\u09BE\u09A0\u09BF\u09AF\u09BC\u09C7\u099B\u09C7\u09A8, \u098F\u0995\u099F\u09C1 \u09AA\u09B0\u09C7 \u0986\u09AC\u09BE\u09B0 \u09B2\u09BF\u0996\u09C1\u09A8\u0964");
    i.exists || await r.set({ uid: t, username: o.username || "", createdAt: Date.now(), unreadUser: 0, unreadStaff: 0 }), await r.set({ rateHour: d, rateCount: u + 1, topic: s, username: o.username || "" }, { merge: !0 }), await Mn(t, "user", n, { topic: s });
    let m = null;
    try {
      m = await ju(t, n, c);
    } catch (f) {
      console.error("botReply", f && f.message), m = null;
    }
    let l = pt().TELEGRAM_CHAT_ID;
    if (l) {
      let f = await Ht("sendMessage", { chat_id: l, text: `\u{1F198} ${o.username || "player"} \xB7 ${Bu[s]}

${n}

${m ? `\u{1F916} \u09AC\u099F FAQ \u09A5\u09C7\u0995\u09C7 \u0989\u09A4\u09CD\u09A4\u09B0 \u09A6\u09BF\u09AF\u09BC\u09C7\u099B\u09C7: "${String(m.question).slice(0, 80)}"
` : ""}#U${t.slice(0, 8)} \u2014 \u098F\u0987 \u09AE\u09C7\u09B8\u09C7\u099C\u09C7 Reply \u09A6\u09BF\u09B2\u09C7 \u09AA\u09CD\u09B2\u09C7\u09AF\u09BC\u09BE\u09B0 \u09B8\u09BE\u0987\u099F\u09C7 \u0989\u09A4\u09CD\u09A4\u09B0 \u09AA\u09BE\u09AC\u09C7` });
      f && f.ok && f.result && await $.doc(`tgMap/${f.result.message_id}`).set({ uid: t, at: Date.now() }), await ui(f);
    }
    return { ok: !0 };
  });
  ae.supportMine = ke({ region: we }, async (e) => {
    let t = S.authUid(e), a = await $.collection(`supportThreads/${t}/msgs`).orderBy("at", "desc").limit(60).get(), n = await $.doc(`supportThreads/${t}`).get();
    return n.exists && G(n.data().unreadUser) && await $.doc(`supportThreads/${t}`).update({ unreadUser: 0 }), { msgs: a.docs.map((s) => {
      let o = s.data();
      return { from: o.from, text: o.text, at: o.at, via: o.via || "" };
    }).reverse() };
  });
  ae.adminSupportList = ke({ region: we }, async (e) => (S.requireRole(e, ["super", "support"]), {
    threads: (await $.collection("supportThreads").orderBy("lastAt", "desc").limit(100).get()).docs.map((a) => {
      let n = a.data();
      return { uid: a.id, username: n.username || "", lastAt: n.lastAt || 0, lastText: n.lastText || "", lastFrom: n.lastFrom || "", unread: G(n.unreadStaff), topic: n.topic || "" };
    }),
    telegram: !!(pt().TELEGRAM_BOT_TOKEN && pt().TELEGRAM_CHAT_ID),
    tgError: await (async () => {
      try {
        let a = await $.doc("tgStatus/last").get();
        return a.exists ? String(a.data().error || "") : "";
      } catch {
        return "";
      }
    })()
  }));
  ae.adminSupportThread = ke({ region: we }, async (e) => {
    S.requireRole(e, ["super", "support"]);
    let t = S.str((e.data || {}).uid, { max: 80 }), a = await $.collection(`supportThreads/${t}/msgs`).orderBy("at", "desc").limit(100).get(), n = await $.doc(`supportThreads/${t}`).get();
    return n.exists && G(n.data().unreadStaff) && await $.doc(`supportThreads/${t}`).update({ unreadStaff: 0 }), { username: n.exists && n.data().username || "", msgs: a.docs.map((s) => {
      let o = s.data();
      return { from: o.from, text: o.text, at: o.at, via: o.via || "" };
    }).reverse() };
  });
  ae.adminSupportReply = ke({ region: we }, async (e) => {
    let t = S.requireRole(e, ["super", "support"]), a = e.data || {}, n = S.str(a.uid, { max: 80 }), s = S.str(a.text, { min: 1, max: 1e3, label: "Message" });
    if (!(await $.doc(`supportThreads/${n}`).get()).exists) throw new De("not-found", "Chat not found.");
    return await Mn(n, "staff", s, { by: t, via: "panel" }), await $.runTransaction(async (o) => {
      S.notify(o, n, "Support replied", s.slice(0, 140), "support");
    }), { ok: !0 };
  });
  ae.adminSupportClose = ke({ region: we }, async (e) => {
    S.requireRole(e, ["super", "support"]);
    let t = S.str((e.data || {}).uid, { max: 80 });
    return await $.doc(`supportThreads/${t}`).set({ status: "closed", unreadStaff: 0 }, { merge: !0 }), { ok: !0 };
  });
  ae.adminTelegramSetup = ke({ region: we }, async (e) => {
    S.requireRole(e, ["super"]);
    let t = pt();
    if (!t.TELEGRAM_BOT_TOKEN) throw new De("failed-precondition", "Supabase Secrets \u098F TELEGRAM_BOT_TOKEN \u09A8\u09C7\u0987\u0964");
    if (!t.TELEGRAM_WEBHOOK_SECRET) throw new De("failed-precondition", "Supabase Secrets \u098F TELEGRAM_WEBHOOK_SECRET \u09A8\u09C7\u0987\u0964");
    let a = await Ht("getMe", {});
    if (!a || !a.ok) throw new De("failed-precondition", "\u09AC\u099F\u09C7\u09B0 \u099F\u09CB\u0995\u09C7\u09A8 \u0995\u09BE\u099C \u0995\u09B0\u099B\u09C7 \u09A8\u09BE\u0964");
    let n = `${String(t.SUPABASE_URL || "").replace(/\/+$/, "")}/functions/v1/api/tg`, s = await Ht("setWebhook", { url: n, secret_token: t.TELEGRAM_WEBHOOK_SECRET, allowed_updates: ["message"] });
    if (!s || !s.ok) throw new De("failed-precondition", "Webhook \u09B8\u09C7\u099F \u09B9\u09AF\u09BC\u09A8\u09BF: " + (s && s.description || "unknown"));
    if (!t.TELEGRAM_CHAT_ID)
      return { ok: !0, bot: a.result.username, chat: !1 };
    let o = await Ht("sendMessage", { chat_id: t.TELEGRAM_CHAT_ID, text: "\u2705 DEEMBD \u09B8\u09BE\u09AA\u09CB\u09B0\u09CD\u099F \u09AC\u099F \u099A\u09BE\u09B2\u09C1 \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964" });
    if (await ui(o), !o || !o.ok) throw new De("failed-precondition", "\u09AC\u099F \u09B8\u0982\u09AF\u09C1\u0995\u09CD\u09A4 \u09B9\u09AF\u09BC\u09C7\u099B\u09C7, \u0995\u09BF\u09A8\u09CD\u09A4\u09C1 \u0997\u09CD\u09B0\u09C1\u09AA\u09C7 \u09AE\u09C7\u09B8\u09C7\u099C \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF: " + di(o));
    return { ok: !0, bot: a.result.username, chat: !0 };
  });
  async function li(e) {
    let t = e && e.message;
    if (!t || typeof t.text != "string") return;
    let a = String(t.chat && t.chat.id), n = t.text.trim();
    if (/^\/(id|start)\b/.test(n)) {
      await Ht("sendMessage", { chat_id: a, text: `\u098F\u0987 \u099A\u09CD\u09AF\u09BE\u099F\u09C7\u09B0 \u0986\u0987\u09A1\u09BF: ${a}
\u098F\u099F\u09BE Supabase Secrets \u098F TELEGRAM_CHAT_ID \u09B9\u09BF\u09B8\u09C7\u09AC\u09C7 \u09AC\u09B8\u09BE\u09A8\u0964` });
      return;
    }
    if (t.chat && t.chat.type === "private" && a !== String(pt().TELEGRAM_CHAT_ID || "")) {
      let c = await Dn(), d = c.botAuto === !1 ? null : to(c.faqs, n), u = String(pt().SITE_URL || "").replace(/\/+$/, "");
      await Ht("sendMessage", { chat_id: a, text: d ? `${String(d.answer).slice(0, 900)}

\u{1F916} \u09B8\u09CD\u09AC\u09AF\u09BC\u0982\u0995\u09CD\u09B0\u09BF\u09AF\u09BC \u0989\u09A4\u09CD\u09A4\u09B0\u0964${u ? ` \u0986\u09B0\u09CB \u09B8\u09BE\u09B9\u09BE\u09AF\u09CD\u09AF\u09C7\u09B0 \u099C\u09A8\u09CD\u09AF \u09B8\u09BE\u0987\u099F\u09C7\u09B0 \u09B8\u09BE\u09AA\u09CB\u09B0\u09CD\u099F \u099A\u09CD\u09AF\u09BE\u099F\u09C7 \u09B2\u09BF\u0996\u09C1\u09A8: ${u}` : ""}` : `\u0986\u09AA\u09A8\u09BE\u09B0 \u09AA\u09CD\u09B0\u09B6\u09CD\u09A8\u09C7\u09B0 \u0989\u09A4\u09CD\u09A4\u09B0 \u098F\u0996\u09BE\u09A8\u09C7 \u09AA\u09BE\u0993\u09AF\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964${u ? ` \u09B8\u09BE\u0987\u099F\u09C7 \u09B2\u0997\u0987\u09A8 \u0995\u09B0\u09C7 \u09B8\u09BE\u09AA\u09CB\u09B0\u09CD\u099F \u099A\u09CD\u09AF\u09BE\u099F\u09C7 \u09B2\u09BF\u0996\u09C1\u09A8: ${u}` : " \u09B8\u09BE\u0987\u099F\u09C7 \u09B2\u0997\u0987\u09A8 \u0995\u09B0\u09C7 \u09B8\u09BE\u09AA\u09CB\u09B0\u09CD\u099F \u099A\u09CD\u09AF\u09BE\u099F\u09C7 \u09B2\u09BF\u0996\u09C1\u09A8\u0964"}` });
      return;
    }
    if (!pt().TELEGRAM_CHAT_ID || a !== String(pt().TELEGRAM_CHAT_ID)) return;
    let s = t.reply_to_message;
    if (!s) return;
    let o = await $.doc(`tgMap/${s.message_id}`).get();
    if (!o.exists) return;
    let r = o.data().uid, i = t.from && (t.from.first_name || t.from.username) || "Support";
    await Mn(r, "staff", n.slice(0, 1e3), { via: "telegram", by: `tg:${i}` }), await $.runTransaction(async (c) => {
      S.notify(c, r, "Support replied", n.slice(0, 140), "support");
    }), await Ht("sendMessage", { chat_id: a, text: "\u2713 \u09AA\u09CD\u09B2\u09C7\u09AF\u09BC\u09BE\u09B0\u0995\u09C7 \u09AA\u09BE\u09A0\u09BE\u09A8\u09CB \u09B9\u09AF\u09BC\u09C7\u099B\u09C7", reply_to_message_id: t.message_id });
  }
  li.__kind = "hook";
  ae.telegramHook = li;
  ae.__net = ci;
  ae.__faq = { faqMatch: to };
  var xa = null;
  try {
    xa = St();
  } catch {
    xa = null;
  }
  var mi = (e) => la(e && e.createdAt), qu = () => {
    let e = new Date(Date.now() + 216e5);
    return e.setUTCHours(0, 0, 0, 0), e.getTime() - 6 * 36e5;
  }, ai = (e, t) => ({
    kind: "deposit",
    id: e,
    trxId: t.trxId || "",
    username: t.username || "",
    uid: t.uid || "",
    method: t.methodName || t.methodId || "",
    amount: G(t.amount),
    from: t.senderNumber || "",
    to: t.accountNumber || "",
    holder: t.holderName || "",
    status: t.status || "",
    at: mi(t),
    reviewedBy: t.reviewedBy || "",
    shot: t.screenshotPath || "",
    shotStore: t.screenshotStore || "",
    bank: t.bankName ? `${t.bankName}${t.branch ? ", " + t.branch : ""}` : ""
  }), Gu = (e, t) => ({
    kind: "withdraw",
    id: e,
    trxId: t.payTrxId || "",
    username: t.username || "",
    uid: t.uid || "",
    method: t.methodName || t.methodId || "",
    amount: G(t.net || t.amount),
    from: t.fromNumber || "",
    to: t.accountNumber || "",
    holder: t.holderName || "",
    status: t.status || "",
    at: mi(t),
    reviewedBy: t.reviewedBy || "",
    shot: t.proofKey || "",
    shotStore: t.proofKey ? "s3" : "",
    bank: t.bankName ? `${t.bankName}${t.branch ? ", " + t.branch : ""}` : ""
  });
  async function Fu(e, t, a, n) {
    let s = "%" + a.replace(/[\\%_]/g, (i) => "\\" + i) + "%", o = t.map((i, c) => `coalesce(data->>'${i}','') ilike $1`).join(" or ");
    return (await xa.sql.unsafe(`select id, data from public.docs where collection = $2 and (${o}) order by coalesce((data->'createdAt'->>'__ts')::bigint, 0) desc limit ${n}`, [s, e])).map((i) => [i.id, i.data]);
  }
  async function Hu(e, t, a, n) {
    let s = await $.collection(e).orderBy("createdAt", "desc").limit(5e3).get(), o = a.toLowerCase();
    return s.docs.filter((r) => t.some((i) => String(r.data()[i] || "").toLowerCase().includes(o))).slice(0, n).map((r) => [r.id, r.data()]);
  }
  ae.adminTrxSearch = ke({ region: we, timeoutSeconds: 60 }, async (e) => {
    S.requireRole(e, ["super", "finance", "support"]);
    let t = e.data || {}, a = ["deposit", "withdraw"].includes(t.kind) ? t.kind : "all", n = ["today", "approved", "pending", "dup"].includes(t.list) ? t.list : "";
    if (n === "dup") {
      let i = await $.collection("auditLogs").where("action", "==", "duplicate_trx_attempt").orderBy("at", "desc").limit(60).get(), c = [...new Set(i.docs.map((u) => u.data().actorUid).filter(Boolean))], d = {};
      return (await Promise.all(c.map((u) => $.doc(`users/${u}`).get()))).forEach((u) => {
        u.exists && (d[u.id] = u.data().username || "");
      }), { results: i.docs.map((u) => {
        let m = u.data(), l = m.detail || {};
        return { kind: "dup", id: u.id, trxId: l.trxId || "", method: l.methodId || "", username: d[m.actorUid] || "", uid: m.actorUid || "", count: G(l.count), at: la(m.at) };
      }) };
    }
    if (n) {
      let c = (await $.collection("deposits").where("createdAt", ">=", qu()).orderBy("createdAt", "desc").limit(500).get()).docs.map((d) => ai(d.id, d.data()));
      return n !== "today" && (c = c.filter((d) => d.status === n)), { results: c.slice(0, 200) };
    }
    let s = S.str(t.q, { min: 2, max: 60, label: "Search" }), o = xa && xa.sql ? Fu : Hu, r = [];
    return a !== "withdraw" && (await o("deposits", ["trxId", "senderNumber", "username", "accountNumber"], s, 40)).forEach(([i, c]) => r.push(ai(i, c))), a !== "deposit" && (await o("withdrawals", ["payTrxId", "accountNumber", "username", "fromNumber"], s, 40)).forEach(([i, c]) => r.push(Gu(i, c))), r.sort((i, c) => c.at - i.at), { results: r.slice(0, 60) };
  });
});

// src/tgadmin.js
var ja = C((Wt) => {
  "use strict";
  var { onCall: Ln } = z(), ot = x(), { db: Q, admin: pi, HttpsError: Kt, REGION: Pn } = ot, Ve = () => globalThis.__ENV || process.env, wi = { fetch: (e, t = {}) => fetch(e, { signal: AbortSignal.timeout(8e3), ...t }) }, no = (e) => Number.isFinite(Number(e)) ? Number(e) : 0, fi = () => new Date(Date.now() + 6 * 36e5).toISOString().slice(0, 10), so = (e) => {
    let t = String(e || "");
    return t.length > 7 ? t.slice(0, 3) + "xxxx" + t.slice(-3) : t;
  }, On = (e) => "\u09F3" + Number(e || 0).toLocaleString("en-IN"), ce = (e) => String(e ?? "").replace(/[&<>]/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[t]), ma = () => !!(Ve().TELEGRAM_ADMIN_BOT_TOKEN && Ve().TELEGRAM_ADMIN_CHAT_ID);
  async function wt(e, t) {
    let a = Ve().TELEGRAM_ADMIN_BOT_TOKEN;
    if (!a) return null;
    try {
      return await (await wi.fetch(`https://api.telegram.org/bot${a}/${e}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(t) })).json();
    } catch {
      return null;
    }
  }
  var Bn = (e, t = {}) => wt("sendMessage", { chat_id: Ve().TELEGRAM_ADMIN_CHAT_ID, text: e, parse_mode: "HTML", disable_web_page_preview: !0, ...t }), He = (e, t, a = {}) => wt("sendMessage", { chat_id: e, text: t, parse_mode: "HTML", disable_web_page_preview: !0, ...a }), Un = (e) => ({ reply_markup: { inline_keyboard: e } });
  async function hi(e) {
    let t = await Q.doc(`tgAdmins/${e}`).get();
    if (!t.exists) return null;
    let a = t.data().uid, n = null;
    try {
      n = await pi.auth().getUser(a);
    } catch {
      return null;
    }
    let s = n.customClaims || {};
    return n.disabled || s.admin !== !0 ? null : { uid: a, claims: s, name: t.data().name || "" };
  }
  async function Rn(e, t, a) {
    let n = ro()[t];
    if (!n) throw new Kt("not-found", "Unknown action.");
    return n({ data: a, auth: { uid: e.uid, token: { ...e.claims, uid: e.uid } }, fn: t, rawRequest: { headers: { "user-agent": "telegram-admin-bot" }, ip: "" } });
  }
  var oo = async (e) => await $t().__ctl.ownerUid() === e;
  async function gi(e, t, a) {
    a && a.ok && a.result && await Q.doc(`tgAdminMsg/${e}_${t}`).set({ chat: a.result.chat.id, mid: a.result.message_id, at: Date.now() });
  }
  async function Ku(e) {
    if (!ma()) return;
    let t = await Q.doc(`deposits/${e}`).get();
    if (!t.exists) return;
    let a = t.data(), n = `\u{1F4B0} <b>\u09A8\u09A4\u09C1\u09A8 \u09A1\u09BF\u09AA\u09CB\u099C\u09BF\u099F</b> #${ce(e.slice(-6))}
${ce(a.username || "")} \xB7 <b>${On(a.amount)}</b> \xB7 ${ce(a.methodName || a.methodId)}
TrxID: <code>${ce(a.trxId)}</code>
\u09AA\u09BE\u09A0\u09BE\u09A8\u09CB: ${ce(so(a.senderNumber))} \u2192 ${ce(so(a.accountNumber))}`;
    await gi("dep", e, await Bn(n, Un([[{ text: "\u2705 \u0985\u09A8\u09C1\u09AE\u09CB\u09A6\u09A8", callback_data: `d:a:${e}` }, { text: "\u274C \u09AC\u09BE\u09A4\u09BF\u09B2", callback_data: `d:r:${e}` }], [{ text: "\u23F3 \u09AA\u09CD\u09B0\u09B8\u09C7\u09B8\u09BF\u0982", callback_data: `d:p:${e}` }]])));
  }
  async function Wu(e) {
    if (!ma()) return;
    let t = await Q.doc(`withdrawals/${e}`).get();
    if (!t.exists) return;
    let a = t.data(), n = `\u{1F4E4} <b>\u09A8\u09A4\u09C1\u09A8 \u0989\u0987\u09A5\u09A1\u09CD\u09B0</b> #${ce(e.slice(-6))}
${ce(a.username || "")} \xB7 <b>${On(a.net || a.amount)}</b> \u09AA\u09BE\u09A0\u09BE\u09A4\u09C7 \u09B9\u09AC\u09C7 \xB7 ${ce(a.methodName || a.methodId)}
\u09A8\u09AE\u09CD\u09AC\u09B0: <code>${ce(a.accountNumber)}</code>${a.holderName ? " \xB7 " + ce(a.holderName) : ""}
(\u099F\u09BE\u0995\u09BE \u09AA\u09BE\u09A0\u09BE\u09A8\u09CB\u09B0 \u09AA\u09B0\u09C7\u0987 "\u09AA\u09BE\u09A0\u09BE\u09A8\u09CB \u09B9\u09AF\u09BC\u09C7\u099B\u09C7" \u099A\u09BE\u09AA\u09C1\u09A8)`;
    await gi("wd", e, await Bn(n, Un([[{ text: "\u2705 \u09AA\u09BE\u09A0\u09BE\u09A8\u09CB \u09B9\u09AF\u09BC\u09C7\u099B\u09C7", callback_data: `w:a:${e}` }, { text: "\u274C \u09AC\u09BE\u09A4\u09BF\u09B2", callback_data: `w:r:${e}` }]])));
  }
  async function yi(e, t, a) {
    if (!ma()) return;
    let n = await Q.doc(`tgAdminMsg/${e}_${t}`).get();
    if (!n.exists) return;
    let { chat: s, mid: o } = n.data();
    await wt("editMessageReplyMarkup", { chat_id: s, message_id: o, reply_markup: { inline_keyboard: [] } }), await wt("sendMessage", { chat_id: s, text: a, reply_to_message_id: o, parse_mode: "HTML" }), await n.ref.delete();
  }
  async function zu(e, t, a, n) {
    if (!ma()) return;
    let s = await Q.doc(`users/${a}`).get(), o = ce(s.exists && (s.data().name || s.data().username) || "\u09B8\u09CD\u099F\u09BE\u09AB"), r = new Date(Date.now() + 6 * 36e5).toISOString().slice(11, 16);
    return yi(e, t, `${n ? "\u2705" : "\u274C"} ${o} ${e === "dep" ? n ? "\u0985\u09A8\u09C1\u09AE\u09CB\u09A6\u09A8 \u0995\u09B0\u09C7\u099B\u09C7\u09A8" : "\u09AC\u09BE\u09A4\u09BF\u09B2 \u0995\u09B0\u09C7\u099B\u09C7\u09A8" : n ? "\u09AA\u09BE\u09A0\u09BE\u09A8\u09CB \u09B9\u09AF\u09BC\u09C7\u099B\u09C7 \u09B2\u09BF\u0996\u09C7\u099B\u09C7\u09A8" : "\u09AC\u09BE\u09A4\u09BF\u09B2 \u0995\u09B0\u09C7\u099B\u09C7\u09A8"} \xB7 ${r}`);
  }
  var Vu = (e) => {
    Promise.resolve().then(e).catch(() => {
    });
  };
  async function Yu(e) {
    if (ma()) return Bn(ce(e));
    let t = ao();
    if (t.__net && Ve().TELEGRAM_BOT_TOKEN && Ve().TELEGRAM_CHAT_ID)
      try {
        await t.__net.fetch(`https://api.telegram.org/bot${Ve().TELEGRAM_BOT_TOKEN}/sendMessage`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ chat_id: Ve().TELEGRAM_CHAT_ID, text: e }) });
      } catch {
      }
    return null;
  }
  Wt.adminTgLinkCode = Ln({ region: Pn }, async (e) => {
    let t = ot.authUid(e);
    if (e.auth.token.admin !== !0 || e.auth.token.role === "payout") throw new Kt("permission-denied", "\u09B6\u09C1\u09A7\u09C1 \u0985\u09CD\u09AF\u09BE\u09A1\u09AE\u09BF\u09A8\u09B0\u09BE \u099F\u09C7\u09B2\u09BF\u0997\u09CD\u09B0\u09BE\u09AE \u09B2\u09BF\u0982\u0995 \u0995\u09B0\u09A4\u09C7 \u09AA\u09BE\u09B0\u09AC\u09C7\u09A8\u0964");
    let a = String(1e5 + Math.floor(Math.random() * 9e5));
    await Q.doc(`tgLinkCodes/${a}`).set({ uid: t, exp: Date.now() + 10 * 6e4 });
    let n = await Q.doc(`users/${t}`).get();
    return { code: a, linked: !!(n.exists && n.data().tgAdminId), bot: Ve().TELEGRAM_ADMIN_BOT_NAME || "" };
  });
  Wt.adminTgUnlink = Ln({ region: Pn }, async (e) => {
    let t = ot.authUid(e);
    if (e.auth.token.admin !== !0) throw new Kt("permission-denied", "Not allowed.");
    let a = typeof (e.data || {}).uid == "string" && e.data.uid ? e.data.uid : t;
    if (a !== t && !await oo(t)) throw new Kt("permission-denied", "\u0985\u09A8\u09CD\u09AF\u09C7\u09B0 \u09B2\u09BF\u0982\u0995 \u09B6\u09C1\u09A7\u09C1 \u09AE\u09BE\u09B2\u09BF\u0995 \u0995\u09BE\u099F\u09A4\u09C7 \u09AA\u09BE\u09B0\u09AC\u09C7\u09A8\u0964");
    let n = await Q.doc(`users/${a}`).get(), s = n.exists ? n.data().tgAdminId : "";
    return s && await Q.doc(`tgAdmins/${s}`).delete(), await Q.doc(`users/${a}`).set({ tgAdminId: "" }, { merge: !0 }), ot.audit(null, t, "tg_unlinked", { uid: a }), { ok: !0 };
  });
  Wt.adminTgSetup = Ln({ region: Pn }, async (e) => {
    let t = await $t().__ctl.requireOwner(e), a = Ve(), n = ["TELEGRAM_ADMIN_BOT_TOKEN", "TELEGRAM_ADMIN_CHAT_ID", "TELEGRAM_ADMIN_WEBHOOK_SECRET"].filter((c) => !a[c]);
    if (n.length) throw new Kt("failed-precondition", "Supabase Secrets \u098F \u09A8\u09C7\u0987: " + n.join(", "));
    let s = (a.SUPABASE_URL || "").replace(/\/+$/, ""), o = await wt("setWebhook", { url: `${s}/functions/v1/api/tgadmin`, secret_token: a.TELEGRAM_ADMIN_WEBHOOK_SECRET, allowed_updates: ["message", "callback_query"] });
    if (!o || !o.ok) throw new Kt("failed-precondition", "\u099F\u09C7\u09B2\u09BF\u0997\u09CD\u09B0\u09BE\u09AE webhook \u09AC\u09B8\u09C7\u09A8\u09BF: " + (o && o.description || "\u099F\u09CB\u0995\u09C7\u09A8 \u09AD\u09C1\u09B2 \u09AC\u09BE \u09A8\u09C7\u099F\u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u0995 \u09B8\u09AE\u09B8\u09CD\u09AF\u09BE"));
    let r = await Bn("\u2705 DEEMBD \u0985\u09CD\u09AF\u09BE\u09A1\u09AE\u09BF\u09A8 \u09AC\u099F \u099A\u09BE\u09B2\u09C1 \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964 \u09AA\u09CD\u09B0\u09A4\u09CD\u09AF\u09C7\u0995\u09C7 \u09B8\u09BE\u0987\u099F\u09C7\u09B0 Roles \u09AA\u09C7\u099C \u09A5\u09C7\u0995\u09C7 \u0995\u09CB\u09A1 \u09A8\u09BF\u09AF\u09BC\u09C7 \u098F\u0996\u09BE\u09A8\u09C7 /link \u0995\u09CB\u09A1 \u09B2\u09BF\u0996\u09C1\u09A8\u0964");
    if (!r || !r.ok) throw new Kt("failed-precondition", "\u0997\u09CD\u09B0\u09C1\u09AA\u09C7 \u09AE\u09C7\u09B8\u09C7\u099C \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF: " + (r && r.description || "") + " \u2014 TELEGRAM_ADMIN_CHAT_ID \u09A0\u09BF\u0995 \u0986\u099B\u09C7 \u0995\u09BF\u09A8\u09BE, \u09AC\u099F \u0997\u09CD\u09B0\u09C1\u09AA\u09C7 Admin \u0995\u09BF\u09A8\u09BE \u09A6\u09C7\u0996\u09C1\u09A8\u0964");
    let i = await Q.collection("tgAdmins").limit(50).get();
    return ot.audit(null, t, "tg_setup", {}), { ok: !0, linked: i.size };
  });
  Wt.adminTgStatus = Ln({ region: Pn }, async (e) => {
    ot.requireRole(e, ["super"]);
    let t = await Q.collection("tgAdmins").limit(50).get();
    return { configured: ma(), webhookSecret: !!Ve().TELEGRAM_ADMIN_WEBHOOK_SECRET, linked: t.docs.map((a) => ({ tgId: a.id, uid: a.data().uid, name: a.data().name || "" })) };
  });
  async function Ju(e) {
    let t = e.chat && e.chat.id, a = e.from || {}, n = String(e.text || "").trim(), [s, ...o] = n.split(/\s+/), r = s.replace(/@\w+$/, "").toLowerCase();
    if (r === "/id" || r === "/start") return He(t, `\u098F\u0987 \u099A\u09CD\u09AF\u09BE\u099F\u09C7\u09B0 \u0986\u0987\u09A1\u09BF: <code>${t}</code>
\u0986\u09AA\u09A8\u09BE\u09B0 \u099F\u09C7\u09B2\u09BF\u0997\u09CD\u09B0\u09BE\u09AE \u0986\u0987\u09A1\u09BF: <code>${a.id}</code>`);
    if (r === "/link") {
      let u = String(o[0] || "").replace(/\D/g, ""), m = Q.doc(`tgLinkCodes/${u}`), l = u ? await m.get() : null;
      if (!l || !l.exists || no(l.data().exp) < Date.now()) return He(t, "\u274C \u0995\u09CB\u09A1 \u09AD\u09C1\u09B2 \u09AC\u09BE \u09AE\u09C7\u09AF\u09BC\u09BE\u09A6 \u09B6\u09C7\u09B7\u0964 \u09B8\u09BE\u0987\u099F \u09A5\u09C7\u0995\u09C7 \u09A8\u09A4\u09C1\u09A8 \u0995\u09CB\u09A1 \u09A8\u09BF\u09A8\u0964");
      let f = l.data().uid;
      await m.delete();
      let p = await Q.doc(`users/${f}`).get(), w = p.exists ? p.data().tgAdminId : "";
      w && w !== String(a.id) && await Q.doc(`tgAdmins/${w}`).delete();
      let h = null;
      try {
        h = await pi.auth().getUser(f);
      } catch {
      }
      let g = h && h.customClaims || {};
      if (!h || h.disabled || g.admin !== !0) return He(t, "\u274C \u098F\u0987 \u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F \u09B8\u09CD\u099F\u09BE\u09AB \u09A8\u09AF\u09BC \u09AC\u09BE \u09AC\u09CD\u09B2\u0995 \u0995\u09B0\u09BE\u0964");
      let T = p.exists && (p.data().name || p.data().username) || "";
      return await Q.doc(`tgAdmins/${a.id}`).set({ uid: f, name: T, role: g.role || "", at: Date.now() }), await Q.doc(`users/${f}`).set({ tgAdminId: String(a.id) }, { merge: !0 }), ot.audit(null, f, "tg_linked", { tgId: a.id }), He(t, `\u2705 \u09B2\u09BF\u0982\u0995 \u09B9\u09AF\u09BC\u09C7\u099B\u09C7: ${ce(T)} \xB7 ${ce(g.role || "")}`);
    }
    let i = await hi(a.id);
    if (!i)
      return r.startsWith("/") ? He(t, "\u0986\u09AA\u09A8\u09BF \u09B2\u09BF\u0982\u0995 \u0995\u09B0\u09BE \u09A8\u09C7\u0987\u0964 \u09B8\u09BE\u0987\u099F\u09C7\u09B0 Roles \u09AA\u09C7\u099C \u09A5\u09C7\u0995\u09C7 \u0995\u09CB\u09A1 \u09A8\u09BF\u09AF\u09BC\u09C7 /link \u0995\u09CB\u09A1 \u09B2\u09BF\u0996\u09C1\u09A8\u0964") : null;
    let c = await oo(i.uid);
    if (["/aaj", "/block", "/unblock", "/stop", "/start_wd"].includes(r) && !c) return He(t, "\u{1F512} \u098F\u0987 \u0995\u09AE\u09BE\u09A8\u09CD\u09A1 \u09B6\u09C1\u09A7\u09C1 \u09B8\u09BE\u0987\u099F\u09C7\u09B0 \u09AE\u09BE\u09B2\u09BF\u0995 (Super Admin) \u09A6\u09BF\u09A4\u09C7 \u09AA\u09BE\u09B0\u09AC\u09C7\u09A8\u0964");
    if (r === "/aaj") {
      let u = await Q.doc(`books/d_${fi()}`).get(), m = u.exists ? u.data() : {}, [l, f] = await Promise.all([Q.collection("deposits").where("status", "==", "pending").limit(500).get(), Q.collection("withdrawals").where("status", "==", "pending").limit(500).get()]);
      return He(t, `\u{1F4CA} <b>\u0986\u099C (${fi()})</b>
\u09A1\u09BF\u09AA\u09CB\u099C\u09BF\u099F: ${On(m.dep)} (${no(m.depN)}\u099F\u09BE)
\u0989\u0987\u09A5\u09A1\u09CD\u09B0: ${On(m.wdNet)} (${no(m.wdN)}\u099F\u09BE)
\u09AC\u09BE\u0995\u09BF: \u09A1\u09BF\u09AA\u09CB\u099C\u09BF\u099F ${l.size}\u099F\u09BE \xB7 \u0989\u0987\u09A5\u09A1\u09CD\u09B0 ${f.size}\u099F\u09BE
<i>\u09B9\u09BF\u09B8\u09BE\u09AC \u09AA\u09CD\u09B0\u09A4\u09BF \u09E7\u09EB \u09AE\u09BF\u09A8\u09BF\u099F\u09C7 \u0986\u09AA\u09A1\u09C7\u099F \u09B9\u09AF\u09BC\u0964</i>`);
    }
    if (r === "/block" || r === "/unblock") {
      let u = String(o[0] || "").replace(/^@/, "").toLowerCase();
      if (!u) return He(t, "\u09B2\u09BF\u0996\u09C1\u09A8: /block username");
      let m = await Q.collection("users").where("username", "==", u).limit(1).get();
      if (m.empty) return He(t, "\u274C \u098F\u0987 username \u09AA\u09BE\u0993\u09AF\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964");
      let l = m.docs[0], f = r === "/block";
      return He(t, `${f ? "\u26D4 \u09AC\u09CD\u09B2\u0995" : "\u2705 \u0986\u09A8\u09AC\u09CD\u09B2\u0995"} \u0995\u09B0\u09AC\u09C7\u09A8? ${ce(l.data().name || u)} (${ce(l.data().role || "")})`, Un([[{ text: f ? "\u09B9\u09CD\u09AF\u09BE\u0981, \u09AC\u09CD\u09B2\u0995" : "\u09B9\u09CD\u09AF\u09BE\u0981, \u0986\u09A8\u09AC\u09CD\u09B2\u0995", callback_data: `b:${f ? 1 : 0}:${l.id}` }, { text: "\u09A8\u09BE", callback_data: "x" }]]));
    }
    if (r === "/stop" || r === "/start_wd") {
      let u = r === "/stop";
      return He(t, u ? "\u{1F6D1} \u09B8\u09AC \u0989\u0987\u09A5\u09A1\u09CD\u09B0 \u09B8\u09BE\u09AE\u09AF\u09BC\u09BF\u0995 \u09AC\u09A8\u09CD\u09A7 \u0995\u09B0\u09AC\u09C7\u09A8?" : "\u25B6\uFE0F \u0989\u0987\u09A5\u09A1\u09CD\u09B0 \u0986\u09AC\u09BE\u09B0 \u099A\u09BE\u09B2\u09C1 \u0995\u09B0\u09AC\u09C7\u09A8?", Un([[{ text: u ? "\u09B9\u09CD\u09AF\u09BE\u0981, \u09AC\u09A8\u09CD\u09A7" : "\u09B9\u09CD\u09AF\u09BE\u0981, \u099A\u09BE\u09B2\u09C1", callback_data: u ? "s:1" : "s:0" }, { text: "\u09A8\u09BE", callback_data: "x" }]]));
    }
    return r === "/help" || r.startsWith("/") ? He(t, `\u0995\u09AE\u09BE\u09A8\u09CD\u09A1:
/id \u2014 \u0986\u0987\u09A1\u09BF \u09A6\u09C7\u0996\u09C1\u09A8
/link \u0995\u09CB\u09A1 \u2014 \u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F \u09B2\u09BF\u0982\u0995${c ? `
/aaj \u2014 \u0986\u099C\u0995\u09C7\u09B0 \u09B9\u09BF\u09B8\u09BE\u09AC
/block username \xB7 /unblock username
/stop \u2014 \u09B8\u09AC \u0989\u0987\u09A5\u09A1\u09CD\u09B0 \u09AC\u09A8\u09CD\u09A7 \xB7 /start_wd \u2014 \u099A\u09BE\u09B2\u09C1` : ""}`) : null;
  }
  async function Xu(e) {
    let t = String(e.data || ""), a = (c, d) => wt("answerCallbackQuery", { callback_query_id: e.id, text: c, show_alert: !!d });
    if (t === "x")
      return e.message && await wt("editMessageReplyMarkup", { chat_id: e.message.chat.id, message_id: e.message.message_id, reply_markup: { inline_keyboard: [] } }), a("\u09A0\u09BF\u0995 \u0986\u099B\u09C7");
    let n = await hi(e.from && e.from.id);
    if (!n) return a("\u0986\u09AA\u09A8\u09BF \u09B2\u09BF\u0982\u0995 \u0995\u09B0\u09BE \u09A8\u09C7\u0987 \u09AC\u09BE \u09AC\u09CD\u09B2\u0995 \u0995\u09B0\u09BE\u0964", !0);
    let s = ce(n.name || "\u09B8\u09CD\u099F\u09BE\u09AB"), [o, r, i] = t.split(":");
    try {
      if (o === "d")
        return r === "p" ? (await Rn(n, "markDepositProcessing", { depositId: i }), a("\u09AA\u09CD\u09B0\u09B8\u09C7\u09B8\u09BF\u0982 \u09A6\u09C7\u0996\u09BE\u09A8\u09CB \u09B9\u099A\u09CD\u099B\u09C7")) : (await Rn(n, "reviewDeposit", { depositId: i, action: r === "a" ? "approve" : "reject", note: r === "r" ? "Rejected from Telegram" : "" }), ot.audit(null, n.uid, "tg_action", { kind: "deposit", id: i, action: r }), a(r === "a" ? "\u2705 \u0985\u09A8\u09C1\u09AE\u09CB\u09A6\u09A8 \u09B9\u09AF\u09BC\u09C7\u099B\u09C7" : "\u274C \u09AC\u09BE\u09A4\u09BF\u09B2 \u09B9\u09AF\u09BC\u09C7\u099B\u09C7"));
      if (o === "w")
        return await Rn(n, "reviewWithdrawal", { withdrawalId: i, action: r === "a" ? "approve" : "reject", note: r === "r" ? "Rejected from Telegram" : "" }), ot.audit(null, n.uid, "tg_action", { kind: "withdraw", id: i, action: r }), a(r === "a" ? "\u2705 \u09AA\u09BE\u09A0\u09BE\u09A8\u09CB \u09B9\u09AF\u09BC\u09C7\u099B\u09C7 \u09AC\u09B2\u09C7 \u09B2\u09C7\u0996\u09BE \u09B9\u09B2\u09CB" : "\u274C \u09AC\u09BE\u09A4\u09BF\u09B2 \u09B9\u09AF\u09BC\u09C7\u099B\u09C7");
      if (o === "b")
        return await Rn(n, "setStaffBlocked", { uid: i, blocked: r === "1", reason: "Telegram" }), e.message && await wt("editMessageText", { chat_id: e.message.chat.id, message_id: e.message.message_id, text: `${r === "1" ? "\u26D4 \u09AC\u09CD\u09B2\u0995" : "\u2705 \u0986\u09A8\u09AC\u09CD\u09B2\u0995"} \u09B9\u09AF\u09BC\u09C7\u099B\u09C7 \u2014 ${s}`, parse_mode: "HTML" }), a("\u09B9\u09AF\u09BC\u09C7\u099B\u09C7");
      if (o === "s") {
        if (!await oo(n.uid)) return a("\u09B6\u09C1\u09A7\u09C1 \u09AE\u09BE\u09B2\u09BF\u0995", !0);
        let c = r === "1";
        return await Q.doc("settings/site").set({ withdraw: c ? { enabled: !1, notice: "\u0989\u0987\u09A5\u09A1\u09CD\u09B0 \u09B8\u09BE\u09AE\u09AF\u09BC\u09BF\u0995 \u09AC\u09A8\u09CD\u09A7 \u0986\u099B\u09C7\u0964 \u098F\u0995\u099F\u09C1 \u09AA\u09B0\u09C7 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09C1\u09A8\u0964" } : { enabled: !0 } }, { merge: !0 }), ot.audit(null, n.uid, c ? "wd_paused" : "wd_resumed", {}), e.message && await wt("editMessageText", { chat_id: e.message.chat.id, message_id: e.message.message_id, text: c ? "\u{1F6D1} \u09B8\u09AC \u0989\u0987\u09A5\u09A1\u09CD\u09B0 \u09AC\u09A8\u09CD\u09A7\u0964 \u099A\u09BE\u09B2\u09C1 \u0995\u09B0\u09A4\u09C7 /start_wd" : "\u25B6\uFE0F \u0989\u0987\u09A5\u09A1\u09CD\u09B0 \u0986\u09AC\u09BE\u09B0 \u099A\u09BE\u09B2\u09C1", parse_mode: "HTML" }), a("\u09B9\u09AF\u09BC\u09C7\u099B\u09C7");
      }
    } catch (c) {
      return a("\u274C " + String(c.message || c).slice(0, 180), !0);
    }
    return a("");
  }
  async function Zu(e) {
    if (e) {
      if (e.callback_query) return Xu(e.callback_query);
      if (e.message && e.message.text) return Ju(e.message);
    }
  }
  Wt.tgadminHook = Zu;
  Wt.__tga = { newDeposit: Ku, newWithdraw: Wu, done: yi, doneBy: zu, alert: Yu, net: wi, mask: so, later: Vu };
});

// src/adminctl.js
var $t = C((Nt) => {
  "use strict";
  var { onCall: fa } = z(), de = x(), { db: Be, admin: xn, FieldValue: bi, HttpsError: qa, REGION: pa } = de, ht = (e) => Number.isFinite(Number(e)) ? Number(e) : 0, io = () => new Date(Date.now() + 6 * 36e5).toISOString().slice(0, 10), Ai = "settings/owner", ki = "settings/staffLimits";
  async function wa() {
    let e = await Be.doc(Ai).get();
    return e.exists && e.data().uid || "";
  }
  async function jn(e) {
    let t = de.requireRole(e, ["super"]);
    if (e.auth.token.role !== "super") throw new qa("permission-denied", "\u09B6\u09C1\u09A7\u09C1 Super Admin \u09AA\u09BE\u09B0\u09AC\u09C7\u09A8\u0964");
    let a = await wa();
    if (a && a !== t) throw new qa("permission-denied", "\u09B6\u09C1\u09A7\u09C1 \u09B8\u09BE\u0987\u099F\u09C7\u09B0 \u09AE\u09BE\u09B2\u09BF\u0995 (Super Admin) \u098F\u099F\u09BE \u0995\u09B0\u09A4\u09C7 \u09AA\u09BE\u09B0\u09AC\u09C7\u09A8\u0964");
    return t;
  }
  Nt.ownerInfo = fa({ region: pa }, async (e) => {
    let t = de.requireRole(e, ["super", "finance", "support", "content"]), a = await wa();
    !a && e.auth.token.role === "super" && (await Be.runTransaction(async (s) => {
      let o = Be.doc(Ai), r = await s.get(o);
      if (r.exists && r.data().uid) {
        a = r.data().uid;
        return;
      }
      s.set(o, { uid: t, at: Date.now() }), a = t;
    }), de.audit(null, t, "owner_set", { uid: t }));
    let n = await Fa();
    return { ownerUid: a, isOwner: a === t, limits: n };
  });
  async function Fa() {
    let e = await Be.doc(ki).get(), t = e.exists ? e.data() : {};
    return { on: t.on === !0, maxOne: ht(t.maxOne), maxDay: ht(t.maxDay), credit: t.credit !== !1, idleMin: t.idleMin === void 0 ? 30 : ht(t.idleMin), code: t.code === !0 };
  }
  Nt.saveStaffLimits = fa({ region: pa }, async (e) => {
    let t = await jn(e), a = e.data || {}, n = (i, c) => {
      let d = Math.round(ht(i));
      if (d < 0 || d > 1e9) throw de.bad(c + " \u09A0\u09BF\u0995 \u09A8\u09AF\u09BC\u0964");
      return d;
    }, s = Math.round(ht(a.idleMin === void 0 ? 30 : a.idleMin));
    if (s < 0 || s > 240) throw de.bad("\u0985\u099F\u09CB \u09B2\u0997\u0986\u0989\u099F\u09C7\u09B0 \u09B8\u09AE\u09AF\u09BC \u09E6\u2013\u09E8\u09EA\u09E6 \u09AE\u09BF\u09A8\u09BF\u099F\u0964");
    let o = { on: a.on === !0, maxOne: n(a.maxOne, "\u098F\u0995\u09AC\u09BE\u09B0\u09C7\u09B0 \u09B8\u09C0\u09AE\u09BE"), maxDay: n(a.maxDay, "\u09A6\u09BF\u09A8\u09C7\u09B0 \u09B8\u09C0\u09AE\u09BE"), credit: a.credit !== !1, idleMin: s, updatedAt: Date.now(), updatedBy: t };
    if (o.on && (!o.maxOne || !o.maxDay)) throw de.bad("\u09B8\u09C0\u09AE\u09BE \u099A\u09BE\u09B2\u09C1 \u0995\u09B0\u09A4\u09C7 \u09A6\u09C1\u099F\u09CB \u0985\u0999\u09CD\u0995\u0987 \u09A6\u09BF\u09A8\u0964");
    if (o.on && o.maxOne > o.maxDay) throw de.bad("\u098F\u0995\u09AC\u09BE\u09B0\u09C7\u09B0 \u09B8\u09C0\u09AE\u09BE \u09A6\u09BF\u09A8\u09C7\u09B0 \u09B8\u09C0\u09AE\u09BE\u09B0 \u099A\u09C7\u09AF\u09BC\u09C7 \u09AC\u09C7\u09B6\u09BF \u09B9\u09A4\u09C7 \u09AA\u09BE\u09B0\u09C7 \u09A8\u09BE\u0964");
    let r = await Fa();
    if (o.code = a.code === void 0 ? r.code : a.code === !0, o.code && !r.code) {
      let i = e.auth.token.session_id, c = i ? await Be.doc(`staffOk/${i}`).get() : null;
      if (!c || !c.exists || c.data().uid !== t) throw new qa("failed-precondition", "CODE_TEST: \u0986\u0997\u09C7 \u098F\u0995\u09AC\u09BE\u09B0 \u0987\u09AE\u09C7\u0987\u09B2\u09C7\u09B0 \u0995\u09CB\u09A1 \u09A6\u09BF\u09AF\u09BC\u09C7 \u09AA\u09B0\u09C0\u0995\u09CD\u09B7\u09BE \u0995\u09B0\u09C1\u09A8, \u09A4\u09BE\u09B0\u09AA\u09B0 \u099A\u09BE\u09B2\u09C1 \u09B9\u09AC\u09C7\u0964");
    }
    await Be.doc(ki).set(o);
    try {
      Vs().__code.reset();
    } catch {
    }
    return de.audit(null, t, "staff_limits", o), { ok: !0 };
  });
  Nt.staffSession = fa({ region: pa }, async (e) => {
    if (de.authUid(e), e.auth.token.admin !== !0) return { idleMin: 0 };
    let t = await Fa();
    return { idleMin: await wa() === e.auth.uid ? 0 : t.idleMin };
  });
  Nt.setStaffBlocked = fa({ region: pa }, async (e) => {
    let t = await jn(e), a = e.data || {}, n = de.str(a.uid, { max: 128 }), s = a.blocked === !0, o = typeof a.reason == "string" ? a.reason.trim().slice(0, 200) : "";
    if (n === t) throw de.bad("\u09A8\u09BF\u099C\u09C7\u0995\u09C7 \u09AC\u09CD\u09B2\u0995 \u0995\u09B0\u09BE \u09AF\u09BE\u09AC\u09C7 \u09A8\u09BE\u0964");
    let r = await xn.auth().getUser(n);
    if (!r.customClaims || r.customClaims.admin !== !0) throw de.bad("\u098F\u099F\u09BE \u09B8\u09CD\u099F\u09BE\u09AB \u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F \u09A8\u09AF\u09BC\u0964");
    return await xn.auth().updateUser(n, { disabled: s }), await xn.auth().revokeRefreshTokens(n), await Be.doc(`users/${n}`).set({ staffBlocked: s, staffBlockReason: s ? o : "", staffBlockedAt: s ? Date.now() : 0 }, { merge: !0 }), de.audit(null, t, s ? "staff_blocked" : "staff_unblocked", { uid: n, reason: o }), { ok: !0 };
  });
  Nt.staffSignOutAll = fa({ region: pa }, async (e) => {
    let t = await jn(e), a = de.str((e.data || {}).uid, { max: 128 });
    return await xn.auth().revokeRefreshTokens(a), de.audit(null, t, "staff_signed_out", { uid: a }), { ok: !0 };
  });
  var Ga = class extends qa {
    constructor(t) {
      super("failed-precondition", t), this.overLimit = !0;
    }
  }, Qu = async (e) => e.auth.token.role === "super" && await wa() === e.auth.uid;
  async function el(e) {
    if (e.auth.token.role === "super") {
      let a = await wa();
      if (!a || a === e.auth.uid) return null;
    }
    let t = await Fa();
    return t.on ? t : null;
  }
  async function tl(e, t, a, n) {
    if (!t) return null;
    let s = Be.doc(`staffDaily/${a}_${io()}`), o = await e.get(s), r = o.exists ? ht(o.data().approved) : 0, i = ht(n);
    if (i > t.maxOne) throw new Ga(`\u09F3${i} \u0986\u09AA\u09A8\u09BE\u09B0 \u098F\u0995\u09AC\u09BE\u09B0\u09C7\u09B0 \u09B8\u09C0\u09AE\u09BE\u09B0 (\u09F3${t.maxOne}) \u09AC\u09C7\u09B6\u09BF \u2014 Super Admin-\u098F\u09B0 \u0985\u09A8\u09C1\u09AE\u09A4\u09BF\u09B0 \u099C\u09A8\u09CD\u09AF \u09AA\u09BE\u09A0\u09BE\u09A8\u09CB \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964`);
    if (r + i > t.maxDay) throw new Ga(`\u0986\u099C \u0986\u09AA\u09A8\u09BE\u09B0 \u09A6\u09BF\u09A8\u09C7\u09B0 \u09B8\u09C0\u09AE\u09BE (\u09F3${t.maxDay}) \u09AA\u09BE\u09B0 \u09B9\u09AF\u09BC\u09C7 \u09AF\u09BE\u09AC\u09C7 \u2014 Super Admin-\u098F\u09B0 \u0985\u09A8\u09C1\u09AE\u09A4\u09BF\u09B0 \u099C\u09A8\u09CD\u09AF \u09AA\u09BE\u09A0\u09BE\u09A8\u09CB \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964`);
    return () => e.set(s, { uid: a, day: io(), approved: bi.increment(i), count: bi.increment(1), at: Date.now() }, { merge: !0 });
  }
  async function al(e, t, a) {
    if (!(!e || !e.overLimit))
      try {
        await Be.doc(t).update({ needsSuper: !0, needsSuperBy: a, needsSuperAt: Date.now(), needsSuperWhy: e.message }), de.audit(null, a, "over_limit", { path: t });
      } catch {
      }
  }
  var nl = (e) => e && typeof e == "object" && e.__ts ? e.__ts : e && e.toMillis ? e.toMillis() : typeof e == "number" ? e : 0, _i = {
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
  }, sl = { deposit_approved: "dep", withdraw_approved: "wd", payout_approved: "wd" };
  Nt.auditList = fa({ region: pa }, async (e) => {
    if (de.requireRole(e, ["super"]), e.auth.token.role !== "super") throw new qa("permission-denied", "\u09B6\u09C1\u09A7\u09C1 Super Admin\u0964");
    let t = e.data || {}, a = typeof t.actor == "string" ? t.actor.slice(0, 128) : "", n = typeof t.day == "string" && /^\d{4}-\d{2}-\d{2}$/.test(t.day) ? t.day : "", s = await Be.collection("auditLogs").orderBy("at", "desc").limit(1500).get(), o = io(), r = (l) => new Date(l + 6 * 36e5).toISOString().slice(0, 10), i = s.docs.map((l) => {
      let f = l.data(), p = nl(f.at);
      return { id: l.id, at: p, day: r(p), actor: f.actorUid || "", action: f.action || "", label: _i[f.action] || f.action || "", amount: ht(f.detail && (f.detail.amount ?? f.detail.net ?? f.detail.delta)), detail: f.detail || {} };
    }), c = {};
    i.filter((l) => l.day === o && l.actor).forEach((l) => {
      let f = c[l.actor] = c[l.actor] || { actor: l.actor, actions: 0, dep: 0, depN: 0, wd: 0, wdN: 0 };
      f.actions++;
      let p = sl[l.action];
      p && (f[p] += Math.abs(l.amount), f[p + "N"]++);
    });
    let d = [...new Set(i.map((l) => l.actor).concat(Object.keys(c)).filter(Boolean))].slice(0, 200), u = {};
    return await Promise.all(d.map(async (l) => {
      let f = await Be.doc(`users/${l}`).get();
      f.exists && (u[l] = f.data().name || f.data().username || "");
    })), { list: i.filter((l) => (!a || l.actor === a) && (!n || l.day === n)).slice(0, Math.min(300, Math.max(20, ht(t.limit) || 120))).map((l) => ({ ...l, name: u[l.actor] || (l.actor ? "\u09B8\u09BF\u09B8\u09CD\u099F\u09C7\u09AE/\u0985\u099C\u09BE\u09A8\u09BE" : "\u09B8\u09BF\u09B8\u09CD\u099F\u09C7\u09AE"), detail: void 0, uid: l.detail.uid || "", ref: l.detail.depositId || l.detail.withdrawalId || l.detail.path || "" })), today: Object.values(c).map((l) => ({ ...l, name: u[l.actor] || "" })), names: u };
  });
  async function ol(e, t, a, n) {
    if (!t || t.admin !== !0) return;
    let s = String(a || "").replace(/\d+(\.\d+)+/g, "").slice(0, 200), o = Be.doc(`staffDevices/${e}`), r = await o.get(), i = r.exists ? r.data().list || [] : [];
    if (i.includes(s) || (await o.set({ list: [s, ...i].slice(0, 12), at: Date.now() }, { merge: !0 }), !i.length)) return;
    let c = (await Be.doc(`users/${e}`).get()).data() || {};
    try {
      await ja().__tga.alert(`\u{1F514} \u09A8\u09A4\u09C1\u09A8 \u09A1\u09BF\u09AD\u09BE\u0987\u09B8 \u09A5\u09C7\u0995\u09C7 \u09B8\u09CD\u099F\u09BE\u09AB \u09B2\u0997\u0987\u09A8
${c.name || c.username || e} (${t.role || ""})
${String(a || "").slice(0, 120)}
IP: ${n || "-"}
\u0986\u09AA\u09A8\u09BF \u09A8\u09BE \u099A\u09BF\u09A8\u09B2\u09C7 \u09B8\u09BE\u0987\u099F \u09A5\u09C7\u0995\u09C7 \u09AC\u09CD\u09B2\u0995 \u0995\u09B0\u09C1\u09A8\u0964`);
    } catch {
    }
  }
  Nt.__ctl = { staffLoginCheck: ol, ACT_BN: _i, ownerUid: wa, requireOwner: jn, getLimits: Fa, prep: el, txCheck: tl, markWaiting: al, isOwnerCall: Qu, OverLimit: Ga };
});

// src/auth.js
var vi = C((Ha) => {
  "use strict";
  var rl = Cr(), { onCall: Ti } = z(), he = x(), { db: xe, admin: co, FieldValue: zt, HttpsError: uo, REGION: lo } = he, Si = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", il = () => Array.from({ length: 8 }, () => Si[ve("crypto").randomInt(0, Si.length)]).join("");
  async function qn(e, t = "", a = "") {
    let n = xe.doc(`users/${e}`);
    if ((await n.get()).exists) return;
    let s = null;
    for (let o = 0; o < 8 && !s; o++) {
      let r = il();
      try {
        await xe.doc(`referralCodes/${r}`).create({ uid: e }), s = r;
      } catch (i) {
        if (i.code !== 6 && !/ALREADY_EXISTS/.test(String(i))) throw i;
      }
    }
    if (!s) throw new uo("internal", "Could not allocate referral code.");
    await xe.runTransaction(async (o) => {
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
        createdAt: zt.serverTimestamp(),
        lastLoginAt: null,
        lastSeenAt: null
      }), he.bumpStats(o, { totalUsers: 1 }));
    });
  }
  Ha.onAuthCreate = rl.region(lo).auth.user().onCreate((e) => qn(e.uid, e.email || "", e.displayName || ""));
  Ha.completeRegistration = Ti({ region: lo }, async (e) => {
    let t = he.authUid(e), a = e.data || {}, n = he.str(a.name, { min: 2, max: 60, label: "Name" }), s = he.str(a.username, { min: 3, max: 20, label: "Username", pattern: /^[A-Za-z0-9_]+$/ }).toLowerCase(), o = he.str(a.phone, { min: 8, max: 16, label: "Phone", pattern: /^\+?[0-9]{8,15}$/ }), r = typeof a.referralCode == "string" ? a.referralCode.trim().toUpperCase() : "", i = await co.auth().getUser(t);
    await qn(t, i.email || "", n);
    let c = "";
    if (r) {
      let d = await xe.doc(`referralCodes/${r}`).get();
      if (!d.exists) throw he.bad("Referral code not found.");
      if (d.data().uid === t) throw he.bad("You cannot use your own referral code.");
      c = d.data().uid;
    }
    return await xe.runTransaction(async (d) => {
      let u = xe.doc(`users/${t}`);
      if ((await d.get(u)).data().profileComplete) return;
      let l = xe.doc(`usernames/${s}`);
      if ((await d.get(l)).exists) throw new uo("already-exists", "Username is already taken.");
      d.set(l, { uid: t }), d.update(u, { name: n, username: s, phone: o, referredBy: c, profileComplete: !0 });
    }), await co.auth().updateUser(t, { displayName: n }), { ok: !0 };
  });
  Ha.bootstrap = Ti({ region: lo }, async (e) => {
    let t = he.authUid(e), a = await co.auth().getUser(t);
    await qn(t, a.email || "", a.displayName || "");
    let n = xe.doc(`users/${t}`), s = await he.siteSettings(), o = he.round2(Number(s.welcomeBonus) || 0), r = he.round2(Number(s.referral?.signupReward) || 0);
    if ((await xe.runTransaction(async (d) => {
      let m = (await d.get(n)).data();
      if (m.status !== "active") return { banned: !0 };
      let l = a.emailVerified && m.profileComplete && !m.signupRewardsGiven, f = null;
      l && m.referredBy && r > 0 && (f = await d.get(xe.doc(`users/${m.referredBy}`)));
      let p = { lastLoginAt: zt.serverTimestamp(), lastSeenAt: zt.serverTimestamp() };
      if (l && (p.signupRewardsGiven = !0, o > 0 && (p["balances.main"] = zt.increment(o), he.ledger(d, { uid: t, type: "bonus", direction: "in", amount: o, bucket: "main", note: "Welcome bonus" }), he.notify(d, t, "Welcome!", `${o} welcome bonus has been added to your wallet.`, "bonus")), f && f.exists && f.data().status === "active")) {
        let w = m.referredBy;
        d.update(xe.doc(`users/${w}`), { "balances.referral": zt.increment(r) }), he.ledger(d, { uid: w, type: "referral", direction: "in", amount: r, bucket: "referral", note: `Referral: ${m.username}` }), he.notify(d, w, "New referral", `${m.username} joined with your code. +${r}`, "referral"), d.set(xe.doc(`referrals/${t}`), {
          referrerUid: w,
          referredUid: t,
          referredName: m.username,
          rewardAmount: r,
          commissionTotal: 0,
          createdAt: zt.serverTimestamp()
        }), he.bumpStats(d, { totalReferrals: 1 });
      }
      return d.update(n, p), { banned: !1 };
    })).banned) throw new uo("permission-denied", "This account is banned.");
    let c = (e.rawRequest?.headers?.["x-forwarded-for"] || e.rawRequest?.ip || "").toString().split(",")[0].trim();
    await xe.collection("loginHistory").add({
      uid: t,
      at: zt.serverTimestamp(),
      ip: c,
      ua: (e.rawRequest?.headers?.["user-agent"] || "").toString().slice(0, 300)
    });
    try {
      await $t().__ctl.staffLoginCheck(t, e.auth.token, (e.rawRequest?.headers?.["user-agent"] || "").toString(), c);
    } catch {
    }
    return { ok: !0, emailVerified: a.emailVerified };
  });
  Ha.ensureUserDoc = qn;
});

// src/payrot.js
var po = C((xf, Ei) => {
  "use strict";
  var Vt = x(), { db: Ka } = Vt, Ni = 864e5, cl = 25e3, Ci = 30, L = (e) => Number.isFinite(Number(e)) ? Number(e) : 0, mo = (e) => new Date(e + 6 * 36e5).toISOString().slice(0, 10), Yt = (e) => L(e.cycleLimit) > 0, Gn = (e) => L(e.cycleReceived), fo = (e) => L(e.cycleReserved), Ii = (e) => Yt(e) ? Math.max(0, Vt.round2(L(e.cycleLimit) - Gn(e) - fo(e))) : 1 / 0, $i = (e, t) => L(e.priority) - L(t.priority) || L(e.lastActivatedAt) - L(t.lastActivatedAt) || L(e.createdAt) - L(t.createdAt) || String(e.id).localeCompare(String(t.id));
  function dl(e, t = {}) {
    return {
      accountId: e.id,
      methodId: e.methodId,
      cycleNo: L(e.cycleNo) || 1,
      receivedAmount: Gn(e),
      limit: L(e.cycleLimit),
      activatedAt: L(e.lastActivatedAt),
      limitReachedAt: L(e.limitReachedAt),
      cooldownStartedAt: L(e.cooldownStartedAt),
      cooldownEndsAt: L(e.cooldownUntil),
      ...t
    };
  }
  async function ul(e, t, a = {}) {
    let n = a.now || Date.now(), s = Math.max(1, L(a.min) || 1), o = await e.get(Ka.doc(`paymentMethods/${t}`)), r = await e.get(Ka.collection("paymentAccounts").where("methodId", "==", t)), i = o.exists ? o.data() : null, c = !i || i.autoRotation !== !1, u = (r.docs.length ? await e.getAll(...r.docs.map((y) => y.ref)) : []).filter((y) => y.exists).map((y) => ({ id: y.id, ref: y.ref, ...y.data() })), m = /* @__PURE__ */ new Map(), l = [], f = (y) => u.find((A) => A.id === y), p = (y, A) => {
      Object.assign(y, A), m.set(y.id, { ...m.get(y.id) || {}, ...A });
    }, w = (y, A) => {
      e.set(Ka.doc(`paymentCycles/${y.id}_${L(y.cycleNo) || 1}`), dl(y, { endReason: A, closedAt: n }), { merge: !0 });
    }, h = a.settle;
    if (h) {
      let y = f(h.accountId);
      if (y) {
        let A = {};
        Yt(y) && (A.cycleReserved = Math.max(0, Vt.round2(fo(y) - h.amount)), h.outcome === "approve" && (A.cycleReceived = Vt.round2(Gn(y) + h.amount))), h.outcome === "release" && (y.usedTodayKey === mo(n) && (A.usedToday = Math.max(0, Vt.round2(L(y.usedToday) - h.amount))), y.usedMonthKey === mo(n).slice(0, 7) && (A.usedMonth = Math.max(0, Vt.round2(L(y.usedMonth) - h.amount))), A.totalCollected = Math.max(0, Vt.round2(L(y.totalCollected) - h.amount)), A.totalDeposits = Math.max(0, L(y.totalDeposits) - 1)), p(y, A);
      }
    }
    let g = a.force || {};
    if (g.reset) {
      let y = f(g.reset);
      y && (w(y, "manual_reset"), p(y, { cycleReceived: 0, cycleNo: (L(y.cycleNo) || 1) + 1, limitReachedAt: 0, cooldownStartedAt: 0, cooldownUntil: 0, ...y.status === "cooldown" ? { status: "standby" } : {} }));
    }
    if (g.pause) {
      let y = f(g.pause);
      y && p(y, { status: "paused" });
    }
    if (g.resume) {
      let y = f(g.resume);
      y && y.status === "paused" && p(y, { status: "standby" });
    }
    if (g.activate) {
      let y = f(g.activate);
      if (y) {
        for (let A of u) A.id !== y.id && A.status === "active" && Yt(A) && c && p(A, { status: "standby" });
        p(y, { status: "active", lastActivatedAt: n, cooldownStartedAt: 0, cooldownUntil: 0, limitReachedAt: 0 }), l.push({ old: "", next: y.id, reason: "manual" });
      }
    }
    for (let y of u)
      Yt(y) && y.status === "cooldown" && L(y.cooldownUntil) && L(y.cooldownUntil) <= n && (e.set(Ka.doc(`paymentCycles/${y.id}_${L(y.cycleNo) || 1}`), { completedAt: n, endReason: "cooldown_ended" }, { merge: !0 }), p(y, { status: "standby", cycleReceived: 0, cycleNo: (L(y.cycleNo) || 1) + 1, limitReachedAt: 0, cooldownStartedAt: 0, cooldownUntil: 0 }));
    let T = "", _ = "";
    if (c) {
      for (let k of u)
        if (Yt(k) && k.status === "active" && (T = T || k.id, L(k.cycleLimit) - Gn(k) < s && fo(k) <= 0)) {
          let N = L(k.cooldownDays) > 0 ? L(k.cooldownDays) : Ci;
          p(k, { status: "cooldown", limitReachedAt: n, cooldownStartedAt: n, cooldownUntil: n + N * Ni }), w(k, "limit_reached"), _ = _ || k.id;
        }
      let y = u.filter(Yt), A = y.filter((k) => k.status === "active").sort((k, N) => L(N.lastActivatedAt) - L(k.lastActivatedAt) || $i(k, N));
      for (let k of A.slice(1)) p(k, { status: "standby" });
      if (!A.length) {
        let k = y.filter((N) => N.status === "standby" && Ii(N) >= s).sort($i)[0];
        k ? (p(k, { status: "active", lastActivatedAt: n }), l.push({ old: _ || T, next: k.id, reason: _ ? "limit_reached" : a.reason || "no_active" })) : _ && l.push({ old: _, next: "", reason: "limit_reached_no_standby" });
      }
    }
    for (let [y, A] of m) e.update(f(y).ref, { ...A, updatedAt: n });
    for (let y of l)
      !y.next && !y.old || e.set(Ka.collection("paymentRotationLogs").doc(), { methodId: t, oldAccountId: y.old || "", newAccountId: y.next || "", reason: y.reason, at: n });
    return { changed: [...m.keys()], activated: (l.find((y) => y.next) || {}).next || null, accounts: u };
  }
  Ei.exports = { rotateTx: ul, cycleOn: Yt, room: Ii, n0: L, dayKey: mo, DAY: Ni, DEFAULT_LIMIT: cl, DEFAULT_COOLDOWN_DAYS: Ci };
});

// src/storage.js
var ha = C((Kn, xi) => {
  "use strict";
  var { onCall: go } = z(), Me = x(), { HttpsError: Jt, REGION: yo } = Me, ll = () => globalThis.__ENV || process.env, Di = () => {
    let e = ll(), a = { endpoint: String(e.S3_ENDPOINT || "").replace(/\/+$/, ""), bucket: String(e.S3_BUCKET || ""), key: String(e.S3_ACCESS_KEY_ID || ""), secret: String(e.S3_SECRET_ACCESS_KEY || ""), region: String(e.S3_REGION || "auto") };
    return a.ok = !!(a.endpoint && /^https:\/\//.test(a.endpoint) && a.bucket && a.key && a.secret), a;
  }, bo = () => Di().ok, wo = new TextEncoder(), Mi = (e) => [...new Uint8Array(e)].map((t) => t.toString(16).padStart(2, "0")).join(""), ho = () => globalThis.crypto && globalThis.crypto.subtle || ve("node:crypto").webcrypto.subtle, ml = async (e) => Mi(await ho().digest("SHA-256", wo.encode(e))), Wa = async (e, t) => {
    let a = await ho().importKey("raw", typeof e == "string" ? wo.encode(e) : e, { name: "HMAC", hash: "SHA-256" }, !1, ["sign"]);
    return ho().sign("HMAC", a, wo.encode(t));
  }, Fn = (e) => encodeURIComponent(e).replace(/[!'()*]/g, (t) => "%" + t.charCodeAt(0).toString(16).toUpperCase());
  async function za(e, t, { expires: a = 300, contentType: n = "", now: s = Date.now() } = {}) {
    let o = Di();
    if (!o.ok) throw new Jt("failed-precondition", "File storage is not set up yet.");
    let r = new URL(o.endpoint), i = r.host, d = `${r.pathname.replace(/\/+$/, "")}/${Fn(o.bucket)}/${t.split("/").map(Fn).join("/")}`, u = new Date(s).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, ""), m = u.slice(0, 8), l = `${m}/${o.region}/s3/aws4_request`, f = n ? "content-type;host" : "host", p = { "X-Amz-Algorithm": "AWS4-HMAC-SHA256", "X-Amz-Credential": `${o.key}/${l}`, "X-Amz-Date": u, "X-Amz-Expires": String(a), "X-Amz-SignedHeaders": f }, w = Object.keys(p).sort().map((A) => `${Fn(A)}=${Fn(p[A])}`).join("&"), h = (n ? `content-type:${n}
` : "") + `host:${i}
`, g = [e, d, w, h, f, "UNSIGNED-PAYLOAD"].join(`
`), T = ["AWS4-HMAC-SHA256", u, l, await ml(g)].join(`
`), _ = await Wa("AWS4" + o.secret, m);
    _ = await Wa(_, o.region), _ = await Wa(_, "s3"), _ = await Wa(_, "aws4_request");
    let y = Mi(await Wa(_, T));
    return `${r.protocol}//${i}${d}?${w}&X-Amz-Signature=${y}`;
  }
  var Ri = (...e) => (Me.storageFetch || globalThis.fetch)(...e);
  async function Oi(e) {
    let t = await Ri(await za("HEAD", e, { expires: 60 }), { method: "HEAD" });
    if (t.status === 404) return { exists: !1 };
    if (!t.ok) throw new Jt("unavailable", "File storage did not answer. Please try again.");
    let a = (n) => (t.headers && t.headers.get ? t.headers.get(n) : "") || "";
    return { exists: !0, contentType: a("content-type"), size: Number(a("content-length")) || 0 };
  }
  async function Ui(e) {
    try {
      await Ri(await za("DELETE", e, { expires: 60 }), { method: "DELETE" });
    } catch {
    }
  }
  var Ao = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }, Hn = 3 * 1024 * 1024, Li = 600 * 1024, Pi = (e) => typeof e == "string" && e.length <= 220 && /^[A-Za-z0-9_\-/.]+$/.test(e) && !e.includes("..") && !e.startsWith("/");
  async function fl(e) {
    let t = await Oi(e);
    if (!t.exists) throw new Jt("failed-precondition", "The screenshot upload was not found. Please upload again.");
    if (!Ao[String(t.contentType).split(";")[0]] || t.size > Hn)
      throw await Ui(e), Me.bad("Screenshot must be a JPG/PNG/WEBP image under 3 MB.");
    return t;
  }
  var Bi = (e) => {
    let t = e.auth && e.auth.token || {};
    return t.admin === !0 ? t.role : null;
  };
  async function pl(e, t) {
    let a = Me.authUid(e), n = Bi(e), s = t.split("/");
    if (s[0] === "deposits") return s[1] === a || ["super", "finance", "support"].includes(n);
    if (s[0] === "payouts") {
      if (["super", "finance"].includes(n)) return !0;
      if (n === "payout") {
        let o = await Me.db.doc(`withdrawals/${s[1]}`).get();
        return o.exists && o.data().assignedTo === a;
      }
      return !1;
    }
    return s[0] === "staff" ? !!n && n !== "payout" : s[0] === "avatars" ? s[1] === a || !!n : !1;
  }
  Kn.storageStatus = go({ region: yo }, async (e) => (Me.authUid(e), { configured: bo(), maxBytes: Hn, types: Object.keys(Ao) }));
  Kn.storageUploadUrl = go({ region: yo }, async (e) => {
    let t = Me.authUid(e), a = e.data || {}, n = Bi(e);
    if (!bo()) throw new Jt("failed-precondition", "File storage is not set up yet.");
    let s = String(a.contentType || ""), o = Ao[s];
    if (!o) throw Me.bad("Only JPG, PNG or WEBP images.");
    let r = Number(a.size) || 0;
    if (r <= 0 || r > Hn) throw Me.bad("Image must be under 3 MB.");
    if (a.kind === "avatar" && r > Li) throw Me.bad("\u099B\u09AC\u09BF \u09EC\u09E6\u09E6 KB-\u098F\u09B0 \u0995\u09AE \u09B9\u09A4\u09C7 \u09B9\u09AC\u09C7\u0964");
    let i = Math.random().toString(36).slice(2, 10), c = Date.now(), d;
    if (a.kind === "deposit") d = `deposits/${t}/${c}-${i}.${o}`;
    else if (a.kind === "payout") {
      let u = Me.str(a.withdrawalId, { max: 80, label: "Withdrawal" }), m = await Me.db.doc(`withdrawals/${u}`).get();
      if (!m.exists || m.data().assignedTo !== t || m.data().status !== "pending") throw new Jt("permission-denied", "This task is not assigned to you.");
      d = `payouts/${u}/${t}-${c}-${i}.${o}`;
    } else if (a.kind === "staff") {
      if (!n || n === "payout") throw new Jt("permission-denied", "Staff only.");
      d = `staff/${t}/${c}-${i}.${o}`;
    } else if (a.kind === "avatar")
      d = `avatars/${t}/${c}-${i}.${o}`;
    else throw Me.bad("Unknown upload type.");
    return { url: await za("PUT", d, { expires: 300, contentType: s }), key: d, contentType: s, expiresIn: 300 };
  });
  Kn.storageViewUrl = go({ region: yo }, async (e) => {
    let t = e.data && e.data.key;
    if (!Pi(t)) throw Me.bad("Invalid file.");
    if (!await pl(e, t)) throw new Jt("permission-denied", "You cannot view this file.");
    return { url: await za("GET", t, { expires: 300 }), expiresIn: 300 };
  });
  xi.exports.helpers = { presign: za, headObject: Oi, deleteObject: Ui, verifyImage: fl, configured: bo, safeKey: Pi, MAX_BYTES: Hn, AVATAR_MAX: Li };
});

// src/wdcore.js
var ko = C((jf, ji) => {
  "use strict";
  var Ct = x(), { db: wl, FieldValue: hl } = Ct, It = (e) => Number.isFinite(Number(e)) ? Number(e) : 0;
  function gl(e = Date.now()) {
    let t = new Date(e + 216e5);
    return t.setUTCHours(0, 0, 0, 0), new Date(t.getTime() - 6 * 36e5);
  }
  function yl(e) {
    let t = e && e.withdraw || {};
    return {
      enabled: t.enabled !== !1,
      min: It(t.min),
      max: It(t.max),
      feePct: It(t.feePct),
      feeFlat: It(t.feeFlat),
      allowedBuckets: Array.isArray(t.allowedBuckets) && t.allowedBuckets.length ? t.allowedBuckets : ["winning", "referral", "commission"],
      dailyLimit: It(t.dailyLimit),
      dailyCount: It(t.dailyCount),
      maxPending: It(t.maxPending) || 3,
      processingText: typeof t.processingText == "string" ? t.processingText : "",
      notice: typeof t.notice == "string" ? t.notice : ""
    };
  }
  function bl(e, t, a, n, s, o, r = {}) {
    e.update(t, { status: n ? "approved" : "rejected", stage: n ? "done" : "rejected", note: o, reviewedAt: hl.serverTimestamp(), reviewedBy: s, ...r }), n ? (Ct.notify(e, a.uid, "Withdrawal approved", `${a.net} has been sent to ${a.accountNumber}.`, "withdraw"), Ct.ledger(e, { uid: a.uid, type: "withdraw", direction: "out", amount: 0, bucket: a.bucket, note: `Paid ${a.net} (fee ${a.fee})`, ref: t.id }), Ct.bumpStats(e, { totalWithdrawals: a.amount, feesCollected: a.fee, withdrawCount: 1, pendingWithdrawals: -1 })) : (Ct.applyDelta(e, wl.doc(`users/${a.uid}`), a.plan && Object.keys(a.plan).length ? a.plan : { [a.bucket]: a.amount }), Ct.ledger(e, { uid: a.uid, type: "withdraw_refund", direction: "in", amount: a.amount, bucket: a.bucket, note: "Withdrawal rejected", ref: t.id }), Ct.notify(e, a.uid, "Withdrawal rejected", o || "Your withdrawal was rejected and the amount was returned.", "withdraw"), Ct.bumpStats(e, { pendingWithdrawals: -1 }));
  }
  ji.exports = { n0: It, startOfDhakaDay: gl, withdrawSettings: yl, finalize: bl };
});

// src/wallet.js
var qi = C((yt) => {
  "use strict";
  var { onCall: Et } = z(), b = x(), { db: R, admin: Al, FieldValue: gt, HttpsError: Z, REGION: Dt } = b, Va = po(), ga = () => $t().__ctl, kl = () => ja().__tga, Vn = async (e) => {
    try {
      await e(kl());
    } catch {
    }
  }, So = (e, t) => e && e.enabled === !0 && [t, "both"].includes(e.type || "both"), zn = () => new Date(Date.now() + 6 * 36e5).toISOString().slice(0, 10), _o = () => zn().slice(0, 7), X = (e) => Number.isFinite(Number(e)) ? Number(e) : 0;
  yt.depositPick = Et({ region: Dt }, async (e) => {
    b.authUid(e);
    let t = e.data || {}, a = b.str(t.methodId, { max: 80, label: "Method" }), n = Number(t.amount);
    if (!Number.isFinite(n) || n <= 0 || n > 1e8) throw b.bad("Invalid amount.");
    let s = await R.doc(`paymentMethods/${a}`).get();
    if (!s.exists || !So(s.data(), "deposit")) throw new Z("failed-precondition", "This payment method is not available.");
    let o = await R.collection("paymentAccounts").where("methodId", "==", a).where("status", "==", "active").get(), r = (u) => ({ day: X(u.dailyLimit) - (u.usedTodayKey === zn() ? X(u.usedToday) : 0), month: X(u.monthlyLimit) - (u.usedMonthKey === _o() ? X(u.usedMonth) : 0) }), c = o.docs.map((u) => ({ id: u.id, ...u.data() })).filter((u) => {
      let m = r(u);
      return m.day >= n && m.month >= n && Va.room(u) >= n;
    }).sort((u, m) => X(u.priority) - X(m.priority) || r(m).day - r(u).day || X(u.lastUsedAt) - X(m.lastUsedAt))[0];
    if (!c) return { account: null };
    let d = { id: c.id, methodId: c.methodId, accountType: c.accountType || "", accountName: c.accountName || "", holderName: c.holderName || "", accountNumber: c.accountNumber || "" };
    return c.bankName && (d.bankName = c.bankName, d.branch = c.branch || ""), { account: d };
  });
  yt.submitDeposit = Et({ region: Dt }, async (e) => {
    let t = b.requireVerified(e), a = e.data || {}, n = b.str(a.methodId, { max: 80, label: "Method" }), s = a.accountId ? b.str(a.accountId, { max: 120, label: "Account" }) : "", o = b.amountOf(a.amount), r = b.str(a.trxId, { min: 4, max: 40, label: "Transaction ID", pattern: /^[A-Za-z0-9_-]+$/ }).toUpperCase(), i = typeof a.senderNumber == "string" ? a.senderNumber.trim().slice(0, 30) : "", c = typeof a.screenshotPath == "string" ? a.screenshotPath.trim().slice(0, 200) : "";
    if (c) {
      if (!c.startsWith(`deposits/${t}/`) || c.includes("..")) throw b.bad("Invalid screenshot path.");
      let k = ha().helpers;
      if (k.configured() && a.store === "s3") await k.verifyImage(c);
      else {
        let N = Al.storage().bucket().file(c), [F] = await N.exists();
        if (!F) throw new Z("failed-precondition", "Screenshot upload was not found. Please upload again.");
        let [E] = await N.getMetadata();
        if (!String(E.contentType || "").startsWith("image/")) throw b.bad("Screenshot must be an image.");
      }
    }
    let d = c && a.store === "s3" ? "s3" : "", m = (await b.siteSettings()).deposit || {}, l = X(m.min) || 1, f = X(m.max) || 1e7;
    if (o < l || o > f) throw b.bad(`Amount must be between ${l} and ${f}.`);
    if ((await R.collection("deposits").where("uid", "==", t).where("status", "==", "pending").count().get()).data().count >= 5) throw new Z("resource-exhausted", "Too many pending deposits. Please wait for review.");
    let w = new Date(Date.now() + 6 * 36e5);
    w.setUTCHours(0, 0, 0, 0);
    let h = new Date(w.getTime() - 6 * 36e5), T = (await R.collection("deposits").where("uid", "==", t).where("createdAt", ">=", h).get()).docs.filter((k) => k.data().status !== "rejected").reduce((k, N) => k + X(N.data().amount), 0), y = (await R.doc(`users/${t}`).get()).data()?.dupTrx || {};
    if (y.blockedUntil && y.blockedUntil > Date.now()) throw new Z("permission-denied", `Deposits are blocked until ${new Date(y.blockedUntil).toISOString().slice(0, 16).replace("T", " ")} UTC because of repeated duplicate transaction IDs.`);
    if ((await R.doc(`trxIndex/${n}_${r}`).get()).exists) {
      let k = y.lastAt && y.lastAt > Date.now() - 864e5 ? (y.count || 0) + 1 : 1, N = { "dupTrx.count": k, "dupTrx.lastAt": Date.now() };
      throw k >= 2 && (N["dupTrx.blockedUntil"] = Date.now() + 864e5), await R.doc(`users/${t}`).update(N), await R.doc("stats/global").set({ duplicateAttempts: gt.increment(1) }, { merge: !0 }), b.audit(null, t, "duplicate_trx_attempt", { methodId: n, trxId: r, count: k }), new Z("already-exists", k >= 2 ? "This transaction ID was already used. Deposits are blocked for 24 hours." : "This transaction ID was already used. Another attempt will block deposits for 24 hours.");
    }
    let A = R.collection("deposits").doc();
    return await R.runTransaction(async (k) => {
      let N = [k.get(R.doc(`paymentMethods/${n}`)), k.get(R.doc(`users/${t}`)), k.get(R.doc(`trxIndex/${n}_${r}`))];
      s && N.push(k.get(R.doc(`paymentAccounts/${s}`)));
      let [F, E, B, K] = await Promise.all(N);
      b.assertActive(E.data());
      let te = F.data();
      if (!F.exists || !So(te, "deposit")) throw b.bad("This payment method is not available.");
      if (te.minAmount && o < te.minAmount) throw b.bad(`Minimum for ${te.name} is ${te.minAmount}.`);
      if (te.maxAmount && o > te.maxAmount) throw b.bad(`Maximum for ${te.name} is ${te.maxAmount}.`);
      let Ae = E.data().rg || {}, Te = Ae.pendingLimitAt && Ae.pendingLimitAt <= Date.now() ? X(Ae.pendingLimit) : X(Ae.dailyDepositLimit);
      if (Te > 0 && T + o > Te) throw new Z("failed-precondition", `Your daily deposit limit is ${Te}. Remaining today: ${Math.max(0, b.round2(Te - T))}.`);
      if (B.exists) throw new Z("already-exists", "This transaction ID has already been submitted.");
      let Ma = te.accountNumber || "", Sn = "", Ra = "", hr = "";
      if (s) {
        let pe = K && K.exists ? K.data() : null;
        if (!pe || pe.status !== "active" || pe.methodId !== n) throw new Z("failed-precondition", "This payment account is no longer available. Please choose again.");
        let gr = pe.usedTodayKey === zn() ? X(pe.usedToday) : 0, yr = pe.usedMonthKey === _o() ? X(pe.usedMonth) : 0;
        if (gr + o > X(pe.dailyLimit) || yr + o > X(pe.monthlyLimit)) throw new Z("failed-precondition", "This account reached its limit. Please choose again.");
        let Fd = Va.cycleOn(pe) ? { cycleReserved: b.round2(X(pe.cycleReserved) + o) } : {};
        if (Va.cycleOn(pe) && o > Va.room(pe)) throw new Z("failed-precondition", "This payment number has reached its limit. Please try again shortly.");
        k.update(K.ref, {
          usedToday: b.round2(gr + o),
          usedTodayKey: zn(),
          usedMonth: b.round2(yr + o),
          usedMonthKey: _o(),
          totalDeposits: gt.increment(1),
          totalCollected: gt.increment(o),
          lastUsedAt: Date.now(),
          ...Fd
        }), Ma = pe.accountNumber || "", Sn = pe.holderName || "", Ra = pe.bankName || "", hr = pe.branch || "";
      }
      k.set(R.doc(`trxIndex/${n}_${r}`), { uid: t, depositId: A.id }), k.set(A, {
        uid: t,
        username: E.data().username,
        methodId: n,
        methodName: te.name,
        accountId: s,
        accountNumber: Ma,
        holderName: Sn,
        ...Ra ? { bankName: Ra, branch: hr } : {},
        amount: o,
        trxId: r,
        senderNumber: i,
        screenshotPath: c,
        screenshotStore: d,
        status: "pending",
        note: "",
        createdAt: gt.serverTimestamp(),
        reviewedAt: null,
        reviewedBy: null
      }), b.notify(k, t, "Deposit submitted", `${o} is waiting for approval.`, "deposit"), b.bumpStats(k, { pendingDeposits: 1 });
    }), await Vn((k) => k.newDeposit(A.id)), { ok: !0, depositId: A.id };
  });
  yt.reviewDeposit = Et({ region: Dt }, async (e) => {
    let t = b.requireRole(e, ["super", "finance"]), a = e.data || {}, n = b.str(a.depositId, { max: 80 }), s = a.action === "approve";
    if (!s && a.action !== "reject") throw b.bad("Invalid action.");
    let o = typeof a.note == "string" ? a.note.trim().slice(0, 300) : "", r = await b.siteSettings(), i = Number(r.referral?.depositCommissionPct) || 0, c = s ? await ga().prep(e) : null;
    try {
      await R.runTransaction(async (d) => {
        let u = R.doc(`deposits/${n}`), m = await d.get(u);
        if (!m.exists) throw new Z("not-found", "Deposit not found.");
        let l = m.data();
        if (l.status !== "pending") throw new Z("failed-precondition", `Already ${l.status}.`);
        let f = await ga().txCheck(d, c, t, l.amount), p = R.doc(`users/${l.uid}`), w = await d.get(p), h = null, g = null;
        s && i > 0 && w.data().referredBy && (h = await d.get(R.doc(`users/${w.data().referredBy}`)), g = await d.get(R.doc(`referrals/${l.uid}`))), l.accountId && await Va.rotateTx(d, l.methodId, { now: Date.now(), min: Math.max(1, X((r.deposit || {}).min) || 1), settle: { accountId: l.accountId, amount: l.amount, outcome: s ? "approve" : "release" } });
        let T = { status: s ? "approved" : "rejected", note: o, reviewedAt: gt.serverTimestamp(), reviewedBy: t, needsSuper: !1 };
        if (d.update(u, T), f && f(), s) {
          if (b.applyDelta(d, p, { main: l.amount }), b.ledger(d, { uid: l.uid, type: "deposit", direction: "in", amount: l.amount, bucket: "main", note: l.methodName, ref: n }), b.notify(d, l.uid, "Deposit approved", `${l.amount} has been added to your wallet.`, "deposit"), b.bumpStats(d, { totalDeposits: l.amount, depositCount: 1, pendingDeposits: -1 }), h && h.exists && h.data().status === "active") {
            let _ = b.round2(l.amount * i / 100);
            _ > 0 && (b.applyDelta(d, h.ref, { commission: _ }), b.ledger(d, { uid: h.id, type: "commission", direction: "in", amount: _, bucket: "commission", note: `Deposit by ${w.data().username}`, ref: n }), b.notify(d, h.id, "Referral commission", `+${_} from ${w.data().username}'s deposit.`, "referral"), g && g.exists && d.update(g.ref, { commissionTotal: gt.increment(_) }), b.bumpStats(d, { commissionPaid: _ }));
          }
        } else
          d.delete(R.doc(`trxIndex/${l.methodId}_${l.trxId}`)), b.notify(d, l.uid, "Deposit rejected", o || "Your deposit request was rejected.", "deposit"), b.bumpStats(d, { pendingDeposits: -1 });
        b.audit(d, t, s ? "deposit_approved" : "deposit_rejected", { depositId: n, amount: l.amount, uid: l.uid });
      });
    } catch (d) {
      throw await ga().markWaiting(d, `deposits/${n}`, t), d;
    }
    return await Vn((d) => d.doneBy("dep", n, t, s)), { ok: !0 };
  });
  yt.markDepositProcessing = Et({ region: Dt }, async (e) => {
    let t = b.requireRole(e, ["super", "finance"]), a = b.str((e.data || {}).depositId, { max: 80 });
    return await R.runTransaction(async (n) => {
      let s = R.doc(`deposits/${a}`), o = await n.get(s), r = o.exists ? o.data() : null;
      if (!r || r.status !== "pending") throw new Z("failed-precondition", "Only a pending deposit can be marked processing.");
      r.stage !== "processing" && (n.update(s, { stage: "processing", processingAt: Date.now(), processingBy: t }), b.notify(n, r.uid, "Deposit processing", `Your deposit of ${r.amount} is being checked.`, "deposit"), b.audit(n, t, "deposit_processing", { depositId: a }));
    }), { ok: !0 };
  });
  yt.refundDeposit = Et({ region: Dt }, async (e) => {
    let t = b.requireRole(e, ["super", "finance"]), a = e.data || {}, n = b.str(a.depositId, { max: 80 }), s = b.str(a.note, { min: 3, max: 300, label: "Reason" });
    return await R.runTransaction(async (o) => {
      let r = R.doc(`deposits/${n}`), i = await o.get(r), c = i.exists ? i.data() : null;
      if (!c || c.status !== "approved") throw new Z("failed-precondition", "Only an approved deposit can be refunded.");
      let d = R.doc(`users/${c.uid}`), u = await o.get(d), m = X(u.data()?.balances?.main);
      if (m + 1e-9 < X(c.amount)) throw new Z("failed-precondition", `The player's main wallet has only ${b.round2(m)} \u2014 they already used part of this deposit.`);
      o.update(r, { status: "refunded", refundNote: s, refundedAt: gt.serverTimestamp(), refundedBy: t }), b.applyDelta(o, d, { main: -X(c.amount) }), b.ledger(o, { uid: c.uid, type: "deposit_refund", direction: "out", amount: c.amount, bucket: "main", note: s, ref: n }), b.notify(o, c.uid, "Deposit refunded", `${c.amount} was returned to you. ${s}`, "deposit"), b.bumpStats(o, { totalDeposits: -X(c.amount), depositCount: -1, depositsRefunded: X(c.amount) }), b.audit(o, t, "deposit_refunded", { depositId: n, amount: c.amount, uid: c.uid, note: s });
    }), { ok: !0 };
  });
  var Wn = ko();
  yt.requestWithdraw = Et({ region: Dt }, async (e) => {
    let t = b.requireVerified(e), a = e.data || {}, n = b.str(a.methodId, { max: 80, label: "Method" }), s = a.bucket ? b.str(a.bucket, { max: 20, label: "Wallet" }) : "auto", o = b.amountOf(a.amount), r = b.str(a.accountNumber, { min: 6, max: 34, label: "Account number", pattern: /^[0-9A-Za-z+\- ]+$/ }), i = typeof a.holderName == "string" ? a.holderName.trim().slice(0, 60) : "", c = typeof a.bankName == "string" ? a.bankName.trim().slice(0, 60) : "", d = typeof a.branch == "string" ? a.branch.trim().slice(0, 60) : "", u = await b.siteSettings(), m = Wn.withdrawSettings(u);
    if (!m.enabled) throw new Z("failed-precondition", m.notice || "Withdrawals are paused right now. Please try again later.");
    let l = m.allowedBuckets;
    if (s !== "auto" && !l.includes(s)) throw b.bad("This wallet cannot be withdrawn from.");
    let f = b.round2(o * m.feePct / 100 + m.feeFlat);
    if (f >= o) throw b.bad("Amount is too small after fees.");
    if ((await R.collection("withdrawals").where("uid", "==", t).where("status", "==", "pending").count().get()).data().count >= m.maxPending) throw new Z("resource-exhausted", `You already have ${m.maxPending} pending withdrawal(s). Please wait until they are processed.`);
    if (m.dailyLimit > 0 || m.dailyCount > 0) {
      let g = (await R.collection("withdrawals").where("uid", "==", t).where("createdAt", ">=", Wn.startOfDhakaDay()).get()).docs.filter((_) => _.data().status !== "rejected"), T = g.reduce((_, y) => _ + Wn.n0(y.data().amount), 0);
      if (m.dailyCount > 0 && g.length >= m.dailyCount) throw new Z("failed-precondition", `Daily limit reached: ${m.dailyCount} withdrawal(s) per day. Try again tomorrow.`);
      if (m.dailyLimit > 0 && T + o > m.dailyLimit) throw new Z("failed-precondition", `Daily withdraw limit is ${m.dailyLimit}. You can withdraw ${Math.max(0, b.round2(m.dailyLimit - T))} more today.`);
    }
    let w = R.collection("withdrawals").doc();
    return await R.runTransaction(async (h) => {
      let g = R.doc(`users/${t}/private/wdCards`), [T, _, y] = await Promise.all([h.get(R.doc(`paymentMethods/${n}`)), h.get(R.doc(`users/${t}`)), h.get(g)]);
      b.assertActive(_.data());
      let A = T.data();
      if (!T.exists || !So(A, "withdraw")) throw b.bad("This withdraw method is not available.");
      let k = y.exists && Array.isArray(y.data().list) ? y.data().list : [], N = k.find((Ae) => Ae.methodId === n);
      if (N && A.cardLock === !0 && String(N.accountNumber).replace(/\s+/g, "") !== String(r).replace(/\s+/g, ""))
        throw new Z("failed-precondition", '\u098F\u0987 \u09AE\u09C7\u09A5\u09A1\u09C7 \u0986\u09AA\u09A8\u09BE\u09B0 \u09B8\u09C7\u09AD \u0995\u09B0\u09BE \u0995\u09BE\u09B0\u09CD\u09A1 \u0986\u099B\u09C7\u0964 \u0985\u09A8\u09CD\u09AF \u09A8\u09AE\u09CD\u09AC\u09B0\u09C7 \u09A4\u09C1\u09B2\u09A4\u09C7 \u0995\u09BE\u09B0\u09CD\u09A1 \u09A5\u09C7\u0995\u09C7 "\u09A8\u09AE\u09CD\u09AC\u09B0 \u09AC\u09A6\u09B2\u09BE\u09A8" \u09AC\u09CD\u09AF\u09AC\u09B9\u09BE\u09B0 \u0995\u09B0\u09C1\u09A8\u0964 (Use the saved card or change its number.)');
      if (!N && k.length < 6 && h.set(g, { list: [...k, { methodId: n, accountNumber: r, holderName: i, ...c ? { bankName: c, branch: d } : {}, savedAt: Date.now() }], updatedAt: Date.now() }), A.kind === "bank" && (c.length < 2 || d.length < 2 || i.length < 2)) throw b.bad("Bank name, branch and account holder name are required for a bank withdrawal.");
      let F = Math.max(m.min || 0, A.withdrawMin || 0), E = Math.min(m.max || 1 / 0, A.withdrawMax || 1 / 0);
      if (o < F || o > E) throw b.bad(`Amount must be between ${F} and ${E === 1 / 0 ? "\u221E" : E}.`);
      let B = s === "auto" ? l : [s], K = b.planDebit(_.data().balances, o, B), te = {};
      for (let [Ae, Te] of Object.entries(K)) te[Ae] = -Te;
      b.applyDelta(h, _.ref, te), b.ledger(h, { uid: t, type: "withdraw_hold", direction: "out", amount: o, bucket: Object.keys(K)[0], note: A.name, ref: w.id }), b.notify(h, t, "Withdrawal requested", `${o} is waiting for approval (you receive ${b.round2(o - f)}).`, "withdraw"), h.set(w, {
        uid: t,
        username: _.data().username,
        methodId: n,
        methodName: A.name,
        bucket: Object.keys(K)[0],
        plan: K,
        holderName: i,
        accountNumber: r,
        ...c ? { bankName: c, branch: d } : {},
        amount: o,
        fee: f,
        net: b.round2(o - f),
        status: "pending",
        stage: "new",
        note: "",
        createdAt: gt.serverTimestamp(),
        reviewedAt: null,
        reviewedBy: null
      }), b.bumpStats(h, { pendingWithdrawals: 1 });
    }), await Vn((h) => h.newWithdraw(w.id)), { ok: !0, withdrawalId: w.id, fee: f, net: b.round2(o - f) };
  });
  yt.reviewWithdrawal = Et({ region: Dt }, async (e) => {
    let t = b.requireRole(e, ["super", "finance"]), a = e.data || {}, n = b.str(a.withdrawalId, { max: 80 }), s = a.action === "approve";
    if (!s && a.action !== "reject") throw b.bad("Invalid action.");
    let o = typeof a.note == "string" ? a.note.trim().slice(0, 300) : "", r = s ? await ga().prep(e) : null;
    try {
      await R.runTransaction(async (i) => {
        let c = R.doc(`withdrawals/${n}`), d = await i.get(c);
        if (!d.exists) throw new Z("not-found", "Withdrawal not found.");
        let u = d.data();
        if (u.status !== "pending") throw new Z("failed-precondition", `Already ${u.status}.`);
        let m = s && !u.assignedTo && u.stage !== "paid_review" ? await ga().txCheck(i, r, t, u.amount) : null;
        if (u.stage === "paid_review") throw new Z("failed-precondition", "An agent already paid this. Review it in Payout Review.");
        if (u.assignedTo && s) throw new Z("failed-precondition", "This request is assigned to a payout agent. Unassign it first.");
        u.assignedTo && i.update(R.doc(`payoutAgents/${u.assignedTo}`), { openCount: gt.increment(-1) }), Wn.finalize(i, c, u, s, t, o), m && m(), b.audit(i, t, s ? "withdraw_approved" : "withdraw_rejected", { withdrawalId: n, amount: u.amount, uid: u.uid });
      });
    } catch (i) {
      throw await ga().markWaiting(i, `withdrawals/${n}`, t), i;
    }
    return await Vn((i) => i.doneBy("wd", n, t, s)), { ok: !0 };
  });
  yt.saveWithdrawSettings = Et({ region: Dt }, async (e) => {
    let t = b.requireRole(e, ["super", "finance"]), a = e.data || {}, n = (c, d, u, m) => {
      let l = Number(c);
      if (!Number.isFinite(l) || l < d || l > u) throw b.bad(`${m} must be between ${d} and ${u}.`);
      return b.round2(l);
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
    let o = Array.isArray(a.allowedBuckets) ? a.allowedBuckets.filter((c) => ["main", "winning", "referral", "commission"].includes(c)) : null;
    if (o) {
      if (!o.length) throw b.bad("Pick at least one wallet.");
      s.allowedBuckets = o;
    }
    let r = R.doc("settings/site"), i = (await r.get()).data() || {};
    return await r.set({ withdraw: { ...i.withdraw || {}, ...s } }, { merge: !0 }), b.audit(null, t, "withdraw_settings", s), { ok: !0, withdraw: { ...i.withdraw || {}, ...s } };
  });
});

// supa/shims/functions-firestore.js
var Fi = C((Gf, Gi) => {
  "use strict";
  Gi.exports = { onDocumentCreated: (e, t) => {
    let a = typeof e == "function" ? e : t;
    return a.__kind = "trigger", a;
  } };
});

// src/admin.js
var Hi = C((ya) => {
  "use strict";
  var { onCall: Jn } = z(), { onDocumentCreated: _l } = Fi(), j = x(), { db: Ye, admin: Xt, FieldValue: Sl, HttpsError: Ya, REGION: Ja } = j, Yn = () => $t().__ctl;
  ya.adminAdjustBalance = Jn({ region: Ja }, async (e) => {
    let t = j.requireRole(e, ["super", "finance"]), a = e.data || {}, n = j.str(a.uid, { max: 128 }), s = j.str(a.bucket, { max: 20 });
    if (!j.BUCKETS.includes(s)) throw j.bad("Invalid wallet.");
    let o = j.amountOf(Math.abs(Number(a.delta)), { min: 0.01, max: 1e7, label: "Amount" }) * (Number(a.delta) < 0 ? -1 : 1), r = j.str(a.reason, { min: 3, max: 200, label: "Reason" }), i = o > 0 ? await Yn().prep(e) : null;
    if (i && !i.credit) throw new Ya("permission-denied", "\u0993\u09AF\u09BC\u09BE\u09B2\u09C7\u099F\u09C7 \u099F\u09BE\u0995\u09BE \u09AF\u09CB\u0997 \u0995\u09B0\u09BE\u09B0 \u0985\u09A8\u09C1\u09AE\u09A4\u09BF Super Admin \u09AC\u09A8\u09CD\u09A7 \u09B0\u09C7\u0996\u09C7\u099B\u09C7\u09A8\u0964");
    return await Ye.runTransaction(async (c) => {
      let d = Ye.doc(`users/${n}`), u = await c.get(d), m = i ? await Yn().txCheck(c, i, t, o) : null;
      if (m && m(), !u.exists) throw new Ya("not-found", "User not found.");
      if (j.round2((u.data().balances?.[s] || 0) + o) < 0) throw j.bad("Balance cannot go below zero.");
      j.applyDelta(c, d, { [s]: o }), j.ledger(c, { uid: n, type: "admin_adjust", direction: o > 0 ? "in" : "out", amount: Math.abs(o), bucket: s, note: r }), j.notify(c, n, "Balance updated", `${o > 0 ? "+" : ""}${o} (${r})`, "info"), j.audit(c, t, "balance_adjust", { uid: n, bucket: s, delta: o, reason: r });
    }), { ok: !0 };
  });
  ya.setUserStatus = Jn({ region: Ja }, async (e) => {
    let t = j.requireRole(e, ["super", "support"]), a = e.data || {}, n = j.str(a.uid, { max: 128 }), s = a.banned === !0, o = typeof a.reason == "string" ? a.reason.trim().slice(0, 200) : "";
    if ((await Xt.auth().getUser(n)).customClaims?.admin) throw new Ya("permission-denied", "Staff accounts cannot be banned here.");
    return await Ye.doc(`users/${n}`).update({ status: s ? "banned" : "active", banReason: s ? o : "" }), await Xt.auth().updateUser(n, { disabled: s }), s && await Xt.auth().revokeRefreshTokens(n), j.audit(null, t, s ? "user_banned" : "user_unbanned", { uid: n, reason: o }), { ok: !0 };
  });
  ya.setStaffRole = Jn({ region: Ja }, async (e) => {
    let t = await Yn().requireOwner(e), a = e.data || {}, n = await Xt.auth().getUserByEmail(j.str(a.email, { max: 200, label: "Email" })), s = a.role === null ? null : j.str(a.role, { max: 20 });
    if (s && !j.STAFF_ROLES.includes(s)) throw j.bad("Invalid role.");
    let o = await Yn().ownerUid();
    if (o && n.uid === o && s !== "super") throw new Ya("permission-denied", "\u09B8\u09BE\u0987\u099F\u09C7\u09B0 \u09AE\u09BE\u09B2\u09BF\u0995\u09C7\u09B0 (Super Admin) \u09B0\u09CB\u09B2 \u09AC\u09A6\u09B2\u09BE\u09A8\u09CB \u09AF\u09BE\u09AC\u09C7 \u09A8\u09BE\u0964");
    if (o && s === "super" && n.uid !== o) throw new Ya("permission-denied", "Super Admin \u09B6\u09C1\u09A7\u09C1 \u098F\u0995\u099C\u09A8 \u2014 \u09B8\u09BE\u0987\u099F\u09C7\u09B0 \u09AE\u09BE\u09B2\u09BF\u0995\u0964 \u0985\u09A8\u09CD\u09AF \u0995\u09BE\u0989\u0995\u09C7 Super Admin \u0995\u09B0\u09BE \u09AF\u09BE\u09AC\u09C7 \u09A8\u09BE\u0964");
    if (n.uid === t && s !== "super") throw j.bad("You cannot demote yourself.");
    let r = Ua(), i = s === "staff" ? [...new Set((Array.isArray(a.apps) ? a.apps : []).filter((u) => r.KEYS.includes(u)))] : null;
    if (s === "staff" && !i.length) throw j.bad("\u0985\u09A8\u09CD\u09A4\u09A4 \u098F\u0995\u099F\u09BE \u0985\u09CD\u09AF\u09BE\u09AA \u09AC\u09C7\u099B\u09C7 \u09A8\u09BF\u09A8\u0964");
    if (s === "staff" && n.uid === t) throw j.bad("You cannot demote yourself.");
    await Xt.auth().setCustomUserClaims(n.uid, s === "staff" ? { admin: !0, role: s, lim: i } : s ? { admin: !0, role: s } : { admin: !1, role: null }), await Xt.auth().revokeRefreshTokens(n.uid), await Ye.doc(`users/${n.uid}`).set({ role: s || "user", staffApps: i || [] }, { merge: !0 });
    let c = Ye.doc(`payoutAgents/${n.uid}`), d = await c.get();
    if (s === "payout") {
      let u = (await Ye.doc(`users/${n.uid}`).get()).data() || {};
      await c.set(d.exists ? { active: !0, name: u.name || n.displayName || "", email: n.email } : { active: !0, name: u.name || n.displayName || "", email: n.email, methods: [], floatGiven: 0, floatReturned: 0, paidTotal: 0, paidCount: 0, reviewTotal: 0, reviewCount: 0, openCount: 0, createdAt: Date.now() }, { merge: !0 });
    } else d.exists && await c.set({ active: !1 }, { merge: !0 });
    return j.audit(null, t, "staff_role", { uid: n.uid, role: s, apps: i }), { ok: !0 };
  });
  ya.adminNotify = Jn({ region: Ja, timeoutSeconds: 300 }, async (e) => {
    let t = j.requireRole(e, ["super", "support"]), a = e.data || {}, n = j.str(a.title, { max: 80, label: "Title" }), s = j.str(a.body, { max: 400, label: "Message" }), o = (i) => ({ ref: Ye.collection("users").doc(i).collection("notifications").doc(), data: { title: n, body: s, type: "announcement", read: !1, createdAt: Sl.serverTimestamp() } }), r = 0;
    if (a.uid) {
      let i = o(String(a.uid));
      await i.ref.set(i.data), r = 1;
    } else {
      let i = null;
      for (; ; ) {
        let c = Ye.collection("users").where("status", "==", "active").orderBy("__name__").limit(400);
        i && (c = c.startAfter(i));
        let d = await c.get();
        if (d.empty) break;
        let u = Ye.batch();
        d.docs.forEach((m) => {
          let l = o(m.id);
          u.set(l.ref, l.data);
        }), await u.commit(), r += d.size, i = d.docs[d.docs.length - 1];
      }
    }
    return j.audit(null, t, "notify", { title: n, recipients: r }), { ok: !0, recipients: r };
  });
  ya.pushOnNotification = _l({ document: "users/{uid}/notifications/{nid}", region: Ja }, async (e) => {
    let t = e.data?.data();
    if (!t) return;
    let n = (await Ye.collection("users").doc(e.params.uid).collection("devices").get()).docs.map((r) => r.id);
    if (!n.length) return;
    let s = await Xt.messaging().sendEachForMulticast({ tokens: n, notification: { title: t.title, body: t.body } }), o = [];
    s.responses.forEach((r, i) => {
      !r.success && /registration-token-not-registered|invalid-registration-token/.test(r.error?.code || "") && o.push(n[i]);
    }), await Promise.all(o.map((r) => Ye.doc(`users/${e.params.uid}/devices/${r}`).delete()));
  });
});

// src/math.js
var Vi = C((Hf, zi) => {
  "use strict";
  var Ki = ve("crypto"), To = {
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
  }, Tl = 0.99, vo = () => Ki.randomInt(0, 2 ** 32) / 2 ** 32;
  function $o(e) {
    let t = [], a = 1;
    for (let n = 0; n <= e; n++)
      t.push(a / 2 ** e), a = a * (e - n) / (n + 1);
    return t;
  }
  var vl = { low: { base: 1, spread: 4, e: 2 }, medium: { base: 0.4, spread: 30, e: 3 }, high: { base: 0.15, spread: 300, e: 4.5 } };
  function Wi(e, t, a, n = 1e3) {
    let s = vl[t];
    if (!s) throw new Error("bad risk");
    let o = $o(e), r = o.map((c, d) => s.base + Math.pow(Math.abs(d - e / 2) / (e / 2), s.e) * s.spread), i = r.reduce((c, d, u) => c + d * o[u], 0);
    return r.map((c) => Math.min(n, Math.round(c * a / i * 100) / 100));
  }
  function $l(e, t, a, n) {
    let s = Wi(e, t, a, n), o = $o(e);
    return s.reduce((r, i, c) => r + i * o[c], 0);
  }
  function Nl(e) {
    let t = [];
    for (let a = 0; a < e; a++) t.push(Ki.randomInt(0, 2));
    return { path: t, slot: t.reduce((a, n) => a + n, 0) };
  }
  function Cl(e) {
    let t = e.reduce((a, n) => a + n.weight, 0);
    return e.reduce((a, n) => a + n.mult * n.weight, 0) / t;
  }
  function Il(e) {
    let t = e.reduce((n, s) => n + s.weight, 0), a = vo() * t;
    for (let n = 0; n < e.length; n++)
      if (a -= e[n].weight, a < 0) return n;
    return e.length - 1;
  }
  function El(e, t = 1e3) {
    let a = vo();
    return Math.min(t, Math.max(1, Math.floor(100 * e / (1 - a)) / 100));
  }
  var Dl = (e, t) => Math.floor(Math.exp(t * e) * 100) / 100, Ml = (e, t) => Math.log(e) / t;
  function Rl(e = {}) {
    let t = { ...To, ...e };
    for (let a of ["plinko", "wheel", "rocket"]) t[a] = { ...To[a], ...e[a] || {} };
    return t;
  }
  zi.exports = {
    DEFAULTS: To,
    MAX_RTP: Tl,
    binomProbs: $o,
    plinkoTable: Wi,
    plinkoRtp: $l,
    plinkoDrop: Nl,
    wheelRtp: Cl,
    wheelSpin: Il,
    rocketCrashPoint: El,
    rocketMultiplierAt: Dl,
    rocketCrashTimeMs: Ml,
    mergeConfig: Rl,
    randFloat: vo
  };
});

// src/games.js
var Ji = C((Zt) => {
  "use strict";
  var { onCall: ba } = z(), H = x(), Je = Vi(), { db: ue, FieldValue: No, HttpsError: Xn, REGION: Aa } = H;
  async function Zn() {
    let e = await ue.doc("settings/games").get();
    return Je.mergeConfig(e.exists ? e.data() : {});
  }
  function Co(e, t, a) {
    let n = e[t];
    if (!n.enabled) throw new Xn("failed-precondition", "This game is currently disabled.");
    if (e.rtp > Je.MAX_RTP) throw new Xn("failed-precondition", "Game configuration is invalid.");
    if (a < n.minBet || a > n.maxBet) throw H.bad(`Bet must be between ${n.minBet} and ${n.maxBet}.`);
  }
  function Io(e, t, a, n, s, o, r) {
    let i = H.planDebit(a.balances, s, ["main", "winning"]), c = {};
    for (let [d, u] of Object.entries(i)) c[d] = -u;
    H.applyDelta(e, t, c), H.ledger(e, { uid: n, type: "bet", direction: "out", amount: s, bucket: Object.keys(i)[0], note: o, ref: r }), H.bumpStats(e, { betVolume: s });
  }
  function Eo(e, t, a, n, s, o) {
    n <= 0 || (H.applyDelta(e, t, { winning: n }), H.ledger(e, { uid: a, type: "win", direction: "in", amount: n, bucket: "winning", note: s, ref: o }), H.bumpStats(e, { winPayout: n }));
  }
  Zt.getGameConfig = ba({ region: Aa }, async (e) => {
    H.authUid(e);
    let t = await Zn(), a = {};
    for (let n of t.plinko.rows) {
      a[n] = {};
      for (let s of ["low", "medium", "high"]) a[n][s] = Je.plinkoTable(n, s, t.rtp, t.plinko.maxMultiplier);
    }
    return { rtp: t.rtp, plinko: { ...t.plinko, tables: a }, wheel: t.wheel, rocket: t.rocket };
  });
  Zt.playPlinko = ba({ region: Aa }, async (e) => {
    let t = H.requireVerified(e), a = e.data || {}, n = await Zn(), s = H.amountOf(a.bet, { label: "Bet" });
    Co(n, "plinko", s);
    let o = Number(a.rows), r = String(a.risk);
    if (!n.plinko.rows.includes(o) || !["low", "medium", "high"].includes(r)) throw H.bad("Invalid Plinko settings.");
    let i = Je.plinkoTable(o, r, n.rtp, n.plinko.maxMultiplier), c = Je.plinkoDrop(o), d = i[c.slot], u = H.round2(s * d), m = ue.collection("gameHistory").doc();
    return await ue.runTransaction(async (l) => {
      let f = ue.doc(`users/${t}`), p = await l.get(f);
      H.assertActive(p.data()), Io(l, f, p.data(), t, s, "plinko", m.id), Eo(l, f, t, u, "plinko", m.id), l.set(m, { uid: t, game: "plinko", bet: s, payout: u, multiplier: d, status: "settled", detail: { rows: o, risk: r, path: c.path, slot: c.slot }, at: No.serverTimestamp() });
    }), { path: c.path, slot: c.slot, multiplier: d, payout: u, historyId: m.id };
  });
  Zt.playWheel = ba({ region: Aa }, async (e) => {
    let t = H.requireVerified(e), a = e.data || {}, n = await Zn(), s = H.amountOf(a.bet, { label: "Bet" });
    Co(n, "wheel", s);
    let o = n.wheel.segments;
    if (!Array.isArray(o) || o.length < 2 || Je.wheelRtp(o) > Je.MAX_RTP) throw new Xn("failed-precondition", "Wheel configuration is invalid.");
    let r = Je.wheelSpin(o), i = o[r].mult, c = H.round2(s * i), d = ue.collection("gameHistory").doc();
    return await ue.runTransaction(async (u) => {
      let m = ue.doc(`users/${t}`), l = await u.get(m);
      H.assertActive(l.data()), Io(u, m, l.data(), t, s, "wheel", d.id), Eo(u, m, t, c, "wheel", d.id), u.set(d, { uid: t, game: "wheel", bet: s, payout: c, multiplier: i, status: "settled", detail: { segment: r, label: o[r].label }, at: No.serverTimestamp() });
    }), { segment: r, label: o[r].label, multiplier: i, payout: c, historyId: d.id };
  });
  Zt.rocketStart = ba({ region: Aa }, async (e) => {
    let t = H.requireVerified(e), a = e.data || {}, n = await Zn(), s = H.amountOf(a.bet, { label: "Bet" });
    Co(n, "rocket", s);
    let o = Je.rocketCrashPoint(n.rtp, n.rocket.maxMultiplier), r = ue.collection("rocketRounds").doc().id, i = Date.now();
    return await ue.runTransaction(async (c) => {
      let d = ue.doc(`users/${t}`), u = await c.get(d);
      H.assertActive(u.data()), Io(c, d, u.data(), t, s, "rocket", r), c.set(ue.doc(`rocketRounds/${r}`), { uid: t, bet: s, startedAt: i, status: "running", growth: n.rocket.growth }), c.set(ue.doc(`rocketSecrets/${r}`), { crash: o }), c.set(ue.doc(`gameHistory/${r}`), { uid: t, game: "rocket", bet: s, payout: 0, multiplier: 0, status: "running", detail: {}, at: No.serverTimestamp() });
    }), { roundId: r, startedAt: i, growth: n.rocket.growth };
  });
  async function Yi(e, t, a) {
    return ue.runTransaction(async (n) => {
      let s = ue.doc(`rocketRounds/${t}`), [o, r] = await Promise.all([n.get(s), n.get(ue.doc(`rocketSecrets/${t}`))]);
      if (!o.exists || o.data().uid !== e) throw new Xn("not-found", "Round not found.");
      let i = o.data(), c = r.data().crash;
      if (i.status !== "running") return { status: i.status, crash: i.status === "running" ? void 0 : c, multiplier: i.cashedAt || null, payout: i.payout || 0 };
      let d = Date.now() - i.startedAt, u = Je.rocketCrashTimeMs(c, i.growth), m = ue.doc(`gameHistory/${t}`);
      if (d >= u)
        return n.update(s, { status: "crashed", payout: 0 }), n.update(m, { status: "settled", detail: { crash: c } }), { status: "crashed", crash: c, payout: 0 };
      let l = Je.rocketMultiplierAt(d, i.growth);
      if (!a) return { status: "running", multiplier: l };
      let f = H.round2(i.bet * l);
      return Eo(n, ue.doc(`users/${e}`), e, f, "rocket", t), n.update(s, { status: "cashed", payout: f, cashedAt: l }), n.update(m, { status: "settled", payout: f, multiplier: l, detail: { crash: c } }), { status: "cashed", multiplier: l, payout: f, crash: c };
    });
  }
  Zt.rocketPoll = ba({ region: Aa }, (e) => Yi(H.authUid(e), H.str((e.data || {}).roundId, { max: 80 }), !1));
  Zt.rocketCashout = ba({ region: Aa }, (e) => Yi(H.requireVerified(e), H.str((e.data || {}).roundId, { max: 80 }), !0));
});

// src/engagement.js
var Qi = C((Za) => {
  "use strict";
  var Wf = ve("crypto"), { onCall: Qn } = z(), W = x(), { db: $e, FieldValue: Xa, HttpsError: rt, REGION: es } = W;
  Za.buyLotteryTickets = Qn({ region: es }, async (e) => {
    await Ft().requireFeature("lottery");
    let t = W.requireVerified(e), a = e.data || {}, n = W.str(a.lotteryId, { max: 80 }), s = Math.floor(W.amountOf(a.qty, { min: 1, max: 50, label: "Quantity" })), o = [];
    return (await $e.doc(`lotteries/${n}`).get()).exists && await En().ensureSeed(n), await $e.runTransaction(async (r) => {
      let i = $e.doc(`lotteries/${n}`), c = $e.doc(`users/${t}`), [d, u] = await Promise.all([r.get(i), r.get(c)]);
      W.assertActive(u.data());
      let m = d.data();
      if (!d.exists || m.status !== "open") throw new rt("failed-precondition", "This lottery is closed.");
      if (m.endsAt && m.endsAt.toMillis() <= Date.now()) throw new rt("failed-precondition", "This lottery has ended.");
      if ((m.sold || 0) + s > m.totalTickets) throw new rt("failed-precondition", "Not enough tickets left.");
      let l = u.data().rg?.excludedUntil;
      if ((l?.toMillis ? l.toMillis() : Number(l) || 0) > Date.now()) throw new rt("failed-precondition", "You are on a self-exclusion break.");
      if (Number(m.maxPerUser) > 0 && (await r.get($e.collection("lotteryTickets").where("lotteryId", "==", n).where("uid", "==", t).count())).data().count + s > Number(m.maxPerUser))
        throw new rt("failed-precondition", `Maximum ${m.maxPerUser} tickets per player.`);
      let f = W.round2(m.price * s), p = W.planDebit(u.data().balances, f, ["main", "winning"]), w = {};
      for (let [h, g] of Object.entries(p)) w[h] = -g;
      W.applyDelta(r, c, w), W.ledger(r, { uid: t, type: "lottery", direction: "out", amount: f, bucket: Object.keys(p)[0], note: m.title, ref: n });
      for (let h = 1; h <= s; h++) {
        let g = (m.sold || 0) + h;
        o.push(g), r.set($e.collection("lotteryTickets").doc(), { lotteryId: n, lotteryTitle: m.title, uid: t, number: g, price: m.price, status: "active", createdAt: Xa.serverTimestamp() });
      }
      r.update(i, { sold: Xa.increment(s) }), W.bumpStats(r, { lotterySales: f });
    }), { ok: !0, numbers: o };
  });
  Za.adminDrawLottery = Qn({ region: es, timeoutSeconds: 120 }, async (e) => {
    let t = W.requireRole(e, ["super", "finance"]), a = W.str((e.data || {}).lotteryId, { max: 80 });
    return { ok: !0, winnerTicket: (await En().drawLottery(a, t)).winnerTicket };
  });
  Za.adminCancelLottery = Qn({ region: es, timeoutSeconds: 300 }, async (e) => {
    let t = W.requireRole(e, ["super", "finance"]), a = W.str((e.data || {}).lotteryId, { max: 80 });
    await $e.runTransaction(async (s) => {
      let o = await s.get($e.doc(`lotteries/${a}`));
      if (!o.exists || !["open", "closed"].includes(o.data().status)) throw new rt("failed-precondition", "Lottery cannot be cancelled.");
      s.update(o.ref, { status: "cancelled", cancelledAt: Xa.serverTimestamp() });
    });
    let n = 0;
    for (; ; ) {
      let s = await $e.collection("lotteryTickets").where("lotteryId", "==", a).where("status", "==", "active").limit(100).get();
      if (s.empty) break;
      let o = {};
      s.docs.forEach((r) => {
        (o[r.data().uid] ||= []).push(r);
      });
      for (let [r, i] of Object.entries(o))
        await $e.runTransaction(async (c) => {
          let u = (await c.getAll(...i.map((l) => l.ref))).filter((l) => l.data().status === "active");
          if (!u.length) return;
          let m = W.round2(u.reduce((l, f) => l + f.data().price, 0));
          W.applyDelta(c, $e.doc(`users/${r}`), { main: m }), W.ledger(c, { uid: r, type: "lottery_refund", direction: "in", amount: m, bucket: "main", note: "Lottery cancelled", ref: a }), W.notify(c, r, "Lottery cancelled", `${m} was refunded to your wallet.`, "lottery"), u.forEach((l) => c.update(l.ref, { status: "refunded" })), n += u.length;
        });
    }
    return W.audit(null, t, "lottery_cancelled", { lotteryId: a, refundedTickets: n }), { ok: !0, refundedTickets: n };
  });
  function Zi(e, t) {
    let a = globalThis.crypto && globalThis.crypto.getRandomValues ? globalThis.crypto : ve("node:crypto").webcrypto, n = t - e + 1, s = new Uint32Array(1), o = Math.floor(4294967296 / n) * n, r;
    do
      a.getRandomValues(s), r = s[0];
    while (r >= o);
    return e + r % n;
  }
  function Ol(e) {
    let t = e.reduce((n, s) => n + s.weight, 0), a = Zi(1, t);
    for (let n = 0; n < e.length; n++)
      if (a -= e[n].weight, a <= 0) return n;
    return e.length - 1;
  }
  var Ul = (e) => (Array.isArray(e) ? e : []).map((t) => ({ amount: Math.round(Number(t && t.amount)), weight: Math.round(Number(t && t.weight)) })).filter((t) => t.amount > 0 && t.amount <= 1e6 && t.weight > 0 && t.weight <= 1e5).slice(0, 12), Xi = (e) => new Date(e + 6 * 36e5).toISOString().slice(0, 7);
  Za.claimBonus = Qn({ region: es }, async (e) => {
    await Ft().requireFeature("bonus");
    let t = W.requireVerified(e), a = W.str((e.data || {}).bonusId, { max: 80 }), n = { once: 1 / 0, daily: 24 * 36e5, weekly: 168 * 36e5, monthly: 0 }, s = 0, o = -1;
    return await $e.runTransaction(async (r) => {
      let [i, c, d] = await Promise.all([r.get($e.doc(`bonuses/${a}`)), r.get($e.doc(`users/${t}`)), r.get($e.doc(`bonusClaims/${t}_${a}`))]);
      W.assertActive(c.data());
      let u = i.data();
      if (!i.exists || !u.enabled) throw new rt("failed-precondition", "This bonus is not available.");
      let m = u.type in n ? u.type : "once";
      if (d.exists) {
        if (m === "once") throw new rt("already-exists", "You already claimed this bonus.");
        let f = d.data().lastClaimAt && d.data().lastClaimAt.toMillis ? d.data().lastClaimAt.toMillis() : Number(d.data().lastClaimMs) || 0;
        if (m === "monthly") {
          if (Xi(f) === Xi(Date.now())) throw new rt("failed-precondition", "Already claimed this month. Available again next month.");
        } else {
          let p = f + n[m] - Date.now();
          if (p > 0) throw new rt("failed-precondition", `Available again in ${Math.ceil(p / 6e4)} min.`);
        }
      }
      let l = Ul(u.prizes);
      u.kind === "lucky" && l.length ? (o = Ol(l), s = l[o].amount) : u.kind === "random" && Number(u.maxAmount) > Number(u.amount) ? s = Zi(Math.max(1, Math.round(u.amount)), Math.round(u.maxAmount)) : s = W.round2(u.amount), W.applyDelta(r, c.ref, { main: s }), W.ledger(r, { uid: t, type: "bonus", direction: "in", amount: s, bucket: "main", note: u.title, ref: a }), r.set(d.ref, { uid: t, bonusId: a, lastClaimAt: Xa.serverTimestamp(), lastClaimMs: Date.now(), lastAmount: s, count: Xa.increment(1) }, { merge: !0 }), W.bumpStats(r, { bonusPaid: s });
    }), { ok: !0, amount: s, prizeIndex: o };
  });
});

// src/ads.js
var tc = C((ec) => {
  "use strict";
  var { onCall: Ll } = z(), ka = x(), { db: ts, FieldValue: as } = ka;
  ec.adEvent = Ll({ region: ka.REGION }, async (e) => {
    let t = ka.authUid(e), a = e.data || {}, n = ka.str(a.adId, { max: 80, label: "Ad" }), s = a.type === "click" ? "click" : a.type === "view" ? "view" : "";
    if (!s) throw ka.bad("Invalid event.");
    let o = await ts.doc("settings/content").get();
    if (!(o.exists && Array.isArray(o.data().ads) ? o.data().ads : []).some((i) => i && i.id === n)) throw ka.bad("Unknown ad.");
    return await ts.runTransaction(async (i) => {
      let c = ts.doc(`adSeen/${n}_${t}`), d = await i.get(c), u = d.exists ? d.data() : {}, m = { updatedAt: Date.now() };
      s === "view" ? (m.views = as.increment(1), u.viewedAt || (m.uniqueViews = as.increment(1))) : (m.clicks = as.increment(1), u.clickedAt || (m.uniqueClicks = as.increment(1))), i.set(ts.doc(`stats/ad_${n}`), m, { merge: !0 }), i.set(c, { uid: t, [s === "view" ? "viewedAt" : "clickedAt"]: Date.now() }, { merge: !0 });
    }), { ok: !0 };
  });
});

// supa/shims/firebase-admin-firestore.js
var nc = C((Yf, ac) => {
  "use strict";
  var { AggregateField: Pl, FieldValue: Bl } = Oa();
  ac.exports = { AggregateField: Pl, FieldValue: Bl };
});

// src/ag/errors.js
var _a = C((Jf, oc) => {
  "use strict";
  var ns = {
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
  }, sc = (e) => ns[e] || { msg: "Unknown error", en: "Something went wrong. Please try again.", bn: "\u0995\u09BF\u099B\u09C1 \u098F\u0995\u099F\u09BE \u09B8\u09AE\u09B8\u09CD\u09AF\u09BE \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964 \u0986\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09C1\u09A8\u0964" }, xl = (e) => !!(ns[e] && ns[e].retry), Do = class extends Error {
    constructor(t, a = "") {
      super(`${t} ${sc(t).msg}${a ? ` \u2014 ${a}` : ""}`), this.code = t, this.detail = a;
    }
  };
  oc.exports = { CODES: ns, info: sc, isRetryable: xl, AgError: Do };
});

// src/ag/config.js
var os = C((Xf, cc) => {
  "use strict";
  var { db: rc } = x(), { AgError: jl } = _a(), ql = 60 * 1e3, ss = null, Mo = 0, ic = {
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
  async function Gl({ fresh: e = !1, requireSecret: t = !0 } = {}) {
    if (!e && ss && Date.now() - Mo < ql) return ss;
    let [a, n] = await Promise.all([rc.doc("adminConfig/gameApi").get(), rc.doc("adminPrivate/gameApi").get()]), s = { ...ic, ...a.exists ? a.data() : {}, secretKey: n.exists ? String(n.data().secretKey || "") : "" };
    if (s.terminalType = s.terminalType === "PC" ? "PC" : "PHONE", ss = s, Mo = Date.now(), t && (!s.baseUrl || !s.merchantCode || !s.secretKey)) throw new jl("C20001", "Game API is not configured (base URL, merchant code, secret key).");
    return s;
  }
  function Fl() {
    ss = null, Mo = 0;
  }
  cc.exports = { loadConfig: Gl, clearConfigCache: Fl, DEFAULTS: ic };
});

// src/ag/sign.js
var Uo = C((Zf, mc) => {
  "use strict";
  var Ro = ve("crypto"), rs = "HmacSHA256", Hl = {
    merchant: "x-merchant-code",
    timestamp: "x-timestamp",
    nonce: "x-nonce",
    sign: "x-sign",
    signType: "x-content-processing-type"
  };
  function dc(e, t, a, n, s) {
    let o = s == null ? "" : Buffer.isBuffer(s) ? s.toString("utf8") : String(s);
    return String(e) + String(t) + String(a) + String(n) + o;
  }
  function Oo(e, t, a, n, s, o = rs) {
    if (!e) throw new Error("Secret key missing");
    return Ro.createHmac("sha256", Buffer.from(String(e), "utf8")).update(Buffer.from(dc(t, a, n, o, s), "utf8")).digest("hex");
  }
  function uc(e, t) {
    let a = String(e || "").toLowerCase(), n = String(t || "").toLowerCase();
    return !/^[0-9a-f]+$/.test(a) || a.length !== n.length ? !1 : Ro.timingSafeEqual(Buffer.from(a, "utf8"), Buffer.from(n, "utf8"));
  }
  function Kl(e, t, a, n, s, o, r = rs) {
    return uc(Oo(e, t, a, n, s, r), o);
  }
  var lc = () => Ro.randomBytes(16).toString("hex");
  function Wl(e, t, a) {
    let n = Date.now().toString(), s = lc();
    return {
      "X-MERCHANT-CODE": t,
      "X-TIMESTAMP": n,
      "X-NONCE": s,
      "X-SIGN": Oo(e, t, n, s, a),
      "X-CONTENT-PROCESSING-TYPE": rs
    };
  }
  function zl(e, t) {
    if (!e) return "";
    if (typeof e.get == "function") return e.get(t) || "";
    let a = e[t] ?? e[t.toLowerCase()] ?? e[t.toUpperCase()];
    return Array.isArray(a) ? String(a[0]) : a == null ? "" : String(a);
  }
  mc.exports = { SIGN_TYPE: rs, HEADERS: Hl, rawString: dc, sign: Oo, verify: Kl, safeEqualHex: uc, newNonce: lc, signedHeaders: Wl, header: zl };
});

// src/ag/client.js
var Po = C((Qf, gc) => {
  "use strict";
  var Vl = ve("crypto"), Mt = Uo(), fc = _a(), { db: Yl, FieldValue: Jl } = x(), Lo = 12e3, Xl = [400, 1200, 2500], Zl = 30, pc = () => "TRACE_" + Vl.randomBytes(10).toString("hex").toUpperCase(), Xe = class extends Error {
    /** kind: timeout | network | http | badjson | badsign | provider */
    constructor(t, a, n = {}) {
      super(a), this.kind = t, Object.assign(this, n);
    }
  }, wc = (e) => e instanceof Xe && ["timeout", "network"].includes(e.kind) || e instanceof Xe && e.kind === "http" && e.status >= 500 || e instanceof Xe && e.kind === "provider" && fc.isRetryable(e.code), Ql = (e) => new Promise((t) => setTimeout(t, e)), hc = (e) => e && e.success !== !1 && (e.code === "C10000" || e.code == null && e.success === !0);
  async function em(e, t, a, n) {
    let s = { "Content-Type": "application/json", ...Mt.signedHeaders(e.secretKey, e.merchantCode, a) }, o = new AbortController(), r = setTimeout(() => o.abort(), Lo), i, c;
    try {
      i = await n(e.baseUrl.replace(/\/+$/, "") + t, { method: "POST", headers: s, body: a, signal: o.signal }), c = await i.text();
    } catch (l) {
      throw new Xe(
        l.name === "AbortError" ? "timeout" : "network",
        l.name === "AbortError" ? `Provider timed out after ${Lo / 1e3}s` : `Could not reach provider: ${l.cause?.code || l.message}`
      );
    } finally {
      clearTimeout(r);
    }
    if (!i.ok) throw new Xe("http", `Provider returned HTTP ${i.status}`, { status: i.status, body: String(c).slice(0, 300) });
    let d = Mt.header(i.headers, "X-SIGN"), u = e.verifyResponseSign || "auto";
    if (u !== "off" && (d || u === "strict") && !(d && Mt.verify(
      e.secretKey,
      Mt.header(i.headers, "X-MERCHANT-CODE") || e.merchantCode,
      Mt.header(i.headers, "X-TIMESTAMP"),
      Mt.header(i.headers, "X-NONCE"),
      c,
      d,
      Mt.header(i.headers, "X-CONTENT-PROCESSING-TYPE") || Mt.SIGN_TYPE
    )))
      throw new Xe("badsign", "Provider response signature is invalid");
    let m;
    try {
      m = JSON.parse(c);
    } catch {
      throw new Xe("badjson", "Provider returned a non-JSON response", { body: String(c).slice(0, 300) });
    }
    if (!hc(m)) throw new Xe("provider", `${m.code || "ERROR"}: ${m.msg || fc.info(m.code).msg}`, { code: m.code || "C10001", providerMsg: m.msg });
    return m;
  }
  async function tm(e, t, a = {}, n = {}) {
    let s = n.fetchImpl || fetch, o = n.retries ?? 2, r = { reqTraceId: pc(), ...a }, i = JSON.stringify(r), c = Date.now(), d = 0, u = null, m = null;
    for (; d <= o; d++)
      try {
        m = await em(e, t, i, s), u = null;
        break;
      } catch (l) {
        if (u = l, !wc(l) || d === o) break;
        await Ql(Xl[d] || 2500);
      }
    if (n.log !== !1) {
      let l = {
        endpoint: t,
        reqTraceId: r.reqTraceId,
        attempts: Math.min(d + 1, o + 1),
        ok: !u,
        code: u ? u.code || u.kind : m.code,
        message: u ? u.message : "",
        latencyMs: Date.now() - c,
        request: i.slice(0, 2e3),
        at: Jl.serverTimestamp(),
        expireAt: new Date(Date.now() + Zl * 864e5)
      };
      Yl.collection("agApiLogs").add(l).catch(() => {
      });
    }
    if (u) throw u;
    return m;
  }
  gc.exports = { call: tm, trace: pc, ClientError: Xe, isSuccess: hc, transient: wc, TIMEOUT_MS: Lo };
});

// src/ag/engine.js
var Ic = C((ep, Cc) => {
  "use strict";
  var Rt = ve("crypto"), { AgError: q } = _a(), V = (e) => Math.round((Number(e) + Number.EPSILON) * 100) / 100, Qa = (e) => V(Math.max(0, e)).toFixed(2), am = /^[A-Za-z0-9_\-.]{1,128}$/, en = 10;
  function ge(e, t, a = 128) {
    let n = e[t];
    if (n == null || String(n).trim() === "") throw new q(t === "playerId" ? "G20001" : "C10002", `${t} is required`);
    let s = String(n).trim();
    if (s.length > a) throw new q("C10002", `${t} too long`);
    return s;
  }
  function is(e, t) {
    let a = e[t];
    if (a == null || a === "") throw new q("C10002", `${t} is required`);
    if (typeof a != "number" && !/^\d+(\.\d+)?$/.test(String(a).trim())) throw new q("C10002", `${t} must be a non-negative decimal`);
    let n = Number(a);
    if (!Number.isFinite(n) || n < 0 || n > 1e12) throw new q("C10002", `${t} out of range`);
    return V(n);
  }
  function yc(e, t, a) {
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
  function bc(e, t) {
    let a = e[t];
    if (a == null || a === "") throw new q("C10002", `${t} is required`);
    let n = Number(a);
    if (!Number.isFinite(n) || n < 0) throw new q("C10002", `${t} must be a Unix ms timestamp`);
    return n;
  }
  function tn(e) {
    let t = ge(e, "playerId");
    if (!am.test(t)) throw new q("G20006", "playerId has an invalid format");
    return t;
  }
  function an(e, t) {
    let a = ge(e, "currencyCode", 16);
    if (t.currencyCode && a !== t.currencyCode) throw new q("G20005", `wallet currency is ${t.currencyCode}, got ${a}`);
    return a;
  }
  function it(e) {
    let t = String(e);
    return /^[A-Za-z0-9_\-.:]{1,200}$/.test(t) && !/^\.+$/.test(t) && !t.startsWith("__") ? t : "h_" + Rt.createHash("sha256").update(t).digest("hex");
  }
  function Ac(e) {
    let t = Object.keys(e || {}).filter((a) => a !== "reqTraceId").sort();
    return Rt.createHash("sha256").update(JSON.stringify(t.map((a) => [a, e[a]]))).digest("hex");
  }
  var Ot = (e) => V((Number(e?.main) || 0) + (Number(e?.winning) || 0));
  function Bo(e, t) {
    if (Ot(e) + 1e-9 < t) return null;
    let a = V(t), n = {};
    for (let s of ["main", "winning"]) {
      let o = V(Math.min(Math.max(Number(e?.[s]) || 0, 0), a));
      o > 0 && (n[s] = o, a = V(a - o));
    }
    return a > 0 ? null : n;
  }
  function xo(e, t, a) {
    let { db: n, FieldValue: s } = e, o = {}, r = {}, i = s.serverTimestamp();
    return {
      delta(c, d) {
        o[c] = V((o[c] || 0) + d);
      },
      stat(c, d) {
        r[c] = V((r[c] || 0) + d);
      },
      ledger(c, d, u, m, l, f, p) {
        m > 0 && t.set(n.collection("transactions").doc(), { uid: c, type: d, direction: u, amount: V(m), bucket: l, note: f, ref: p, createdAt: i });
      },
      flush() {
        let c = {};
        for (let [u, m] of Object.entries(o)) m !== 0 && (c[`balances.${u}`] = s.increment(m));
        Object.keys(c).length && t.update(a, c);
        let d = {};
        for (let [u, m] of Object.entries(r)) m !== 0 && (d[u] = s.increment(m));
        Object.keys(d).length && t.set(n.doc(`statsShards/ag_${e.statShard ?? Rt.randomInt(0, en)}`), d, { merge: !0 });
      },
      after(c) {
        let d = { ...c || {} };
        for (let [u, m] of Object.entries(o)) d[u] = V((Number(d[u]) || 0) + m);
        return d;
      }
    };
  }
  function kc(e) {
    return "MB" + Rt.createHash("sha1").update(String(e) + Rt.randomBytes(4).toString("hex")).digest("hex").slice(0, 18).toUpperCase();
  }
  function _c(e, t, a) {
    if (e.status !== "active") throw new q("G30001", `account is ${e.status}`);
    let n = e.rg?.excludedUntil;
    if ((n?.toMillis ? n.toMillis() : Number(n) || 0) > a) throw new q("G30001", "player is self-excluded");
    if (t && t.status === "forced") throw new q("G30001", "session was force-logged-out");
  }
  async function jo(e, t, a, n, s, o = []) {
    let { db: r, FieldValue: i } = e, c = Ac(a);
    return r.runTransaction(async (d) => {
      let u = r.doc(`agTransactions/${t}`), [m] = d.getMany ? await d.getMany([u, ...o]) : [await d.get(u)];
      if (m.exists) {
        let p = m.data();
        if (p.requestHash !== c) throw new q("G300016", `transactionId already used with a different payload (${t})`);
        return { data: p.response, replay: !0 };
      }
      let { data: l, record: f } = await s(d);
      return d.set(u, { ...n, ...f, requestHash: c, response: l, createdAt: i.serverTimestamp(), at: e.now }), { data: l, replay: !1 };
    });
  }
  async function Sc(e, t) {
    let a = tn(t);
    an(t, e.cfg);
    let n = await e.db.doc(`users/${a}`).get();
    if (!n.exists) throw new q("G20006", a);
    return { balance: Qa(Ot(n.data().balances)) };
  }
  async function Tc(e, t) {
    let a = tn(t);
    an(t, e.cfg);
    let n = await e.db.doc(`users/${a}`).get();
    if (!n.exists) throw new q("G20006", a);
    let s = n.data(), o = String(e.cfg.siteUrl || "").replace(/\/+$/, ""), r = /^https:\/\//.test(s.photoURL || "") ? s.photoURL : e.cfg.defaultAvatarUrl || (o ? `${o}/icons/icon-192.png` : "");
    return { nickName: String(s.username || s.name || "Player").slice(0, 32), avatarUrl: r };
  }
  async function vc(e, t) {
    let a = tn(t), n = an(t, e.cfg), s = ge(t, "gameCode"), o = ge(t, "roundId"), r = ge(t, "betId"), i = ge(t, "transactionId"), c = is(t, "betAmount"), d = ge(t, "timestamp", 40), { db: u } = e;
    e.statShard = Rt.randomInt(0, en);
    let m = [u.doc(`users/${a}`), u.doc(`agBets/${it(r)}`), u.doc(`agSessions/${a}`), u.doc(`statsShards/ag_${e.statShard}`)];
    return jo(e, `bet_${it(i)}`, t, { kind: "bet", transactionId: i, betId: r, roundId: o, gameCode: s, playerId: a, uid: a, currencyCode: n, betAmount: c, providerTime: d }, async (l) => {
      let f = u.doc(`users/${a}`), p = u.doc(`agBets/${it(r)}`), w = u.doc(`agSessions/${a}`), [h, g, T] = await Promise.all([l.get(f), l.get(p), l.get(w)]);
      if (!h.exists) throw new q("G20006", a);
      let _ = h.data();
      _c(_, T.exists ? T.data() : null, e.now);
      let y = g.exists ? g.data() : null;
      if (y && y.status === "cancelled") throw new q("C10002", `bet ${r} was already cancelled`);
      if (y && y.uid !== a) throw new q("C10002", `bet ${r} belongs to another player`);
      let A = Bo(_.balances, c);
      if (!A) throw new q("G30003", `needs ${c}, has ${Ot(_.balances)}`);
      let k = xo(e, l, f);
      for (let [B, K] of Object.entries(A)) k.delta(B, -K);
      k.ledger(a, "game_bet", "out", c, Object.keys(A)[0] || "main", s, r), k.stat("agBetVolume", c), k.stat("agBetCount", 1);
      let N = y?.merchantBetId || kc(r), F = y?.debitPlan || {};
      l.set(p, {
        betId: r,
        merchantBetId: N,
        uid: a,
        playerId: a,
        gameCode: s,
        roundId: o,
        currencyCode: n,
        betAmount: V((y?.betAmount || 0) + c),
        debitPlan: { main: V((F.main || 0) + (A.main || 0)), winning: V((F.winning || 0) + (A.winning || 0)) },
        winAmount: y?.winAmount || 0,
        winReversed: y?.winReversed || 0,
        betRefunded: !1,
        status: y?.status === "settled" ? "settled" : "placed",
        isFree: !1,
        createdAt: y?.createdAt || e.FieldValue.serverTimestamp(),
        updatedAt: e.FieldValue.serverTimestamp(),
        at: y?.at || e.now
      }, { merge: !0 }), k.flush();
      let E = { merchantBetId: N, balance: Qa(Ot(k.after(_.balances))) };
      return { data: E, record: { merchantBetId: N, balanceAfter: E.balance, debitPlan: A } };
    }, m);
  }
  async function $c(e, t) {
    let a = tn(t), n = an(t, e.cfg), s = ge(t, "gameCode"), o = ge(t, "roundId"), r = ge(t, "betId"), i = ge(t, "transactionId"), c = is(t, "betAmount"), d = is(t, "winAmount"), u = yc(t, "isFree", !1), m = yc(t, "isEnd"), l = bc(t, "betTime"), f = bc(t, "settledTime"), p = ge(t, "type", 16);
    if (!["win", "bet_win"].includes(p)) throw new q("C10002", "type must be win or bet_win");
    let { db: w } = e;
    e.statShard = Rt.randomInt(0, en);
    let h = [w.doc(`users/${a}`), w.doc(`agBets/${it(r)}`), w.doc(`agSessions/${a}`), w.doc(`statsShards/ag_${e.statShard}`)];
    return jo(e, `win_${it(i)}`, t, { kind: "win", type: p, transactionId: i, betId: r, roundId: o, gameCode: s, playerId: a, uid: a, currencyCode: n, betAmount: c, winAmount: d, isFree: u, isEnd: m, betTime: l, settledTime: f }, async (g) => {
      let T = w.doc(`users/${a}`), _ = w.doc(`agBets/${it(r)}`), y = w.doc(`agSessions/${a}`), [A, k, N] = await Promise.all([g.get(T), g.get(_), g.get(y)]);
      if (!A.exists) throw new q("G20006", a);
      let F = A.data(), E = k.exists ? k.data() : null;
      if (E && E.uid !== a) throw new q("C10002", `bet ${r} belongs to another player`);
      if (E && E.status === "cancelled") throw new q("C10002", `bet ${r} was cancelled`);
      let B = xo(e, g, T), K = {}, te = p === "bet_win" && !u && c > 0;
      if (te) {
        if (_c(F, N.exists ? N.data() : null, e.now), K = Bo(F.balances, c), !K) throw new q("G30003", `needs ${c}, has ${Ot(F.balances)}`);
        for (let [Sn, Ra] of Object.entries(K)) B.delta(Sn, -Ra);
        B.ledger(a, "game_bet", "out", c, Object.keys(K)[0] || "main", s, r), B.stat("agBetVolume", c), B.stat("agBetCount", 1);
      }
      d > 0 && (B.delta("winning", d), B.ledger(a, "game_win", "in", d, "winning", s + (u ? " (free spin)" : ""), r), B.stat("agWinPayout", d)), !E && p === "win" && B.stat("agOrphanWins", 1);
      let Ae = E?.merchantBetId || kc(r), Te = E?.debitPlan || {};
      g.set(_, {
        betId: r,
        merchantBetId: Ae,
        uid: a,
        playerId: a,
        gameCode: s,
        roundId: o,
        currencyCode: n,
        betAmount: V((E?.betAmount || 0) + (te ? c : 0)),
        declaredBetAmount: c,
        debitPlan: { main: V((Te.main || 0) + (K.main || 0)), winning: V((Te.winning || 0) + (K.winning || 0)) },
        winAmount: V((E?.winAmount || 0) + d),
        winReversed: E?.winReversed || 0,
        betRefunded: E?.betRefunded || !1,
        isFree: u,
        isEnd: m,
        status: m ? "settled" : E?.status || "placed",
        betTime: l,
        settledTime: m ? f : E?.settledTime || null,
        createdAt: E?.createdAt || e.FieldValue.serverTimestamp(),
        updatedAt: e.FieldValue.serverTimestamp(),
        at: E?.at || e.now
      }, { merge: !0 }), B.flush();
      let Ma = { merchantBetId: Ae, balance: Qa(Ot(B.after(F.balances))) };
      return { data: Ma, record: { merchantBetId: Ae, balanceAfter: Ma.balance, debitPlan: K } };
    }, h);
  }
  async function Nc(e, t) {
    let a = tn(t), n = an(t, e.cfg), s = ge(t, "gameCode"), o = ge(t, "betId"), r = ge(t, "merchantBetId"), i = is(t, "betAmount"), c = ge(t, "cancelType", 8).toUpperCase(), d = ge(t, "transactionId");
    if (!["BET", "WIN"].includes(c)) throw new q("C10002", "cancelType must be BET or WIN");
    let { db: u } = e;
    e.statShard = Rt.randomInt(0, en);
    let m = [u.doc(`users/${a}`), u.doc(`agBets/${it(o)}`), u.doc(`statsShards/ag_${e.statShard}`)];
    return jo(e, `cancel_${it(d)}`, t, { kind: "cancel", cancelType: c, transactionId: d, betId: o, gameCode: s, playerId: a, uid: a, currencyCode: n, betAmount: i, merchantBetId: r }, async (l) => {
      let f = u.doc(`users/${a}`), p = u.doc(`agBets/${it(o)}`), [w, h] = await Promise.all([l.get(f), l.get(p)]);
      if (!w.exists) throw new q("G20006", a);
      let g = w.data(), T = xo(e, l, f), _ = h.exists ? h.data() : null;
      if (_ && _.uid !== a) throw new q("C10002", `bet ${o} belongs to another player`);
      let y = 0, A = 0, k = "", N = e.FieldValue.serverTimestamp();
      if (!_)
        l.set(p, {
          betId: o,
          merchantBetId: r,
          uid: a,
          playerId: a,
          gameCode: s,
          currencyCode: n,
          betAmount: 0,
          debitPlan: {},
          winAmount: 0,
          winReversed: 0,
          betRefunded: c === "BET",
          status: c === "BET" ? "cancelled" : "placed",
          cancelledBeforeBet: !0,
          createdAt: N,
          updatedAt: N,
          at: e.now
        }), k = "no matching bet; tombstone stored";
      else if (c === "BET") {
        if (_.betRefunded)
          k = "bet already refunded";
        else {
          let B = _.debitPlan || {};
          for (let K of ["main", "winning"]) B[K] > 0 && T.delta(K, B[K]);
          y = V((B.main || 0) + (B.winning || 0)), T.ledger(a, "game_refund", "in", y, "main", `${s} bet cancelled`, o), T.stat("agBetVolume", -y), T.stat("agCancelCount", 1), Math.abs(y - i) > 1e-3 && (k = `refunded the ${y} actually debited (request said ${i})`);
        }
        l.set(p, { status: "cancelled", betRefunded: !0, cancelledAt: N, updatedAt: N }, { merge: !0 });
      } else {
        let B = V((_.winAmount || 0) - (_.winReversed || 0));
        if (B > 0) {
          let K = g.balances || {}, te = V(Math.min(Math.max(Number(K.winning) || 0, 0), B)), Ae = V(Math.min(Math.max(Number(K.main) || 0, 0), V(B - te))), Te = V(B - te - Ae);
          te + Te > 0 && T.delta("winning", -(te + Te)), Ae > 0 && T.delta("main", -Ae), A = B, T.ledger(a, "game_win_reversal", "out", A, "winning", `${s} win cancelled`, o), T.stat("agWinPayout", -A), T.stat("agCancelCount", 1), Te > 0 && (k = `player balance short by ${Te}; recorded as negative winning balance`, T.stat("agDebt", Te));
        } else k = "nothing to reverse";
        l.set(p, { winReversed: V((_.winReversed || 0) + A), winCancelledAt: N, updatedAt: N }, { merge: !0 });
      }
      T.flush();
      let E = { merchantBetId: _?.merchantBetId || r, betId: o, balance: Qa(Ot(T.after(g.balances))), currencyCode: n };
      return { data: E, record: { refunded: y, reversed: A, note: k, balanceAfter: E.balance } };
    }, m);
  }
  var nm = {
    "/wallet/balance": (e, t) => Sc(e, t),
    "/player/info": (e, t) => Tc(e, t),
    "/wallet/bet": async (e, t) => (await vc(e, t)).data,
    "/wallet/win": async (e, t) => (await $c(e, t)).data,
    "/wallet/cancel": async (e, t) => (await Nc(e, t)).data
  };
  Cc.exports = { ROUTES: nm, STAT_SHARDS: en, balance: Sc, playerInfo: Tc, bet: vc, win: $c, cancel: Nc, planDebit: Bo, safeId: it, requestHash: Ac, playable: Ot, round2: V, money: Qa };
});

// src/ag/callbacks.js
var Mc = C((tp, Dc) => {
  "use strict";
  var sm = ve("crypto"), bt = Uo(), Ne = _a(), { ROUTES: qo, requestHash: om } = Ic(), rm = 24 * 36e5, im = /* @__PURE__ */ new Set(["/wallet/balance", "/player/info"]), cm = 90;
  function cs(e, t = null, a) {
    return { success: e === "C10000", code: e, msg: a || Ne.info(e).msg, data: e === "C10000" ? t : null };
  }
  function Ec(e) {
    let t = String(e || "").split("?")[0].replace(/\/+$/, "");
    return Object.keys(qo).find((a) => t === a || t.endsWith(a)) || null;
  }
  function dm(e, t) {
    let a = bt.header(e, "x-forwarded-for");
    return (a ? a.split(",")[0] : t || "").trim();
  }
  var Go = Ls(), um = (e, t) => Go.run(() => lm(e, t));
  async function lm(e, t) {
    let a = Date.now(), n = Ec(t.path), s = Buffer.isBuffer(t.rawBody) ? t.rawBody.toString("utf8") : String(t.rawBody ?? ""), o = null, r, i = "";
    try {
      if (t.method !== "POST") throw new Ne.AgError("C10003", "POST required");
      if (!n) throw new Ne.AgError("C10002", `unknown endpoint ${t.path}`);
      let l = t.headers || {}, f = bt.header(l, "X-MERCHANT-CODE"), p = bt.header(l, "X-TIMESTAMP"), w = bt.header(l, "X-NONCE"), h = bt.header(l, "X-SIGN"), g = bt.header(l, "X-CONTENT-PROCESSING-TYPE");
      if (!f || !p || !w || !h || !g) throw new Ne.AgError("C10003", "missing signature headers");
      if (w.length > 64 || h.length > 256) throw new Ne.AgError("C10003", "header too long");
      if (!e.cfg.merchantCode || !e.cfg.secretKey) throw new Ne.AgError("C20001", "merchant not configured on our side");
      if (f !== e.cfg.merchantCode) throw new Ne.AgError("C20001", `unknown merchant ${f}`);
      if (g !== bt.SIGN_TYPE) throw new Ne.AgError("C10003", `unsupported signType ${g}`);
      let T = Number(p), _ = (Number(e.cfg.timestampToleranceSec) || 300) * 1e3;
      if (!/^\d{10,16}$/.test(p) || !Number.isFinite(T) || Math.abs(e.now - T) > _) throw new Ne.AgError("C10003", "timestamp outside allowed window");
      if (!bt.verify(e.cfg.secretKey, f, p, w, s, h, g)) throw new Ne.AgError("C10004");
      let y = Array.isArray(e.cfg.callbackIpWhitelist) ? e.cfg.callbackIpWhitelist.filter(Boolean) : [];
      if (y.length && !y.includes(t.ip)) throw new Ne.AgError("C10003", `IP ${t.ip} not allowed`);
      try {
        o = JSON.parse(s || "{}");
      } catch {
        throw new Ne.AgError("C10002", "body is not valid JSON");
      }
      if (!o || typeof o != "object" || Array.isArray(o)) throw new Ne.AgError("C10002", "body must be a JSON object");
      let A = e.db.doc(`agNonces/${sm.createHash("sha256").update(f + ":" + w).digest("hex")}`), k = om(o), N = async () => {
        try {
          await A.create({ route: n, bodyHash: k, at: e.now, expireAt: new Date(e.now + rm) });
        } catch (E) {
          if (!(E.code === 6 || /ALREADY_EXISTS/i.test(String(E.message || E)))) throw E;
          let B = await A.get();
          if (!B.exists || B.data().bodyHash !== k) throw new Ne.AgError("C10003", "nonce already used (replay)");
          i = "identical retry (same nonce + payload)";
        }
      }, F;
      if (im.has(n)) {
        let [, E] = await Promise.all([N(), qo[n](e, o)]);
        F = E;
      } else
        await N(), F = await qo[n](e, o);
      r = cs("C10000", F);
    } catch (l) {
      l instanceof Ne.AgError ? (r = cs(l.code), i = l.detail || i) : (r = cs("C10001"), i = String(l && l.stack || l).slice(0, 500));
    }
    Go.mark("done");
    let c = Go.summary();
    c && Date.now() - a > 1500 && (i = (i ? i + " | " : "") + "timing " + c);
    let d = JSON.stringify(r), u = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };
    e.cfg.secretKey && e.cfg.merchantCode && Object.assign(u, bt.signedHeaders(e.cfg.secretKey, e.cfg.merchantCode, d));
    let m = {
      route: n || String(t.path || "").slice(0, 100),
      code: r.code,
      ok: r.code === "C10000",
      detail: i,
      playerId: o?.playerId || "",
      transactionId: o?.transactionId || "",
      betId: o?.betId || "",
      reqTraceId: o?.reqTraceId || "",
      ip: t.ip || "",
      latencyMs: Date.now() - a,
      request: s.slice(0, 2e3),
      response: d.slice(0, 1e3),
      at: e.now,
      expireAt: new Date(e.now + cm * 864e5)
    };
    return { status: t.method === "POST" ? 200 : 405, headers: u, body: d, log: m };
  }
  Dc.exports = { handle: um, wrap: cs, routeOf: Ec, clientIp: dm };
});

// src/ag/platform.js
var Ho = C((ye) => {
  "use strict";
  var Oc = ve("net"), { onCall: Ze, onRequest: mm, HttpsError: Ut } = z(), { onSchedule: Uc } = ua(), { AggregateField: Sa } = nc(), I = x(), { db: O, admin: fm, FieldValue: le, REGION: Re } = I, Ta = _a(), { loadConfig: At, clearConfigCache: pm, DEFAULTS: Lc } = os(), Ce = Po(), Rc = Mc(), wm = ["slots", "live", "sports", "fishing", "lottery", "cards", "crash"], hm = (e = "", t = "", a = "") => {
    let n = `${e} ${t} ${a}`.toUpperCase();
    return /LIVE|BACCARAT|ROULETTE/.test(n) ? "live" : /SPORT/.test(n) ? "sports" : /FISH/.test(n) ? "fishing" : /LOTT|KENO|BINGO/.test(n) ? "lottery" : /CARD|POKER|RUMMY|TEEN|ANDAR|TABLE/.test(n) ? "cards" : /CRASH|AVIATOR|ROCKET/.test(n) ? "crash" : "slots";
  }, ds = (e) => String(e).replace(/[\/\s]/g, "_").slice(0, 400), gm = ["BR_BRL", "GB_GBP", "DK_DKK", "DE_EUR", "ES_EUR", "FI_EUR", "FR_EUR", "ID_IDR", "IT_EUR", "NL_EUR", "NO_NOK", "PL_PLN", "PT_EUR", "TH_THB", "TR_TRY", "VN_VND", "MM_MMK", "SG_SGD", "NG_NGN", "US_USD", "PK_PKR", "CO_COP", "PH_PHP", "MX_MXN", "AR_ARS", "KE_KES", "CL_CLP", "ZA_ZAR", "BD_BDT", "IN_INR", "LK_LKR"], Pc = ["en", "ar", "az", "bg", "bn", "cs", "da", "de", "el", "en-stkus", "es", "et", "fa", "fi", "fr", "hi", "hu", "hy", "id", "it", "ja", "ko", "lo", "lt", "mn", "my", "ms", "nl", "no", "pl", "pt", "pt-br", "ro", "ru", "sh", "si", "sk", "sq", "sv", "th", "tr", "uk", "ur", "uz", "vi"];
  function Fo(e, t = "Game service error") {
    if (e instanceof Ut) return e;
    if (e instanceof Ta.AgError || e instanceof Ce.ClientError && e.kind === "provider") {
      let a = e.code || "C10001", n = Ta.info(a);
      return new Ut("failed-precondition", n.en, { agCode: a, bn: n.bn, providerMsg: e.providerMsg || e.detail || "", retry: Ta.isRetryable(a) });
    }
    if (e instanceof Ce.ClientError) {
      let a = {
        timeout: "The game provider did not respond in time. Please try again.",
        network: "Could not reach the game provider. Please try again.",
        http: `The game provider returned an error (HTTP ${e.status}).`,
        badjson: "The game provider sent an invalid response.",
        badsign: "The game provider response failed the security check."
      }[e.kind] || t;
      return new Ut("unavailable", a, { kind: e.kind, status: e.status || null, retry: ["timeout", "network", "http"].includes(e.kind) });
    }
    return console.error(e), new Ut("internal", t);
  }
  var ct = (e) => async (t) => {
    try {
      return await e(t);
    } catch (a) {
      throw Fo(a);
    }
  }, ym = (e) => {
    let a = String(e.rawRequest?.headers?.["x-forwarded-for"] || "").split(",")[0].trim() || String(e.rawRequest?.ip || "").replace(/^::ffff:/, "");
    return Oc.isIP(a) ? a : "";
  }, Qt = (e, t, a, n) => {
    let s = Number(e);
    if (!Number.isInteger(s) || s < t || s > a) throw I.bad(`${n} must be a whole number ${t}-${a}.`);
    return s;
  }, ls = (e, t) => {
    let a = I.str(e, { max: 40, label: t }), n = Date.parse(a);
    if (!Number.isFinite(n)) throw I.bad(`${t} must be an ISO-8601 date/time.`);
    return { s: new Date(n).toISOString(), ms: n };
  }, us = /^[A-Za-z0-9-]{1,50}$/, nn = /^[A-Za-z0-9_\-.]{1,128}$/;
  ye.agCallback = mm({ region: Re, timeoutSeconds: 30, memory: "256MiB", minInstances: 0, concurrency: 80, invoker: "public" }, async (e, t) => {
    let a;
    try {
      a = await At({ requireSecret: !1 });
    } catch {
      a = { ...Lc };
    }
    let n = await Rc.handle({ db: O, FieldValue: le, cfg: a, now: Date.now() }, {
      method: e.method,
      path: e.path || e.url,
      headers: e.headers,
      rawBody: e.rawBody || Buffer.from(""),
      ip: Rc.clientIp(e.headers, e.ip)
    });
    O.collection("agCallbackLogs").add({ ...n.log, at: le.serverTimestamp(), atMs: n.log.at }).catch((s) => console.error("log", s.message)), n.log.code === "C10001" && console.error("agCallback internal error", n.log.detail), t.status(n.status).set(n.headers).send(n.body);
  });
  ye.adminSaveGameApiConfig = Ze({ region: Re }, ct(async (e) => {
    let t = I.requireRole(e, ["super"]), a = e.data || {}, n = I.str(a.baseUrl, { max: 200, label: "Base URL", pattern: /^https:\/\/[^\s]+$/ }).replace(/\/+$/, ""), s = I.str(a.currencyCode || "BD_BDT", { max: 20, label: "Currency" });
    if (!gm.includes(s)) throw I.bad("Unsupported currency code (see PDF \xA72.7).");
    let o = I.str(a.lang || "bn", { max: 10, label: "Language" });
    if (!Pc.includes(o)) throw I.bad("Unsupported language (see PDF \xA72.8).");
    let r = I.str(a.subMerchantCode || "site", { max: 50, label: "Sub-merchant code", pattern: us }), i = a.siteUrl ? I.str(a.siteUrl, { max: 200, label: "Site URL", pattern: /^https:\/\/[^\s/]+(\/[^\s]*)?$/ }).replace(/\/+$/, "") : "", c = (Array.isArray(a.callbackIpWhitelist) ? a.callbackIpWhitelist : String(a.callbackIpWhitelist || "").split(/[\s,]+/)).map((m) => String(m).trim()).filter(Boolean);
    if (c.some((m) => !Oc.isIP(m))) throw I.bad("IP allow-list contains an invalid IP address.");
    let d = {
      baseUrl: n,
      merchantCode: I.str(a.merchantCode, { max: 64, label: "Merchant code" }),
      currencyCode: s,
      lang: o,
      subMerchantCode: r,
      siteUrl: i,
      terminalType: a.terminalType === "PC" ? "PC" : "PHONE",
      env: a.env === "prod" ? "prod" : "staging",
      verifyResponseSign: ["auto", "strict", "off"].includes(a.verifyResponseSign) ? a.verifyResponseSign : "auto",
      timestampToleranceSec: Qt(a.timestampToleranceSec ?? 300, 30, 900, "Timestamp tolerance"),
      callbackIpWhitelist: c.slice(0, 50),
      categoryMap: typeof a.categoryMap == "object" && a.categoryMap ? a.categoryMap : {},
      updatedAt: le.serverTimestamp(),
      updatedBy: t
    };
    await O.doc("adminConfig/gameApi").set(d, { merge: !0 });
    let u = typeof a.secretKey == "string" && a.secretKey.trim().length > 0;
    return u && await O.doc("adminPrivate/gameApi").set({ secretKey: a.secretKey.trim(), rotatedAt: le.serverTimestamp() }), await O.doc("adminConfig/gameApiStatus").set({ ok: !1, testedAt: null, message: "Configuration changed \u2014 run the connection test." }), pm(), I.audit(null, t, "game_api_config", { baseUrl: n, merchantCode: d.merchantCode, env: d.env, secretChanged: u }), { ok: !0 };
  }));
  ye.adminGetGameApiConfig = Ze({ region: Re }, ct(async (e) => {
    I.requireRole(e, ["super"]);
    let [t, a, n, s] = await Promise.all([O.doc("adminConfig/gameApi").get(), O.doc("adminPrivate/gameApi").get(), O.doc("adminConfig/gameApiStatus").get(), O.doc("adminConfig/agMerchant").get()]), o = String((globalThis.__ENV || process.env).SUPABASE_URL || "").replace(/\/+$/, ""), r = String((globalThis.__ENV || process.env).PUBLIC_API_URL || "").replace(/\/+$/, ""), i = { ...Lc, ...t.exists ? t.data() : {} };
    return delete i.updatedAt, {
      config: i,
      secretSet: a.exists && !!a.data().secretKey,
      status: n.exists ? { ...n.data(), testedAt: n.data().testedAt?.toMillis?.() || null } : null,
      merchant: s.exists ? { ...s.data(), syncedAt: s.data().syncedAt?.toMillis?.() || null } : null,
      // v43: on the VPS, PUBLIC_API_URL (e.g. https://api.deembd.com) is the address AG must call; Supabase's stays listed as the fallback
      callbackUrls: [...new Set([r ? `${r}/functions/v1/api/agw` : null, o ? `${o}/functions/v1/api/agw` : null].filter(Boolean))],
      callbackHost: r ? "vps" : "supabase"
    };
  }));
  ye.adminTestGameApi = Ze({ region: Re, timeoutSeconds: 60 }, async (e) => {
    I.requireRole(e, ["super"]);
    let t = Date.now(), a;
    try {
      let n = await At({ fresh: !0 }), o = ((await Ce.call(n, "/game/v5/providers", {}, { retries: 0 })).data?.providers || []).length;
      a = { ok: !0, latencyMs: Date.now() - t, message: `Connected \u2014 ${o} provider(s) returned.`, providerCount: o };
    } catch (n) {
      let s = Fo(n);
      a = { ok: !1, latencyMs: Date.now() - t, message: n.message || s.message, agCode: s.details?.agCode || null, kind: n.kind || s.details?.kind || "config", httpStatus: n.status || null };
    }
    return await O.doc("adminConfig/gameApiStatus").set({ ...a, testedAt: le.serverTimestamp() }), a;
  });
  ye.adminSyncGames = Ze({ region: Re, timeoutSeconds: 540, memory: "512MiB" }, ct(async (e) => {
    let t = I.requireRole(e, ["super", "content"]), a = await At({ fresh: !0 }), s = ((await Ce.call(a, "/game/v5/providers", {})).data?.providers || []).map((m) => typeof m == "string" ? { name: m, code: m } : m);
    await O.doc("adminConfig/agProviders").set({ providers: s, syncedAt: le.serverTimestamp() });
    let o = (await Ce.call(a, "/game/v5/categories", { currencyCode: a.currencyCode, lang: a.lang })).data?.categoryDataList || [], r = 0, i = [], c = /* @__PURE__ */ new Set(), d = new Set((await O.collection("games").limit(2e4).get()).docs.map((m) => m.id));
    for (let m of o) {
      let l = m.categoryCode || m.code;
      if (!l) continue;
      let f = (a.categoryMap || {})[l] || hm(l, m.categoryName), p = 0;
      for (let w = 1; w <= 200; w++) {
        let h = await Ce.call(a, "/game/v5/games", { categoryCode: l, currencyCode: a.currencyCode, lang: a.lang, pageIndex: w }), g = h.data?.gameItemList || h.data?.gameltemList || [];
        if (!g.length) break;
        let T = O.batch();
        for (let y of g) {
          let A = y.gameCode;
          if (!A) continue;
          let k = Number.isInteger(Number(y.status)) ? Number(y.status) : 1;
          T.set(O.doc(`games/${ds(A)}`), {
            gameCode: String(A),
            name: y.gameName || y.name || String(A),
            gameType: y.gameType || "",
            status: k,
            imageUrl: y.imageUrl || y.gameIcon || y.iconUrl || "",
            provider: y.providerCode || y.provider || "",
            categoryCode: l,
            categoryName: m.categoryName || l,
            lobbyCategory: f,
            syncedAt: le.serverTimestamp(),
            ...d.has(ds(A)) ? {} : { addedAt: Date.now() }
          }, { merge: !0 }), c.add(String(A)), r++, p++;
        }
        await T.commit();
        let _ = Number(h.data?.totalSize) || 0;
        if (_ && p >= _) break;
      }
      i.push({ code: l, name: m.categoryName || l, lobby: f, count: p });
    }
    let u = O.batch();
    return i.forEach((m) => u.set(O.doc(`gameCategories/${ds(m.code)}`), { ...m, syncedAt: le.serverTimestamp() }, { merge: !0 })), await u.commit(), I.audit(null, t, "games_synced", { providers: s.length, categories: i.length, games: r, unique: c.size }), { ok: !0, providers: s.length, categories: i.length, games: c.size };
  }));
  function bm(e, t) {
    let a = String(e.rawRequest?.headers?.origin || "").replace(/\/+$/, ""), n = [t.siteUrl, String((globalThis.__ENV || process.env).SITE_URL || "").replace(/\/+$/, "")].filter(Boolean);
    if (a && (n.includes(a) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(a))) return a;
    if (t.siteUrl) return t.siteUrl;
    throw new Ut("failed-precondition", "Set the Site URL in Admin \u2192 Game API (needed for the game exit page).");
  }
  ye.launchGame = Ze({ region: Re, timeoutSeconds: 30 }, ct(async (e) => {
    let t = I.requireVerified(e), a = e.data || {}, n = I.str(a.gameCode, { max: 120, label: "Game" }), [s, o, r] = await Promise.all([O.doc(`games/${ds(n)}`).get(), O.doc(`users/${t}`).get(), At()]), i = o.data();
    I.assertActive(i);
    let c = i.rg?.excludedUntil;
    if ((c?.toMillis ? c.toMillis() : Number(c) || 0) > Date.now()) throw new Ut("failed-precondition", "You are on a self-exclusion break. Games are unavailable until it ends.");
    if (!s.exists || s.data().enabled === !1) throw new Ta.AgError("G20002");
    if (s.data().status === 0) throw new Ta.AgError("G20003");
    if (s.data().status === 2) throw new Ta.AgError("G20010");
    let d = ym(e);
    if (!d) throw new Ut("failed-precondition", "Could not determine your IP address.");
    let u = a.terminalType === "PC" ? "PC" : a.terminalType === "PHONE" ? "PHONE" : r.terminalType, m = bm(e, r), l = {
      gameCode: s.data().gameCode,
      playerId: t,
      currencyCode: r.currencyCode,
      language: Pc.includes(a.language) ? a.language : r.lang,
      terminalType: u,
      returnUrl: `${m}/exitGame.html?game=${encodeURIComponent(s.data().gameCode)}`,
      ipAddress: d,
      subMerchantCode: r.subMerchantCode || "site",
      nickName: String(i.username || i.name || "Player").slice(0, 32)
    };
    /^https:\/\//.test(i.photoURL || "") && (l.avatarUrl = i.photoURL);
    let f = await Ce.call(r, "/game/v5/game/url", l), p = f.data?.gameUrl || f.data?.url;
    if (!p || !/^https?:\/\//.test(p)) throw new Ut("unavailable", "The game provider did not return a game URL.");
    return await O.doc(`agSessions/${t}`).set({
      uid: t,
      status: "active",
      gameCode: s.data().gameCode,
      gameName: s.data().name || "",
      terminalType: u,
      ip: d,
      expireTime: f.data?.expireTime || null,
      launchedAt: le.serverTimestamp(),
      launchedAtMs: Date.now(),
      closedAt: null,
      forcedAt: null
    }, { merge: !0 }), await O.collection("gameHistory").add({ uid: t, game: s.data().gameCode, provider: "ag", status: "launched", at: le.serverTimestamp() }), { gameUrl: p, gameCode: s.data().gameCode, gameName: s.data().name || "", expireTime: f.data?.expireTime || null };
  }));
  ye.agExitGame = Ze({ region: Re }, ct(async (e) => {
    let t = I.authUid(e), a = O.doc(`agSessions/${t}`);
    return await O.runTransaction(async (n) => {
      let s = await n.get(a);
      s.exists && s.data().status === "active" && n.update(a, { status: "closed", closedAt: le.serverTimestamp() });
    }), { ok: !0 };
  }));
  async function Bc(e, t, a, { revokeTokens: n = !1, reason: s = "" } = {}) {
    let o = "SKIPPED", r = "";
    try {
      let i = await Ce.call(e, "/game/v5/player/force/logout", { playerId: t });
      o = i.data?.logoutStatus || "SUCCESS", r = i.data?.message || "";
    } catch (i) {
      o = "FAILED", r = Fo(i).message;
    }
    return await O.doc(`agSessions/${t}`).set({ uid: t, status: "forced", forcedAt: le.serverTimestamp(), forcedBy: a, forceReason: s, providerLogout: o }, { merge: !0 }), n && (await fm.auth().revokeRefreshTokens(t), await O.doc(`users/${t}`).set({ sessionsRevokedAt: le.serverTimestamp() }, { merge: !0 })), await O.collection("users").doc(t).collection("notifications").add({
      title: "Signed out of games",
      body: s || "Your game session was ended by support.",
      type: "security",
      read: !1,
      createdAt: le.serverTimestamp()
    }), { playerId: t, logoutStatus: o, message: r };
  }
  ye.adminForceLogout = Ze({ region: Re, timeoutSeconds: 300 }, ct(async (e) => {
    let t = I.requireRole(e, ["super", "support"]), a = e.data || {}, n = await At(), s = typeof a.reason == "string" ? a.reason.trim().slice(0, 200) : "", o = [];
    a.all === !0 ? o = (await O.collection("agSessions").where("status", "==", "active").limit(200).get()).docs.map((c) => c.id) : o = [I.str(a.uid, { max: 128, label: "Player", pattern: nn })];
    let r = [];
    for (let i of o) r.push(await Bc(n, i, t, { revokeTokens: a.revokeTokens === !0, reason: s }));
    return I.audit(null, t, "ag_force_logout", { count: r.length, all: a.all === !0, revokeTokens: a.revokeTokens === !0, failed: r.filter((i) => i.logoutStatus === "FAILED").length }), { ok: !0, results: r };
  }));
  ye.forceLogoutOne = Bc;
  ye.adminAgRtp = Ze({ region: Re, timeoutSeconds: 60 }, ct(async (e) => {
    let t = I.requireRole(e, ["super", "finance"]), a = e.data || {}, n = await At(), s = n.currencyCode, o, r = null;
    switch (a.action) {
      case "subMerchant": {
        let i = I.str(a.subMerchantCode || n.subMerchantCode, { max: 50, label: "Sub-merchant", pattern: us }), c = Qt(a.rtp, 1, 100, "RTP");
        o = await Ce.call(n, "/game/v5/set/sub/merchant/rtp", { subMerchantCode: i, rtp: c, currencyCode: s }), r = { scope: "SUB_MERCHANT", subMerchantCode: i, rtp: c, changed: o.data?.changedRtpValue };
        break;
      }
      case "player": {
        let i = I.str(a.playerId, { max: 128, label: "Player", pattern: nn }), c = Qt(a.rtp, 1, 100, "RTP");
        o = await Ce.call(n, "/game/v5/set/player/rtp", { currencyCode: s, rtp: c, playerId: i }), r = { scope: "PLAYER", playerId: i, rtp: c, changed: o.data?.changedRtpValue };
        break;
      }
      case "batch": {
        let i = [...new Set((Array.isArray(a.playerIds) ? a.playerIds : []).map((d) => String(d).trim()).filter(Boolean))];
        if (!i.length || i.length > 50) throw I.bad("Provide 1-50 player IDs.");
        if (i.some((d) => !nn.test(d))) throw I.bad("One of the player IDs is invalid.");
        let c = Qt(a.rtp, 1, 100, "RTP");
        o = await Ce.call(n, "/game/v5/batch/set/player/rtp", { currencyCode: s, rtp: c, playerIds: i }), r = { scope: "BATCH", playerIds: i, rtp: c, accepted: !0 };
        break;
      }
      case "effective": {
        let i = { currencyCode: s };
        a.subMerchantCode && (i.subMerchantCode = I.str(a.subMerchantCode, { max: 50, pattern: us, label: "Sub-merchant" })), a.playerId && (i.playerId = I.str(a.playerId, { max: 128, pattern: nn, label: "Player" })), o = await Ce.call(n, "/game/v5/rtp/effective", i);
        break;
      }
      case "history": {
        let i = ls(a.startTime, "Start time"), c = ls(a.endTime, "End time");
        if (i.ms >= c.ms) throw I.bad("Start time must be before end time.");
        if (i.ms < Date.now() - 31 * 864e5) throw I.bad("Only the past month can be queried (PDF \xA75.4.4).");
        let d = { currencyCode: s, startTime: i.s, endTime: c.s, pageSize: Qt(a.pageSize ?? 20, 1, 100, "Page size") };
        a.cursor && (d.cursor = I.str(a.cursor, { max: 200, label: "Cursor" })), a.subMerchantCode && (d.subMerchantCode = I.str(a.subMerchantCode, { max: 50, pattern: us, label: "Sub-merchant" })), a.playerId && (d.playerId = I.str(a.playerId, { max: 128, pattern: nn, label: "Player" })), Array.isArray(a.playerIds) && a.playerIds.length && (d.playerIds = a.playerIds.slice(0, 50).map(String)), o = await Ce.call(n, "/game/v5/rtp/change/history", d);
        break;
      }
      default:
        throw I.bad("Unknown RTP action.");
    }
    return r && (await O.collection("agRtpChanges").add({ ...r, currencyCode: s, by: t, at: le.serverTimestamp() }), I.audit(null, t, "ag_rtp_change", r)), { ok: !0, data: o.data ?? {} };
  }));
  async function xc(e, { startIso: t, endIso: a, pageNum: n, pageSize: s, sort: o }) {
    let i = (await Ce.call(e, "/game/v5/game/record", { pageNum: n, pageSize: s, reqData: { startTime: t, endTime: a, sort: o } })).data?.gameRecordList || [];
    if (i.length) {
      let c = O.batch();
      for (let d of i) {
        if (d.orderNo === void 0 || d.orderNo === null) continue;
        let u = d.playerId || d.playerUniqueId || "", m = Number(d.betAmount) || 0, l = Number(d.winAmount) || 0;
        c.set(O.doc(`agGameRecords/${String(d.orderNo)}`), {
          orderNo: String(d.orderNo),
          playerId: u,
          uid: u,
          betAmount: m,
          winAmount: l,
          ggr: Math.round((m - l) * 100) / 100,
          betTime: d.betTime || "",
          winTime: d.winTime || "",
          betTimeMs: Date.parse(d.betTime) || 0,
          gameCode: d.gameCode || "",
          currencyCode: d.currencyCode || "",
          roundId: d.roundId || "",
          syncedAt: le.serverTimestamp()
        }, { merge: !0 });
      }
      await c.commit();
    }
    return i;
  }
  ye.adminAgGameRecords = Ze({ region: Re, timeoutSeconds: 120 }, ct(async (e) => {
    I.requireRole(e, ["super", "finance", "support"]);
    let t = e.data || {}, a = await At(), n = ls(t.startTime, "Start time"), s = ls(t.endTime, "End time");
    if (n.ms >= s.ms) throw I.bad("Start time must be before end time.");
    let o = await xc(a, { startIso: n.s, endIso: s.s, pageNum: Qt(t.pageNum ?? 1, 1, 1e5, "Page"), pageSize: Qt(t.pageSize ?? 20, 1, 100, "Page size"), sort: t.sort !== !1 });
    return { ok: !0, records: o, hasMore: o.length >= (Number(t.pageSize) || 20) };
  }));
  async function jc(e) {
    let a = (await Ce.call(e, "/game/v5/merchant/info", {})).data || {}, n = a.apiType === 0 || a.apiType === "0" || a.apiType === "SINGLE_WALLET" ? "SINGLE_WALLET" : a.apiType === 1 || a.apiType === "1" || a.apiType === "TRANSFER_WALLET" ? "TRANSFER_WALLET" : String(a.apiType ?? ""), s = (a.walletInfos || []).map((i) => ({ billingMode: i.billingMode || "", rtp: Number(i.rtp) || null, currencyCode: i.currencyCode || "", balance: Number(i.balance) || 0 })), o = s.find((i) => i.currencyCode === e.currencyCode), r = {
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
      syncedAt: le.serverTimestamp()
    };
    return await O.doc("adminConfig/agMerchant").set(r), r;
  }
  ye.adminAgMerchantInfo = Ze({ region: Re, timeoutSeconds: 60 }, ct(async (e) => (I.requireRole(e, ["super", "finance"]), { ok: !0, merchant: { ...await jc(await At({ fresh: !0 })), syncedAt: Date.now() } })));
  ye.adminAgReport = Ze({ region: Re, timeoutSeconds: 60 }, ct(async (e) => {
    I.requireRole(e, ["super", "finance"]);
    let t = e.data || {}, a = Number(t.from) || Date.now() - 864e5, n = Number(t.to) || Date.now();
    if (a >= n || n - a > 400 * 864e5) throw I.bad("Invalid date range.");
    let s = O.collection("agBets").where("at", ">=", a).where("at", "<", n), [o, r, i, c] = await Promise.all([
      s.aggregate({ bets: Sa.sum("betAmount"), wins: Sa.sum("winAmount"), reversed: Sa.sum("winReversed"), n: Sa.count() }).get(),
      s.where("status", "==", "cancelled").aggregate({ refunded: Sa.sum("betAmount"), n: Sa.count() }).get(),
      O.collection("statsShards").get(),
      O.collection("agSessions").where("status", "==", "active").count().get()
    ]), d = o.data(), u = r.data(), m = (d.bets || 0) - (u.refunded || 0), l = (d.wins || 0) - (d.reversed || 0), f = {};
    return i.docs.filter((p) => p.id.startsWith("ag_")).forEach((p) => {
      for (let [w, h] of Object.entries(p.data())) f[w] = Math.round(((f[w] || 0) + (Number(h) || 0)) * 100) / 100;
    }), {
      ok: !0,
      range: { from: a, to: n },
      betCount: d.n || 0,
      cancelledCount: u.n || 0,
      turnover: Math.round(m * 100) / 100,
      payout: Math.round(l * 100) / 100,
      ggr: Math.round((m - l) * 100) / 100,
      rtpActual: m > 0 ? Math.round(l / m * 1e4) / 100 : null,
      activeSessions: c.data().count,
      lifetime: f
    };
  }));
  ye.agScheduledSync = Uc({ region: Re, schedule: "every 30 minutes", timeZone: "Asia/Dhaka", timeoutSeconds: 300 }, async () => {
    let e;
    try {
      e = await At({ fresh: !0 });
    } catch {
      return;
    }
    try {
      await jc(e);
    } catch (a) {
      console.error("merchant sync", a.message);
    }
    try {
      let a = /* @__PURE__ */ new Date(), n = new Date(a.getTime() - 40 * 6e4);
      for (let s = 1; s <= 50 && !((await xc(e, { startIso: n.toISOString(), endIso: a.toISOString(), pageNum: s, pageSize: 100, sort: !1 })).length < 100); s++)
        ;
    } catch (a) {
      console.error("records sync", a.message);
    }
    let t = await O.collection("agSessions").where("status", "==", "active").where("launchedAtMs", "<", Date.now() - 12 * 36e5).limit(400).get();
    if (!t.empty) {
      let a = O.batch();
      t.docs.forEach((n) => a.update(n.ref, { status: "expired", closedAt: le.serverTimestamp() })), await a.commit();
    }
  });
  ye.agCleanup = Uc({ region: Re, schedule: "every day 04:10", timeZone: "Asia/Dhaka", timeoutSeconds: 540 }, async () => {
    let e = /* @__PURE__ */ new Date();
    for (let t of ["agNonces", "agCallbackLogs", "agApiLogs"])
      for (let a = 0; a < 40; a++) {
        let n = await O.collection(t).where("expireAt", "<", e).limit(400).get();
        if (n.empty) break;
        let s = O.batch();
        n.docs.forEach((o) => s.delete(o.ref)), await s.commit();
      }
  });
  ye.LOBBY = wm;
});

// src/account.js
var qc = C((sn) => {
  "use strict";
  var { onCall: fs } = z(), je = x(), { db: ea, admin: Ko, FieldValue: ms, HttpsError: Am, REGION: ps } = je;
  sn.setResponsibleGaming = fs({ region: ps }, async (e) => {
    let t = je.authUid(e), a = e.data || {}, n = ea.doc(`users/${t}`), s = {};
    if (await ea.runTransaction(async (o) => {
      let r = await o.get(n);
      je.assertActive(r.data());
      let i = { ...r.data().rg || {} }, c = Date.now();
      if (i.pendingLimitAt && i.pendingLimitAt <= c && (i.dailyDepositLimit = i.pendingLimit, delete i.pendingLimit, delete i.pendingLimitAt), a.dailyDepositLimit !== void 0) {
        let d = Number(a.dailyDepositLimit) || 0;
        if (d < 0 || d > 1e8) throw je.bad("Invalid limit.");
        let u = Number(i.dailyDepositLimit) || 0;
        d > 0 && (u === 0 || d < u) ? (i.dailyDepositLimit = je.round2(d), delete i.pendingLimit, delete i.pendingLimitAt, s.applied = "now") : d !== u && (i.pendingLimit = je.round2(d), i.pendingLimitAt = c + 24 * 36e5, s.applied = "in24h");
      }
      if (a.excludeDays !== void 0) {
        let d = Number(a.excludeDays);
        if (![1, 7, 30, 90, 180, 365].includes(d)) throw je.bad("Choose 1, 7, 30, 90, 180 or 365 days.");
        let u = c + d * 864e5, m = i.excludedUntil?.toMillis ? i.excludedUntil.toMillis() : Number(i.excludedUntil) || 0;
        i.excludedUntil = Math.max(m, u), s.excludedUntil = i.excludedUntil, o.set(ea.doc(`agSessions/${t}`), { uid: t, status: "forced", forcedAt: ms.serverTimestamp(), forceReason: "self-exclusion" }, { merge: !0 });
      }
      o.update(n, { rg: i }), s.rg = i;
    }), s.excludedUntil)
      try {
        let { loadConfig: o } = os();
        await Po().call(await o(), "/game/v5/player/force/logout", { playerId: t }, { retries: 1 });
      } catch (o) {
        console.warn("self-exclusion provider logout", o.message);
      }
    return { ok: !0, ...s };
  });
  sn.revokeMySessions = fs({ region: ps }, async (e) => {
    let t = je.authUid(e);
    return await Ko.auth().revokeRefreshTokens(t), await ea.doc(`users/${t}`).set({ sessionsRevokedAt: ms.serverTimestamp() }, { merge: !0 }), await ea.collection("loginHistory").add({ uid: t, event: "logout_all", at: ms.serverTimestamp() }), { ok: !0 };
  });
  sn.adminListStaff = fs({ region: ps }, async (e) => (je.requireRole(e, ["super"]), { staff: (await ea.collection("users").where("role", "in", je.STAFF_ROLES).limit(100).get()).docs.map((a) => ({ uid: a.id, name: a.data().name || "", username: a.data().username || "", email: a.data().email || "", role: a.data().role, status: a.data().status, apps: a.data().staffApps || [], blocked: a.data().staffBlocked === !0, blockReason: a.data().staffBlockReason || "" })) }));
  sn.adminSignOutUser = fs({ region: ps, timeoutSeconds: 60 }, async (e) => {
    let t = je.requireRole(e, ["super", "support"]), a = je.str((e.data || {}).uid, { max: 128, label: "User" });
    if (!await Ko.auth().getUser(a).catch(() => null)) throw new Am("not-found", "User not found.");
    await Ko.auth().revokeRefreshTokens(a), await ea.doc(`users/${a}`).set({ sessionsRevokedAt: ms.serverTimestamp() }, { merge: !0 });
    try {
      let { loadConfig: s } = os(), { forceLogoutOne: o } = Ho();
      await o(await s(), a, t, { reason: "Signed out by support" });
    } catch (s) {
      console.warn("provider logout", s.message);
    }
    return je.audit(null, t, "user_signed_out", { uid: a }), { ok: !0 };
  });
});

// src/fswrite.js
var zc = C((Wc) => {
  "use strict";
  var { onCall: km } = z(), ta = x(), { db: Gc, HttpsError: Hc, REGION: _m } = ta, { merge: Fc, setPath: Sm, plain: Tm } = Oa(), me = (e) => typeof e == "number" && Number.isFinite(e), Ke = (e) => typeof e == "string", Wo = (e) => {
    let t = e.auth && e.auth.token || {};
    return t.admin === !0 ? t.role : null;
  }, Ie = (e, t) => t.includes(Wo(e)) || Wo(e) === "staff" && e.__path && Ua().staffMayWrite(e.auth.token, e.__path), Kc = (e) => new Hc("permission-denied", e || "You do not have permission."), vm = (e, t) => [.../* @__PURE__ */ new Set([...Object.keys(e || {}), ...Object.keys(t || {})])].filter((n) => JSON.stringify((e || {})[n]) !== JSON.stringify((t || {})[n])), ws = (e, t, a) => vm(e, t).every((n) => a.includes(n)), v = (e, t) => {
    if (!e) throw Kc(t);
  };
  function $m(e, t, a, n, s, o) {
    e.__path = a;
    let r = a.split("/"), i = Wo(e) !== null;
    if (r[0] === "users" && r.length === 2) {
      v(n === "update" && t === r[1], "Not allowed."), v(ws(s, o, ["name", "phone", "photoURL", "lastSeenAt"]), "You cannot change that field."), v(Ke(o.name) && o.name.length >= 2 && o.name.length <= 60, "Name must be 2-60 characters."), v(Ke(o.phone) && /^\+?[0-9]{8,15}$/.test(o.phone), "Invalid phone number."), v(Ke(o.photoURL) && o.photoURL.length < 600, "Invalid photo."), v(o.photoURL === (s || {}).photoURL || o.photoURL === "" || /^https:\/\/[^\s"'<>]+$/.test(o.photoURL), "Invalid photo.");
      return;
    }
    if (r[0] === "users" && r[2] === "notifications" && r.length === 4) {
      if (v(t === r[1], "Not allowed."), n === "delete") return;
      v(n === "update" && ws(s, o, ["read"]) && typeof o.read == "boolean", "Not allowed.");
      return;
    }
    if (r[0] === "users" && r[2] === "devices" && r.length === 4) {
      if (v(t === r[1], "Not allowed."), n === "delete") return;
      v(Object.keys(o).every((c) => ["platform", "updatedAt"].includes(c)) && Ke(o.platform) && o.platform.length <= 40, "Invalid device.");
      return;
    }
    if (r[0] === "users" && r[2] === "private" && r[3] === "withdrawAccounts" && r.length === 4) {
      if (v(t === r[1], "Not allowed."), n === "delete") return;
      v(Object.keys(o).every((c) => ["list", "updatedAt"].includes(c)) && Array.isArray(o.list) && o.list.length <= 6, "Invalid saved accounts."), v(o.list.every((c) => c && typeof c == "object" && !Array.isArray(c) && Object.keys(c).length <= 8 && JSON.stringify(c).length <= 400 && Object.values(c).every((d) => ["string", "number", "boolean"].includes(typeof d))), "Invalid saved accounts.");
      return;
    }
    if (r[0] === "paymentMethods" && r.length === 2) {
      if (v(Ie(e, ["super", "finance"])), n === "delete") return;
      v(Ke(o.name) && o.name.length > 0 && o.name.length <= 60 && typeof o.enabled == "boolean", "Invalid payment method."), v(o.type === void 0 || ["deposit", "withdraw", "both"].includes(o.type), "Invalid type."), v(o.minAmount === void 0 || me(o.minAmount) && o.minAmount >= 0, "Invalid minimum."), v(o.cardChangeFee === void 0 || me(o.cardChangeFee) && o.cardChangeFee >= 0 && o.cardChangeFee <= 1e5, "Invalid card change fee."), v(o.cardLock === void 0 || typeof o.cardLock == "boolean", "Invalid card lock."), v(["logo", "cardBg"].every((c) => o[c] === void 0 || Ke(o[c]) && o[c].length <= 300), "Invalid logo.");
      return;
    }
    if (r[0] === "paymentAccounts" && r.length === 2) {
      if (v(Ie(e, ["super", "finance"])), n === "delete") return;
      v(Ke(o.methodId) && Ke(o.accountNumber) && ["active", "standby", "cooldown", "paused", "disabled", "maintenance", "locked", "archived"].includes(o.status) && me(o.dailyLimit) && me(o.monthlyLimit), "Invalid payment account."), v(["bankName", "branch"].every((c) => o[c] === void 0 || typeof o[c] == "string" && o[c].length <= 60), "Invalid bank details."), v(o.cycleLimit === void 0 || me(o.cycleLimit) && o.cycleLimit >= 0 && o.cycleLimit <= 1e8, "Invalid cycle limit."), v(o.cooldownDays === void 0 || me(o.cooldownDays) && o.cooldownDays >= 0 && o.cooldownDays <= 365, "Invalid cooldown.");
      return;
    }
    if (r[0] === "paymentAccounts" && r[2] === "private" && r.length === 4) {
      v(Ie(e, ["super", "finance"]));
      return;
    }
    if ((r[0] === "banners" || r[0] === "legal") && r.length === 2) {
      v(Ie(e, ["super", "content"]));
      return;
    }
    if (r[0] === "bonuses" && r.length === 2) {
      if (v(Ie(e, ["super", "content", "finance"])), n === "delete") return;
      v(Ke(o.title) && me(o.amount) && o.amount > 0 && o.amount <= 1e6 && ["once", "daily", "weekly", "monthly"].includes(o.type) && typeof o.enabled == "boolean", "Invalid bonus."), v(o.kind === void 0 || ["fixed", "random", "lucky"].includes(o.kind), "Invalid bonus kind."), v(o.maxAmount === void 0 || me(o.maxAmount) && o.maxAmount >= o.amount && o.maxAmount <= 1e6, "Maximum must be \u2265 minimum (up to 1,000,000)."), v(o.prizes === void 0 || Array.isArray(o.prizes) && o.prizes.length <= 12 && o.prizes.every((c) => c && me(c.amount) && c.amount > 0 && c.amount <= 1e6 && me(c.weight) && c.weight > 0 && c.weight <= 1e5), "Invalid prizes (max 12)."), v(o.kind !== "lucky" || Array.isArray(o.prizes) && o.prizes.length >= 2, "A lucky draw needs at least 2 prizes.");
      return;
    }
    if (r[0] === "lotteries" && r.length === 2) {
      if (v(Ie(e, ["super", "content"])), n === "delete") {
        v(s && s.sold === 0, "Tickets were already sold.");
        return;
      }
      if (!s) {
        v(o.sold === 0 && o.status === "open" && me(o.price) && me(o.prize) && me(o.totalTickets), "Invalid lottery.");
        return;
      }
      v(ws(s, o, ["title", "price", "prize", "endsAt", "totalTickets", "maxPerUser", "imageUrl", "status", "autoDraw"]), "You cannot change that field."), v(["open", "closed"].includes(o.status) && ["open", "closed"].includes(s.status) && o.totalTickets >= s.sold, "Invalid lottery.");
      return;
    }
    if (r[0] === "games" && r.length === 2) {
      v(n === "update" && Ie(e, ["super", "content"]) && ws(s, o, ["enabled", "featured", "sort", "lobbyCategory", "name", "imageUrl"]), "Not allowed.");
      return;
    }
    if (r[0] === "settings" && r.length === 2 && /^ban_/.test(r[1])) {
      if (v(Ie(e, ["super", "content"]) && /^ban_[a-z0-9_]{2,40}$/.test(r[1]), "Not allowed."), n === "delete") return;
      v(Ke(o.data) && /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(o.data) && o.data.length <= 7e5 && me(o.v), "Picture must be a WEBP/JPG/PNG under 500 KB.");
      return;
    }
    if (r[0] === "settings" && r.length === 2 && r[1] === "lottery") {
      if (v(Ie(e, ["super"]), "Not allowed."), n === "delete") return;
      let c = (d, u, m) => o[d] === void 0 || me(o[d]) && o[d] >= u && o[d] <= m;
      v(c("userShowMin", 1, 1440) && c("seenShowMin", 0, 1440) && c("adminKeepHours", 1, 720), "Minutes/hours out of range."), v(Object.keys(o).every((d) => ["userShowMin", "seenShowMin", "adminKeepHours", "updatedAt"].includes(d)), "Unknown setting.");
      return;
    }
    if (r[0] === "settings" && r.length === 2 && r[1] === "lotvideo") {
      if (v(Ie(e, ["super"]), "Not allowed."), n === "delete") return;
      v(Object.keys(o).every((c) => ["on", "playlist", "updatedAt"].includes(c)), "Unknown setting."), v(o.on === void 0 || typeof o.on == "boolean", "Invalid switch."), v(o.playlist === void 0 || o.playlist === "" || Ke(o.playlist) && /^[A-Za-z0-9_-]{10,64}$/.test(o.playlist), "Playlist ID looks wrong.");
      return;
    }
    if (r[0] === "settings" && r.length === 2 && r[1] === "wheel") {
      if (v(Ie(e, ["super"]), "Not allowed."), n === "delete") return;
      v(Object.keys(o).every((d) => ["enabled", "dailyFree", "perReferral", "maxExtraPerDay", "prizes", "updatedAt"].includes(d)), "Unknown setting."), v(o.enabled === void 0 || typeof o.enabled == "boolean", "Invalid switch.");
      let c = (d, u, m) => o[d] === void 0 || me(o[d]) && Number.isInteger(o[d]) && o[d] >= u && o[d] <= m;
      v(c("dailyFree", 0, 5) && c("perReferral", 0, 5) && c("maxExtraPerDay", 0, 20), "Spin counts out of range."), v(Array.isArray(o.prizes) && o.prizes.length >= 2 && o.prizes.length <= 12 && o.prizes.every((d) => d && typeof d == "object" && me(d.amount) && d.amount >= 0 && d.amount <= 1e5 && me(d.weight) && Number.isInteger(d.weight) && d.weight >= 1 && d.weight <= 1e5 && (d.label === void 0 || Ke(d.label) && d.label.length <= 14)), "Prizes: 2\u201312, amount 0\u2013100,000, chance 1\u2013100,000.");
      return;
    }
    if (r[0] === "settings" && r.length === 2) {
      let c = r[1];
      v(c === "support" && Ie(e, ["super", "support"]) || c === "content" && Ie(e, ["super", "content", "support"]) || c === "site" && Ie(e, ["super", "finance"]) || !["support", "content", "site"].includes(c) && Ie(e, ["super"]), "Not allowed.");
      return;
    }
    throw Kc("Not allowed.");
  }
  Wc.fsWrite = km({ region: _m }, async (e) => {
    let t = ta.authUid(e), a = (e.data || {}).ops;
    if (!Array.isArray(a) || !a.length || a.length > 400) throw ta.bad("Invalid request.");
    return await Gc.runTransaction(async (n) => {
      let s = [];
      for (let o of a) {
        let r = ta.str(o.path, { max: 300, label: "Path" });
        if (!/^[A-Za-z0-9_\-./]+$/.test(r) || r.includes("..") || r.split("/").length % 2 !== 0) throw ta.bad("Invalid path.");
        let i = Gc.doc(r), c = await n.get(i), d = c.exists ? c.data() : void 0, u = o.op === "create" ? "set" : o.op;
        if (!["set", "update", "delete"].includes(u)) throw ta.bad("Invalid operation.");
        let m;
        if (u === "delete") m = void 0;
        else {
          let l = Tm(o.data || {});
          if (typeof l != "object" || Array.isArray(l)) throw ta.bad("Invalid data.");
          if (u === "update") {
            if (!d) throw new Hc("not-found", "Document not found.");
            m = JSON.parse(JSON.stringify(d));
            for (let [f, p] of Object.entries(l)) Sm(m, f, p);
          } else m = o.merge && d ? Fc(JSON.parse(JSON.stringify(d)), l) : Fc({}, l);
        }
        $m(e, t, r, u === "delete" ? "delete" : d ? "update" : "create", d, m), s.push({ ref: i, type: u, data: o.data, merge: !!o.merge });
      }
      for (let o of s)
        o.type === "delete" ? n.delete(o.ref) : o.type === "update" ? n.update(o.ref, o.data) : n.set(o.ref, o.data, { merge: o.merge });
    }), { ok: !0 };
  });
});

// src/rotation.js
var Xc = C((on) => {
  "use strict";
  var { onCall: Vo } = z(), { onSchedule: Nm } = ua(), qe = x(), hs = po(), { db: Qe, FieldValue: Cm, HttpsError: zo, REGION: gs } = qe, ys = hs.n0, Vc = async () => {
    let e = await qe.siteSettings();
    return Math.max(1, ys((e.deposit || {}).min) || 1);
  }, Yc = (e) => e && typeof e.toMillis == "function" ? e.toMillis() : ys(e);
  async function Jc(e = Date.now()) {
    let t = await Vc(), a = await Qe.collection("paymentMethods").get(), n = 0;
    for (let i of a.docs)
      (await Qe.runTransaction((d) => hs.rotateTx(d, i.id, { now: e, min: t, reason: "tick" }))).changed.length && n++;
    let s = await qe.siteSettings(), o = ys((s.deposit || {}).expireHours), r = 0;
    if (o > 0) {
      let i = await Qe.collection("deposits").where("status", "==", "pending").limit(200).get();
      for (let c of i.docs) {
        let d = c.data();
        if (!d.createdAt || Yc(d.createdAt) > e - o * 36e5) continue;
        await Qe.runTransaction(async (m) => {
          let l = await m.get(c.ref);
          return !l.exists || l.data().status !== "pending" ? !1 : (d.accountId && await hs.rotateTx(m, d.methodId, { now: e, min: t, settle: { accountId: d.accountId, amount: d.amount, outcome: "release" } }), m.update(c.ref, { status: "expired", note: "Expired: not reviewed in time", reviewedAt: Cm.serverTimestamp(), reviewedBy: "system" }), qe.notify(m, d.uid, "Deposit expired", "Your deposit request expired. Please contact support if you already paid.", "deposit"), qe.bumpStats(m, { pendingDeposits: -1 }), qe.audit(m, "system", "deposit_expired", { depositId: c.id, amount: d.amount }), !0);
        }) && r++;
      }
    }
    return { rotated: n, expired: r };
  }
  on.paymentRotationTick = Nm({ region: gs, schedule: "every 10 minutes", timeZone: "Asia/Dhaka", timeoutSeconds: 300 }, async () => {
    await Jc();
  });
  on.paymentSync = Vo({ region: gs }, async (e) => {
    let t = qe.authUid(e), a = e.auth.token.admin === !0 && (["super", "finance"].includes(e.auth.token.role) || e.auth.token.role === "staff" && Ua().limOf(e.auth.token).includes("payments")), n = Qe.doc("system/paymentTick"), s = await n.get(), o = s.exists ? ys(s.data().at) : 0;
    return !(a && (e.data || {}).force) && Date.now() - o < 45e3 ? { ok: !0, skipped: !0 } : (await n.set({ at: Date.now(), by: t }, { merge: !0 }), { ok: !0, ...await Jc() });
  });
  var Im = ["activate", "pause", "resume", "reset"];
  on.paymentAccountAction = Vo({ region: gs }, async (e) => {
    let t = qe.requireRole(e, ["super", "finance"]), a = e.data || {}, n = qe.str(a.accountId, { max: 120, label: "Account" }), s = a.action;
    if (!Im.includes(s)) throw qe.bad("Invalid action.");
    let o = await Vc(), i = await Qe.doc(`paymentAccounts/${n}`).get();
    if (!i.exists) throw new zo("not-found", "Account not found.");
    let c = i.data().methodId;
    return await Qe.runTransaction(async (d) => {
      let m = (await hs.rotateTx(d, c, { now: Date.now(), min: o, force: { [s]: n }, reason: "manual" })).accounts.find((l) => l.id === n);
      if (!m) throw new zo("not-found", "Account not found.");
      qe.audit(d, t, `payment_account_${s}`, { accountId: n, number: m.accountNumber || "", methodId: c });
    }).catch((d) => {
      throw d;
    }), { ok: !0 };
  });
  on.paymentAccountHistory = Vo({ region: gs }, async (e) => {
    qe.requireRole(e, ["super", "finance"]);
    let t = qe.str((e.data || {}).accountId, { max: 120, label: "Account" }), a = await Qe.doc(`paymentAccounts/${t}`).get();
    if (!a.exists) throw new zo("not-found", "Account not found.");
    let [n, s, o] = await Promise.all([
      Qe.collection("paymentCycles").where("accountId", "==", t).get(),
      Qe.collection("deposits").where("accountId", "==", t).limit(200).get(),
      Qe.collection("paymentRotationLogs").where("methodId", "==", a.data().methodId).limit(200).get()
    ]), r = (i) => JSON.parse(JSON.stringify(i));
    return {
      cycles: n.docs.map((i) => r(i.data())).sort((i, c) => c.cycleNo - i.cycleNo),
      deposits: s.docs.map((i) => ({ id: i.id, amount: i.data().amount, status: i.data().status, trxId: i.data().trxId, username: i.data().username, at: Yc(i.data().createdAt) })).sort((i, c) => c.at - i.at).slice(0, 100),
      logs: o.docs.map((i) => r(i.data())).filter((i) => i.oldAccountId === t || i.newAccountId === t).sort((i, c) => c.at - i.at).slice(0, 50)
    };
  });
});

// src/payout.js
var Qc = C((We) => {
  "use strict";
  var { onCall: et } = z(), D = x(), Jo = ko(), rn = ha().helpers, { db: se, FieldValue: be, HttpsError: _e, REGION: tt } = D, Yo = () => $t().__ctl, Em = () => ja().__tga, Dm = async (e) => {
    try {
      await e(Em());
    } catch {
    }
  }, re = Jo.n0, Oe = (e) => se.doc(`payoutAgents/${e}`), $a = ["super", "finance"], va = (e) => e && typeof e == "object" && e.__ts ? e.__ts : e && e.toMillis ? e.toMillis() : typeof e == "number" ? e : 0;
  async function Xo(e) {
    let t = D.requireRole(e, ["payout"]), a = await Oe(t).get();
    if (!a.exists || a.data().active === !1) throw new _e("permission-denied", "Your payout access is turned off.");
    return t;
  }
  var Mm = (e, t) => ({
    id: e,
    methodId: t.methodId,
    methodName: t.methodName,
    accountNumber: t.accountNumber,
    holderName: t.holderName || "",
    bankName: t.bankName || "",
    branch: t.branch || "",
    amount: t.net,
    stage: t.stage,
    createdAt: va(t.createdAt),
    assignedAt: va(t.assignedAt),
    reviewNote: t.reviewNote || "",
    paidAt: va(t.paidAt),
    payTrxId: t.payTrxId || "",
    hasProof: !!t.proofKey,
    status: t.status
  });
  We.payoutMyTasks = et({ region: tt }, async (e) => {
    let t = await Xo(e), n = (await se.collection("withdrawals").where("assignedTo", "==", t).limit(300).get()).docs.map((r) => Mm(r.id, r.data())), s = (await Oe(t).get()).data() || {}, o = Jo.startOfDhakaDay().getTime();
    return {
      open: n.filter((r) => r.status === "pending" && r.stage === "assigned").sort((r, i) => r.assignedAt - i.assignedAt),
      review: n.filter((r) => r.status === "pending" && r.stage === "paid_review").sort((r, i) => i.paidAt - r.paidAt),
      done: n.filter((r) => r.status === "approved").sort((r, i) => i.paidAt - r.paidAt).slice(0, 50),
      today: n.filter((r) => r.status === "approved" && r.paidAt >= o).reduce((r, i) => ({ count: r.count + 1, total: D.round2(r.total + re(i.amount)) }), { count: 0, total: 0 }),
      me: { name: s.name || "", methods: s.methods || [], ...bs(s) },
      storage: rn.configured()
    };
  });
  function bs(e) {
    let t = re(e.floatGiven), a = re(e.floatReturned), n = re(e.paidTotal), s = re(e.reviewTotal);
    return { floatGiven: t, floatReturned: a, paidTotal: n, paidCount: re(e.paidCount), reviewTotal: s, reviewCount: re(e.reviewCount), remaining: D.round2(t - a - n - s), openCount: Math.max(0, re(e.openCount)) };
  }
  We.payoutMarkPaid = et({ region: tt }, async (e) => {
    let t = await Xo(e), a = e.data || {}, n = D.str(a.withdrawalId, { max: 80 }), s = D.str(a.trxId, { min: 4, max: 40, label: "Transaction ID", pattern: /^[A-Za-z0-9_-]+$/ }).toUpperCase(), o = typeof a.fromNumber == "string" ? a.fromNumber.replace(/[^0-9+]/g, "").slice(0, 20) : "", r = typeof a.proofKey == "string" ? a.proofKey.trim() : "";
    if (rn.configured()) {
      if (!r) throw D.bad("Please upload the payment screenshot.");
      if (!rn.safeKey(r) || !r.startsWith(`payouts/${n}/${t}-`)) throw D.bad("Invalid screenshot.");
      await rn.verifyImage(r);
    }
    return await se.runTransaction(async (i) => {
      let c = se.doc(`withdrawals/${n}`), d = await i.get(c), u = d.exists ? d.data() : null;
      if (!u || u.assignedTo !== t) throw new _e("permission-denied", "This task is not assigned to you.");
      if (u.status !== "pending" || u.stage !== "assigned") throw new _e("failed-precondition", "This task is not waiting for payment.");
      i.update(c, { stage: "paid_review", paidBy: t, paidAt: Date.now(), payTrxId: s, fromNumber: o, proofKey: r, reviewNote: "" }), i.update(Oe(t), { reviewTotal: be.increment(re(u.net)), reviewCount: be.increment(1), openCount: be.increment(-1), lastPaidAt: Date.now() }), D.audit(i, t, "payout_paid", { withdrawalId: n, net: u.net, trx: s });
    }), { ok: !0 };
  });
  We.payoutReturn = et({ region: tt }, async (e) => {
    let t = await Xo(e), a = e.data || {}, n = D.str(a.withdrawalId, { max: 80 }), s = D.str(a.reason, { min: 3, max: 200, label: "Reason" });
    return await se.runTransaction(async (o) => {
      let r = se.doc(`withdrawals/${n}`), i = await o.get(r), c = i.exists ? i.data() : null;
      if (!c || c.assignedTo !== t) throw new _e("permission-denied", "This task is not assigned to you.");
      if (c.status !== "pending" || c.stage !== "assigned") throw new _e("failed-precondition", "You can only return a task you have not paid yet.");
      o.update(r, { stage: "new", assignedTo: null, assignedName: "", assignedAt: null, returnReason: s, returnedBy: t, returnedAt: Date.now() }), o.update(Oe(t), { openCount: be.increment(-1), returnedCount: be.increment(1) }), D.audit(o, t, "payout_returned", { withdrawalId: n, reason: s });
    }), { ok: !0 };
  });
  async function Zc(e, t, a) {
    await se.runTransaction(async (n) => {
      let s = se.doc(`withdrawals/${e}`), [o, r] = await Promise.all([n.get(s), n.get(Oe(t))]), i = o.exists ? o.data() : null;
      if (!r.exists || r.data().active === !1) throw new _e("failed-precondition", "That agent is not active.");
      if (!i || i.status !== "pending") throw new _e("failed-precondition", "This request is no longer pending.");
      if (i.stage === "paid_review") throw new _e("failed-precondition", "Already paid \u2014 waiting for review.");
      i.assignedTo !== t && (i.assignedTo && n.update(Oe(i.assignedTo), { openCount: be.increment(-1) }), n.update(s, { stage: "assigned", assignedTo: t, assignedName: r.data().name || "", assignedAt: Date.now(), assignedBy: a }), n.update(Oe(t), { openCount: be.increment(1) }), D.notify(n, t, "New payout task", `Send ${i.net} by ${i.methodName}.`, "payout"));
    });
  }
  We.payoutAssign = et({ region: tt }, async (e) => {
    let t = D.requireRole(e, $a), a = e.data || {}, n = Array.isArray(a.withdrawalIds) ? a.withdrawalIds.slice(0, 100).map((r) => D.str(r, { max: 80 })) : [];
    if (!n.length) throw D.bad("Pick at least one request.");
    let s = D.str(a.agentUid, { max: 80, label: "Agent" }), o = { ok: 0, failed: [] };
    for (let r of n)
      try {
        await Zc(r, s, t), o.ok++;
      } catch (i) {
        o.failed.push({ id: r, error: i.message });
      }
    return D.audit(null, t, "payout_assign", { agentUid: s, count: o.ok }), o;
  });
  We.payoutAutoAssign = et({ region: tt }, async (e) => {
    let t = D.requireRole(e, $a), a = e.data || {}, n = a.mode === "method" ? "method" : "equal", s = Array.isArray(a.agentUids) && a.agentUids.length ? new Set(a.agentUids.map(String)) : null, o = (await se.collection("payoutAgents").where("active", "==", !0).get()).docs.map((c) => ({ uid: c.id, methods: c.data().methods || [], load: Math.max(0, re(c.data().openCount)) })).filter((c) => !s || s.has(c.uid));
    if (!o.length) throw new _e("failed-precondition", "No active payout agents.");
    let r = (await se.collection("withdrawals").where("status", "==", "pending").limit(500).get()).docs.filter((c) => !c.data().assignedTo && c.data().stage !== "paid_review").sort((c, d) => va(c.data().createdAt) - va(d.data().createdAt)), i = { ok: 0, skipped: 0, failed: [] };
    for (let c of r) {
      let d = n === "method" ? o.filter((m) => !m.methods.length || m.methods.includes(c.data().methodId)) : o;
      if (!d.length) {
        i.skipped++;
        continue;
      }
      let u = d.reduce((m, l) => l.load < m.load ? l : m, d[0]);
      try {
        await Zc(c.id, u.uid, t), u.load++, i.ok++;
      } catch (m) {
        i.failed.push({ id: c.id, error: m.message });
      }
    }
    return D.audit(null, t, "payout_auto_assign", { mode: n, count: i.ok }), i;
  });
  We.payoutUnassign = et({ region: tt }, async (e) => {
    let t = D.requireRole(e, $a), a = D.str((e.data || {}).withdrawalId, { max: 80 });
    return await se.runTransaction(async (n) => {
      let s = se.doc(`withdrawals/${a}`), o = await n.get(s), r = o.exists ? o.data() : null;
      if (!r || r.status !== "pending" || !r.assignedTo) throw new _e("failed-precondition", "Nothing to unassign.");
      if (r.stage === "paid_review") throw new _e("failed-precondition", "Already paid \u2014 review it instead.");
      n.update(s, { stage: "new", assignedTo: null, assignedName: "", assignedAt: null }), n.update(Oe(r.assignedTo), { openCount: be.increment(-1) }), D.audit(n, t, "payout_unassign", { withdrawalId: a });
    }), { ok: !0 };
  });
  We.payoutReview = et({ region: tt }, async (e) => {
    let t = D.requireRole(e, $a), a = e.data || {}, n = D.str(a.withdrawalId, { max: 80 }), s = a.action;
    if (!["approve", "send_back"].includes(s)) throw D.bad("Invalid action.");
    let o = typeof a.note == "string" ? a.note.trim().slice(0, 300) : "";
    if (s === "send_back" && o.length < 3) throw D.bad("Write why it is sent back.");
    let r = s === "approve" ? await Yo().prep(e) : null;
    try {
      await se.runTransaction(async (i) => {
        let c = se.doc(`withdrawals/${n}`), d = await i.get(c), u = d.exists ? d.data() : null;
        if (!u || u.status !== "pending" || u.stage !== "paid_review") throw new _e("failed-precondition", "This payment is not waiting for review.");
        let m = s === "approve" ? await Yo().txCheck(i, r, t, u.amount) : null;
        if (u.paidBy === t) throw new _e("permission-denied", "You cannot approve a payment you made yourself.");
        let l = re(u.net);
        s === "approve" ? (Jo.finalize(i, c, u, !0, t, o, { approvedBy: t }), m && m(), i.update(Oe(u.paidBy), { reviewTotal: be.increment(-l), reviewCount: be.increment(-1), paidTotal: be.increment(l), paidCount: be.increment(1) })) : (i.update(c, { stage: "assigned", reviewNote: o, sentBackAt: Date.now(), sentBackBy: t }), i.update(Oe(u.paidBy), { reviewTotal: be.increment(-l), reviewCount: be.increment(-1), openCount: be.increment(1) }), D.notify(i, u.paidBy, "Payout sent back", o, "payout")), D.audit(i, t, s === "approve" ? "payout_approved" : "payout_sent_back", { withdrawalId: n, net: l, agent: u.paidBy });
      });
    } catch (i) {
      throw await Yo().markWaiting(i, `withdrawals/${n}`, t), i;
    }
    return s === "approve" && await Dm((i) => i.doneBy("wd", n, t, !0)), { ok: !0 };
  });
  We.payoutAgents = et({ region: tt }, async (e) => {
    D.requireRole(e, $a);
    let t = await se.collection("payoutAgents").limit(50).get(), a = (await se.collection("withdrawals").where("status", "==", "pending").limit(500).get()).docs.map((o) => ({ id: o.id, ...o.data() })), n = t.docs.map((o) => {
      let r = o.data(), i = a.filter((c) => c.assignedTo === o.id);
      return {
        uid: o.id,
        name: r.name || "",
        email: r.email || "",
        active: r.active !== !1,
        methods: r.methods || [],
        ...bs(r),
        openCount: i.filter((c) => c.stage === "assigned").length,
        reviewCount: i.filter((c) => c.stage === "paid_review").length,
        lastPaidAt: re(r.lastPaidAt)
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
      createdAt: va(o.createdAt),
      paidBy: o.paidBy || "",
      paidAt: re(o.paidAt),
      payTrxId: o.payTrxId || "",
      fromNumber: o.fromNumber || "",
      proofKey: o.proofKey || "",
      returnReason: o.returnReason || "",
      reviewNote: o.reviewNote || ""
    })).sort((o, r) => o.createdAt - r.createdAt);
    return { agents: n, queue: s, storage: rn.configured() };
  });
  We.payoutAgentSave = et({ region: tt }, async (e) => {
    let t = D.requireRole(e, ["super"]), a = e.data || {}, n = D.str(a.agentUid, { max: 80 }), s = Oe(n);
    if (!(await s.get()).exists) throw new _e("not-found", "Agent not found.");
    let r = {};
    return typeof a.active == "boolean" && (r.active = a.active), Array.isArray(a.methods) && (r.methods = a.methods.slice(0, 20).map((i) => D.str(i, { max: 80 }))), await s.update(r), D.audit(null, t, "payout_agent_save", { uid: n, ...r }), { ok: !0 };
  });
  We.payoutFloat = et({ region: tt }, async (e) => {
    let t = D.requireRole(e, ["super"]), a = e.data || {}, n = D.str(a.agentUid, { max: 80 }), s = D.amountOf(a.amount, { max: 1e8 }), o = a.direction === "take" ? "take" : "give", r = typeof a.note == "string" ? a.note.trim().slice(0, 200) : "";
    return await se.runTransaction(async (i) => {
      let c = await i.get(Oe(n));
      if (!c.exists) throw new _e("not-found", "Agent not found.");
      if (o === "take" && s > bs(c.data()).remaining + 1e-9) throw D.bad("Cannot take back more than the agent has left.");
      i.update(Oe(n), o === "give" ? { floatGiven: be.increment(s) } : { floatReturned: be.increment(s) }), i.set(se.collection("payoutFloat").doc(), { agentUid: n, amount: s, direction: o, note: r, by: t, at: Date.now() }), D.audit(i, t, "payout_float", { uid: n, amount: s, dir: o });
    }), { ok: !0 };
  });
  We.payoutReport = et({ region: tt }, async (e) => {
    D.requireRole(e, $a);
    let t = e.data || {}, a = D.str(t.agentUid, { max: 80 }), n = re(t.from), s = re(t.to) || Date.now() + 864e5, o = await Oe(a).get();
    if (!o.exists) throw new _e("not-found", "Agent not found.");
    let r = (await se.collection("withdrawals").where("paidBy", "==", a).limit(1e3).get()).docs.map((d) => ({ id: d.id, ...d.data() })).filter((d) => re(d.paidAt) >= n && re(d.paidAt) <= s).map((d) => ({ id: d.id, methodName: d.methodName, accountNumber: d.accountNumber, net: d.net, status: d.status, stage: d.stage, payTrxId: d.payTrxId || "", fromNumber: d.fromNumber || "", proofKey: d.proofKey || "", paidAt: re(d.paidAt), approvedBy: d.approvedBy || d.reviewedBy || "" })).sort((d, u) => u.paidAt - d.paidAt), i = (await se.collection("payoutFloat").where("agentUid", "==", a).limit(300).get()).docs.map((d) => d.data()).sort((d, u) => u.at - d.at), c = {};
    for (let d of r.filter((u) => u.status === "approved")) {
      let u = d.accountNumber;
      c[u] = c[u] || { accountNumber: u, methodName: d.methodName, count: 0, total: 0 }, c[u].count++, c[u].total = D.round2(c[u].total + re(d.net));
    }
    return { agent: { uid: a, name: o.data().name || "", ...bs(o.data()) }, rows: r, float: i, byNumber: Object.values(c).sort((d, u) => u.total - d.total) };
  });
});

// src/community.js
var od = C((Na) => {
  "use strict";
  var { onCall: un } = z(), Y = x(), { db: oe, FieldValue: ed, HttpsError: Zo, REGION: ln } = Y, ad = 24 * 36e5, Rm = 6 * 36e5, td = (e) => new Date(e + Rm).toISOString().slice(0, 10), dn = (e) => e && typeof e == "object" && e.__ts ? e.__ts : e && e.toMillis ? e.toMillis() : typeof e == "number" ? e : 0, P = (e) => {
    let t = Number(e);
    return Number.isFinite(t) ? t : 0;
  }, Om = ["super", "finance", "support"];
  async function nd() {
    let e = await oe.doc("settings/content").get();
    return e.exists ? e.data() : {};
  }
  var Um = (e) => (Array.isArray(e) ? e : []).slice(0, 7).map((t) => Math.max(0, Math.min(1e5, Math.round(P(t)))));
  function sd(e, t, a) {
    let n = Um(e && e.rewards), s = !!(e && e.enabled) && n.some((m) => m > 0), o = td(a), r = td(a - ad), i = t ? P(t.streak) : 0, c = t ? t.lastDay : "", d = c === o;
    !d && c !== r && (i = 0);
    let u = i % 7;
    return { enabled: s, rewards: n, streak: i, claimedToday: d, today: o, nextIndex: u, lastDay: c || "" };
  }
  Na.checkinStatus = un({ region: ln }, async (e) => {
    let t = Y.authUid(e), [a, n] = await Promise.all([nd(), oe.doc(`bonusClaims/${t}_checkin`).get()]), s = sd(a.checkin, n.exists ? n.data() : null, Date.now());
    return { enabled: s.enabled, rewards: s.rewards, streak: s.streak, claimedToday: s.claimedToday, nextIndex: s.nextIndex };
  });
  Na.claimCheckin = un({ region: ln }, async (e) => {
    await Ft().requireFeature("checkin");
    let t = Y.requireVerified(e), a = 0, n = 0, s = 0;
    return await oe.runTransaction(async (o) => {
      let [r, i, c] = await Promise.all([o.get(oe.doc("settings/content")), o.get(oe.doc(`users/${t}`)), o.get(oe.doc(`bonusClaims/${t}_checkin`))]);
      Y.assertActive(i.data());
      let d = Date.now(), u = sd((r.exists ? r.data() : {}).checkin, c.exists ? c.data() : null, d);
      if (!u.enabled) throw new Zo("failed-precondition", "Daily check-in is not available right now.");
      if (u.claimedToday) throw new Zo("failed-precondition", "You already checked in today. Come back tomorrow.");
      n = u.nextIndex, s = u.streak + 1, a = Y.round2(u.rewards[n] || 0), a > 0 && (Y.applyDelta(o, i.ref, { main: a }), Y.ledger(o, { uid: t, type: "bonus", direction: "in", amount: a, bucket: "main", note: `Daily check-in \xB7 day ${n + 1}`, ref: "checkin" }), Y.bumpStats(o, { bonusPaid: a })), o.set(c.ref, { uid: t, bonusId: "checkin", lastDay: u.today, streak: s, best: Math.max(s, P(c.exists ? c.data().best : 0)), lastClaimAt: ed.serverTimestamp(), lastClaimMs: d, lastAmount: a, count: ed.increment(1) }, { merge: !0 });
    }), { ok: !0, amount: a, day: n, streak: s };
  });
  var Lm = (e) => {
    let t = String(e || "").trim();
    return t ? t.slice(0, Math.min(2, t.length)) + "***" : "Player";
  }, cn = { at: 0, data: null };
  Na.publicBoard = un({ region: ln }, async (e) => {
    Y.authUid(e);
    let t = (await nd()).board || {};
    if (!t.enabled) return { enabled: !1, weekly: [], latest: [] };
    if (cn.data && Date.now() - cn.at < 6e4 && cn.min === P(t.minShow)) return cn.data;
    let a = Math.max(0, P(t.minShow)), n = Date.now() - 7 * ad, o = (await oe.collection("transactions").where("type", "in", ["win", "game_win"]).where("createdAt", ">=", n).orderBy("createdAt", "desc").limit(4e3).get()).docs.map((l) => l.data()).filter((l) => P(l.amount) >= a && P(l.amount) > 0), r = /* @__PURE__ */ new Map();
    for (let l of o) {
      let f = r.get(l.uid);
      (!f || P(l.amount) > f.amount) && r.set(l.uid, { uid: l.uid, amount: P(l.amount), game: l.note || "" });
    }
    let i = [...r.values()].sort((l, f) => f.amount - l.amount).slice(0, 10), c = o.slice(0, 20), d = [.../* @__PURE__ */ new Set([...i.map((l) => l.uid), ...c.map((l) => l.uid)])], u = /* @__PURE__ */ new Map();
    await Promise.all(d.map(async (l) => {
      let f = await oe.doc(`users/${l}`).get(), p = f.exists ? f.data() : {};
      u.set(l, Lm(p.username || p.name));
    }));
    let m = {
      enabled: !0,
      weekly: i.map((l) => ({ name: u.get(l.uid), amount: l.amount, game: l.game })),
      latest: c.map((l) => ({ name: u.get(l.uid), amount: P(l.amount), game: l.note || "", at: dn(l.createdAt) }))
    };
    return cn = { at: Date.now(), data: m, min: P(t.minShow) }, m;
  });
  var at = ["main", "winning", "referral", "commission"];
  Na.adminReconcile = un({ region: ln, timeoutSeconds: 120 }, async (e) => {
    Y.requireRole(e, ["super", "finance"]);
    let t = 6e4, [a, n] = await Promise.all([oe.collection("users").limit(2e4).get(), oe.collection("transactions").orderBy("createdAt", "desc").limit(t).get()]), s = /* @__PURE__ */ new Map();
    for (let u of n.docs) {
      let m = u.data();
      if (!m.uid) continue;
      let l = P(m.amount) * (m.direction === "out" ? -1 : 1), f = at.includes(m.bucket) ? m.bucket : "main", p = s.get(m.uid) || { main: 0, winning: 0, referral: 0, commission: 0 };
      p[f] += l, s.set(m.uid, p);
    }
    let o = await oe.collection("userBooks").limit(5e4).get();
    for (let u of o.docs) {
      let m = u.data().carry;
      if (!m) continue;
      let l = s.get(u.id) || { main: 0, winning: 0, referral: 0, commission: 0 };
      for (let f of at) l[f] += P(m[f]);
      s.set(u.id, l);
    }
    let r = n.docs.length >= t, i = { main: 0, winning: 0, referral: 0, commission: 0 }, c = [];
    for (let u of a.docs) {
      let m = u.data(), l = m.balances || {};
      for (let h of at) i[h] += P(l[h]);
      let f = s.get(u.id) || { main: 0, winning: 0, referral: 0, commission: 0 }, p = {}, w = !1;
      for (let h of at)
        p[h] = Y.round2(P(l[h]) - f[h]), Math.abs(p[h]) >= 0.01 && (w = !0);
      w && c.push({ uid: u.id, name: m.username || m.name || m.email || u.id, balances: at.reduce((h, g) => ({ ...h, [g]: Y.round2(P(l[g])) }), {}), ledger: at.reduce((h, g) => ({ ...h, [g]: Y.round2(f[g]) }), {}), diff: p });
    }
    c.sort((u, m) => Math.max(...at.map((l) => Math.abs(m.diff[l]))) - Math.max(...at.map((l) => Math.abs(u.diff[l]))));
    let d = (await oe.doc("stats/global").get()).data() || {};
    return {
      at: Date.now(),
      users: a.size,
      ledgerRows: n.size,
      partial: r,
      totals: at.reduce((u, m) => ({ ...u, [m]: Y.round2(i[m]) }), {}),
      allBalances: Y.round2(at.reduce((u, m) => u + i[m], 0)),
      deposits: P(d.totalDeposits),
      withdrawals: P(d.totalWithdrawals),
      bonusPaid: P(d.bonusPaid),
      mismatched: c.length,
      diffs: c.slice(0, 50)
    };
  });
  Na.adminUserOverview = un({ region: ln }, async (e) => {
    Y.requireRole(e, Om);
    let t = Y.str((e.data || {}).uid, { max: 128, label: "User" }), a = await oe.doc(`users/${t}`).get();
    if (!a.exists) throw new Zo("not-found", "User not found.");
    let n = a.data(), [s, o, r, i, c, d] = await Promise.all([
      oe.collection("transactions").where("uid", "==", t).orderBy("createdAt", "desc").limit(25).get(),
      oe.collection("deposits").where("uid", "==", t).orderBy("createdAt", "desc").limit(200).get(),
      oe.collection("withdrawals").where("uid", "==", t).orderBy("createdAt", "desc").limit(200).get(),
      oe.collection("loginHistory").where("uid", "==", t).orderBy("at", "desc").limit(10).get(),
      oe.collection("referrals").where("referrerUid", "==", t).limit(500).get(),
      oe.doc(`bonusClaims/${t}_checkin`).get()
    ]), u = await oe.doc(`userBooks/${t}`).get(), m = u.exists ? u.data() : {}, l = (w, h) => w.filter((g) => h(g.data())).reduce((g, T) => g + P(T.data().amount), 0), f = o.docs, p = r.docs;
    return {
      user: { uid: t, name: n.name || "", username: n.username || "", email: n.email || "", phone: n.phone || "", status: n.status || "active", role: n.role || "user", createdAt: dn(n.createdAt), lastLoginAt: dn(n.lastLoginAt), referredBy: n.referredBy || "" },
      balances: at.reduce((w, h) => ({ ...w, [h]: Y.round2(P((n.balances || {})[h])) }), {}),
      totals: {
        deposited: Y.round2(Math.max(P(m.dep), l(f, (w) => w.status === "approved"))),
        depositCount: Math.max(P(m.depN), f.filter((w) => w.data().status === "approved").length),
        withdrawn: Y.round2(Math.max(P(m.wd), l(p, (w) => w.status === "approved" || w.status === "paid"))),
        withdrawCount: Math.max(P(m.wdN), p.filter((w) => ["approved", "paid"].includes(w.data().status)).length),
        pendingDeposits: f.filter((w) => w.data().status === "pending").length,
        pendingWithdraws: p.filter((w) => w.data().status === "pending").length,
        referrals: c.size,
        checkinStreak: d.exists ? P(d.data().streak) : 0
      },
      books: { dep: Y.round2(m.dep), depN: P(m.depN), wd: Y.round2(m.wd), wdN: P(m.wdN), bonus: Y.round2(m.bonus), bet: Y.round2(m.bet), win: Y.round2(m.win), firstDep: P(m.firstDep), lastDep: P(m.lastDep), lastWd: P(m.lastWd) },
      ledger: s.docs.map((w) => {
        let h = w.data();
        return { type: h.type, direction: h.direction, amount: P(h.amount), bucket: h.bucket, note: h.note || "", at: dn(h.createdAt) };
      }),
      logins: i.docs.map((w) => {
        let h = w.data();
        return { at: dn(h.at), ok: h.success !== !1, device: h.device || h.ua || "", ip: h.ip || "" };
      })
    };
  });
});

// src/v50.js
var er = C((na) => {
  "use strict";
  var { onCall: fn } = z(), Ca = x(), { db: aa, HttpsError: mn, REGION: pn } = Ca, As = () => globalThis.__ENV || process.env, Qo = 864e5, Pt = (e) => Number.isFinite(Number(e)) ? Number(e) : 0, Lt = (e, t) => String(e ?? "").trim().slice(0, t), Pm = ["domain", "hosting", "vps", "database", "email", "cdn", "game", "bot", "other"], cd = { fetch: (...e) => fetch(...e) }, Bm = (e, t) => ({
    id: t,
    name: Lt(e.name, 60),
    kind: Pm.includes(e.kind) ? e.kind : "other",
    domain: Lt(e.domain, 100).toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, ""),
    cost: Math.max(0, Pt(e.cost)),
    currency: e.currency === "USD" ? "USD" : "BDT",
    cycleDays: Math.max(0, Math.min(1100, Math.floor(Pt(e.cycleDays)))),
    due: Pt(e.due),
    url: /^https:\/\//.test(String(e.url || "")) ? Lt(e.url, 300) : "",
    note: Lt(e.note, 200),
    why: Lt(e.why, 160),
    auto: !!e.auto
  });
  na.svcList = fn({ region: pn }, async (e) => (Ca.requireRole(e, ["super"]), { items: (await aa.collection("services").limit(100).get()).docs.map((a) => ({ ...a.data(), id: a.id })), at: Date.now(), tg: !!(As().TELEGRAM_ALERT_BOT_TOKEN && As().TELEGRAM_ALERT_CHAT_ID) }));
  na.svcSave = fn({ region: pn }, async (e) => {
    Ca.requireRole(e, ["super"]);
    let t = e.data || {}, a = Lt(t.id, 40) || aa.collection("services").doc().id, n = Bm(t, a);
    if (!n.name) throw new mn("invalid-argument", "\u09A8\u09BE\u09AE \u09A6\u09BF\u09A8\u0964");
    if (!n.due && !(n.kind === "domain" && n.domain)) throw new mn("invalid-argument", "\u09AA\u09B0\u09C7\u09B0 \u09AC\u09BF\u09B2\u09C7\u09B0 \u09A4\u09BE\u09B0\u09BF\u0996 \u09A6\u09BF\u09A8\u0964");
    return n.updatedAt = Date.now(), await aa.doc(`services/${a}`).set(n, { merge: !0 }), { ok: !0, id: a };
  });
  na.svcRenewed = fn({ region: pn }, async (e) => {
    Ca.requireRole(e, ["super"]);
    let t = Lt((e.data || {}).id, 40);
    if (!t) throw new mn("invalid-argument", "\u0986\u0987\u09A1\u09BF \u09A8\u09C7\u0987\u0964");
    let a = aa.doc(`services/${t}`), n = await a.get();
    if (!n.exists) throw new mn("not-found", "\u09AA\u09BE\u0993\u09AF\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964");
    let s = n.data(), o = Pt(s.cycleDays) || 30, r = Math.max(Pt(s.due), Date.now());
    return await a.set({ due: r + o * Qo, warned: [], lastRenewedAt: Date.now() }, { merge: !0 }), { ok: !0, due: r + o * Qo };
  });
  na.svcDelete = fn({ region: pn }, async (e) => {
    Ca.requireRole(e, ["super"]);
    let t = Lt((e.data || {}).id, 40);
    if (!t) throw new mn("invalid-argument", "\u0986\u0987\u09A1\u09BF \u09A8\u09C7\u0987\u0964");
    return await aa.doc(`services/${t}`).delete(), { ok: !0 };
  });
  async function xm(e) {
    try {
      let t = await cd.fetch(`https://rdap.org/domain/${encodeURIComponent(e)}`, { headers: { accept: "application/rdap+json" }, redirect: "follow", signal: AbortSignal.timeout(6e3) });
      if (!t.ok) return 0;
      let n = ((await t.json()).events || []).find((o) => /expiration/i.test(o.eventAction || "")), s = n ? Date.parse(n.eventDate) : 0;
      return Number.isFinite(s) ? s : 0;
    } catch {
      return 0;
    }
  }
  var jm = async (e) => {
    let t = As().TELEGRAM_ALERT_BOT_TOKEN, a = As().TELEGRAM_ALERT_CHAT_ID;
    if (!t || !a) return !1;
    try {
      let s = await (await cd.fetch(`https://api.telegram.org/bot${t}/sendMessage`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ chat_id: a, text: e, parse_mode: "HTML", disable_web_page_preview: !0 }), signal: AbortSignal.timeout(6e3) })).json();
      return !!(s && s.ok);
    } catch {
      return !1;
    }
  }, rd = (e) => String(e ?? "").replace(/[&<>]/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[t]), id = (e) => String(e).replace(/\d/g, (t) => "\u09E6\u09E7\u09E8\u09E9\u09EA\u09EB\u09EC\u09ED\u09EE\u09EF"[t]);
  async function dd(e) {
    let t = aa.doc("settings/svcCheck"), a = await t.get(), n = a.exists ? Pt(a.data().at) : 0;
    if (!e && Date.now() - n < 3 * 36e5) return { skipped: !0 };
    await t.set({ at: Date.now() }, { merge: !0 });
    let s = await aa.collection("services").limit(100).get(), o = 0, r = 0;
    for (let i of s.docs) {
      let c = i.data(), d = Pt(c.due);
      if (c.kind === "domain" && c.domain && Date.now() - Pt(c.rdapAt) > 12 * 36e5) {
        let w = await xm(c.domain), h = { rdapAt: Date.now() };
        w && (h.due = w, h.auto = !0, d = w, r++), await i.ref.set(h, { merge: !0 });
      }
      if (!d) continue;
      let u = Math.ceil((d - Date.now()) / Qo), m = u <= 0 ? 0 : u <= 1 ? 1 : u <= 3 ? 3 : u <= 7 ? 7 : -1;
      if (m < 0) continue;
      let l = Array.isArray(c.warned) ? c.warned : [];
      if (l.includes(m)) continue;
      let f = u <= 0 ? "\u26D4 <b>\u09AE\u09C7\u09AF\u09BC\u09BE\u09A6 \u09B6\u09C7\u09B7!</b>" : `${u <= 3 ? "\u{1F534}" : "\u{1F7E0}"} <b>${id(u)} \u09A6\u09BF\u09A8 \u09AC\u09BE\u0995\u09BF</b>`;
      await jm(`${f}
${rd(c.name)} \u09A8\u09AC\u09BE\u09AF\u09BC\u09A8 \u0995\u09B0\u09A4\u09C7 \u09B9\u09AC\u09C7${c.cost ? ` \xB7 ${c.currency === "USD" ? "$" : "\u09F3"}${id(c.cost)}` : ""}${c.url ? `
${rd(c.url)}` : ""}`) && (await i.ref.set({ warned: l.concat(m) }, { merge: !0 }), o++);
    }
    return { ok: !0, sent: o, updated: r };
  }
  na.svcCheck = fn({ region: pn, timeoutSeconds: 60 }, async (e) => (Ca.requireRole(e, ["super"]), dd(!0)));
  na.__v50 = { runSvc: dd };
});

// src/books.js
var Ss = C((Ia) => {
  "use strict";
  var { onCall: ar } = z(), { onSchedule: qm } = ua(), hn = x(), { db: Gm, HttpsError: Fm, REGION: ks } = hn, fe = null;
  try {
    fe = St();
  } catch {
    fe = null;
  }
  var nr = 864e5, fd = 6 * 36e5, gn = (e) => new Date(e + fd).toISOString().slice(0, 10), Hm = (e) => Date.parse(e + "T00:00:00Z") - fd, M = (e) => {
    let t = Number(e);
    return Number.isFinite(t) ? t : 0;
  }, Le = (e) => Math.round(M(e) * 100) / 100, Km = (e, t = "createdAt") => {
    let a = e && e[t];
    return a && typeof a == "object" && a.__ts ? a.__ts : typeof a == "number" ? a : 0;
  }, Wm = ["bet", "win", "game_bet", "game_win", "game_refund", "game_win_reversal"], sr = ["super", "finance"], Ue = (e) => `coalesce((data->'${e}'->>'__ts')::numeric::bigint, case when jsonb_typeof(data->'${e}') = 'number' then (data->>'${e}')::numeric::bigint end, 0)`, ud = (e) => String(e || "other").trim().toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 24) || "other", zm = (e) => {
    let t = /Paid\s+([\d.]+)\s*\(fee\s*([\d.]+)\)/i.exec(String(e || ""));
    return t ? { net: M(t[1]), fee: M(t[2]) } : null;
  };
  function pd(e) {
    let t = M(e.amount);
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
        return e.direction === "out" ? { bet: t, betN: M(e.rounds) } : { win: t };
      default:
        return null;
    }
  }
  var Vm = /* @__PURE__ */ new Set(["firstDep", "firstAt"]), Ym = /* @__PURE__ */ new Set(["lastDep", "lastWd", "lastAt"]);
  function yn(e, t) {
    for (let [a, n] of Object.entries(t))
      n != null && (typeof n == "number" ? Vm.has(a) ? e[a] = e[a] ? Math.min(e[a], n) : n : Ym.has(a) ? e[a] = Math.max(M(e[a]), n) : e[a] = Le(M(e[a]) + n) : typeof n == "object" ? (e[a] = e[a] && typeof e[a] == "object" ? e[a] : {}, yn(e[a], n)) : typeof n == "string" && (e[a] || (e[a] = n)));
    return e;
  }
  async function Jm(e, t) {
    for (let a = 0; a < t.length; a += 500) {
      let n = t.slice(a, a + 500);
      await e`insert into public.docs (path, collection, id, data) select * from jsonb_to_recordset(${e.json(n)}::jsonb) as x(path text, collection text, id text, data jsonb)
      on conflict (path) do update set data = excluded.data`;
    }
  }
  async function wd(e, t) {
    let a = [...t.keys()];
    if (!a.length) return;
    let n = /* @__PURE__ */ new Map();
    for (let o = 0; o < a.length; o += 2e3) (await e`select path, data from public.docs where path = any(${a.slice(o, o + 2e3)}) for update`).forEach((r) => n.set(r.path, r.data));
    let s = a.map((o) => {
      let [r, i] = o.split("/");
      return { path: o, collection: r, id: i, data: yn(n.get(o) || {}, t.get(o)) };
    });
    await Jm(e, s);
  }
  var wn = null;
  async function _s() {
    return !fe || !fe.sql ? { ok: !1, error: "db" } : wn || (wn = (async () => {
      let e = 0;
      for (let t = 0; t < 20; t++) {
        let a = await Xm();
        if (e += a.rows, !a.more) return { ok: !0, rows: e, upTo: a.upTo };
      }
      return { ok: !0, rows: e, more: !0 };
    })().finally(() => {
      wn = null;
    }), wn);
  }
  async function Xm() {
    return fe.sql.begin(async (t) => {
      await t`insert into public.docs (path, collection, id, data) values ('books/meta', 'books', 'meta', '{"upTo":0}'::jsonb) on conflict (path) do nothing`;
      let [a] = await t`select data from public.docs where path = 'books/meta' for update`, n = M(a.data.upTo), s = Date.now() - 12e4;
      if (s <= n) return { rows: 0, upTo: n };
      let o = await t.unsafe(`select id, data, ${Ue("createdAt")} as ts from public.docs where collection = 'transactions' and ${Ue("createdAt")} >= $1 and ${Ue("createdAt")} < $2 order by 3 limit 20001`, [n, s]), r = !1;
      if (o.length > 2e4) {
        for (r = !0, s = Number(o[2e4].ts); o.length && Number(o[o.length - 1].ts) >= s; ) o.pop();
        o.length || (o.push(...await t.unsafe(`select id, data, ${Ue("createdAt")} as ts from public.docs where collection = 'transactions' and ${Ue("createdAt")} = $1`, [s])), s += 1);
      }
      let i = await t.unsafe(`select id, data, ${Ue("reviewedAt")} as ts from public.docs where collection = 'withdrawals' and data->>'status' in ('approved','rejected') and ${Ue("reviewedAt")} >= $1 and ${Ue("reviewedAt")} < $2`, [n, s]), c = await t.unsafe(`select id, data, ${Ue("reviewedAt")} as ts from public.docs where collection = 'deposits' and data->>'status' = 'rejected' and ${Ue("reviewedAt")} >= $1 and ${Ue("reviewedAt")} < $2`, [n, s]), d = /* @__PURE__ */ new Map(), u = (l, f) => {
        d.has(l) || d.set(l, {}), yn(d.get(l), f);
      }, m = (l, f, p) => {
        u("books/all", f), u("books/d_" + gn(l), p ? { ...f, ...p } : f);
      };
      for (let l of o) {
        let f = l.data, p = Number(l.ts), w = pd(f);
        if (!w || !f.uid) continue;
        let h = {};
        f.type === "deposit" && (w.m = { [ud(f.note)]: { n: String(f.note || "").slice(0, 30), i: M(f.amount), iN: 1 } }, h.depU = { [f.uid]: 1 }), m(p, w, h);
        let g = {};
        f.type === "deposit" ? Object.assign(g, { dep: M(f.amount), depN: 1, firstDep: p, lastDep: p }) : f.type === "deposit_refund" ? Object.assign(g, { dep: -M(f.amount), depN: -1 }) : ["bonus", "referral", "commission"].includes(f.type) ? g.bonus = M(f.amount) : f.type === "lottery" ? g.lotSell = M(f.amount) : f.type === "lottery_win" ? g.lotWin = M(f.amount) : f.type === "lottery_refund" ? g.lotSell = -M(f.amount) : w.bet !== void 0 ? g.bet = w.bet : w.win !== void 0 ? g.win = w.win : f.type === "fee" ? g.fee = M(f.amount) : f.type === "admin_adjust" && (g[f.direction === "out" ? "adjOut" : "adjIn"] = M(f.amount)), Object.keys(g).length && u("userBooks/" + f.uid, g);
      }
      for (let l of i) {
        let f = l.data, p = Number(l.ts);
        f.status === "approved" ? (m(p, { wd: M(f.amount), wdNet: M(f.net), wdFee: M(f.fee), wdN: 1, m: { [ud(f.methodName)]: { n: String(f.methodName || "").slice(0, 30), o: M(f.net), oN: 1 } } }, { wdU: { [f.uid]: 1 } }), u("userBooks/" + f.uid, { wd: M(f.amount), wdN: 1, lastWd: p })) : m(p, { wdRejN: 1 });
      }
      for (let l of c) m(Number(l.ts), { depRejN: 1 });
      return await wd(t, d), await t`update public.docs set data = data || ${t.json({ upTo: s, at: Date.now() })}::jsonb where path = 'books/meta'`, { rows: o.length + i.length + c.length, upTo: s, more: r };
    });
  }
  async function hd() {
    let e = await Gm.doc("books/meta").get();
    return e.exists ? M(e.data().upTo) : 0;
  }
  var Zm = (e) => e.reduce((t, a) => yn(t, Object.fromEntries(Object.entries(a).filter(([n]) => !["depU", "wdU", "at", "upTo"].includes(n)))), {});
  function tr(e, t) {
    e = e || {};
    let a = { ...e };
    return delete a.depU, delete a.wdU, a.depUsers = e.depU ? Object.keys(e.depU).length : void 0, a.wdUsers = e.wdU ? Object.keys(e.wdU).length : void 0, a.netCash = Le(M(e.dep) - M(e.depRef) - M(e.wdNet)), Object.assign(a, t || {});
  }
  Ia.booksTick = qm({ region: ks, schedule: "every 15 minutes", timeZone: "Asia/Dhaka", timeoutSeconds: 120 }, async () => {
    await _s();
    try {
      await er().__v50.runSvc(!1);
    } catch {
    }
  });
  Ia.adminBooks = ar({ region: ks, timeoutSeconds: 120 }, async (e) => {
    hn.requireRole(e, sr);
    let t = e.data || {};
    if (!fe || !fe.sql) throw new Fm("unavailable", "Database not ready.");
    let a = await _s().catch((w) => ({ ok: !1, error: String(w.message || w) })), n = /^\d{4}-\d{2}-\d{2}$/, s = n.test(t.from || "") ? t.from : null, o = n.test(t.to || "") ? t.to : gn(Date.now()), [r] = await fe.sql`select data from public.docs where path = 'books/all'`, i = s || gn(Date.now() - 365 * nr), c = await fe.sql`select id, data from public.docs where collection = 'books' and id >= ${"d_" + i} and id <= ${"d_" + o} order by id`, d = s ? tr(Zm(c.map((w) => w.data)), {
      depUsers: new Set(c.flatMap((w) => Object.keys(w.data.depU || {}))).size,
      wdUsers: new Set(c.flatMap((w) => Object.keys(w.data.wdU || {}))).size
    }) : null, u = c.slice(-62).map((w) => ({ day: w.id.slice(2), dep: Le(w.data.dep), wd: Le(w.data.wdNet), depN: M(w.data.depN), wdN: M(w.data.wdN) })), [m] = await fe.sql`select count(*) filter (where (data->>'depN')::numeric > 0)::int as dep, count(*) filter (where (data->>'wdN')::numeric > 0)::int as wd from public.docs where collection = 'userBooks'`, [l] = await fe.sql`select coalesce(sum(coalesce((data->'balances'->>'main')::numeric,0) + coalesce((data->'balances'->>'winning')::numeric,0) + coalesce((data->'balances'->>'referral')::numeric,0) + coalesce((data->'balances'->>'commission')::numeric,0)),0)::float as b, count(*)::int as n from public.docs where collection = 'users'`, f = await fe.sql`select collection, count(*)::int as n, coalesce(sum((data->>'amount')::numeric),0)::float as a from public.docs where collection in ('deposits','withdrawals') and data->>'status' = 'pending' group by collection`, p = Object.fromEntries(f.map((w) => [w.collection, { n: w.n, a: Le(w.a) }]));
    return {
      all: tr(r ? r.data : {}, { depUsers: m.dep, wdUsers: m.wd }),
      period: d,
      from: s,
      to: o,
      series: u,
      balances: Le(l.b),
      players: l.n,
      pending: { deposits: p.deposits || { n: 0, a: 0 }, withdrawals: p.withdrawals || { n: 0, a: 0 } },
      upTo: a.upTo || await hd(),
      roll: a.ok ? void 0 : a.error,
      firstDay: (await fe.sql`select min(id) as d from public.docs where collection = 'books' and id like 'd\\_%'`)[0].d
    };
  });
  Ia.adminBooksUsers = ar({ region: ks }, async (e) => {
    hn.requireRole(e, sr);
    let t = e.data || {}, a = ["dep", "wd", "net", "bonus"].includes(t.sort) ? t.sort : "dep", n = String(t.q || "").trim().slice(0, 40), s = a === "net" ? "coalesce((b.data->>'dep')::numeric,0) - coalesce((b.data->>'wd')::numeric,0)" : `coalesce((b.data->>'${a}')::numeric,0)`, o = "%" + n.replace(/[%_\\]/g, (i) => "\\" + i) + "%", r = await fe.sql.unsafe(`select b.id, b.data, u.data->>'username' as username, u.data->>'name' as name, u.data->>'phone' as phone from public.docs b
    left join public.docs u on u.path = 'users/' || b.id where b.collection = 'userBooks' ${n ? "and (u.data->>'username' ilike $1 or u.data->>'name' ilike $1 or u.data->>'phone' ilike $1 or b.id = $2)" : ""}
    order by ${s} desc limit 100`, n ? [o, n] : []);
    return { sort: a, list: r.map((i) => ({
      uid: i.id,
      username: i.username || "",
      name: i.name || "",
      dep: Le(i.data.dep),
      depN: M(i.data.depN),
      wd: Le(i.data.wd),
      wdN: M(i.data.wdN),
      bonus: Le(i.data.bonus),
      bet: Le(i.data.bet),
      win: Le(i.data.win),
      lot: Le(M(i.data.lotSell) - M(i.data.lotWin)),
      firstDep: M(i.data.firstDep),
      lastDep: M(i.data.lastDep),
      lastWd: M(i.data.lastWd),
      net: Le(M(i.data.dep) - M(i.data.wd))
    })) };
  });
  var ld = {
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
  function md(e, t) {
    let a = e.type;
    if (!ld[a]) return null;
    let n = M(e.amount), s;
    if (a === "withdraw") {
      let r = zm(e.note);
      if (!r) return null;
      n = r.net, s = -1;
    } else a === "deposit" || a === "lottery" || a === "fee" ? s = 1 : a === "admin_adjust" ? s = e.direction === "out" ? 1 : -1 : s = -1;
    let o = a === "bonus" && e.ref === "checkin" ? "\u099A\u09C7\u0995-\u0987\u09A8" : a === "bonus" && e.ref === "wheel" ? "\u09B2\u09BE\u0995\u09BF \u099A\u09BE\u0995\u09BE" : ld[a];
    return { t: Km(e), ty: a, label: o, u: t || "", uid: e.uid, a: Le(n), s, note: a === "deposit" ? String(e.note || "") : a === "bonus" ? String(e.note || "").slice(0, 40) : "" };
  }
  async function Qm(e, t) {
    let a = Hm(e), n = a + nr, s = /* @__PURE__ */ new Map(), o = await fe.sql.unsafe(`select id, data from public.docs where collection = 'transactions' and data->>'type' not in (${Wm.map((d) => `'${d}'`).join(",")}, 'game_day') and ${Ue("createdAt")} >= $1 and ${Ue("createdAt")} < $2 order by ${Ue("createdAt")} limit 5000`, [a, n]), r = {}, i = [...new Set(o.map((d) => d.data.uid))].filter(Boolean);
    for (let d = 0; d < i.length; d += 500) (await fe.sql`select id, data->>'username' as u from public.docs where collection = 'users' and id = any(${i.slice(d, d + 500)})`).forEach((u) => {
      r[u.id] = u.u;
    });
    o.forEach((d) => {
      let u = md(d.data, r[d.data.uid]);
      u && s.set(d.id, u);
    });
    let c = 0;
    if (t) for (let d of await t(e)) {
      if (d.c !== "tx" || s.has(d.id)) continue;
      let u = md(d.d || d, d.u);
      u && (s.set(d.id, u), c++);
    }
    return { lines: [...s.values()].sort((d, u) => d.t - u.t), fromArchive: c };
  }
  Ia.adminBookDay = ar({ region: ks, timeoutSeconds: 120 }, async (e) => {
    hn.requireRole(e, sr);
    let t = String((e.data || {}).day || "");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(t)) throw hn.bad("Invalid day.");
    t >= gn(Date.now() - 3 * nr) && await _s().catch(() => null);
    let [a] = await fe.sql`select data from public.docs where path = ${"books/d_" + t}`, n = or().__archive, { lines: s, fromArchive: o } = await Qm(t, n && n.moneyOfDay), [r] = await fe.sql`select min(id) as d from public.docs where collection = 'books' and id like 'd\\_%'`;
    return { day: t, book: tr(a ? a.data : {}), lines: s.slice(0, 3e3), more: s.length > 3e3, count: s.length, fromArchive: o, firstDay: r.d ? r.d.slice(2) : null };
  });
  Ia.__books = { rollup: _s, dayKey: gn, txEffect: pd, upToNow: hd, mergeDocs: wd, add: yn };
});

// src/archive.js
var or = C((ze) => {
  "use strict";
  var An = ve("zlib"), { onCall: xt } = z(), { onSchedule: gd } = ua(), Ee = x(), Ge = ha().helpers, { db: ee, HttpsError: Ea, REGION: lt } = Ee, ie = null;
  try {
    ie = St();
  } catch {
    ie = null;
  }
  var yd = ["bet", "win", "game_bet", "game_win", "game_refund", "game_win_reversal"], Bt = 864e5, bd = 6 * 36e5, ut = (e) => new Date(e + bd).toISOString().slice(0, 10), bn = (e) => Date.parse(e + "T00:00:00Z") - bd, U = (e) => {
    let t = Number(e);
    return Number.isFinite(t) ? t : 0;
  }, $s = (e, t = "createdAt") => {
    let a = e && e[t];
    return a && typeof a == "object" && a.__ts ? a.__ts : typeof a == "number" ? a : 0;
  }, rr = { fetch: (...e) => (Ee.storageFetch || globalThis.fetch)(...e) };
  async function Ns() {
    let e = await ee.doc("settings/archive").get(), t = e.exists ? e.data() : {};
    return {
      enabled: t.enabled !== !1,
      afterDays: Math.max(1, Math.min(30, Math.round(U(t.afterDays) || 1))),
      keepDays: Math.max(1, Math.min(365, Math.round(U(t.keepDays) || 90))),
      moneyDays: Math.max(2, Math.min(90, Math.round(U(t.moneyDays) || 7))),
      moneyKeep: Math.max(0, Math.min(3650, Math.round(U(t.moneyKeep) || 0))),
      backupKeep: Math.max(1, Math.min(30, Math.round(U(t.backupKeep) || 7))),
      backup: t.backup !== !1
    };
  }
  async function Cs(e, t) {
    let a = await Ge.presign("PUT", e, { expires: 300, contentType: "application/gzip" }), n = await rr.fetch(a, { method: "PUT", headers: { "content-type": "application/gzip" }, body: t });
    if (!n.ok) throw new Error("upload failed " + n.status);
    let s = await Ge.headObject(e);
    if (!s.exists || s.size && s.size !== t.length) throw new Error("upload not confirmed");
  }
  async function Ad(e) {
    let t = await rr.fetch(await Ge.presign("GET", e, { expires: 120 }), { method: "GET" });
    if (!t.ok) throw new Ea("unavailable", "\u0986\u09B0\u09CD\u0995\u09BE\u0987\u09AD \u09AB\u09BE\u0987\u09B2 \u09AA\u09A1\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964");
    let a = await t.arrayBuffer();
    return An.gunzipSync(Buffer.from(a)).toString("utf8");
  }
  async function kd(e) {
    let t = {}, a = [...new Set(e)].filter(Boolean);
    for (let n = 0; n < a.length; n += 500)
      (await ie.sql`select id, data->>'username' as u from public.docs where collection = 'users' and id = any(${a.slice(n, n + 500)})`).forEach((o) => {
        t[o.id] = o.u || "";
      });
    return t;
  }
  async function ir(e, t) {
    let a = ee.doc(`archiveDays/${e}`), n = await a.get(), s = n.exists ? n.data() : { day: e, parts: [], rows: 0, ag: 0, bytes: 0 };
    t.money ? (s.money = [...s.money || [], t.key], s.mrows = U(s.mrows) + U(t.rows), s.mbytes = U(s.mbytes) + U(t.bytes)) : (s.parts = [...s.parts || [], t.key], s.rows = U(s.rows) + U(t.rows), s.ag = U(s.ag) + U(t.ag), s.bytes = U(s.bytes) + U(t.bytes)), s.updatedAt = Date.now(), await a.set(s);
  }
  async function ef(e) {
    let t = await ie.sql`select path, id, data from public.docs where collection = 'transactions' and data->>'type' = any(${yd})
    and coalesce((data->'createdAt'->>'__ts')::numeric::bigint, 0) < ${e} order by coalesce((data->'createdAt'->>'__ts')::numeric::bigint, 0) limit 20000`;
    if (!t.length) return 0;
    let a = await kd(t.map((s) => s.data.uid)), n = /* @__PURE__ */ new Map();
    t.forEach((s) => {
      let o = ut($s(s.data) || e - 1);
      n.has(o) || n.set(o, []), n.get(o).push(s);
    });
    for (let [s, o] of n) {
      let r = o.map((l) => {
        let f = l.data;
        return JSON.stringify({ c: "tx", id: l.id, t: $s(f), uid: f.uid, u: a[f.uid] || "", ty: f.type, d: f.direction, a: U(f.amount), b: f.bucket || "main", g: f.note || "", r: f.ref || "" });
      }), i = An.gzipSync(Buffer.from(r.join(`
`) + `
`, "utf8")), c = `archive/rounds/${s}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.jsonl.gz`;
      await Cs(c, i);
      let d = /* @__PURE__ */ new Map();
      o.forEach((l) => {
        let f = l.data, p = String(f.note || "").replace(/ \(free spin\)$| bet cancelled$| win cancelled$/, ""), w = [f.uid, p, f.bucket || "main", f.direction === "out" ? "out" : "in"].join("|"), h = d.get(w) || { uid: f.uid, g: p, b: f.bucket || "main", d: f.direction === "out" ? "out" : "in", a: 0, n: 0 };
        h.a += U(f.amount), /bet$/.test(f.type) && (h.n += 1), d.set(w, h);
      });
      let u = bn(s) + Bt - 1e3, m = [...d.values()].filter((l) => l.a > 0).map((l, f) => {
        let p = `gd_${s.replace(/-/g, "")}_${Date.now().toString(36)}_${f}`;
        return { path: `transactions/${p}`, collection: "transactions", id: p, data: {
          uid: l.uid,
          type: "game_day",
          direction: l.d,
          amount: Math.round(l.a * 100) / 100,
          bucket: l.b,
          note: l.g,
          gameCode: l.g,
          rounds: l.n,
          day: s,
          ref: "day:" + s,
          createdAt: { __ts: u }
        } };
      });
      await ie.sql.begin(async (l) => {
        for (let p = 0; p < m.length; p += 500) {
          let w = m.slice(p, p + 500);
          await l`insert into public.docs (path, collection, id, data) select * from jsonb_to_recordset(${l.json(w)}::jsonb) as x(path text, collection text, id text, data jsonb)`;
        }
        let f = o.map((p) => p.path);
        for (let p = 0; p < f.length; p += 5e3) await l`delete from public.docs where path = any(${f.slice(p, p + 5e3)})`;
      }), await ir(s, { key: c, rows: o.length, bytes: i.length });
    }
    return t.length;
  }
  async function tf(e) {
    let t = await ie.sql`select path, id, data from public.docs where collection = 'agTransactions' and coalesce((data->>'at')::numeric::bigint, 0) < ${e} order by coalesce((data->>'at')::numeric::bigint, 0) limit 20000`;
    if (!t.length) return 0;
    let a = /* @__PURE__ */ new Map();
    t.forEach((n) => {
      let s = ut(U(n.data.at) || e - 1);
      a.has(s) || a.set(s, []), a.get(s).push(n);
    });
    for (let [n, s] of a) {
      let o = An.gzipSync(Buffer.from(s.map((c) => JSON.stringify({ c: "ag", id: c.id, ...c.data })).join(`
`) + `
`, "utf8")), r = `archive/rounds/${n}/${Date.now()}-ag-${Math.random().toString(36).slice(2, 7)}.jsonl.gz`;
      await Cs(r, o);
      let i = s.map((c) => c.path);
      for (let c = 0; c < i.length; c += 5e3) await ie.sql`delete from public.docs where path = any(${i.slice(c, c + 5e3)})`;
      await ir(n, { key: r, ag: s.length, bytes: o.length });
    }
    return t.length;
  }
  async function af(e, t) {
    let a = ut(Date.now() - e * Bt), n = t > 0 ? ut(Date.now() - t * Bt) : "", s = await ee.collection("archiveDays").get(), o = 0;
    for (let r of s.docs) {
      let i = r.data(), c = r.id < a && (i.parts || []).length, d = n && r.id < n && (i.money || []).length;
      if (!(!c && !d)) {
        if (c) {
          for (let u of i.parts || []) await Ge.deleteObject(u);
          i.parts = [], i.rows = 0, i.ag = 0, i.bytes = 0, i.gamePurgedAt = Date.now();
        }
        if (d) {
          for (let u of i.money || []) await Ge.deleteObject(u);
          i.money = [], i.mrows = 0, i.mbytes = 0;
        }
        !(i.parts || []).length && !(i.money || []).length ? await ee.doc(`archiveDays/${r.id}`).delete() : await ee.doc(`archiveDays/${r.id}`).set(i), o++;
      }
    }
    return o;
  }
  var Ts = (e, t) => `select path, id, data from public.docs where collection = '${e}' ${t}`, dt = (e) => `coalesce((data->'${e}'->>'__ts')::numeric::bigint, case when jsonb_typeof(data->'${e}') = 'number' then (data->>'${e}')::numeric::bigint end, 0)`;
  async function nf(e, t) {
    let n = Math.min(e, t), s = yd.map((f) => `'${f}'`).join(","), o = await ie.sql.unsafe(Ts("transactions", `and data->>'type' not in (${s}) and ${dt("createdAt")} < $1 order by ${dt("createdAt")} limit 8000`), [n]), r = await ie.sql.unsafe(Ts("deposits", `and data->>'status' <> 'pending' and ${dt("createdAt")} < $1 and ${dt("reviewedAt")} < $2 order by ${dt("createdAt")} limit 8000`), [n, t]), i = await ie.sql.unsafe(Ts("withdrawals", `and data->>'status' in ('approved','rejected') and ${dt("createdAt")} < $1 and ${dt("reviewedAt")} < $2 order by ${dt("createdAt")} limit 8000`), [n, t]), c = await ie.sql.unsafe(Ts("lotteryTickets", `and ${dt("createdAt")} < $1 and data->>'lotteryId' in (select id from public.docs where collection = 'lotteries' and data->>'status' in ('drawn','cancelled')) order by ${dt("createdAt")} limit 8000`), [n]), d = [...o.map((f) => ["tx", f]), ...r.map((f) => ["dep", f]), ...i.map((f) => ["wd", f]), ...c.map((f) => ["tk", f])];
    if (!d.length) return 0;
    let u = await kd(d.map(([, f]) => f.data.uid)), m = /* @__PURE__ */ new Map();
    d.forEach(([f, p]) => {
      let w = ut($s(p.data) || n - 1);
      m.has(w) || m.set(w, []), m.get(w).push([f, p]);
    });
    let l = Ss().__books;
    for (let [f, p] of m) {
      let w = p.map(([_, y]) => JSON.stringify({ c: _, id: y.id, t: $s(y.data), u: u[y.data.uid] || y.data.username || "", d: y.data })), h = An.gzipSync(Buffer.from(w.join(`
`) + `
`, "utf8")), g = `archive/money/${f}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.jsonl.gz`;
      await Cs(g, h);
      let T = /* @__PURE__ */ new Map();
      p.forEach(([_, y]) => {
        if (_ !== "tx" || !y.data.uid) return;
        let A = y.data, k = ["main", "winning", "referral", "commission"].includes(A.bucket) ? A.bucket : "main", N = "userBooks/" + A.uid;
        T.has(N) || T.set(N, { carry: {} });
        let F = T.get(N).carry;
        F[k] = Math.round((U(F[k]) + U(A.amount) * (A.direction === "out" ? -1 : 1)) * 100) / 100;
      }), await ie.sql.begin(async (_) => {
        await l.mergeDocs(_, T);
        let y = p.map(([, A]) => A.path);
        for (let A = 0; A < y.length; A += 5e3) await _`delete from public.docs where path = any(${y.slice(A, A + 5e3)})`;
      }), await ir(f, { key: g, rows: p.length, bytes: h.length, money: !0 });
    }
    return d.length;
  }
  async function cr(e) {
    if (!Ge.configured()) return [];
    let t = await ee.doc(`archiveDays/${e}`).get();
    if (!t.exists) return [];
    let a = [];
    for (let n of t.data().money || []) {
      let s = await Ad(n);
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
  async function dr(e) {
    let t = ee.doc("archiveMeta/backup");
    if (!Ge.configured())
      return await t.set({ lastRun: Date.now(), ok: !1, error: "storage", by: e }, { merge: !0 }), { ok: !1, error: "storage" };
    let a = await Ns();
    if (e === "auto" && !a.backup) return { ok: !1, error: "off" };
    let n = ut(Date.now()), s = Date.now();
    try {
      let o = An.createGzip({ level: 6 }), r = [];
      o.on("data", (p) => r.push(p));
      let i = new Promise((p, w) => {
        o.on("end", p), o.on("error", w);
      }), c = "", d = 0;
      for (; ; ) {
        let p = await ie.sql`select path, collection, id, data from public.docs where path > ${c} order by path limit 5000`;
        if (!p.length || (o.write(p.map((w) => JSON.stringify(w)).join(`
`) + `
`) || await new Promise((w) => o.once("drain", w)), d += p.length, c = p[p.length - 1].path, p.length < 5e3)) break;
      }
      o.end(), await i;
      let u = Buffer.concat(r), m = `backup/full/${n}-${Date.now().toString(36)}.jsonl.gz`;
      await Cs(m, u), await ee.doc(`backups/${n}`).set({ day: n, key: m, rows: d, bytes: u.length, at: Date.now(), by: e, ms: Date.now() - s });
      let l = (await ee.collection("backups").get()).docs.map((p) => ({ id: p.id, ...p.data() })).sort((p, w) => p.id < w.id ? 1 : -1);
      for (let p of l.slice(a.backupKeep))
        await Ge.deleteObject(p.key).catch(() => null), await ee.doc(`backups/${p.id}`).delete();
      let f = { ok: !0, lastRun: Date.now(), rows: d, bytes: u.length, by: e, error: "" };
      return await t.set(f, { merge: !0 }), f;
    } catch (o) {
      let r = { ok: !1, lastRun: Date.now(), error: String(o && o.message || o).slice(0, 200), by: e };
      return await t.set(r, { merge: !0 }), r;
    }
  }
  async function ur(e) {
    let t = ee.doc("archiveMeta/state");
    if (!Ge.configured())
      return await t.set({ lastRun: Date.now(), ok: !1, error: "storage", by: e }, { merge: !0 }), { ok: !1, error: "storage" };
    if (!ie || !ie.sql) return { ok: !1, error: "db" };
    let a = await Ns();
    if (e === "auto" && !a.enabled) return { ok: !1, error: "off" };
    let n = bn(ut(Date.now())), s = 0, o = 0, r = 0, i = 0, c = "", d = Date.now();
    try {
      let m = Ss().__books;
      await m.rollup();
      let l = await m.upToNow(), f = Math.min(n - (a.afterDays - 1) * Bt, l), p = n - Math.max(3, a.afterDays) * Bt, w = n - (a.moneyDays - 1) * Bt;
      for (let h = 0; h < 40 && Date.now() - d < 9e4; h++) {
        let g = await ef(f);
        if (s += g, g < 2e4) break;
      }
      for (let h = 0; h < 20 && Date.now() - d < 12e4; h++) {
        let g = await nf(w, l);
        if (r += g, g < 8e3) break;
      }
      for (let h = 0; h < 20 && Date.now() - d < 14e4; h++) {
        let g = await tf(p);
        if (o += g, g < 2e4) break;
      }
      i = await af(a.keepDays, a.moneyKeep);
    } catch (m) {
      c = String(m && m.message || m).slice(0, 200);
    }
    let u = { ok: !c, rounds: s, ag: o, money: r, purged: i, error: c, lastRun: Date.now(), by: e };
    return await t.set(u, { merge: !0 }), u;
  }
  ze.archiveTick = gd({ region: lt, schedule: "0 3 * * *", timeZone: "Asia/Dhaka", timeoutSeconds: 300 }, async () => {
    await ur("auto");
  });
  ze.adminArchiveRun = xt({ region: lt, timeoutSeconds: 300 }, async (e) => {
    let t = Ee.requireRole(e, ["super", "finance"]);
    return ur(t);
  });
  ze.adminArchiveStatus = xt({ region: lt }, async (e) => {
    Ee.requireRole(e, ["super", "finance"]);
    let [t, a, n] = await Promise.all([Ns(), ee.doc("archiveMeta/state").get(), ee.collection("archiveDays").get()]), s = null;
    if (ie && ie.sql)
      try {
        let [o] = await ie.sql`select pg_database_size(current_database())::bigint as b`, r = await ie.sql`select collection, count(*)::int as n from public.docs where collection in ('transactions','agTransactions','notifications','auditLogs','loginEvents','deposits','withdrawals','users') group by collection`;
        s = { bytes: Number(o.b), counts: Object.fromEntries(r.map((i) => [i.collection, i.n])) };
      } catch {
        s = null;
      }
    return {
      configured: Ge.configured(),
      cfg: t,
      state: a.exists ? a.data() : null,
      db: s,
      backup: (await ee.doc("archiveMeta/backup").get()).data() || null,
      days: n.docs.map((o) => ({
        day: o.id,
        rows: U(o.data().rows),
        ag: U(o.data().ag),
        bytes: U(o.data().bytes) + U(o.data().mbytes),
        parts: (o.data().parts || []).length,
        mrows: U(o.data().mrows),
        mparts: (o.data().money || []).length
      })).sort((o, r) => o.day < r.day ? 1 : -1)
    };
  });
  ze.adminArchiveDay = xt({ region: lt, timeoutSeconds: 120 }, async (e) => {
    Ee.requireRole(e, ["super", "finance", "support"]);
    let t = e.data || {}, a = String(t.day || "");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(a)) throw Ee.bad("Invalid day.");
    let n = await ee.doc(`archiveDays/${a}`).get();
    if (!n.exists) throw new Ea("not-found", "\u098F\u0987 \u09A6\u09BF\u09A8\u09C7\u09B0 \u0986\u09B0\u09CD\u0995\u09BE\u0987\u09AD \u09A8\u09C7\u0987\u0964");
    let s = String(t.q || "").trim().toLowerCase().slice(0, 60), o = String(t.game || "").slice(0, 120), r = 3e3, i = [], c = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Map(), u = 0, m = 0, l = 0, f = /* @__PURE__ */ new Set();
    for (let p of n.data().parts || []) {
      if (/-ag-/.test(p)) continue;
      let w = await Ad(p);
      for (let h of w.split(`
`)) {
        if (!h) continue;
        let g;
        try {
          g = JSON.parse(h);
        } catch {
          continue;
        }
        if (g.c !== "tx" || (d.set(g.g, (d.get(g.g) || 0) + 1), o && g.g !== o) || s && !(String(g.u).toLowerCase().includes(s) || String(g.uid).toLowerCase().startsWith(s) || String(g.g).toLowerCase().includes(s))) continue;
        u++, f.add(g.uid), g.d === "out" ? m += g.a : l += g.a;
        let T = g.uid + "|" + g.g, _ = c.get(T) || { u: g.u || g.uid.slice(0, 8), uid: g.uid, g: g.g, n: 0, bet: 0, win: 0 };
        /bet$/.test(g.ty) && _.n++, g.d === "out" ? _.bet += g.a : _.win += g.a, c.set(T, _), i.length < r && i.push({ t: g.t, u: g.u, uid: g.uid, g: g.g, ty: g.ty, d: g.d, a: g.a, b: g.b });
      }
    }
    return i.sort((p, w) => p.t - w.t), {
      day: a,
      total: u,
      players: f.size,
      bet: Math.round(m * 100) / 100,
      win: Math.round(l * 100) / 100,
      truncated: u > i.length,
      rows: i,
      groups: [...c.values()].sort((p, w) => w.bet - p.bet).slice(0, 200),
      games: [...d.entries()].sort((p, w) => w[1] - p[1]).slice(0, 60).map(([p, w]) => ({ g: p, n: w }))
    };
  });
  ze.adminArchiveDownload = xt({ region: lt }, async (e) => {
    Ee.requireRole(e, ["super", "finance"]);
    let t = String((e.data || {}).day || ""), a = await ee.doc(`archiveDays/${t}`).get();
    if (!a.exists) throw new Ea("not-found", "\u098F\u0987 \u09A6\u09BF\u09A8\u09C7\u09B0 \u0986\u09B0\u09CD\u0995\u09BE\u0987\u09AD \u09A8\u09C7\u0987\u0964");
    return { files: await Promise.all((a.data().parts || []).map(async (n) => ({ name: n.split("/").pop(), url: await Ge.presign("GET", n, { expires: 300 }) }))) };
  });
  ze.backupTick = gd({ region: lt, schedule: "30 2 * * *", timeZone: "Asia/Dhaka", timeoutSeconds: 300 }, async () => {
    await dr("auto");
  });
  ze.adminBackups = xt({ region: lt, timeoutSeconds: 300 }, async (e) => {
    let t = Ee.requireRole(e, ["super", "finance"]), a = e.data || {};
    if (a.run) {
      if (e.auth.token.role !== "super") throw new Ea("permission-denied", "\u09B6\u09C1\u09A7\u09C1 Super Admin \u098F\u0996\u09A8\u0987 \u09AC\u09CD\u09AF\u09BE\u0995\u0986\u09AA \u099A\u09BE\u09B2\u09BE\u09A4\u09C7 \u09AA\u09BE\u09B0\u09AC\u09C7\u0964");
      await dr(t);
    }
    if (a.download) {
      let o = await ee.doc(`backups/${String(a.download).slice(0, 12)}`).get();
      if (!o.exists) throw new Ea("not-found", "\u098F\u0987 \u09AC\u09CD\u09AF\u09BE\u0995\u0986\u09AA \u09A8\u09C7\u0987\u0964");
      return Ee.audit(null, t, "backup_download", { day: o.id }), { url: await Ge.presign("GET", o.data().key, { expires: 300 }) };
    }
    let n = (await ee.collection("backups").get()).docs.map((o) => ({ day: o.id, rows: U(o.data().rows), bytes: U(o.data().bytes), at: U(o.data().at), by: o.data().by || "" })).sort((o, r) => o.day < r.day ? 1 : -1), s = await ee.doc("archiveMeta/backup").get();
    return { configured: Ge.configured(), list: n, state: s.exists ? s.data() : null, cfg: await Ns() };
  });
  ze.adminArchiveSearch = xt({ region: lt, timeoutSeconds: 120 }, async (e) => {
    Ee.requireRole(e, ["super", "finance", "support"]);
    let t = e.data || {}, a = String(t.q || "").trim().toLowerCase().slice(0, 60);
    if (a.length < 3) throw Ee.bad("\u0985\u09A8\u09CD\u09A4\u09A4 \u09E9\u099F\u09BE \u0985\u0995\u09CD\u09B7\u09B0 \u09B2\u09BF\u0996\u09C1\u09A8\u0964");
    let n = /^\d{4}-\d{2}-\d{2}$/, s = n.test(t.to || "") ? t.to : ut(Date.now()), o = n.test(t.from || "") ? t.from : ut(bn(s) - 30 * Bt);
    if (bn(s) - bn(o) > 62 * Bt) throw Ee.bad("\u098F\u0995\u09AC\u09BE\u09B0\u09C7 \u09B8\u09B0\u09CD\u09AC\u09CB\u099A\u09CD\u099A \u09EC\u09E8 \u09A6\u09BF\u09A8 \u0996\u09CB\u0981\u099C\u09BE \u09AF\u09BE\u09AF\u09BC\u0964");
    let r = (await ee.collection("archiveDays").get()).docs.filter((d) => d.id >= o && d.id <= s && (d.data().money || []).length).map((d) => d.id).sort().reverse(), i = [], c = 0;
    for (let d of r) {
      for (let u of await cr(d)) {
        c++;
        let m = u.d || {};
        if ([u.u, m.uid, m.username, m.trxId, m.accountNumber, m.senderNumber, m.holderName, m.note, m.ref, u.id].map((f) => String(f || "").toLowerCase()).some((f) => f.includes(a)) && (i.push({ day: d, c: u.c, id: u.id, t: u.t, u: u.u, uid: m.uid, type: m.type || "", status: m.status || "", amount: U(m.amount), net: U(m.net), method: m.methodName || "", trxId: m.trxId || "", account: m.accountNumber || "", direction: m.direction || "", note: String(m.note || "").slice(0, 80), number: m.number }), i.length >= 300))
          break;
      }
      if (i.length >= 300) break;
    }
    return { q: a, from: o, to: s, days: r.length, scanned: c, hits: i };
  });
  ze.myOldMonths = xt({ region: lt }, async (e) => {
    Ee.authUid(e);
    let t = (await ee.collection("archiveDays").get()).docs.filter((a) => (a.data().money || []).length).map((a) => a.id.slice(0, 7));
    return { months: [...new Set(t)].sort().reverse() };
  });
  var vs = /* @__PURE__ */ new Map();
  ze.myOldHistory = xt({ region: lt, timeoutSeconds: 120 }, async (e) => {
    let t = Ee.authUid(e), a = String((e.data || {}).month || "");
    if (!/^\d{4}-\d{2}$/.test(a)) throw Ee.bad("Invalid month.");
    let n = Date.now(), o = (vs.get(t) || []).filter((u) => n - u < 36e5);
    if (o.length >= 20) throw new Ea("resource-exhausted", "\u098F\u0995\u099F\u09C1 \u09AA\u09B0\u09C7 \u0986\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09C1\u09A8\u0964");
    o.push(n), vs.set(t, o), vs.size > 5e3 && vs.clear();
    let r = await ee.doc("settings/content").get(), i = r.exists && r.data().features && r.data().features.histgames === !0, c = (await ee.collection("archiveDays").get()).docs.filter((u) => u.id.startsWith(a) && (u.data().money || []).length).map((u) => u.id).sort(), d = [];
    for (let u of c) for (let m of await cr(u)) {
      let l = m.d || {};
      if (l.uid === t)
        if (m.c === "tx") {
          if (!i && l.type === "game_day") continue;
          d.push({ k: "tx", id: m.id, t: m.t, type: l.type, direction: l.direction, amount: U(l.amount), bucket: l.bucket || "main", note: String(l.note || "").slice(0, 80) });
        } else m.c === "dep" ? d.push({ k: "dep", id: m.id, t: m.t, amount: U(l.amount), status: l.status, method: l.methodName || "", trxId: l.trxId || "" }) : m.c === "wd" ? d.push({ k: "wd", id: m.id, t: m.t, amount: U(l.amount), net: U(l.net), status: l.status, method: l.methodName || "", account: String(l.accountNumber || "").replace(/^(.{3}).*(.{3})$/, "$1\u2022\u2022\u2022$2") }) : m.c === "tk" && d.push({ k: "tk", id: m.id, t: m.t, number: l.number, won: !!l.won, lottery: l.lotteryTitle || "" });
    }
    return d.sort((u, m) => m.t - u.t), { month: a, items: d.slice(0, 2e3), more: d.length > 2e3 };
  });
  ze.__archive = { runArchive: ur, runBackup: dr, moneyOfDay: cr, net: rr, dayKey: ut };
});

// src/v43.js
var Nd = C((_n, $d) => {
  "use strict";
  var { onCall: Is } = z(), Se = x(), { db: kt, FieldValue: sf, HttpsError: kn, REGION: Es } = Se, mt = (e) => {
    let t = Number(e);
    return Number.isFinite(t) ? t : 0;
  }, lr = (e, t, a, n) => {
    let s = Math.round(Number(e));
    return Number.isFinite(s) ? Math.min(a, Math.max(t, s)) : n;
  }, _d = (e) => new Date(e + 6 * 36e5).toISOString().slice(0, 10);
  _n.lotterySeen = Is({ region: Es }, async (e) => {
    let t = Se.authUid(e), a = Se.str((e.data || {}).lotteryId, { max: 80, label: "Lottery" });
    if (!/^[A-Za-z0-9_-]+$/.test(a)) throw Se.bad("Invalid lottery.");
    let n = await kt.doc(`lotteries/${a}`).get();
    if (!n.exists || !["drawn", "cancelled"].includes(n.data().status)) return { ok: !0, counted: !1 };
    try {
      await kt.doc(`lotSeen/${t}_${a}`).create({ uid: t, lotteryId: a, seenAt: sf.serverTimestamp() });
    } catch (s) {
      if (!(s.code === 6 || /ALREADY_EXISTS/i.test(String(s.message || s)))) throw s;
    }
    return { ok: !0, counted: !0 };
  });
  function Sd(e) {
    e = e && typeof e == "object" ? e : {};
    let t = (Array.isArray(e.prizes) ? e.prizes : []).slice(0, 12).map((a) => ({
      label: String(a && a.label || "").slice(0, 14),
      amount: Math.round(mt(a && a.amount)),
      weight: Math.round(mt(a && a.weight))
    })).filter((a) => a.amount >= 0 && a.amount <= 1e5 && a.weight >= 1 && a.weight <= 1e5);
    return {
      enabled: e.enabled === !0 && t.length >= 2,
      dailyFree: lr(e.dailyFree, 0, 5, 1),
      perReferral: lr(e.perReferral, 0, 5, 1),
      maxExtraPerDay: lr(e.maxExtraPerDay, 0, 20, 3),
      prizes: t
    };
  }
  async function Td() {
    let e = await kt.doc("settings/wheel").get();
    return Sd(e.exists ? e.data() : {});
  }
  async function vd(e) {
    let t = await kt.collection("referrals").where("referrerUid", "==", e).count().get();
    return mt(t.data().count);
  }
  function mr(e, t, a, n) {
    let s = _d(n), o = t.day === s, r = o ? mt(t.freeUsed) : 0, i = o ? mt(t.extraToday) : 0, c = Math.max(0, e.dailyFree - r), d = Math.max(0, a * e.perReferral - mt(t.extraUsed)), u = Math.min(d, Math.max(0, e.maxExtraPerDay - i));
    return { today: s, same: o, freeUsed: r, extraToday: i, freeLeft: c, extraLeft: u, spinsLeft: c + u };
  }
  function of(e) {
    let t = e.reduce((r, i) => r + i.weight, 0), a = globalThis.crypto && globalThis.crypto.getRandomValues ? globalThis.crypto : ve("node:crypto").webcrypto, n = new Uint32Array(1), s = Math.floor(4294967296 / t) * t, o;
    do
      a.getRandomValues(n), o = n[0];
    while (o >= s);
    o = o % t + 1;
    for (let r = 0; r < e.length; r++)
      if (o -= e[r].weight, o <= 0) return r;
    return e.length - 1;
  }
  _n.wheelState = Is({ region: Es }, async (e) => {
    let t = Se.authUid(e), [a, n, s] = await Promise.all([Td(), kt.doc(`users/${t}/private/wheel`).get(), vd(t)]), o = mr(a, n.exists ? n.data() : {}, s, Date.now());
    return {
      enabled: a.enabled,
      prizes: a.prizes.map((r) => ({ label: r.label, amount: r.amount })),
      dailyFree: a.dailyFree,
      perReferral: a.perReferral,
      freeLeft: o.freeLeft,
      extraLeft: o.extraLeft,
      spinsLeft: o.spinsLeft,
      history: (n.exists && n.data().history || []).slice(0, 5)
    };
  });
  _n.wheelSpin = Is({ region: Es }, async (e) => {
    await Ft().requireFeature("wheel");
    let t = Se.requireVerified(e), [a, n] = await Promise.all([vd(t), Td()]), s = null;
    return await kt.runTransaction(async (o) => {
      let r = Date.now(), [i, c] = await Promise.all([o.get(kt.doc(`users/${t}`)), o.get(kt.doc(`users/${t}/private/wheel`))]);
      if (!n.enabled) throw new kn("failed-precondition", "\u09B2\u09BE\u0995\u09BF \u099A\u09BE\u0995\u09BE \u098F\u0996\u09A8 \u09AC\u09A8\u09CD\u09A7 \u0986\u099B\u09C7\u0964");
      Se.assertActive(i.data());
      let d = i.data().rg && i.data().rg.excludedUntil;
      if ((d && d.toMillis ? d.toMillis() : mt(d)) > r) throw new kn("failed-precondition", "\u0986\u09AA\u09A8\u09BF \u09AC\u09BF\u09B0\u09A4\u09BF\u09A4\u09C7 \u0986\u099B\u09C7\u09A8, \u098F\u0996\u09A8 \u099A\u09BE\u0995\u09BE \u0998\u09CB\u09B0\u09BE\u09A8\u09CB \u09AF\u09BE\u09AC\u09C7 \u09A8\u09BE\u0964");
      let m = c.exists ? c.data() : {}, l = mr(n, m, a, r);
      if (l.spinsLeft <= 0) throw new kn("failed-precondition", "\u0986\u099C\u0995\u09C7\u09B0 \u09B8\u09CD\u09AA\u09BF\u09A8 \u09B6\u09C7\u09B7\u0964 \u0995\u09BE\u09B2 \u0986\u09AC\u09BE\u09B0 \u0986\u09B8\u09C1\u09A8, \u09AC\u09BE \u09AC\u09A8\u09CD\u09A7\u09C1 \u0986\u09A8\u09B2\u09C7 \u09AC\u09BE\u09A1\u09BC\u09A4\u09BF \u09B8\u09CD\u09AA\u09BF\u09A8 \u09AA\u09BE\u09AC\u09C7\u09A8\u0964");
      let f = l.freeLeft > 0, p = of(n.prizes), w = n.prizes[p], h = Se.round2(w.amount);
      h > 0 && (Se.applyDelta(o, i.ref, { main: h }), Se.ledger(o, { uid: t, type: "bonus", direction: "in", amount: h, bucket: "main", note: "\u09B2\u09BE\u0995\u09BF \u099A\u09BE\u0995\u09BE", ref: "wheel" }), Se.bumpStats(o, { bonusPaid: h, wheelPaid: h })), Se.bumpStats(o, { wheelSpins: 1 });
      let g = [{ at: r, amount: h, label: w.label }].concat(Array.isArray(m.history) ? m.history : []).slice(0, 10);
      o.set(c.ref, {
        day: l.today,
        freeUsed: l.freeUsed + (f ? 1 : 0),
        extraToday: l.extraToday + (f ? 0 : 1),
        extraUsed: mt(m.extraUsed) + (f ? 0 : 1),
        spins: mt(m.spins) + 1,
        won: Se.round2(mt(m.won) + h),
        history: g,
        updatedAt: r
      }, { merge: !0 }), s = { index: p, amount: h, label: w.label, spinsLeft: l.spinsLeft - 1, usedFree: f };
    }), { ok: !0, ...s };
  });
  _n.profilePhotoSet = Is({ region: Es }, async (e) => {
    let t = Se.authUid(e), a = (e.data || {}).key, n = ha().helpers, s = kt.doc(`users/${t}`), o = await s.get();
    if (!o.exists) throw new kn("not-found", "User profile not found.");
    let r = o.data().photoKey || "";
    if (a === "" || a === null)
      return await s.update({ photoKey: "", photoAt: Date.now() }), r && await n.deleteObject(r), { ok: !0, photoKey: "" };
    if (!n.safeKey(a) || !a.startsWith(`avatars/${t}/`)) throw Se.bad("Invalid picture.");
    let i = await n.headObject(a);
    if (!i.exists) throw new kn("failed-precondition", "\u099B\u09AC\u09BF \u0986\u09AA\u09B2\u09CB\u09A1 \u09AA\u09BE\u0993\u09AF\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF, \u0986\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09C1\u09A8\u0964");
    if (!["image/jpeg", "image/png", "image/webp"].includes(String(i.contentType).split(";")[0]) || i.size > n.AVATAR_MAX)
      throw await n.deleteObject(a), Se.bad("\u099B\u09AC\u09BF JPG/PNG/WEBP \u09B9\u09A4\u09C7 \u09B9\u09AC\u09C7, \u09EC\u09E6\u09E6 KB-\u098F\u09B0 \u0995\u09AE\u0964");
    return await s.update({ photoKey: a, photoAt: Date.now() }), r && r !== a && await n.deleteObject(r), { ok: !0, photoKey: a };
  });
  $d.exports.__v43 = { cleanWheel: Sd, left: mr, dayKey: _d };
});

// src/v48.js
var Md = C((Dd) => {
  "use strict";
  var { onCall: rf } = z(), Ed = x(), { db: Cd, REGION: cf } = Ed, Id = (e) => {
    let t = e.slice().sort((a, n) => a - n);
    return { min: t[0], mid: t[Math.floor(t.length / 2)], max: t[t.length - 1] };
  }, Ds = (e) => {
    try {
      return typeof process < "u" && process.env && process.env[e] || typeof Deno < "u" && Deno.env && Deno.env.get(e) || null;
    } catch {
      return null;
    }
  };
  Dd.adminSpeedProbe = rf({ region: cf, timeoutSeconds: 30 }, async (e) => {
    Ed.requireRole(e, ["super"]);
    let t = Date.now(), a = Cd.doc("settings/site"), n = [], s = [];
    for (let o = 0; o < 5; o++) {
      let r = Date.now();
      await a.get(), n.push(Date.now() - r);
    }
    for (let o = 0; o < 4; o++) {
      let r = Date.now();
      await Cd.runTransaction(async (i) => {
        await i.get(a);
      }), s.push(Date.now() - r);
    }
    return {
      read: Id(n),
      tx: Id(s),
      totalMs: Date.now() - t,
      at: Date.now(),
      region: Ds("SB_REGION") || Ds("DENO_REGION") || Ds("FUNCTION_REGION") || Ds("FLY_REGION") || null
    };
  });
});

// src/index.js
var ro = C((Pe) => {
  "use strict";
  Object.assign(
    Pe,
    vi(),
    qi(),
    Hi(),
    Ji(),
    Qi(),
    tc(),
    Ho(),
    qc(),
    zc(),
    Xc(),
    Qc(),
    ha(),
    od(),
    ao(),
    or(),
    Ss(),
    $t(),
    ja(),
    Vs(),
    Nd(),
    Md(),
    er()
  );
  delete Pe.ensureUserDoc;
  delete Pe.LOBBY;
  delete Pe.forceLogoutOne;
  delete Pe.helpers;
  delete Pe.__net;
  delete Pe.__archive;
  delete Pe.__books;
  delete Pe.__ctl;
  delete Pe.__tga;
  delete Pe.__faq;
  delete Pe.__v43;
  delete Pe.__v50;
});

// supa/handler.js
var Bd = C((fp, Pd) => {
  "use strict";
  var J = St(), { HttpsError: pr } = z(), df = {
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
  }, uf = (e) => String(e).toUpperCase().replace(/-/g, "_"), lf = null, Da = () => lf ||= ro();
  function Rd(e) {
    return {
      "access-control-allow-origin": J.env.ALLOWED_ORIGIN || "*",
      "access-control-allow-headers": "authorization, apikey, content-type, x-client-info, x-supabase-api-version",
      "access-control-allow-methods": "POST, GET, OPTIONS",
      "access-control-max-age": "86400",
      vary: "origin",
      ...e
    };
  }
  var Fe = (e, t, a) => ({ status: e, headers: Rd({ "content-type": "application/json", "cache-control": "no-store", ...a || {} }), body: JSON.stringify(t) }), mf = (e) => e instanceof pr || e && e.name === "HttpsError" ? Fe(df[e.code] || 500, { error: { status: uf(e.code), code: e.code, message: e.message, details: e.details === void 0 ? null : e.details } }) : (console.error("unhandled", e && e.stack || e), Fe(500, { error: { status: "INTERNAL", code: "internal", message: "Something went wrong on the server. Please try again.", details: null } }));
  function ff(e) {
    try {
      let t = String(e).split(".");
      return t.length !== 3 ? {} : JSON.parse(Buffer.from(t[1].replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8")) || {};
    } catch {
      return {};
    }
  }
  var Ms = J.tokenCache = /* @__PURE__ */ new Map();
  J.checkToken = (e) => Od(e);
  async function Od(e) {
    if (J.verifyToken) return J.verifyToken(e);
    let t = Ms.get(e);
    if (t && t.exp > Date.now()) return t.user;
    let a = String(J.env.SUPABASE_URL || "").replace(/\/$/, "") + "/auth/v1/user", n = await J.fetch(a, { headers: { apikey: J.env.SUPABASE_ANON_KEY || J.env.SUPABASE_SERVICE_ROLE_KEY || "", authorization: "Bearer " + e } });
    if (!n.ok) return null;
    let s = await n.json();
    if (!s || !s.id) return null;
    let o = ff(e), r = {
      uid: s.id,
      email: s.email || "",
      confirmed: !!s.email_confirmed_at,
      app: s.app_metadata || {},
      lastSignIn: s.last_sign_in_at,
      sid: o.session_id || "",
      amr: Array.isArray(o.amr) ? o.amr.map((i) => i && i.method || String(i)) : [],
      iat: Number(o.iat) || 0
    };
    return Ms.set(e, { user: r, exp: Date.now() + (Number(J.env.TOKEN_CACHE_MS) >= 0 && J.env.TOKEN_CACHE_MS !== void 0 && J.env.TOKEN_CACHE_MS !== "" ? Number(J.env.TOKEN_CACHE_MS) : 3e3) }), Ms.size > 500 && Ms.clear(), r;
  }
  var pf = (e) => e && {
    uid: e.uid,
    token: { uid: e.uid, email: e.email, email_verified: e.confirmed || !J.requireVerified(), admin: e.app.admin === !0, role: e.app.role || null, lim: Array.isArray(e.app.lim) ? e.app.lim : null, session_id: e.sid || "", amr: e.amr || [], iat: e.iat || 0, auth_time: e.lastSignIn ? Math.floor(Date.parse(e.lastSignIn) / 1e3) : void 0 }
  }, Rs = (e) => e == null ? Buffer.alloc(0) : Buffer.from(e), Ud = (e) => {
    let t = {};
    for (let [a, n] of Object.entries(e || {})) t[String(a).toLowerCase()] = n;
    return t;
  }, fr = (e, t) => {
    if (e = String(e || ""), t = String(t || ""), !e || !t || e.length !== t.length) return !1;
    let a = 0;
    for (let n = 0; n < e.length; n++) a |= e.charCodeAt(n) ^ t.charCodeAt(n);
    return a === 0;
  }, Os = J.rateLimit = J.rateLimit || /* @__PURE__ */ new Map(), wf = /* @__PURE__ */ new Set(["submitDeposit", "depositPick", "requestWithdraw", "supportSend", "claimBonus", "claimCheckin", "completeRegistration", "wdCardChange", "wdCardDelete", "wdCardDefault", "buyLotteryTickets", "claimRefMilestone", "myOldHistory", "revokeMySessions", "adEvent", "staffCodeVerify"]);
  function hf(e, t) {
    let a = wf.has(t), n = Number(a ? J.env.RATE_STRICT || 40 : J.env.RATE_ALL || 900);
    if (!(n > 0) || !e) return !1;
    let s = Date.now(), o = e + "|" + (a ? t : "*"), r = Os.get(o);
    return (!r || s - r.t > 6e4) && (r = { t: s, n: 0 }, Os.set(o, r)), Os.size > 2e4 && Os.clear(), ++r.n > n ? (r.n === n + 1 && console.warn("rate-limited", o), !0) : !1;
  }
  async function gf(e) {
    let t = Ud(e.headers), a = String(e.method || "GET").toUpperCase();
    if (a === "OPTIONS") return { status: 204, headers: Rd(), body: "" };
    let s = new URL(e.url, "http://x").pathname, o = s.indexOf("/api/");
    o >= 0 ? s = s.slice(o + 4) : s.endsWith("/api") && (s = "/"), s = s.replace(/\/+$/, "") || "/";
    try {
      if (s === "/health") return Fe(200, { ok: !0, time: Date.now() });
      if (s === "/agw" || s.startsWith("/agw/")) {
        let p = Da().agCallback, w = { status: 200, headers: {}, body: "" }, h = { status(g) {
          return w.status = g, h;
        }, set(g) {
          return Object.assign(w.headers, g), h;
        }, send(g) {
          return w.body = g, h;
        } };
        return await p({ method: a, path: s, url: s, headers: t, rawBody: Rs(e.body), ip: t["x-forwarded-for"] ? String(t["x-forwarded-for"]).split(",")[0].trim() : "" }, h), { status: w.status, headers: { "cache-control": "no-store", ...w.headers }, body: typeof w.body == "string" ? w.body : JSON.stringify(w.body) };
      }
      if (s === "/tg") {
        if (!J.env.TELEGRAM_WEBHOOK_SECRET || !fr(t["x-telegram-bot-api-secret-token"], J.env.TELEGRAM_WEBHOOK_SECRET)) return Fe(401, { ok: !1 });
        let p = null;
        try {
          p = JSON.parse(Rs(e.body).toString("utf8") || "{}");
        } catch {
          p = null;
        }
        try {
          await Da().telegramHook(p);
        } catch {
        }
        return Fe(200, { ok: !0 });
      }
      if (s === "/tgadmin") {
        if (!J.env.TELEGRAM_ADMIN_WEBHOOK_SECRET || !fr(t["x-telegram-bot-api-secret-token"], J.env.TELEGRAM_ADMIN_WEBHOOK_SECRET)) return Fe(401, { ok: !1 });
        let p = null;
        try {
          p = JSON.parse(Rs(e.body).toString("utf8") || "{}");
        } catch {
          p = null;
        }
        try {
          await Da().tgadminHook(p);
        } catch (w) {
          console.error("tgadmin", w && w.message);
        }
        return Fe(200, { ok: !0 });
      }
      if (s.startsWith("/_cron/")) {
        if (!J.env.CRON_SECRET || !fr(t["x-cron-secret"], J.env.CRON_SECRET)) return Fe(401, { error: { code: "unauthenticated", message: "bad secret" } });
        let p = Da()[s.slice(7)];
        return !p || p.__kind !== "schedule" ? Fe(404, { error: { code: "not-found", message: "unknown job" } }) : (await p(), Fe(200, { ok: !0 }));
      }
      if (a !== "POST") return Fe(405, { error: { code: "invalid-argument", message: "POST only" } });
      let r = s.slice(1), i = Da()[r];
      if (!i || i.__kind !== "call") return Fe(404, { error: { status: "NOT_FOUND", code: "not-found", message: "Unknown function." } });
      let c = null, d = /^Bearer\s+(.+)$/i.exec(t.authorization || "");
      if (d) {
        let p = await Od(d[1]).catch(() => null);
        p && (c = pf(p));
      }
      let u = {}, m = Rs(e.body).toString("utf8");
      if (m)
        try {
          let p = JSON.parse(m);
          u = p && p.data !== void 0 ? p.data : p;
        } catch {
          throw new pr("invalid-argument", "Bad JSON.");
        }
      let l = t["x-forwarded-for"] ? String(t["x-forwarded-for"]).split(",")[0].trim() : t["cf-connecting-ip"] || "";
      if (c && hf("u:" + c.uid, r)) throw new pr("resource-exhausted", "\u0985\u09A8\u09C7\u0995 \u09AC\u09C7\u09B6\u09BF \u0985\u09A8\u09C1\u09B0\u09CB\u09A7 \u2014 \u098F\u0995 \u09AE\u09BF\u09A8\u09BF\u099F \u09AA\u09B0\u09C7 \u0986\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09C1\u09A8\u0964");
      c && c.token.admin === !0 && await Da().__code.gate(c, r);
      let f = await i({ data: u, auth: c, fn: r, rawRequest: { headers: t, ip: l } });
      return Fe(200, { result: f === void 0 ? null : f });
    } catch (r) {
      return mf(r);
    }
  }
  function Ld(e) {
    let t = String(J.env.ALLOWED_ORIGIN || "").split(",").map((n) => n.trim().replace(/\/+$/, "")).filter(Boolean);
    if (!t.length || t.includes("*")) return "*";
    let a = String(e || "").replace(/\/+$/, "");
    return t.includes(a) ? a : t[0];
  }
  async function yf(e) {
    let t = await gf(e), a = t.headers || (t.headers = {});
    return "access-control-allow-origin" in a && (a["access-control-allow-origin"] = Ld(Ud(e.headers).origin)), t;
  }
  Pd.exports = { handle: yf, pickOrigin: Ld };
});

// supa/entry-deno.mjs
var jd = Ar(St(), 1), qd = Ar(Bd(), 1);
import bf from "npm:postgres@3.4.4";
var Gd = {};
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
]) Gd[e] = Deno.env.get(e) || "";
var wr = Deno.env.get("DB_URL") || Deno.env.get("SUPABASE_DB_URL"), xd = Deno.env.get("DB_PREPARE"), Af = xd ? xd === "1" : !!wr && !/:6543(\/|$|\?)/.test(wr), kf = bf(wr, { max: 4, prepare: Af, idle_timeout: 20, connect_timeout: 10, onnotice() {
} });
jd.default.configure({ sql: kf, env: Gd });
Deno.serve(async (e) => {
  let t = {};
  e.headers.forEach((s, o) => {
    t[o] = s;
  });
  let a = e.method === "GET" || e.method === "HEAD" || e.method === "OPTIONS" ? void 0 : new Uint8Array(await e.arrayBuffer()), n = await (0, qd.handle)({ method: e.method, url: e.url, headers: t, body: a });
  return new Response(n.status === 204 ? null : n.body, { status: n.status, headers: n.headers });
});
