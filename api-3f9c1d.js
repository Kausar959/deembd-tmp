// @ts-nocheck
import { createRequire as __cr } from "node:module";
import { Buffer as __Buf } from "node:buffer";
import __proc from "node:process";
const require = __cr("file:///src/index.ts");
globalThis.Buffer = globalThis.Buffer || __Buf;
globalThis.process = globalThis.process || __proc;
var Du = Object.create;
var Ki = Object.defineProperty;
var Ru = Object.getOwnPropertyDescriptor;
var Mu = Object.getOwnPropertyNames;
var Ou = Object.getPrototypeOf, Lu = Object.prototype.hasOwnProperty;
var ve = /* @__PURE__ */ ((e) => typeof require < "u" ? require : typeof Proxy < "u" ? new Proxy(e, {
  get: (t, a) => (typeof require < "u" ? require : t)[a]
}) : e)(function(e) {
  if (typeof require < "u") return require.apply(this, arguments);
  throw Error('Dynamic require of "' + e + '" is not supported');
});
var E = (e, t) => () => {
  try {
    return t || e((t = { exports: {} }).exports, t), t.exports;
  } catch (a) {
    throw t = 0, a;
  }
};
var Uu = (e, t, a, n) => {
  if (t && typeof t == "object" || typeof t == "function")
    for (let s of Mu(t))
      !Lu.call(e, s) && s !== a && Ki(e, s, { get: () => t[s], enumerable: !(n = Ru(t, s)) || n.enumerable });
  return e;
};
var Wi = (e, t, a) => (a = e != null ? Du(Ou(e)) : {}, Uu(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  t || !e || !e.__esModule ? Ki(a, "default", { value: e, enumerable: !0 }) : a,
  e
));

// src/trace.js
var eo = E((Bn) => {
  "use strict";
  var { AsyncLocalStorage: Pu } = ve("async_hooks"), Qs = new Pu();
  Bn.run = (e) => Qs.run({ t0: Date.now(), marks: [] }, e);
  Bn.mark = (e) => {
    let t = Qs.getStore();
    t && t.marks.length < 40 && t.marks.push(`${e}@${Date.now() - t.t0}`);
  };
  Bn.summary = () => {
    let e = Qs.getStore();
    return e ? e.marks.join(" ") : "";
  };
});

// supa/pgdb.js
var Ha = E((bp, Yi) => {
  "use strict";
  var Bu = ve("crypto"), { mark: It } = eo(), xu = {
    increment: (e) => ({ __op: "inc", n: e }),
    serverTimestamp: () => ({ __op: "ts" })
  }, ju = {
    count: () => ({ aggregateType: "count" }),
    sum: (e) => ({ aggregateType: "sum", _field: e })
  }, Gu = (e) => Object.defineProperties({ __ts: e }, {
    toMillis: { value: () => e },
    toDate: { value: () => new Date(e) },
    seconds: { value: Math.floor(e / 1e3) },
    nanoseconds: { value: e % 1e3 * 1e6 }
  });
  function xn(e) {
    if (Array.isArray(e)) return e.map(xn);
    if (e && typeof e == "object") {
      if (typeof e.__ts == "number" && Object.keys(e).length === 1) return Gu(e.__ts);
      let t = {};
      for (let [a, n] of Object.entries(e)) t[a] = xn(n);
      return t;
    }
    return e;
  }
  function ut(e) {
    if (e instanceof Date) return { __ts: e.getTime() };
    if (Array.isArray(e)) return e.map(ut);
    if (e && typeof e == "object") {
      if (e.__op) return e;
      if (typeof e.toMillis == "function" && typeof e.__ts == "number") return { __ts: e.__ts };
      let t = {};
      for (let [a, n] of Object.entries(e)) n !== void 0 && (t[a] = ut(n));
      return t;
    }
    return e;
  }
  function jn(e, t) {
    if (t && t.__op === "inc") return (Number(e) || 0) + t.n;
    if (t && t.__op === "ts") return { __ts: Date.now() };
    if (Array.isArray(t)) return t.map((a) => jn(void 0, a));
    if (t && typeof t == "object" && typeof t.__ts != "number") {
      let a = {};
      for (let [n, s] of Object.entries(t)) a[n] = jn(void 0, s);
      return a;
    }
    return t;
  }
  function zi(e, t, a) {
    let n = t.split("."), s = e;
    for (let i = 0; i < n.length - 1; i++)
      (typeof s[n[i]] != "object" || s[n[i]] === null) && (s[n[i]] = {}), s = s[n[i]];
    let o = n[n.length - 1];
    s[o] = jn(s[o], a);
  }
  function zt(e, t) {
    for (let [a, n] of Object.entries(t))
      n && typeof n == "object" && !n.__op && !Array.isArray(n) && typeof n.__ts != "number" && e[a] && typeof e[a] == "object" && !Array.isArray(e[a]) && typeof e[a].__ts != "number" ? zt(e[a], n) : e[a] = jn(e[a], n);
    return e;
  }
  var to = (e) => {
    let t = e.lastIndexOf("/");
    return { collection: e.slice(0, t), id: e.slice(t + 1) };
  }, la = class {
    constructor(t, a) {
      this.ref = t, this.id = t.id, this._d = a, this.exists = a !== void 0;
    }
    data() {
      return this._d === void 0 ? void 0 : xn(JSON.parse(JSON.stringify(this._d)));
    }
  }, Vi = (e) => {
    let t = new Error("ALREADY_EXISTS " + e);
    return t.code = 6, t;
  }, qu = (e) => {
    let t = new Error("NOT_FOUND " + e);
    return t.code = 5, t;
  }, ao = class {
    /** @param sql a `postgres` (porsager) client */
    constructor(t) {
      this.sql = t;
    }
    doc(t) {
      return new ma(this, t);
    }
    collection(t) {
      return new Gn(this, t);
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
      return It("get"), n.length ? n[0].data : void 0;
    }
    /** v43: lock + read many docs in ONE round trip (locks taken in sorted order). Returns Map path → data|undefined. */
    async _lockReadMany(t, a) {
      let n = [...new Set(a)].sort(), s = /* @__PURE__ */ new Map();
      if (!n.length) return s;
      let [, o] = await Promise.all([
        t`select pg_advisory_xact_lock(hashtextextended(s.p, 0)) from (select p from unnest(${n}::text[]) as p order by p) s`,
        t`select path, data from public.docs where path = any(${n}::text[])`
      ]);
      It("getMany");
      for (let i of n) s.set(i, void 0);
      for (let i of o) s.set(i.path, i.data);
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
      let i = (f) => {
        let p = o.get(f);
        return p.type === "set" && !p.merge;
      }, r = s.filter((f) => !(n && n.has(f)) && !i(f)), c = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Set();
      if (n) for (let f of s) n.has(f) && n.get(f) !== void 0 && (c.set(f, JSON.parse(JSON.stringify(n.get(f)))), d.add(f));
      if (r.length) {
        let [, f] = await Promise.all([
          t`select pg_advisory_xact_lock(hashtextextended(s.p, 0)) from (select p from unnest(${r}::text[]) as p order by p) s`,
          t`select path, data from public.docs where path = any(${r}::text[])`
        ]);
        It("lock+read");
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
          if (p !== void 0) throw Vi(f.path);
          w = zt({}, ut(f.data));
        } else if (f.type === "set") w = f.merge && p ? zt(JSON.parse(JSON.stringify(p)), ut(f.data)) : zt({}, ut(f.data));
        else if (f.type === "update") {
          if (p === void 0) throw qu(f.path);
          w = JSON.parse(JSON.stringify(p));
          for (let [h, y] of Object.entries(ut(f.data))) zi(w, h, y);
        } else throw new Error("bad op " + f.type);
        c.set(f.path, w);
      }
      let u = [], m = [];
      for (let f of s) {
        let p = c.get(f);
        if (p === void 0) {
          (d.has(f) || i(f) && !(n && n.has(f))) && m.push(f);
          continue;
        }
        let { collection: w, id: h } = to(f);
        u.push({ path: f, collection: w, id: h, data: p });
      }
      let l = [];
      u.length && l.push(t`insert into public.docs (path, collection, id, data)
        select t.path, t.collection, t.id, t.data from jsonb_to_recordset(${t.json(u)}::jsonb) as t(path text, collection text, id text, data jsonb)
        on conflict (path) do update set data = excluded.data`), m.length && l.push(t`delete from public.docs where path = any(${m}::text[])`), await Promise.all(l), It("write");
    }
    async _one(t) {
      return this.sql.begin((a) => this._applyAll(a, [t]));
    }
    /** Reads first, writes buffered and applied atomically (retried on deadlock / serialization failure like Firestore). */
    async runTransaction(t) {
      for (let a = 0; ; a++)
        try {
          return await this.sql.begin(async (n) => {
            It("txopen");
            let s = [], o = /* @__PURE__ */ new Map(), i = async (l) => {
              let f = l.map((p) => p.path).filter((p) => !o.has(p));
              if (f.length === 1) o.set(f[0], await this._lockRead(n, f[0]));
              else if (f.length > 1) for (let [p, w] of await this._lockReadMany(n, f)) o.set(p, w);
              return l.map((p) => new la(p, o.get(p.path)));
            }, r = null, c = async () => {
              let l = r;
              r = null;
              try {
                let f = await i(l.map((p) => p.ref));
                l.forEach((p, w) => p.res(f[w]));
              } catch (f) {
                l.forEach((p) => p.rej(f));
              }
            }, d = (l) => new Promise((f, p) => {
              if (o.has(l.path)) {
                f(new la(l, o.get(l.path)));
                return;
              }
              r || (r = [], queueMicrotask(c)), r.push({ ref: l, res: f, rej: p });
            }), u = {
              get: async (l) => l instanceof ma ? d(l) : typeof l._exec == "function" ? l._exec(n) : l.get(),
              getAll: async (...l) => i(l),
              getMany: async (l) => i(l),
              set: (l, f, p = {}) => (s.push({ type: "set", path: l.path, data: f, merge: !!p.merge }), u),
              update: (l, f) => (s.push({ type: "update", path: l.path, data: f }), u),
              create: (l, f) => (s.push({ type: "create", path: l.path, data: f }), u),
              delete: (l) => (s.push({ type: "delete", path: l.path }), u)
            }, m = await t(u);
            return It("fn"), await this._applyAll(n, s, o), It("applied"), m;
          });
        } catch (n) {
          if ((n.code === "40P01" || n.code === "40001") && a < 4) {
            await new Promise((s) => setTimeout(s, 30 * (a + 1) + Math.random() * 40));
            continue;
          }
          throw n;
        }
    }
  }, ma = class {
    constructor(t, a) {
      this.db = t, this.path = a, this.id = a.split("/").pop();
    }
    async get() {
      let t = await this.db.sql`select data from public.docs where path = ${this.path}`;
      return new la(this, t.length ? t[0].data : void 0);
    }
    /** Plain overwrite = one atomic upsert statement (1 round trip, no transaction). */
    async set(t, a = {}) {
      if (a.merge) return this.db._one({ type: "set", path: this.path, data: t, merge: !0 });
      let { collection: n, id: s } = to(this.path);
      await this.db.sql`insert into public.docs (path, collection, id, data) values (${this.path}, ${n}, ${s}, ${this.db.sql.json(zt({}, ut(t)))}::jsonb)
                      on conflict (path) do update set data = excluded.data`;
    }
    update(t) {
      return this.db._one({ type: "update", path: this.path, data: t });
    }
    /** create = one `insert … on conflict do nothing` (1 round trip); no row back → ALREADY_EXISTS. */
    async create(t) {
      let { collection: a, id: n } = to(this.path), s = await this.db.sql`insert into public.docs (path, collection, id, data) values (${this.path}, ${a}, ${n}, ${this.db.sql.json(zt({}, ut(t)))}::jsonb)
                                on conflict (path) do nothing returning path`;
      if (It("create"), !s.length) throw Vi(this.path);
    }
    delete() {
      return this.db._one({ type: "delete", path: this.path });
    }
    collection(t) {
      return new Gn(this.db, `${this.path}/${t}`);
    }
  }, no = class e {
    constructor(t, a, n = [], s = [], o = null, i = null) {
      Object.assign(this, { db: t, path: a, f: n, o: s, lim: o, after: i });
    }
    where(t, a, n) {
      return new e(this.db, this.path, [...this.f, [t, a, ut(n)]], this.o, this.lim, this.after);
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
      let n = (await t`select * from public.fs_query(${this.path}::text, ${t.json(this.f)}::jsonb, ${t.json(this.o)}::jsonb, ${this.lim}::int, ${this.after ? this.after.ref.path : null}::text)`).map((s) => new la(new ma(this.db, s.path), s.data));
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
  }, Gn = class extends no {
    constructor(t, a) {
      super(t, a);
    }
    doc(t) {
      return new ma(this.db, `${this.path}/${t || Bu.randomBytes(10).toString("hex")}`);
    }
    async add(t) {
      let a = this.doc();
      return await a.set(t), a;
    }
  };
  Yi.exports = { PgDb: ao, FieldValue: xu, AggregateField: ju, revive: xn, plain: ut, merge: zt, setPath: zi };
});

// supa/runtime.js
var _t = E((_p, Ji) => {
  "use strict";
  var lt = { sql: null, db: null, env: {}, fetch: (...e) => fetch(...e) };
  lt.configure = ({ sql: e, env: t, fetch: a }) => {
    let { PgDb: n } = Ha();
    return lt.sql = e, lt.db = new n(e), lt.env = t || {}, globalThis.__ENV = lt.env, a && (lt.fetch = a), lt;
  };
  lt.requireVerified = () => String(lt.env.REQUIRE_VERIFIED || "0") === "1";
  Ji.exports = lt;
});

// supa/shims/functions-https.js
var z = E((Ap, Zi) => {
  "use strict";
  var so = class extends Error {
    constructor(t, a, n) {
      super(a), this.code = t, this.details = n, this.name = "HttpsError";
    }
  }, Hu = (e, t) => {
    let a = typeof e == "function" ? e : t;
    return a.__kind = "call", a;
  }, Fu = (e, t) => {
    let a = typeof e == "function" ? e : t;
    return a.__kind = "request", a;
  };
  Zi.exports = { HttpsError: so, onCall: Hu, onRequest: Fu };
});

// supa/shims/functions-v1.js
var er = E((kp, Qi) => {
  "use strict";
  var Xi = () => {
    let e = () => {
    };
    return e.__kind = "trigger", e;
  };
  Qi.exports = { region: () => ({ auth: { user: () => ({ onCreate: Xi, onDelete: Xi }) } }) };
});

// supa/shims/firebase-admin.js
var rr = E((Sp, oo) => {
  "use strict";
  var ie = _t(), { FieldValue: sr, AggregateField: Ku } = Ha(), or = () => ie.db;
  or.FieldValue = sr;
  var Wu = new Proxy(or, { get: (e, t) => t === "FieldValue" ? sr : t === "AggregateField" ? Ku : ie.db[t] && typeof ie.db[t] == "function" ? ie.db[t].bind(ie.db) : e[t] }), tr = (e) => e && {
    uid: e.id,
    email: e.email || "",
    emailVerified: !!e.email_confirmed_at || !ie.requireVerified(),
    displayName: e.raw_user_meta_data && (e.raw_user_meta_data.displayName || e.raw_user_meta_data.name) || "",
    disabled: !!e.banned_until && new Date(e.banned_until).getTime() > Date.now(),
    customClaims: e.raw_app_meta_data || {}
  }, ar = (e) => {
    let t = new Error(e || "There is no user record");
    return t.code = "auth/user-not-found", t;
  }, zu = {
    async getUser(e) {
      let t = await ie.sql`select * from auth.users where id = ${e}::uuid`;
      if (!t.length) throw ar();
      return tr(t[0]);
    },
    async getUserByEmail(e) {
      let t = await ie.sql`select * from auth.users where lower(email) = lower(${e}) limit 1`;
      if (!t.length) throw ar();
      return tr(t[0]);
    },
    async updateUser(e, t) {
      t.displayName !== void 0 && await ie.sql`update auth.users set raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb) || ${ie.sql.json({ displayName: t.displayName })}::jsonb where id = ${e}::uuid`, t.disabled !== void 0 && (await ie.sql`update auth.users set banned_until = case when ${!!t.disabled}::boolean then 'infinity'::timestamptz else null end where id = ${e}::uuid`, ie.tokenCache && ie.tokenCache.clear());
    },
    async setCustomUserClaims(e, t) {
      await ie.sql`update auth.users set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || ${ie.sql.json(t)}::jsonb where id = ${e}::uuid`;
    },
    /** Kills every session of the user: their refresh tokens stop working and the access token is rejected on the next call. */
    async revokeRefreshTokens(e) {
      await ie.sql`delete from auth.sessions where user_id = ${e}::uuid`, ie.tokenCache && ie.tokenCache.clear();
    }
  }, nr = (e) => e.startsWith("deposits/") ? { bucket: "deposits", name: e.slice(9) } : { bucket: "pub", name: e }, Vu = () => ({
    bucket: () => ({
      file: (e) => ({
        async exists() {
          let t = nr(e);
          return [(await ie.sql`select 1 from storage.objects where bucket_id = ${t.bucket} and name = ${t.name}`).length > 0];
        },
        async getMetadata() {
          let t = nr(e), a = await ie.sql`select metadata from storage.objects where bucket_id = ${t.bucket} and name = ${t.name}`, n = a[0] && a[0].metadata || {};
          return [{ contentType: n.mimetype || n.contentType || "", size: Number(n.size) || 0 }];
        }
      })
    })
  }), Yu = () => ({ sendEachForMulticast: async () => ({ responses: [] }) }), ir = { apps: [1], initializeApp() {
  }, firestore: Wu, auth: () => zu, storage: Vu, messaging: Yu };
  oo.exports = ir;
  oo.exports.default = ir;
});

// src/staffperm.js
var Fa = E((Tp, dr) => {
  "use strict";
  var ro = {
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
  }, cr = Object.keys(ro), io = {};
  for (let [e, t] of Object.entries(ro)) for (let a of t) (io[a] = io[a] || []).push(e);
  var co = (e) => e && Array.isArray(e.lim) ? e.lim.filter((t) => cr.includes(t)) : [];
  function Ju(e, t) {
    let a = io[t];
    if (!a) return !1;
    let n = co(e);
    return a.some((s) => n.includes(s));
  }
  function Zu(e, t) {
    let a = co(e), n = String(t).split("/"), s = (...o) => o.some((i) => a.includes(i));
    return n[0] === "paymentMethods" || n[0] === "paymentAccounts" ? s("payments") : n[0] === "banners" || n[0] === "legal" ? s("content") : n[0] === "bonuses" ? s("bonus") : n[0] === "lotteries" ? s("lottery") : n[0] === "games" ? s("games") : n[0] === "settings" && /^ban_/.test(n[1] || "") ? s("content") : n[0] === "settings" && n[1] === "support" ? s("support") : n[0] === "settings" && n[1] === "content" ? s("content", "support", "games") : !1;
  }
  dr.exports = { APPS: ro, KEYS: cr, staffMay: Ju, staffMayWrite: Zu, limOf: co };
});

// src/util.js
var G = E((vp, lr) => {
  "use strict";
  var Ka = rr(), { HttpsError: Rt } = z();
  Ka.apps.length || Ka.initializeApp();
  var fa = Ka.firestore(), pa = Ka.firestore.FieldValue, Xu = "asia-south1", ur = ["main", "winning", "referral", "commission"], Qu = ["super", "finance", "support", "content", "payout", "staff"], Dt = (e) => Math.round((Number(e) + Number.EPSILON) * 100) / 100, Vt = (e) => new Rt("invalid-argument", e);
  function uo(e) {
    if (!e.auth) throw new Rt("unauthenticated", "Please sign in.");
    return e.auth.uid;
  }
  function el(e) {
    let t = uo(e);
    if (!e.auth.token.email_verified) throw new Rt("failed-precondition", "Please verify your email first.");
    return t;
  }
  function tl(e, t) {
    let a = uo(e), n = e.auth.token;
    if (n.admin === !0 && n.role === "staff" && t.some((s) => s !== "payout") && Fa().staffMay(n, e.fn)) return a;
    if (n.admin !== !0 || !t.includes(n.role)) throw new Rt("permission-denied", "You do not have permission.");
    return a;
  }
  function al(e, { min: t = 0.01, max: a = 1e9, label: n = "Amount" } = {}) {
    let s = Number(e);
    if (!Number.isFinite(s)) throw Vt(`${n} must be a number.`);
    if (s < t) throw Vt(`${n} must be at least ${t}.`);
    if (s > a) throw Vt(`${n} must be at most ${a}.`);
    return Dt(s);
  }
  function nl(e, { min: t = 1, max: a = 200, label: n = "Value", pattern: s = null } = {}) {
    if (typeof e != "string") throw Vt(`${n} is required.`);
    let o = e.trim();
    if (o.length < t || o.length > a) throw Vt(`${n} must be ${t}-${a} characters.`);
    if (s && !s.test(o)) throw Vt(`${n} has an invalid format.`);
    return o;
  }
  function sl(e) {
    if (!e) throw new Rt("not-found", "User profile not found.");
    if (e.status !== "active") throw new Rt("permission-denied", "This account is not active.");
  }
  function ol(e, t, a = ["main", "winning"]) {
    let n = Dt(t);
    if (Dt(a.reduce((i, r) => i + (Number(e?.[r]) || 0), 0)) < n) throw new Rt("failed-precondition", "Insufficient balance.");
    let o = {};
    for (let i of a) {
      let r = Math.min(Number(e?.[i]) || 0, n);
      if (r > 0 && (o[i] = Dt(r), n = Dt(n - r)), n <= 0) break;
    }
    return o;
  }
  function il(e, t, a) {
    let n = {};
    for (let [s, o] of Object.entries(a)) {
      if (!ur.includes(s)) throw new Error("bad bucket " + s);
      n[`balances.${s}`] = pa.increment(Dt(o));
    }
    e.update(t, n);
  }
  function rl(e, { uid: t, type: a, direction: n, amount: s, bucket: o = "main", note: i = "", ref: r = "" }) {
    e.set(fa.collection("transactions").doc(), {
      uid: t,
      type: a,
      direction: n,
      amount: Dt(s),
      bucket: o,
      note: i,
      ref: r,
      createdAt: pa.serverTimestamp()
    });
  }
  function cl(e, t, a, n, s = "info") {
    e.set(fa.collection("users").doc(t).collection("notifications").doc(), {
      title: a,
      body: n,
      type: s,
      read: !1,
      createdAt: pa.serverTimestamp()
    });
  }
  function dl(e, t) {
    let a = {};
    for (let [n, s] of Object.entries(t)) a[n] = pa.increment(s);
    e.set(fa.doc("stats/global"), a, { merge: !0 });
  }
  function ul(e, t, a, n = {}) {
    let s = fa.collection("auditLogs").doc(), o = { actorUid: t, action: a, detail: n, at: pa.serverTimestamp() };
    e ? e.set(s, o) : s.set(o);
  }
  async function ll() {
    let e = await fa.doc("settings/site").get();
    return e.exists ? e.data() : {};
  }
  lr.exports = {
    admin: Ka,
    db: fa,
    FieldValue: pa,
    HttpsError: Rt,
    REGION: Xu,
    BUCKETS: ur,
    STAFF_ROLES: Qu,
    round2: Dt,
    bad: Vt,
    authUid: uo,
    requireVerified: el,
    requireRole: tl,
    amountOf: al,
    str: nl,
    assertActive: sl,
    planDebit: ol,
    applyDelta: il,
    ledger: rl,
    notify: cl,
    bumpStats: dl,
    audit: ul,
    siteSettings: ll
  };
});

// src/staffcode.js
var fo = E((qn) => {
  "use strict";
  var { onCall: fr } = z(), lo = G(), mr = _t(), { db: mo, HttpsError: wa, REGION: pr } = lo, ml = "settings/staffLimits", wr = /* @__PURE__ */ new Set(["staffCodeStatus", "staffCodeVerify", "bootstrap", "ownerInfo"]), ha = /* @__PURE__ */ new Map(), Wa = { on: !1, exp: 0 };
  async function hr() {
    if (Wa.exp > Date.now()) return Wa.on;
    let e = await mo.doc(ml).get();
    return Wa = { on: !!(e.exists && e.data().code === !0), exp: Date.now() + 3e4 }, Wa.on;
  }
  async function gr(e) {
    let t = e.token.session_id;
    if (!t) return !1;
    let a = ha.get(t);
    if (a && a.exp > Date.now()) return a.ok;
    let n = await mo.doc(`staffOk/${t}`).get(), s = !!(n.exists && n.data().uid === e.uid);
    return ha.set(t, { ok: s, exp: Date.now() + (s ? 6e4 : 5e3) }), ha.size > 2e3 && ha.clear(), s;
  }
  async function fl(e, t) {
    if (!(wr.has(t) || !await hr()) && !await gr(e))
      throw new wa("permission-denied", "CODE_REQUIRED: \u0987\u09AE\u09C7\u0987\u09B2\u09C7 \u09AA\u09BE\u09A0\u09BE\u09A8\u09CB \u0995\u09CB\u09A1 \u09A6\u09BF\u09AF\u09BC\u09C7 \u09B2\u0997\u0987\u09A8 \u09A8\u09BF\u09B6\u09CD\u099A\u09BF\u09A4 \u0995\u09B0\u09C1\u09A8\u0964");
  }
  var yr = (e) => !!(e.auth && e.auth.token && e.auth.token.admin === !0);
  qn.staffCodeStatus = fr({ region: pr }, async (e) => {
    if (!e.auth) throw new wa("unauthenticated", "Sign in first.");
    if (!yr(e)) return { need: !1, ok: !0 };
    let t = await hr();
    return { need: t, ok: t ? await gr(e.auth) : !0, email: e.auth.token.email || "" };
  });
  qn.staffCodeVerify = fr({ region: pr }, async (e) => {
    if (!e.auth || !yr(e)) throw new wa("permission-denied", "Admin only.");
    let t = e.auth.token;
    if (!t.session_id) throw new wa("failed-precondition", "\u0986\u09AC\u09BE\u09B0 \u09B2\u0997\u0987\u09A8 \u0995\u09B0\u09C1\u09A8\u0964");
    if (!(t.amr || []).includes("password")) throw new wa("permission-denied", "\u0986\u0997\u09C7 \u09AA\u09BE\u09B8\u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u09A1 \u09A6\u09BF\u09AF\u09BC\u09C7 \u09B2\u0997\u0987\u09A8 \u0995\u09B0\u09C1\u09A8, \u09A4\u09BE\u09B0\u09AA\u09B0 \u0995\u09CB\u09A1 \u09A6\u09BF\u09A8\u0964");
    let a = String((e.data || {}).proof || "");
    if (!a || a.length > 8e3) throw lo.bad("\u0995\u09CB\u09A1 \u09AF\u09BE\u099A\u09BE\u0987 \u09B9\u09AF\u09BC\u09A8\u09BF\u0964 \u0986\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09C1\u09A8\u0964");
    let n = mr.checkToken ? await mr.checkToken(a).catch(() => null) : null, s = n && n.iat && n.iat * 1e3 > Date.now() - 10 * 6e4;
    if (!n || n.uid !== e.auth.uid || !(n.amr || []).some((o) => o === "otp" || o === "magiclink") || !s) throw new wa("permission-denied", "\u0995\u09CB\u09A1 \u09A0\u09BF\u0995 \u09A8\u09AF\u09BC \u09AC\u09BE \u09AE\u09C7\u09AF\u09BC\u09BE\u09A6 \u09B6\u09C7\u09B7\u0964 \u09A8\u09A4\u09C1\u09A8 \u0995\u09CB\u09A1 \u09A8\u09BF\u09A8\u0964");
    return await mo.doc(`staffOk/${t.session_id}`).set({ uid: e.auth.uid, at: Date.now() }), ha.delete(t.session_id), lo.audit(null, e.auth.uid, "staff_code_ok", { sid: t.session_id.slice(0, 8) }), { ok: !0 };
  });
  qn.__code = { gate: fl, reset: () => {
    Wa = { on: !1, exp: 0 }, ha.clear();
  }, FREE: wr };
});

// supa/shims/functions-scheduler.js
var ga = E((Np, br) => {
  "use strict";
  br.exports = { onSchedule: (e, t) => {
    let a = typeof e == "function" ? e : t;
    return a.__kind = "schedule", a;
  } };
});

// src/lotdraw.js
var Fn = E((Ep, Sr) => {
  "use strict";
  var _r = ve("crypto"), Yt = G(), { db: At, FieldValue: pl, HttpsError: po } = Yt, Hn = (e) => _r.createHash("sha256").update(String(e)).digest("hex"), Ar = (e, t, a) => parseInt(Hn(`${e}:${t}:${a}`).slice(0, 12), 16) % a;
  async function kr(e) {
    let t = At.doc(`lotteries/${e}/private/seed`), a = await t.get();
    if (a.exists) return a.data();
    let n = _r.randomBytes(32).toString("hex"), s = Hn(n);
    try {
      await t.create({ seed: n, hash: s, at: Date.now() });
    } catch (i) {
      let r = await t.get();
      if (r.exists) return r.data();
      throw i;
    }
    let o = await At.doc(`lotteries/${e}`).get();
    return o.exists && !o.data().seedHash && await At.doc(`lotteries/${e}`).update({ seedHash: s }), { seed: n, hash: s };
  }
  async function wl(e, t) {
    if (!(await At.doc(`lotteries/${e}`).get()).exists) throw new po("not-found", "Lottery not found.");
    return await kr(e), At.runTransaction(async (n) => {
      let s = At.doc(`lotteries/${e}`), o = await n.get(s), i = o.data();
      if (!o.exists || !["open", "closed"].includes(i.status)) throw new po("failed-precondition", "Lottery cannot be drawn.");
      let c = (await n.get(At.doc(`lotteries/${e}/private/seed`))).data().seed, d = await n.get(At.collection("lotteryTickets").where("lotteryId", "==", e).where("status", "==", "active"));
      if (d.empty) throw new po("failed-precondition", "No tickets sold.");
      let u = d.docs.slice().sort((h, y) => (Number(h.data().number) || 0) - (Number(y.data().number) || 0)), m = u[Ar(c, e, u.length)], l = m.data(), f = Yt.round2(i.prize), p = At.doc(`users/${l.uid}`), w = await n.get(p);
      return Yt.applyDelta(n, p, { winning: f }), Yt.ledger(n, { uid: l.uid, type: "lottery_win", direction: "in", amount: f, bucket: "winning", note: i.title, ref: e }), Yt.notify(n, l.uid, "You won the lottery! \u{1F389}", `${i.title}: ${f} added to your winnings.`, "lottery"), n.update(m.ref, { status: "won" }), n.update(s, {
        status: "drawn",
        winnerUid: l.uid,
        winnerName: w.data().username || "",
        winnerTicket: l.number,
        drawnAt: pl.serverTimestamp(),
        drawSeed: c,
        seedHash: Hn(c),
        drawCount: u.length,
        drawBy: t === "auto" ? "auto" : "admin"
      }), Yt.bumpStats(n, { lotteryPayout: f }), Yt.audit(n, t === "auto" ? "system" : t, "lottery_drawn", { lotteryId: e, winner: l.uid, prize: f, auto: t === "auto" }), { winnerTicket: l.number, winnerUid: l.uid };
    });
  }
  Sr.exports = { sha: Hn, pickIndex: Ar, ensureSeed: kr, drawLottery: wl };
});

// src/features.js
var Jt = E((Cp, vr) => {
  "use strict";
  var hl = G(), { db: gl, HttpsError: yl } = hl, wo = { lottery: !0, bonus: !0, referral: !0, refms: !0, checkin: !0, board: !0, livedraw: !0, chat: !0, whatsapp: !0, histgames: !1, sound: !0, wheel: !0 }, za = { at: 0, v: null };
  async function Tr() {
    if (za.v && Date.now() - za.at < 15e3) return za.v;
    let e = await gl.doc("settings/content").get(), t = e.exists && e.data().features || {}, a = {};
    return Object.keys(wo).forEach((n) => {
      a[n] = typeof t[n] == "boolean" ? t[n] : wo[n];
    }), za = { at: Date.now(), v: a }, a;
  }
  var bl = { lottery: "\u09B2\u099F\u09BE\u09B0\u09BF", bonus: "\u09AC\u09CB\u09A8\u09BE\u09B8", referral: "\u09B0\u09C7\u09AB\u09BE\u09B0\u09C7\u09B2", refms: "\u0987\u09A8\u09AD\u09BE\u0987\u099F \u09AA\u09C1\u09B0\u09B8\u09CD\u0995\u09BE\u09B0", checkin: "\u09A6\u09C8\u09A8\u09BF\u0995 \u099A\u09C7\u0995-\u0987\u09A8", chat: "\u09B8\u09BE\u09AA\u09CB\u09B0\u09CD\u099F \u099A\u09CD\u09AF\u09BE\u099F", wheel: "\u09B2\u09BE\u0995\u09BF \u099A\u09BE\u0995\u09BE" };
  async function _l(e) {
    if (!(await Tr())[e]) throw new yl("failed-precondition", `${bl[e] || e} \u098F\u0996\u09A8 \u09AC\u09A8\u09CD\u09A7 \u0986\u099B\u09C7\u0964 (This feature is turned off.)`);
  }
  vr.exports = { features: Tr, requireFeature: _l, DEFAULTS: wo, _reset: () => {
    za = { at: 0, v: null };
  } };
});

// src/growth.js
var Ao = E((oe) => {
  "use strict";
  var { onCall: $e } = z(), { onSchedule: Al } = ga(), T = G(), kl = Fn(), { db: N, FieldValue: ho, HttpsError: Ue, REGION: ye } = T, F = (e) => {
    let t = Number(e);
    return Number.isFinite(t) ? t : 0;
  }, ya = (e) => e && typeof e == "object" && e.__ts ? e.__ts : e && e.toMillis ? e.toMillis() : typeof e == "number" ? e : 0, bo = (e) => (e = String(e || ""), e ? e.slice(0, 2) + "***" : "***"), kt = () => globalThis.__ENV || process.env;
  async function Kn() {
    let e = await N.doc("settings/content").get();
    return e.exists ? e.data() : {};
  }
  function Cr(e) {
    let t = e && e.refMs || {}, a = (Array.isArray(t.steps) ? t.steps : []).map((s) => ({ count: Math.round(F(s && s.count)), reward: T.round2(F(s && s.reward)) })).filter((s) => s.count >= 1 && s.count <= 1e5 && s.reward > 0 && s.reward <= 1e6).sort((s, o) => s.count - o.count).slice(0, 20), n = a.filter((s, o) => o === 0 || s.count !== a[o - 1].count);
    return { enabled: !!t.enabled && n.length > 0, minDeposit: Math.max(0, F(t.minDeposit)), bucket: t.bucket === "main" ? "main" : "referral", steps: n };
  }
  async function Ir(e) {
    let a = (await N.collection("users").where("referredBy", "==", e).limit(3e3).get()).docs.map((n) => ({ uid: n.id, username: n.data().username || "", at: ya(n.data().createdAt), deposited: 0 }));
    for (let n = 0; n < a.length; n += 100) {
      let s = a.slice(n, n + 100), o = s.map((d) => d.uid), i = await N.collection("deposits").where("uid", "in", o).where("status", "==", "approved").get(), r = {};
      i.docs.forEach((d) => {
        let u = d.data();
        r[u.uid] = (r[u.uid] || 0) + F(u.amount);
      }), (await Promise.all(o.map((d) => N.doc(`userBooks/${d}`).get()))).forEach((d) => {
        d.exists && (r[d.id] = Math.max(r[d.id] || 0, F(d.data().dep)));
      }), s.forEach((d) => {
        d.deposited = T.round2(r[d.uid] || 0);
      });
    }
    return a;
  }
  var Dr = (e, t) => e.filter((a) => t.minDeposit > 0 ? a.deposited >= t.minDeposit : a.deposited > 0 || t.minDeposit === 0).length;
  oe.refProgress = $e({ region: ye }, async (e) => {
    let t = T.authUid(e), a = Cr(await Kn()), n = await Ir(t), s = Dr(n, a), o = await N.doc(`bonusClaims/${t}_refms`).get(), i = o.exists && Array.isArray(o.data().claimed) ? o.data().claimed : [];
    return {
      enabled: a.enabled,
      minDeposit: a.minDeposit,
      steps: a.steps,
      total: n.length,
      active: s,
      claimed: i,
      friends: n.sort((r, c) => c.at - r.at).slice(0, 100).map((r) => ({ name: bo(r.username), at: r.at, active: a.minDeposit > 0 ? r.deposited >= a.minDeposit : !0, deposited: r.deposited > 0 }))
    };
  });
  oe.claimRefMilestone = $e({ region: ye }, async (e) => {
    await Jt().requireFeature("refms");
    let t = T.requireVerified(e), a = Math.round(F((e.data || {}).count)), n = Cr(await Kn());
    if (!n.enabled) throw new Ue("failed-precondition", "Invite rewards are off.");
    let s = n.steps.find((i) => i.count === a);
    if (!s) throw T.bad("Unknown reward step.");
    let o = Dr(await Ir(t), n);
    if (o < s.count) throw new Ue("failed-precondition", `\u0986\u09B0\u0993 ${s.count - o} \u099C\u09A8 \u09B8\u0995\u09CD\u09B0\u09BF\u09AF\u09BC \u09AC\u09A8\u09CD\u09A7\u09C1 \u09A6\u09B0\u0995\u09BE\u09B0\u0964`);
    return await N.runTransaction(async (i) => {
      let r = N.doc(`bonusClaims/${t}_refms`), c = N.doc(`users/${t}`), [d, u] = await Promise.all([i.get(r), i.get(c)]);
      T.assertActive(u.data());
      let m = d.exists && Array.isArray(d.data().claimed) ? d.data().claimed : [];
      if (m.includes(s.count)) throw new Ue("already-exists", "\u098F\u0987 \u09AA\u09C1\u09B0\u09B8\u09CD\u0995\u09BE\u09B0 \u0986\u0997\u09C7\u0987 \u09A8\u09C7\u0993\u09AF\u09BC\u09BE \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964");
      T.applyDelta(i, c, { [n.bucket]: s.reward }), T.ledger(i, { uid: t, type: "referral", direction: "in", amount: s.reward, bucket: n.bucket, note: `Invite reward \xB7 ${s.count} friends`, ref: "refms" }), T.notify(i, t, "Invite reward \u{1F389}", `${s.count} friends joined. +${s.reward}`, "referral"), i.set(r, { uid: t, kind: "refms", claimed: [...m, s.count], updatedAt: Date.now() }), T.bumpStats(i, { bonusPaid: s.reward });
    }), { ok: !0, reward: s.reward };
  });
  var $r = { mobile: /^01[3-9]\d{8}$/, bank: /^[0-9A-Za-z\- ]{6,30}$/, crypto: /^[0-9A-Za-z]{20,100}$/ };
  oe.wdCardList = $e({ region: ye }, async (e) => {
    let t = T.authUid(e), a = await N.doc(`users/${t}/private/wdCards`).get(), n = a.exists && Array.isArray(a.data().list) ? a.data().list : [], s = await Promise.all(n.map((o) => N.doc(`paymentMethods/${o.methodId}`).get()));
    return { cards: n.map((o, i) => ({ ...o, index: i, fee: s[i].exists ? Math.max(0, F(s[i].data().cardChangeFee)) : 0, lock: s[i].exists ? s[i].data().cardLock === !0 : !1 })) };
  });
  oe.wdCardChange = $e({ region: ye }, async (e) => {
    let t = T.requireVerified(e), a = e.data || {}, n = Math.round(F(a.index));
    if (n < 0 || n > 5) throw T.bad("Invalid card.");
    let s = T.str(a.methodId, { max: 80, label: "Method" }), o = T.str(a.accountNumber, { min: 6, max: 34, label: "Account number", pattern: /^[0-9A-Za-z+\- ]+$/ }).replace(/\s+/g, " "), i = T.str(a.holderName, { min: 2, max: 60, label: "Name" }), r = typeof a.bankName == "string" ? a.bankName.trim().slice(0, 60) : "", c = typeof a.branch == "string" ? a.branch.trim().slice(0, 60) : "", d = 0;
    return await N.runTransaction(async (u) => {
      let m = N.doc(`users/${t}/private/wdCards`), l = N.doc(`users/${t}`), [f, p, w] = await Promise.all([u.get(m), u.get(l), u.get(N.doc(`paymentMethods/${s}`))]);
      T.assertActive(p.data());
      let h = f.exists && Array.isArray(f.data().list) ? f.data().list.slice() : [], y = h[n];
      if (!y) throw new Ue("not-found", "Card not found.");
      let S = await u.get(N.doc(`paymentMethods/${y.methodId}`)), k = w.data();
      if (!w.exists || k.enabled !== !0 || !["withdraw", "both"].includes(k.type || "both")) throw T.bad("This method is not available.");
      let g = k.kind || "mobile", b = g === "mobile" ? o.replace(/\s/g, "") : o;
      if ($r[g] && !$r[g].test(b)) throw T.bad(g === "mobile" ? "\u09AE\u09CB\u09AC\u09BE\u0987\u09B2 \u09A8\u09AE\u09CD\u09AC\u09B0 \u09E7\u09E7 \u09A1\u09BF\u099C\u09BF\u099F, 01 \u09A6\u09BF\u09AF\u09BC\u09C7 \u09B6\u09C1\u09B0\u09C1\u0964" : "\u09B8\u09A0\u09BF\u0995 \u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F \u09A8\u09AE\u09CD\u09AC\u09B0 \u09A6\u09BF\u09A8\u0964");
      if (g === "bank" && (r.length < 2 || c.length < 2)) throw T.bad("\u09AC\u09CD\u09AF\u09BE\u0982\u0995\u09C7\u09B0 \u09A8\u09BE\u09AE \u0993 \u09B6\u09BE\u0996\u09BE \u09A6\u09BF\u09A8\u0964");
      if (h.some((A, $) => $ !== n && A.methodId === s)) throw T.bad("\u098F\u0987 \u09AE\u09C7\u09A5\u09A1\u09C7 \u0986\u0997\u09C7\u0987 \u0986\u09B0\u09C7\u0995\u099F\u09BE \u0995\u09BE\u09B0\u09CD\u09A1 \u0986\u099B\u09C7\u0964");
      if (y.methodId === s && y.accountNumber === b && (y.holderName || "") === i && (y.bankName || "") === r && (y.branch || "") === c) throw T.bad("\u0995\u09BF\u099B\u09C1 \u09AC\u09A6\u09B2\u09BE\u09AF\u09BC\u09A8\u09BF\u0964");
      if (d = S.exists ? Math.min(1e5, Math.max(0, T.round2(F(S.data().cardChangeFee)))) : 0, d > 0) {
        let A = T.planDebit(p.data().balances, d, ["main", "winning", "referral", "commission"]), $ = {};
        for (let [U, I] of Object.entries(A)) $[U] = -I;
        T.applyDelta(u, l, $);
        for (let [U, I] of Object.entries(A)) T.ledger(u, { uid: t, type: "fee", direction: "out", amount: I, bucket: U, note: "Card number change", ref: "wdcard" });
        T.bumpStats(u, { feesCollected: d });
      }
      h[n] = { methodId: s, accountNumber: b, holderName: i, ...r ? { bankName: r, branch: c } : {}, savedAt: y.savedAt || Date.now(), changedAt: Date.now(), ...y.def ? { def: !0 } : {} }, u.set(m, { list: h, updatedAt: Date.now() }), T.notify(u, t, "Card updated", d > 0 ? `Withdraw card changed. Fee ${d}.` : "Withdraw card changed.", "withdraw"), T.audit(u, t, "wd_card_changed", { index: n, from: y.methodId, to: s, fee: d });
    }), { ok: !0, fee: d };
  });
  oe.wdCardDefault = $e({ region: ye }, async (e) => {
    let t = T.requireVerified(e), a = Math.round(F((e.data || {}).index));
    if (a < 0 || a > 5) throw T.bad("Invalid card.");
    return await N.runTransaction(async (n) => {
      let s = N.doc(`users/${t}/private/wdCards`), [o, i] = await Promise.all([n.get(s), n.get(N.doc(`users/${t}`))]);
      T.assertActive(i.data());
      let r = o.exists && Array.isArray(o.data().list) ? o.data().list.map((c) => ({ ...c })) : [];
      if (!r[a]) throw new Ue("not-found", "Card not found.");
      r.forEach((c, d) => {
        d === a ? c.def = !0 : delete c.def;
      }), n.set(s, { list: r, updatedAt: Date.now() }), T.audit(n, t, "wd_card_default", { index: a });
    }), { ok: !0 };
  });
  oe.wdCardDelete = $e({ region: ye }, async (e) => {
    let t = T.requireVerified(e), a = Math.round(F((e.data || {}).index));
    if (a < 0 || a > 5) throw T.bad("Invalid card.");
    let n = 0;
    return await N.runTransaction(async (s) => {
      let o = N.doc(`users/${t}/private/wdCards`), i = N.doc(`users/${t}`), [r, c] = await Promise.all([s.get(o), s.get(i)]);
      T.assertActive(c.data());
      let d = r.exists && Array.isArray(r.data().list) ? r.data().list.map((l) => ({ ...l })) : [], u = d[a];
      if (!u) throw new Ue("not-found", "Card not found.");
      let m = await s.get(N.doc(`paymentMethods/${u.methodId}`));
      if (n = m.exists ? Math.min(1e5, Math.max(0, T.round2(F(m.data().cardChangeFee)))) : 0, n > 0) {
        let l = T.planDebit(c.data().balances, n, ["main", "winning", "referral", "commission"]), f = {};
        for (let [p, w] of Object.entries(l)) f[p] = -w;
        T.applyDelta(s, i, f);
        for (let [p, w] of Object.entries(l)) T.ledger(s, { uid: t, type: "fee", direction: "out", amount: w, bucket: p, note: "Card removed", ref: "wdcard" });
        T.bumpStats(s, { feesCollected: n });
      }
      d.splice(a, 1), s.set(o, { list: d, updatedAt: Date.now() }), T.notify(s, t, "Card removed", n > 0 ? `Withdraw card removed. Fee ${n}.` : "Withdraw card removed.", "withdraw"), T.audit(s, t, "wd_card_removed", { index: a, method: u.methodId, fee: n });
    }), { ok: !0, fee: n };
  });
  var go = /* @__PURE__ */ new Map();
  async function Sl(e) {
    let t = go.get(e);
    if (t && t.at > Date.now() - 15e3) return t.v;
    let n = (await N.collection("lotteryTickets").where("lotteryId", "==", e).limit(3e3).get()).docs.map((r) => r.data()).filter((r) => r.status === "active" || r.status === "won").sort((r, c) => F(r.number) - F(c.number)), s = [...new Set(n.map((r) => r.uid))], o = {};
    for (let r = 0; r < s.length; r += 50)
      (await Promise.all(s.slice(r, r + 50).map((d) => N.doc(`users/${d}`).get()))).forEach((d) => {
        d.exists && (o[d.id] = d.data().username || "");
      });
    let i = { players: s.length, entries: n.slice(0, 600).map((r) => ({ t: r.number, n: bo(o[r.uid]), uid: r.uid })) };
    return go.set(e, { at: Date.now(), v: i }), i;
  }
  async function Rr(e, t) {
    if (!t || t.autoDraw !== !0 || t.status !== "open" || !ya(t.endsAt) || ya(t.endsAt) > Date.now() || !(F(t.sold) > 0)) return !1;
    try {
      return await kl.drawLottery(e, "auto"), go.delete(e), !0;
    } catch {
      return !1;
    }
  }
  oe.lotteryLive = $e({ region: ye }, async (e) => {
    let t = T.authUid(e), a = T.str((e.data || {}).lotteryId, { max: 80 }), n = await N.doc(`lotteries/${a}`).get();
    if (!n.exists) throw new Ue("not-found", "Lottery not found.");
    await Rr(a, n.data()) && (n = await N.doc(`lotteries/${a}`).get());
    let s = n.data(), o = await Sl(a);
    return {
      id: a,
      title: s.title || "",
      prize: F(s.prize),
      price: F(s.price),
      sold: F(s.sold),
      total: F(s.totalTickets),
      status: s.status,
      endsAt: ya(s.endsAt),
      now: Date.now(),
      autoDraw: s.autoDraw === !0,
      seedHash: s.seedHash || "",
      drawSeed: s.status === "drawn" && s.drawSeed || "",
      drawCount: F(s.drawCount),
      winnerTicket: s.winnerTicket || null,
      winnerName: s.status === "drawn" ? bo(s.winnerName) : "",
      winnerIsMe: s.status === "drawn" && s.winnerUid === t,
      players: o.players,
      mine: o.entries.filter((i) => i.uid === t).map((i) => i.t),
      entries: o.entries.map((i) => ({ t: i.t, n: i.n }))
    };
  });
  async function Mr() {
    let e = await N.collection("lotteries").where("status", "==", "open").limit(100).get(), t = 0;
    for (let a of e.docs) await Rr(a.id, a.data()) && t++;
    return t;
  }
  oe.lotteryTick = Al({ region: ye, schedule: "every 1 minutes", timeZone: "Asia/Dhaka", timeoutSeconds: 120 }, async () => {
    await Mr();
  });
  oe.lotteryAutoCheck = $e({ region: ye }, async (e) => (T.authUid(e), { drawn: await Mr() }));
  var Tl = ["deposit", "withdraw", "account", "game", "other"], vl = { deposit: "\u09A1\u09BF\u09AA\u09CB\u099C\u09BF\u099F", withdraw: "\u0989\u0987\u09A5\u09A1\u09CD\u09B0", account: "\u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F", game: "\u0997\u09C7\u09AE", other: "\u0985\u09A8\u09CD\u09AF\u09BE\u09A8\u09CD\u09AF" }, Or = { fetch: (e, t = {}) => fetch(e, { signal: AbortSignal.timeout(8e3), ...t }) };
  async function Zt(e, t) {
    let a = kt().TELEGRAM_BOT_TOKEN;
    if (!a) return null;
    try {
      return await (await Or.fetch(`https://api.telegram.org/bot${a}/${e}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(t) })).json();
    } catch {
      return null;
    }
  }
  function Lr(e) {
    if (!e) return "\u099F\u09C7\u09B2\u09BF\u0997\u09CD\u09B0\u09BE\u09AE\u09C7 \u09AA\u09CC\u0981\u099B\u09BE\u09A8\u09CB \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF (\u099F\u09CB\u0995\u09C7\u09A8 \u09A8\u09C7\u0987 \u09AC\u09BE \u09A8\u09C7\u099F\u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u0995 \u09B8\u09AE\u09B8\u09CD\u09AF\u09BE)\u0964";
    if (e.ok) return "";
    let t = String(e.description || ""), a = e.parameters && e.parameters.migrate_to_chat_id;
    return a ? `\u0997\u09CD\u09B0\u09C1\u09AA\u099F\u09BE \u09B8\u09C1\u09AA\u09BE\u09B0\u0997\u09CD\u09B0\u09C1\u09AA \u09B9\u09AF\u09BC\u09C7 \u0997\u09C7\u099B\u09C7, \u09A8\u09A4\u09C1\u09A8 \u0986\u0987\u09A1\u09BF ${a}\u0964 Supabase Secrets \u098F TELEGRAM_CHAT_ID \u098F\u099F\u09BE \u09A6\u09BF\u09AF\u09BC\u09C7 \u09AC\u09A6\u09B2\u09BE\u09A8\u0964` : /chat not found/i.test(t) ? "TELEGRAM_CHAT_ID \u09AD\u09C1\u09B2, \u0985\u09A5\u09AC\u09BE \u09AC\u099F \u0997\u09CD\u09B0\u09C1\u09AA\u09C7 \u09AF\u09CB\u0997 \u0995\u09B0\u09BE \u09A8\u09C7\u0987\u0964 \u0997\u09CD\u09B0\u09C1\u09AA\u09C7 /id \u09B2\u09BF\u0996\u09C7 \u09B8\u09A0\u09BF\u0995 \u0986\u0987\u09A1\u09BF \u09A8\u09BF\u09A8\u0964" : /kicked|not a member|bot was blocked/i.test(t) ? "\u09AC\u099F\u0995\u09C7 \u0997\u09CD\u09B0\u09C1\u09AA \u09A5\u09C7\u0995\u09C7 \u09B8\u09B0\u09BE\u09A8\u09CB \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964 \u0986\u09AC\u09BE\u09B0 \u0997\u09CD\u09B0\u09C1\u09AA\u09C7 \u09AF\u09CB\u0997 \u0995\u09B0\u09C1\u09A8\u0964" : /not enough rights|have no rights/i.test(t) ? "\u0997\u09CD\u09B0\u09C1\u09AA\u09C7 \u09AC\u099F\u09C7\u09B0 \u09AE\u09C7\u09B8\u09C7\u099C \u09AA\u09BE\u09A0\u09BE\u09A8\u09CB\u09B0 \u0985\u09A8\u09C1\u09AE\u09A4\u09BF \u09A8\u09C7\u0987\u0964 \u09AC\u099F\u0995\u09C7 Admin \u09AC\u09BE\u09A8\u09BE\u09A8\u0964" : /unauthorized/i.test(t) ? "TELEGRAM_BOT_TOKEN \u09AD\u09C1\u09B2\u0964 BotFather \u09A5\u09C7\u0995\u09C7 \u0986\u09AC\u09BE\u09B0 \u099F\u09CB\u0995\u09C7\u09A8 \u09A8\u09BF\u09A8\u0964" : "\u099F\u09C7\u09B2\u09BF\u0997\u09CD\u09B0\u09BE\u09AE \u09AC\u09B2\u099B\u09C7: " + t.slice(0, 160);
  }
  async function Ur(e) {
    let t = Lr(e), a = N.doc("tgStatus/last");
    try {
      await a.set(t ? { error: t, at: Date.now() } : { error: "", okAt: Date.now() }, { merge: !0 });
    } catch {
    }
  }
  async function Wn(e, t, a, n = {}) {
    let s = N.doc(`supportThreads/${e}`), o = Date.now();
    await N.collection(`supportThreads/${e}/msgs`).doc().set({ from: t, text: a, at: o, ...n });
    let i = { lastAt: o, lastText: a.slice(0, 120), lastFrom: t };
    t === "user" ? (i.unreadStaff = ho.increment(1), i.status = "open") : (i.unreadUser = ho.increment(1), i.unreadStaff = 0), await s.set(i, { merge: !0 });
  }
  var $l = /* @__PURE__ */ new Set(["ki", "kivabe", "keno", "ami", "amar", "the", "is", "how", "what", "to", "a", "and", "my", "i", "\u0995\u09BF", "\u0995\u09C0", "\u0995\u09BF\u09AD\u09BE\u09AC\u09C7", "\u0995\u09C0\u09AD\u09BE\u09AC\u09C7", "\u0995\u09C7\u09A8", "\u0986\u09AE\u09BF", "\u0986\u09AE\u09BE\u09B0", "\u0986\u09AE\u09BE\u0995\u09C7", "\u0995\u09B0\u09AC", "\u0995\u09B0\u09AC\u09CB", "\u0995\u09B0\u09A4\u09C7", "\u09B9\u09AC\u09C7", "\u09AF\u09BE\u09AF\u09BC", "\u09AF\u09BE\u09AC\u09C7", "\u09A8\u09BE", "\u0993", "\u098F\u09AC\u0982", "\u098F\u09B0", "\u098F\u099F\u09BE", "\u0995\u09CB\u09A5\u09BE\u09AF\u09BC", "\u0995\u09A4", "\u099F\u09BE", "\u099F\u09BF", "\u09A6\u09BF\u09AF\u09BC\u09C7", "\u09A5\u09C7\u0995\u09C7", "\u099C\u09A8\u09CD\u09AF", "\u0986\u099B\u09C7", "\u09A8\u09C7\u0987"]), yo = (e) => String(e || "").toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim(), Nr = (e) => yo(e).split(" ").filter((t) => t.length > 1 && !$l.has(t));
  function _o(e, t) {
    let a = " " + yo(t) + " ", n = new Set(Nr(t));
    if (!n.size) return null;
    let s = null, o = 0;
    for (let i of Array.isArray(e) ? e : []) {
      if (!i || !i.answer || i.bot === !1) continue;
      let r = 0;
      for (let u of String(i.keys || "").split(",").map(yo).filter(Boolean)) (a.includes(" " + u + " ") || u.length >= 4 && a.includes(u)) && (r += 3);
      let c = [...new Set(Nr(i.question))], d = c.filter((u) => n.has(u)).length;
      c.length && d >= 2 && d / c.length >= 0.5 && (r += d), r > o && (o = r, s = i);
    }
    return o >= 2 ? s : null;
  }
  async function Nl(e, t, a) {
    let n = await Kn();
    if (n.botAuto === !1) return null;
    let s = _o(n.faqs, t);
    if (!s) return null;
    let o = String(s.id || s.question).slice(0, 60);
    return a && a.botFaq === o && F(a.botAt) > Date.now() - 30 * 6e4 ? null : (await Wn(e, "staff", `${String(s.answer).slice(0, 900)}

\u{1F916} \u09B8\u09CD\u09AC\u09AF\u09BC\u0982\u0995\u09CD\u09B0\u09BF\u09AF\u09BC \u0989\u09A4\u09CD\u09A4\u09B0\u0964 \u0986\u09B0\u09CB \u09B8\u09BE\u09B9\u09BE\u09AF\u09CD\u09AF \u09B2\u09BE\u0997\u09B2\u09C7 \u09B2\u09BF\u0996\u09C1\u09A8 \u2014 \u09B8\u09BE\u09AA\u09CB\u09B0\u09CD\u099F \u099F\u09BF\u09AE \u09A6\u09C7\u0996\u09AC\u09C7\u0964`, { via: "bot", by: "bot" }), await N.doc(`supportThreads/${e}`).set({ botFaq: o, botAt: Date.now(), unreadStaff: ho.increment(1) }, { merge: !0 }), s);
  }
  oe.supportSend = $e({ region: ye }, async (e) => {
    await Jt().requireFeature("chat");
    let t = T.authUid(e), a = e.data || {}, n = T.str(a.text, { min: 1, max: 1e3, label: "Message" }), s = Tl.includes(a.topic) ? a.topic : "other", o = (await N.doc(`users/${t}`).get()).data() || {}, i = N.doc(`supportThreads/${t}`), r = await i.get(), c = r.exists ? r.data() : {}, d = Math.floor(Date.now() / 36e5), u = c.rateHour === d ? F(c.rateCount) : 0;
    if (u >= 30) throw new Ue("resource-exhausted", "\u0985\u09A8\u09C7\u0995 \u09AE\u09C7\u09B8\u09C7\u099C \u09AA\u09BE\u09A0\u09BF\u09AF\u09BC\u09C7\u099B\u09C7\u09A8, \u098F\u0995\u099F\u09C1 \u09AA\u09B0\u09C7 \u0986\u09AC\u09BE\u09B0 \u09B2\u09BF\u0996\u09C1\u09A8\u0964");
    r.exists || await i.set({ uid: t, username: o.username || "", createdAt: Date.now(), unreadUser: 0, unreadStaff: 0 }), await i.set({ rateHour: d, rateCount: u + 1, topic: s, username: o.username || "" }, { merge: !0 }), await Wn(t, "user", n, { topic: s });
    let m = null;
    try {
      m = await Nl(t, n, c);
    } catch (f) {
      console.error("botReply", f && f.message), m = null;
    }
    let l = kt().TELEGRAM_CHAT_ID;
    if (l) {
      let f = await Zt("sendMessage", { chat_id: l, text: `\u{1F198} ${o.username || "player"} \xB7 ${vl[s]}

${n}

${m ? `\u{1F916} \u09AC\u099F FAQ \u09A5\u09C7\u0995\u09C7 \u0989\u09A4\u09CD\u09A4\u09B0 \u09A6\u09BF\u09AF\u09BC\u09C7\u099B\u09C7: "${String(m.question).slice(0, 80)}"
` : ""}#U${t.slice(0, 8)} \u2014 \u098F\u0987 \u09AE\u09C7\u09B8\u09C7\u099C\u09C7 Reply \u09A6\u09BF\u09B2\u09C7 \u09AA\u09CD\u09B2\u09C7\u09AF\u09BC\u09BE\u09B0 \u09B8\u09BE\u0987\u099F\u09C7 \u0989\u09A4\u09CD\u09A4\u09B0 \u09AA\u09BE\u09AC\u09C7` });
      f && f.ok && f.result && await N.doc(`tgMap/${f.result.message_id}`).set({ uid: t, at: Date.now() }), await Ur(f);
    }
    return { ok: !0 };
  });
  oe.supportMine = $e({ region: ye }, async (e) => {
    let t = T.authUid(e), a = await N.collection(`supportThreads/${t}/msgs`).orderBy("at", "desc").limit(60).get(), n = await N.doc(`supportThreads/${t}`).get();
    return n.exists && F(n.data().unreadUser) && await N.doc(`supportThreads/${t}`).update({ unreadUser: 0 }), { msgs: a.docs.map((s) => {
      let o = s.data();
      return { from: o.from, text: o.text, at: o.at, via: o.via || "" };
    }).reverse() };
  });
  oe.adminSupportList = $e({ region: ye }, async (e) => (T.requireRole(e, ["super", "support"]), {
    threads: (await N.collection("supportThreads").orderBy("lastAt", "desc").limit(100).get()).docs.map((a) => {
      let n = a.data();
      return { uid: a.id, username: n.username || "", lastAt: n.lastAt || 0, lastText: n.lastText || "", lastFrom: n.lastFrom || "", unread: F(n.unreadStaff), topic: n.topic || "" };
    }),
    telegram: !!(kt().TELEGRAM_BOT_TOKEN && kt().TELEGRAM_CHAT_ID),
    tgError: await (async () => {
      try {
        let a = await N.doc("tgStatus/last").get();
        return a.exists ? String(a.data().error || "") : "";
      } catch {
        return "";
      }
    })()
  }));
  oe.adminSupportThread = $e({ region: ye }, async (e) => {
    T.requireRole(e, ["super", "support"]);
    let t = T.str((e.data || {}).uid, { max: 80 }), a = await N.collection(`supportThreads/${t}/msgs`).orderBy("at", "desc").limit(100).get(), n = await N.doc(`supportThreads/${t}`).get();
    return n.exists && F(n.data().unreadStaff) && await N.doc(`supportThreads/${t}`).update({ unreadStaff: 0 }), { username: n.exists && n.data().username || "", msgs: a.docs.map((s) => {
      let o = s.data();
      return { from: o.from, text: o.text, at: o.at, via: o.via || "" };
    }).reverse() };
  });
  oe.adminSupportReply = $e({ region: ye }, async (e) => {
    let t = T.requireRole(e, ["super", "support"]), a = e.data || {}, n = T.str(a.uid, { max: 80 }), s = T.str(a.text, { min: 1, max: 1e3, label: "Message" });
    if (!(await N.doc(`supportThreads/${n}`).get()).exists) throw new Ue("not-found", "Chat not found.");
    return await Wn(n, "staff", s, { by: t, via: "panel" }), await N.runTransaction(async (o) => {
      T.notify(o, n, "Support replied", s.slice(0, 140), "support");
    }), { ok: !0 };
  });
  oe.adminSupportClose = $e({ region: ye }, async (e) => {
    T.requireRole(e, ["super", "support"]);
    let t = T.str((e.data || {}).uid, { max: 80 });
    return await N.doc(`supportThreads/${t}`).set({ status: "closed", unreadStaff: 0 }, { merge: !0 }), { ok: !0 };
  });
  oe.adminTelegramSetup = $e({ region: ye }, async (e) => {
    T.requireRole(e, ["super"]);
    let t = kt();
    if (!t.TELEGRAM_BOT_TOKEN) throw new Ue("failed-precondition", "Supabase Secrets \u098F TELEGRAM_BOT_TOKEN \u09A8\u09C7\u0987\u0964");
    if (!t.TELEGRAM_WEBHOOK_SECRET) throw new Ue("failed-precondition", "Supabase Secrets \u098F TELEGRAM_WEBHOOK_SECRET \u09A8\u09C7\u0987\u0964");
    let a = await Zt("getMe", {});
    if (!a || !a.ok) throw new Ue("failed-precondition", "\u09AC\u099F\u09C7\u09B0 \u099F\u09CB\u0995\u09C7\u09A8 \u0995\u09BE\u099C \u0995\u09B0\u099B\u09C7 \u09A8\u09BE\u0964");
    let n = `${String(t.SUPABASE_URL || "").replace(/\/+$/, "")}/functions/v1/api/tg`, s = await Zt("setWebhook", { url: n, secret_token: t.TELEGRAM_WEBHOOK_SECRET, allowed_updates: ["message"] });
    if (!s || !s.ok) throw new Ue("failed-precondition", "Webhook \u09B8\u09C7\u099F \u09B9\u09AF\u09BC\u09A8\u09BF: " + (s && s.description || "unknown"));
    if (!t.TELEGRAM_CHAT_ID)
      return { ok: !0, bot: a.result.username, chat: !1 };
    let o = await Zt("sendMessage", { chat_id: t.TELEGRAM_CHAT_ID, text: "\u2705 DEEMBD \u09B8\u09BE\u09AA\u09CB\u09B0\u09CD\u099F \u09AC\u099F \u099A\u09BE\u09B2\u09C1 \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964" });
    if (await Ur(o), !o || !o.ok) throw new Ue("failed-precondition", "\u09AC\u099F \u09B8\u0982\u09AF\u09C1\u0995\u09CD\u09A4 \u09B9\u09AF\u09BC\u09C7\u099B\u09C7, \u0995\u09BF\u09A8\u09CD\u09A4\u09C1 \u0997\u09CD\u09B0\u09C1\u09AA\u09C7 \u09AE\u09C7\u09B8\u09C7\u099C \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF: " + Lr(o));
    return { ok: !0, bot: a.result.username, chat: !0 };
  });
  async function Pr(e) {
    let t = e && e.message;
    if (!t || typeof t.text != "string") return;
    let a = String(t.chat && t.chat.id), n = t.text.trim();
    if (/^\/(id|start)\b/.test(n)) {
      await Zt("sendMessage", { chat_id: a, text: `\u098F\u0987 \u099A\u09CD\u09AF\u09BE\u099F\u09C7\u09B0 \u0986\u0987\u09A1\u09BF: ${a}
\u098F\u099F\u09BE Supabase Secrets \u098F TELEGRAM_CHAT_ID \u09B9\u09BF\u09B8\u09C7\u09AC\u09C7 \u09AC\u09B8\u09BE\u09A8\u0964` });
      return;
    }
    if (t.chat && t.chat.type === "private" && a !== String(kt().TELEGRAM_CHAT_ID || "")) {
      let c = await Kn(), d = c.botAuto === !1 ? null : _o(c.faqs, n), u = String(kt().SITE_URL || "").replace(/\/+$/, "");
      await Zt("sendMessage", { chat_id: a, text: d ? `${String(d.answer).slice(0, 900)}

\u{1F916} \u09B8\u09CD\u09AC\u09AF\u09BC\u0982\u0995\u09CD\u09B0\u09BF\u09AF\u09BC \u0989\u09A4\u09CD\u09A4\u09B0\u0964${u ? ` \u0986\u09B0\u09CB \u09B8\u09BE\u09B9\u09BE\u09AF\u09CD\u09AF\u09C7\u09B0 \u099C\u09A8\u09CD\u09AF \u09B8\u09BE\u0987\u099F\u09C7\u09B0 \u09B8\u09BE\u09AA\u09CB\u09B0\u09CD\u099F \u099A\u09CD\u09AF\u09BE\u099F\u09C7 \u09B2\u09BF\u0996\u09C1\u09A8: ${u}` : ""}` : `\u0986\u09AA\u09A8\u09BE\u09B0 \u09AA\u09CD\u09B0\u09B6\u09CD\u09A8\u09C7\u09B0 \u0989\u09A4\u09CD\u09A4\u09B0 \u098F\u0996\u09BE\u09A8\u09C7 \u09AA\u09BE\u0993\u09AF\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964${u ? ` \u09B8\u09BE\u0987\u099F\u09C7 \u09B2\u0997\u0987\u09A8 \u0995\u09B0\u09C7 \u09B8\u09BE\u09AA\u09CB\u09B0\u09CD\u099F \u099A\u09CD\u09AF\u09BE\u099F\u09C7 \u09B2\u09BF\u0996\u09C1\u09A8: ${u}` : " \u09B8\u09BE\u0987\u099F\u09C7 \u09B2\u0997\u0987\u09A8 \u0995\u09B0\u09C7 \u09B8\u09BE\u09AA\u09CB\u09B0\u09CD\u099F \u099A\u09CD\u09AF\u09BE\u099F\u09C7 \u09B2\u09BF\u0996\u09C1\u09A8\u0964"}` });
      return;
    }
    if (!kt().TELEGRAM_CHAT_ID || a !== String(kt().TELEGRAM_CHAT_ID)) return;
    let s = t.reply_to_message;
    if (!s) return;
    let o = await N.doc(`tgMap/${s.message_id}`).get();
    if (!o.exists) return;
    let i = o.data().uid, r = t.from && (t.from.first_name || t.from.username) || "Support";
    await Wn(i, "staff", n.slice(0, 1e3), { via: "telegram", by: `tg:${r}` }), await N.runTransaction(async (c) => {
      T.notify(c, i, "Support replied", n.slice(0, 140), "support");
    }), await Zt("sendMessage", { chat_id: a, text: "\u2713 \u09AA\u09CD\u09B2\u09C7\u09AF\u09BC\u09BE\u09B0\u0995\u09C7 \u09AA\u09BE\u09A0\u09BE\u09A8\u09CB \u09B9\u09AF\u09BC\u09C7\u099B\u09C7", reply_to_message_id: t.message_id });
  }
  Pr.__kind = "hook";
  oe.telegramHook = Pr;
  oe.__net = Or;
  oe.__faq = { faqMatch: _o };
  var Va = null;
  try {
    Va = _t();
  } catch {
    Va = null;
  }
  var Br = (e) => ya(e && e.createdAt), El = () => {
    let e = new Date(Date.now() + 216e5);
    return e.setUTCHours(0, 0, 0, 0), e.getTime() - 6 * 36e5;
  }, Er = (e, t) => ({
    kind: "deposit",
    id: e,
    trxId: t.trxId || "",
    username: t.username || "",
    uid: t.uid || "",
    method: t.methodName || t.methodId || "",
    amount: F(t.amount),
    from: t.senderNumber || "",
    to: t.accountNumber || "",
    holder: t.holderName || "",
    status: t.status || "",
    at: Br(t),
    reviewedBy: t.reviewedBy || "",
    shot: t.screenshotPath || "",
    shotStore: t.screenshotStore || "",
    bank: t.bankName ? `${t.bankName}${t.branch ? ", " + t.branch : ""}` : ""
  }), Cl = (e, t) => ({
    kind: "withdraw",
    id: e,
    trxId: t.payTrxId || "",
    username: t.username || "",
    uid: t.uid || "",
    method: t.methodName || t.methodId || "",
    amount: F(t.net || t.amount),
    from: t.fromNumber || "",
    to: t.accountNumber || "",
    holder: t.holderName || "",
    status: t.status || "",
    at: Br(t),
    reviewedBy: t.reviewedBy || "",
    shot: t.proofKey || "",
    shotStore: t.proofKey ? "s3" : "",
    bank: t.bankName ? `${t.bankName}${t.branch ? ", " + t.branch : ""}` : ""
  });
  async function Il(e, t, a, n) {
    let s = "%" + a.replace(/[\\%_]/g, (r) => "\\" + r) + "%", o = t.map((r, c) => `coalesce(data->>'${r}','') ilike $1`).join(" or ");
    return (await Va.sql.unsafe(`select id, data from public.docs where collection = $2 and (${o}) order by coalesce((data->'createdAt'->>'__ts')::bigint, 0) desc limit ${n}`, [s, e])).map((r) => [r.id, r.data]);
  }
  async function Dl(e, t, a, n) {
    let s = await N.collection(e).orderBy("createdAt", "desc").limit(5e3).get(), o = a.toLowerCase();
    return s.docs.filter((i) => t.some((r) => String(i.data()[r] || "").toLowerCase().includes(o))).slice(0, n).map((i) => [i.id, i.data()]);
  }
  oe.adminTrxSearch = $e({ region: ye, timeoutSeconds: 60 }, async (e) => {
    T.requireRole(e, ["super", "finance", "support"]);
    let t = e.data || {}, a = ["deposit", "withdraw"].includes(t.kind) ? t.kind : "all", n = ["today", "approved", "pending", "dup"].includes(t.list) ? t.list : "";
    if (n === "dup") {
      let r = await N.collection("auditLogs").where("action", "==", "duplicate_trx_attempt").orderBy("at", "desc").limit(60).get(), c = [...new Set(r.docs.map((u) => u.data().actorUid).filter(Boolean))], d = {};
      return (await Promise.all(c.map((u) => N.doc(`users/${u}`).get()))).forEach((u) => {
        u.exists && (d[u.id] = u.data().username || "");
      }), { results: r.docs.map((u) => {
        let m = u.data(), l = m.detail || {};
        return { kind: "dup", id: u.id, trxId: l.trxId || "", method: l.methodId || "", username: d[m.actorUid] || "", uid: m.actorUid || "", count: F(l.count), at: ya(m.at) };
      }) };
    }
    if (n) {
      let c = (await N.collection("deposits").where("createdAt", ">=", El()).orderBy("createdAt", "desc").limit(500).get()).docs.map((d) => Er(d.id, d.data()));
      return n !== "today" && (c = c.filter((d) => d.status === n)), { results: c.slice(0, 200) };
    }
    let s = T.str(t.q, { min: 2, max: 60, label: "Search" }), o = Va && Va.sql ? Il : Dl, i = [];
    return a !== "withdraw" && (await o("deposits", ["trxId", "senderNumber", "username", "accountNumber"], s, 40)).forEach(([r, c]) => i.push(Er(r, c))), a !== "deposit" && (await o("withdrawals", ["payTrxId", "accountNumber", "username", "fromNumber"], s, 40)).forEach(([r, c]) => i.push(Cl(r, c))), i.sort((r, c) => c.at - r.at), { results: i.slice(0, 60) };
  });
});

// src/tgadmin.js
var Ya = E((Qt) => {
  "use strict";
  var { onCall: Jn } = z(), mt = G(), { db: ae, admin: jr, HttpsError: Xt, REGION: Zn } = mt, tt = () => globalThis.__ENV || process.env, Gr = { fetch: (e, t = {}) => fetch(e, { signal: AbortSignal.timeout(8e3), ...t }) }, ko = (e) => Number.isFinite(Number(e)) ? Number(e) : 0, xr = () => new Date(Date.now() + 6 * 36e5).toISOString().slice(0, 10), So = (e) => {
    let t = String(e || "");
    return t.length > 7 ? t.slice(0, 3) + "xxxx" + t.slice(-3) : t;
  }, Vn = (e) => "\u09F3" + Number(e || 0).toLocaleString("en-IN"), le = (e) => String(e ?? "").replace(/[&<>]/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[t]), ba = () => !!(tt().TELEGRAM_ADMIN_BOT_TOKEN && tt().TELEGRAM_ADMIN_CHAT_ID);
  async function St(e, t) {
    let a = tt().TELEGRAM_ADMIN_BOT_TOKEN;
    if (!a) return null;
    try {
      return await (await Gr.fetch(`https://api.telegram.org/bot${a}/${e}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(t) })).json();
    } catch {
      return null;
    }
  }
  var Xn = (e, t = {}) => St("sendMessage", { chat_id: tt().TELEGRAM_ADMIN_CHAT_ID, text: e, parse_mode: "HTML", disable_web_page_preview: !0, ...t }), Ye = (e, t, a = {}) => St("sendMessage", { chat_id: e, text: t, parse_mode: "HTML", disable_web_page_preview: !0, ...a }), Yn = (e) => ({ reply_markup: { inline_keyboard: e } });
  async function qr(e) {
    let t = await ae.doc(`tgAdmins/${e}`).get();
    if (!t.exists) return null;
    let a = t.data().uid, n = null;
    try {
      n = await jr.auth().getUser(a);
    } catch {
      return null;
    }
    let s = n.customClaims || {};
    return n.disabled || s.admin !== !0 ? null : { uid: a, claims: s, name: t.data().name || "" };
  }
  async function zn(e, t, a) {
    let n = vo()[t];
    if (!n) throw new Xt("not-found", "Unknown action.");
    return n({ data: a, auth: { uid: e.uid, token: { ...e.claims, uid: e.uid } }, fn: t, rawRequest: { headers: { "user-agent": "telegram-admin-bot" }, ip: "" } });
  }
  var To = async (e) => await Mt().__ctl.ownerUid() === e;
  async function Hr(e, t, a) {
    a && a.ok && a.result && await ae.doc(`tgAdminMsg/${e}_${t}`).set({ chat: a.result.chat.id, mid: a.result.message_id, at: Date.now() });
  }
  async function Rl(e) {
    if (!ba()) return;
    let t = await ae.doc(`deposits/${e}`).get();
    if (!t.exists) return;
    let a = t.data(), n = `\u{1F4B0} <b>\u09A8\u09A4\u09C1\u09A8 \u09A1\u09BF\u09AA\u09CB\u099C\u09BF\u099F</b> #${le(e.slice(-6))}
${le(a.username || "")} \xB7 <b>${Vn(a.amount)}</b> \xB7 ${le(a.methodName || a.methodId)}
TrxID: <code>${le(a.trxId)}</code>
\u09AA\u09BE\u09A0\u09BE\u09A8\u09CB: ${le(So(a.senderNumber))} \u2192 ${le(So(a.accountNumber))}`;
    await Hr("dep", e, await Xn(n, Yn([[{ text: "\u2705 \u0985\u09A8\u09C1\u09AE\u09CB\u09A6\u09A8", callback_data: `d:a:${e}` }, { text: "\u274C \u09AC\u09BE\u09A4\u09BF\u09B2", callback_data: `d:r:${e}` }], [{ text: "\u23F3 \u09AA\u09CD\u09B0\u09B8\u09C7\u09B8\u09BF\u0982", callback_data: `d:p:${e}` }]])));
  }
  async function Ml(e) {
    if (!ba()) return;
    let t = await ae.doc(`withdrawals/${e}`).get();
    if (!t.exists) return;
    let a = t.data(), n = `\u{1F4E4} <b>\u09A8\u09A4\u09C1\u09A8 \u0989\u0987\u09A5\u09A1\u09CD\u09B0</b> #${le(e.slice(-6))}
${le(a.username || "")} \xB7 <b>${Vn(a.net || a.amount)}</b> \u09AA\u09BE\u09A0\u09BE\u09A4\u09C7 \u09B9\u09AC\u09C7 \xB7 ${le(a.methodName || a.methodId)}
\u09A8\u09AE\u09CD\u09AC\u09B0: <code>${le(a.accountNumber)}</code>${a.holderName ? " \xB7 " + le(a.holderName) : ""}
(\u099F\u09BE\u0995\u09BE \u09AA\u09BE\u09A0\u09BE\u09A8\u09CB\u09B0 \u09AA\u09B0\u09C7\u0987 "\u09AA\u09BE\u09A0\u09BE\u09A8\u09CB \u09B9\u09AF\u09BC\u09C7\u099B\u09C7" \u099A\u09BE\u09AA\u09C1\u09A8)`;
    await Hr("wd", e, await Xn(n, Yn([[{ text: "\u2705 \u09AA\u09BE\u09A0\u09BE\u09A8\u09CB \u09B9\u09AF\u09BC\u09C7\u099B\u09C7", callback_data: `w:a:${e}` }, { text: "\u274C \u09AC\u09BE\u09A4\u09BF\u09B2", callback_data: `w:r:${e}` }]])));
  }
  async function Fr(e, t, a) {
    if (!ba()) return;
    let n = await ae.doc(`tgAdminMsg/${e}_${t}`).get();
    if (!n.exists) return;
    let { chat: s, mid: o } = n.data();
    await St("editMessageReplyMarkup", { chat_id: s, message_id: o, reply_markup: { inline_keyboard: [] } }), await St("sendMessage", { chat_id: s, text: a, reply_to_message_id: o, parse_mode: "HTML" }), await n.ref.delete();
  }
  async function Ol(e, t, a, n) {
    if (!ba()) return;
    let s = await ae.doc(`users/${a}`).get(), o = le(s.exists && (s.data().name || s.data().username) || "\u09B8\u09CD\u099F\u09BE\u09AB"), i = new Date(Date.now() + 6 * 36e5).toISOString().slice(11, 16);
    return Fr(e, t, `${n ? "\u2705" : "\u274C"} ${o} ${e === "dep" ? n ? "\u0985\u09A8\u09C1\u09AE\u09CB\u09A6\u09A8 \u0995\u09B0\u09C7\u099B\u09C7\u09A8" : "\u09AC\u09BE\u09A4\u09BF\u09B2 \u0995\u09B0\u09C7\u099B\u09C7\u09A8" : n ? "\u09AA\u09BE\u09A0\u09BE\u09A8\u09CB \u09B9\u09AF\u09BC\u09C7\u099B\u09C7 \u09B2\u09BF\u0996\u09C7\u099B\u09C7\u09A8" : "\u09AC\u09BE\u09A4\u09BF\u09B2 \u0995\u09B0\u09C7\u099B\u09C7\u09A8"} \xB7 ${i}`);
  }
  var Ll = (e) => {
    Promise.resolve().then(e).catch(() => {
    });
  };
  async function Ul(e) {
    if (ba()) return Xn(le(e));
    let t = Ao();
    if (t.__net && tt().TELEGRAM_BOT_TOKEN && tt().TELEGRAM_CHAT_ID)
      try {
        await t.__net.fetch(`https://api.telegram.org/bot${tt().TELEGRAM_BOT_TOKEN}/sendMessage`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ chat_id: tt().TELEGRAM_CHAT_ID, text: e }) });
      } catch {
      }
    return null;
  }
  Qt.adminTgLinkCode = Jn({ region: Zn }, async (e) => {
    let t = mt.authUid(e);
    if (e.auth.token.admin !== !0 || e.auth.token.role === "payout") throw new Xt("permission-denied", "\u09B6\u09C1\u09A7\u09C1 \u0985\u09CD\u09AF\u09BE\u09A1\u09AE\u09BF\u09A8\u09B0\u09BE \u099F\u09C7\u09B2\u09BF\u0997\u09CD\u09B0\u09BE\u09AE \u09B2\u09BF\u0982\u0995 \u0995\u09B0\u09A4\u09C7 \u09AA\u09BE\u09B0\u09AC\u09C7\u09A8\u0964");
    let a = String(1e5 + Math.floor(Math.random() * 9e5));
    await ae.doc(`tgLinkCodes/${a}`).set({ uid: t, exp: Date.now() + 10 * 6e4 });
    let n = await ae.doc(`users/${t}`).get();
    return { code: a, linked: !!(n.exists && n.data().tgAdminId), bot: tt().TELEGRAM_ADMIN_BOT_NAME || "" };
  });
  Qt.adminTgUnlink = Jn({ region: Zn }, async (e) => {
    let t = mt.authUid(e);
    if (e.auth.token.admin !== !0) throw new Xt("permission-denied", "Not allowed.");
    let a = typeof (e.data || {}).uid == "string" && e.data.uid ? e.data.uid : t;
    if (a !== t && !await To(t)) throw new Xt("permission-denied", "\u0985\u09A8\u09CD\u09AF\u09C7\u09B0 \u09B2\u09BF\u0982\u0995 \u09B6\u09C1\u09A7\u09C1 \u09AE\u09BE\u09B2\u09BF\u0995 \u0995\u09BE\u099F\u09A4\u09C7 \u09AA\u09BE\u09B0\u09AC\u09C7\u09A8\u0964");
    let n = await ae.doc(`users/${a}`).get(), s = n.exists ? n.data().tgAdminId : "";
    return s && await ae.doc(`tgAdmins/${s}`).delete(), await ae.doc(`users/${a}`).set({ tgAdminId: "" }, { merge: !0 }), mt.audit(null, t, "tg_unlinked", { uid: a }), { ok: !0 };
  });
  Qt.adminTgSetup = Jn({ region: Zn }, async (e) => {
    let t = await Mt().__ctl.requireOwner(e), a = tt(), n = ["TELEGRAM_ADMIN_BOT_TOKEN", "TELEGRAM_ADMIN_CHAT_ID", "TELEGRAM_ADMIN_WEBHOOK_SECRET"].filter((c) => !a[c]);
    if (n.length) throw new Xt("failed-precondition", "Supabase Secrets \u098F \u09A8\u09C7\u0987: " + n.join(", "));
    let s = (a.SUPABASE_URL || "").replace(/\/+$/, ""), o = await St("setWebhook", { url: `${s}/functions/v1/api/tgadmin`, secret_token: a.TELEGRAM_ADMIN_WEBHOOK_SECRET, allowed_updates: ["message", "callback_query"] });
    if (!o || !o.ok) throw new Xt("failed-precondition", "\u099F\u09C7\u09B2\u09BF\u0997\u09CD\u09B0\u09BE\u09AE webhook \u09AC\u09B8\u09C7\u09A8\u09BF: " + (o && o.description || "\u099F\u09CB\u0995\u09C7\u09A8 \u09AD\u09C1\u09B2 \u09AC\u09BE \u09A8\u09C7\u099F\u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u0995 \u09B8\u09AE\u09B8\u09CD\u09AF\u09BE"));
    let i = await Xn("\u2705 DEEMBD \u0985\u09CD\u09AF\u09BE\u09A1\u09AE\u09BF\u09A8 \u09AC\u099F \u099A\u09BE\u09B2\u09C1 \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964 \u09AA\u09CD\u09B0\u09A4\u09CD\u09AF\u09C7\u0995\u09C7 \u09B8\u09BE\u0987\u099F\u09C7\u09B0 Roles \u09AA\u09C7\u099C \u09A5\u09C7\u0995\u09C7 \u0995\u09CB\u09A1 \u09A8\u09BF\u09AF\u09BC\u09C7 \u098F\u0996\u09BE\u09A8\u09C7 /link \u0995\u09CB\u09A1 \u09B2\u09BF\u0996\u09C1\u09A8\u0964");
    if (!i || !i.ok) throw new Xt("failed-precondition", "\u0997\u09CD\u09B0\u09C1\u09AA\u09C7 \u09AE\u09C7\u09B8\u09C7\u099C \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF: " + (i && i.description || "") + " \u2014 TELEGRAM_ADMIN_CHAT_ID \u09A0\u09BF\u0995 \u0986\u099B\u09C7 \u0995\u09BF\u09A8\u09BE, \u09AC\u099F \u0997\u09CD\u09B0\u09C1\u09AA\u09C7 Admin \u0995\u09BF\u09A8\u09BE \u09A6\u09C7\u0996\u09C1\u09A8\u0964");
    let r = await ae.collection("tgAdmins").limit(50).get();
    return mt.audit(null, t, "tg_setup", {}), { ok: !0, linked: r.size };
  });
  Qt.adminTgStatus = Jn({ region: Zn }, async (e) => {
    mt.requireRole(e, ["super"]);
    let t = await ae.collection("tgAdmins").limit(50).get();
    return { configured: ba(), webhookSecret: !!tt().TELEGRAM_ADMIN_WEBHOOK_SECRET, linked: t.docs.map((a) => ({ tgId: a.id, uid: a.data().uid, name: a.data().name || "" })) };
  });
  async function Pl(e) {
    let t = e.chat && e.chat.id, a = e.from || {}, n = String(e.text || "").trim(), [s, ...o] = n.split(/\s+/), i = s.replace(/@\w+$/, "").toLowerCase();
    if (i === "/id" || i === "/start") return Ye(t, `\u098F\u0987 \u099A\u09CD\u09AF\u09BE\u099F\u09C7\u09B0 \u0986\u0987\u09A1\u09BF: <code>${t}</code>
\u0986\u09AA\u09A8\u09BE\u09B0 \u099F\u09C7\u09B2\u09BF\u0997\u09CD\u09B0\u09BE\u09AE \u0986\u0987\u09A1\u09BF: <code>${a.id}</code>`);
    if (i === "/link") {
      let u = String(o[0] || "").replace(/\D/g, ""), m = ae.doc(`tgLinkCodes/${u}`), l = u ? await m.get() : null;
      if (!l || !l.exists || ko(l.data().exp) < Date.now()) return Ye(t, "\u274C \u0995\u09CB\u09A1 \u09AD\u09C1\u09B2 \u09AC\u09BE \u09AE\u09C7\u09AF\u09BC\u09BE\u09A6 \u09B6\u09C7\u09B7\u0964 \u09B8\u09BE\u0987\u099F \u09A5\u09C7\u0995\u09C7 \u09A8\u09A4\u09C1\u09A8 \u0995\u09CB\u09A1 \u09A8\u09BF\u09A8\u0964");
      let f = l.data().uid;
      await m.delete();
      let p = await ae.doc(`users/${f}`).get(), w = p.exists ? p.data().tgAdminId : "";
      w && w !== String(a.id) && await ae.doc(`tgAdmins/${w}`).delete();
      let h = null;
      try {
        h = await jr.auth().getUser(f);
      } catch {
      }
      let y = h && h.customClaims || {};
      if (!h || h.disabled || y.admin !== !0) return Ye(t, "\u274C \u098F\u0987 \u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F \u09B8\u09CD\u099F\u09BE\u09AB \u09A8\u09AF\u09BC \u09AC\u09BE \u09AC\u09CD\u09B2\u0995 \u0995\u09B0\u09BE\u0964");
      let S = p.exists && (p.data().name || p.data().username) || "";
      return await ae.doc(`tgAdmins/${a.id}`).set({ uid: f, name: S, role: y.role || "", at: Date.now() }), await ae.doc(`users/${f}`).set({ tgAdminId: String(a.id) }, { merge: !0 }), mt.audit(null, f, "tg_linked", { tgId: a.id }), Ye(t, `\u2705 \u09B2\u09BF\u0982\u0995 \u09B9\u09AF\u09BC\u09C7\u099B\u09C7: ${le(S)} \xB7 ${le(y.role || "")}`);
    }
    let r = await qr(a.id);
    if (!r)
      return i.startsWith("/") ? Ye(t, "\u0986\u09AA\u09A8\u09BF \u09B2\u09BF\u0982\u0995 \u0995\u09B0\u09BE \u09A8\u09C7\u0987\u0964 \u09B8\u09BE\u0987\u099F\u09C7\u09B0 Roles \u09AA\u09C7\u099C \u09A5\u09C7\u0995\u09C7 \u0995\u09CB\u09A1 \u09A8\u09BF\u09AF\u09BC\u09C7 /link \u0995\u09CB\u09A1 \u09B2\u09BF\u0996\u09C1\u09A8\u0964") : null;
    let c = await To(r.uid);
    if (["/aaj", "/block", "/unblock", "/stop", "/start_wd"].includes(i) && !c) return Ye(t, "\u{1F512} \u098F\u0987 \u0995\u09AE\u09BE\u09A8\u09CD\u09A1 \u09B6\u09C1\u09A7\u09C1 \u09B8\u09BE\u0987\u099F\u09C7\u09B0 \u09AE\u09BE\u09B2\u09BF\u0995 (Super Admin) \u09A6\u09BF\u09A4\u09C7 \u09AA\u09BE\u09B0\u09AC\u09C7\u09A8\u0964");
    if (i === "/aaj") {
      let u = await ae.doc(`books/d_${xr()}`).get(), m = u.exists ? u.data() : {}, [l, f] = await Promise.all([ae.collection("deposits").where("status", "==", "pending").limit(500).get(), ae.collection("withdrawals").where("status", "==", "pending").limit(500).get()]);
      return Ye(t, `\u{1F4CA} <b>\u0986\u099C (${xr()})</b>
\u09A1\u09BF\u09AA\u09CB\u099C\u09BF\u099F: ${Vn(m.dep)} (${ko(m.depN)}\u099F\u09BE)
\u0989\u0987\u09A5\u09A1\u09CD\u09B0: ${Vn(m.wdNet)} (${ko(m.wdN)}\u099F\u09BE)
\u09AC\u09BE\u0995\u09BF: \u09A1\u09BF\u09AA\u09CB\u099C\u09BF\u099F ${l.size}\u099F\u09BE \xB7 \u0989\u0987\u09A5\u09A1\u09CD\u09B0 ${f.size}\u099F\u09BE
<i>\u09B9\u09BF\u09B8\u09BE\u09AC \u09AA\u09CD\u09B0\u09A4\u09BF \u09E7\u09EB \u09AE\u09BF\u09A8\u09BF\u099F\u09C7 \u0986\u09AA\u09A1\u09C7\u099F \u09B9\u09AF\u09BC\u0964</i>`);
    }
    if (i === "/block" || i === "/unblock") {
      let u = String(o[0] || "").replace(/^@/, "").toLowerCase();
      if (!u) return Ye(t, "\u09B2\u09BF\u0996\u09C1\u09A8: /block username");
      let m = await ae.collection("users").where("username", "==", u).limit(1).get();
      if (m.empty) return Ye(t, "\u274C \u098F\u0987 username \u09AA\u09BE\u0993\u09AF\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964");
      let l = m.docs[0], f = i === "/block";
      return Ye(t, `${f ? "\u26D4 \u09AC\u09CD\u09B2\u0995" : "\u2705 \u0986\u09A8\u09AC\u09CD\u09B2\u0995"} \u0995\u09B0\u09AC\u09C7\u09A8? ${le(l.data().name || u)} (${le(l.data().role || "")})`, Yn([[{ text: f ? "\u09B9\u09CD\u09AF\u09BE\u0981, \u09AC\u09CD\u09B2\u0995" : "\u09B9\u09CD\u09AF\u09BE\u0981, \u0986\u09A8\u09AC\u09CD\u09B2\u0995", callback_data: `b:${f ? 1 : 0}:${l.id}` }, { text: "\u09A8\u09BE", callback_data: "x" }]]));
    }
    if (i === "/stop" || i === "/start_wd") {
      let u = i === "/stop";
      return Ye(t, u ? "\u{1F6D1} \u09B8\u09AC \u0989\u0987\u09A5\u09A1\u09CD\u09B0 \u09B8\u09BE\u09AE\u09AF\u09BC\u09BF\u0995 \u09AC\u09A8\u09CD\u09A7 \u0995\u09B0\u09AC\u09C7\u09A8?" : "\u25B6\uFE0F \u0989\u0987\u09A5\u09A1\u09CD\u09B0 \u0986\u09AC\u09BE\u09B0 \u099A\u09BE\u09B2\u09C1 \u0995\u09B0\u09AC\u09C7\u09A8?", Yn([[{ text: u ? "\u09B9\u09CD\u09AF\u09BE\u0981, \u09AC\u09A8\u09CD\u09A7" : "\u09B9\u09CD\u09AF\u09BE\u0981, \u099A\u09BE\u09B2\u09C1", callback_data: u ? "s:1" : "s:0" }, { text: "\u09A8\u09BE", callback_data: "x" }]]));
    }
    return i === "/help" || i.startsWith("/") ? Ye(t, `\u0995\u09AE\u09BE\u09A8\u09CD\u09A1:
/id \u2014 \u0986\u0987\u09A1\u09BF \u09A6\u09C7\u0996\u09C1\u09A8
/link \u0995\u09CB\u09A1 \u2014 \u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F \u09B2\u09BF\u0982\u0995${c ? `
/aaj \u2014 \u0986\u099C\u0995\u09C7\u09B0 \u09B9\u09BF\u09B8\u09BE\u09AC
/block username \xB7 /unblock username
/stop \u2014 \u09B8\u09AC \u0989\u0987\u09A5\u09A1\u09CD\u09B0 \u09AC\u09A8\u09CD\u09A7 \xB7 /start_wd \u2014 \u099A\u09BE\u09B2\u09C1` : ""}`) : null;
  }
  async function Bl(e) {
    let t = String(e.data || ""), a = (c, d) => St("answerCallbackQuery", { callback_query_id: e.id, text: c, show_alert: !!d });
    if (t === "x")
      return e.message && await St("editMessageReplyMarkup", { chat_id: e.message.chat.id, message_id: e.message.message_id, reply_markup: { inline_keyboard: [] } }), a("\u09A0\u09BF\u0995 \u0986\u099B\u09C7");
    let n = await qr(e.from && e.from.id);
    if (!n) return a("\u0986\u09AA\u09A8\u09BF \u09B2\u09BF\u0982\u0995 \u0995\u09B0\u09BE \u09A8\u09C7\u0987 \u09AC\u09BE \u09AC\u09CD\u09B2\u0995 \u0995\u09B0\u09BE\u0964", !0);
    let s = le(n.name || "\u09B8\u09CD\u099F\u09BE\u09AB"), [o, i, r] = t.split(":");
    try {
      if (o === "d")
        return i === "p" ? (await zn(n, "markDepositProcessing", { depositId: r }), a("\u09AA\u09CD\u09B0\u09B8\u09C7\u09B8\u09BF\u0982 \u09A6\u09C7\u0996\u09BE\u09A8\u09CB \u09B9\u099A\u09CD\u099B\u09C7")) : (await zn(n, "reviewDeposit", { depositId: r, action: i === "a" ? "approve" : "reject", note: i === "r" ? "Rejected from Telegram" : "" }), mt.audit(null, n.uid, "tg_action", { kind: "deposit", id: r, action: i }), a(i === "a" ? "\u2705 \u0985\u09A8\u09C1\u09AE\u09CB\u09A6\u09A8 \u09B9\u09AF\u09BC\u09C7\u099B\u09C7" : "\u274C \u09AC\u09BE\u09A4\u09BF\u09B2 \u09B9\u09AF\u09BC\u09C7\u099B\u09C7"));
      if (o === "w")
        return await zn(n, "reviewWithdrawal", { withdrawalId: r, action: i === "a" ? "approve" : "reject", note: i === "r" ? "Rejected from Telegram" : "" }), mt.audit(null, n.uid, "tg_action", { kind: "withdraw", id: r, action: i }), a(i === "a" ? "\u2705 \u09AA\u09BE\u09A0\u09BE\u09A8\u09CB \u09B9\u09AF\u09BC\u09C7\u099B\u09C7 \u09AC\u09B2\u09C7 \u09B2\u09C7\u0996\u09BE \u09B9\u09B2\u09CB" : "\u274C \u09AC\u09BE\u09A4\u09BF\u09B2 \u09B9\u09AF\u09BC\u09C7\u099B\u09C7");
      if (o === "b")
        return await zn(n, "setStaffBlocked", { uid: r, blocked: i === "1", reason: "Telegram" }), e.message && await St("editMessageText", { chat_id: e.message.chat.id, message_id: e.message.message_id, text: `${i === "1" ? "\u26D4 \u09AC\u09CD\u09B2\u0995" : "\u2705 \u0986\u09A8\u09AC\u09CD\u09B2\u0995"} \u09B9\u09AF\u09BC\u09C7\u099B\u09C7 \u2014 ${s}`, parse_mode: "HTML" }), a("\u09B9\u09AF\u09BC\u09C7\u099B\u09C7");
      if (o === "s") {
        if (!await To(n.uid)) return a("\u09B6\u09C1\u09A7\u09C1 \u09AE\u09BE\u09B2\u09BF\u0995", !0);
        let c = i === "1";
        return await ae.doc("settings/site").set({ withdraw: c ? { enabled: !1, notice: "\u0989\u0987\u09A5\u09A1\u09CD\u09B0 \u09B8\u09BE\u09AE\u09AF\u09BC\u09BF\u0995 \u09AC\u09A8\u09CD\u09A7 \u0986\u099B\u09C7\u0964 \u098F\u0995\u099F\u09C1 \u09AA\u09B0\u09C7 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09C1\u09A8\u0964" } : { enabled: !0 } }, { merge: !0 }), mt.audit(null, n.uid, c ? "wd_paused" : "wd_resumed", {}), e.message && await St("editMessageText", { chat_id: e.message.chat.id, message_id: e.message.message_id, text: c ? "\u{1F6D1} \u09B8\u09AC \u0989\u0987\u09A5\u09A1\u09CD\u09B0 \u09AC\u09A8\u09CD\u09A7\u0964 \u099A\u09BE\u09B2\u09C1 \u0995\u09B0\u09A4\u09C7 /start_wd" : "\u25B6\uFE0F \u0989\u0987\u09A5\u09A1\u09CD\u09B0 \u0986\u09AC\u09BE\u09B0 \u099A\u09BE\u09B2\u09C1", parse_mode: "HTML" }), a("\u09B9\u09AF\u09BC\u09C7\u099B\u09C7");
      }
    } catch (c) {
      return a("\u274C " + String(c.message || c).slice(0, 180), !0);
    }
    return a("");
  }
  async function xl(e) {
    if (e) {
      if (e.callback_query) return Bl(e.callback_query);
      if (e.message && e.message.text) return Pl(e.message);
    }
  }
  Qt.tgadminHook = xl;
  Qt.__tga = { newDeposit: Rl, newWithdraw: Ml, done: Fr, doneBy: Ol, alert: Ul, net: Gr, mask: So, later: Ll };
});

// src/adminctl.js
var Mt = E((Ot) => {
  "use strict";
  var { onCall: _a } = z(), me = G(), { db: He, admin: Qn, FieldValue: Kr, HttpsError: Ja, REGION: Aa } = me, Tt = (e) => Number.isFinite(Number(e)) ? Number(e) : 0, $o = () => new Date(Date.now() + 6 * 36e5).toISOString().slice(0, 10), Wr = "settings/owner", zr = "settings/staffLimits";
  async function ka() {
    let e = await He.doc(Wr).get();
    return e.exists && e.data().uid || "";
  }
  async function es(e) {
    let t = me.requireRole(e, ["super"]);
    if (e.auth.token.role !== "super") throw new Ja("permission-denied", "\u09B6\u09C1\u09A7\u09C1 Super Admin \u09AA\u09BE\u09B0\u09AC\u09C7\u09A8\u0964");
    let a = await ka();
    if (a && a !== t) throw new Ja("permission-denied", "\u09B6\u09C1\u09A7\u09C1 \u09B8\u09BE\u0987\u099F\u09C7\u09B0 \u09AE\u09BE\u09B2\u09BF\u0995 (Super Admin) \u098F\u099F\u09BE \u0995\u09B0\u09A4\u09C7 \u09AA\u09BE\u09B0\u09AC\u09C7\u09A8\u0964");
    return t;
  }
  Ot.ownerInfo = _a({ region: Aa }, async (e) => {
    let t = me.requireRole(e, ["super", "finance", "support", "content"]), a = await ka();
    !a && e.auth.token.role === "super" && (await He.runTransaction(async (s) => {
      let o = He.doc(Wr), i = await s.get(o);
      if (i.exists && i.data().uid) {
        a = i.data().uid;
        return;
      }
      s.set(o, { uid: t, at: Date.now() }), a = t;
    }), me.audit(null, t, "owner_set", { uid: t }));
    let n = await Xa();
    return { ownerUid: a, isOwner: a === t, limits: n };
  });
  async function Xa() {
    let e = await He.doc(zr).get(), t = e.exists ? e.data() : {};
    return { on: t.on === !0, maxOne: Tt(t.maxOne), maxDay: Tt(t.maxDay), credit: t.credit !== !1, idleMin: t.idleMin === void 0 ? 30 : Tt(t.idleMin), code: t.code === !0 };
  }
  Ot.saveStaffLimits = _a({ region: Aa }, async (e) => {
    let t = await es(e), a = e.data || {}, n = (r, c) => {
      let d = Math.round(Tt(r));
      if (d < 0 || d > 1e9) throw me.bad(c + " \u09A0\u09BF\u0995 \u09A8\u09AF\u09BC\u0964");
      return d;
    }, s = Math.round(Tt(a.idleMin === void 0 ? 30 : a.idleMin));
    if (s < 0 || s > 240) throw me.bad("\u0985\u099F\u09CB \u09B2\u0997\u0986\u0989\u099F\u09C7\u09B0 \u09B8\u09AE\u09AF\u09BC \u09E6\u2013\u09E8\u09EA\u09E6 \u09AE\u09BF\u09A8\u09BF\u099F\u0964");
    let o = { on: a.on === !0, maxOne: n(a.maxOne, "\u098F\u0995\u09AC\u09BE\u09B0\u09C7\u09B0 \u09B8\u09C0\u09AE\u09BE"), maxDay: n(a.maxDay, "\u09A6\u09BF\u09A8\u09C7\u09B0 \u09B8\u09C0\u09AE\u09BE"), credit: a.credit !== !1, idleMin: s, updatedAt: Date.now(), updatedBy: t };
    if (o.on && (!o.maxOne || !o.maxDay)) throw me.bad("\u09B8\u09C0\u09AE\u09BE \u099A\u09BE\u09B2\u09C1 \u0995\u09B0\u09A4\u09C7 \u09A6\u09C1\u099F\u09CB \u0985\u0999\u09CD\u0995\u0987 \u09A6\u09BF\u09A8\u0964");
    if (o.on && o.maxOne > o.maxDay) throw me.bad("\u098F\u0995\u09AC\u09BE\u09B0\u09C7\u09B0 \u09B8\u09C0\u09AE\u09BE \u09A6\u09BF\u09A8\u09C7\u09B0 \u09B8\u09C0\u09AE\u09BE\u09B0 \u099A\u09C7\u09AF\u09BC\u09C7 \u09AC\u09C7\u09B6\u09BF \u09B9\u09A4\u09C7 \u09AA\u09BE\u09B0\u09C7 \u09A8\u09BE\u0964");
    let i = await Xa();
    if (o.code = a.code === void 0 ? i.code : a.code === !0, o.code && !i.code) {
      let r = e.auth.token.session_id, c = r ? await He.doc(`staffOk/${r}`).get() : null;
      if (!c || !c.exists || c.data().uid !== t) throw new Ja("failed-precondition", "CODE_TEST: \u0986\u0997\u09C7 \u098F\u0995\u09AC\u09BE\u09B0 \u0987\u09AE\u09C7\u0987\u09B2\u09C7\u09B0 \u0995\u09CB\u09A1 \u09A6\u09BF\u09AF\u09BC\u09C7 \u09AA\u09B0\u09C0\u0995\u09CD\u09B7\u09BE \u0995\u09B0\u09C1\u09A8, \u09A4\u09BE\u09B0\u09AA\u09B0 \u099A\u09BE\u09B2\u09C1 \u09B9\u09AC\u09C7\u0964");
    }
    await He.doc(zr).set(o);
    try {
      fo().__code.reset();
    } catch {
    }
    return me.audit(null, t, "staff_limits", o), { ok: !0 };
  });
  Ot.staffSession = _a({ region: Aa }, async (e) => {
    if (me.authUid(e), e.auth.token.admin !== !0) return { idleMin: 0 };
    let t = await Xa();
    return { idleMin: await ka() === e.auth.uid ? 0 : t.idleMin };
  });
  Ot.setStaffBlocked = _a({ region: Aa }, async (e) => {
    let t = await es(e), a = e.data || {}, n = me.str(a.uid, { max: 128 }), s = a.blocked === !0, o = typeof a.reason == "string" ? a.reason.trim().slice(0, 200) : "";
    if (n === t) throw me.bad("\u09A8\u09BF\u099C\u09C7\u0995\u09C7 \u09AC\u09CD\u09B2\u0995 \u0995\u09B0\u09BE \u09AF\u09BE\u09AC\u09C7 \u09A8\u09BE\u0964");
    let i = await Qn.auth().getUser(n);
    if (!i.customClaims || i.customClaims.admin !== !0) throw me.bad("\u098F\u099F\u09BE \u09B8\u09CD\u099F\u09BE\u09AB \u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F \u09A8\u09AF\u09BC\u0964");
    return await Qn.auth().updateUser(n, { disabled: s }), await Qn.auth().revokeRefreshTokens(n), await He.doc(`users/${n}`).set({ staffBlocked: s, staffBlockReason: s ? o : "", staffBlockedAt: s ? Date.now() : 0 }, { merge: !0 }), me.audit(null, t, s ? "staff_blocked" : "staff_unblocked", { uid: n, reason: o }), { ok: !0 };
  });
  Ot.staffSignOutAll = _a({ region: Aa }, async (e) => {
    let t = await es(e), a = me.str((e.data || {}).uid, { max: 128 });
    return await Qn.auth().revokeRefreshTokens(a), me.audit(null, t, "staff_signed_out", { uid: a }), { ok: !0 };
  });
  var Za = class extends Ja {
    constructor(t) {
      super("failed-precondition", t), this.overLimit = !0;
    }
  }, jl = async (e) => e.auth.token.role === "super" && await ka() === e.auth.uid;
  async function Gl(e) {
    if (e.auth.token.role === "super") {
      let a = await ka();
      if (!a || a === e.auth.uid) return null;
    }
    let t = await Xa();
    return t.on ? t : null;
  }
  async function ql(e, t, a, n) {
    if (!t) return null;
    let s = He.doc(`staffDaily/${a}_${$o()}`), o = await e.get(s), i = o.exists ? Tt(o.data().approved) : 0, r = Tt(n);
    if (r > t.maxOne) throw new Za(`\u09F3${r} \u0986\u09AA\u09A8\u09BE\u09B0 \u098F\u0995\u09AC\u09BE\u09B0\u09C7\u09B0 \u09B8\u09C0\u09AE\u09BE\u09B0 (\u09F3${t.maxOne}) \u09AC\u09C7\u09B6\u09BF \u2014 Super Admin-\u098F\u09B0 \u0985\u09A8\u09C1\u09AE\u09A4\u09BF\u09B0 \u099C\u09A8\u09CD\u09AF \u09AA\u09BE\u09A0\u09BE\u09A8\u09CB \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964`);
    if (i + r > t.maxDay) throw new Za(`\u0986\u099C \u0986\u09AA\u09A8\u09BE\u09B0 \u09A6\u09BF\u09A8\u09C7\u09B0 \u09B8\u09C0\u09AE\u09BE (\u09F3${t.maxDay}) \u09AA\u09BE\u09B0 \u09B9\u09AF\u09BC\u09C7 \u09AF\u09BE\u09AC\u09C7 \u2014 Super Admin-\u098F\u09B0 \u0985\u09A8\u09C1\u09AE\u09A4\u09BF\u09B0 \u099C\u09A8\u09CD\u09AF \u09AA\u09BE\u09A0\u09BE\u09A8\u09CB \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964`);
    return () => e.set(s, { uid: a, day: $o(), approved: Kr.increment(r), count: Kr.increment(1), at: Date.now() }, { merge: !0 });
  }
  async function Hl(e, t, a) {
    if (!(!e || !e.overLimit))
      try {
        await He.doc(t).update({ needsSuper: !0, needsSuperBy: a, needsSuperAt: Date.now(), needsSuperWhy: e.message }), me.audit(null, a, "over_limit", { path: t });
      } catch {
      }
  }
  var Fl = (e) => e && typeof e == "object" && e.__ts ? e.__ts : e && e.toMillis ? e.toMillis() : typeof e == "number" ? e : 0, Vr = {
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
  }, Kl = { deposit_approved: "dep", withdraw_approved: "wd", payout_approved: "wd" };
  Ot.auditList = _a({ region: Aa }, async (e) => {
    if (me.requireRole(e, ["super"]), e.auth.token.role !== "super") throw new Ja("permission-denied", "\u09B6\u09C1\u09A7\u09C1 Super Admin\u0964");
    let t = e.data || {}, a = typeof t.actor == "string" ? t.actor.slice(0, 128) : "", n = typeof t.day == "string" && /^\d{4}-\d{2}-\d{2}$/.test(t.day) ? t.day : "", s = await He.collection("auditLogs").orderBy("at", "desc").limit(1500).get(), o = $o(), i = (l) => new Date(l + 6 * 36e5).toISOString().slice(0, 10), r = s.docs.map((l) => {
      let f = l.data(), p = Fl(f.at);
      return { id: l.id, at: p, day: i(p), actor: f.actorUid || "", action: f.action || "", label: Vr[f.action] || f.action || "", amount: Tt(f.detail && (f.detail.amount ?? f.detail.net ?? f.detail.delta)), detail: f.detail || {} };
    }), c = {};
    r.filter((l) => l.day === o && l.actor).forEach((l) => {
      let f = c[l.actor] = c[l.actor] || { actor: l.actor, actions: 0, dep: 0, depN: 0, wd: 0, wdN: 0 };
      f.actions++;
      let p = Kl[l.action];
      p && (f[p] += Math.abs(l.amount), f[p + "N"]++);
    });
    let d = [...new Set(r.map((l) => l.actor).concat(Object.keys(c)).filter(Boolean))].slice(0, 200), u = {};
    return await Promise.all(d.map(async (l) => {
      let f = await He.doc(`users/${l}`).get();
      f.exists && (u[l] = f.data().name || f.data().username || "");
    })), { list: r.filter((l) => (!a || l.actor === a) && (!n || l.day === n)).slice(0, Math.min(300, Math.max(20, Tt(t.limit) || 120))).map((l) => ({ ...l, name: u[l.actor] || (l.actor ? "\u09B8\u09BF\u09B8\u09CD\u099F\u09C7\u09AE/\u0985\u099C\u09BE\u09A8\u09BE" : "\u09B8\u09BF\u09B8\u09CD\u099F\u09C7\u09AE"), detail: void 0, uid: l.detail.uid || "", ref: l.detail.depositId || l.detail.withdrawalId || l.detail.path || "" })), today: Object.values(c).map((l) => ({ ...l, name: u[l.actor] || "" })), names: u };
  });
  async function Wl(e, t, a, n) {
    if (!t || t.admin !== !0) return;
    let s = String(a || "").replace(/\d+(\.\d+)+/g, "").slice(0, 200), o = He.doc(`staffDevices/${e}`), i = await o.get(), r = i.exists ? i.data().list || [] : [];
    if (r.includes(s) || (await o.set({ list: [s, ...r].slice(0, 12), at: Date.now() }, { merge: !0 }), !r.length)) return;
    let c = (await He.doc(`users/${e}`).get()).data() || {};
    try {
      await Ya().__tga.alert(`\u{1F514} \u09A8\u09A4\u09C1\u09A8 \u09A1\u09BF\u09AD\u09BE\u0987\u09B8 \u09A5\u09C7\u0995\u09C7 \u09B8\u09CD\u099F\u09BE\u09AB \u09B2\u0997\u0987\u09A8
${c.name || c.username || e} (${t.role || ""})
${String(a || "").slice(0, 120)}
IP: ${n || "-"}
\u0986\u09AA\u09A8\u09BF \u09A8\u09BE \u099A\u09BF\u09A8\u09B2\u09C7 \u09B8\u09BE\u0987\u099F \u09A5\u09C7\u0995\u09C7 \u09AC\u09CD\u09B2\u0995 \u0995\u09B0\u09C1\u09A8\u0964`);
    } catch {
    }
  }
  Ot.__ctl = { staffLoginCheck: Wl, ACT_BN: Vr, ownerUid: ka, requireOwner: es, getLimits: Xa, prep: Gl, txCheck: ql, markWaiting: Hl, isOwnerCall: jl, OverLimit: Za };
});

// src/auth.js
var Io = E((Qa) => {
  "use strict";
  var zl = er(), { onCall: Jr } = z(), be = G(), { db: Fe, admin: No, FieldValue: ea, HttpsError: Eo, REGION: Co } = be, Yr = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", Vl = () => Array.from({ length: 8 }, () => Yr[ve("crypto").randomInt(0, Yr.length)]).join("");
  async function ts(e, t = "", a = "") {
    let n = Fe.doc(`users/${e}`), s = /@phone\.deembd\.invalid$/i.test(t) ? "phone" : /@tg\.deembd\.invalid$/i.test(t) ? "telegram" : "";
    if (s && (t = ""), (await n.get()).exists) return;
    let o = null;
    for (let i = 0; i < 8 && !o; i++) {
      let r = Vl();
      try {
        await Fe.doc(`referralCodes/${r}`).create({ uid: e }), o = r;
      } catch (c) {
        if (c.code !== 6 && !/ALREADY_EXISTS/.test(String(c))) throw c;
      }
    }
    if (!o) throw new Eo("internal", "Could not allocate referral code.");
    await Fe.runTransaction(async (i) => {
      (await i.get(n)).exists || (i.set(n, {
        email: t,
        name: a,
        username: "",
        phone: "",
        photoURL: "",
        role: "user",
        status: "active",
        ...s ? { loginVia: s } : {},
        referralCode: o,
        referredBy: "",
        profileComplete: !1,
        signupRewardsGiven: !1,
        balances: { main: 0, winning: 0, referral: 0, commission: 0 },
        createdAt: ea.serverTimestamp(),
        lastLoginAt: null,
        lastSeenAt: null
      }), be.bumpStats(i, { totalUsers: 1 }));
    });
  }
  Qa.onAuthCreate = zl.region(Co).auth.user().onCreate((e) => ts(e.uid, e.email || "", e.displayName || ""));
  Qa.completeRegistration = Jr({ region: Co }, async (e) => {
    let t = be.authUid(e), a = e.data || {}, n = be.str(a.name, { min: 2, max: 60, label: "Name" }), s = be.str(a.username, { min: 3, max: 20, label: "Username", pattern: /^[A-Za-z0-9_]+$/ }).toLowerCase(), o = be.str(a.phone, { min: 8, max: 16, label: "Phone", pattern: /^\+?[0-9]{8,15}$/ }), i = typeof a.referralCode == "string" ? a.referralCode.trim().toUpperCase() : "", r = await No.auth().getUser(t);
    await ts(t, r.email || "", n);
    let c = "";
    if (i) {
      let d = await Fe.doc(`referralCodes/${i}`).get();
      if (!d.exists) throw be.bad("Referral code not found.");
      if (d.data().uid === t) throw be.bad("You cannot use your own referral code.");
      c = d.data().uid;
    }
    return await Fe.runTransaction(async (d) => {
      let u = Fe.doc(`users/${t}`);
      if ((await d.get(u)).data().profileComplete) return;
      let l = Fe.doc(`usernames/${s}`);
      if ((await d.get(l)).exists) throw new Eo("already-exists", "Username is already taken.");
      d.set(l, { uid: t }), d.update(u, { name: n, username: s, phone: o, referredBy: c, profileComplete: !0 });
    }), await No.auth().updateUser(t, { displayName: n }), { ok: !0 };
  });
  Qa.bootstrap = Jr({ region: Co }, async (e) => {
    let t = be.authUid(e), a = await No.auth().getUser(t);
    await ts(t, a.email || "", a.displayName || "");
    let n = Fe.doc(`users/${t}`), s = await be.siteSettings(), o = be.round2(Number(s.welcomeBonus) || 0), i = be.round2(Number(s.referral?.signupReward) || 0);
    if ((await Fe.runTransaction(async (d) => {
      let m = (await d.get(n)).data();
      if (m.status !== "active") return { banned: !0 };
      let l = /@phone\.deembd\.invalid$/i.test(a.email || "") && !(m.telegram && m.telegram.key), f = a.emailVerified && m.profileComplete && !m.signupRewardsGiven && !l, p = null;
      f && m.referredBy && i > 0 && (p = await d.get(Fe.doc(`users/${m.referredBy}`)));
      let w = { lastLoginAt: ea.serverTimestamp(), lastSeenAt: ea.serverTimestamp() };
      if (f && (w.signupRewardsGiven = !0, o > 0 && (w["balances.main"] = ea.increment(o), be.ledger(d, { uid: t, type: "bonus", direction: "in", amount: o, bucket: "main", note: "Welcome bonus" }), be.notify(d, t, "Welcome!", `${o} welcome bonus has been added to your wallet.`, "bonus")), p && p.exists && p.data().status === "active")) {
        let h = m.referredBy;
        d.update(Fe.doc(`users/${h}`), { "balances.referral": ea.increment(i) }), be.ledger(d, { uid: h, type: "referral", direction: "in", amount: i, bucket: "referral", note: `Referral: ${m.username}` }), be.notify(d, h, "New referral", `${m.username} joined with your code. +${i}`, "referral"), d.set(Fe.doc(`referrals/${t}`), {
          referrerUid: h,
          referredUid: t,
          referredName: m.username,
          rewardAmount: i,
          commissionTotal: 0,
          createdAt: ea.serverTimestamp()
        }), be.bumpStats(d, { totalReferrals: 1 });
      }
      return d.update(n, w), { banned: !1 };
    })).banned) throw new Eo("permission-denied", "This account is banned.");
    let c = (e.rawRequest?.headers?.["x-forwarded-for"] || e.rawRequest?.ip || "").toString().split(",")[0].trim();
    await Fe.collection("loginHistory").add({
      uid: t,
      at: ea.serverTimestamp(),
      ip: c,
      ua: (e.rawRequest?.headers?.["user-agent"] || "").toString().slice(0, 300)
    });
    try {
      await Mt().__ctl.staffLoginCheck(t, e.auth.token, (e.rawRequest?.headers?.["user-agent"] || "").toString(), c);
    } catch {
    }
    return { ok: !0, emailVerified: a.emailVerified };
  });
  Qa.ensureUserDoc = ts;
});

// src/payrot.js
var Mo = E((Op, tc) => {
  "use strict";
  var ta = G(), { db: en } = ta, Xr = 864e5, Yl = 25e3, Qr = 30, B = (e) => Number.isFinite(Number(e)) ? Number(e) : 0, Do = (e) => new Date(e + 6 * 36e5).toISOString().slice(0, 10), aa = (e) => B(e.cycleLimit) > 0, as = (e) => B(e.cycleReceived), Ro = (e) => B(e.cycleReserved), ec = (e) => aa(e) ? Math.max(0, ta.round2(B(e.cycleLimit) - as(e) - Ro(e))) : 1 / 0, Zr = (e, t) => B(e.priority) - B(t.priority) || B(e.lastActivatedAt) - B(t.lastActivatedAt) || B(e.createdAt) - B(t.createdAt) || String(e.id).localeCompare(String(t.id));
  function Jl(e, t = {}) {
    return {
      accountId: e.id,
      methodId: e.methodId,
      cycleNo: B(e.cycleNo) || 1,
      receivedAmount: as(e),
      limit: B(e.cycleLimit),
      activatedAt: B(e.lastActivatedAt),
      limitReachedAt: B(e.limitReachedAt),
      cooldownStartedAt: B(e.cooldownStartedAt),
      cooldownEndsAt: B(e.cooldownUntil),
      ...t
    };
  }
  async function Zl(e, t, a = {}) {
    let n = a.now || Date.now(), s = Math.max(1, B(a.min) || 1), o = await e.get(en.doc(`paymentMethods/${t}`)), i = await e.get(en.collection("paymentAccounts").where("methodId", "==", t)), r = o.exists ? o.data() : null, c = !r || r.autoRotation !== !1, u = (i.docs.length ? await e.getAll(...i.docs.map((g) => g.ref)) : []).filter((g) => g.exists).map((g) => ({ id: g.id, ref: g.ref, ...g.data() })), m = /* @__PURE__ */ new Map(), l = [], f = (g) => u.find((b) => b.id === g), p = (g, b) => {
      Object.assign(g, b), m.set(g.id, { ...m.get(g.id) || {}, ...b });
    }, w = (g, b) => {
      e.set(en.doc(`paymentCycles/${g.id}_${B(g.cycleNo) || 1}`), Jl(g, { endReason: b, closedAt: n }), { merge: !0 });
    }, h = a.settle;
    if (h) {
      let g = f(h.accountId);
      if (g) {
        let b = {};
        aa(g) && (b.cycleReserved = Math.max(0, ta.round2(Ro(g) - h.amount)), h.outcome === "approve" && (b.cycleReceived = ta.round2(as(g) + h.amount))), h.outcome === "release" && (g.usedTodayKey === Do(n) && (b.usedToday = Math.max(0, ta.round2(B(g.usedToday) - h.amount))), g.usedMonthKey === Do(n).slice(0, 7) && (b.usedMonth = Math.max(0, ta.round2(B(g.usedMonth) - h.amount))), b.totalCollected = Math.max(0, ta.round2(B(g.totalCollected) - h.amount)), b.totalDeposits = Math.max(0, B(g.totalDeposits) - 1)), p(g, b);
      }
    }
    let y = a.force || {};
    if (y.reset) {
      let g = f(y.reset);
      g && (w(g, "manual_reset"), p(g, { cycleReceived: 0, cycleNo: (B(g.cycleNo) || 1) + 1, limitReachedAt: 0, cooldownStartedAt: 0, cooldownUntil: 0, ...g.status === "cooldown" ? { status: "standby" } : {} }));
    }
    if (y.pause) {
      let g = f(y.pause);
      g && p(g, { status: "paused" });
    }
    if (y.resume) {
      let g = f(y.resume);
      g && g.status === "paused" && p(g, { status: "standby" });
    }
    if (y.activate) {
      let g = f(y.activate);
      if (g) {
        for (let b of u) b.id !== g.id && b.status === "active" && aa(b) && c && p(b, { status: "standby" });
        p(g, { status: "active", lastActivatedAt: n, cooldownStartedAt: 0, cooldownUntil: 0, limitReachedAt: 0 }), l.push({ old: "", next: g.id, reason: "manual" });
      }
    }
    for (let g of u)
      aa(g) && g.status === "cooldown" && B(g.cooldownUntil) && B(g.cooldownUntil) <= n && (e.set(en.doc(`paymentCycles/${g.id}_${B(g.cycleNo) || 1}`), { completedAt: n, endReason: "cooldown_ended" }, { merge: !0 }), p(g, { status: "standby", cycleReceived: 0, cycleNo: (B(g.cycleNo) || 1) + 1, limitReachedAt: 0, cooldownStartedAt: 0, cooldownUntil: 0 }));
    let S = "", k = "";
    if (c) {
      for (let A of u)
        if (aa(A) && A.status === "active" && (S = S || A.id, B(A.cycleLimit) - as(A) < s && Ro(A) <= 0)) {
          let $ = B(A.cooldownDays) > 0 ? B(A.cooldownDays) : Qr;
          p(A, { status: "cooldown", limitReachedAt: n, cooldownStartedAt: n, cooldownUntil: n + $ * Xr }), w(A, "limit_reached"), k = k || A.id;
        }
      let g = u.filter(aa), b = g.filter((A) => A.status === "active").sort((A, $) => B($.lastActivatedAt) - B(A.lastActivatedAt) || Zr(A, $));
      for (let A of b.slice(1)) p(A, { status: "standby" });
      if (!b.length) {
        let A = g.filter(($) => $.status === "standby" && ec($) >= s).sort(Zr)[0];
        A ? (p(A, { status: "active", lastActivatedAt: n }), l.push({ old: k || S, next: A.id, reason: k ? "limit_reached" : a.reason || "no_active" })) : k && l.push({ old: k, next: "", reason: "limit_reached_no_standby" });
      }
    }
    for (let [g, b] of m) e.update(f(g).ref, { ...b, updatedAt: n });
    for (let g of l)
      !g.next && !g.old || e.set(en.collection("paymentRotationLogs").doc(), { methodId: t, oldAccountId: g.old || "", newAccountId: g.next || "", reason: g.reason, at: n });
    return { changed: [...m.keys()], activated: (l.find((g) => g.next) || {}).next || null, accounts: u };
  }
  tc.exports = { rotateTx: Zl, cycleOn: aa, room: ec, n0: B, dayKey: Do, DAY: Xr, DEFAULT_LIMIT: Yl, DEFAULT_COOLDOWN_DAYS: Qr };
});

// src/storage.js
var Sa = E((os, uc) => {
  "use strict";
  var { onCall: Uo } = z(), Pe = G(), { HttpsError: na, REGION: Po } = Pe, Xl = () => globalThis.__ENV || process.env, ac = () => {
    let e = Xl(), a = { endpoint: String(e.S3_ENDPOINT || "").replace(/\/+$/, ""), bucket: String(e.S3_BUCKET || ""), key: String(e.S3_ACCESS_KEY_ID || ""), secret: String(e.S3_SECRET_ACCESS_KEY || ""), region: String(e.S3_REGION || "auto") };
    return a.ok = !!(a.endpoint && /^https:\/\//.test(a.endpoint) && a.bucket && a.key && a.secret), a;
  }, Bo = () => ac().ok, Oo = new TextEncoder(), nc = (e) => [...new Uint8Array(e)].map((t) => t.toString(16).padStart(2, "0")).join(""), Lo = () => globalThis.crypto && globalThis.crypto.subtle || ve("node:crypto").webcrypto.subtle, Ql = async (e) => nc(await Lo().digest("SHA-256", Oo.encode(e))), tn = async (e, t) => {
    let a = await Lo().importKey("raw", typeof e == "string" ? Oo.encode(e) : e, { name: "HMAC", hash: "SHA-256" }, !1, ["sign"]);
    return Lo().sign("HMAC", a, Oo.encode(t));
  }, ns = (e) => encodeURIComponent(e).replace(/[!'()*]/g, (t) => "%" + t.charCodeAt(0).toString(16).toUpperCase());
  async function an(e, t, { expires: a = 300, contentType: n = "", now: s = Date.now() } = {}) {
    let o = ac();
    if (!o.ok) throw new na("failed-precondition", "File storage is not set up yet.");
    let i = new URL(o.endpoint), r = i.host, d = `${i.pathname.replace(/\/+$/, "")}/${ns(o.bucket)}/${t.split("/").map(ns).join("/")}`, u = new Date(s).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, ""), m = u.slice(0, 8), l = `${m}/${o.region}/s3/aws4_request`, f = n ? "content-type;host" : "host", p = { "X-Amz-Algorithm": "AWS4-HMAC-SHA256", "X-Amz-Credential": `${o.key}/${l}`, "X-Amz-Date": u, "X-Amz-Expires": String(a), "X-Amz-SignedHeaders": f }, w = Object.keys(p).sort().map((b) => `${ns(b)}=${ns(p[b])}`).join("&"), h = (n ? `content-type:${n}
` : "") + `host:${r}
`, y = [e, d, w, h, f, "UNSIGNED-PAYLOAD"].join(`
`), S = ["AWS4-HMAC-SHA256", u, l, await Ql(y)].join(`
`), k = await tn("AWS4" + o.secret, m);
    k = await tn(k, o.region), k = await tn(k, "s3"), k = await tn(k, "aws4_request");
    let g = nc(await tn(k, S));
    return `${i.protocol}//${r}${d}?${w}&X-Amz-Signature=${g}`;
  }
  var sc = (...e) => (Pe.storageFetch || globalThis.fetch)(...e);
  async function oc(e) {
    let t = await sc(await an("HEAD", e, { expires: 60 }), { method: "HEAD" });
    if (t.status === 404) return { exists: !1 };
    if (!t.ok) throw new na("unavailable", "File storage did not answer. Please try again.");
    let a = (n) => (t.headers && t.headers.get ? t.headers.get(n) : "") || "";
    return { exists: !0, contentType: a("content-type"), size: Number(a("content-length")) || 0 };
  }
  async function ic(e) {
    try {
      await sc(await an("DELETE", e, { expires: 60 }), { method: "DELETE" });
    } catch {
    }
  }
  var xo = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }, ss = 3 * 1024 * 1024, rc = 600 * 1024, cc = (e) => typeof e == "string" && e.length <= 220 && /^[A-Za-z0-9_\-/.]+$/.test(e) && !e.includes("..") && !e.startsWith("/");
  async function em(e) {
    let t = await oc(e);
    if (!t.exists) throw new na("failed-precondition", "The screenshot upload was not found. Please upload again.");
    if (!xo[String(t.contentType).split(";")[0]] || t.size > ss)
      throw await ic(e), Pe.bad("Screenshot must be a JPG/PNG/WEBP image under 3 MB.");
    return t;
  }
  var dc = (e) => {
    let t = e.auth && e.auth.token || {};
    return t.admin === !0 ? t.role : null;
  };
  async function tm(e, t) {
    let a = Pe.authUid(e), n = dc(e), s = t.split("/");
    if (s[0] === "deposits") return s[1] === a || ["super", "finance", "support"].includes(n);
    if (s[0] === "payouts") {
      if (["super", "finance"].includes(n)) return !0;
      if (n === "payout") {
        let o = await Pe.db.doc(`withdrawals/${s[1]}`).get();
        return o.exists && o.data().assignedTo === a;
      }
      return !1;
    }
    return s[0] === "staff" ? !!n && n !== "payout" : s[0] === "avatars" ? s[1] === a || !!n : !1;
  }
  os.storageStatus = Uo({ region: Po }, async (e) => (Pe.authUid(e), { configured: Bo(), maxBytes: ss, types: Object.keys(xo) }));
  os.storageUploadUrl = Uo({ region: Po }, async (e) => {
    let t = Pe.authUid(e), a = e.data || {}, n = dc(e);
    if (!Bo()) throw new na("failed-precondition", "File storage is not set up yet.");
    let s = String(a.contentType || ""), o = xo[s];
    if (!o) throw Pe.bad("Only JPG, PNG or WEBP images.");
    let i = Number(a.size) || 0;
    if (i <= 0 || i > ss) throw Pe.bad("Image must be under 3 MB.");
    if (a.kind === "avatar" && i > rc) throw Pe.bad("\u099B\u09AC\u09BF \u09EC\u09E6\u09E6 KB-\u098F\u09B0 \u0995\u09AE \u09B9\u09A4\u09C7 \u09B9\u09AC\u09C7\u0964");
    let r = Math.random().toString(36).slice(2, 10), c = Date.now(), d;
    if (a.kind === "deposit") d = `deposits/${t}/${c}-${r}.${o}`;
    else if (a.kind === "payout") {
      let u = Pe.str(a.withdrawalId, { max: 80, label: "Withdrawal" }), m = await Pe.db.doc(`withdrawals/${u}`).get();
      if (!m.exists || m.data().assignedTo !== t || m.data().status !== "pending") throw new na("permission-denied", "This task is not assigned to you.");
      d = `payouts/${u}/${t}-${c}-${r}.${o}`;
    } else if (a.kind === "staff") {
      if (!n || n === "payout") throw new na("permission-denied", "Staff only.");
      d = `staff/${t}/${c}-${r}.${o}`;
    } else if (a.kind === "avatar")
      d = `avatars/${t}/${c}-${r}.${o}`;
    else throw Pe.bad("Unknown upload type.");
    return { url: await an("PUT", d, { expires: 300, contentType: s }), key: d, contentType: s, expiresIn: 300 };
  });
  os.storageViewUrl = Uo({ region: Po }, async (e) => {
    let t = e.data && e.data.key;
    if (!cc(t)) throw Pe.bad("Invalid file.");
    if (!await tm(e, t)) throw new na("permission-denied", "You cannot view this file.");
    return { url: await an("GET", t, { expires: 300 }), expiresIn: 300 };
  });
  uc.exports.helpers = { presign: an, headObject: oc, deleteObject: ic, verifyImage: em, configured: Bo, safeKey: cc, MAX_BYTES: ss, AVATAR_MAX: rc };
});

// src/wdcore.js
var jo = E((Lp, lc) => {
  "use strict";
  var Lt = G(), { db: am, FieldValue: nm } = Lt, Ut = (e) => Number.isFinite(Number(e)) ? Number(e) : 0;
  function sm(e = Date.now()) {
    let t = new Date(e + 216e5);
    return t.setUTCHours(0, 0, 0, 0), new Date(t.getTime() - 6 * 36e5);
  }
  function om(e) {
    let t = e && e.withdraw || {};
    return {
      enabled: t.enabled !== !1,
      min: Ut(t.min),
      max: Ut(t.max),
      feePct: Ut(t.feePct),
      feeFlat: Ut(t.feeFlat),
      allowedBuckets: Array.isArray(t.allowedBuckets) && t.allowedBuckets.length ? t.allowedBuckets : ["winning", "referral", "commission"],
      dailyLimit: Ut(t.dailyLimit),
      dailyCount: Ut(t.dailyCount),
      maxPending: Ut(t.maxPending) || 3,
      processingText: typeof t.processingText == "string" ? t.processingText : "",
      notice: typeof t.notice == "string" ? t.notice : ""
    };
  }
  function im(e, t, a, n, s, o, i = {}) {
    e.update(t, { status: n ? "approved" : "rejected", stage: n ? "done" : "rejected", note: o, reviewedAt: nm.serverTimestamp(), reviewedBy: s, ...i }), n ? (Lt.notify(e, a.uid, "Withdrawal approved", `${a.net} has been sent to ${a.accountNumber}.`, "withdraw"), Lt.ledger(e, { uid: a.uid, type: "withdraw", direction: "out", amount: 0, bucket: a.bucket, note: `Paid ${a.net} (fee ${a.fee})`, ref: t.id }), Lt.bumpStats(e, { totalWithdrawals: a.amount, feesCollected: a.fee, withdrawCount: 1, pendingWithdrawals: -1 })) : (Lt.applyDelta(e, am.doc(`users/${a.uid}`), a.plan && Object.keys(a.plan).length ? a.plan : { [a.bucket]: a.amount }), Lt.ledger(e, { uid: a.uid, type: "withdraw_refund", direction: "in", amount: a.amount, bucket: a.bucket, note: "Withdrawal rejected", ref: t.id }), Lt.notify(e, a.uid, "Withdrawal rejected", o || "Your withdrawal was rejected and the amount was returned.", "withdraw"), Lt.bumpStats(e, { pendingWithdrawals: -1 }));
  }
  lc.exports = { n0: Ut, startOfDhakaDay: sm, withdrawSettings: om, finalize: im };
});

// src/wallet.js
var mc = E(($t) => {
  "use strict";
  var { onCall: Pt } = z(), _ = G(), { db: M, admin: rm, FieldValue: vt, HttpsError: te, REGION: Bt } = _, nn = Mo(), Ta = () => Mt().__ctl, cm = () => Ya().__tga, cs = async (e) => {
    try {
      await e(cm());
    } catch {
    }
  }, qo = (e, t) => e && e.enabled === !0 && [t, "both"].includes(e.type || "both"), rs = () => new Date(Date.now() + 6 * 36e5).toISOString().slice(0, 10), Go = () => rs().slice(0, 7), ee = (e) => Number.isFinite(Number(e)) ? Number(e) : 0;
  $t.depositPick = Pt({ region: Bt }, async (e) => {
    _.authUid(e);
    let t = e.data || {}, a = _.str(t.methodId, { max: 80, label: "Method" }), n = Number(t.amount);
    if (!Number.isFinite(n) || n <= 0 || n > 1e8) throw _.bad("Invalid amount.");
    let s = await M.doc(`paymentMethods/${a}`).get();
    if (!s.exists || !qo(s.data(), "deposit")) throw new te("failed-precondition", "This payment method is not available.");
    let o = await M.collection("paymentAccounts").where("methodId", "==", a).where("status", "==", "active").get(), i = (u) => ({ day: ee(u.dailyLimit) - (u.usedTodayKey === rs() ? ee(u.usedToday) : 0), month: ee(u.monthlyLimit) - (u.usedMonthKey === Go() ? ee(u.usedMonth) : 0) }), c = o.docs.map((u) => ({ id: u.id, ...u.data() })).filter((u) => {
      let m = i(u);
      return m.day >= n && m.month >= n && nn.room(u) >= n;
    }).sort((u, m) => ee(u.priority) - ee(m.priority) || i(m).day - i(u).day || ee(u.lastUsedAt) - ee(m.lastUsedAt))[0];
    if (!c) return { account: null };
    let d = { id: c.id, methodId: c.methodId, accountType: c.accountType || "", accountName: c.accountName || "", holderName: c.holderName || "", accountNumber: c.accountNumber || "" };
    return c.bankName && (d.bankName = c.bankName, d.branch = c.branch || ""), { account: d };
  });
  $t.submitDeposit = Pt({ region: Bt }, async (e) => {
    let t = _.requireVerified(e), a = e.data || {}, n = _.str(a.methodId, { max: 80, label: "Method" }), s = a.accountId ? _.str(a.accountId, { max: 120, label: "Account" }) : "", o = _.amountOf(a.amount), i = _.str(a.trxId, { min: 4, max: 40, label: "Transaction ID", pattern: /^[A-Za-z0-9_-]+$/ }).toUpperCase(), r = typeof a.senderNumber == "string" ? a.senderNumber.trim().slice(0, 30) : "", c = typeof a.screenshotPath == "string" ? a.screenshotPath.trim().slice(0, 200) : "";
    if (c) {
      if (!c.startsWith(`deposits/${t}/`) || c.includes("..")) throw _.bad("Invalid screenshot path.");
      let A = Sa().helpers;
      if (A.configured() && a.store === "s3") await A.verifyImage(c);
      else {
        let $ = rm.storage().bucket().file(c), [U] = await $.exists();
        if (!U) throw new te("failed-precondition", "Screenshot upload was not found. Please upload again.");
        let [I] = await $.getMetadata();
        if (!String(I.contentType || "").startsWith("image/")) throw _.bad("Screenshot must be an image.");
      }
    }
    let d = c && a.store === "s3" ? "s3" : "", m = (await _.siteSettings()).deposit || {}, l = ee(m.min) || 1, f = ee(m.max) || 1e7;
    if (o < l || o > f) throw _.bad(`Amount must be between ${l} and ${f}.`);
    if ((await M.collection("deposits").where("uid", "==", t).where("status", "==", "pending").count().get()).data().count >= 5) throw new te("resource-exhausted", "Too many pending deposits. Please wait for review.");
    let w = new Date(Date.now() + 6 * 36e5);
    w.setUTCHours(0, 0, 0, 0);
    let h = new Date(w.getTime() - 6 * 36e5), S = (await M.collection("deposits").where("uid", "==", t).where("createdAt", ">=", h).get()).docs.filter((A) => A.data().status !== "rejected").reduce((A, $) => A + ee($.data().amount), 0), g = (await M.doc(`users/${t}`).get()).data()?.dupTrx || {};
    if (g.blockedUntil && g.blockedUntil > Date.now()) throw new te("permission-denied", `Deposits are blocked until ${new Date(g.blockedUntil).toISOString().slice(0, 16).replace("T", " ")} UTC because of repeated duplicate transaction IDs.`);
    if ((await M.doc(`trxIndex/${n}_${i}`).get()).exists) {
      let A = g.lastAt && g.lastAt > Date.now() - 864e5 ? (g.count || 0) + 1 : 1, $ = { "dupTrx.count": A, "dupTrx.lastAt": Date.now() };
      throw A >= 2 && ($["dupTrx.blockedUntil"] = Date.now() + 864e5), await M.doc(`users/${t}`).update($), await M.doc("stats/global").set({ duplicateAttempts: vt.increment(1) }, { merge: !0 }), _.audit(null, t, "duplicate_trx_attempt", { methodId: n, trxId: i, count: A }), new te("already-exists", A >= 2 ? "This transaction ID was already used. Deposits are blocked for 24 hours." : "This transaction ID was already used. Another attempt will block deposits for 24 hours.");
    }
    let b = M.collection("deposits").doc();
    return await M.runTransaction(async (A) => {
      let $ = [A.get(M.doc(`paymentMethods/${n}`)), A.get(M.doc(`users/${t}`)), A.get(M.doc(`trxIndex/${n}_${i}`))];
      s && $.push(A.get(M.doc(`paymentAccounts/${s}`)));
      let [U, I, j, W] = await Promise.all($);
      _.assertActive(I.data());
      let se = U.data();
      if (!U.exists || !qo(se, "deposit")) throw _.bad("This payment method is not available.");
      if (se.minAmount && o < se.minAmount) throw _.bad(`Minimum for ${se.name} is ${se.minAmount}.`);
      if (se.maxAmount && o > se.maxAmount) throw _.bad(`Maximum for ${se.name} is ${se.maxAmount}.`);
      let Te = I.data().rg || {}, Ce = Te.pendingLimitAt && Te.pendingLimitAt <= Date.now() ? ee(Te.pendingLimit) : ee(Te.dailyDepositLimit);
      if (Ce > 0 && S + o > Ce) throw new te("failed-precondition", `Your daily deposit limit is ${Ce}. Remaining today: ${Math.max(0, _.round2(Ce - S))}.`);
      if (j.exists) throw new te("already-exists", "This transaction ID has already been submitted.");
      let Ga = se.accountNumber || "", Pn = "", qa = "", qi = "";
      if (s) {
        let ge = W && W.exists ? W.data() : null;
        if (!ge || ge.status !== "active" || ge.methodId !== n) throw new te("failed-precondition", "This payment account is no longer available. Please choose again.");
        let Hi = ge.usedTodayKey === rs() ? ee(ge.usedToday) : 0, Fi = ge.usedMonthKey === Go() ? ee(ge.usedMonth) : 0;
        if (Hi + o > ee(ge.dailyLimit) || Fi + o > ee(ge.monthlyLimit)) throw new te("failed-precondition", "This account reached its limit. Please choose again.");
        let Iu = nn.cycleOn(ge) ? { cycleReserved: _.round2(ee(ge.cycleReserved) + o) } : {};
        if (nn.cycleOn(ge) && o > nn.room(ge)) throw new te("failed-precondition", "This payment number has reached its limit. Please try again shortly.");
        A.update(W.ref, {
          usedToday: _.round2(Hi + o),
          usedTodayKey: rs(),
          usedMonth: _.round2(Fi + o),
          usedMonthKey: Go(),
          totalDeposits: vt.increment(1),
          totalCollected: vt.increment(o),
          lastUsedAt: Date.now(),
          ...Iu
        }), Ga = ge.accountNumber || "", Pn = ge.holderName || "", qa = ge.bankName || "", qi = ge.branch || "";
      }
      A.set(M.doc(`trxIndex/${n}_${i}`), { uid: t, depositId: b.id }), A.set(b, {
        uid: t,
        username: I.data().username,
        methodId: n,
        methodName: se.name,
        accountId: s,
        accountNumber: Ga,
        holderName: Pn,
        ...qa ? { bankName: qa, branch: qi } : {},
        amount: o,
        trxId: i,
        senderNumber: r,
        screenshotPath: c,
        screenshotStore: d,
        status: "pending",
        note: "",
        createdAt: vt.serverTimestamp(),
        reviewedAt: null,
        reviewedBy: null
      }), _.notify(A, t, "Deposit submitted", `${o} is waiting for approval.`, "deposit"), _.bumpStats(A, { pendingDeposits: 1 });
    }), await cs((A) => A.newDeposit(b.id)), { ok: !0, depositId: b.id };
  });
  $t.reviewDeposit = Pt({ region: Bt }, async (e) => {
    let t = _.requireRole(e, ["super", "finance"]), a = e.data || {}, n = _.str(a.depositId, { max: 80 }), s = a.action === "approve";
    if (!s && a.action !== "reject") throw _.bad("Invalid action.");
    let o = typeof a.note == "string" ? a.note.trim().slice(0, 300) : "", i = await _.siteSettings(), r = Number(i.referral?.depositCommissionPct) || 0, c = s ? await Ta().prep(e) : null;
    try {
      await M.runTransaction(async (d) => {
        let u = M.doc(`deposits/${n}`), m = await d.get(u);
        if (!m.exists) throw new te("not-found", "Deposit not found.");
        let l = m.data();
        if (l.status !== "pending") throw new te("failed-precondition", `Already ${l.status}.`);
        let f = await Ta().txCheck(d, c, t, l.amount), p = M.doc(`users/${l.uid}`), w = await d.get(p), h = null, y = null;
        s && r > 0 && w.data().referredBy && (h = await d.get(M.doc(`users/${w.data().referredBy}`)), y = await d.get(M.doc(`referrals/${l.uid}`))), l.accountId && await nn.rotateTx(d, l.methodId, { now: Date.now(), min: Math.max(1, ee((i.deposit || {}).min) || 1), settle: { accountId: l.accountId, amount: l.amount, outcome: s ? "approve" : "release" } });
        let S = { status: s ? "approved" : "rejected", note: o, reviewedAt: vt.serverTimestamp(), reviewedBy: t, needsSuper: !1 };
        if (d.update(u, S), f && f(), s) {
          if (_.applyDelta(d, p, { main: l.amount }), _.ledger(d, { uid: l.uid, type: "deposit", direction: "in", amount: l.amount, bucket: "main", note: l.methodName, ref: n }), _.notify(d, l.uid, "Deposit approved", `${l.amount} has been added to your wallet.`, "deposit"), _.bumpStats(d, { totalDeposits: l.amount, depositCount: 1, pendingDeposits: -1 }), h && h.exists && h.data().status === "active") {
            let k = _.round2(l.amount * r / 100);
            k > 0 && (_.applyDelta(d, h.ref, { commission: k }), _.ledger(d, { uid: h.id, type: "commission", direction: "in", amount: k, bucket: "commission", note: `Deposit by ${w.data().username}`, ref: n }), _.notify(d, h.id, "Referral commission", `+${k} from ${w.data().username}'s deposit.`, "referral"), y && y.exists && d.update(y.ref, { commissionTotal: vt.increment(k) }), _.bumpStats(d, { commissionPaid: k }));
          }
        } else
          d.delete(M.doc(`trxIndex/${l.methodId}_${l.trxId}`)), _.notify(d, l.uid, "Deposit rejected", o || "Your deposit request was rejected.", "deposit"), _.bumpStats(d, { pendingDeposits: -1 });
        _.audit(d, t, s ? "deposit_approved" : "deposit_rejected", { depositId: n, amount: l.amount, uid: l.uid });
      });
    } catch (d) {
      throw await Ta().markWaiting(d, `deposits/${n}`, t), d;
    }
    return await cs((d) => d.doneBy("dep", n, t, s)), { ok: !0 };
  });
  $t.markDepositProcessing = Pt({ region: Bt }, async (e) => {
    let t = _.requireRole(e, ["super", "finance"]), a = _.str((e.data || {}).depositId, { max: 80 });
    return await M.runTransaction(async (n) => {
      let s = M.doc(`deposits/${a}`), o = await n.get(s), i = o.exists ? o.data() : null;
      if (!i || i.status !== "pending") throw new te("failed-precondition", "Only a pending deposit can be marked processing.");
      i.stage !== "processing" && (n.update(s, { stage: "processing", processingAt: Date.now(), processingBy: t }), _.notify(n, i.uid, "Deposit processing", `Your deposit of ${i.amount} is being checked.`, "deposit"), _.audit(n, t, "deposit_processing", { depositId: a }));
    }), { ok: !0 };
  });
  $t.refundDeposit = Pt({ region: Bt }, async (e) => {
    let t = _.requireRole(e, ["super", "finance"]), a = e.data || {}, n = _.str(a.depositId, { max: 80 }), s = _.str(a.note, { min: 3, max: 300, label: "Reason" });
    return await M.runTransaction(async (o) => {
      let i = M.doc(`deposits/${n}`), r = await o.get(i), c = r.exists ? r.data() : null;
      if (!c || c.status !== "approved") throw new te("failed-precondition", "Only an approved deposit can be refunded.");
      let d = M.doc(`users/${c.uid}`), u = await o.get(d), m = ee(u.data()?.balances?.main);
      if (m + 1e-9 < ee(c.amount)) throw new te("failed-precondition", `The player's main wallet has only ${_.round2(m)} \u2014 they already used part of this deposit.`);
      o.update(i, { status: "refunded", refundNote: s, refundedAt: vt.serverTimestamp(), refundedBy: t }), _.applyDelta(o, d, { main: -ee(c.amount) }), _.ledger(o, { uid: c.uid, type: "deposit_refund", direction: "out", amount: c.amount, bucket: "main", note: s, ref: n }), _.notify(o, c.uid, "Deposit refunded", `${c.amount} was returned to you. ${s}`, "deposit"), _.bumpStats(o, { totalDeposits: -ee(c.amount), depositCount: -1, depositsRefunded: ee(c.amount) }), _.audit(o, t, "deposit_refunded", { depositId: n, amount: c.amount, uid: c.uid, note: s });
    }), { ok: !0 };
  });
  var is = jo();
  $t.requestWithdraw = Pt({ region: Bt }, async (e) => {
    let t = _.requireVerified(e), a = e.data || {}, n = _.str(a.methodId, { max: 80, label: "Method" }), s = a.bucket ? _.str(a.bucket, { max: 20, label: "Wallet" }) : "auto", o = _.amountOf(a.amount), i = _.str(a.accountNumber, { min: 6, max: 34, label: "Account number", pattern: /^[0-9A-Za-z+\- ]+$/ }), r = typeof a.holderName == "string" ? a.holderName.trim().slice(0, 60) : "", c = typeof a.bankName == "string" ? a.bankName.trim().slice(0, 60) : "", d = typeof a.branch == "string" ? a.branch.trim().slice(0, 60) : "", u = await _.siteSettings(), m = is.withdrawSettings(u);
    if (!m.enabled) throw new te("failed-precondition", m.notice || "Withdrawals are paused right now. Please try again later.");
    let l = m.allowedBuckets;
    if (s !== "auto" && !l.includes(s)) throw _.bad("This wallet cannot be withdrawn from.");
    let f = _.round2(o * m.feePct / 100 + m.feeFlat);
    if (f >= o) throw _.bad("Amount is too small after fees.");
    if ((await M.collection("withdrawals").where("uid", "==", t).where("status", "==", "pending").count().get()).data().count >= m.maxPending) throw new te("resource-exhausted", `You already have ${m.maxPending} pending withdrawal(s). Please wait until they are processed.`);
    if (m.dailyLimit > 0 || m.dailyCount > 0) {
      let y = (await M.collection("withdrawals").where("uid", "==", t).where("createdAt", ">=", is.startOfDhakaDay()).get()).docs.filter((k) => k.data().status !== "rejected"), S = y.reduce((k, g) => k + is.n0(g.data().amount), 0);
      if (m.dailyCount > 0 && y.length >= m.dailyCount) throw new te("failed-precondition", `Daily limit reached: ${m.dailyCount} withdrawal(s) per day. Try again tomorrow.`);
      if (m.dailyLimit > 0 && S + o > m.dailyLimit) throw new te("failed-precondition", `Daily withdraw limit is ${m.dailyLimit}. You can withdraw ${Math.max(0, _.round2(m.dailyLimit - S))} more today.`);
    }
    let w = M.collection("withdrawals").doc();
    return await M.runTransaction(async (h) => {
      let y = M.doc(`users/${t}/private/wdCards`), [S, k, g] = await Promise.all([h.get(M.doc(`paymentMethods/${n}`)), h.get(M.doc(`users/${t}`)), h.get(y)]);
      _.assertActive(k.data());
      let b = S.data();
      if (!S.exists || !qo(b, "withdraw")) throw _.bad("This withdraw method is not available.");
      let A = g.exists && Array.isArray(g.data().list) ? g.data().list : [], $ = A.find((Te) => Te.methodId === n);
      if ($ && b.cardLock === !0 && String($.accountNumber).replace(/\s+/g, "") !== String(i).replace(/\s+/g, ""))
        throw new te("failed-precondition", '\u098F\u0987 \u09AE\u09C7\u09A5\u09A1\u09C7 \u0986\u09AA\u09A8\u09BE\u09B0 \u09B8\u09C7\u09AD \u0995\u09B0\u09BE \u0995\u09BE\u09B0\u09CD\u09A1 \u0986\u099B\u09C7\u0964 \u0985\u09A8\u09CD\u09AF \u09A8\u09AE\u09CD\u09AC\u09B0\u09C7 \u09A4\u09C1\u09B2\u09A4\u09C7 \u0995\u09BE\u09B0\u09CD\u09A1 \u09A5\u09C7\u0995\u09C7 "\u09A8\u09AE\u09CD\u09AC\u09B0 \u09AC\u09A6\u09B2\u09BE\u09A8" \u09AC\u09CD\u09AF\u09AC\u09B9\u09BE\u09B0 \u0995\u09B0\u09C1\u09A8\u0964 (Use the saved card or change its number.)');
      if (!$ && A.length < 6 && h.set(y, { list: [...A, { methodId: n, accountNumber: i, holderName: r, ...c ? { bankName: c, branch: d } : {}, savedAt: Date.now() }], updatedAt: Date.now() }), b.kind === "bank" && (c.length < 2 || d.length < 2 || r.length < 2)) throw _.bad("Bank name, branch and account holder name are required for a bank withdrawal.");
      let U = Math.max(m.min || 0, b.withdrawMin || 0), I = Math.min(m.max || 1 / 0, b.withdrawMax || 1 / 0);
      if (o < U || o > I) throw _.bad(`Amount must be between ${U} and ${I === 1 / 0 ? "\u221E" : I}.`);
      let j = s === "auto" ? l : [s], W = _.planDebit(k.data().balances, o, j), se = {};
      for (let [Te, Ce] of Object.entries(W)) se[Te] = -Ce;
      _.applyDelta(h, k.ref, se), _.ledger(h, { uid: t, type: "withdraw_hold", direction: "out", amount: o, bucket: Object.keys(W)[0], note: b.name, ref: w.id }), _.notify(h, t, "Withdrawal requested", `${o} is waiting for approval (you receive ${_.round2(o - f)}).`, "withdraw"), h.set(w, {
        uid: t,
        username: k.data().username,
        methodId: n,
        methodName: b.name,
        bucket: Object.keys(W)[0],
        plan: W,
        holderName: r,
        accountNumber: i,
        ...c ? { bankName: c, branch: d } : {},
        amount: o,
        fee: f,
        net: _.round2(o - f),
        status: "pending",
        stage: "new",
        note: "",
        createdAt: vt.serverTimestamp(),
        reviewedAt: null,
        reviewedBy: null
      }), _.bumpStats(h, { pendingWithdrawals: 1 });
    }), await cs((h) => h.newWithdraw(w.id)), { ok: !0, withdrawalId: w.id, fee: f, net: _.round2(o - f) };
  });
  $t.reviewWithdrawal = Pt({ region: Bt }, async (e) => {
    let t = _.requireRole(e, ["super", "finance"]), a = e.data || {}, n = _.str(a.withdrawalId, { max: 80 }), s = a.action === "approve";
    if (!s && a.action !== "reject") throw _.bad("Invalid action.");
    let o = typeof a.note == "string" ? a.note.trim().slice(0, 300) : "", i = s ? await Ta().prep(e) : null;
    try {
      await M.runTransaction(async (r) => {
        let c = M.doc(`withdrawals/${n}`), d = await r.get(c);
        if (!d.exists) throw new te("not-found", "Withdrawal not found.");
        let u = d.data();
        if (u.status !== "pending") throw new te("failed-precondition", `Already ${u.status}.`);
        let m = s && !u.assignedTo && u.stage !== "paid_review" ? await Ta().txCheck(r, i, t, u.amount) : null;
        if (u.stage === "paid_review") throw new te("failed-precondition", "An agent already paid this. Review it in Payout Review.");
        if (u.assignedTo && s) throw new te("failed-precondition", "This request is assigned to a payout agent. Unassign it first.");
        u.assignedTo && r.update(M.doc(`payoutAgents/${u.assignedTo}`), { openCount: vt.increment(-1) }), is.finalize(r, c, u, s, t, o), m && m(), _.audit(r, t, s ? "withdraw_approved" : "withdraw_rejected", { withdrawalId: n, amount: u.amount, uid: u.uid });
      });
    } catch (r) {
      throw await Ta().markWaiting(r, `withdrawals/${n}`, t), r;
    }
    return await cs((r) => r.doneBy("wd", n, t, s)), { ok: !0 };
  });
  $t.saveWithdrawSettings = Pt({ region: Bt }, async (e) => {
    let t = _.requireRole(e, ["super", "finance"]), a = e.data || {}, n = (c, d, u, m) => {
      let l = Number(c);
      if (!Number.isFinite(l) || l < d || l > u) throw _.bad(`${m} must be between ${d} and ${u}.`);
      return _.round2(l);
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
    if (s.max > 0 && s.min > s.max) throw _.bad("Minimum cannot be bigger than maximum.");
    let o = Array.isArray(a.allowedBuckets) ? a.allowedBuckets.filter((c) => ["main", "winning", "referral", "commission"].includes(c)) : null;
    if (o) {
      if (!o.length) throw _.bad("Pick at least one wallet.");
      s.allowedBuckets = o;
    }
    let i = M.doc("settings/site"), r = (await i.get()).data() || {};
    return await i.set({ withdraw: { ...r.withdraw || {}, ...s } }, { merge: !0 }), _.audit(null, t, "withdraw_settings", s), { ok: !0, withdraw: { ...r.withdraw || {}, ...s } };
  });
});

// supa/shims/functions-firestore.js
var pc = E((Pp, fc) => {
  "use strict";
  fc.exports = { onDocumentCreated: (e, t) => {
    let a = typeof e == "function" ? e : t;
    return a.__kind = "trigger", a;
  } };
});

// src/admin.js
var wc = E((va) => {
  "use strict";
  var { onCall: us } = z(), { onDocumentCreated: dm } = pc(), q = G(), { db: at, admin: sa, FieldValue: um, HttpsError: sn, REGION: on } = q, ds = () => Mt().__ctl;
  va.adminAdjustBalance = us({ region: on }, async (e) => {
    let t = q.requireRole(e, ["super", "finance"]), a = e.data || {}, n = q.str(a.uid, { max: 128 }), s = q.str(a.bucket, { max: 20 });
    if (!q.BUCKETS.includes(s)) throw q.bad("Invalid wallet.");
    let o = q.amountOf(Math.abs(Number(a.delta)), { min: 0.01, max: 1e7, label: "Amount" }) * (Number(a.delta) < 0 ? -1 : 1), i = q.str(a.reason, { min: 3, max: 200, label: "Reason" }), r = o > 0 ? await ds().prep(e) : null;
    if (r && !r.credit) throw new sn("permission-denied", "\u0993\u09AF\u09BC\u09BE\u09B2\u09C7\u099F\u09C7 \u099F\u09BE\u0995\u09BE \u09AF\u09CB\u0997 \u0995\u09B0\u09BE\u09B0 \u0985\u09A8\u09C1\u09AE\u09A4\u09BF Super Admin \u09AC\u09A8\u09CD\u09A7 \u09B0\u09C7\u0996\u09C7\u099B\u09C7\u09A8\u0964");
    return await at.runTransaction(async (c) => {
      let d = at.doc(`users/${n}`), u = await c.get(d), m = r ? await ds().txCheck(c, r, t, o) : null;
      if (m && m(), !u.exists) throw new sn("not-found", "User not found.");
      if (q.round2((u.data().balances?.[s] || 0) + o) < 0) throw q.bad("Balance cannot go below zero.");
      q.applyDelta(c, d, { [s]: o }), q.ledger(c, { uid: n, type: "admin_adjust", direction: o > 0 ? "in" : "out", amount: Math.abs(o), bucket: s, note: i }), q.notify(c, n, "Balance updated", `${o > 0 ? "+" : ""}${o} (${i})`, "info"), q.audit(c, t, "balance_adjust", { uid: n, bucket: s, delta: o, reason: i });
    }), { ok: !0 };
  });
  va.setUserStatus = us({ region: on }, async (e) => {
    let t = q.requireRole(e, ["super", "support"]), a = e.data || {}, n = q.str(a.uid, { max: 128 }), s = a.banned === !0, o = typeof a.reason == "string" ? a.reason.trim().slice(0, 200) : "";
    if ((await sa.auth().getUser(n)).customClaims?.admin) throw new sn("permission-denied", "Staff accounts cannot be banned here.");
    return await at.doc(`users/${n}`).update({ status: s ? "banned" : "active", banReason: s ? o : "" }), await sa.auth().updateUser(n, { disabled: s }), s && await sa.auth().revokeRefreshTokens(n), q.audit(null, t, s ? "user_banned" : "user_unbanned", { uid: n, reason: o }), { ok: !0 };
  });
  va.setStaffRole = us({ region: on }, async (e) => {
    let t = await ds().requireOwner(e), a = e.data || {}, n = await sa.auth().getUserByEmail(q.str(a.email, { max: 200, label: "Email" })), s = a.role === null ? null : q.str(a.role, { max: 20 });
    if (s && !q.STAFF_ROLES.includes(s)) throw q.bad("Invalid role.");
    let o = await ds().ownerUid();
    if (o && n.uid === o && s !== "super") throw new sn("permission-denied", "\u09B8\u09BE\u0987\u099F\u09C7\u09B0 \u09AE\u09BE\u09B2\u09BF\u0995\u09C7\u09B0 (Super Admin) \u09B0\u09CB\u09B2 \u09AC\u09A6\u09B2\u09BE\u09A8\u09CB \u09AF\u09BE\u09AC\u09C7 \u09A8\u09BE\u0964");
    if (o && s === "super" && n.uid !== o) throw new sn("permission-denied", "Super Admin \u09B6\u09C1\u09A7\u09C1 \u098F\u0995\u099C\u09A8 \u2014 \u09B8\u09BE\u0987\u099F\u09C7\u09B0 \u09AE\u09BE\u09B2\u09BF\u0995\u0964 \u0985\u09A8\u09CD\u09AF \u0995\u09BE\u0989\u0995\u09C7 Super Admin \u0995\u09B0\u09BE \u09AF\u09BE\u09AC\u09C7 \u09A8\u09BE\u0964");
    if (n.uid === t && s !== "super") throw q.bad("You cannot demote yourself.");
    let i = Fa(), r = s === "staff" ? [...new Set((Array.isArray(a.apps) ? a.apps : []).filter((u) => i.KEYS.includes(u)))] : null;
    if (s === "staff" && !r.length) throw q.bad("\u0985\u09A8\u09CD\u09A4\u09A4 \u098F\u0995\u099F\u09BE \u0985\u09CD\u09AF\u09BE\u09AA \u09AC\u09C7\u099B\u09C7 \u09A8\u09BF\u09A8\u0964");
    if (s === "staff" && n.uid === t) throw q.bad("You cannot demote yourself.");
    await sa.auth().setCustomUserClaims(n.uid, s === "staff" ? { admin: !0, role: s, lim: r } : s ? { admin: !0, role: s } : { admin: !1, role: null }), await sa.auth().revokeRefreshTokens(n.uid), await at.doc(`users/${n.uid}`).set({ role: s || "user", staffApps: r || [] }, { merge: !0 });
    let c = at.doc(`payoutAgents/${n.uid}`), d = await c.get();
    if (s === "payout") {
      let u = (await at.doc(`users/${n.uid}`).get()).data() || {};
      await c.set(d.exists ? { active: !0, name: u.name || n.displayName || "", email: n.email } : { active: !0, name: u.name || n.displayName || "", email: n.email, methods: [], floatGiven: 0, floatReturned: 0, paidTotal: 0, paidCount: 0, reviewTotal: 0, reviewCount: 0, openCount: 0, createdAt: Date.now() }, { merge: !0 });
    } else d.exists && await c.set({ active: !1 }, { merge: !0 });
    return q.audit(null, t, "staff_role", { uid: n.uid, role: s, apps: r }), { ok: !0 };
  });
  va.adminNotify = us({ region: on, timeoutSeconds: 300 }, async (e) => {
    let t = q.requireRole(e, ["super", "support"]), a = e.data || {}, n = q.str(a.title, { max: 80, label: "Title" }), s = q.str(a.body, { max: 400, label: "Message" }), o = (r) => ({ ref: at.collection("users").doc(r).collection("notifications").doc(), data: { title: n, body: s, type: "announcement", read: !1, createdAt: um.serverTimestamp() } }), i = 0;
    if (a.uid) {
      let r = o(String(a.uid));
      await r.ref.set(r.data), i = 1;
    } else {
      let r = null;
      for (; ; ) {
        let c = at.collection("users").where("status", "==", "active").orderBy("__name__").limit(400);
        r && (c = c.startAfter(r));
        let d = await c.get();
        if (d.empty) break;
        let u = at.batch();
        d.docs.forEach((m) => {
          let l = o(m.id);
          u.set(l.ref, l.data);
        }), await u.commit(), i += d.size, r = d.docs[d.docs.length - 1];
      }
    }
    return q.audit(null, t, "notify", { title: n, recipients: i }), { ok: !0, recipients: i };
  });
  va.pushOnNotification = dm({ document: "users/{uid}/notifications/{nid}", region: on }, async (e) => {
    let t = e.data?.data();
    if (!t) return;
    let n = (await at.collection("users").doc(e.params.uid).collection("devices").get()).docs.map((i) => i.id);
    if (!n.length) return;
    let s = await sa.messaging().sendEachForMulticast({ tokens: n, notification: { title: t.title, body: t.body } }), o = [];
    s.responses.forEach((i, r) => {
      !i.success && /registration-token-not-registered|invalid-registration-token/.test(i.error?.code || "") && o.push(n[r]);
    }), await Promise.all(o.map((i) => at.doc(`users/${e.params.uid}/devices/${i}`).delete()));
  });
});

// src/math.js
var bc = E((xp, yc) => {
  "use strict";
  var hc = ve("crypto"), Ho = {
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
  }, lm = 0.99, Fo = () => hc.randomInt(0, 2 ** 32) / 2 ** 32;
  function Ko(e) {
    let t = [], a = 1;
    for (let n = 0; n <= e; n++)
      t.push(a / 2 ** e), a = a * (e - n) / (n + 1);
    return t;
  }
  var mm = { low: { base: 1, spread: 4, e: 2 }, medium: { base: 0.4, spread: 30, e: 3 }, high: { base: 0.15, spread: 300, e: 4.5 } };
  function gc(e, t, a, n = 1e3) {
    let s = mm[t];
    if (!s) throw new Error("bad risk");
    let o = Ko(e), i = o.map((c, d) => s.base + Math.pow(Math.abs(d - e / 2) / (e / 2), s.e) * s.spread), r = i.reduce((c, d, u) => c + d * o[u], 0);
    return i.map((c) => Math.min(n, Math.round(c * a / r * 100) / 100));
  }
  function fm(e, t, a, n) {
    let s = gc(e, t, a, n), o = Ko(e);
    return s.reduce((i, r, c) => i + r * o[c], 0);
  }
  function pm(e) {
    let t = [];
    for (let a = 0; a < e; a++) t.push(hc.randomInt(0, 2));
    return { path: t, slot: t.reduce((a, n) => a + n, 0) };
  }
  function wm(e) {
    let t = e.reduce((a, n) => a + n.weight, 0);
    return e.reduce((a, n) => a + n.mult * n.weight, 0) / t;
  }
  function hm(e) {
    let t = e.reduce((n, s) => n + s.weight, 0), a = Fo() * t;
    for (let n = 0; n < e.length; n++)
      if (a -= e[n].weight, a < 0) return n;
    return e.length - 1;
  }
  function gm(e, t = 1e3) {
    let a = Fo();
    return Math.min(t, Math.max(1, Math.floor(100 * e / (1 - a)) / 100));
  }
  var ym = (e, t) => Math.floor(Math.exp(t * e) * 100) / 100, bm = (e, t) => Math.log(e) / t;
  function _m(e = {}) {
    let t = { ...Ho, ...e };
    for (let a of ["plinko", "wheel", "rocket"]) t[a] = { ...Ho[a], ...e[a] || {} };
    return t;
  }
  yc.exports = {
    DEFAULTS: Ho,
    MAX_RTP: lm,
    binomProbs: Ko,
    plinkoTable: gc,
    plinkoRtp: fm,
    plinkoDrop: pm,
    wheelRtp: wm,
    wheelSpin: hm,
    rocketCrashPoint: gm,
    rocketMultiplierAt: ym,
    rocketCrashTimeMs: bm,
    mergeConfig: _m,
    randFloat: Fo
  };
});

// src/games.js
var Ac = E((oa) => {
  "use strict";
  var { onCall: $a } = z(), K = G(), nt = bc(), { db: fe, FieldValue: Wo, HttpsError: ls, REGION: Na } = K;
  async function ms() {
    let e = await fe.doc("settings/games").get();
    return nt.mergeConfig(e.exists ? e.data() : {});
  }
  function zo(e, t, a) {
    let n = e[t];
    if (!n.enabled) throw new ls("failed-precondition", "This game is currently disabled.");
    if (e.rtp > nt.MAX_RTP) throw new ls("failed-precondition", "Game configuration is invalid.");
    if (a < n.minBet || a > n.maxBet) throw K.bad(`Bet must be between ${n.minBet} and ${n.maxBet}.`);
  }
  function Vo(e, t, a, n, s, o, i) {
    let r = K.planDebit(a.balances, s, ["main", "winning"]), c = {};
    for (let [d, u] of Object.entries(r)) c[d] = -u;
    K.applyDelta(e, t, c), K.ledger(e, { uid: n, type: "bet", direction: "out", amount: s, bucket: Object.keys(r)[0], note: o, ref: i }), K.bumpStats(e, { betVolume: s });
  }
  function Yo(e, t, a, n, s, o) {
    n <= 0 || (K.applyDelta(e, t, { winning: n }), K.ledger(e, { uid: a, type: "win", direction: "in", amount: n, bucket: "winning", note: s, ref: o }), K.bumpStats(e, { winPayout: n }));
  }
  oa.getGameConfig = $a({ region: Na }, async (e) => {
    K.authUid(e);
    let t = await ms(), a = {};
    for (let n of t.plinko.rows) {
      a[n] = {};
      for (let s of ["low", "medium", "high"]) a[n][s] = nt.plinkoTable(n, s, t.rtp, t.plinko.maxMultiplier);
    }
    return { rtp: t.rtp, plinko: { ...t.plinko, tables: a }, wheel: t.wheel, rocket: t.rocket };
  });
  oa.playPlinko = $a({ region: Na }, async (e) => {
    let t = K.requireVerified(e), a = e.data || {}, n = await ms(), s = K.amountOf(a.bet, { label: "Bet" });
    zo(n, "plinko", s);
    let o = Number(a.rows), i = String(a.risk);
    if (!n.plinko.rows.includes(o) || !["low", "medium", "high"].includes(i)) throw K.bad("Invalid Plinko settings.");
    let r = nt.plinkoTable(o, i, n.rtp, n.plinko.maxMultiplier), c = nt.plinkoDrop(o), d = r[c.slot], u = K.round2(s * d), m = fe.collection("gameHistory").doc();
    return await fe.runTransaction(async (l) => {
      let f = fe.doc(`users/${t}`), p = await l.get(f);
      K.assertActive(p.data()), Vo(l, f, p.data(), t, s, "plinko", m.id), Yo(l, f, t, u, "plinko", m.id), l.set(m, { uid: t, game: "plinko", bet: s, payout: u, multiplier: d, status: "settled", detail: { rows: o, risk: i, path: c.path, slot: c.slot }, at: Wo.serverTimestamp() });
    }), { path: c.path, slot: c.slot, multiplier: d, payout: u, historyId: m.id };
  });
  oa.playWheel = $a({ region: Na }, async (e) => {
    let t = K.requireVerified(e), a = e.data || {}, n = await ms(), s = K.amountOf(a.bet, { label: "Bet" });
    zo(n, "wheel", s);
    let o = n.wheel.segments;
    if (!Array.isArray(o) || o.length < 2 || nt.wheelRtp(o) > nt.MAX_RTP) throw new ls("failed-precondition", "Wheel configuration is invalid.");
    let i = nt.wheelSpin(o), r = o[i].mult, c = K.round2(s * r), d = fe.collection("gameHistory").doc();
    return await fe.runTransaction(async (u) => {
      let m = fe.doc(`users/${t}`), l = await u.get(m);
      K.assertActive(l.data()), Vo(u, m, l.data(), t, s, "wheel", d.id), Yo(u, m, t, c, "wheel", d.id), u.set(d, { uid: t, game: "wheel", bet: s, payout: c, multiplier: r, status: "settled", detail: { segment: i, label: o[i].label }, at: Wo.serverTimestamp() });
    }), { segment: i, label: o[i].label, multiplier: r, payout: c, historyId: d.id };
  });
  oa.rocketStart = $a({ region: Na }, async (e) => {
    let t = K.requireVerified(e), a = e.data || {}, n = await ms(), s = K.amountOf(a.bet, { label: "Bet" });
    zo(n, "rocket", s);
    let o = nt.rocketCrashPoint(n.rtp, n.rocket.maxMultiplier), i = fe.collection("rocketRounds").doc().id, r = Date.now();
    return await fe.runTransaction(async (c) => {
      let d = fe.doc(`users/${t}`), u = await c.get(d);
      K.assertActive(u.data()), Vo(c, d, u.data(), t, s, "rocket", i), c.set(fe.doc(`rocketRounds/${i}`), { uid: t, bet: s, startedAt: r, status: "running", growth: n.rocket.growth }), c.set(fe.doc(`rocketSecrets/${i}`), { crash: o }), c.set(fe.doc(`gameHistory/${i}`), { uid: t, game: "rocket", bet: s, payout: 0, multiplier: 0, status: "running", detail: {}, at: Wo.serverTimestamp() });
    }), { roundId: i, startedAt: r, growth: n.rocket.growth };
  });
  async function _c(e, t, a) {
    return fe.runTransaction(async (n) => {
      let s = fe.doc(`rocketRounds/${t}`), [o, i] = await Promise.all([n.get(s), n.get(fe.doc(`rocketSecrets/${t}`))]);
      if (!o.exists || o.data().uid !== e) throw new ls("not-found", "Round not found.");
      let r = o.data(), c = i.data().crash;
      if (r.status !== "running") return { status: r.status, crash: r.status === "running" ? void 0 : c, multiplier: r.cashedAt || null, payout: r.payout || 0 };
      let d = Date.now() - r.startedAt, u = nt.rocketCrashTimeMs(c, r.growth), m = fe.doc(`gameHistory/${t}`);
      if (d >= u)
        return n.update(s, { status: "crashed", payout: 0 }), n.update(m, { status: "settled", detail: { crash: c } }), { status: "crashed", crash: c, payout: 0 };
      let l = nt.rocketMultiplierAt(d, r.growth);
      if (!a) return { status: "running", multiplier: l };
      let f = K.round2(r.bet * l);
      return Yo(n, fe.doc(`users/${e}`), e, f, "rocket", t), n.update(s, { status: "cashed", payout: f, cashedAt: l }), n.update(m, { status: "settled", payout: f, multiplier: l, detail: { crash: c } }), { status: "cashed", multiplier: l, payout: f, crash: c };
    });
  }
  oa.rocketPoll = $a({ region: Na }, (e) => _c(K.authUid(e), K.str((e.data || {}).roundId, { max: 80 }), !1));
  oa.rocketCashout = $a({ region: Na }, (e) => _c(K.requireVerified(e), K.str((e.data || {}).roundId, { max: 80 }), !0));
});

// src/engagement.js
var Tc = E((cn) => {
  "use strict";
  var Gp = ve("crypto"), { onCall: fs } = z(), V = G(), { db: Ie, FieldValue: rn, HttpsError: ft, REGION: ps } = V;
  cn.buyLotteryTickets = fs({ region: ps }, async (e) => {
    await Jt().requireFeature("lottery");
    let t = V.requireVerified(e), a = e.data || {}, n = V.str(a.lotteryId, { max: 80 }), s = Math.floor(V.amountOf(a.qty, { min: 1, max: 50, label: "Quantity" })), o = [];
    return (await Ie.doc(`lotteries/${n}`).get()).exists && await Fn().ensureSeed(n), await Ie.runTransaction(async (i) => {
      let r = Ie.doc(`lotteries/${n}`), c = Ie.doc(`users/${t}`), [d, u] = await Promise.all([i.get(r), i.get(c)]);
      V.assertActive(u.data());
      let m = d.data();
      if (!d.exists || m.status !== "open") throw new ft("failed-precondition", "This lottery is closed.");
      if (m.endsAt && m.endsAt.toMillis() <= Date.now()) throw new ft("failed-precondition", "This lottery has ended.");
      if ((m.sold || 0) + s > m.totalTickets) throw new ft("failed-precondition", "Not enough tickets left.");
      let l = u.data().rg?.excludedUntil;
      if ((l?.toMillis ? l.toMillis() : Number(l) || 0) > Date.now()) throw new ft("failed-precondition", "You are on a self-exclusion break.");
      if (Number(m.maxPerUser) > 0 && (await i.get(Ie.collection("lotteryTickets").where("lotteryId", "==", n).where("uid", "==", t).count())).data().count + s > Number(m.maxPerUser))
        throw new ft("failed-precondition", `Maximum ${m.maxPerUser} tickets per player.`);
      let f = V.round2(m.price * s), p = V.planDebit(u.data().balances, f, ["main", "winning"]), w = {};
      for (let [h, y] of Object.entries(p)) w[h] = -y;
      V.applyDelta(i, c, w), V.ledger(i, { uid: t, type: "lottery", direction: "out", amount: f, bucket: Object.keys(p)[0], note: m.title, ref: n });
      for (let h = 1; h <= s; h++) {
        let y = (m.sold || 0) + h;
        o.push(y), i.set(Ie.collection("lotteryTickets").doc(), { lotteryId: n, lotteryTitle: m.title, uid: t, number: y, price: m.price, status: "active", createdAt: rn.serverTimestamp() });
      }
      i.update(r, { sold: rn.increment(s) }), V.bumpStats(i, { lotterySales: f });
    }), { ok: !0, numbers: o };
  });
  cn.adminDrawLottery = fs({ region: ps, timeoutSeconds: 120 }, async (e) => {
    let t = V.requireRole(e, ["super", "finance"]), a = V.str((e.data || {}).lotteryId, { max: 80 });
    return { ok: !0, winnerTicket: (await Fn().drawLottery(a, t)).winnerTicket };
  });
  cn.adminCancelLottery = fs({ region: ps, timeoutSeconds: 300 }, async (e) => {
    let t = V.requireRole(e, ["super", "finance"]), a = V.str((e.data || {}).lotteryId, { max: 80 });
    await Ie.runTransaction(async (s) => {
      let o = await s.get(Ie.doc(`lotteries/${a}`));
      if (!o.exists || !["open", "closed"].includes(o.data().status)) throw new ft("failed-precondition", "Lottery cannot be cancelled.");
      s.update(o.ref, { status: "cancelled", cancelledAt: rn.serverTimestamp() });
    });
    let n = 0;
    for (; ; ) {
      let s = await Ie.collection("lotteryTickets").where("lotteryId", "==", a).where("status", "==", "active").limit(100).get();
      if (s.empty) break;
      let o = {};
      s.docs.forEach((i) => {
        (o[i.data().uid] ||= []).push(i);
      });
      for (let [i, r] of Object.entries(o))
        await Ie.runTransaction(async (c) => {
          let u = (await c.getAll(...r.map((l) => l.ref))).filter((l) => l.data().status === "active");
          if (!u.length) return;
          let m = V.round2(u.reduce((l, f) => l + f.data().price, 0));
          V.applyDelta(c, Ie.doc(`users/${i}`), { main: m }), V.ledger(c, { uid: i, type: "lottery_refund", direction: "in", amount: m, bucket: "main", note: "Lottery cancelled", ref: a }), V.notify(c, i, "Lottery cancelled", `${m} was refunded to your wallet.`, "lottery"), u.forEach((l) => c.update(l.ref, { status: "refunded" })), n += u.length;
        });
    }
    return V.audit(null, t, "lottery_cancelled", { lotteryId: a, refundedTickets: n }), { ok: !0, refundedTickets: n };
  });
  function Sc(e, t) {
    let a = globalThis.crypto && globalThis.crypto.getRandomValues ? globalThis.crypto : ve("node:crypto").webcrypto, n = t - e + 1, s = new Uint32Array(1), o = Math.floor(4294967296 / n) * n, i;
    do
      a.getRandomValues(s), i = s[0];
    while (i >= o);
    return e + i % n;
  }
  function Am(e) {
    let t = e.reduce((n, s) => n + s.weight, 0), a = Sc(1, t);
    for (let n = 0; n < e.length; n++)
      if (a -= e[n].weight, a <= 0) return n;
    return e.length - 1;
  }
  var km = (e) => (Array.isArray(e) ? e : []).map((t) => ({ amount: Math.round(Number(t && t.amount)), weight: Math.round(Number(t && t.weight)) })).filter((t) => t.amount > 0 && t.amount <= 1e6 && t.weight > 0 && t.weight <= 1e5).slice(0, 12), kc = (e) => new Date(e + 6 * 36e5).toISOString().slice(0, 7);
  cn.claimBonus = fs({ region: ps }, async (e) => {
    await Jt().requireFeature("bonus");
    let t = V.requireVerified(e), a = V.str((e.data || {}).bonusId, { max: 80 }), n = { once: 1 / 0, daily: 24 * 36e5, weekly: 168 * 36e5, monthly: 0 }, s = 0, o = -1;
    return await Ie.runTransaction(async (i) => {
      let [r, c, d] = await Promise.all([i.get(Ie.doc(`bonuses/${a}`)), i.get(Ie.doc(`users/${t}`)), i.get(Ie.doc(`bonusClaims/${t}_${a}`))]);
      V.assertActive(c.data());
      let u = r.data();
      if (!r.exists || !u.enabled) throw new ft("failed-precondition", "This bonus is not available.");
      let m = u.type in n ? u.type : "once";
      if (d.exists) {
        if (m === "once") throw new ft("already-exists", "You already claimed this bonus.");
        let f = d.data().lastClaimAt && d.data().lastClaimAt.toMillis ? d.data().lastClaimAt.toMillis() : Number(d.data().lastClaimMs) || 0;
        if (m === "monthly") {
          if (kc(f) === kc(Date.now())) throw new ft("failed-precondition", "Already claimed this month. Available again next month.");
        } else {
          let p = f + n[m] - Date.now();
          if (p > 0) throw new ft("failed-precondition", `Available again in ${Math.ceil(p / 6e4)} min.`);
        }
      }
      let l = km(u.prizes);
      u.kind === "lucky" && l.length ? (o = Am(l), s = l[o].amount) : u.kind === "random" && Number(u.maxAmount) > Number(u.amount) ? s = Sc(Math.max(1, Math.round(u.amount)), Math.round(u.maxAmount)) : s = V.round2(u.amount), V.applyDelta(i, c.ref, { main: s }), V.ledger(i, { uid: t, type: "bonus", direction: "in", amount: s, bucket: "main", note: u.title, ref: a }), i.set(d.ref, { uid: t, bonusId: a, lastClaimAt: rn.serverTimestamp(), lastClaimMs: Date.now(), lastAmount: s, count: rn.increment(1) }, { merge: !0 }), V.bumpStats(i, { bonusPaid: s });
    }), { ok: !0, amount: s, prizeIndex: o };
  });
});

// src/ads.js
var $c = E((vc) => {
  "use strict";
  var { onCall: Sm } = z(), Ea = G(), { db: ws, FieldValue: hs } = Ea;
  vc.adEvent = Sm({ region: Ea.REGION }, async (e) => {
    let t = Ea.authUid(e), a = e.data || {}, n = Ea.str(a.adId, { max: 80, label: "Ad" }), s = a.type === "click" ? "click" : a.type === "view" ? "view" : "";
    if (!s) throw Ea.bad("Invalid event.");
    let o = await ws.doc("settings/content").get();
    if (!(o.exists && Array.isArray(o.data().ads) ? o.data().ads : []).some((r) => r && r.id === n)) throw Ea.bad("Unknown ad.");
    return await ws.runTransaction(async (r) => {
      let c = ws.doc(`adSeen/${n}_${t}`), d = await r.get(c), u = d.exists ? d.data() : {}, m = { updatedAt: Date.now() };
      s === "view" ? (m.views = hs.increment(1), u.viewedAt || (m.uniqueViews = hs.increment(1))) : (m.clicks = hs.increment(1), u.clickedAt || (m.uniqueClicks = hs.increment(1))), r.set(ws.doc(`stats/ad_${n}`), m, { merge: !0 }), r.set(c, { uid: t, [s === "view" ? "viewedAt" : "clickedAt"]: Date.now() }, { merge: !0 });
    }), { ok: !0 };
  });
});

// supa/shims/firebase-admin-firestore.js
var Ec = E((Fp, Nc) => {
  "use strict";
  var { AggregateField: Tm, FieldValue: vm } = Ha();
  Nc.exports = { AggregateField: Tm, FieldValue: vm };
});

// src/ag/errors.js
var Ca = E((Kp, Ic) => {
  "use strict";
  var gs = {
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
  }, Cc = (e) => gs[e] || { msg: "Unknown error", en: "Something went wrong. Please try again.", bn: "\u0995\u09BF\u099B\u09C1 \u098F\u0995\u099F\u09BE \u09B8\u09AE\u09B8\u09CD\u09AF\u09BE \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964 \u0986\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09C1\u09A8\u0964" }, $m = (e) => !!(gs[e] && gs[e].retry), Jo = class extends Error {
    constructor(t, a = "") {
      super(`${t} ${Cc(t).msg}${a ? ` \u2014 ${a}` : ""}`), this.code = t, this.detail = a;
    }
  };
  Ic.exports = { CODES: gs, info: Cc, isRetryable: $m, AgError: Jo };
});

// src/ag/config.js
var bs = E((Wp, Mc) => {
  "use strict";
  var { db: Dc } = G(), { AgError: Nm } = Ca(), Em = 60 * 1e3, ys = null, Zo = 0, Rc = {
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
  async function Cm({ fresh: e = !1, requireSecret: t = !0 } = {}) {
    if (!e && ys && Date.now() - Zo < Em) return ys;
    let [a, n] = await Promise.all([Dc.doc("adminConfig/gameApi").get(), Dc.doc("adminPrivate/gameApi").get()]), s = { ...Rc, ...a.exists ? a.data() : {}, secretKey: n.exists ? String(n.data().secretKey || "") : "" };
    if (s.terminalType = s.terminalType === "PC" ? "PC" : "PHONE", ys = s, Zo = Date.now(), t && (!s.baseUrl || !s.merchantCode || !s.secretKey)) throw new Nm("C20001", "Game API is not configured (base URL, merchant code, secret key).");
    return s;
  }
  function Im() {
    ys = null, Zo = 0;
  }
  Mc.exports = { loadConfig: Cm, clearConfigCache: Im, DEFAULTS: Rc };
});

// src/ag/sign.js
var ei = E((zp, Pc) => {
  "use strict";
  var Xo = ve("crypto"), _s = "HmacSHA256", Dm = {
    merchant: "x-merchant-code",
    timestamp: "x-timestamp",
    nonce: "x-nonce",
    sign: "x-sign",
    signType: "x-content-processing-type"
  };
  function Oc(e, t, a, n, s) {
    let o = s == null ? "" : Buffer.isBuffer(s) ? s.toString("utf8") : String(s);
    return String(e) + String(t) + String(a) + String(n) + o;
  }
  function Qo(e, t, a, n, s, o = _s) {
    if (!e) throw new Error("Secret key missing");
    return Xo.createHmac("sha256", Buffer.from(String(e), "utf8")).update(Buffer.from(Oc(t, a, n, o, s), "utf8")).digest("hex");
  }
  function Lc(e, t) {
    let a = String(e || "").toLowerCase(), n = String(t || "").toLowerCase();
    return !/^[0-9a-f]+$/.test(a) || a.length !== n.length ? !1 : Xo.timingSafeEqual(Buffer.from(a, "utf8"), Buffer.from(n, "utf8"));
  }
  function Rm(e, t, a, n, s, o, i = _s) {
    return Lc(Qo(e, t, a, n, s, i), o);
  }
  var Uc = () => Xo.randomBytes(16).toString("hex");
  function Mm(e, t, a) {
    let n = Date.now().toString(), s = Uc();
    return {
      "X-MERCHANT-CODE": t,
      "X-TIMESTAMP": n,
      "X-NONCE": s,
      "X-SIGN": Qo(e, t, n, s, a),
      "X-CONTENT-PROCESSING-TYPE": _s
    };
  }
  function Om(e, t) {
    if (!e) return "";
    if (typeof e.get == "function") return e.get(t) || "";
    let a = e[t] ?? e[t.toLowerCase()] ?? e[t.toUpperCase()];
    return Array.isArray(a) ? String(a[0]) : a == null ? "" : String(a);
  }
  Pc.exports = { SIGN_TYPE: _s, HEADERS: Dm, rawString: Oc, sign: Qo, verify: Rm, safeEqualHex: Lc, newNonce: Uc, signedHeaders: Mm, header: Om };
});

// src/ag/client.js
var ai = E((Vp, qc) => {
  "use strict";
  var Lm = ve("crypto"), xt = ei(), Bc = Ca(), { db: Um, FieldValue: Pm } = G(), ti = 12e3, Bm = [400, 1200, 2500], xm = 30, xc = () => "TRACE_" + Lm.randomBytes(10).toString("hex").toUpperCase(), st = class extends Error {
    /** kind: timeout | network | http | badjson | badsign | provider */
    constructor(t, a, n = {}) {
      super(a), this.kind = t, Object.assign(this, n);
    }
  }, jc = (e) => e instanceof st && ["timeout", "network"].includes(e.kind) || e instanceof st && e.kind === "http" && e.status >= 500 || e instanceof st && e.kind === "provider" && Bc.isRetryable(e.code), jm = (e) => new Promise((t) => setTimeout(t, e)), Gc = (e) => e && e.success !== !1 && (e.code === "C10000" || e.code == null && e.success === !0);
  async function Gm(e, t, a, n) {
    let s = { "Content-Type": "application/json", ...xt.signedHeaders(e.secretKey, e.merchantCode, a) }, o = new AbortController(), i = setTimeout(() => o.abort(), ti), r, c;
    try {
      r = await n(e.baseUrl.replace(/\/+$/, "") + t, { method: "POST", headers: s, body: a, signal: o.signal }), c = await r.text();
    } catch (l) {
      throw new st(
        l.name === "AbortError" ? "timeout" : "network",
        l.name === "AbortError" ? `Provider timed out after ${ti / 1e3}s` : `Could not reach provider: ${l.cause?.code || l.message}`
      );
    } finally {
      clearTimeout(i);
    }
    if (!r.ok) throw new st("http", `Provider returned HTTP ${r.status}`, { status: r.status, body: String(c).slice(0, 300) });
    let d = xt.header(r.headers, "X-SIGN"), u = e.verifyResponseSign || "auto";
    if (u !== "off" && (d || u === "strict") && !(d && xt.verify(
      e.secretKey,
      xt.header(r.headers, "X-MERCHANT-CODE") || e.merchantCode,
      xt.header(r.headers, "X-TIMESTAMP"),
      xt.header(r.headers, "X-NONCE"),
      c,
      d,
      xt.header(r.headers, "X-CONTENT-PROCESSING-TYPE") || xt.SIGN_TYPE
    )))
      throw new st("badsign", "Provider response signature is invalid");
    let m;
    try {
      m = JSON.parse(c);
    } catch {
      throw new st("badjson", "Provider returned a non-JSON response", { body: String(c).slice(0, 300) });
    }
    if (!Gc(m)) throw new st("provider", `${m.code || "ERROR"}: ${m.msg || Bc.info(m.code).msg}`, { code: m.code || "C10001", providerMsg: m.msg });
    return m;
  }
  async function qm(e, t, a = {}, n = {}) {
    let s = n.fetchImpl || fetch, o = n.retries ?? 2, i = { reqTraceId: xc(), ...a }, r = JSON.stringify(i), c = Date.now(), d = 0, u = null, m = null;
    for (; d <= o; d++)
      try {
        m = await Gm(e, t, r, s), u = null;
        break;
      } catch (l) {
        if (u = l, !jc(l) || d === o) break;
        await jm(Bm[d] || 2500);
      }
    if (n.log !== !1) {
      let l = {
        endpoint: t,
        reqTraceId: i.reqTraceId,
        attempts: Math.min(d + 1, o + 1),
        ok: !u,
        code: u ? u.code || u.kind : m.code,
        message: u ? u.message : "",
        latencyMs: Date.now() - c,
        request: r.slice(0, 2e3),
        at: Pm.serverTimestamp(),
        expireAt: new Date(Date.now() + xm * 864e5)
      };
      Um.collection("agApiLogs").add(l).catch(() => {
      });
    }
    if (u) throw u;
    return m;
  }
  qc.exports = { call: qm, trace: xc, ClientError: st, isSuccess: Gc, transient: jc, TIMEOUT_MS: ti };
});

// src/ag/engine.js
var ed = E((Yp, Qc) => {
  "use strict";
  var jt = ve("crypto"), { AgError: H } = Ca(), Z = (e) => Math.round((Number(e) + Number.EPSILON) * 100) / 100, dn = (e) => Z(Math.max(0, e)).toFixed(2), Hm = /^[A-Za-z0-9_\-.]{1,128}$/, un = 10;
  function _e(e, t, a = 128) {
    let n = e[t];
    if (n == null || String(n).trim() === "") throw new H(t === "playerId" ? "G20001" : "C10002", `${t} is required`);
    let s = String(n).trim();
    if (s.length > a) throw new H("C10002", `${t} too long`);
    return s;
  }
  function As(e, t) {
    let a = e[t];
    if (a == null || a === "") throw new H("C10002", `${t} is required`);
    if (typeof a != "number" && !/^\d+(\.\d+)?$/.test(String(a).trim())) throw new H("C10002", `${t} must be a non-negative decimal`);
    let n = Number(a);
    if (!Number.isFinite(n) || n < 0 || n > 1e12) throw new H("C10002", `${t} out of range`);
    return Z(n);
  }
  function Hc(e, t, a) {
    let n = e[t];
    if (n == null || n === "") {
      if (a !== void 0) return a;
      throw new H("C10002", `${t} is required`);
    }
    let s = String(n).trim().toLowerCase();
    if (n === !0 || n === 1 || ["true", "1", "y", "yes"].includes(s)) return !0;
    if (n === !1 || n === 0 || ["false", "0", "n", "no"].includes(s)) return !1;
    throw new H("C10002", `${t} must be boolean (got ${typeof n}: ${JSON.stringify(n).slice(0, 40)})`);
  }
  function Fc(e, t) {
    let a = e[t];
    if (a == null || a === "") throw new H("C10002", `${t} is required`);
    let n = Number(a);
    if (!Number.isFinite(n) || n < 0) throw new H("C10002", `${t} must be a Unix ms timestamp`);
    return n;
  }
  function ln(e) {
    let t = _e(e, "playerId");
    if (!Hm.test(t)) throw new H("G20006", "playerId has an invalid format");
    return t;
  }
  function mn(e, t) {
    let a = _e(e, "currencyCode", 16);
    if (t.currencyCode && a !== t.currencyCode) throw new H("G20005", `wallet currency is ${t.currencyCode}, got ${a}`);
    return a;
  }
  function pt(e) {
    let t = String(e);
    return /^[A-Za-z0-9_\-.:]{1,200}$/.test(t) && !/^\.+$/.test(t) && !t.startsWith("__") ? t : "h_" + jt.createHash("sha256").update(t).digest("hex");
  }
  function Kc(e) {
    let t = Object.keys(e || {}).filter((a) => a !== "reqTraceId").sort();
    return jt.createHash("sha256").update(JSON.stringify(t.map((a) => [a, e[a]]))).digest("hex");
  }
  var Gt = (e) => Z((Number(e?.main) || 0) + (Number(e?.winning) || 0));
  function ni(e, t) {
    if (Gt(e) + 1e-9 < t) return null;
    let a = Z(t), n = {};
    for (let s of ["main", "winning"]) {
      let o = Z(Math.min(Math.max(Number(e?.[s]) || 0, 0), a));
      o > 0 && (n[s] = o, a = Z(a - o));
    }
    return a > 0 ? null : n;
  }
  function si(e, t, a) {
    let { db: n, FieldValue: s } = e, o = {}, i = {}, r = s.serverTimestamp();
    return {
      delta(c, d) {
        o[c] = Z((o[c] || 0) + d);
      },
      stat(c, d) {
        i[c] = Z((i[c] || 0) + d);
      },
      ledger(c, d, u, m, l, f, p) {
        m > 0 && t.set(n.collection("transactions").doc(), { uid: c, type: d, direction: u, amount: Z(m), bucket: l, note: f, ref: p, createdAt: r });
      },
      flush() {
        let c = {};
        for (let [u, m] of Object.entries(o)) m !== 0 && (c[`balances.${u}`] = s.increment(m));
        Object.keys(c).length && t.update(a, c);
        let d = {};
        for (let [u, m] of Object.entries(i)) m !== 0 && (d[u] = s.increment(m));
        Object.keys(d).length && t.set(n.doc(`statsShards/ag_${e.statShard ?? jt.randomInt(0, un)}`), d, { merge: !0 });
      },
      after(c) {
        let d = { ...c || {} };
        for (let [u, m] of Object.entries(o)) d[u] = Z((Number(d[u]) || 0) + m);
        return d;
      }
    };
  }
  function Wc(e) {
    return "MB" + jt.createHash("sha1").update(String(e) + jt.randomBytes(4).toString("hex")).digest("hex").slice(0, 18).toUpperCase();
  }
  function zc(e, t, a) {
    if (e.status !== "active") throw new H("G30001", `account is ${e.status}`);
    let n = e.rg?.excludedUntil;
    if ((n?.toMillis ? n.toMillis() : Number(n) || 0) > a) throw new H("G30001", "player is self-excluded");
    if (t && t.status === "forced") throw new H("G30001", "session was force-logged-out");
  }
  async function oi(e, t, a, n, s, o = []) {
    let { db: i, FieldValue: r } = e, c = Kc(a);
    return i.runTransaction(async (d) => {
      let u = i.doc(`agTransactions/${t}`), [m] = d.getMany ? await d.getMany([u, ...o]) : [await d.get(u)];
      if (m.exists) {
        let p = m.data();
        if (p.requestHash !== c) throw new H("G300016", `transactionId already used with a different payload (${t})`);
        return { data: p.response, replay: !0 };
      }
      let { data: l, record: f } = await s(d);
      return d.set(u, { ...n, ...f, requestHash: c, response: l, createdAt: r.serverTimestamp(), at: e.now }), { data: l, replay: !1 };
    });
  }
  async function Vc(e, t) {
    let a = ln(t);
    mn(t, e.cfg);
    let n = await e.db.doc(`users/${a}`).get();
    if (!n.exists) throw new H("G20006", a);
    return { balance: dn(Gt(n.data().balances)) };
  }
  async function Yc(e, t) {
    let a = ln(t);
    mn(t, e.cfg);
    let n = await e.db.doc(`users/${a}`).get();
    if (!n.exists) throw new H("G20006", a);
    let s = n.data(), o = String(e.cfg.siteUrl || "").replace(/\/+$/, ""), i = /^https:\/\//.test(s.photoURL || "") ? s.photoURL : e.cfg.defaultAvatarUrl || (o ? `${o}/icons/icon-192.png` : "");
    return { nickName: String(s.username || s.name || "Player").slice(0, 32), avatarUrl: i };
  }
  async function Jc(e, t) {
    let a = ln(t), n = mn(t, e.cfg), s = _e(t, "gameCode"), o = _e(t, "roundId"), i = _e(t, "betId"), r = _e(t, "transactionId"), c = As(t, "betAmount"), d = _e(t, "timestamp", 40), { db: u } = e;
    e.statShard = jt.randomInt(0, un);
    let m = [u.doc(`users/${a}`), u.doc(`agBets/${pt(i)}`), u.doc(`agSessions/${a}`), u.doc(`statsShards/ag_${e.statShard}`)];
    return oi(e, `bet_${pt(r)}`, t, { kind: "bet", transactionId: r, betId: i, roundId: o, gameCode: s, playerId: a, uid: a, currencyCode: n, betAmount: c, providerTime: d }, async (l) => {
      let f = u.doc(`users/${a}`), p = u.doc(`agBets/${pt(i)}`), w = u.doc(`agSessions/${a}`), [h, y, S] = await Promise.all([l.get(f), l.get(p), l.get(w)]);
      if (!h.exists) throw new H("G20006", a);
      let k = h.data();
      zc(k, S.exists ? S.data() : null, e.now);
      let g = y.exists ? y.data() : null;
      if (g && g.status === "cancelled") throw new H("C10002", `bet ${i} was already cancelled`);
      if (g && g.uid !== a) throw new H("C10002", `bet ${i} belongs to another player`);
      let b = ni(k.balances, c);
      if (!b) throw new H("G30003", `needs ${c}, has ${Gt(k.balances)}`);
      let A = si(e, l, f);
      for (let [j, W] of Object.entries(b)) A.delta(j, -W);
      A.ledger(a, "game_bet", "out", c, Object.keys(b)[0] || "main", s, i), A.stat("agBetVolume", c), A.stat("agBetCount", 1);
      let $ = g?.merchantBetId || Wc(i), U = g?.debitPlan || {};
      l.set(p, {
        betId: i,
        merchantBetId: $,
        uid: a,
        playerId: a,
        gameCode: s,
        roundId: o,
        currencyCode: n,
        betAmount: Z((g?.betAmount || 0) + c),
        debitPlan: { main: Z((U.main || 0) + (b.main || 0)), winning: Z((U.winning || 0) + (b.winning || 0)) },
        winAmount: g?.winAmount || 0,
        winReversed: g?.winReversed || 0,
        betRefunded: !1,
        status: g?.status === "settled" ? "settled" : "placed",
        isFree: !1,
        createdAt: g?.createdAt || e.FieldValue.serverTimestamp(),
        updatedAt: e.FieldValue.serverTimestamp(),
        at: g?.at || e.now
      }, { merge: !0 }), A.flush();
      let I = { merchantBetId: $, balance: dn(Gt(A.after(k.balances))) };
      return { data: I, record: { merchantBetId: $, balanceAfter: I.balance, debitPlan: b } };
    }, m);
  }
  async function Zc(e, t) {
    let a = ln(t), n = mn(t, e.cfg), s = _e(t, "gameCode"), o = _e(t, "roundId"), i = _e(t, "betId"), r = _e(t, "transactionId"), c = As(t, "betAmount"), d = As(t, "winAmount"), u = Hc(t, "isFree", !1), m = Hc(t, "isEnd"), l = Fc(t, "betTime"), f = Fc(t, "settledTime"), p = _e(t, "type", 16);
    if (!["win", "bet_win"].includes(p)) throw new H("C10002", "type must be win or bet_win");
    let { db: w } = e;
    e.statShard = jt.randomInt(0, un);
    let h = [w.doc(`users/${a}`), w.doc(`agBets/${pt(i)}`), w.doc(`agSessions/${a}`), w.doc(`statsShards/ag_${e.statShard}`)];
    return oi(e, `win_${pt(r)}`, t, { kind: "win", type: p, transactionId: r, betId: i, roundId: o, gameCode: s, playerId: a, uid: a, currencyCode: n, betAmount: c, winAmount: d, isFree: u, isEnd: m, betTime: l, settledTime: f }, async (y) => {
      let S = w.doc(`users/${a}`), k = w.doc(`agBets/${pt(i)}`), g = w.doc(`agSessions/${a}`), [b, A, $] = await Promise.all([y.get(S), y.get(k), y.get(g)]);
      if (!b.exists) throw new H("G20006", a);
      let U = b.data(), I = A.exists ? A.data() : null;
      if (I && I.uid !== a) throw new H("C10002", `bet ${i} belongs to another player`);
      if (I && I.status === "cancelled") throw new H("C10002", `bet ${i} was cancelled`);
      let j = si(e, y, S), W = {}, se = p === "bet_win" && !u && c > 0;
      if (se) {
        if (zc(U, $.exists ? $.data() : null, e.now), W = ni(U.balances, c), !W) throw new H("G30003", `needs ${c}, has ${Gt(U.balances)}`);
        for (let [Pn, qa] of Object.entries(W)) j.delta(Pn, -qa);
        j.ledger(a, "game_bet", "out", c, Object.keys(W)[0] || "main", s, i), j.stat("agBetVolume", c), j.stat("agBetCount", 1);
      }
      d > 0 && (j.delta("winning", d), j.ledger(a, "game_win", "in", d, "winning", s + (u ? " (free spin)" : ""), i), j.stat("agWinPayout", d)), !I && p === "win" && j.stat("agOrphanWins", 1);
      let Te = I?.merchantBetId || Wc(i), Ce = I?.debitPlan || {};
      y.set(k, {
        betId: i,
        merchantBetId: Te,
        uid: a,
        playerId: a,
        gameCode: s,
        roundId: o,
        currencyCode: n,
        betAmount: Z((I?.betAmount || 0) + (se ? c : 0)),
        declaredBetAmount: c,
        debitPlan: { main: Z((Ce.main || 0) + (W.main || 0)), winning: Z((Ce.winning || 0) + (W.winning || 0)) },
        winAmount: Z((I?.winAmount || 0) + d),
        winReversed: I?.winReversed || 0,
        betRefunded: I?.betRefunded || !1,
        isFree: u,
        isEnd: m,
        status: m ? "settled" : I?.status || "placed",
        betTime: l,
        settledTime: m ? f : I?.settledTime || null,
        createdAt: I?.createdAt || e.FieldValue.serverTimestamp(),
        updatedAt: e.FieldValue.serverTimestamp(),
        at: I?.at || e.now
      }, { merge: !0 }), j.flush();
      let Ga = { merchantBetId: Te, balance: dn(Gt(j.after(U.balances))) };
      return { data: Ga, record: { merchantBetId: Te, balanceAfter: Ga.balance, debitPlan: W } };
    }, h);
  }
  async function Xc(e, t) {
    let a = ln(t), n = mn(t, e.cfg), s = _e(t, "gameCode"), o = _e(t, "betId"), i = _e(t, "merchantBetId"), r = As(t, "betAmount"), c = _e(t, "cancelType", 8).toUpperCase(), d = _e(t, "transactionId");
    if (!["BET", "WIN"].includes(c)) throw new H("C10002", "cancelType must be BET or WIN");
    let { db: u } = e;
    e.statShard = jt.randomInt(0, un);
    let m = [u.doc(`users/${a}`), u.doc(`agBets/${pt(o)}`), u.doc(`statsShards/ag_${e.statShard}`)];
    return oi(e, `cancel_${pt(d)}`, t, { kind: "cancel", cancelType: c, transactionId: d, betId: o, gameCode: s, playerId: a, uid: a, currencyCode: n, betAmount: r, merchantBetId: i }, async (l) => {
      let f = u.doc(`users/${a}`), p = u.doc(`agBets/${pt(o)}`), [w, h] = await Promise.all([l.get(f), l.get(p)]);
      if (!w.exists) throw new H("G20006", a);
      let y = w.data(), S = si(e, l, f), k = h.exists ? h.data() : null;
      if (k && k.uid !== a) throw new H("C10002", `bet ${o} belongs to another player`);
      let g = 0, b = 0, A = "", $ = e.FieldValue.serverTimestamp();
      if (!k)
        l.set(p, {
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
          betRefunded: c === "BET",
          status: c === "BET" ? "cancelled" : "placed",
          cancelledBeforeBet: !0,
          createdAt: $,
          updatedAt: $,
          at: e.now
        }), A = "no matching bet; tombstone stored";
      else if (c === "BET") {
        if (k.betRefunded)
          A = "bet already refunded";
        else {
          let j = k.debitPlan || {};
          for (let W of ["main", "winning"]) j[W] > 0 && S.delta(W, j[W]);
          g = Z((j.main || 0) + (j.winning || 0)), S.ledger(a, "game_refund", "in", g, "main", `${s} bet cancelled`, o), S.stat("agBetVolume", -g), S.stat("agCancelCount", 1), Math.abs(g - r) > 1e-3 && (A = `refunded the ${g} actually debited (request said ${r})`);
        }
        l.set(p, { status: "cancelled", betRefunded: !0, cancelledAt: $, updatedAt: $ }, { merge: !0 });
      } else {
        let j = Z((k.winAmount || 0) - (k.winReversed || 0));
        if (j > 0) {
          let W = y.balances || {}, se = Z(Math.min(Math.max(Number(W.winning) || 0, 0), j)), Te = Z(Math.min(Math.max(Number(W.main) || 0, 0), Z(j - se))), Ce = Z(j - se - Te);
          se + Ce > 0 && S.delta("winning", -(se + Ce)), Te > 0 && S.delta("main", -Te), b = j, S.ledger(a, "game_win_reversal", "out", b, "winning", `${s} win cancelled`, o), S.stat("agWinPayout", -b), S.stat("agCancelCount", 1), Ce > 0 && (A = `player balance short by ${Ce}; recorded as negative winning balance`, S.stat("agDebt", Ce));
        } else A = "nothing to reverse";
        l.set(p, { winReversed: Z((k.winReversed || 0) + b), winCancelledAt: $, updatedAt: $ }, { merge: !0 });
      }
      S.flush();
      let I = { merchantBetId: k?.merchantBetId || i, betId: o, balance: dn(Gt(S.after(y.balances))), currencyCode: n };
      return { data: I, record: { refunded: g, reversed: b, note: A, balanceAfter: I.balance } };
    }, m);
  }
  var Fm = {
    "/wallet/balance": (e, t) => Vc(e, t),
    "/player/info": (e, t) => Yc(e, t),
    "/wallet/bet": async (e, t) => (await Jc(e, t)).data,
    "/wallet/win": async (e, t) => (await Zc(e, t)).data,
    "/wallet/cancel": async (e, t) => (await Xc(e, t)).data
  };
  Qc.exports = { ROUTES: Fm, STAT_SHARDS: un, balance: Vc, playerInfo: Yc, bet: Jc, win: Zc, cancel: Xc, planDebit: ni, safeId: pt, requestHash: Kc, playable: Gt, round2: Z, money: dn };
});

// src/ag/callbacks.js
var nd = E((Jp, ad) => {
  "use strict";
  var Km = ve("crypto"), Nt = ei(), De = Ca(), { ROUTES: ii, requestHash: Wm } = ed(), zm = 24 * 36e5, Vm = /* @__PURE__ */ new Set(["/wallet/balance", "/player/info"]), Ym = 90;
  function ks(e, t = null, a) {
    return { success: e === "C10000", code: e, msg: a || De.info(e).msg, data: e === "C10000" ? t : null };
  }
  function td(e) {
    let t = String(e || "").split("?")[0].replace(/\/+$/, "");
    return Object.keys(ii).find((a) => t === a || t.endsWith(a)) || null;
  }
  function Jm(e, t) {
    let a = Nt.header(e, "x-forwarded-for");
    return (a ? a.split(",")[0] : t || "").trim();
  }
  var ri = eo(), Zm = (e, t) => ri.run(() => Xm(e, t));
  async function Xm(e, t) {
    let a = Date.now(), n = td(t.path), s = Buffer.isBuffer(t.rawBody) ? t.rawBody.toString("utf8") : String(t.rawBody ?? ""), o = null, i, r = "";
    try {
      if (t.method !== "POST") throw new De.AgError("C10003", "POST required");
      if (!n) throw new De.AgError("C10002", `unknown endpoint ${t.path}`);
      let l = t.headers || {}, f = Nt.header(l, "X-MERCHANT-CODE"), p = Nt.header(l, "X-TIMESTAMP"), w = Nt.header(l, "X-NONCE"), h = Nt.header(l, "X-SIGN"), y = Nt.header(l, "X-CONTENT-PROCESSING-TYPE");
      if (!f || !p || !w || !h || !y) throw new De.AgError("C10003", "missing signature headers");
      if (w.length > 64 || h.length > 256) throw new De.AgError("C10003", "header too long");
      if (!e.cfg.merchantCode || !e.cfg.secretKey) throw new De.AgError("C20001", "merchant not configured on our side");
      if (f !== e.cfg.merchantCode) throw new De.AgError("C20001", `unknown merchant ${f}`);
      if (y !== Nt.SIGN_TYPE) throw new De.AgError("C10003", `unsupported signType ${y}`);
      let S = Number(p), k = (Number(e.cfg.timestampToleranceSec) || 300) * 1e3;
      if (!/^\d{10,16}$/.test(p) || !Number.isFinite(S) || Math.abs(e.now - S) > k) throw new De.AgError("C10003", "timestamp outside allowed window");
      if (!Nt.verify(e.cfg.secretKey, f, p, w, s, h, y)) throw new De.AgError("C10004");
      let g = Array.isArray(e.cfg.callbackIpWhitelist) ? e.cfg.callbackIpWhitelist.filter(Boolean) : [];
      if (g.length && !g.includes(t.ip)) throw new De.AgError("C10003", `IP ${t.ip} not allowed`);
      try {
        o = JSON.parse(s || "{}");
      } catch {
        throw new De.AgError("C10002", "body is not valid JSON");
      }
      if (!o || typeof o != "object" || Array.isArray(o)) throw new De.AgError("C10002", "body must be a JSON object");
      let b = e.db.doc(`agNonces/${Km.createHash("sha256").update(f + ":" + w).digest("hex")}`), A = Wm(o), $ = async () => {
        try {
          await b.create({ route: n, bodyHash: A, at: e.now, expireAt: new Date(e.now + zm) });
        } catch (I) {
          if (!(I.code === 6 || /ALREADY_EXISTS/i.test(String(I.message || I)))) throw I;
          let j = await b.get();
          if (!j.exists || j.data().bodyHash !== A) throw new De.AgError("C10003", "nonce already used (replay)");
          r = "identical retry (same nonce + payload)";
        }
      }, U;
      if (Vm.has(n)) {
        let [, I] = await Promise.all([$(), ii[n](e, o)]);
        U = I;
      } else
        await $(), U = await ii[n](e, o);
      i = ks("C10000", U);
    } catch (l) {
      l instanceof De.AgError ? (i = ks(l.code), r = l.detail || r) : (i = ks("C10001"), r = String(l && l.stack || l).slice(0, 500));
    }
    ri.mark("done");
    let c = ri.summary();
    c && Date.now() - a > 1500 && (r = (r ? r + " | " : "") + "timing " + c);
    let d = JSON.stringify(i), u = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };
    e.cfg.secretKey && e.cfg.merchantCode && Object.assign(u, Nt.signedHeaders(e.cfg.secretKey, e.cfg.merchantCode, d));
    let m = {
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
      response: d.slice(0, 1e3),
      at: e.now,
      expireAt: new Date(e.now + Ym * 864e5)
    };
    return { status: t.method === "POST" ? 200 : 405, headers: u, body: d, log: m };
  }
  ad.exports = { handle: Zm, wrap: ks, routeOf: td, clientIp: Jm };
});

// src/ag/platform.js
var di = E((Ae) => {
  "use strict";
  var od = ve("net"), { onCall: ot, onRequest: Qm, HttpsError: qt } = z(), { onSchedule: id } = ga(), { AggregateField: Ia } = Ec(), C = G(), { db: O, admin: ef, FieldValue: pe, REGION: Be } = C, Da = Ca(), { loadConfig: Et, clearConfigCache: tf, DEFAULTS: rd } = bs(), Re = ai(), sd = nd(), af = ["slots", "live", "sports", "fishing", "lottery", "cards", "crash"], nf = (e = "", t = "", a = "") => {
    let n = `${e} ${t} ${a}`.toUpperCase();
    return /LIVE|BACCARAT|ROULETTE/.test(n) ? "live" : /SPORT/.test(n) ? "sports" : /FISH/.test(n) ? "fishing" : /LOTT|KENO|BINGO/.test(n) ? "lottery" : /CARD|POKER|RUMMY|TEEN|ANDAR|TABLE/.test(n) ? "cards" : /CRASH|AVIATOR|ROCKET/.test(n) ? "crash" : "slots";
  }, Ss = (e) => String(e).replace(/[\/\s]/g, "_").slice(0, 400), sf = ["BR_BRL", "GB_GBP", "DK_DKK", "DE_EUR", "ES_EUR", "FI_EUR", "FR_EUR", "ID_IDR", "IT_EUR", "NL_EUR", "NO_NOK", "PL_PLN", "PT_EUR", "TH_THB", "TR_TRY", "VN_VND", "MM_MMK", "SG_SGD", "NG_NGN", "US_USD", "PK_PKR", "CO_COP", "PH_PHP", "MX_MXN", "AR_ARS", "KE_KES", "CL_CLP", "ZA_ZAR", "BD_BDT", "IN_INR", "LK_LKR"], cd = ["en", "ar", "az", "bg", "bn", "cs", "da", "de", "el", "en-stkus", "es", "et", "fa", "fi", "fr", "hi", "hu", "hy", "id", "it", "ja", "ko", "lo", "lt", "mn", "my", "ms", "nl", "no", "pl", "pt", "pt-br", "ro", "ru", "sh", "si", "sk", "sq", "sv", "th", "tr", "uk", "ur", "uz", "vi"];
  function ci(e, t = "Game service error") {
    if (e instanceof qt) return e;
    if (e instanceof Da.AgError || e instanceof Re.ClientError && e.kind === "provider") {
      let a = e.code || "C10001", n = Da.info(a);
      return new qt("failed-precondition", n.en, { agCode: a, bn: n.bn, providerMsg: e.providerMsg || e.detail || "", retry: Da.isRetryable(a) });
    }
    if (e instanceof Re.ClientError) {
      let a = {
        timeout: "The game provider did not respond in time. Please try again.",
        network: "Could not reach the game provider. Please try again.",
        http: `The game provider returned an error (HTTP ${e.status}).`,
        badjson: "The game provider sent an invalid response.",
        badsign: "The game provider response failed the security check."
      }[e.kind] || t;
      return new qt("unavailable", a, { kind: e.kind, status: e.status || null, retry: ["timeout", "network", "http"].includes(e.kind) });
    }
    return console.error(e), new qt("internal", t);
  }
  var wt = (e) => async (t) => {
    try {
      return await e(t);
    } catch (a) {
      throw ci(a);
    }
  }, of = (e) => {
    let a = String(e.rawRequest?.headers?.["x-forwarded-for"] || "").split(",")[0].trim() || String(e.rawRequest?.ip || "").replace(/^::ffff:/, "");
    return od.isIP(a) ? a : "";
  }, ia = (e, t, a, n) => {
    let s = Number(e);
    if (!Number.isInteger(s) || s < t || s > a) throw C.bad(`${n} must be a whole number ${t}-${a}.`);
    return s;
  }, vs = (e, t) => {
    let a = C.str(e, { max: 40, label: t }), n = Date.parse(a);
    if (!Number.isFinite(n)) throw C.bad(`${t} must be an ISO-8601 date/time.`);
    return { s: new Date(n).toISOString(), ms: n };
  }, Ts = /^[A-Za-z0-9-]{1,50}$/, fn = /^[A-Za-z0-9_\-.]{1,128}$/;
  Ae.agCallback = Qm({ region: Be, timeoutSeconds: 30, memory: "256MiB", minInstances: 0, concurrency: 80, invoker: "public" }, async (e, t) => {
    let a;
    try {
      a = await Et({ requireSecret: !1 });
    } catch {
      a = { ...rd };
    }
    let n = await sd.handle({ db: O, FieldValue: pe, cfg: a, now: Date.now() }, {
      method: e.method,
      path: e.path || e.url,
      headers: e.headers,
      rawBody: e.rawBody || Buffer.from(""),
      ip: sd.clientIp(e.headers, e.ip)
    });
    O.collection("agCallbackLogs").add({ ...n.log, at: pe.serverTimestamp(), atMs: n.log.at }).catch((s) => console.error("log", s.message)), n.log.code === "C10001" && console.error("agCallback internal error", n.log.detail), t.status(n.status).set(n.headers).send(n.body);
  });
  Ae.adminSaveGameApiConfig = ot({ region: Be }, wt(async (e) => {
    let t = C.requireRole(e, ["super"]), a = e.data || {}, n = C.str(a.baseUrl, { max: 200, label: "Base URL", pattern: /^https:\/\/[^\s]+$/ }).replace(/\/+$/, ""), s = C.str(a.currencyCode || "BD_BDT", { max: 20, label: "Currency" });
    if (!sf.includes(s)) throw C.bad("Unsupported currency code (see PDF \xA72.7).");
    let o = C.str(a.lang || "bn", { max: 10, label: "Language" });
    if (!cd.includes(o)) throw C.bad("Unsupported language (see PDF \xA72.8).");
    let i = C.str(a.subMerchantCode || "site", { max: 50, label: "Sub-merchant code", pattern: Ts }), r = a.siteUrl ? C.str(a.siteUrl, { max: 200, label: "Site URL", pattern: /^https:\/\/[^\s/]+(\/[^\s]*)?$/ }).replace(/\/+$/, "") : "", c = (Array.isArray(a.callbackIpWhitelist) ? a.callbackIpWhitelist : String(a.callbackIpWhitelist || "").split(/[\s,]+/)).map((m) => String(m).trim()).filter(Boolean);
    if (c.some((m) => !od.isIP(m))) throw C.bad("IP allow-list contains an invalid IP address.");
    let d = {
      baseUrl: n,
      merchantCode: C.str(a.merchantCode, { max: 64, label: "Merchant code" }),
      currencyCode: s,
      lang: o,
      subMerchantCode: i,
      siteUrl: r,
      terminalType: a.terminalType === "PC" ? "PC" : "PHONE",
      env: a.env === "prod" ? "prod" : "staging",
      verifyResponseSign: ["auto", "strict", "off"].includes(a.verifyResponseSign) ? a.verifyResponseSign : "auto",
      timestampToleranceSec: ia(a.timestampToleranceSec ?? 300, 30, 900, "Timestamp tolerance"),
      callbackIpWhitelist: c.slice(0, 50),
      categoryMap: typeof a.categoryMap == "object" && a.categoryMap ? a.categoryMap : {},
      updatedAt: pe.serverTimestamp(),
      updatedBy: t
    };
    await O.doc("adminConfig/gameApi").set(d, { merge: !0 });
    let u = typeof a.secretKey == "string" && a.secretKey.trim().length > 0;
    return u && await O.doc("adminPrivate/gameApi").set({ secretKey: a.secretKey.trim(), rotatedAt: pe.serverTimestamp() }), await O.doc("adminConfig/gameApiStatus").set({ ok: !1, testedAt: null, message: "Configuration changed \u2014 run the connection test." }), tf(), C.audit(null, t, "game_api_config", { baseUrl: n, merchantCode: d.merchantCode, env: d.env, secretChanged: u }), { ok: !0 };
  }));
  Ae.adminGetGameApiConfig = ot({ region: Be }, wt(async (e) => {
    C.requireRole(e, ["super"]);
    let [t, a, n, s] = await Promise.all([O.doc("adminConfig/gameApi").get(), O.doc("adminPrivate/gameApi").get(), O.doc("adminConfig/gameApiStatus").get(), O.doc("adminConfig/agMerchant").get()]), o = String((globalThis.__ENV || process.env).SUPABASE_URL || "").replace(/\/+$/, ""), i = String((globalThis.__ENV || process.env).PUBLIC_API_URL || "").replace(/\/+$/, ""), r = { ...rd, ...t.exists ? t.data() : {} };
    return delete r.updatedAt, {
      config: r,
      secretSet: a.exists && !!a.data().secretKey,
      status: n.exists ? { ...n.data(), testedAt: n.data().testedAt?.toMillis?.() || null } : null,
      merchant: s.exists ? { ...s.data(), syncedAt: s.data().syncedAt?.toMillis?.() || null } : null,
      // v43: on the VPS, PUBLIC_API_URL (e.g. https://api.deembd.com) is the address AG must call; Supabase's stays listed as the fallback
      callbackUrls: [...new Set([i ? `${i}/functions/v1/api/agw` : null, o ? `${o}/functions/v1/api/agw` : null].filter(Boolean))],
      callbackHost: i ? "vps" : "supabase"
    };
  }));
  Ae.adminTestGameApi = ot({ region: Be, timeoutSeconds: 60 }, async (e) => {
    C.requireRole(e, ["super"]);
    let t = Date.now(), a;
    try {
      let n = await Et({ fresh: !0 }), o = ((await Re.call(n, "/game/v5/providers", {}, { retries: 0 })).data?.providers || []).length;
      a = { ok: !0, latencyMs: Date.now() - t, message: `Connected \u2014 ${o} provider(s) returned.`, providerCount: o };
    } catch (n) {
      let s = ci(n);
      a = { ok: !1, latencyMs: Date.now() - t, message: n.message || s.message, agCode: s.details?.agCode || null, kind: n.kind || s.details?.kind || "config", httpStatus: n.status || null };
    }
    return await O.doc("adminConfig/gameApiStatus").set({ ...a, testedAt: pe.serverTimestamp() }), a;
  });
  Ae.adminSyncGames = ot({ region: Be, timeoutSeconds: 540, memory: "512MiB" }, wt(async (e) => {
    let t = C.requireRole(e, ["super", "content"]), a = await Et({ fresh: !0 }), s = ((await Re.call(a, "/game/v5/providers", {})).data?.providers || []).map((m) => typeof m == "string" ? { name: m, code: m } : m);
    await O.doc("adminConfig/agProviders").set({ providers: s, syncedAt: pe.serverTimestamp() });
    let o = (await Re.call(a, "/game/v5/categories", { currencyCode: a.currencyCode, lang: a.lang })).data?.categoryDataList || [], i = 0, r = [], c = /* @__PURE__ */ new Set(), d = new Set((await O.collection("games").limit(2e4).get()).docs.map((m) => m.id));
    for (let m of o) {
      let l = m.categoryCode || m.code;
      if (!l) continue;
      let f = (a.categoryMap || {})[l] || nf(l, m.categoryName), p = 0;
      for (let w = 1; w <= 200; w++) {
        let h = await Re.call(a, "/game/v5/games", { categoryCode: l, currencyCode: a.currencyCode, lang: a.lang, pageIndex: w }), y = h.data?.gameItemList || h.data?.gameltemList || [];
        if (!y.length) break;
        let S = O.batch();
        for (let g of y) {
          let b = g.gameCode;
          if (!b) continue;
          let A = Number.isInteger(Number(g.status)) ? Number(g.status) : 1;
          S.set(O.doc(`games/${Ss(b)}`), {
            gameCode: String(b),
            name: g.gameName || g.name || String(b),
            gameType: g.gameType || "",
            status: A,
            imageUrl: g.imageUrl || g.gameIcon || g.iconUrl || "",
            provider: g.providerCode || g.provider || "",
            categoryCode: l,
            categoryName: m.categoryName || l,
            lobbyCategory: f,
            syncedAt: pe.serverTimestamp(),
            ...d.has(Ss(b)) ? {} : { addedAt: Date.now() }
          }, { merge: !0 }), c.add(String(b)), i++, p++;
        }
        await S.commit();
        let k = Number(h.data?.totalSize) || 0;
        if (k && p >= k) break;
      }
      r.push({ code: l, name: m.categoryName || l, lobby: f, count: p });
    }
    let u = O.batch();
    return r.forEach((m) => u.set(O.doc(`gameCategories/${Ss(m.code)}`), { ...m, syncedAt: pe.serverTimestamp() }, { merge: !0 })), await u.commit(), C.audit(null, t, "games_synced", { providers: s.length, categories: r.length, games: i, unique: c.size }), { ok: !0, providers: s.length, categories: r.length, games: c.size };
  }));
  function rf(e, t) {
    let a = String(e.rawRequest?.headers?.origin || "").replace(/\/+$/, ""), n = [t.siteUrl, String((globalThis.__ENV || process.env).SITE_URL || "").replace(/\/+$/, "")].filter(Boolean);
    if (a && (n.includes(a) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(a))) return a;
    if (t.siteUrl) return t.siteUrl;
    throw new qt("failed-precondition", "Set the Site URL in Admin \u2192 Game API (needed for the game exit page).");
  }
  Ae.launchGame = ot({ region: Be, timeoutSeconds: 30 }, wt(async (e) => {
    let t = C.requireVerified(e), a = e.data || {}, n = C.str(a.gameCode, { max: 120, label: "Game" }), [s, o, i] = await Promise.all([O.doc(`games/${Ss(n)}`).get(), O.doc(`users/${t}`).get(), Et()]), r = o.data();
    C.assertActive(r);
    let c = r.rg?.excludedUntil;
    if ((c?.toMillis ? c.toMillis() : Number(c) || 0) > Date.now()) throw new qt("failed-precondition", "You are on a self-exclusion break. Games are unavailable until it ends.");
    if (!s.exists || s.data().enabled === !1) throw new Da.AgError("G20002");
    if (s.data().status === 0) throw new Da.AgError("G20003");
    if (s.data().status === 2) throw new Da.AgError("G20010");
    let d = of(e);
    if (!d) throw new qt("failed-precondition", "Could not determine your IP address.");
    let u = a.terminalType === "PC" ? "PC" : a.terminalType === "PHONE" ? "PHONE" : i.terminalType, m = rf(e, i), l = {
      gameCode: s.data().gameCode,
      playerId: t,
      currencyCode: i.currencyCode,
      language: cd.includes(a.language) ? a.language : i.lang,
      terminalType: u,
      returnUrl: `${m}/exitGame.html?game=${encodeURIComponent(s.data().gameCode)}`,
      ipAddress: d,
      subMerchantCode: i.subMerchantCode || "site",
      nickName: String(r.username || r.name || "Player").slice(0, 32)
    };
    /^https:\/\//.test(r.photoURL || "") && (l.avatarUrl = r.photoURL);
    let f = await Re.call(i, "/game/v5/game/url", l), p = f.data?.gameUrl || f.data?.url;
    if (!p || !/^https?:\/\//.test(p)) throw new qt("unavailable", "The game provider did not return a game URL.");
    return await O.doc(`agSessions/${t}`).set({
      uid: t,
      status: "active",
      gameCode: s.data().gameCode,
      gameName: s.data().name || "",
      terminalType: u,
      ip: d,
      expireTime: f.data?.expireTime || null,
      launchedAt: pe.serverTimestamp(),
      launchedAtMs: Date.now(),
      closedAt: null,
      forcedAt: null
    }, { merge: !0 }), await O.collection("gameHistory").add({ uid: t, game: s.data().gameCode, provider: "ag", status: "launched", at: pe.serverTimestamp() }), { gameUrl: p, gameCode: s.data().gameCode, gameName: s.data().name || "", expireTime: f.data?.expireTime || null };
  }));
  Ae.agExitGame = ot({ region: Be }, wt(async (e) => {
    let t = C.authUid(e), a = O.doc(`agSessions/${t}`);
    return await O.runTransaction(async (n) => {
      let s = await n.get(a);
      s.exists && s.data().status === "active" && n.update(a, { status: "closed", closedAt: pe.serverTimestamp() });
    }), { ok: !0 };
  }));
  async function dd(e, t, a, { revokeTokens: n = !1, reason: s = "" } = {}) {
    let o = "SKIPPED", i = "";
    try {
      let r = await Re.call(e, "/game/v5/player/force/logout", { playerId: t });
      o = r.data?.logoutStatus || "SUCCESS", i = r.data?.message || "";
    } catch (r) {
      o = "FAILED", i = ci(r).message;
    }
    return await O.doc(`agSessions/${t}`).set({ uid: t, status: "forced", forcedAt: pe.serverTimestamp(), forcedBy: a, forceReason: s, providerLogout: o }, { merge: !0 }), n && (await ef.auth().revokeRefreshTokens(t), await O.doc(`users/${t}`).set({ sessionsRevokedAt: pe.serverTimestamp() }, { merge: !0 })), await O.collection("users").doc(t).collection("notifications").add({
      title: "Signed out of games",
      body: s || "Your game session was ended by support.",
      type: "security",
      read: !1,
      createdAt: pe.serverTimestamp()
    }), { playerId: t, logoutStatus: o, message: i };
  }
  Ae.adminForceLogout = ot({ region: Be, timeoutSeconds: 300 }, wt(async (e) => {
    let t = C.requireRole(e, ["super", "support"]), a = e.data || {}, n = await Et(), s = typeof a.reason == "string" ? a.reason.trim().slice(0, 200) : "", o = [];
    a.all === !0 ? o = (await O.collection("agSessions").where("status", "==", "active").limit(200).get()).docs.map((c) => c.id) : o = [C.str(a.uid, { max: 128, label: "Player", pattern: fn })];
    let i = [];
    for (let r of o) i.push(await dd(n, r, t, { revokeTokens: a.revokeTokens === !0, reason: s }));
    return C.audit(null, t, "ag_force_logout", { count: i.length, all: a.all === !0, revokeTokens: a.revokeTokens === !0, failed: i.filter((r) => r.logoutStatus === "FAILED").length }), { ok: !0, results: i };
  }));
  Ae.forceLogoutOne = dd;
  Ae.adminAgRtp = ot({ region: Be, timeoutSeconds: 60 }, wt(async (e) => {
    let t = C.requireRole(e, ["super", "finance"]), a = e.data || {}, n = await Et(), s = n.currencyCode, o, i = null;
    switch (a.action) {
      case "subMerchant": {
        let r = C.str(a.subMerchantCode || n.subMerchantCode, { max: 50, label: "Sub-merchant", pattern: Ts }), c = ia(a.rtp, 1, 100, "RTP");
        o = await Re.call(n, "/game/v5/set/sub/merchant/rtp", { subMerchantCode: r, rtp: c, currencyCode: s }), i = { scope: "SUB_MERCHANT", subMerchantCode: r, rtp: c, changed: o.data?.changedRtpValue };
        break;
      }
      case "player": {
        let r = C.str(a.playerId, { max: 128, label: "Player", pattern: fn }), c = ia(a.rtp, 1, 100, "RTP");
        o = await Re.call(n, "/game/v5/set/player/rtp", { currencyCode: s, rtp: c, playerId: r }), i = { scope: "PLAYER", playerId: r, rtp: c, changed: o.data?.changedRtpValue };
        break;
      }
      case "batch": {
        let r = [...new Set((Array.isArray(a.playerIds) ? a.playerIds : []).map((d) => String(d).trim()).filter(Boolean))];
        if (!r.length || r.length > 50) throw C.bad("Provide 1-50 player IDs.");
        if (r.some((d) => !fn.test(d))) throw C.bad("One of the player IDs is invalid.");
        let c = ia(a.rtp, 1, 100, "RTP");
        o = await Re.call(n, "/game/v5/batch/set/player/rtp", { currencyCode: s, rtp: c, playerIds: r }), i = { scope: "BATCH", playerIds: r, rtp: c, accepted: !0 };
        break;
      }
      case "effective": {
        let r = { currencyCode: s };
        a.subMerchantCode && (r.subMerchantCode = C.str(a.subMerchantCode, { max: 50, pattern: Ts, label: "Sub-merchant" })), a.playerId && (r.playerId = C.str(a.playerId, { max: 128, pattern: fn, label: "Player" })), o = await Re.call(n, "/game/v5/rtp/effective", r);
        break;
      }
      case "history": {
        let r = vs(a.startTime, "Start time"), c = vs(a.endTime, "End time");
        if (r.ms >= c.ms) throw C.bad("Start time must be before end time.");
        if (r.ms < Date.now() - 31 * 864e5) throw C.bad("Only the past month can be queried (PDF \xA75.4.4).");
        let d = { currencyCode: s, startTime: r.s, endTime: c.s, pageSize: ia(a.pageSize ?? 20, 1, 100, "Page size") };
        a.cursor && (d.cursor = C.str(a.cursor, { max: 200, label: "Cursor" })), a.subMerchantCode && (d.subMerchantCode = C.str(a.subMerchantCode, { max: 50, pattern: Ts, label: "Sub-merchant" })), a.playerId && (d.playerId = C.str(a.playerId, { max: 128, pattern: fn, label: "Player" })), Array.isArray(a.playerIds) && a.playerIds.length && (d.playerIds = a.playerIds.slice(0, 50).map(String)), o = await Re.call(n, "/game/v5/rtp/change/history", d);
        break;
      }
      default:
        throw C.bad("Unknown RTP action.");
    }
    return i && (await O.collection("agRtpChanges").add({ ...i, currencyCode: s, by: t, at: pe.serverTimestamp() }), C.audit(null, t, "ag_rtp_change", i)), { ok: !0, data: o.data ?? {} };
  }));
  async function ud(e, { startIso: t, endIso: a, pageNum: n, pageSize: s, sort: o }) {
    let r = (await Re.call(e, "/game/v5/game/record", { pageNum: n, pageSize: s, reqData: { startTime: t, endTime: a, sort: o } })).data?.gameRecordList || [];
    if (r.length) {
      let c = O.batch();
      for (let d of r) {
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
          syncedAt: pe.serverTimestamp()
        }, { merge: !0 });
      }
      await c.commit();
    }
    return r;
  }
  Ae.adminAgGameRecords = ot({ region: Be, timeoutSeconds: 120 }, wt(async (e) => {
    C.requireRole(e, ["super", "finance", "support"]);
    let t = e.data || {}, a = await Et(), n = vs(t.startTime, "Start time"), s = vs(t.endTime, "End time");
    if (n.ms >= s.ms) throw C.bad("Start time must be before end time.");
    let o = await ud(a, { startIso: n.s, endIso: s.s, pageNum: ia(t.pageNum ?? 1, 1, 1e5, "Page"), pageSize: ia(t.pageSize ?? 20, 1, 100, "Page size"), sort: t.sort !== !1 });
    return { ok: !0, records: o, hasMore: o.length >= (Number(t.pageSize) || 20) };
  }));
  async function ld(e) {
    let a = (await Re.call(e, "/game/v5/merchant/info", {})).data || {}, n = a.apiType === 0 || a.apiType === "0" || a.apiType === "SINGLE_WALLET" ? "SINGLE_WALLET" : a.apiType === 1 || a.apiType === "1" || a.apiType === "TRANSFER_WALLET" ? "TRANSFER_WALLET" : String(a.apiType ?? ""), s = (a.walletInfos || []).map((r) => ({ billingMode: r.billingMode || "", rtp: Number(r.rtp) || null, currencyCode: r.currencyCode || "", balance: Number(r.balance) || 0 })), o = s.find((r) => r.currencyCode === e.currencyCode), i = {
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
      syncedAt: pe.serverTimestamp()
    };
    return await O.doc("adminConfig/agMerchant").set(i), i;
  }
  Ae.adminAgMerchantInfo = ot({ region: Be, timeoutSeconds: 60 }, wt(async (e) => (C.requireRole(e, ["super", "finance"]), { ok: !0, merchant: { ...await ld(await Et({ fresh: !0 })), syncedAt: Date.now() } })));
  Ae.adminAgReport = ot({ region: Be, timeoutSeconds: 60 }, wt(async (e) => {
    C.requireRole(e, ["super", "finance"]);
    let t = e.data || {}, a = Number(t.from) || Date.now() - 864e5, n = Number(t.to) || Date.now();
    if (a >= n || n - a > 400 * 864e5) throw C.bad("Invalid date range.");
    let s = O.collection("agBets").where("at", ">=", a).where("at", "<", n), [o, i, r, c] = await Promise.all([
      s.aggregate({ bets: Ia.sum("betAmount"), wins: Ia.sum("winAmount"), reversed: Ia.sum("winReversed"), n: Ia.count() }).get(),
      s.where("status", "==", "cancelled").aggregate({ refunded: Ia.sum("betAmount"), n: Ia.count() }).get(),
      O.collection("statsShards").get(),
      O.collection("agSessions").where("status", "==", "active").count().get()
    ]), d = o.data(), u = i.data(), m = (d.bets || 0) - (u.refunded || 0), l = (d.wins || 0) - (d.reversed || 0), f = {};
    return r.docs.filter((p) => p.id.startsWith("ag_")).forEach((p) => {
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
  Ae.agScheduledSync = id({ region: Be, schedule: "every 30 minutes", timeZone: "Asia/Dhaka", timeoutSeconds: 300 }, async () => {
    let e;
    try {
      e = await Et({ fresh: !0 });
    } catch {
      return;
    }
    try {
      await ld(e);
    } catch (a) {
      console.error("merchant sync", a.message);
    }
    try {
      let a = /* @__PURE__ */ new Date(), n = new Date(a.getTime() - 40 * 6e4);
      for (let s = 1; s <= 50 && !((await ud(e, { startIso: n.toISOString(), endIso: a.toISOString(), pageNum: s, pageSize: 100, sort: !1 })).length < 100); s++)
        ;
    } catch (a) {
      console.error("records sync", a.message);
    }
    let t = await O.collection("agSessions").where("status", "==", "active").where("launchedAtMs", "<", Date.now() - 12 * 36e5).limit(400).get();
    if (!t.empty) {
      let a = O.batch();
      t.docs.forEach((n) => a.update(n.ref, { status: "expired", closedAt: pe.serverTimestamp() })), await a.commit();
    }
  });
  Ae.agCleanup = id({ region: Be, schedule: "every day 04:10", timeZone: "Asia/Dhaka", timeoutSeconds: 540 }, async () => {
    let e = /* @__PURE__ */ new Date();
    for (let t of ["agNonces", "agCallbackLogs", "agApiLogs"])
      for (let a = 0; a < 40; a++) {
        let n = await O.collection(t).where("expireAt", "<", e).limit(400).get();
        if (n.empty) break;
        let s = O.batch();
        n.docs.forEach((o) => s.delete(o.ref)), await s.commit();
      }
  });
  Ae.LOBBY = af;
});

// src/account.js
var md = E((pn) => {
  "use strict";
  var { onCall: Ns } = z(), Ke = G(), { db: ra, admin: ui, FieldValue: $s, HttpsError: cf, REGION: Es } = Ke;
  pn.setResponsibleGaming = Ns({ region: Es }, async (e) => {
    let t = Ke.authUid(e), a = e.data || {}, n = ra.doc(`users/${t}`), s = {};
    if (await ra.runTransaction(async (o) => {
      let i = await o.get(n);
      Ke.assertActive(i.data());
      let r = { ...i.data().rg || {} }, c = Date.now();
      if (r.pendingLimitAt && r.pendingLimitAt <= c && (r.dailyDepositLimit = r.pendingLimit, delete r.pendingLimit, delete r.pendingLimitAt), a.dailyDepositLimit !== void 0) {
        let d = Number(a.dailyDepositLimit) || 0;
        if (d < 0 || d > 1e8) throw Ke.bad("Invalid limit.");
        let u = Number(r.dailyDepositLimit) || 0;
        d > 0 && (u === 0 || d < u) ? (r.dailyDepositLimit = Ke.round2(d), delete r.pendingLimit, delete r.pendingLimitAt, s.applied = "now") : d !== u && (r.pendingLimit = Ke.round2(d), r.pendingLimitAt = c + 24 * 36e5, s.applied = "in24h");
      }
      if (a.excludeDays !== void 0) {
        let d = Number(a.excludeDays);
        if (![1, 7, 30, 90, 180, 365].includes(d)) throw Ke.bad("Choose 1, 7, 30, 90, 180 or 365 days.");
        let u = c + d * 864e5, m = r.excludedUntil?.toMillis ? r.excludedUntil.toMillis() : Number(r.excludedUntil) || 0;
        r.excludedUntil = Math.max(m, u), s.excludedUntil = r.excludedUntil, o.set(ra.doc(`agSessions/${t}`), { uid: t, status: "forced", forcedAt: $s.serverTimestamp(), forceReason: "self-exclusion" }, { merge: !0 });
      }
      o.update(n, { rg: r }), s.rg = r;
    }), s.excludedUntil)
      try {
        let { loadConfig: o } = bs();
        await ai().call(await o(), "/game/v5/player/force/logout", { playerId: t }, { retries: 1 });
      } catch (o) {
        console.warn("self-exclusion provider logout", o.message);
      }
    return { ok: !0, ...s };
  });
  pn.revokeMySessions = Ns({ region: Es }, async (e) => {
    let t = Ke.authUid(e);
    return await ui.auth().revokeRefreshTokens(t), await ra.doc(`users/${t}`).set({ sessionsRevokedAt: $s.serverTimestamp() }, { merge: !0 }), await ra.collection("loginHistory").add({ uid: t, event: "logout_all", at: $s.serverTimestamp() }), { ok: !0 };
  });
  pn.adminListStaff = Ns({ region: Es }, async (e) => (Ke.requireRole(e, ["super"]), { staff: (await ra.collection("users").where("role", "in", Ke.STAFF_ROLES).limit(100).get()).docs.map((a) => ({ uid: a.id, name: a.data().name || "", username: a.data().username || "", email: a.data().email || "", role: a.data().role, status: a.data().status, apps: a.data().staffApps || [], blocked: a.data().staffBlocked === !0, blockReason: a.data().staffBlockReason || "" })) }));
  pn.adminSignOutUser = Ns({ region: Es, timeoutSeconds: 60 }, async (e) => {
    let t = Ke.requireRole(e, ["super", "support"]), a = Ke.str((e.data || {}).uid, { max: 128, label: "User" });
    if (!await ui.auth().getUser(a).catch(() => null)) throw new cf("not-found", "User not found.");
    await ui.auth().revokeRefreshTokens(a), await ra.doc(`users/${a}`).set({ sessionsRevokedAt: $s.serverTimestamp() }, { merge: !0 });
    try {
      let { loadConfig: s } = bs(), { forceLogoutOne: o } = di();
      await o(await s(), a, t, { reason: "Signed out by support" });
    } catch (s) {
      console.warn("provider logout", s.message);
    }
    return Ke.audit(null, t, "user_signed_out", { uid: a }), { ok: !0 };
  });
});

// src/fswrite.js
var yd = E((gd) => {
  "use strict";
  var { onCall: df } = z(), ca = G(), { db: fd, HttpsError: wd, REGION: uf } = ca, { merge: pd, setPath: lf, plain: mf } = Ha(), we = (e) => typeof e == "number" && Number.isFinite(e), Je = (e) => typeof e == "string", li = (e) => {
    let t = e.auth && e.auth.token || {};
    return t.admin === !0 ? t.role : null;
  }, Me = (e, t) => t.includes(li(e)) || li(e) === "staff" && e.__path && Fa().staffMayWrite(e.auth.token, e.__path), hd = (e) => new wd("permission-denied", e || "You do not have permission."), ff = (e, t) => [.../* @__PURE__ */ new Set([...Object.keys(e || {}), ...Object.keys(t || {})])].filter((n) => JSON.stringify((e || {})[n]) !== JSON.stringify((t || {})[n])), Cs = (e, t, a) => ff(e, t).every((n) => a.includes(n)), v = (e, t) => {
    if (!e) throw hd(t);
  };
  function pf(e, t, a, n, s, o) {
    e.__path = a;
    let i = a.split("/"), r = li(e) !== null;
    if (i[0] === "users" && i.length === 2) {
      v(n === "update" && t === i[1], "Not allowed."), v(Cs(s, o, ["name", "phone", "photoURL", "lastSeenAt"]), "You cannot change that field."), v(Je(o.name) && o.name.length >= 2 && o.name.length <= 60, "Name must be 2-60 characters."), v(Je(o.phone) && /^\+?[0-9]{8,15}$/.test(o.phone), "Invalid phone number."), v(Je(o.photoURL) && o.photoURL.length < 600, "Invalid photo."), v(o.photoURL === (s || {}).photoURL || o.photoURL === "" || /^https:\/\/[^\s"'<>]+$/.test(o.photoURL), "Invalid photo.");
      return;
    }
    if (i[0] === "users" && i[2] === "notifications" && i.length === 4) {
      if (v(t === i[1], "Not allowed."), n === "delete") return;
      v(n === "update" && Cs(s, o, ["read"]) && typeof o.read == "boolean", "Not allowed.");
      return;
    }
    if (i[0] === "users" && i[2] === "devices" && i.length === 4) {
      if (v(t === i[1], "Not allowed."), n === "delete") return;
      v(Object.keys(o).every((c) => ["platform", "updatedAt"].includes(c)) && Je(o.platform) && o.platform.length <= 40, "Invalid device.");
      return;
    }
    if (i[0] === "users" && i[2] === "private" && i[3] === "withdrawAccounts" && i.length === 4) {
      if (v(t === i[1], "Not allowed."), n === "delete") return;
      v(Object.keys(o).every((c) => ["list", "updatedAt"].includes(c)) && Array.isArray(o.list) && o.list.length <= 6, "Invalid saved accounts."), v(o.list.every((c) => c && typeof c == "object" && !Array.isArray(c) && Object.keys(c).length <= 8 && JSON.stringify(c).length <= 400 && Object.values(c).every((d) => ["string", "number", "boolean"].includes(typeof d))), "Invalid saved accounts.");
      return;
    }
    if (i[0] === "paymentMethods" && i.length === 2) {
      if (v(Me(e, ["super", "finance"])), n === "delete") return;
      v(Je(o.name) && o.name.length > 0 && o.name.length <= 60 && typeof o.enabled == "boolean", "Invalid payment method."), v(o.type === void 0 || ["deposit", "withdraw", "both"].includes(o.type), "Invalid type."), v(o.minAmount === void 0 || we(o.minAmount) && o.minAmount >= 0, "Invalid minimum."), v(o.cardChangeFee === void 0 || we(o.cardChangeFee) && o.cardChangeFee >= 0 && o.cardChangeFee <= 1e5, "Invalid card change fee."), v(o.cardLock === void 0 || typeof o.cardLock == "boolean", "Invalid card lock."), v(["logo", "cardBg"].every((c) => o[c] === void 0 || Je(o[c]) && o[c].length <= 300), "Invalid logo.");
      return;
    }
    if (i[0] === "paymentAccounts" && i.length === 2) {
      if (v(Me(e, ["super", "finance"])), n === "delete") return;
      v(Je(o.methodId) && Je(o.accountNumber) && ["active", "standby", "cooldown", "paused", "disabled", "maintenance", "locked", "archived"].includes(o.status) && we(o.dailyLimit) && we(o.monthlyLimit), "Invalid payment account."), v(["bankName", "branch"].every((c) => o[c] === void 0 || typeof o[c] == "string" && o[c].length <= 60), "Invalid bank details."), v(o.cycleLimit === void 0 || we(o.cycleLimit) && o.cycleLimit >= 0 && o.cycleLimit <= 1e8, "Invalid cycle limit."), v(o.cooldownDays === void 0 || we(o.cooldownDays) && o.cooldownDays >= 0 && o.cooldownDays <= 365, "Invalid cooldown.");
      return;
    }
    if (i[0] === "paymentAccounts" && i[2] === "private" && i.length === 4) {
      v(Me(e, ["super", "finance"]));
      return;
    }
    if ((i[0] === "banners" || i[0] === "legal") && i.length === 2) {
      v(Me(e, ["super", "content"]));
      return;
    }
    if (i[0] === "bonuses" && i.length === 2) {
      if (v(Me(e, ["super", "content", "finance"])), n === "delete") return;
      v(Je(o.title) && we(o.amount) && o.amount > 0 && o.amount <= 1e6 && ["once", "daily", "weekly", "monthly"].includes(o.type) && typeof o.enabled == "boolean", "Invalid bonus."), v(o.kind === void 0 || ["fixed", "random", "lucky"].includes(o.kind), "Invalid bonus kind."), v(o.maxAmount === void 0 || we(o.maxAmount) && o.maxAmount >= o.amount && o.maxAmount <= 1e6, "Maximum must be \u2265 minimum (up to 1,000,000)."), v(o.prizes === void 0 || Array.isArray(o.prizes) && o.prizes.length <= 12 && o.prizes.every((c) => c && we(c.amount) && c.amount > 0 && c.amount <= 1e6 && we(c.weight) && c.weight > 0 && c.weight <= 1e5), "Invalid prizes (max 12)."), v(o.kind !== "lucky" || Array.isArray(o.prizes) && o.prizes.length >= 2, "A lucky draw needs at least 2 prizes.");
      return;
    }
    if (i[0] === "lotteries" && i.length === 2) {
      if (v(Me(e, ["super", "content"])), n === "delete") {
        v(s && s.sold === 0, "Tickets were already sold.");
        return;
      }
      if (!s) {
        v(o.sold === 0 && o.status === "open" && we(o.price) && we(o.prize) && we(o.totalTickets), "Invalid lottery.");
        return;
      }
      v(Cs(s, o, ["title", "price", "prize", "endsAt", "totalTickets", "maxPerUser", "imageUrl", "status", "autoDraw"]), "You cannot change that field."), v(["open", "closed"].includes(o.status) && ["open", "closed"].includes(s.status) && o.totalTickets >= s.sold, "Invalid lottery.");
      return;
    }
    if (i[0] === "games" && i.length === 2) {
      v(n === "update" && Me(e, ["super", "content"]) && Cs(s, o, ["enabled", "featured", "sort", "lobbyCategory", "name", "imageUrl"]), "Not allowed.");
      return;
    }
    if (i[0] === "settings" && i.length === 2 && /^ban_/.test(i[1])) {
      if (v(Me(e, ["super", "content"]) && /^ban_[a-z0-9_]{2,40}$/.test(i[1]), "Not allowed."), n === "delete") return;
      v(Je(o.data) && /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(o.data) && o.data.length <= 7e5 && we(o.v), "Picture must be a WEBP/JPG/PNG under 500 KB.");
      return;
    }
    if (i[0] === "settings" && i.length === 2 && i[1] === "lottery") {
      if (v(Me(e, ["super"]), "Not allowed."), n === "delete") return;
      let c = (d, u, m) => o[d] === void 0 || we(o[d]) && o[d] >= u && o[d] <= m;
      v(c("userShowMin", 1, 1440) && c("seenShowMin", 0, 1440) && c("adminKeepHours", 1, 720), "Minutes/hours out of range."), v(Object.keys(o).every((d) => ["userShowMin", "seenShowMin", "adminKeepHours", "updatedAt"].includes(d)), "Unknown setting.");
      return;
    }
    if (i[0] === "settings" && i.length === 2 && i[1] === "lotvideo") {
      if (v(Me(e, ["super"]), "Not allowed."), n === "delete") return;
      v(Object.keys(o).every((c) => ["on", "playlist", "updatedAt"].includes(c)), "Unknown setting."), v(o.on === void 0 || typeof o.on == "boolean", "Invalid switch."), v(o.playlist === void 0 || o.playlist === "" || Je(o.playlist) && /^[A-Za-z0-9_-]{10,64}$/.test(o.playlist), "Playlist ID looks wrong.");
      return;
    }
    if (i[0] === "settings" && i.length === 2 && i[1] === "wheel") {
      if (v(Me(e, ["super"]), "Not allowed."), n === "delete") return;
      v(Object.keys(o).every((d) => ["enabled", "dailyFree", "perReferral", "maxExtraPerDay", "prizes", "updatedAt"].includes(d)), "Unknown setting."), v(o.enabled === void 0 || typeof o.enabled == "boolean", "Invalid switch.");
      let c = (d, u, m) => o[d] === void 0 || we(o[d]) && Number.isInteger(o[d]) && o[d] >= u && o[d] <= m;
      v(c("dailyFree", 0, 5) && c("perReferral", 0, 5) && c("maxExtraPerDay", 0, 20), "Spin counts out of range."), v(Array.isArray(o.prizes) && o.prizes.length >= 2 && o.prizes.length <= 12 && o.prizes.every((d) => d && typeof d == "object" && we(d.amount) && d.amount >= 0 && d.amount <= 1e5 && we(d.weight) && Number.isInteger(d.weight) && d.weight >= 1 && d.weight <= 1e5 && (d.label === void 0 || Je(d.label) && d.label.length <= 14)), "Prizes: 2\u201312, amount 0\u2013100,000, chance 1\u2013100,000.");
      return;
    }
    if (i[0] === "settings" && i.length === 2) {
      let c = i[1];
      v(c === "support" && Me(e, ["super", "support"]) || c === "content" && Me(e, ["super", "content", "support"]) || c === "site" && Me(e, ["super", "finance"]) || !["support", "content", "site"].includes(c) && Me(e, ["super"]), "Not allowed.");
      return;
    }
    throw hd("Not allowed.");
  }
  gd.fsWrite = df({ region: uf }, async (e) => {
    let t = ca.authUid(e), a = (e.data || {}).ops;
    if (!Array.isArray(a) || !a.length || a.length > 400) throw ca.bad("Invalid request.");
    return await fd.runTransaction(async (n) => {
      let s = [];
      for (let o of a) {
        let i = ca.str(o.path, { max: 300, label: "Path" });
        if (!/^[A-Za-z0-9_\-./]+$/.test(i) || i.includes("..") || i.split("/").length % 2 !== 0) throw ca.bad("Invalid path.");
        let r = fd.doc(i), c = await n.get(r), d = c.exists ? c.data() : void 0, u = o.op === "create" ? "set" : o.op;
        if (!["set", "update", "delete"].includes(u)) throw ca.bad("Invalid operation.");
        let m;
        if (u === "delete") m = void 0;
        else {
          let l = mf(o.data || {});
          if (typeof l != "object" || Array.isArray(l)) throw ca.bad("Invalid data.");
          if (u === "update") {
            if (!d) throw new wd("not-found", "Document not found.");
            m = JSON.parse(JSON.stringify(d));
            for (let [f, p] of Object.entries(l)) lf(m, f, p);
          } else m = o.merge && d ? pd(JSON.parse(JSON.stringify(d)), l) : pd({}, l);
        }
        pf(e, t, i, u === "delete" ? "delete" : d ? "update" : "create", d, m), s.push({ ref: r, type: u, data: o.data, merge: !!o.merge });
      }
      for (let o of s)
        o.type === "delete" ? n.delete(o.ref) : o.type === "update" ? n.update(o.ref, o.data) : n.set(o.ref, o.data, { merge: o.merge });
    }), { ok: !0 };
  });
});

// src/rotation.js
var kd = E((wn) => {
  "use strict";
  var { onCall: fi } = z(), { onSchedule: wf } = ga(), We = G(), Is = Mo(), { db: it, FieldValue: hf, HttpsError: mi, REGION: Ds } = We, Rs = Is.n0, bd = async () => {
    let e = await We.siteSettings();
    return Math.max(1, Rs((e.deposit || {}).min) || 1);
  }, _d = (e) => e && typeof e.toMillis == "function" ? e.toMillis() : Rs(e);
  async function Ad(e = Date.now()) {
    let t = await bd(), a = await it.collection("paymentMethods").get(), n = 0;
    for (let r of a.docs)
      (await it.runTransaction((d) => Is.rotateTx(d, r.id, { now: e, min: t, reason: "tick" }))).changed.length && n++;
    let s = await We.siteSettings(), o = Rs((s.deposit || {}).expireHours), i = 0;
    if (o > 0) {
      let r = await it.collection("deposits").where("status", "==", "pending").limit(200).get();
      for (let c of r.docs) {
        let d = c.data();
        if (!d.createdAt || _d(d.createdAt) > e - o * 36e5) continue;
        await it.runTransaction(async (m) => {
          let l = await m.get(c.ref);
          return !l.exists || l.data().status !== "pending" ? !1 : (d.accountId && await Is.rotateTx(m, d.methodId, { now: e, min: t, settle: { accountId: d.accountId, amount: d.amount, outcome: "release" } }), m.update(c.ref, { status: "expired", note: "Expired: not reviewed in time", reviewedAt: hf.serverTimestamp(), reviewedBy: "system" }), We.notify(m, d.uid, "Deposit expired", "Your deposit request expired. Please contact support if you already paid.", "deposit"), We.bumpStats(m, { pendingDeposits: -1 }), We.audit(m, "system", "deposit_expired", { depositId: c.id, amount: d.amount }), !0);
        }) && i++;
      }
    }
    return { rotated: n, expired: i };
  }
  wn.paymentRotationTick = wf({ region: Ds, schedule: "every 10 minutes", timeZone: "Asia/Dhaka", timeoutSeconds: 300 }, async () => {
    await Ad();
  });
  wn.paymentSync = fi({ region: Ds }, async (e) => {
    let t = We.authUid(e), a = e.auth.token.admin === !0 && (["super", "finance"].includes(e.auth.token.role) || e.auth.token.role === "staff" && Fa().limOf(e.auth.token).includes("payments")), n = it.doc("system/paymentTick"), s = await n.get(), o = s.exists ? Rs(s.data().at) : 0;
    return !(a && (e.data || {}).force) && Date.now() - o < 45e3 ? { ok: !0, skipped: !0 } : (await n.set({ at: Date.now(), by: t }, { merge: !0 }), { ok: !0, ...await Ad() });
  });
  var gf = ["activate", "pause", "resume", "reset"];
  wn.paymentAccountAction = fi({ region: Ds }, async (e) => {
    let t = We.requireRole(e, ["super", "finance"]), a = e.data || {}, n = We.str(a.accountId, { max: 120, label: "Account" }), s = a.action;
    if (!gf.includes(s)) throw We.bad("Invalid action.");
    let o = await bd(), r = await it.doc(`paymentAccounts/${n}`).get();
    if (!r.exists) throw new mi("not-found", "Account not found.");
    let c = r.data().methodId;
    return await it.runTransaction(async (d) => {
      let m = (await Is.rotateTx(d, c, { now: Date.now(), min: o, force: { [s]: n }, reason: "manual" })).accounts.find((l) => l.id === n);
      if (!m) throw new mi("not-found", "Account not found.");
      We.audit(d, t, `payment_account_${s}`, { accountId: n, number: m.accountNumber || "", methodId: c });
    }).catch((d) => {
      throw d;
    }), { ok: !0 };
  });
  wn.paymentAccountHistory = fi({ region: Ds }, async (e) => {
    We.requireRole(e, ["super", "finance"]);
    let t = We.str((e.data || {}).accountId, { max: 120, label: "Account" }), a = await it.doc(`paymentAccounts/${t}`).get();
    if (!a.exists) throw new mi("not-found", "Account not found.");
    let [n, s, o] = await Promise.all([
      it.collection("paymentCycles").where("accountId", "==", t).get(),
      it.collection("deposits").where("accountId", "==", t).limit(200).get(),
      it.collection("paymentRotationLogs").where("methodId", "==", a.data().methodId).limit(200).get()
    ]), i = (r) => JSON.parse(JSON.stringify(r));
    return {
      cycles: n.docs.map((r) => i(r.data())).sort((r, c) => c.cycleNo - r.cycleNo),
      deposits: s.docs.map((r) => ({ id: r.id, amount: r.data().amount, status: r.data().status, trxId: r.data().trxId, username: r.data().username, at: _d(r.data().createdAt) })).sort((r, c) => c.at - r.at).slice(0, 100),
      logs: o.docs.map((r) => i(r.data())).filter((r) => r.oldAccountId === t || r.newAccountId === t).sort((r, c) => c.at - r.at).slice(0, 50)
    };
  });
});

// src/payout.js
var Td = E((Ze) => {
  "use strict";
  var { onCall: rt } = z(), D = G(), wi = jo(), hn = Sa().helpers, { db: re, FieldValue: ke, HttpsError: Ne, REGION: ct } = D, pi = () => Mt().__ctl, yf = () => Ya().__tga, bf = async (e) => {
    try {
      await e(yf());
    } catch {
    }
  }, de = wi.n0, xe = (e) => re.doc(`payoutAgents/${e}`), Ma = ["super", "finance"], Ra = (e) => e && typeof e == "object" && e.__ts ? e.__ts : e && e.toMillis ? e.toMillis() : typeof e == "number" ? e : 0;
  async function hi(e) {
    let t = D.requireRole(e, ["payout"]), a = await xe(t).get();
    if (!a.exists || a.data().active === !1) throw new Ne("permission-denied", "Your payout access is turned off.");
    return t;
  }
  var _f = (e, t) => ({
    id: e,
    methodId: t.methodId,
    methodName: t.methodName,
    accountNumber: t.accountNumber,
    holderName: t.holderName || "",
    bankName: t.bankName || "",
    branch: t.branch || "",
    amount: t.net,
    stage: t.stage,
    createdAt: Ra(t.createdAt),
    assignedAt: Ra(t.assignedAt),
    reviewNote: t.reviewNote || "",
    paidAt: Ra(t.paidAt),
    payTrxId: t.payTrxId || "",
    hasProof: !!t.proofKey,
    status: t.status
  });
  Ze.payoutMyTasks = rt({ region: ct }, async (e) => {
    let t = await hi(e), n = (await re.collection("withdrawals").where("assignedTo", "==", t).limit(300).get()).docs.map((i) => _f(i.id, i.data())), s = (await xe(t).get()).data() || {}, o = wi.startOfDhakaDay().getTime();
    return {
      open: n.filter((i) => i.status === "pending" && i.stage === "assigned").sort((i, r) => i.assignedAt - r.assignedAt),
      review: n.filter((i) => i.status === "pending" && i.stage === "paid_review").sort((i, r) => r.paidAt - i.paidAt),
      done: n.filter((i) => i.status === "approved").sort((i, r) => r.paidAt - i.paidAt).slice(0, 50),
      today: n.filter((i) => i.status === "approved" && i.paidAt >= o).reduce((i, r) => ({ count: i.count + 1, total: D.round2(i.total + de(r.amount)) }), { count: 0, total: 0 }),
      me: { name: s.name || "", methods: s.methods || [], ...Ms(s) },
      storage: hn.configured()
    };
  });
  function Ms(e) {
    let t = de(e.floatGiven), a = de(e.floatReturned), n = de(e.paidTotal), s = de(e.reviewTotal);
    return { floatGiven: t, floatReturned: a, paidTotal: n, paidCount: de(e.paidCount), reviewTotal: s, reviewCount: de(e.reviewCount), remaining: D.round2(t - a - n - s), openCount: Math.max(0, de(e.openCount)) };
  }
  Ze.payoutMarkPaid = rt({ region: ct }, async (e) => {
    let t = await hi(e), a = e.data || {}, n = D.str(a.withdrawalId, { max: 80 }), s = D.str(a.trxId, { min: 4, max: 40, label: "Transaction ID", pattern: /^[A-Za-z0-9_-]+$/ }).toUpperCase(), o = typeof a.fromNumber == "string" ? a.fromNumber.replace(/[^0-9+]/g, "").slice(0, 20) : "", i = typeof a.proofKey == "string" ? a.proofKey.trim() : "";
    if (hn.configured()) {
      if (!i) throw D.bad("Please upload the payment screenshot.");
      if (!hn.safeKey(i) || !i.startsWith(`payouts/${n}/${t}-`)) throw D.bad("Invalid screenshot.");
      await hn.verifyImage(i);
    }
    return await re.runTransaction(async (r) => {
      let c = re.doc(`withdrawals/${n}`), d = await r.get(c), u = d.exists ? d.data() : null;
      if (!u || u.assignedTo !== t) throw new Ne("permission-denied", "This task is not assigned to you.");
      if (u.status !== "pending" || u.stage !== "assigned") throw new Ne("failed-precondition", "This task is not waiting for payment.");
      r.update(c, { stage: "paid_review", paidBy: t, paidAt: Date.now(), payTrxId: s, fromNumber: o, proofKey: i, reviewNote: "" }), r.update(xe(t), { reviewTotal: ke.increment(de(u.net)), reviewCount: ke.increment(1), openCount: ke.increment(-1), lastPaidAt: Date.now() }), D.audit(r, t, "payout_paid", { withdrawalId: n, net: u.net, trx: s });
    }), { ok: !0 };
  });
  Ze.payoutReturn = rt({ region: ct }, async (e) => {
    let t = await hi(e), a = e.data || {}, n = D.str(a.withdrawalId, { max: 80 }), s = D.str(a.reason, { min: 3, max: 200, label: "Reason" });
    return await re.runTransaction(async (o) => {
      let i = re.doc(`withdrawals/${n}`), r = await o.get(i), c = r.exists ? r.data() : null;
      if (!c || c.assignedTo !== t) throw new Ne("permission-denied", "This task is not assigned to you.");
      if (c.status !== "pending" || c.stage !== "assigned") throw new Ne("failed-precondition", "You can only return a task you have not paid yet.");
      o.update(i, { stage: "new", assignedTo: null, assignedName: "", assignedAt: null, returnReason: s, returnedBy: t, returnedAt: Date.now() }), o.update(xe(t), { openCount: ke.increment(-1), returnedCount: ke.increment(1) }), D.audit(o, t, "payout_returned", { withdrawalId: n, reason: s });
    }), { ok: !0 };
  });
  async function Sd(e, t, a) {
    await re.runTransaction(async (n) => {
      let s = re.doc(`withdrawals/${e}`), [o, i] = await Promise.all([n.get(s), n.get(xe(t))]), r = o.exists ? o.data() : null;
      if (!i.exists || i.data().active === !1) throw new Ne("failed-precondition", "That agent is not active.");
      if (!r || r.status !== "pending") throw new Ne("failed-precondition", "This request is no longer pending.");
      if (r.stage === "paid_review") throw new Ne("failed-precondition", "Already paid \u2014 waiting for review.");
      r.assignedTo !== t && (r.assignedTo && n.update(xe(r.assignedTo), { openCount: ke.increment(-1) }), n.update(s, { stage: "assigned", assignedTo: t, assignedName: i.data().name || "", assignedAt: Date.now(), assignedBy: a }), n.update(xe(t), { openCount: ke.increment(1) }), D.notify(n, t, "New payout task", `Send ${r.net} by ${r.methodName}.`, "payout"));
    });
  }
  Ze.payoutAssign = rt({ region: ct }, async (e) => {
    let t = D.requireRole(e, Ma), a = e.data || {}, n = Array.isArray(a.withdrawalIds) ? a.withdrawalIds.slice(0, 100).map((i) => D.str(i, { max: 80 })) : [];
    if (!n.length) throw D.bad("Pick at least one request.");
    let s = D.str(a.agentUid, { max: 80, label: "Agent" }), o = { ok: 0, failed: [] };
    for (let i of n)
      try {
        await Sd(i, s, t), o.ok++;
      } catch (r) {
        o.failed.push({ id: i, error: r.message });
      }
    return D.audit(null, t, "payout_assign", { agentUid: s, count: o.ok }), o;
  });
  Ze.payoutAutoAssign = rt({ region: ct }, async (e) => {
    let t = D.requireRole(e, Ma), a = e.data || {}, n = a.mode === "method" ? "method" : "equal", s = Array.isArray(a.agentUids) && a.agentUids.length ? new Set(a.agentUids.map(String)) : null, o = (await re.collection("payoutAgents").where("active", "==", !0).get()).docs.map((c) => ({ uid: c.id, methods: c.data().methods || [], load: Math.max(0, de(c.data().openCount)) })).filter((c) => !s || s.has(c.uid));
    if (!o.length) throw new Ne("failed-precondition", "No active payout agents.");
    let i = (await re.collection("withdrawals").where("status", "==", "pending").limit(500).get()).docs.filter((c) => !c.data().assignedTo && c.data().stage !== "paid_review").sort((c, d) => Ra(c.data().createdAt) - Ra(d.data().createdAt)), r = { ok: 0, skipped: 0, failed: [] };
    for (let c of i) {
      let d = n === "method" ? o.filter((m) => !m.methods.length || m.methods.includes(c.data().methodId)) : o;
      if (!d.length) {
        r.skipped++;
        continue;
      }
      let u = d.reduce((m, l) => l.load < m.load ? l : m, d[0]);
      try {
        await Sd(c.id, u.uid, t), u.load++, r.ok++;
      } catch (m) {
        r.failed.push({ id: c.id, error: m.message });
      }
    }
    return D.audit(null, t, "payout_auto_assign", { mode: n, count: r.ok }), r;
  });
  Ze.payoutUnassign = rt({ region: ct }, async (e) => {
    let t = D.requireRole(e, Ma), a = D.str((e.data || {}).withdrawalId, { max: 80 });
    return await re.runTransaction(async (n) => {
      let s = re.doc(`withdrawals/${a}`), o = await n.get(s), i = o.exists ? o.data() : null;
      if (!i || i.status !== "pending" || !i.assignedTo) throw new Ne("failed-precondition", "Nothing to unassign.");
      if (i.stage === "paid_review") throw new Ne("failed-precondition", "Already paid \u2014 review it instead.");
      n.update(s, { stage: "new", assignedTo: null, assignedName: "", assignedAt: null }), n.update(xe(i.assignedTo), { openCount: ke.increment(-1) }), D.audit(n, t, "payout_unassign", { withdrawalId: a });
    }), { ok: !0 };
  });
  Ze.payoutReview = rt({ region: ct }, async (e) => {
    let t = D.requireRole(e, Ma), a = e.data || {}, n = D.str(a.withdrawalId, { max: 80 }), s = a.action;
    if (!["approve", "send_back"].includes(s)) throw D.bad("Invalid action.");
    let o = typeof a.note == "string" ? a.note.trim().slice(0, 300) : "";
    if (s === "send_back" && o.length < 3) throw D.bad("Write why it is sent back.");
    let i = s === "approve" ? await pi().prep(e) : null;
    try {
      await re.runTransaction(async (r) => {
        let c = re.doc(`withdrawals/${n}`), d = await r.get(c), u = d.exists ? d.data() : null;
        if (!u || u.status !== "pending" || u.stage !== "paid_review") throw new Ne("failed-precondition", "This payment is not waiting for review.");
        let m = s === "approve" ? await pi().txCheck(r, i, t, u.amount) : null;
        if (u.paidBy === t) throw new Ne("permission-denied", "You cannot approve a payment you made yourself.");
        let l = de(u.net);
        s === "approve" ? (wi.finalize(r, c, u, !0, t, o, { approvedBy: t }), m && m(), r.update(xe(u.paidBy), { reviewTotal: ke.increment(-l), reviewCount: ke.increment(-1), paidTotal: ke.increment(l), paidCount: ke.increment(1) })) : (r.update(c, { stage: "assigned", reviewNote: o, sentBackAt: Date.now(), sentBackBy: t }), r.update(xe(u.paidBy), { reviewTotal: ke.increment(-l), reviewCount: ke.increment(-1), openCount: ke.increment(1) }), D.notify(r, u.paidBy, "Payout sent back", o, "payout")), D.audit(r, t, s === "approve" ? "payout_approved" : "payout_sent_back", { withdrawalId: n, net: l, agent: u.paidBy });
      });
    } catch (r) {
      throw await pi().markWaiting(r, `withdrawals/${n}`, t), r;
    }
    return s === "approve" && await bf((r) => r.doneBy("wd", n, t, !0)), { ok: !0 };
  });
  Ze.payoutAgents = rt({ region: ct }, async (e) => {
    D.requireRole(e, Ma);
    let t = await re.collection("payoutAgents").limit(50).get(), a = (await re.collection("withdrawals").where("status", "==", "pending").limit(500).get()).docs.map((o) => ({ id: o.id, ...o.data() })), n = t.docs.map((o) => {
      let i = o.data(), r = a.filter((c) => c.assignedTo === o.id);
      return {
        uid: o.id,
        name: i.name || "",
        email: i.email || "",
        active: i.active !== !1,
        methods: i.methods || [],
        ...Ms(i),
        openCount: r.filter((c) => c.stage === "assigned").length,
        reviewCount: r.filter((c) => c.stage === "paid_review").length,
        lastPaidAt: de(i.lastPaidAt)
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
      createdAt: Ra(o.createdAt),
      paidBy: o.paidBy || "",
      paidAt: de(o.paidAt),
      payTrxId: o.payTrxId || "",
      fromNumber: o.fromNumber || "",
      proofKey: o.proofKey || "",
      returnReason: o.returnReason || "",
      reviewNote: o.reviewNote || ""
    })).sort((o, i) => o.createdAt - i.createdAt);
    return { agents: n, queue: s, storage: hn.configured() };
  });
  Ze.payoutAgentSave = rt({ region: ct }, async (e) => {
    let t = D.requireRole(e, ["super"]), a = e.data || {}, n = D.str(a.agentUid, { max: 80 }), s = xe(n);
    if (!(await s.get()).exists) throw new Ne("not-found", "Agent not found.");
    let i = {};
    return typeof a.active == "boolean" && (i.active = a.active), Array.isArray(a.methods) && (i.methods = a.methods.slice(0, 20).map((r) => D.str(r, { max: 80 }))), await s.update(i), D.audit(null, t, "payout_agent_save", { uid: n, ...i }), { ok: !0 };
  });
  Ze.payoutFloat = rt({ region: ct }, async (e) => {
    let t = D.requireRole(e, ["super"]), a = e.data || {}, n = D.str(a.agentUid, { max: 80 }), s = D.amountOf(a.amount, { max: 1e8 }), o = a.direction === "take" ? "take" : "give", i = typeof a.note == "string" ? a.note.trim().slice(0, 200) : "";
    return await re.runTransaction(async (r) => {
      let c = await r.get(xe(n));
      if (!c.exists) throw new Ne("not-found", "Agent not found.");
      if (o === "take" && s > Ms(c.data()).remaining + 1e-9) throw D.bad("Cannot take back more than the agent has left.");
      r.update(xe(n), o === "give" ? { floatGiven: ke.increment(s) } : { floatReturned: ke.increment(s) }), r.set(re.collection("payoutFloat").doc(), { agentUid: n, amount: s, direction: o, note: i, by: t, at: Date.now() }), D.audit(r, t, "payout_float", { uid: n, amount: s, dir: o });
    }), { ok: !0 };
  });
  Ze.payoutReport = rt({ region: ct }, async (e) => {
    D.requireRole(e, Ma);
    let t = e.data || {}, a = D.str(t.agentUid, { max: 80 }), n = de(t.from), s = de(t.to) || Date.now() + 864e5, o = await xe(a).get();
    if (!o.exists) throw new Ne("not-found", "Agent not found.");
    let i = (await re.collection("withdrawals").where("paidBy", "==", a).limit(1e3).get()).docs.map((d) => ({ id: d.id, ...d.data() })).filter((d) => de(d.paidAt) >= n && de(d.paidAt) <= s).map((d) => ({ id: d.id, methodName: d.methodName, accountNumber: d.accountNumber, net: d.net, status: d.status, stage: d.stage, payTrxId: d.payTrxId || "", fromNumber: d.fromNumber || "", proofKey: d.proofKey || "", paidAt: de(d.paidAt), approvedBy: d.approvedBy || d.reviewedBy || "" })).sort((d, u) => u.paidAt - d.paidAt), r = (await re.collection("payoutFloat").where("agentUid", "==", a).limit(300).get()).docs.map((d) => d.data()).sort((d, u) => u.at - d.at), c = {};
    for (let d of i.filter((u) => u.status === "approved")) {
      let u = d.accountNumber;
      c[u] = c[u] || { accountNumber: u, methodName: d.methodName, count: 0, total: 0 }, c[u].count++, c[u].total = D.round2(c[u].total + de(d.net));
    }
    return { agent: { uid: a, name: o.data().name || "", ...Ms(o.data()) }, rows: i, float: r, byNumber: Object.values(c).sort((d, u) => u.total - d.total) };
  });
});

// src/community.js
var Id = E((Oa) => {
  "use strict";
  var { onCall: bn } = z(), X = G(), { db: ce, FieldValue: vd, HttpsError: gi, REGION: _n } = X, Nd = 24 * 36e5, Af = 6 * 36e5, $d = (e) => new Date(e + Af).toISOString().slice(0, 10), yn = (e) => e && typeof e == "object" && e.__ts ? e.__ts : e && e.toMillis ? e.toMillis() : typeof e == "number" ? e : 0, x = (e) => {
    let t = Number(e);
    return Number.isFinite(t) ? t : 0;
  }, kf = ["super", "finance", "support"];
  async function Ed() {
    let e = await ce.doc("settings/content").get();
    return e.exists ? e.data() : {};
  }
  var Sf = (e) => (Array.isArray(e) ? e : []).slice(0, 7).map((t) => Math.max(0, Math.min(1e5, Math.round(x(t)))));
  function Cd(e, t, a) {
    let n = Sf(e && e.rewards), s = !!(e && e.enabled) && n.some((m) => m > 0), o = $d(a), i = $d(a - Nd), r = t ? x(t.streak) : 0, c = t ? t.lastDay : "", d = c === o;
    !d && c !== i && (r = 0);
    let u = r % 7;
    return { enabled: s, rewards: n, streak: r, claimedToday: d, today: o, nextIndex: u, lastDay: c || "" };
  }
  Oa.checkinStatus = bn({ region: _n }, async (e) => {
    let t = X.authUid(e), [a, n] = await Promise.all([Ed(), ce.doc(`bonusClaims/${t}_checkin`).get()]), s = Cd(a.checkin, n.exists ? n.data() : null, Date.now());
    return { enabled: s.enabled, rewards: s.rewards, streak: s.streak, claimedToday: s.claimedToday, nextIndex: s.nextIndex };
  });
  Oa.claimCheckin = bn({ region: _n }, async (e) => {
    await Jt().requireFeature("checkin");
    let t = X.requireVerified(e), a = 0, n = 0, s = 0;
    return await ce.runTransaction(async (o) => {
      let [i, r, c] = await Promise.all([o.get(ce.doc("settings/content")), o.get(ce.doc(`users/${t}`)), o.get(ce.doc(`bonusClaims/${t}_checkin`))]);
      X.assertActive(r.data());
      let d = Date.now(), u = Cd((i.exists ? i.data() : {}).checkin, c.exists ? c.data() : null, d);
      if (!u.enabled) throw new gi("failed-precondition", "Daily check-in is not available right now.");
      if (u.claimedToday) throw new gi("failed-precondition", "You already checked in today. Come back tomorrow.");
      n = u.nextIndex, s = u.streak + 1, a = X.round2(u.rewards[n] || 0), a > 0 && (X.applyDelta(o, r.ref, { main: a }), X.ledger(o, { uid: t, type: "bonus", direction: "in", amount: a, bucket: "main", note: `Daily check-in \xB7 day ${n + 1}`, ref: "checkin" }), X.bumpStats(o, { bonusPaid: a })), o.set(c.ref, { uid: t, bonusId: "checkin", lastDay: u.today, streak: s, best: Math.max(s, x(c.exists ? c.data().best : 0)), lastClaimAt: vd.serverTimestamp(), lastClaimMs: d, lastAmount: a, count: vd.increment(1) }, { merge: !0 });
    }), { ok: !0, amount: a, day: n, streak: s };
  });
  var Tf = (e) => {
    let t = String(e || "").trim();
    return t ? t.slice(0, Math.min(2, t.length)) + "***" : "Player";
  }, gn = { at: 0, data: null };
  Oa.publicBoard = bn({ region: _n }, async (e) => {
    X.authUid(e);
    let t = (await Ed()).board || {};
    if (!t.enabled) return { enabled: !1, weekly: [], latest: [] };
    if (gn.data && Date.now() - gn.at < 6e4 && gn.min === x(t.minShow)) return gn.data;
    let a = Math.max(0, x(t.minShow)), n = Date.now() - 7 * Nd, o = (await ce.collection("transactions").where("type", "in", ["win", "game_win"]).where("createdAt", ">=", n).orderBy("createdAt", "desc").limit(4e3).get()).docs.map((l) => l.data()).filter((l) => x(l.amount) >= a && x(l.amount) > 0), i = /* @__PURE__ */ new Map();
    for (let l of o) {
      let f = i.get(l.uid);
      (!f || x(l.amount) > f.amount) && i.set(l.uid, { uid: l.uid, amount: x(l.amount), game: l.note || "" });
    }
    let r = [...i.values()].sort((l, f) => f.amount - l.amount).slice(0, 10), c = o.slice(0, 20), d = [.../* @__PURE__ */ new Set([...r.map((l) => l.uid), ...c.map((l) => l.uid)])], u = /* @__PURE__ */ new Map();
    await Promise.all(d.map(async (l) => {
      let f = await ce.doc(`users/${l}`).get(), p = f.exists ? f.data() : {};
      u.set(l, Tf(p.username || p.name));
    }));
    let m = {
      enabled: !0,
      weekly: r.map((l) => ({ name: u.get(l.uid), amount: l.amount, game: l.game })),
      latest: c.map((l) => ({ name: u.get(l.uid), amount: x(l.amount), game: l.note || "", at: yn(l.createdAt) }))
    };
    return gn = { at: Date.now(), data: m, min: x(t.minShow) }, m;
  });
  var dt = ["main", "winning", "referral", "commission"];
  Oa.adminReconcile = bn({ region: _n, timeoutSeconds: 120 }, async (e) => {
    X.requireRole(e, ["super", "finance"]);
    let t = 6e4, [a, n] = await Promise.all([ce.collection("users").limit(2e4).get(), ce.collection("transactions").orderBy("createdAt", "desc").limit(t).get()]), s = /* @__PURE__ */ new Map();
    for (let u of n.docs) {
      let m = u.data();
      if (!m.uid) continue;
      let l = x(m.amount) * (m.direction === "out" ? -1 : 1), f = dt.includes(m.bucket) ? m.bucket : "main", p = s.get(m.uid) || { main: 0, winning: 0, referral: 0, commission: 0 };
      p[f] += l, s.set(m.uid, p);
    }
    let o = await ce.collection("userBooks").limit(5e4).get();
    for (let u of o.docs) {
      let m = u.data().carry;
      if (!m) continue;
      let l = s.get(u.id) || { main: 0, winning: 0, referral: 0, commission: 0 };
      for (let f of dt) l[f] += x(m[f]);
      s.set(u.id, l);
    }
    let i = n.docs.length >= t, r = { main: 0, winning: 0, referral: 0, commission: 0 }, c = [];
    for (let u of a.docs) {
      let m = u.data(), l = m.balances || {};
      for (let h of dt) r[h] += x(l[h]);
      let f = s.get(u.id) || { main: 0, winning: 0, referral: 0, commission: 0 }, p = {}, w = !1;
      for (let h of dt)
        p[h] = X.round2(x(l[h]) - f[h]), Math.abs(p[h]) >= 0.01 && (w = !0);
      w && c.push({ uid: u.id, name: m.username || m.name || m.email || u.id, balances: dt.reduce((h, y) => ({ ...h, [y]: X.round2(x(l[y])) }), {}), ledger: dt.reduce((h, y) => ({ ...h, [y]: X.round2(f[y]) }), {}), diff: p });
    }
    c.sort((u, m) => Math.max(...dt.map((l) => Math.abs(m.diff[l]))) - Math.max(...dt.map((l) => Math.abs(u.diff[l]))));
    let d = (await ce.doc("stats/global").get()).data() || {};
    return {
      at: Date.now(),
      users: a.size,
      ledgerRows: n.size,
      partial: i,
      totals: dt.reduce((u, m) => ({ ...u, [m]: X.round2(r[m]) }), {}),
      allBalances: X.round2(dt.reduce((u, m) => u + r[m], 0)),
      deposits: x(d.totalDeposits),
      withdrawals: x(d.totalWithdrawals),
      bonusPaid: x(d.bonusPaid),
      mismatched: c.length,
      diffs: c.slice(0, 50)
    };
  });
  Oa.adminUserOverview = bn({ region: _n }, async (e) => {
    X.requireRole(e, kf);
    let t = X.str((e.data || {}).uid, { max: 128, label: "User" }), a = await ce.doc(`users/${t}`).get();
    if (!a.exists) throw new gi("not-found", "User not found.");
    let n = a.data(), [s, o, i, r, c, d] = await Promise.all([
      ce.collection("transactions").where("uid", "==", t).orderBy("createdAt", "desc").limit(25).get(),
      ce.collection("deposits").where("uid", "==", t).orderBy("createdAt", "desc").limit(200).get(),
      ce.collection("withdrawals").where("uid", "==", t).orderBy("createdAt", "desc").limit(200).get(),
      ce.collection("loginHistory").where("uid", "==", t).orderBy("at", "desc").limit(10).get(),
      ce.collection("referrals").where("referrerUid", "==", t).limit(500).get(),
      ce.doc(`bonusClaims/${t}_checkin`).get()
    ]), u = await ce.doc(`userBooks/${t}`).get(), m = u.exists ? u.data() : {}, l = (w, h) => w.filter((y) => h(y.data())).reduce((y, S) => y + x(S.data().amount), 0), f = o.docs, p = i.docs;
    return {
      user: { uid: t, name: n.name || "", username: n.username || "", email: n.email || "", phone: n.phone || "", status: n.status || "active", role: n.role || "user", createdAt: yn(n.createdAt), lastLoginAt: yn(n.lastLoginAt), referredBy: n.referredBy || "" },
      balances: dt.reduce((w, h) => ({ ...w, [h]: X.round2(x((n.balances || {})[h])) }), {}),
      totals: {
        deposited: X.round2(Math.max(x(m.dep), l(f, (w) => w.status === "approved"))),
        depositCount: Math.max(x(m.depN), f.filter((w) => w.data().status === "approved").length),
        withdrawn: X.round2(Math.max(x(m.wd), l(p, (w) => w.status === "approved" || w.status === "paid"))),
        withdrawCount: Math.max(x(m.wdN), p.filter((w) => ["approved", "paid"].includes(w.data().status)).length),
        pendingDeposits: f.filter((w) => w.data().status === "pending").length,
        pendingWithdraws: p.filter((w) => w.data().status === "pending").length,
        referrals: c.size,
        checkinStreak: d.exists ? x(d.data().streak) : 0
      },
      books: { dep: X.round2(m.dep), depN: x(m.depN), wd: X.round2(m.wd), wdN: x(m.wdN), bonus: X.round2(m.bonus), bet: X.round2(m.bet), win: X.round2(m.win), firstDep: x(m.firstDep), lastDep: x(m.lastDep), lastWd: x(m.lastWd) },
      ledger: s.docs.map((w) => {
        let h = w.data();
        return { type: h.type, direction: h.direction, amount: x(h.amount), bucket: h.bucket, note: h.note || "", at: yn(h.createdAt) };
      }),
      logins: r.docs.map((w) => {
        let h = w.data();
        return { at: yn(h.at), ok: h.success !== !1, device: h.device || h.ua || "", ip: h.ip || "" };
      })
    };
  });
});

// src/v50.js
var bi = E((ua) => {
  "use strict";
  var { onCall: kn } = z(), La = G(), { db: da, HttpsError: An, REGION: Sn } = La, Os = () => globalThis.__ENV || process.env, yi = 864e5, Ft = (e) => Number.isFinite(Number(e)) ? Number(e) : 0, Ht = (e, t) => String(e ?? "").trim().slice(0, t), vf = ["domain", "hosting", "vps", "database", "email", "cdn", "game", "bot", "other"], Md = { fetch: (...e) => fetch(...e) }, $f = (e, t) => ({
    id: t,
    name: Ht(e.name, 60),
    kind: vf.includes(e.kind) ? e.kind : "other",
    domain: Ht(e.domain, 100).toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, ""),
    cost: Math.max(0, Ft(e.cost)),
    currency: e.currency === "USD" ? "USD" : "BDT",
    cycleDays: Math.max(0, Math.min(1100, Math.floor(Ft(e.cycleDays)))),
    due: Ft(e.due),
    url: /^https:\/\//.test(String(e.url || "")) ? Ht(e.url, 300) : "",
    note: Ht(e.note, 200),
    why: Ht(e.why, 160),
    auto: !!e.auto
  });
  ua.svcList = kn({ region: Sn }, async (e) => (La.requireRole(e, ["super"]), { items: (await da.collection("services").limit(100).get()).docs.map((a) => ({ ...a.data(), id: a.id })), at: Date.now(), tg: !!(Os().TELEGRAM_ALERT_BOT_TOKEN && Os().TELEGRAM_ALERT_CHAT_ID) }));
  ua.svcSave = kn({ region: Sn }, async (e) => {
    La.requireRole(e, ["super"]);
    let t = e.data || {}, a = Ht(t.id, 40) || da.collection("services").doc().id, n = $f(t, a);
    if (!n.name) throw new An("invalid-argument", "\u09A8\u09BE\u09AE \u09A6\u09BF\u09A8\u0964");
    if (!n.due && !(n.kind === "domain" && n.domain)) throw new An("invalid-argument", "\u09AA\u09B0\u09C7\u09B0 \u09AC\u09BF\u09B2\u09C7\u09B0 \u09A4\u09BE\u09B0\u09BF\u0996 \u09A6\u09BF\u09A8\u0964");
    return n.updatedAt = Date.now(), await da.doc(`services/${a}`).set(n, { merge: !0 }), { ok: !0, id: a };
  });
  ua.svcRenewed = kn({ region: Sn }, async (e) => {
    La.requireRole(e, ["super"]);
    let t = Ht((e.data || {}).id, 40);
    if (!t) throw new An("invalid-argument", "\u0986\u0987\u09A1\u09BF \u09A8\u09C7\u0987\u0964");
    let a = da.doc(`services/${t}`), n = await a.get();
    if (!n.exists) throw new An("not-found", "\u09AA\u09BE\u0993\u09AF\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964");
    let s = n.data(), o = Ft(s.cycleDays) || 30, i = Math.max(Ft(s.due), Date.now());
    return await a.set({ due: i + o * yi, warned: [], lastRenewedAt: Date.now() }, { merge: !0 }), { ok: !0, due: i + o * yi };
  });
  ua.svcDelete = kn({ region: Sn }, async (e) => {
    La.requireRole(e, ["super"]);
    let t = Ht((e.data || {}).id, 40);
    if (!t) throw new An("invalid-argument", "\u0986\u0987\u09A1\u09BF \u09A8\u09C7\u0987\u0964");
    return await da.doc(`services/${t}`).delete(), { ok: !0 };
  });
  async function Nf(e) {
    try {
      let t = await Md.fetch(`https://rdap.org/domain/${encodeURIComponent(e)}`, { headers: { accept: "application/rdap+json" }, redirect: "follow", signal: AbortSignal.timeout(6e3) });
      if (!t.ok) return 0;
      let n = ((await t.json()).events || []).find((o) => /expiration/i.test(o.eventAction || "")), s = n ? Date.parse(n.eventDate) : 0;
      return Number.isFinite(s) ? s : 0;
    } catch {
      return 0;
    }
  }
  var Ef = async (e) => {
    let t = Os().TELEGRAM_ALERT_BOT_TOKEN, a = Os().TELEGRAM_ALERT_CHAT_ID;
    if (!t || !a) return !1;
    try {
      let s = await (await Md.fetch(`https://api.telegram.org/bot${t}/sendMessage`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ chat_id: a, text: e, parse_mode: "HTML", disable_web_page_preview: !0 }), signal: AbortSignal.timeout(6e3) })).json();
      return !!(s && s.ok);
    } catch {
      return !1;
    }
  }, Dd = (e) => String(e ?? "").replace(/[&<>]/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[t]), Rd = (e) => String(e).replace(/\d/g, (t) => "\u09E6\u09E7\u09E8\u09E9\u09EA\u09EB\u09EC\u09ED\u09EE\u09EF"[t]);
  async function Od(e) {
    let t = da.doc("settings/svcCheck"), a = await t.get(), n = a.exists ? Ft(a.data().at) : 0;
    if (!e && Date.now() - n < 3 * 36e5) return { skipped: !0 };
    await t.set({ at: Date.now() }, { merge: !0 });
    let s = await da.collection("services").limit(100).get(), o = 0, i = 0;
    for (let r of s.docs) {
      let c = r.data(), d = Ft(c.due);
      if (c.kind === "domain" && c.domain && Date.now() - Ft(c.rdapAt) > 12 * 36e5) {
        let w = await Nf(c.domain), h = { rdapAt: Date.now() };
        w && (h.due = w, h.auto = !0, d = w, i++), await r.ref.set(h, { merge: !0 });
      }
      if (!d) continue;
      let u = Math.ceil((d - Date.now()) / yi), m = u <= 0 ? 0 : u <= 1 ? 1 : u <= 3 ? 3 : u <= 7 ? 7 : -1;
      if (m < 0) continue;
      let l = Array.isArray(c.warned) ? c.warned : [];
      if (l.includes(m)) continue;
      let f = u <= 0 ? "\u26D4 <b>\u09AE\u09C7\u09AF\u09BC\u09BE\u09A6 \u09B6\u09C7\u09B7!</b>" : `${u <= 3 ? "\u{1F534}" : "\u{1F7E0}"} <b>${Rd(u)} \u09A6\u09BF\u09A8 \u09AC\u09BE\u0995\u09BF</b>`;
      await Ef(`${f}
${Dd(c.name)} \u09A8\u09AC\u09BE\u09AF\u09BC\u09A8 \u0995\u09B0\u09A4\u09C7 \u09B9\u09AC\u09C7${c.cost ? ` \xB7 ${c.currency === "USD" ? "$" : "\u09F3"}${Rd(c.cost)}` : ""}${c.url ? `
${Dd(c.url)}` : ""}`) && (await r.ref.set({ warned: l.concat(m) }, { merge: !0 }), o++);
    }
    return { ok: !0, sent: o, updated: i };
  }
  ua.svcCheck = kn({ region: Sn, timeoutSeconds: 60 }, async (e) => (La.requireRole(e, ["super"]), Od(!0)));
  ua.__v50 = { runSvc: Od };
});

// src/books.js
var Ps = E((Ua) => {
  "use strict";
  var { onCall: Ai } = z(), { onSchedule: Cf } = ga(), vn = G(), { db: If, HttpsError: Df, REGION: Ls } = vn, he = null;
  try {
    he = _t();
  } catch {
    he = null;
  }
  var ki = 864e5, Bd = 6 * 36e5, $n = (e) => new Date(e + Bd).toISOString().slice(0, 10), Rf = (e) => Date.parse(e + "T00:00:00Z") - Bd, R = (e) => {
    let t = Number(e);
    return Number.isFinite(t) ? t : 0;
  }, Ge = (e) => Math.round(R(e) * 100) / 100, Mf = (e, t = "createdAt") => {
    let a = e && e[t];
    return a && typeof a == "object" && a.__ts ? a.__ts : typeof a == "number" ? a : 0;
  }, Of = ["bet", "win", "game_bet", "game_win", "game_refund", "game_win_reversal"], Si = ["super", "finance"], je = (e) => `coalesce((data->'${e}'->>'__ts')::numeric::bigint, case when jsonb_typeof(data->'${e}') = 'number' then (data->>'${e}')::numeric::bigint end, 0)`, Ld = (e) => String(e || "other").trim().toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 24) || "other", Lf = (e) => {
    let t = /Paid\s+([\d.]+)\s*\(fee\s*([\d.]+)\)/i.exec(String(e || ""));
    return t ? { net: R(t[1]), fee: R(t[2]) } : null;
  };
  function xd(e) {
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
  var Uf = /* @__PURE__ */ new Set(["firstDep", "firstAt"]), Pf = /* @__PURE__ */ new Set(["lastDep", "lastWd", "lastAt"]);
  function Nn(e, t) {
    for (let [a, n] of Object.entries(t))
      n != null && (typeof n == "number" ? Uf.has(a) ? e[a] = e[a] ? Math.min(e[a], n) : n : Pf.has(a) ? e[a] = Math.max(R(e[a]), n) : e[a] = Ge(R(e[a]) + n) : typeof n == "object" ? (e[a] = e[a] && typeof e[a] == "object" ? e[a] : {}, Nn(e[a], n)) : typeof n == "string" && (e[a] || (e[a] = n)));
    return e;
  }
  async function Bf(e, t) {
    for (let a = 0; a < t.length; a += 500) {
      let n = t.slice(a, a + 500);
      await e`insert into public.docs (path, collection, id, data) select * from jsonb_to_recordset(${e.json(n)}::jsonb) as x(path text, collection text, id text, data jsonb)
      on conflict (path) do update set data = excluded.data`;
    }
  }
  async function jd(e, t) {
    let a = [...t.keys()];
    if (!a.length) return;
    let n = /* @__PURE__ */ new Map();
    for (let o = 0; o < a.length; o += 2e3) (await e`select path, data from public.docs where path = any(${a.slice(o, o + 2e3)}) for update`).forEach((i) => n.set(i.path, i.data));
    let s = a.map((o) => {
      let [i, r] = o.split("/");
      return { path: o, collection: i, id: r, data: Nn(n.get(o) || {}, t.get(o)) };
    });
    await Bf(e, s);
  }
  var Tn = null;
  async function Us() {
    return !he || !he.sql ? { ok: !1, error: "db" } : Tn || (Tn = (async () => {
      let e = 0;
      for (let t = 0; t < 20; t++) {
        let a = await xf();
        if (e += a.rows, !a.more) return { ok: !0, rows: e, upTo: a.upTo };
      }
      return { ok: !0, rows: e, more: !0 };
    })().finally(() => {
      Tn = null;
    }), Tn);
  }
  async function xf() {
    return he.sql.begin(async (t) => {
      await t`insert into public.docs (path, collection, id, data) values ('books/meta', 'books', 'meta', '{"upTo":0}'::jsonb) on conflict (path) do nothing`;
      let [a] = await t`select data from public.docs where path = 'books/meta' for update`, n = R(a.data.upTo), s = Date.now() - 12e4;
      if (s <= n) return { rows: 0, upTo: n };
      let o = await t.unsafe(`select id, data, ${je("createdAt")} as ts from public.docs where collection = 'transactions' and ${je("createdAt")} >= $1 and ${je("createdAt")} < $2 order by 3 limit 20001`, [n, s]), i = !1;
      if (o.length > 2e4) {
        for (i = !0, s = Number(o[2e4].ts); o.length && Number(o[o.length - 1].ts) >= s; ) o.pop();
        o.length || (o.push(...await t.unsafe(`select id, data, ${je("createdAt")} as ts from public.docs where collection = 'transactions' and ${je("createdAt")} = $1`, [s])), s += 1);
      }
      let r = await t.unsafe(`select id, data, ${je("reviewedAt")} as ts from public.docs where collection = 'withdrawals' and data->>'status' in ('approved','rejected') and ${je("reviewedAt")} >= $1 and ${je("reviewedAt")} < $2`, [n, s]), c = await t.unsafe(`select id, data, ${je("reviewedAt")} as ts from public.docs where collection = 'deposits' and data->>'status' = 'rejected' and ${je("reviewedAt")} >= $1 and ${je("reviewedAt")} < $2`, [n, s]), d = /* @__PURE__ */ new Map(), u = (l, f) => {
        d.has(l) || d.set(l, {}), Nn(d.get(l), f);
      }, m = (l, f, p) => {
        u("books/all", f), u("books/d_" + $n(l), p ? { ...f, ...p } : f);
      };
      for (let l of o) {
        let f = l.data, p = Number(l.ts), w = xd(f);
        if (!w || !f.uid) continue;
        let h = {};
        f.type === "deposit" && (w.m = { [Ld(f.note)]: { n: String(f.note || "").slice(0, 30), i: R(f.amount), iN: 1 } }, h.depU = { [f.uid]: 1 }), m(p, w, h);
        let y = {};
        f.type === "deposit" ? Object.assign(y, { dep: R(f.amount), depN: 1, firstDep: p, lastDep: p }) : f.type === "deposit_refund" ? Object.assign(y, { dep: -R(f.amount), depN: -1 }) : ["bonus", "referral", "commission"].includes(f.type) ? y.bonus = R(f.amount) : f.type === "lottery" ? y.lotSell = R(f.amount) : f.type === "lottery_win" ? y.lotWin = R(f.amount) : f.type === "lottery_refund" ? y.lotSell = -R(f.amount) : w.bet !== void 0 ? y.bet = w.bet : w.win !== void 0 ? y.win = w.win : f.type === "fee" ? y.fee = R(f.amount) : f.type === "admin_adjust" && (y[f.direction === "out" ? "adjOut" : "adjIn"] = R(f.amount)), Object.keys(y).length && u("userBooks/" + f.uid, y);
      }
      for (let l of r) {
        let f = l.data, p = Number(l.ts);
        f.status === "approved" ? (m(p, { wd: R(f.amount), wdNet: R(f.net), wdFee: R(f.fee), wdN: 1, m: { [Ld(f.methodName)]: { n: String(f.methodName || "").slice(0, 30), o: R(f.net), oN: 1 } } }, { wdU: { [f.uid]: 1 } }), u("userBooks/" + f.uid, { wd: R(f.amount), wdN: 1, lastWd: p })) : m(p, { wdRejN: 1 });
      }
      for (let l of c) m(Number(l.ts), { depRejN: 1 });
      return await jd(t, d), await t`update public.docs set data = data || ${t.json({ upTo: s, at: Date.now() })}::jsonb where path = 'books/meta'`, { rows: o.length + r.length + c.length, upTo: s, more: i };
    });
  }
  async function Gd() {
    let e = await If.doc("books/meta").get();
    return e.exists ? R(e.data().upTo) : 0;
  }
  var jf = (e) => e.reduce((t, a) => Nn(t, Object.fromEntries(Object.entries(a).filter(([n]) => !["depU", "wdU", "at", "upTo"].includes(n)))), {});
  function _i(e, t) {
    e = e || {};
    let a = { ...e };
    return delete a.depU, delete a.wdU, a.depUsers = e.depU ? Object.keys(e.depU).length : void 0, a.wdUsers = e.wdU ? Object.keys(e.wdU).length : void 0, a.netCash = Ge(R(e.dep) - R(e.depRef) - R(e.wdNet)), Object.assign(a, t || {});
  }
  Ua.booksTick = Cf({ region: Ls, schedule: "every 15 minutes", timeZone: "Asia/Dhaka", timeoutSeconds: 120 }, async () => {
    await Us();
    try {
      await bi().__v50.runSvc(!1);
    } catch {
    }
  });
  Ua.adminBooks = Ai({ region: Ls, timeoutSeconds: 120 }, async (e) => {
    vn.requireRole(e, Si);
    let t = e.data || {};
    if (!he || !he.sql) throw new Df("unavailable", "Database not ready.");
    let a = await Us().catch((w) => ({ ok: !1, error: String(w.message || w) })), n = /^\d{4}-\d{2}-\d{2}$/, s = n.test(t.from || "") ? t.from : null, o = n.test(t.to || "") ? t.to : $n(Date.now()), [i] = await he.sql`select data from public.docs where path = 'books/all'`, r = s || $n(Date.now() - 365 * ki), c = await he.sql`select id, data from public.docs where collection = 'books' and id >= ${"d_" + r} and id <= ${"d_" + o} order by id`, d = s ? _i(jf(c.map((w) => w.data)), {
      depUsers: new Set(c.flatMap((w) => Object.keys(w.data.depU || {}))).size,
      wdUsers: new Set(c.flatMap((w) => Object.keys(w.data.wdU || {}))).size
    }) : null, u = c.slice(-62).map((w) => ({ day: w.id.slice(2), dep: Ge(w.data.dep), wd: Ge(w.data.wdNet), depN: R(w.data.depN), wdN: R(w.data.wdN) })), [m] = await he.sql`select count(*) filter (where (data->>'depN')::numeric > 0)::int as dep, count(*) filter (where (data->>'wdN')::numeric > 0)::int as wd from public.docs where collection = 'userBooks'`, [l] = await he.sql`select coalesce(sum(coalesce((data->'balances'->>'main')::numeric,0) + coalesce((data->'balances'->>'winning')::numeric,0) + coalesce((data->'balances'->>'referral')::numeric,0) + coalesce((data->'balances'->>'commission')::numeric,0)),0)::float as b, count(*)::int as n from public.docs where collection = 'users'`, f = await he.sql`select collection, count(*)::int as n, coalesce(sum((data->>'amount')::numeric),0)::float as a from public.docs where collection in ('deposits','withdrawals') and data->>'status' = 'pending' group by collection`, p = Object.fromEntries(f.map((w) => [w.collection, { n: w.n, a: Ge(w.a) }]));
    return {
      all: _i(i ? i.data : {}, { depUsers: m.dep, wdUsers: m.wd }),
      period: d,
      from: s,
      to: o,
      series: u,
      balances: Ge(l.b),
      players: l.n,
      pending: { deposits: p.deposits || { n: 0, a: 0 }, withdrawals: p.withdrawals || { n: 0, a: 0 } },
      upTo: a.upTo || await Gd(),
      roll: a.ok ? void 0 : a.error,
      firstDay: (await he.sql`select min(id) as d from public.docs where collection = 'books' and id like 'd\\_%'`)[0].d
    };
  });
  Ua.adminBooksUsers = Ai({ region: Ls }, async (e) => {
    vn.requireRole(e, Si);
    let t = e.data || {}, a = ["dep", "wd", "net", "bonus"].includes(t.sort) ? t.sort : "dep", n = String(t.q || "").trim().slice(0, 40), s = a === "net" ? "coalesce((b.data->>'dep')::numeric,0) - coalesce((b.data->>'wd')::numeric,0)" : `coalesce((b.data->>'${a}')::numeric,0)`, o = "%" + n.replace(/[%_\\]/g, (r) => "\\" + r) + "%", i = await he.sql.unsafe(`select b.id, b.data, u.data->>'username' as username, u.data->>'name' as name, u.data->>'phone' as phone from public.docs b
    left join public.docs u on u.path = 'users/' || b.id where b.collection = 'userBooks' ${n ? "and (u.data->>'username' ilike $1 or u.data->>'name' ilike $1 or u.data->>'phone' ilike $1 or b.id = $2)" : ""}
    order by ${s} desc limit 100`, n ? [o, n] : []);
    return { sort: a, list: i.map((r) => ({
      uid: r.id,
      username: r.username || "",
      name: r.name || "",
      dep: Ge(r.data.dep),
      depN: R(r.data.depN),
      wd: Ge(r.data.wd),
      wdN: R(r.data.wdN),
      bonus: Ge(r.data.bonus),
      bet: Ge(r.data.bet),
      win: Ge(r.data.win),
      lot: Ge(R(r.data.lotSell) - R(r.data.lotWin)),
      firstDep: R(r.data.firstDep),
      lastDep: R(r.data.lastDep),
      lastWd: R(r.data.lastWd),
      net: Ge(R(r.data.dep) - R(r.data.wd))
    })) };
  });
  var Ud = {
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
  function Pd(e, t) {
    let a = e.type;
    if (!Ud[a]) return null;
    let n = R(e.amount), s;
    if (a === "withdraw") {
      let i = Lf(e.note);
      if (!i) return null;
      n = i.net, s = -1;
    } else a === "deposit" || a === "lottery" || a === "fee" ? s = 1 : a === "admin_adjust" ? s = e.direction === "out" ? 1 : -1 : s = -1;
    let o = a === "bonus" && e.ref === "checkin" ? "\u099A\u09C7\u0995-\u0987\u09A8" : a === "bonus" && e.ref === "wheel" ? "\u09B2\u09BE\u0995\u09BF \u099A\u09BE\u0995\u09BE" : Ud[a];
    return { t: Mf(e), ty: a, label: o, u: t || "", uid: e.uid, a: Ge(n), s, note: a === "deposit" ? String(e.note || "") : a === "bonus" ? String(e.note || "").slice(0, 40) : "" };
  }
  async function Gf(e, t) {
    let a = Rf(e), n = a + ki, s = /* @__PURE__ */ new Map(), o = await he.sql.unsafe(`select id, data from public.docs where collection = 'transactions' and data->>'type' not in (${Of.map((d) => `'${d}'`).join(",")}, 'game_day') and ${je("createdAt")} >= $1 and ${je("createdAt")} < $2 order by ${je("createdAt")} limit 5000`, [a, n]), i = {}, r = [...new Set(o.map((d) => d.data.uid))].filter(Boolean);
    for (let d = 0; d < r.length; d += 500) (await he.sql`select id, data->>'username' as u from public.docs where collection = 'users' and id = any(${r.slice(d, d + 500)})`).forEach((u) => {
      i[u.id] = u.u;
    });
    o.forEach((d) => {
      let u = Pd(d.data, i[d.data.uid]);
      u && s.set(d.id, u);
    });
    let c = 0;
    if (t) for (let d of await t(e)) {
      if (d.c !== "tx" || s.has(d.id)) continue;
      let u = Pd(d.d || d, d.u);
      u && (s.set(d.id, u), c++);
    }
    return { lines: [...s.values()].sort((d, u) => d.t - u.t), fromArchive: c };
  }
  Ua.adminBookDay = Ai({ region: Ls, timeoutSeconds: 120 }, async (e) => {
    vn.requireRole(e, Si);
    let t = String((e.data || {}).day || "");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(t)) throw vn.bad("Invalid day.");
    t >= $n(Date.now() - 3 * ki) && await Us().catch(() => null);
    let [a] = await he.sql`select data from public.docs where path = ${"books/d_" + t}`, n = Ti().__archive, { lines: s, fromArchive: o } = await Gf(t, n && n.moneyOfDay), [i] = await he.sql`select min(id) as d from public.docs where collection = 'books' and id like 'd\\_%'`;
    return { day: t, book: _i(a ? a.data : {}), lines: s.slice(0, 3e3), more: s.length > 3e3, count: s.length, fromArchive: o, firstDay: i.d ? i.d.slice(2) : null };
  });
  Ua.__books = { rollup: Us, dayKey: $n, txEffect: xd, upToNow: Gd, mergeDocs: jd, add: Nn };
});

// src/archive.js
var Ti = E((Xe) => {
  "use strict";
  var Cn = ve("zlib"), { onCall: Wt } = z(), { onSchedule: qd } = ga(), Oe = G(), ze = Sa().helpers, { db: ne, HttpsError: Pa, REGION: yt } = Oe, ue = null;
  try {
    ue = _t();
  } catch {
    ue = null;
  }
  var Hd = ["bet", "win", "game_bet", "game_win", "game_refund", "game_win_reversal"], Kt = 864e5, Fd = 6 * 36e5, gt = (e) => new Date(e + Fd).toISOString().slice(0, 10), En = (e) => Date.parse(e + "T00:00:00Z") - Fd, P = (e) => {
    let t = Number(e);
    return Number.isFinite(t) ? t : 0;
  }, js = (e, t = "createdAt") => {
    let a = e && e[t];
    return a && typeof a == "object" && a.__ts ? a.__ts : typeof a == "number" ? a : 0;
  }, vi = { fetch: (...e) => (Oe.storageFetch || globalThis.fetch)(...e) };
  async function Gs() {
    let e = await ne.doc("settings/archive").get(), t = e.exists ? e.data() : {};
    return {
      enabled: t.enabled !== !1,
      afterDays: Math.max(1, Math.min(30, Math.round(P(t.afterDays) || 1))),
      keepDays: Math.max(1, Math.min(365, Math.round(P(t.keepDays) || 90))),
      moneyDays: Math.max(2, Math.min(90, Math.round(P(t.moneyDays) || 7))),
      moneyKeep: Math.max(0, Math.min(3650, Math.round(P(t.moneyKeep) || 0))),
      backupKeep: Math.max(1, Math.min(30, Math.round(P(t.backupKeep) || 7))),
      backup: t.backup !== !1
    };
  }
  async function qs(e, t) {
    let a = await ze.presign("PUT", e, { expires: 300, contentType: "application/gzip" }), n = await vi.fetch(a, { method: "PUT", headers: { "content-type": "application/gzip" }, body: t });
    if (!n.ok) throw new Error("upload failed " + n.status);
    let s = await ze.headObject(e);
    if (!s.exists || s.size && s.size !== t.length) throw new Error("upload not confirmed");
  }
  async function Kd(e) {
    let t = await vi.fetch(await ze.presign("GET", e, { expires: 120 }), { method: "GET" });
    if (!t.ok) throw new Pa("unavailable", "\u0986\u09B0\u09CD\u0995\u09BE\u0987\u09AD \u09AB\u09BE\u0987\u09B2 \u09AA\u09A1\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964");
    let a = await t.arrayBuffer();
    return Cn.gunzipSync(Buffer.from(a)).toString("utf8");
  }
  async function Wd(e) {
    let t = {}, a = [...new Set(e)].filter(Boolean);
    for (let n = 0; n < a.length; n += 500)
      (await ue.sql`select id, data->>'username' as u from public.docs where collection = 'users' and id = any(${a.slice(n, n + 500)})`).forEach((o) => {
        t[o.id] = o.u || "";
      });
    return t;
  }
  async function $i(e, t) {
    let a = ne.doc(`archiveDays/${e}`), n = await a.get(), s = n.exists ? n.data() : { day: e, parts: [], rows: 0, ag: 0, bytes: 0 };
    t.money ? (s.money = [...s.money || [], t.key], s.mrows = P(s.mrows) + P(t.rows), s.mbytes = P(s.mbytes) + P(t.bytes)) : (s.parts = [...s.parts || [], t.key], s.rows = P(s.rows) + P(t.rows), s.ag = P(s.ag) + P(t.ag), s.bytes = P(s.bytes) + P(t.bytes)), s.updatedAt = Date.now(), await a.set(s);
  }
  async function qf(e) {
    let t = await ue.sql`select path, id, data from public.docs where collection = 'transactions' and data->>'type' = any(${Hd})
    and coalesce((data->'createdAt'->>'__ts')::numeric::bigint, 0) < ${e} order by coalesce((data->'createdAt'->>'__ts')::numeric::bigint, 0) limit 20000`;
    if (!t.length) return 0;
    let a = await Wd(t.map((s) => s.data.uid)), n = /* @__PURE__ */ new Map();
    t.forEach((s) => {
      let o = gt(js(s.data) || e - 1);
      n.has(o) || n.set(o, []), n.get(o).push(s);
    });
    for (let [s, o] of n) {
      let i = o.map((l) => {
        let f = l.data;
        return JSON.stringify({ c: "tx", id: l.id, t: js(f), uid: f.uid, u: a[f.uid] || "", ty: f.type, d: f.direction, a: P(f.amount), b: f.bucket || "main", g: f.note || "", r: f.ref || "" });
      }), r = Cn.gzipSync(Buffer.from(i.join(`
`) + `
`, "utf8")), c = `archive/rounds/${s}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.jsonl.gz`;
      await qs(c, r);
      let d = /* @__PURE__ */ new Map();
      o.forEach((l) => {
        let f = l.data, p = String(f.note || "").replace(/ \(free spin\)$| bet cancelled$| win cancelled$/, ""), w = [f.uid, p, f.bucket || "main", f.direction === "out" ? "out" : "in"].join("|"), h = d.get(w) || { uid: f.uid, g: p, b: f.bucket || "main", d: f.direction === "out" ? "out" : "in", a: 0, n: 0 };
        h.a += P(f.amount), /bet$/.test(f.type) && (h.n += 1), d.set(w, h);
      });
      let u = En(s) + Kt - 1e3, m = [...d.values()].filter((l) => l.a > 0).map((l, f) => {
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
      await ue.sql.begin(async (l) => {
        for (let p = 0; p < m.length; p += 500) {
          let w = m.slice(p, p + 500);
          await l`insert into public.docs (path, collection, id, data) select * from jsonb_to_recordset(${l.json(w)}::jsonb) as x(path text, collection text, id text, data jsonb)`;
        }
        let f = o.map((p) => p.path);
        for (let p = 0; p < f.length; p += 5e3) await l`delete from public.docs where path = any(${f.slice(p, p + 5e3)})`;
      }), await $i(s, { key: c, rows: o.length, bytes: r.length });
    }
    return t.length;
  }
  async function Hf(e) {
    let t = await ue.sql`select path, id, data from public.docs where collection = 'agTransactions' and coalesce((data->>'at')::numeric::bigint, 0) < ${e} order by coalesce((data->>'at')::numeric::bigint, 0) limit 20000`;
    if (!t.length) return 0;
    let a = /* @__PURE__ */ new Map();
    t.forEach((n) => {
      let s = gt(P(n.data.at) || e - 1);
      a.has(s) || a.set(s, []), a.get(s).push(n);
    });
    for (let [n, s] of a) {
      let o = Cn.gzipSync(Buffer.from(s.map((c) => JSON.stringify({ c: "ag", id: c.id, ...c.data })).join(`
`) + `
`, "utf8")), i = `archive/rounds/${n}/${Date.now()}-ag-${Math.random().toString(36).slice(2, 7)}.jsonl.gz`;
      await qs(i, o);
      let r = s.map((c) => c.path);
      for (let c = 0; c < r.length; c += 5e3) await ue.sql`delete from public.docs where path = any(${r.slice(c, c + 5e3)})`;
      await $i(n, { key: i, ag: s.length, bytes: o.length });
    }
    return t.length;
  }
  async function Ff(e, t) {
    let a = gt(Date.now() - e * Kt), n = t > 0 ? gt(Date.now() - t * Kt) : "", s = await ne.collection("archiveDays").get(), o = 0;
    for (let i of s.docs) {
      let r = i.data(), c = i.id < a && (r.parts || []).length, d = n && i.id < n && (r.money || []).length;
      if (!(!c && !d)) {
        if (c) {
          for (let u of r.parts || []) await ze.deleteObject(u);
          r.parts = [], r.rows = 0, r.ag = 0, r.bytes = 0, r.gamePurgedAt = Date.now();
        }
        if (d) {
          for (let u of r.money || []) await ze.deleteObject(u);
          r.money = [], r.mrows = 0, r.mbytes = 0;
        }
        !(r.parts || []).length && !(r.money || []).length ? await ne.doc(`archiveDays/${i.id}`).delete() : await ne.doc(`archiveDays/${i.id}`).set(r), o++;
      }
    }
    return o;
  }
  var Bs = (e, t) => `select path, id, data from public.docs where collection = '${e}' ${t}`, ht = (e) => `coalesce((data->'${e}'->>'__ts')::numeric::bigint, case when jsonb_typeof(data->'${e}') = 'number' then (data->>'${e}')::numeric::bigint end, 0)`;
  async function Kf(e, t) {
    let n = Math.min(e, t), s = Hd.map((f) => `'${f}'`).join(","), o = await ue.sql.unsafe(Bs("transactions", `and data->>'type' not in (${s}) and ${ht("createdAt")} < $1 order by ${ht("createdAt")} limit 8000`), [n]), i = await ue.sql.unsafe(Bs("deposits", `and data->>'status' <> 'pending' and ${ht("createdAt")} < $1 and ${ht("reviewedAt")} < $2 order by ${ht("createdAt")} limit 8000`), [n, t]), r = await ue.sql.unsafe(Bs("withdrawals", `and data->>'status' in ('approved','rejected') and ${ht("createdAt")} < $1 and ${ht("reviewedAt")} < $2 order by ${ht("createdAt")} limit 8000`), [n, t]), c = await ue.sql.unsafe(Bs("lotteryTickets", `and ${ht("createdAt")} < $1 and data->>'lotteryId' in (select id from public.docs where collection = 'lotteries' and data->>'status' in ('drawn','cancelled')) order by ${ht("createdAt")} limit 8000`), [n]), d = [...o.map((f) => ["tx", f]), ...i.map((f) => ["dep", f]), ...r.map((f) => ["wd", f]), ...c.map((f) => ["tk", f])];
    if (!d.length) return 0;
    let u = await Wd(d.map(([, f]) => f.data.uid)), m = /* @__PURE__ */ new Map();
    d.forEach(([f, p]) => {
      let w = gt(js(p.data) || n - 1);
      m.has(w) || m.set(w, []), m.get(w).push([f, p]);
    });
    let l = Ps().__books;
    for (let [f, p] of m) {
      let w = p.map(([k, g]) => JSON.stringify({ c: k, id: g.id, t: js(g.data), u: u[g.data.uid] || g.data.username || "", d: g.data })), h = Cn.gzipSync(Buffer.from(w.join(`
`) + `
`, "utf8")), y = `archive/money/${f}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.jsonl.gz`;
      await qs(y, h);
      let S = /* @__PURE__ */ new Map();
      p.forEach(([k, g]) => {
        if (k !== "tx" || !g.data.uid) return;
        let b = g.data, A = ["main", "winning", "referral", "commission"].includes(b.bucket) ? b.bucket : "main", $ = "userBooks/" + b.uid;
        S.has($) || S.set($, { carry: {} });
        let U = S.get($).carry;
        U[A] = Math.round((P(U[A]) + P(b.amount) * (b.direction === "out" ? -1 : 1)) * 100) / 100;
      }), await ue.sql.begin(async (k) => {
        await l.mergeDocs(k, S);
        let g = p.map(([, b]) => b.path);
        for (let b = 0; b < g.length; b += 5e3) await k`delete from public.docs where path = any(${g.slice(b, b + 5e3)})`;
      }), await $i(f, { key: y, rows: p.length, bytes: h.length, money: !0 });
    }
    return d.length;
  }
  async function Ni(e) {
    if (!ze.configured()) return [];
    let t = await ne.doc(`archiveDays/${e}`).get();
    if (!t.exists) return [];
    let a = [];
    for (let n of t.data().money || []) {
      let s = await Kd(n);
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
  async function Ei(e) {
    let t = ne.doc("archiveMeta/backup");
    if (!ze.configured())
      return await t.set({ lastRun: Date.now(), ok: !1, error: "storage", by: e }, { merge: !0 }), { ok: !1, error: "storage" };
    let a = await Gs();
    if (e === "auto" && !a.backup) return { ok: !1, error: "off" };
    let n = gt(Date.now()), s = Date.now();
    try {
      let o = Cn.createGzip({ level: 6 }), i = [];
      o.on("data", (p) => i.push(p));
      let r = new Promise((p, w) => {
        o.on("end", p), o.on("error", w);
      }), c = "", d = 0;
      for (; ; ) {
        let p = await ue.sql`select path, collection, id, data from public.docs where path > ${c} order by path limit 5000`;
        if (!p.length || (o.write(p.map((w) => JSON.stringify(w)).join(`
`) + `
`) || await new Promise((w) => o.once("drain", w)), d += p.length, c = p[p.length - 1].path, p.length < 5e3)) break;
      }
      o.end(), await r;
      let u = Buffer.concat(i), m = `backup/full/${n}-${Date.now().toString(36)}.jsonl.gz`;
      await qs(m, u), await ne.doc(`backups/${n}`).set({ day: n, key: m, rows: d, bytes: u.length, at: Date.now(), by: e, ms: Date.now() - s });
      let l = (await ne.collection("backups").get()).docs.map((p) => ({ id: p.id, ...p.data() })).sort((p, w) => p.id < w.id ? 1 : -1);
      for (let p of l.slice(a.backupKeep))
        await ze.deleteObject(p.key).catch(() => null), await ne.doc(`backups/${p.id}`).delete();
      let f = { ok: !0, lastRun: Date.now(), rows: d, bytes: u.length, by: e, error: "" };
      return await t.set(f, { merge: !0 }), f;
    } catch (o) {
      let i = { ok: !1, lastRun: Date.now(), error: String(o && o.message || o).slice(0, 200), by: e };
      return await t.set(i, { merge: !0 }), i;
    }
  }
  async function Ci(e) {
    let t = ne.doc("archiveMeta/state");
    if (!ze.configured())
      return await t.set({ lastRun: Date.now(), ok: !1, error: "storage", by: e }, { merge: !0 }), { ok: !1, error: "storage" };
    if (!ue || !ue.sql) return { ok: !1, error: "db" };
    let a = await Gs();
    if (e === "auto" && !a.enabled) return { ok: !1, error: "off" };
    let n = En(gt(Date.now())), s = 0, o = 0, i = 0, r = 0, c = "", d = Date.now();
    try {
      let m = Ps().__books;
      await m.rollup();
      let l = await m.upToNow(), f = Math.min(n - (a.afterDays - 1) * Kt, l), p = n - Math.max(3, a.afterDays) * Kt, w = n - (a.moneyDays - 1) * Kt;
      for (let h = 0; h < 40 && Date.now() - d < 9e4; h++) {
        let y = await qf(f);
        if (s += y, y < 2e4) break;
      }
      for (let h = 0; h < 20 && Date.now() - d < 12e4; h++) {
        let y = await Kf(w, l);
        if (i += y, y < 8e3) break;
      }
      for (let h = 0; h < 20 && Date.now() - d < 14e4; h++) {
        let y = await Hf(p);
        if (o += y, y < 2e4) break;
      }
      r = await Ff(a.keepDays, a.moneyKeep);
    } catch (m) {
      c = String(m && m.message || m).slice(0, 200);
    }
    let u = { ok: !c, rounds: s, ag: o, money: i, purged: r, error: c, lastRun: Date.now(), by: e };
    return await t.set(u, { merge: !0 }), u;
  }
  Xe.archiveTick = qd({ region: yt, schedule: "0 3 * * *", timeZone: "Asia/Dhaka", timeoutSeconds: 300 }, async () => {
    await Ci("auto");
  });
  Xe.adminArchiveRun = Wt({ region: yt, timeoutSeconds: 300 }, async (e) => {
    let t = Oe.requireRole(e, ["super", "finance"]);
    return Ci(t);
  });
  Xe.adminArchiveStatus = Wt({ region: yt }, async (e) => {
    Oe.requireRole(e, ["super", "finance"]);
    let [t, a, n] = await Promise.all([Gs(), ne.doc("archiveMeta/state").get(), ne.collection("archiveDays").get()]), s = null;
    if (ue && ue.sql)
      try {
        let [o] = await ue.sql`select pg_database_size(current_database())::bigint as b`, i = await ue.sql`select collection, count(*)::int as n from public.docs where collection in ('transactions','agTransactions','notifications','auditLogs','loginEvents','deposits','withdrawals','users') group by collection`;
        s = { bytes: Number(o.b), counts: Object.fromEntries(i.map((r) => [r.collection, r.n])) };
      } catch {
        s = null;
      }
    return {
      configured: ze.configured(),
      cfg: t,
      state: a.exists ? a.data() : null,
      db: s,
      backup: (await ne.doc("archiveMeta/backup").get()).data() || null,
      days: n.docs.map((o) => ({
        day: o.id,
        rows: P(o.data().rows),
        ag: P(o.data().ag),
        bytes: P(o.data().bytes) + P(o.data().mbytes),
        parts: (o.data().parts || []).length,
        mrows: P(o.data().mrows),
        mparts: (o.data().money || []).length
      })).sort((o, i) => o.day < i.day ? 1 : -1)
    };
  });
  Xe.adminArchiveDay = Wt({ region: yt, timeoutSeconds: 120 }, async (e) => {
    Oe.requireRole(e, ["super", "finance", "support"]);
    let t = e.data || {}, a = String(t.day || "");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(a)) throw Oe.bad("Invalid day.");
    let n = await ne.doc(`archiveDays/${a}`).get();
    if (!n.exists) throw new Pa("not-found", "\u098F\u0987 \u09A6\u09BF\u09A8\u09C7\u09B0 \u0986\u09B0\u09CD\u0995\u09BE\u0987\u09AD \u09A8\u09C7\u0987\u0964");
    let s = String(t.q || "").trim().toLowerCase().slice(0, 60), o = String(t.game || "").slice(0, 120), i = 3e3, r = [], c = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Map(), u = 0, m = 0, l = 0, f = /* @__PURE__ */ new Set();
    for (let p of n.data().parts || []) {
      if (/-ag-/.test(p)) continue;
      let w = await Kd(p);
      for (let h of w.split(`
`)) {
        if (!h) continue;
        let y;
        try {
          y = JSON.parse(h);
        } catch {
          continue;
        }
        if (y.c !== "tx" || (d.set(y.g, (d.get(y.g) || 0) + 1), o && y.g !== o) || s && !(String(y.u).toLowerCase().includes(s) || String(y.uid).toLowerCase().startsWith(s) || String(y.g).toLowerCase().includes(s))) continue;
        u++, f.add(y.uid), y.d === "out" ? m += y.a : l += y.a;
        let S = y.uid + "|" + y.g, k = c.get(S) || { u: y.u || y.uid.slice(0, 8), uid: y.uid, g: y.g, n: 0, bet: 0, win: 0 };
        /bet$/.test(y.ty) && k.n++, y.d === "out" ? k.bet += y.a : k.win += y.a, c.set(S, k), r.length < i && r.push({ t: y.t, u: y.u, uid: y.uid, g: y.g, ty: y.ty, d: y.d, a: y.a, b: y.b });
      }
    }
    return r.sort((p, w) => p.t - w.t), {
      day: a,
      total: u,
      players: f.size,
      bet: Math.round(m * 100) / 100,
      win: Math.round(l * 100) / 100,
      truncated: u > r.length,
      rows: r,
      groups: [...c.values()].sort((p, w) => w.bet - p.bet).slice(0, 200),
      games: [...d.entries()].sort((p, w) => w[1] - p[1]).slice(0, 60).map(([p, w]) => ({ g: p, n: w }))
    };
  });
  Xe.adminArchiveDownload = Wt({ region: yt }, async (e) => {
    Oe.requireRole(e, ["super", "finance"]);
    let t = String((e.data || {}).day || ""), a = await ne.doc(`archiveDays/${t}`).get();
    if (!a.exists) throw new Pa("not-found", "\u098F\u0987 \u09A6\u09BF\u09A8\u09C7\u09B0 \u0986\u09B0\u09CD\u0995\u09BE\u0987\u09AD \u09A8\u09C7\u0987\u0964");
    return { files: await Promise.all((a.data().parts || []).map(async (n) => ({ name: n.split("/").pop(), url: await ze.presign("GET", n, { expires: 300 }) }))) };
  });
  Xe.backupTick = qd({ region: yt, schedule: "30 2 * * *", timeZone: "Asia/Dhaka", timeoutSeconds: 300 }, async () => {
    await Ei("auto");
  });
  Xe.adminBackups = Wt({ region: yt, timeoutSeconds: 300 }, async (e) => {
    let t = Oe.requireRole(e, ["super", "finance"]), a = e.data || {};
    if (a.run) {
      if (e.auth.token.role !== "super") throw new Pa("permission-denied", "\u09B6\u09C1\u09A7\u09C1 Super Admin \u098F\u0996\u09A8\u0987 \u09AC\u09CD\u09AF\u09BE\u0995\u0986\u09AA \u099A\u09BE\u09B2\u09BE\u09A4\u09C7 \u09AA\u09BE\u09B0\u09AC\u09C7\u0964");
      await Ei(t);
    }
    if (a.download) {
      let o = await ne.doc(`backups/${String(a.download).slice(0, 12)}`).get();
      if (!o.exists) throw new Pa("not-found", "\u098F\u0987 \u09AC\u09CD\u09AF\u09BE\u0995\u0986\u09AA \u09A8\u09C7\u0987\u0964");
      return Oe.audit(null, t, "backup_download", { day: o.id }), { url: await ze.presign("GET", o.data().key, { expires: 300 }) };
    }
    let n = (await ne.collection("backups").get()).docs.map((o) => ({ day: o.id, rows: P(o.data().rows), bytes: P(o.data().bytes), at: P(o.data().at), by: o.data().by || "" })).sort((o, i) => o.day < i.day ? 1 : -1), s = await ne.doc("archiveMeta/backup").get();
    return { configured: ze.configured(), list: n, state: s.exists ? s.data() : null, cfg: await Gs() };
  });
  Xe.adminArchiveSearch = Wt({ region: yt, timeoutSeconds: 120 }, async (e) => {
    Oe.requireRole(e, ["super", "finance", "support"]);
    let t = e.data || {}, a = String(t.q || "").trim().toLowerCase().slice(0, 60);
    if (a.length < 3) throw Oe.bad("\u0985\u09A8\u09CD\u09A4\u09A4 \u09E9\u099F\u09BE \u0985\u0995\u09CD\u09B7\u09B0 \u09B2\u09BF\u0996\u09C1\u09A8\u0964");
    let n = /^\d{4}-\d{2}-\d{2}$/, s = n.test(t.to || "") ? t.to : gt(Date.now()), o = n.test(t.from || "") ? t.from : gt(En(s) - 30 * Kt);
    if (En(s) - En(o) > 62 * Kt) throw Oe.bad("\u098F\u0995\u09AC\u09BE\u09B0\u09C7 \u09B8\u09B0\u09CD\u09AC\u09CB\u099A\u09CD\u099A \u09EC\u09E8 \u09A6\u09BF\u09A8 \u0996\u09CB\u0981\u099C\u09BE \u09AF\u09BE\u09AF\u09BC\u0964");
    let i = (await ne.collection("archiveDays").get()).docs.filter((d) => d.id >= o && d.id <= s && (d.data().money || []).length).map((d) => d.id).sort().reverse(), r = [], c = 0;
    for (let d of i) {
      for (let u of await Ni(d)) {
        c++;
        let m = u.d || {};
        if ([u.u, m.uid, m.username, m.trxId, m.accountNumber, m.senderNumber, m.holderName, m.note, m.ref, u.id].map((f) => String(f || "").toLowerCase()).some((f) => f.includes(a)) && (r.push({ day: d, c: u.c, id: u.id, t: u.t, u: u.u, uid: m.uid, type: m.type || "", status: m.status || "", amount: P(m.amount), net: P(m.net), method: m.methodName || "", trxId: m.trxId || "", account: m.accountNumber || "", direction: m.direction || "", note: String(m.note || "").slice(0, 80), number: m.number }), r.length >= 300))
          break;
      }
      if (r.length >= 300) break;
    }
    return { q: a, from: o, to: s, days: i.length, scanned: c, hits: r };
  });
  Xe.myOldMonths = Wt({ region: yt }, async (e) => {
    Oe.authUid(e);
    let t = (await ne.collection("archiveDays").get()).docs.filter((a) => (a.data().money || []).length).map((a) => a.id.slice(0, 7));
    return { months: [...new Set(t)].sort().reverse() };
  });
  var xs = /* @__PURE__ */ new Map();
  Xe.myOldHistory = Wt({ region: yt, timeoutSeconds: 120 }, async (e) => {
    let t = Oe.authUid(e), a = String((e.data || {}).month || "");
    if (!/^\d{4}-\d{2}$/.test(a)) throw Oe.bad("Invalid month.");
    let n = Date.now(), o = (xs.get(t) || []).filter((u) => n - u < 36e5);
    if (o.length >= 20) throw new Pa("resource-exhausted", "\u098F\u0995\u099F\u09C1 \u09AA\u09B0\u09C7 \u0986\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09C1\u09A8\u0964");
    o.push(n), xs.set(t, o), xs.size > 5e3 && xs.clear();
    let i = await ne.doc("settings/content").get(), r = i.exists && i.data().features && i.data().features.histgames === !0, c = (await ne.collection("archiveDays").get()).docs.filter((u) => u.id.startsWith(a) && (u.data().money || []).length).map((u) => u.id).sort(), d = [];
    for (let u of c) for (let m of await Ni(u)) {
      let l = m.d || {};
      if (l.uid === t)
        if (m.c === "tx") {
          if (!r && l.type === "game_day") continue;
          d.push({ k: "tx", id: m.id, t: m.t, type: l.type, direction: l.direction, amount: P(l.amount), bucket: l.bucket || "main", note: String(l.note || "").slice(0, 80) });
        } else m.c === "dep" ? d.push({ k: "dep", id: m.id, t: m.t, amount: P(l.amount), status: l.status, method: l.methodName || "", trxId: l.trxId || "" }) : m.c === "wd" ? d.push({ k: "wd", id: m.id, t: m.t, amount: P(l.amount), net: P(l.net), status: l.status, method: l.methodName || "", account: String(l.accountNumber || "").replace(/^(.{3}).*(.{3})$/, "$1\u2022\u2022\u2022$2") }) : m.c === "tk" && d.push({ k: "tk", id: m.id, t: m.t, number: l.number, won: !!l.won, lottery: l.lotteryTitle || "" });
    }
    return d.sort((u, m) => m.t - u.t), { month: a, items: d.slice(0, 2e3), more: d.length > 2e3 };
  });
  Xe.__archive = { runArchive: Ci, runBackup: Ei, moneyOfDay: Ni, net: vi, dayKey: gt };
});

// src/v43.js
var Xd = E((Dn, Zd) => {
  "use strict";
  var { onCall: Hs } = z(), Ee = G(), { db: Ct, FieldValue: Wf, HttpsError: In, REGION: Fs } = Ee, bt = (e) => {
    let t = Number(e);
    return Number.isFinite(t) ? t : 0;
  }, Ii = (e, t, a, n) => {
    let s = Math.round(Number(e));
    return Number.isFinite(s) ? Math.min(a, Math.max(t, s)) : n;
  }, zd = (e) => new Date(e + 6 * 36e5).toISOString().slice(0, 10);
  Dn.lotterySeen = Hs({ region: Fs }, async (e) => {
    let t = Ee.authUid(e), a = Ee.str((e.data || {}).lotteryId, { max: 80, label: "Lottery" });
    if (!/^[A-Za-z0-9_-]+$/.test(a)) throw Ee.bad("Invalid lottery.");
    let n = await Ct.doc(`lotteries/${a}`).get();
    if (!n.exists || !["drawn", "cancelled"].includes(n.data().status)) return { ok: !0, counted: !1 };
    try {
      await Ct.doc(`lotSeen/${t}_${a}`).create({ uid: t, lotteryId: a, seenAt: Wf.serverTimestamp() });
    } catch (s) {
      if (!(s.code === 6 || /ALREADY_EXISTS/i.test(String(s.message || s)))) throw s;
    }
    return { ok: !0, counted: !0 };
  });
  function Vd(e) {
    e = e && typeof e == "object" ? e : {};
    let t = (Array.isArray(e.prizes) ? e.prizes : []).slice(0, 12).map((a) => ({
      label: String(a && a.label || "").slice(0, 14),
      amount: Math.round(bt(a && a.amount)),
      weight: Math.round(bt(a && a.weight))
    })).filter((a) => a.amount >= 0 && a.amount <= 1e5 && a.weight >= 1 && a.weight <= 1e5);
    return {
      enabled: e.enabled === !0 && t.length >= 2,
      dailyFree: Ii(e.dailyFree, 0, 5, 1),
      perReferral: Ii(e.perReferral, 0, 5, 1),
      maxExtraPerDay: Ii(e.maxExtraPerDay, 0, 20, 3),
      prizes: t
    };
  }
  async function Yd() {
    let e = await Ct.doc("settings/wheel").get();
    return Vd(e.exists ? e.data() : {});
  }
  async function Jd(e) {
    let t = await Ct.collection("referrals").where("referrerUid", "==", e).count().get();
    return bt(t.data().count);
  }
  function Di(e, t, a, n) {
    let s = zd(n), o = t.day === s, i = o ? bt(t.freeUsed) : 0, r = o ? bt(t.extraToday) : 0, c = Math.max(0, e.dailyFree - i), d = Math.max(0, a * e.perReferral - bt(t.extraUsed)), u = Math.min(d, Math.max(0, e.maxExtraPerDay - r));
    return { today: s, same: o, freeUsed: i, extraToday: r, freeLeft: c, extraLeft: u, spinsLeft: c + u };
  }
  function zf(e) {
    let t = e.reduce((i, r) => i + r.weight, 0), a = globalThis.crypto && globalThis.crypto.getRandomValues ? globalThis.crypto : ve("node:crypto").webcrypto, n = new Uint32Array(1), s = Math.floor(4294967296 / t) * t, o;
    do
      a.getRandomValues(n), o = n[0];
    while (o >= s);
    o = o % t + 1;
    for (let i = 0; i < e.length; i++)
      if (o -= e[i].weight, o <= 0) return i;
    return e.length - 1;
  }
  Dn.wheelState = Hs({ region: Fs }, async (e) => {
    let t = Ee.authUid(e), [a, n, s] = await Promise.all([Yd(), Ct.doc(`users/${t}/private/wheel`).get(), Jd(t)]), o = Di(a, n.exists ? n.data() : {}, s, Date.now());
    return {
      enabled: a.enabled,
      prizes: a.prizes.map((i) => ({ label: i.label, amount: i.amount })),
      dailyFree: a.dailyFree,
      perReferral: a.perReferral,
      freeLeft: o.freeLeft,
      extraLeft: o.extraLeft,
      spinsLeft: o.spinsLeft,
      history: (n.exists && n.data().history || []).slice(0, 5)
    };
  });
  Dn.wheelSpin = Hs({ region: Fs }, async (e) => {
    await Jt().requireFeature("wheel");
    let t = Ee.requireVerified(e), [a, n] = await Promise.all([Jd(t), Yd()]), s = null;
    return await Ct.runTransaction(async (o) => {
      let i = Date.now(), [r, c] = await Promise.all([o.get(Ct.doc(`users/${t}`)), o.get(Ct.doc(`users/${t}/private/wheel`))]);
      if (!n.enabled) throw new In("failed-precondition", "\u09B2\u09BE\u0995\u09BF \u099A\u09BE\u0995\u09BE \u098F\u0996\u09A8 \u09AC\u09A8\u09CD\u09A7 \u0986\u099B\u09C7\u0964");
      Ee.assertActive(r.data());
      let d = r.data().rg && r.data().rg.excludedUntil;
      if ((d && d.toMillis ? d.toMillis() : bt(d)) > i) throw new In("failed-precondition", "\u0986\u09AA\u09A8\u09BF \u09AC\u09BF\u09B0\u09A4\u09BF\u09A4\u09C7 \u0986\u099B\u09C7\u09A8, \u098F\u0996\u09A8 \u099A\u09BE\u0995\u09BE \u0998\u09CB\u09B0\u09BE\u09A8\u09CB \u09AF\u09BE\u09AC\u09C7 \u09A8\u09BE\u0964");
      let m = c.exists ? c.data() : {}, l = Di(n, m, a, i);
      if (l.spinsLeft <= 0) throw new In("failed-precondition", "\u0986\u099C\u0995\u09C7\u09B0 \u09B8\u09CD\u09AA\u09BF\u09A8 \u09B6\u09C7\u09B7\u0964 \u0995\u09BE\u09B2 \u0986\u09AC\u09BE\u09B0 \u0986\u09B8\u09C1\u09A8, \u09AC\u09BE \u09AC\u09A8\u09CD\u09A7\u09C1 \u0986\u09A8\u09B2\u09C7 \u09AC\u09BE\u09A1\u09BC\u09A4\u09BF \u09B8\u09CD\u09AA\u09BF\u09A8 \u09AA\u09BE\u09AC\u09C7\u09A8\u0964");
      let f = l.freeLeft > 0, p = zf(n.prizes), w = n.prizes[p], h = Ee.round2(w.amount);
      h > 0 && (Ee.applyDelta(o, r.ref, { main: h }), Ee.ledger(o, { uid: t, type: "bonus", direction: "in", amount: h, bucket: "main", note: "\u09B2\u09BE\u0995\u09BF \u099A\u09BE\u0995\u09BE", ref: "wheel" }), Ee.bumpStats(o, { bonusPaid: h, wheelPaid: h })), Ee.bumpStats(o, { wheelSpins: 1 });
      let y = [{ at: i, amount: h, label: w.label }].concat(Array.isArray(m.history) ? m.history : []).slice(0, 10);
      o.set(c.ref, {
        day: l.today,
        freeUsed: l.freeUsed + (f ? 1 : 0),
        extraToday: l.extraToday + (f ? 0 : 1),
        extraUsed: bt(m.extraUsed) + (f ? 0 : 1),
        spins: bt(m.spins) + 1,
        won: Ee.round2(bt(m.won) + h),
        history: y,
        updatedAt: i
      }, { merge: !0 }), s = { index: p, amount: h, label: w.label, spinsLeft: l.spinsLeft - 1, usedFree: f };
    }), { ok: !0, ...s };
  });
  Dn.profilePhotoSet = Hs({ region: Fs }, async (e) => {
    let t = Ee.authUid(e), a = (e.data || {}).key, n = Sa().helpers, s = Ct.doc(`users/${t}`), o = await s.get();
    if (!o.exists) throw new In("not-found", "User profile not found.");
    let i = o.data().photoKey || "";
    if (a === "" || a === null)
      return await s.update({ photoKey: "", photoAt: Date.now() }), i && await n.deleteObject(i), { ok: !0, photoKey: "" };
    if (!n.safeKey(a) || !a.startsWith(`avatars/${t}/`)) throw Ee.bad("Invalid picture.");
    let r = await n.headObject(a);
    if (!r.exists) throw new In("failed-precondition", "\u099B\u09AC\u09BF \u0986\u09AA\u09B2\u09CB\u09A1 \u09AA\u09BE\u0993\u09AF\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF, \u0986\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09C1\u09A8\u0964");
    if (!["image/jpeg", "image/png", "image/webp"].includes(String(r.contentType).split(";")[0]) || r.size > n.AVATAR_MAX)
      throw await n.deleteObject(a), Ee.bad("\u099B\u09AC\u09BF JPG/PNG/WEBP \u09B9\u09A4\u09C7 \u09B9\u09AC\u09C7, \u09EC\u09E6\u09E6 KB-\u098F\u09B0 \u0995\u09AE\u0964");
    return await s.update({ photoKey: a, photoAt: Date.now() }), i && i !== a && await n.deleteObject(i), { ok: !0, photoKey: a };
  });
  Zd.exports.__v43 = { cleanWheel: Vd, left: Di, dayKey: zd };
});

// src/v48.js
var nu = E((au) => {
  "use strict";
  var { onCall: Vf } = z(), tu = G(), { db: Qd, REGION: Yf } = tu, eu = (e) => {
    let t = e.slice().sort((a, n) => a - n);
    return { min: t[0], mid: t[Math.floor(t.length / 2)], max: t[t.length - 1] };
  }, Ks = (e) => {
    try {
      return typeof process < "u" && process.env && process.env[e] || typeof Deno < "u" && Deno.env && Deno.env.get(e) || null;
    } catch {
      return null;
    }
  };
  au.adminSpeedProbe = Vf({ region: Yf, timeoutSeconds: 30 }, async (e) => {
    tu.requireRole(e, ["super"]);
    let t = Date.now(), a = Qd.doc("settings/site"), n = [], s = [];
    for (let o = 0; o < 5; o++) {
      let i = Date.now();
      await a.get(), n.push(Date.now() - i);
    }
    for (let o = 0; o < 4; o++) {
      let i = Date.now();
      await Qd.runTransaction(async (r) => {
        await r.get(a);
      }), s.push(Date.now() - i);
    }
    return {
      read: eu(n),
      tx: eu(s),
      totalMs: Date.now() - t,
      at: Date.now(),
      region: Ks("SB_REGION") || Ks("DENO_REGION") || Ks("FUNCTION_REGION") || Ks("FLY_REGION") || null
    };
  });
});

// src/v54.js
var bu = E((qe) => {
  "use strict";
  var On = ve("crypto"), { onCall: Qe } = z(), J = G(), Se = _t(), { db: Y, FieldValue: Jf, HttpsError: L, REGION: et, STAFF_ROLES: su } = J, ru = "@phone.deembd.invalid", Ri = "@tg.deembd.invalid", zs = (e) => String(e || "").toLowerCase().endsWith(ru), Vs = (e) => String(e || "").toLowerCase().endsWith(Ri), Ys = (e) => zs(e) || Vs(e), Ws = (e) => Buffer.from(e).toString("base64url"), Rn = (e) => {
    if (typeof e != "string" || !/^[A-Za-z0-9_-]*={0,2}$/.test(e) || e.length > 2e4) throw J.bad("Bad data.");
    return Buffer.from(e, "base64url");
  }, Mi = (e) => On.createHash("sha256").update(e).digest(), Oi = (e) => Mi(e).toString("hex"), ou = "\u09AE\u09CB\u09AC\u09BE\u0987\u09B2 \u09A8\u09AE\u09CD\u09AC\u09B0 \u09AC\u09BE \u09AA\u09BE\u09B8\u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u09A1 \u09AD\u09C1\u09B2\u0964", Ln = (e) => String(e.rawRequest && e.rawRequest.ip || "").slice(0, 64);
  function Un(e) {
    let t = String(e || "").replace(/[^0-9]/g, "");
    return t.startsWith("880") ? t = t.slice(3) : t.startsWith("88") && t.length === 13 && (t = t.slice(2)), t.length === 10 && t[0] === "1" && (t = "0" + t), /^01[3-9][0-9]{8}$/.test(t) ? t : "";
  }
  async function Zf(e, t, a) {
    let n = Y.doc(`loginThrottle/${Oi("t:" + e).slice(0, 40)}`), s = Date.now(), o = await Y.runTransaction(async (i) => {
      let r = await i.get(n), c = r.exists ? r.data() : null;
      return (!c || !(c.reset > s)) && (c = { n: 0, reset: s + a }), c.n += 1, i.set(n, c), c.n <= t;
    });
    if (Math.random() < 0.02)
      try {
        await Se.sql`delete from public.docs where collection in ('loginThrottle', 'loginChallenges') and coalesce((data->>'reset')::numeric, (data->>'exp')::numeric, 0) < ${s - 864e5}`;
      } catch {
      }
    return o;
  }
  async function Ba(e, t, a) {
    if (!await Zf(e, t, a)) throw new L("resource-exhausted", "\u0985\u09A8\u09C7\u0995\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964 \u0995\u09BF\u099B\u09C1\u0995\u09CD\u09B7\u09A3 \u09AA\u09B0\u09C7 \u0986\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09C1\u09A8\u0964");
  }
  var iu = () => String(Se.env.SUPABASE_URL || "").replace(/\/+$/, "");
  async function Mn(e, t, { admin: a = !1, ip: n = "" } = {}) {
    let s = a ? Se.env.SUPABASE_SERVICE_ROLE_KEY : Se.env.SUPABASE_ANON_KEY || Se.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!iu() || !s) throw new L("failed-precondition", "\u09B8\u09BE\u09B0\u09CD\u09AD\u09BE\u09B0\u09C7\u09B0 \u09B2\u0997\u0987\u09A8 \u09B8\u09C7\u099F\u09BF\u0982 \u09AC\u09BE\u0995\u09BF (SUPABASE_SERVICE_ROLE_KEY)\u0964");
    let o = { apikey: s, "content-type": "application/json" };
    a && (o.authorization = "Bearer " + s), n && (o["x-forwarded-for"] = n);
    let i;
    try {
      i = await Se.fetch(iu() + e, { method: "POST", headers: o, body: JSON.stringify(t), signal: AbortSignal.timeout(1e4) });
    } catch {
      throw new L("unavailable", "\u09B2\u0997\u0987\u09A8 \u09B8\u09BE\u09B0\u09CD\u09AD\u09BE\u09B0\u09C7 \u09AA\u09CC\u0981\u099B\u09BE\u09A8\u09CB \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964 \u0986\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09C1\u09A8\u0964");
    }
    let r = null;
    try {
      r = await i.json();
    } catch {
      r = null;
    }
    return { ok: i.ok, status: i.status, j: r || {} };
  }
  var cu = (e) => ({ access_token: e.access_token, refresh_token: e.refresh_token, expires_in: e.expires_in, expires_at: e.expires_at, token_type: e.token_type || "bearer", user: e.user || null });
  async function xa(e) {
    return (await Se.sql`select id, email, banned_until, email_confirmed_at, raw_app_meta_data from auth.users where id = ${e}::uuid`)[0] || null;
  }
  async function Xf(e) {
    return (await Se.sql`select id, email from auth.users where lower(email) = lower(${e}) limit 1`)[0] || null;
  }
  async function du(e, t) {
    let a = t && t.raw_app_meta_data || {}, n = (await Y.doc(`users/${e}`).get()).data() || {};
    if (a.admin === !0 || su.includes(a.role) || su.includes(n.role) || n.role === "admin")
      throw new L("permission-denied", "\u09B8\u09CD\u099F\u09BE\u09AB \u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F \u09B6\u09C1\u09A7\u09C1 \u0987\u09AE\u09C7\u0987\u09B2 \u0993 \u09AA\u09BE\u09B8\u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u09A1 \u09A6\u09BF\u09AF\u09BC\u09C7 \u09B2\u0997\u0987\u09A8 \u0995\u09B0\u09AC\u09C7\u0964");
    if (n.status && n.status !== "active") throw new L("permission-denied", "\u098F\u0987 \u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F\u099F\u09BF \u09AC\u09A8\u09CD\u09A7 \u0995\u09B0\u09BE \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964");
    return n;
  }
  async function Li(e) {
    let t = await xa(e);
    if (!t) throw new L("not-found", "\u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F \u09AA\u09BE\u0993\u09AF\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964");
    if (t.banned_until && new Date(t.banned_until) > /* @__PURE__ */ new Date()) throw new L("permission-denied", "\u098F\u0987 \u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F\u099F\u09BF \u09AC\u09A8\u09CD\u09A7 \u0995\u09B0\u09BE \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964");
    await du(e, t);
    let a = await Mn("/auth/v1/admin/generate_link", { type: "magiclink", email: t.email }, { admin: !0 }), n = a.j.hashed_token || a.j.properties && a.j.properties.hashed_token;
    if (!a.ok || !n)
      throw console.error("[v54] generate_link", a.status, JSON.stringify(a.j).slice(0, 200)), new L("internal", "\u09B2\u0997\u0987\u09A8 \u09A4\u09C8\u09B0\u09BF \u0995\u09B0\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964 \u098F\u0995\u099F\u09C1 \u09AA\u09B0\u09C7 \u0986\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09C1\u09A8\u0964");
    let s = await Mn("/auth/v1/verify", { type: "magiclink", token_hash: n });
    if ((!s.ok || !s.j.access_token) && (s = await Mn("/auth/v1/verify", { type: "email", token_hash: n })), !s.ok || !s.j.access_token)
      throw console.error("[v54] verify", s.status, JSON.stringify(s.j).slice(0, 200)), new L("internal", "\u09B2\u0997\u0987\u09A8 \u09A4\u09C8\u09B0\u09BF \u0995\u09B0\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964 \u098F\u0995\u099F\u09C1 \u09AA\u09B0\u09C7 \u0986\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09C1\u09A8\u0964");
    return cu(s.j);
  }
  async function uu(e, t, a) {
    let n = await Mn("/auth/v1/admin/users", { email: e, password: t, email_confirm: !0, user_metadata: { displayName: a || "" } }, { admin: !0 });
    if (n.ok && n.j.id) return n.j.id;
    if (n.status === 422 || /already/i.test(JSON.stringify(n.j))) {
      let s = await Xf(e);
      if (s) return s.id;
    }
    throw console.error("[v54] create user", n.status, JSON.stringify(n.j).slice(0, 200)), new L("internal", "\u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F \u0996\u09CB\u09B2\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964 \u098F\u0995\u099F\u09C1 \u09AA\u09B0\u09C7 \u0986\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09C1\u09A8\u0964");
  }
  async function Ui(e) {
    let t = J.authUid(e), a = await xa(t);
    if (!a) throw new L("not-found", "\u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F \u09AA\u09BE\u0993\u09AF\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964");
    if (await du(t, a), !a.email_confirmed_at && !Ys(a.email)) throw new L("failed-precondition", "\u0986\u0997\u09C7 \u0987\u09AE\u09C7\u0987\u09B2 \u09AD\u09C7\u09B0\u09BF\u09AB\u09BE\u0987 \u0995\u09B0\u09C1\u09A8, \u09A4\u09BE\u09B0\u09AA\u09B0 \u098F\u099F\u09BE \u099A\u09BE\u09B2\u09C1 \u0995\u09B0\u09C1\u09A8\u0964");
    return { uid: t, au: a };
  }
  var Pi = () => ({ id: String(Se.env.TELEGRAM_LOGIN_CLIENT_ID || "").trim(), secret: String(Se.env.TELEGRAM_LOGIN_CLIENT_SECRET || "").trim() }), Qf = () => Se.env.TELEGRAM_LOGIN_AUTH_URL || "https://oauth.telegram.org/auth", ep = () => Se.env.TELEGRAM_LOGIN_TOKEN_URL || "https://oauth.telegram.org/token";
  qe.loginMethods = Qe({ region: et }, async () => {
    let e = Pi();
    return { phone: !0, passkey: !0, telegram: e.id && e.secret ? { clientId: e.id, authUrl: Qf() } : null };
  });
  qe.phoneSignup = Qe({ region: et }, async (e) => {
    let t = e.data || {}, a = Ln(e), n = Un(t.phone);
    if (!n) throw J.bad("\u09B8\u09A0\u09BF\u0995 \u09AE\u09CB\u09AC\u09BE\u0987\u09B2 \u09A8\u09AE\u09CD\u09AC\u09B0 \u09A6\u09BF\u09A8 (\u09E6\u09E7 \u09A6\u09BF\u09AF\u09BC\u09C7 \u09E7\u09E7 \u09A1\u09BF\u099C\u09BF\u099F)\u0964");
    let s = typeof t.password == "string" ? t.password : "";
    if (s.length < 6 || s.length > 72) throw J.bad("\u09AA\u09BE\u09B8\u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u09A1 \u0995\u09AE\u09AA\u0995\u09CD\u09B7\u09C7 \u09EC \u0985\u0995\u09CD\u09B7\u09B0\u0964");
    let o = J.str(t.name, { min: 2, max: 60, label: "Name" }), i = J.str(t.username, { min: 3, max: 20, label: "Username", pattern: /^[A-Za-z0-9_]+$/ }).toLowerCase(), r = typeof t.referralCode == "string" ? t.referralCode.trim().toUpperCase() : "";
    if (await Ba("su:" + a, 5, 36e5), (await Y.doc(`usernames/${i}`).get()).exists) throw new L("already-exists", "\u098F\u0987 \u0987\u0989\u099C\u09BE\u09B0\u09A8\u09C7\u09AE \u0986\u0997\u09C7\u0987 \u09A8\u09C7\u0993\u09AF\u09BC\u09BE \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964 \u0985\u09A8\u09CD\u09AF \u098F\u0995\u099F\u09BE \u09A6\u09BF\u09A8\u0964");
    if (r && !(await Y.doc(`referralCodes/${r}`).get()).exists) throw J.bad("\u09B0\u09C7\u09AB\u09BE\u09B0\u09C7\u09B2 \u0995\u09CB\u09A1 \u09AA\u09BE\u0993\u09AF\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964");
    let c = Y.doc(`loginPhones/${n}`);
    try {
      await c.create({ uid: "", pending: !0, at: Date.now() });
    } catch {
      let l = (await c.get()).data() || {};
      if (!(l.pending && l.at < Date.now() - 12e4)) throw new L("already-exists", "\u098F\u0987 \u09A8\u09AE\u09CD\u09AC\u09B0 \u09A6\u09BF\u09AF\u09BC\u09C7 \u0986\u0997\u09C7\u0987 \u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F \u0996\u09CB\u09B2\u09BE \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964 \u09B2\u0997\u0987\u09A8 \u0995\u09B0\u09C1\u09A8\u0964");
      await c.set({ uid: "", pending: !0, at: Date.now() });
    }
    let d = "p" + On.randomBytes(8).toString("hex") + ru, u;
    try {
      u = await uu(d, s, o);
    } catch (m) {
      throw await c.delete().catch(() => {
      }), m;
    }
    return await c.set({ uid: u, at: Date.now() }), { alias: d };
  });
  qe.phoneLogin = Qe({ region: et }, async (e) => {
    let t = e.data || {}, a = Ln(e), n = Un(t.phone), s = typeof t.password == "string" ? t.password : "";
    if (!n || !s) throw J.bad(ou);
    await Ba("pl:" + a, 30, 6e5), await Ba("pp:" + n, 12, 9e5);
    let o = /* @__PURE__ */ new Set(), i = (await Y.doc(`loginPhones/${n}`).get()).data();
    i && i.uid && o.add(i.uid), (await Se.sql`select id from public.docs where collection = 'users' and right(regexp_replace(coalesce(data->>'phone', ''), '[^0-9]', '', 'g'), 10) = ${n.slice(1)} limit 5`).forEach((d) => o.add(d.id));
    let c = [];
    for (let d of [...o].slice(0, 5)) {
      let u = await xa(d).catch(() => null);
      if (!u || !u.email) continue;
      if (Ys(u.email)) {
        zs(u.email) && c.push(u.email);
        continue;
      }
      let m = await Mn("/auth/v1/token?grant_type=password", { email: u.email, password: s }, { ip: a });
      if (m.ok && m.j.access_token) return { session: cu(m.j) };
      if (m.j && /not.?confirmed/i.test(m.j.error_code || m.j.msg || "")) throw new L("failed-precondition", "\u0986\u0997\u09C7 \u0987\u09AE\u09C7\u0987\u09B2 \u09AD\u09C7\u09B0\u09BF\u09AB\u09BE\u0987 \u0995\u09B0\u09C1\u09A8 (\u0987\u09AE\u09C7\u0987\u09B2\u09C7 \u09AA\u09BE\u09A0\u09BE\u09A8\u09CB \u09B2\u09BF\u0982\u0995\u09C7 \u099A\u09BE\u09AA \u09A6\u09BF\u09A8), \u09A4\u09BE\u09B0\u09AA\u09B0 \u09B2\u0997\u0987\u09A8 \u0995\u09B0\u09C1\u09A8\u0964");
    }
    if (c.length) return { aliases: c };
    throw J.bad(ou);
  });
  function tp() {
    let e = /* @__PURE__ */ new Set();
    for (let t of [Se.env.SITE_URL, ...String(Se.env.ALLOWED_ORIGIN || "").split(","), Se.env.LOGIN_RP_ID]) {
      let a = String(t || "").trim();
      if (!(!a || a === "*"))
        try {
          e.add(new URL(/^https?:\/\//i.test(a) ? a : "https://" + a).hostname.toLowerCase());
        } catch {
        }
    }
    return e;
  }
  var lu = (e) => {
    let t = tp();
    return !t.size || t.has(String(e || "").toLowerCase());
  }, mu = (e) => e.protocol === "https:" || e.protocol === "http:" && ["localhost", "127.0.0.1"].includes(e.hostname);
  function ap(e) {
    try {
      return JSON.parse(Buffer.from(String(e).split(".")[1], "base64url").toString("utf8"));
    } catch {
      return null;
    }
  }
  qe.tgLogin = Qe({ region: et }, async (e) => {
    let t = Pi();
    if (!t.id || !t.secret) throw new L("failed-precondition", "\u099F\u09C7\u09B2\u09BF\u0997\u09CD\u09B0\u09BE\u09AE \u09B2\u0997\u0987\u09A8 \u098F\u0996\u09A8\u09CB \u099A\u09BE\u09B2\u09C1 \u09B9\u09AF\u09BC\u09A8\u09BF\u0964");
    let a = e.data || {}, n = Ln(e), s = J.str(a.code, { min: 4, max: 1024, label: "Code" }), o = J.str(a.verifier, { min: 43, max: 128, label: "Verifier", pattern: /^[A-Za-z0-9._~-]+$/ }), i;
    try {
      i = new URL(String(a.redirectUri || ""));
    } catch {
      throw J.bad("Bad address.");
    }
    if (!mu(i) || !lu(i.hostname)) throw J.bad("Bad address.");
    await Ba("tg:" + n, 30, 6e5);
    let r = !!a.link && !!e.auth, c = r ? await Ui(e) : null, d = new URLSearchParams({ grant_type: "authorization_code", code: s, redirect_uri: i.href, client_id: t.id, code_verifier: o }), u, m = null;
    try {
      u = await Se.fetch(ep(), { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded", authorization: "Basic " + Buffer.from(t.id + ":" + t.secret).toString("base64") }, body: d.toString(), signal: AbortSignal.timeout(1e4) }), m = await u.json().catch(() => null);
    } catch {
      throw new L("unavailable", "\u099F\u09C7\u09B2\u09BF\u0997\u09CD\u09B0\u09BE\u09AE\u09C7 \u09AA\u09CC\u0981\u099B\u09BE\u09A8\u09CB \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964 \u0986\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09C1\u09A8\u0964");
    }
    if (!u.ok || !m || !m.id_token)
      throw console.error("[v54] tg token", u.status, JSON.stringify(m || {}).slice(0, 200)), new L("permission-denied", "\u099F\u09C7\u09B2\u09BF\u0997\u09CD\u09B0\u09BE\u09AE \u09A5\u09C7\u0995\u09C7 \u09B2\u0997\u0987\u09A8 \u09A8\u09BF\u09B6\u09CD\u099A\u09BF\u09A4 \u09B9\u09AF\u09BC\u09A8\u09BF\u0964 \u0986\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09C1\u09A8\u0964");
    let l = ap(m.id_token) || {}, f = Array.isArray(l.aud) ? l.aud.map(String) : [String(l.aud)];
    if (l.iss !== "https://oauth.telegram.org" || !f.includes(t.id) || !(Number(l.exp) * 1e3 > Date.now() - 6e4)) throw new L("permission-denied", "\u099F\u09C7\u09B2\u09BF\u0997\u09CD\u09B0\u09BE\u09AE \u09A5\u09C7\u0995\u09C7 \u09B2\u0997\u0987\u09A8 \u09A8\u09BF\u09B6\u09CD\u099A\u09BF\u09A4 \u09B9\u09AF\u09BC\u09A8\u09BF\u0964 \u0986\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09C1\u09A8\u0964");
    let p = String(l.id || l.sub || "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 64);
    if (!p) throw new L("permission-denied", "\u099F\u09C7\u09B2\u09BF\u0997\u09CD\u09B0\u09BE\u09AE \u09A5\u09C7\u0995\u09C7 \u09B2\u0997\u0987\u09A8 \u09A8\u09BF\u09B6\u09CD\u099A\u09BF\u09A4 \u09B9\u09AF\u09BC\u09A8\u09BF\u0964");
    let w = String(l.name || [l.given_name, l.family_name].filter(Boolean).join(" ") || l.preferred_username || "Telegram").slice(0, 60), h = String(l.preferred_username || "").replace(/[^A-Za-z0-9_]/g, "").slice(0, 40), y = Y.doc(`loginTelegram/${p}`), S = (await y.get()).data(), k = { key: p, username: h, name: w, linkedAt: Jf.serverTimestamp() };
    if (r) {
      if (S && S.uid && S.uid !== c.uid) throw new L("already-exists", "\u098F\u0987 \u099F\u09C7\u09B2\u09BF\u0997\u09CD\u09B0\u09BE\u09AE \u0985\u09A8\u09CD\u09AF \u098F\u0995\u099F\u09BE \u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F\u09C7 \u09AF\u09C1\u0995\u09CD\u09A4 \u0986\u099B\u09C7\u0964");
      let U = (await Y.doc(`users/${c.uid}`).get()).data() || {};
      return U.telegram && U.telegram.key && U.telegram.key !== p && await Y.doc(`loginTelegram/${U.telegram.key}`).delete().catch(() => {
      }), await y.set({ uid: c.uid, at: Date.now() }), await Y.doc(`users/${c.uid}`).set({ telegram: k }, { merge: !0 }), { linked: !0, username: h, name: w };
    }
    let g = S && S.uid, b = !1;
    g && !await xa(g) && (g = null), g || (g = await uu("tg" + p.toLowerCase() + Ri, On.randomBytes(24).toString("base64url"), w), await y.set({ uid: g, at: Date.now() }), b = !0);
    let A = await Li(g), $ = (await Y.doc(`users/${g}`).get()).data();
    return $ || await Io().ensureUserDoc(g, "tg" + p.toLowerCase() + Ri, w), await Y.doc(`users/${g}`).set({ telegram: k }, { merge: !0 }), { session: A, isNew: b || !$ || !$.profileComplete, name: w, phone: Un(l.phone_number) };
  });
  qe.tgUnlink = Qe({ region: et }, async (e) => {
    let t = J.authUid(e), a = await xa(t);
    if (a && Vs(a.email)) throw new L("failed-precondition", "\u098F\u0987 \u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F \u099F\u09C7\u09B2\u09BF\u0997\u09CD\u09B0\u09BE\u09AE \u09A6\u09BF\u09AF\u09BC\u09C7\u0987 \u0996\u09CB\u09B2\u09BE, \u09A4\u09BE\u0987 \u099F\u09C7\u09B2\u09BF\u0997\u09CD\u09B0\u09BE\u09AE \u09B8\u09B0\u09BE\u09A8\u09CB \u09AF\u09BE\u09AC\u09C7 \u09A8\u09BE\u0964");
    let n = (await Y.doc(`users/${t}`).get()).data() || {};
    return n.telegram && n.telegram.key && await Y.doc(`loginTelegram/${n.telegram.key}`).delete().catch(() => {
    }), await Y.doc(`users/${t}`).set({ telegram: null }, { merge: !0 }), { ok: !0 };
  });
  function fu(e) {
    return typeof e == "string" && /^[a-z0-9.-]{1,253}$/i.test(e) && !/^\d+\.\d+\.\d+\.\d+$/.test(e) && lu(e);
  }
  function pu(e) {
    let t = Rn(e), a;
    try {
      a = JSON.parse(t.toString("utf8"));
    } catch {
      throw J.bad("Bad data.");
    }
    return { raw: t, cd: a };
  }
  async function wu(e, t) {
    let a = typeof e.challenge == "string" && /^[A-Za-z0-9_-]{30,90}$/.test(e.challenge) ? e.challenge : "";
    if (!a) throw new L("permission-denied", "\u09AF\u09BE\u099A\u09BE\u0987 \u09AC\u09CD\u09AF\u09B0\u09CD\u09A5\u0964 \u0986\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09C1\u09A8\u0964");
    let n = Y.doc(`loginChallenges/${a}`), s = await Y.runTransaction(async (o) => {
      let i = await o.get(n);
      return i.exists ? (o.delete(n), i.data()) : null;
    });
    if (!s || s.kind !== t || !(s.exp > Date.now())) throw new L("permission-denied", "\u09B8\u09AE\u09AF\u09BC \u09B6\u09C7\u09B7 \u09B9\u09AF\u09BC\u09C7 \u0997\u09C7\u099B\u09C7\u0964 \u0986\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09C1\u09A8\u0964");
    return s;
  }
  function hu(e, t) {
    let a;
    try {
      a = new URL(String(e));
    } catch {
      return !1;
    }
    return mu(a) && (a.hostname === t || a.hostname.endsWith("." + t));
  }
  function gu(e, t) {
    let a = 0;
    if (e[a++] !== 48) throw new Error("sig");
    let n = e[a++];
    n & 128 && (a += n & 127);
    let s = new Uint8Array(2 * t);
    for (let o = 0; o < 2; o++) {
      if (e[a++] !== 2) throw new Error("sig");
      let i = e[a++], r = e.subarray(a, a + i);
      for (a += i; r.length > t && r[0] === 0; ) r = r.subarray(1);
      if (r.length > t) throw new Error("sig");
      s.set(r, o * t + (t - r.length));
    }
    return s;
  }
  async function yu(e, t) {
    let a = globalThis.crypto.subtle;
    if (e === -7) return a.importKey("spki", t, { name: "ECDSA", namedCurve: "P-256" }, !1, ["verify"]);
    if (e === -257) return a.importKey("spki", t, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, !1, ["verify"]);
    throw J.bad("\u098F\u0987 \u09AB\u09CB\u09A8\u09C7\u09B0 \u09AB\u09BF\u0999\u09CD\u0997\u09BE\u09B0\u09AA\u09CD\u09B0\u09BF\u09A8\u09CD\u099F \u09A7\u09B0\u09A8 \u099A\u09B2\u09C7 \u09A8\u09BE\u0964");
  }
  async function np(e, t, a, n) {
    let s = await yu(e, t);
    return e === -7 ? globalThis.crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, s, gu(n, 32), a) : globalThis.crypto.subtle.verify("RSASSA-PKCS1-v1_5", s, n, a);
  }
  async function Bi(e) {
    return (await Y.collection("passkeys").where("uid", "==", e).get()).docs.map((t) => ({ id: t.id, ...t.data() }));
  }
  qe.pkRegBegin = Qe({ region: et }, async (e) => {
    let { uid: t, au: a } = await Ui(e), n = e.data || {}, s = String(n.rpId || "").toLowerCase();
    if (!fu(s)) throw J.bad("\u098F\u0987 \u09A0\u09BF\u0995\u09BE\u09A8\u09BE\u09AF\u09BC \u09AB\u09BF\u0999\u09CD\u0997\u09BE\u09B0\u09AA\u09CD\u09B0\u09BF\u09A8\u09CD\u099F \u099A\u09BE\u09B2\u09C1 \u0995\u09B0\u09BE \u09AF\u09BE\u09AC\u09C7 \u09A8\u09BE\u0964");
    let o = await Bi(t);
    if (o.length >= 10) throw J.bad("\u09B8\u09B0\u09CD\u09AC\u09CB\u099A\u09CD\u099A \u09E7\u09E6\u099F\u09BE \u09A1\u09BF\u09AD\u09BE\u0987\u09B8 \u09AF\u09CB\u0997 \u0995\u09B0\u09BE \u09AF\u09BE\u09AF\u09BC\u0964 \u09AA\u09C1\u09B0\u09A8\u09CB \u098F\u0995\u099F\u09BE \u09B8\u09B0\u09BE\u09A8\u0964");
    let i = (await Y.doc(`users/${t}`).get()).data() || {}, r = Ws(On.randomBytes(32));
    await Y.doc(`loginChallenges/${r}`).set({ kind: "reg", uid: t, rpId: s, exp: Date.now() + 3e5 });
    let c = i.username || i.phone || (Ys(a.email) ? "deembd" : a.email) || "deembd";
    return { challenge: r, rpId: s, user: { id: Ws(Buffer.from(t)), name: String(c).slice(0, 60), displayName: String(i.name || c).slice(0, 60) }, exclude: o.map((d) => d.cid) };
  });
  qe.pkRegFinish = Qe({ region: et }, async (e) => {
    let { uid: t } = await Ui(e), a = e.data || {}, { cd: n } = pu(a.clientDataJSON);
    if (n.type !== "webauthn.create") throw new L("permission-denied", "\u09AF\u09BE\u099A\u09BE\u0987 \u09AC\u09CD\u09AF\u09B0\u09CD\u09A5\u0964");
    let s = await wu(n, "reg");
    if (s.uid !== t || !hu(n.origin, s.rpId)) throw new L("permission-denied", "\u09AF\u09BE\u099A\u09BE\u0987 \u09AC\u09CD\u09AF\u09B0\u09CD\u09A5\u0964");
    let o = typeof a.id == "string" && /^[A-Za-z0-9_-]{16,1400}$/.test(a.id) ? a.id : "";
    if (!o) throw J.bad("Bad data.");
    let i = Number(a.alg), r = Rn(a.publicKey);
    try {
      await yu(i, r);
    } catch (u) {
      throw u instanceof L ? u : J.bad("\u098F\u0987 \u09AB\u09CB\u09A8\u09C7\u09B0 \u09AB\u09BF\u0999\u09CD\u0997\u09BE\u09B0\u09AA\u09CD\u09B0\u09BF\u09A8\u09CD\u099F \u09A7\u09B0\u09A8 \u099A\u09B2\u09C7 \u09A8\u09BE\u0964");
    }
    let c = Y.doc(`passkeys/${Oi(o).slice(0, 40)}`);
    if ((await c.get()).exists) throw new L("already-exists", "\u098F\u0987 \u09A1\u09BF\u09AD\u09BE\u0987\u09B8 \u0986\u0997\u09C7\u0987 \u09AF\u09CB\u0997 \u0995\u09B0\u09BE \u0986\u099B\u09C7\u0964");
    let d = String(a.name || "\u09AB\u09CB\u09A8").replace(/[<>]/g, "").slice(0, 40);
    return await c.set({ uid: t, cid: o, spki: Ws(r), alg: i, rpId: s.rpId, name: d, signCount: 0, createdAt: Date.now(), lastUsedAt: null }), { ok: !0, id: c.id };
  });
  qe.pkLoginBegin = Qe({ region: et }, async (e) => {
    let t = e.data || {}, a = String(t.rpId || "").toLowerCase();
    if (!fu(a)) throw J.bad("\u098F\u0987 \u09A0\u09BF\u0995\u09BE\u09A8\u09BE\u09AF\u09BC \u09AB\u09BF\u0999\u09CD\u0997\u09BE\u09B0\u09AA\u09CD\u09B0\u09BF\u09A8\u09CD\u099F \u09B2\u0997\u0987\u09A8 \u099A\u09B2\u09AC\u09C7 \u09A8\u09BE\u0964");
    await Ba("pk:" + Ln(e), 40, 6e5);
    let n = Ws(On.randomBytes(32));
    return await Y.doc(`loginChallenges/${n}`).set({ kind: "login", rpId: a, exp: Date.now() + 18e4 }), { challenge: n, rpId: a };
  });
  qe.pkLogin = Qe({ region: et }, async (e) => {
    let t = e.data || {};
    await Ba("pk:" + Ln(e), 40, 6e5);
    let { raw: a, cd: n } = pu(t.clientDataJSON);
    if (n.type !== "webauthn.get") throw new L("permission-denied", "\u09AF\u09BE\u099A\u09BE\u0987 \u09AC\u09CD\u09AF\u09B0\u09CD\u09A5\u0964");
    let s = await wu(n, "login"), o = typeof t.id == "string" && /^[A-Za-z0-9_-]{16,1400}$/.test(t.id) ? t.id : "", i = Y.doc(`passkeys/${Oi(o || "-").slice(0, 40)}`), r = await i.get();
    if (!o || !r.exists) throw new L("not-found", "\u098F\u0987 \u09AB\u09BF\u0999\u09CD\u0997\u09BE\u09B0\u09AA\u09CD\u09B0\u09BF\u09A8\u09CD\u099F \u0995\u09CB\u09A8\u09CB \u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F\u09C7 \u09AF\u09C1\u0995\u09CD\u09A4 \u09A8\u09C7\u0987\u0964 \u09AA\u09BE\u09B8\u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u09A1 \u09A6\u09BF\u09AF\u09BC\u09C7 \u09B2\u0997\u0987\u09A8 \u0995\u09B0\u09C7 \u0986\u09AC\u09BE\u09B0 \u099A\u09BE\u09B2\u09C1 \u0995\u09B0\u09C1\u09A8\u0964");
    let c = r.data();
    if (c.cid !== o || c.rpId !== s.rpId || !hu(n.origin, c.rpId)) throw new L("permission-denied", "\u09AF\u09BE\u099A\u09BE\u0987 \u09AC\u09CD\u09AF\u09B0\u09CD\u09A5\u0964");
    let d = Rn(t.authenticatorData), u = Rn(t.signature);
    if (d.length < 37 || !d.subarray(0, 32).equals(Mi(c.rpId))) throw new L("permission-denied", "\u09AF\u09BE\u099A\u09BE\u0987 \u09AC\u09CD\u09AF\u09B0\u09CD\u09A5\u0964");
    let m = d[32];
    if (!(m & 1) || !(m & 4)) throw new L("permission-denied", "\u09AB\u09BF\u0999\u09CD\u0997\u09BE\u09B0\u09AA\u09CD\u09B0\u09BF\u09A8\u09CD\u099F \u09AC\u09BE \u09B8\u09CD\u0995\u09CD\u09B0\u09BF\u09A8 \u09B2\u0995 \u09A6\u09BF\u09AF\u09BC\u09C7 \u09A8\u09BF\u09B6\u09CD\u099A\u09BF\u09A4 \u0995\u09B0\u09C1\u09A8\u0964");
    let l = d.readUInt32BE(33), f = !1;
    try {
      f = await np(c.alg, Rn(c.spki), Buffer.concat([d, Mi(a)]), u);
    } catch {
      f = !1;
    }
    if (!f) throw new L("permission-denied", "\u09AF\u09BE\u099A\u09BE\u0987 \u09AC\u09CD\u09AF\u09B0\u09CD\u09A5\u0964");
    if ((l > 0 || c.signCount > 0) && l <= c.signCount) throw new L("permission-denied", "\u098F\u0987 \u09AB\u09BF\u0999\u09CD\u0997\u09BE\u09B0\u09AA\u09CD\u09B0\u09BF\u09A8\u09CD\u099F \u0995\u09AA\u09BF \u0995\u09B0\u09BE \u09AE\u09A8\u09C7 \u09B9\u099A\u09CD\u099B\u09C7\u0964 \u09AA\u09BE\u09B8\u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u09A1 \u09A6\u09BF\u09AF\u09BC\u09C7 \u09B2\u0997\u0987\u09A8 \u0995\u09B0\u09C1\u09A8\u0964");
    let p = await Li(c.uid);
    return await i.set({ signCount: l, lastUsedAt: Date.now() }, { merge: !0 }), { session: p };
  });
  qe.pkList = Qe({ region: et }, async (e) => {
    let t = J.authUid(e);
    return { items: (await Bi(t)).map((a) => ({ id: a.id, name: a.name, createdAt: a.createdAt, lastUsedAt: a.lastUsedAt })).sort((a, n) => n.createdAt - a.createdAt) };
  });
  qe.pkDelete = Qe({ region: et }, async (e) => {
    let t = J.authUid(e), a = String((e.data || {}).id || "");
    if (!/^[0-9a-f]{40}$/.test(a)) throw J.bad("Bad id.");
    let n = Y.doc(`passkeys/${a}`), s = await n.get();
    if (!s.exists || s.data().uid !== t) throw new L("not-found", "\u09AA\u09BE\u0993\u09AF\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964");
    return await n.delete(), { ok: !0 };
  });
  qe.myLogins = Qe({ region: et }, async (e) => {
    let t = J.authUid(e), a = await xa(t), n = (await Y.doc(`users/${t}`).get()).data() || {}, s = Pi();
    return {
      via: a && zs(a.email) ? "phone" : a && Vs(a.email) ? "telegram" : "email",
      phone: Un(n.phone),
      telegram: n.telegram ? { username: n.telegram.username || "", name: n.telegram.name || "" } : null,
      telegramOn: !!(s.id && s.secret),
      passkeys: (await Bi(t)).length
    };
  });
  qe.__v54 = { bdPhone: Un, hiddenMail: Ys, isPhoneMail: zs, isTgMail: Vs, derToRaw: gu, issueSession: Li };
});

// src/index.js
var vo = E((Le) => {
  "use strict";
  Object.assign(
    Le,
    Io(),
    mc(),
    wc(),
    Ac(),
    Tc(),
    $c(),
    di(),
    md(),
    yd(),
    kd(),
    Td(),
    Sa(),
    Id(),
    Ao(),
    Ti(),
    Ps(),
    Mt(),
    Ya(),
    fo(),
    Xd(),
    nu(),
    bi(),
    bu()
  );
  delete Le.ensureUserDoc;
  delete Le.LOBBY;
  delete Le.forceLogoutOne;
  delete Le.helpers;
  delete Le.__net;
  delete Le.__archive;
  delete Le.__books;
  delete Le.__ctl;
  delete Le.__tga;
  delete Le.__faq;
  delete Le.__v43;
  delete Le.__v50;
  delete Le.__v54;
});

// supa/handler.js
var vu = E((dw, Tu) => {
  "use strict";
  var Q = _t(), { HttpsError: ji } = z(), sp = {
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
  }, op = (e) => String(e).toUpperCase().replace(/-/g, "_"), ip = null, ja = () => ip ||= vo();
  function _u(e) {
    return {
      "access-control-allow-origin": Q.env.ALLOWED_ORIGIN || "*",
      "access-control-allow-headers": "authorization, apikey, content-type, x-client-info, x-supabase-api-version",
      "access-control-allow-methods": "POST, GET, OPTIONS",
      "access-control-max-age": "86400",
      vary: "origin",
      ...e
    };
  }
  var Ve = (e, t, a) => ({ status: e, headers: _u({ "content-type": "application/json", "cache-control": "no-store", ...a || {} }), body: JSON.stringify(t) }), rp = (e) => e instanceof ji || e && e.name === "HttpsError" ? Ve(sp[e.code] || 500, { error: { status: op(e.code), code: e.code, message: e.message, details: e.details === void 0 ? null : e.details } }) : (console.error("unhandled", e && e.stack || e), Ve(500, { error: { status: "INTERNAL", code: "internal", message: "Something went wrong on the server. Please try again.", details: null } }));
  function cp(e) {
    try {
      let t = String(e).split(".");
      return t.length !== 3 ? {} : JSON.parse(Buffer.from(t[1].replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8")) || {};
    } catch {
      return {};
    }
  }
  var Js = Q.tokenCache = /* @__PURE__ */ new Map();
  Q.checkToken = (e) => Au(e);
  async function Au(e) {
    if (Q.verifyToken) return Q.verifyToken(e);
    let t = Js.get(e);
    if (t && t.exp > Date.now()) return t.user;
    let a = String(Q.env.SUPABASE_URL || "").replace(/\/$/, "") + "/auth/v1/user", n = await Q.fetch(a, { headers: { apikey: Q.env.SUPABASE_ANON_KEY || Q.env.SUPABASE_SERVICE_ROLE_KEY || "", authorization: "Bearer " + e } });
    if (!n.ok) return null;
    let s = await n.json();
    if (!s || !s.id) return null;
    let o = cp(e), i = {
      uid: s.id,
      email: s.email || "",
      confirmed: !!s.email_confirmed_at,
      app: s.app_metadata || {},
      lastSignIn: s.last_sign_in_at,
      sid: o.session_id || "",
      amr: Array.isArray(o.amr) ? o.amr.map((r) => r && r.method || String(r)) : [],
      iat: Number(o.iat) || 0
    };
    return Js.set(e, { user: i, exp: Date.now() + (Number(Q.env.TOKEN_CACHE_MS) >= 0 && Q.env.TOKEN_CACHE_MS !== void 0 && Q.env.TOKEN_CACHE_MS !== "" ? Number(Q.env.TOKEN_CACHE_MS) : 3e3) }), Js.size > 500 && Js.clear(), i;
  }
  var dp = (e) => e && {
    uid: e.uid,
    token: { uid: e.uid, email: e.email, email_verified: e.confirmed || !Q.requireVerified(), admin: e.app.admin === !0, role: e.app.role || null, lim: Array.isArray(e.app.lim) ? e.app.lim : null, session_id: e.sid || "", amr: e.amr || [], iat: e.iat || 0, auth_time: e.lastSignIn ? Math.floor(Date.parse(e.lastSignIn) / 1e3) : void 0 }
  }, Zs = (e) => e == null ? Buffer.alloc(0) : Buffer.from(e), ku = (e) => {
    let t = {};
    for (let [a, n] of Object.entries(e || {})) t[String(a).toLowerCase()] = n;
    return t;
  }, xi = (e, t) => {
    if (e = String(e || ""), t = String(t || ""), !e || !t || e.length !== t.length) return !1;
    let a = 0;
    for (let n = 0; n < e.length; n++) a |= e.charCodeAt(n) ^ t.charCodeAt(n);
    return a === 0;
  }, Xs = Q.rateLimit = Q.rateLimit || /* @__PURE__ */ new Map(), up = /* @__PURE__ */ new Set(["submitDeposit", "depositPick", "requestWithdraw", "supportSend", "claimBonus", "claimCheckin", "completeRegistration", "wdCardChange", "wdCardDelete", "wdCardDefault", "buyLotteryTickets", "claimRefMilestone", "myOldHistory", "revokeMySessions", "adEvent", "staffCodeVerify"]);
  function lp(e, t) {
    let a = up.has(t), n = Number(a ? Q.env.RATE_STRICT || 40 : Q.env.RATE_ALL || 900);
    if (!(n > 0) || !e) return !1;
    let s = Date.now(), o = e + "|" + (a ? t : "*"), i = Xs.get(o);
    return (!i || s - i.t > 6e4) && (i = { t: s, n: 0 }, Xs.set(o, i)), Xs.size > 2e4 && Xs.clear(), ++i.n > n ? (i.n === n + 1 && console.warn("rate-limited", o), !0) : !1;
  }
  async function mp(e) {
    let t = ku(e.headers), a = String(e.method || "GET").toUpperCase();
    if (a === "OPTIONS") return { status: 204, headers: _u(), body: "" };
    let s = new URL(e.url, "http://x").pathname, o = s.indexOf("/api/");
    o >= 0 ? s = s.slice(o + 4) : s.endsWith("/api") && (s = "/"), s = s.replace(/\/+$/, "") || "/";
    try {
      if (s === "/health") return Ve(200, { ok: !0, time: Date.now() });
      if (s === "/agw" || s.startsWith("/agw/")) {
        let p = ja().agCallback, w = { status: 200, headers: {}, body: "" }, h = { status(y) {
          return w.status = y, h;
        }, set(y) {
          return Object.assign(w.headers, y), h;
        }, send(y) {
          return w.body = y, h;
        } };
        return await p({ method: a, path: s, url: s, headers: t, rawBody: Zs(e.body), ip: t["x-forwarded-for"] ? String(t["x-forwarded-for"]).split(",")[0].trim() : "" }, h), { status: w.status, headers: { "cache-control": "no-store", ...w.headers }, body: typeof w.body == "string" ? w.body : JSON.stringify(w.body) };
      }
      if (s === "/tg") {
        if (!Q.env.TELEGRAM_WEBHOOK_SECRET || !xi(t["x-telegram-bot-api-secret-token"], Q.env.TELEGRAM_WEBHOOK_SECRET)) return Ve(401, { ok: !1 });
        let p = null;
        try {
          p = JSON.parse(Zs(e.body).toString("utf8") || "{}");
        } catch {
          p = null;
        }
        try {
          await ja().telegramHook(p);
        } catch {
        }
        return Ve(200, { ok: !0 });
      }
      if (s === "/tgadmin") {
        if (!Q.env.TELEGRAM_ADMIN_WEBHOOK_SECRET || !xi(t["x-telegram-bot-api-secret-token"], Q.env.TELEGRAM_ADMIN_WEBHOOK_SECRET)) return Ve(401, { ok: !1 });
        let p = null;
        try {
          p = JSON.parse(Zs(e.body).toString("utf8") || "{}");
        } catch {
          p = null;
        }
        try {
          await ja().tgadminHook(p);
        } catch (w) {
          console.error("tgadmin", w && w.message);
        }
        return Ve(200, { ok: !0 });
      }
      if (s.startsWith("/_cron/")) {
        if (!Q.env.CRON_SECRET || !xi(t["x-cron-secret"], Q.env.CRON_SECRET)) return Ve(401, { error: { code: "unauthenticated", message: "bad secret" } });
        let p = ja()[s.slice(7)];
        return !p || p.__kind !== "schedule" ? Ve(404, { error: { code: "not-found", message: "unknown job" } }) : (await p(), Ve(200, { ok: !0 }));
      }
      if (a !== "POST") return Ve(405, { error: { code: "invalid-argument", message: "POST only" } });
      let i = s.slice(1), r = ja()[i];
      if (!r || r.__kind !== "call") return Ve(404, { error: { status: "NOT_FOUND", code: "not-found", message: "Unknown function." } });
      let c = null, d = /^Bearer\s+(.+)$/i.exec(t.authorization || "");
      if (d) {
        let p = await Au(d[1]).catch(() => null);
        p && (c = dp(p));
      }
      let u = {}, m = Zs(e.body).toString("utf8");
      if (m)
        try {
          let p = JSON.parse(m);
          u = p && p.data !== void 0 ? p.data : p;
        } catch {
          throw new ji("invalid-argument", "Bad JSON.");
        }
      let l = t["x-forwarded-for"] ? String(t["x-forwarded-for"]).split(",")[0].trim() : t["cf-connecting-ip"] || "";
      if (c && lp("u:" + c.uid, i)) throw new ji("resource-exhausted", "\u0985\u09A8\u09C7\u0995 \u09AC\u09C7\u09B6\u09BF \u0985\u09A8\u09C1\u09B0\u09CB\u09A7 \u2014 \u098F\u0995 \u09AE\u09BF\u09A8\u09BF\u099F \u09AA\u09B0\u09C7 \u0986\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09C1\u09A8\u0964");
      c && c.token.admin === !0 && await ja().__code.gate(c, i);
      let f = await r({ data: u, auth: c, fn: i, rawRequest: { headers: t, ip: l } });
      return Ve(200, { result: f === void 0 ? null : f });
    } catch (i) {
      return rp(i);
    }
  }
  function Su(e) {
    let t = String(Q.env.ALLOWED_ORIGIN || "").split(",").map((n) => n.trim().replace(/\/+$/, "")).filter(Boolean);
    if (!t.length || t.includes("*")) return "*";
    let a = String(e || "").replace(/\/+$/, "");
    return t.includes(a) ? a : t[0];
  }
  async function fp(e) {
    let t = await mp(e), a = t.headers || (t.headers = {});
    return "access-control-allow-origin" in a && (a["access-control-allow-origin"] = Su(ku(e.headers).origin)), t;
  }
  Tu.exports = { handle: fp, pickOrigin: Su };
});

// supa/entry-deno.mjs
var Nu = Wi(_t(), 1), Eu = Wi(vu(), 1);
import pp from "npm:postgres@3.4.4";
var Cu = {};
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
  // v54 fix: the v51 renewal-alert bot keys were never passed in (alerts could not be sent); v54 Telegram login keys
  "TELEGRAM_ALERT_BOT_TOKEN",
  "TELEGRAM_ALERT_CHAT_ID",
  "TELEGRAM_LOGIN_CLIENT_ID",
  "TELEGRAM_LOGIN_CLIENT_SECRET",
  "LOGIN_RP_ID",
  "RATE_ALL",
  "RATE_STRICT",
  "TOKEN_CACHE_MS"
]) Cu[e] = Deno.env.get(e) || "";
var Gi = Deno.env.get("DB_URL") || Deno.env.get("SUPABASE_DB_URL"), $u = Deno.env.get("DB_PREPARE"), wp = $u ? $u === "1" : !!Gi && !/:6543(\/|$|\?)/.test(Gi), hp = pp(Gi, { max: 4, prepare: wp, idle_timeout: 20, connect_timeout: 10, onnotice() {
} });
Nu.default.configure({ sql: hp, env: Cu });
Deno.serve(async (e) => {
  let t = {};
  e.headers.forEach((s, o) => {
    t[o] = s;
  });
  let a = e.method === "GET" || e.method === "HEAD" || e.method === "OPTIONS" ? void 0 : new Uint8Array(await e.arrayBuffer()), n = await (0, Eu.handle)({ method: e.method, url: e.url, headers: t, body: a });
  return new Response(n.status === 204 ? null : n.body, { status: n.status, headers: n.headers });
});
