// @ts-nocheck
import { createRequire as __cr } from "node:module";
import { Buffer as __Buf } from "node:buffer";
import __proc from "node:process";
const require = __cr("file:///src/index.ts");
globalThis.Buffer = globalThis.Buffer || __Buf;
globalThis.process = globalThis.process || __proc;
var Sd = Object.create;
var ir = Object.defineProperty;
var Td = Object.getOwnPropertyDescriptor;
var vd = Object.getOwnPropertyNames;
var $d = Object.getPrototypeOf, Nd = Object.prototype.hasOwnProperty;
var Se = /* @__PURE__ */ ((e) => typeof require < "u" ? require : typeof Proxy < "u" ? new Proxy(e, {
  get: (t, a) => (typeof require < "u" ? require : t)[a]
}) : e)(function(e) {
  if (typeof require < "u") return require.apply(this, arguments);
  throw Error('Dynamic require of "' + e + '" is not supported');
});
var I = (e, t) => () => {
  try {
    return t || e((t = { exports: {} }).exports, t), t.exports;
  } catch (a) {
    throw t = 0, a;
  }
};
var Id = (e, t, a, n) => {
  if (t && typeof t == "object" || typeof t == "function")
    for (let s of vd(t))
      !Nd.call(e, s) && s !== a && ir(e, s, { get: () => t[s], enumerable: !(n = Td(t, s)) || n.enumerable });
  return e;
};
var cr = (e, t, a) => (a = e != null ? Sd($d(e)) : {}, Id(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  t || !e || !e.__esModule ? ir(a, "default", { value: e, enumerable: !0 }) : a,
  e
));

// src/trace.js
var $s = I((wn) => {
  "use strict";
  var { AsyncLocalStorage: Cd } = Se("async_hooks"), vs = new Cd();
  wn.run = (e) => vs.run({ t0: Date.now(), marks: [] }, e);
  wn.mark = (e) => {
    let t = vs.getStore();
    t && t.marks.length < 40 && t.marks.push(`${e}@${Date.now() - t.t0}`);
  };
  wn.summary = () => {
    let e = vs.getStore();
    return e ? e.marks.join(" ") : "";
  };
});

// supa/pgdb.js
var Ca = I((Jm, lr) => {
  "use strict";
  var Ed = Se("crypto"), { mark: _t } = $s(), Dd = {
    increment: (e) => ({ __op: "inc", n: e }),
    serverTimestamp: () => ({ __op: "ts" })
  }, Md = {
    count: () => ({ aggregateType: "count" }),
    sum: (e) => ({ aggregateType: "sum", _field: e })
  }, Rd = (e) => Object.defineProperties({ __ts: e }, {
    toMillis: { value: () => e },
    toDate: { value: () => new Date(e) },
    seconds: { value: Math.floor(e / 1e3) },
    nanoseconds: { value: e % 1e3 * 1e6 }
  });
  function gn(e) {
    if (Array.isArray(e)) return e.map(gn);
    if (e && typeof e == "object") {
      if (typeof e.__ts == "number" && Object.keys(e).length === 1) return Rd(e.__ts);
      let t = {};
      for (let [a, n] of Object.entries(e)) t[a] = gn(n);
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
  function yn(e, t) {
    if (t && t.__op === "inc") return (Number(e) || 0) + t.n;
    if (t && t.__op === "ts") return { __ts: Date.now() };
    if (Array.isArray(t)) return t.map((a) => yn(void 0, a));
    if (t && typeof t == "object" && typeof t.__ts != "number") {
      let a = {};
      for (let [n, s] of Object.entries(t)) a[n] = yn(void 0, s);
      return a;
    }
    return t;
  }
  function dr(e, t, a) {
    let n = t.split("."), s = e;
    for (let r = 0; r < n.length - 1; r++)
      (typeof s[n[r]] != "object" || s[n[r]] === null) && (s[n[r]] = {}), s = s[n[r]];
    let o = n[n.length - 1];
    s[o] = yn(s[o], a);
  }
  function Bt(e, t) {
    for (let [a, n] of Object.entries(t))
      n && typeof n == "object" && !n.__op && !Array.isArray(n) && typeof n.__ts != "number" && e[a] && typeof e[a] == "object" && !Array.isArray(e[a]) && typeof e[a].__ts != "number" ? Bt(e[a], n) : e[a] = yn(e[a], n);
    return e;
  }
  var Ns = (e) => {
    let t = e.lastIndexOf("/");
    return { collection: e.slice(0, t), id: e.slice(t + 1) };
  }, ea = class {
    constructor(t, a) {
      this.ref = t, this.id = t.id, this._d = a, this.exists = a !== void 0;
    }
    data() {
      return this._d === void 0 ? void 0 : gn(JSON.parse(JSON.stringify(this._d)));
    }
  }, ur = (e) => {
    let t = new Error("ALREADY_EXISTS " + e);
    return t.code = 6, t;
  }, Od = (e) => {
    let t = new Error("NOT_FOUND " + e);
    return t.code = 5, t;
  }, Is = class {
    /** @param sql a `postgres` (porsager) client */
    constructor(t) {
      this.sql = t;
    }
    doc(t) {
      return new ta(this, t);
    }
    collection(t) {
      return new bn(this, t);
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
      }, i = s.filter((f) => !(n && n.has(f)) && !r(f)), d = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Set();
      if (n) for (let f of s) n.has(f) && n.get(f) !== void 0 && (d.set(f, JSON.parse(JSON.stringify(n.get(f)))), c.add(f));
      if (i.length) {
        let [, f] = await Promise.all([
          t`select pg_advisory_xact_lock(hashtextextended(s.p, 0)) from (select p from unnest(${i}::text[]) as p order by p) s`,
          t`select path, data from public.docs where path = any(${i}::text[])`
        ]);
        _t("lock+read");
        for (let p of f)
          d.set(p.path, p.data), c.add(p.path);
      }
      for (let f of a) {
        let p = d.get(f.path);
        if (f.type === "delete") {
          d.set(f.path, void 0);
          continue;
        }
        let h;
        if (f.type === "create") {
          if (p !== void 0) throw ur(f.path);
          h = Bt({}, nt(f.data));
        } else if (f.type === "set") h = f.merge && p ? Bt(JSON.parse(JSON.stringify(p)), nt(f.data)) : Bt({}, nt(f.data));
        else if (f.type === "update") {
          if (p === void 0) throw Od(f.path);
          h = JSON.parse(JSON.stringify(p));
          for (let [w, y] of Object.entries(nt(f.data))) dr(h, w, y);
        } else throw new Error("bad op " + f.type);
        d.set(f.path, h);
      }
      let u = [], m = [];
      for (let f of s) {
        let p = d.get(f);
        if (p === void 0) {
          (c.has(f) || r(f) && !(n && n.has(f))) && m.push(f);
          continue;
        }
        let { collection: h, id: w } = Ns(f);
        u.push({ path: f, collection: h, id: w, data: p });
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
              else if (f.length > 1) for (let [p, h] of await this._lockReadMany(n, f)) o.set(p, h);
              return l.map((p) => new ea(p, o.get(p.path)));
            }, i = null, d = async () => {
              let l = i;
              i = null;
              try {
                let f = await r(l.map((p) => p.ref));
                l.forEach((p, h) => p.res(f[h]));
              } catch (f) {
                l.forEach((p) => p.rej(f));
              }
            }, c = (l) => new Promise((f, p) => {
              if (o.has(l.path)) {
                f(new ea(l, o.get(l.path)));
                return;
              }
              i || (i = [], queueMicrotask(d)), i.push({ ref: l, res: f, rej: p });
            }), u = {
              get: async (l) => l instanceof ta ? c(l) : typeof l._exec == "function" ? l._exec(n) : l.get(),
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
  }, ta = class {
    constructor(t, a) {
      this.db = t, this.path = a, this.id = a.split("/").pop();
    }
    async get() {
      let t = await this.db.sql`select data from public.docs where path = ${this.path}`;
      return new ea(this, t.length ? t[0].data : void 0);
    }
    /** Plain overwrite = one atomic upsert statement (1 round trip, no transaction). */
    async set(t, a = {}) {
      if (a.merge) return this.db._one({ type: "set", path: this.path, data: t, merge: !0 });
      let { collection: n, id: s } = Ns(this.path);
      await this.db.sql`insert into public.docs (path, collection, id, data) values (${this.path}, ${n}, ${s}, ${this.db.sql.json(Bt({}, nt(t)))}::jsonb)
                      on conflict (path) do update set data = excluded.data`;
    }
    update(t) {
      return this.db._one({ type: "update", path: this.path, data: t });
    }
    /** create = one `insert … on conflict do nothing` (1 round trip); no row back → ALREADY_EXISTS. */
    async create(t) {
      let { collection: a, id: n } = Ns(this.path), s = await this.db.sql`insert into public.docs (path, collection, id, data) values (${this.path}, ${a}, ${n}, ${this.db.sql.json(Bt({}, nt(t)))}::jsonb)
                                on conflict (path) do nothing returning path`;
      if (_t("create"), !s.length) throw ur(this.path);
    }
    delete() {
      return this.db._one({ type: "delete", path: this.path });
    }
    collection(t) {
      return new bn(this.db, `${this.path}/${t}`);
    }
  }, Cs = class e {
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
      let n = (await t`select * from public.fs_query(${this.path}::text, ${t.json(this.f)}::jsonb, ${t.json(this.o)}::jsonb, ${this.lim}::int, ${this.after ? this.after.ref.path : null}::text)`).map((s) => new ea(new ta(this.db, s.path), s.data));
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
  }, bn = class extends Cs {
    constructor(t, a) {
      super(t, a);
    }
    doc(t) {
      return new ta(this.db, `${this.path}/${t || Ed.randomBytes(10).toString("hex")}`);
    }
    async add(t) {
      let a = this.doc();
      return await a.set(t), a;
    }
  };
  lr.exports = { PgDb: Is, FieldValue: Dd, AggregateField: Md, revive: gn, plain: nt, merge: Bt, setPath: dr };
});

// supa/runtime.js
var St = I((Xm, mr) => {
  "use strict";
  var st = { sql: null, db: null, env: {}, fetch: (...e) => fetch(...e) };
  st.configure = ({ sql: e, env: t, fetch: a }) => {
    let { PgDb: n } = Ca();
    return st.sql = e, st.db = new n(e), st.env = t || {}, globalThis.__ENV = st.env, a && (st.fetch = a), st;
  };
  st.requireVerified = () => String(st.env.REQUIRE_VERIFIED || "0") === "1";
  mr.exports = st;
});

// supa/shims/functions-https.js
var Z = I((Zm, fr) => {
  "use strict";
  var Es = class extends Error {
    constructor(t, a, n) {
      super(a), this.code = t, this.details = n, this.name = "HttpsError";
    }
  }, Ud = (e, t) => {
    let a = typeof e == "function" ? e : t;
    return a.__kind = "call", a;
  }, Pd = (e, t) => {
    let a = typeof e == "function" ? e : t;
    return a.__kind = "request", a;
  };
  fr.exports = { HttpsError: Es, onCall: Ud, onRequest: Pd };
});

// supa/shims/functions-v1.js
var wr = I((Qm, hr) => {
  "use strict";
  var pr = () => {
    let e = () => {
    };
    return e.__kind = "trigger", e;
  };
  hr.exports = { region: () => ({ auth: { user: () => ({ onCreate: pr, onDelete: pr }) } }) };
});

// supa/shims/firebase-admin.js
var Sr = I((ef, Ds) => {
  "use strict";
  var ae = St(), { FieldValue: Ar, AggregateField: Ld } = Ca(), kr = () => ae.db;
  kr.FieldValue = Ar;
  var Bd = new Proxy(kr, { get: (e, t) => t === "FieldValue" ? Ar : t === "AggregateField" ? Ld : ae.db[t] && typeof ae.db[t] == "function" ? ae.db[t].bind(ae.db) : e[t] }), gr = (e) => e && {
    uid: e.id,
    email: e.email || "",
    emailVerified: !!e.email_confirmed_at || !ae.requireVerified(),
    displayName: e.raw_user_meta_data && (e.raw_user_meta_data.displayName || e.raw_user_meta_data.name) || "",
    disabled: !!e.banned_until && new Date(e.banned_until).getTime() > Date.now(),
    customClaims: e.raw_app_meta_data || {}
  }, yr = (e) => {
    let t = new Error(e || "There is no user record");
    return t.code = "auth/user-not-found", t;
  }, xd = {
    async getUser(e) {
      let t = await ae.sql`select * from auth.users where id = ${e}::uuid`;
      if (!t.length) throw yr();
      return gr(t[0]);
    },
    async getUserByEmail(e) {
      let t = await ae.sql`select * from auth.users where lower(email) = lower(${e}) limit 1`;
      if (!t.length) throw yr();
      return gr(t[0]);
    },
    async updateUser(e, t) {
      t.displayName !== void 0 && await ae.sql`update auth.users set raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb) || ${ae.sql.json({ displayName: t.displayName })}::jsonb where id = ${e}::uuid`, t.disabled !== void 0 && (await ae.sql`update auth.users set banned_until = case when ${!!t.disabled}::boolean then 'infinity'::timestamptz else null end where id = ${e}::uuid`, ae.tokenCache && ae.tokenCache.clear());
    },
    async setCustomUserClaims(e, t) {
      await ae.sql`update auth.users set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || ${ae.sql.json(t)}::jsonb where id = ${e}::uuid`;
    },
    /** Kills every session of the user: their refresh tokens stop working and the access token is rejected on the next call. */
    async revokeRefreshTokens(e) {
      await ae.sql`delete from auth.sessions where user_id = ${e}::uuid`, ae.tokenCache && ae.tokenCache.clear();
    }
  }, br = (e) => e.startsWith("deposits/") ? { bucket: "deposits", name: e.slice(9) } : { bucket: "pub", name: e }, jd = () => ({
    bucket: () => ({
      file: (e) => ({
        async exists() {
          let t = br(e);
          return [(await ae.sql`select 1 from storage.objects where bucket_id = ${t.bucket} and name = ${t.name}`).length > 0];
        },
        async getMetadata() {
          let t = br(e), a = await ae.sql`select metadata from storage.objects where bucket_id = ${t.bucket} and name = ${t.name}`, n = a[0] && a[0].metadata || {};
          return [{ contentType: n.mimetype || n.contentType || "", size: Number(n.size) || 0 }];
        }
      })
    })
  }), qd = () => ({ sendEachForMulticast: async () => ({ responses: [] }) }), _r = { apps: [1], initializeApp() {
  }, firestore: Bd, auth: () => xd, storage: jd, messaging: qd };
  Ds.exports = _r;
  Ds.exports.default = _r;
});

// src/staffperm.js
var Ea = I((tf, vr) => {
  "use strict";
  var Rs = {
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
  }, Tr = Object.keys(Rs), Ms = {};
  for (let [e, t] of Object.entries(Rs)) for (let a of t) (Ms[a] = Ms[a] || []).push(e);
  var Os = (e) => e && Array.isArray(e.lim) ? e.lim.filter((t) => Tr.includes(t)) : [];
  function Gd(e, t) {
    let a = Ms[t];
    if (!a) return !1;
    let n = Os(e);
    return a.some((s) => n.includes(s));
  }
  function Hd(e, t) {
    let a = Os(e), n = String(t).split("/"), s = (...o) => o.some((r) => a.includes(r));
    return n[0] === "paymentMethods" || n[0] === "paymentAccounts" ? s("payments") : n[0] === "banners" || n[0] === "legal" ? s("content") : n[0] === "bonuses" ? s("bonus") : n[0] === "lotteries" ? s("lottery") : n[0] === "games" ? s("games") : n[0] === "settings" && /^ban_/.test(n[1] || "") ? s("content") : n[0] === "settings" && n[1] === "support" ? s("support") : n[0] === "settings" && n[1] === "content" ? s("content", "support", "games") : !1;
  }
  vr.exports = { APPS: Rs, KEYS: Tr, staffMay: Gd, staffMayWrite: Hd, limOf: Os };
});

// src/util.js
var G = I((af, Nr) => {
  "use strict";
  var Da = Sr(), { HttpsError: vt } = Z();
  Da.apps.length || Da.initializeApp();
  var aa = Da.firestore(), na = Da.firestore.FieldValue, Fd = "asia-south1", $r = ["main", "winning", "referral", "commission"], Kd = ["super", "finance", "support", "content", "payout", "staff"], Tt = (e) => Math.round((Number(e) + Number.EPSILON) * 100) / 100, xt = (e) => new vt("invalid-argument", e);
  function Us(e) {
    if (!e.auth) throw new vt("unauthenticated", "Please sign in.");
    return e.auth.uid;
  }
  function Wd(e) {
    let t = Us(e);
    if (!e.auth.token.email_verified) throw new vt("failed-precondition", "Please verify your email first.");
    return t;
  }
  function zd(e, t) {
    let a = Us(e), n = e.auth.token;
    if (n.admin === !0 && n.role === "staff" && t.some((s) => s !== "payout") && Ea().staffMay(n, e.fn)) return a;
    if (n.admin !== !0 || !t.includes(n.role)) throw new vt("permission-denied", "You do not have permission.");
    return a;
  }
  function Vd(e, { min: t = 0.01, max: a = 1e9, label: n = "Amount" } = {}) {
    let s = Number(e);
    if (!Number.isFinite(s)) throw xt(`${n} must be a number.`);
    if (s < t) throw xt(`${n} must be at least ${t}.`);
    if (s > a) throw xt(`${n} must be at most ${a}.`);
    return Tt(s);
  }
  function Yd(e, { min: t = 1, max: a = 200, label: n = "Value", pattern: s = null } = {}) {
    if (typeof e != "string") throw xt(`${n} is required.`);
    let o = e.trim();
    if (o.length < t || o.length > a) throw xt(`${n} must be ${t}-${a} characters.`);
    if (s && !s.test(o)) throw xt(`${n} has an invalid format.`);
    return o;
  }
  function Jd(e) {
    if (!e) throw new vt("not-found", "User profile not found.");
    if (e.status !== "active") throw new vt("permission-denied", "This account is not active.");
  }
  function Xd(e, t, a = ["main", "winning"]) {
    let n = Tt(t);
    if (Tt(a.reduce((r, i) => r + (Number(e?.[i]) || 0), 0)) < n) throw new vt("failed-precondition", "Insufficient balance.");
    let o = {};
    for (let r of a) {
      let i = Math.min(Number(e?.[r]) || 0, n);
      if (i > 0 && (o[r] = Tt(i), n = Tt(n - i)), n <= 0) break;
    }
    return o;
  }
  function Zd(e, t, a) {
    let n = {};
    for (let [s, o] of Object.entries(a)) {
      if (!$r.includes(s)) throw new Error("bad bucket " + s);
      n[`balances.${s}`] = na.increment(Tt(o));
    }
    e.update(t, n);
  }
  function Qd(e, { uid: t, type: a, direction: n, amount: s, bucket: o = "main", note: r = "", ref: i = "" }) {
    e.set(aa.collection("transactions").doc(), {
      uid: t,
      type: a,
      direction: n,
      amount: Tt(s),
      bucket: o,
      note: r,
      ref: i,
      createdAt: na.serverTimestamp()
    });
  }
  function eu(e, t, a, n, s = "info") {
    e.set(aa.collection("users").doc(t).collection("notifications").doc(), {
      title: a,
      body: n,
      type: s,
      read: !1,
      createdAt: na.serverTimestamp()
    });
  }
  function tu(e, t) {
    let a = {};
    for (let [n, s] of Object.entries(t)) a[n] = na.increment(s);
    e.set(aa.doc("stats/global"), a, { merge: !0 });
  }
  function au(e, t, a, n = {}) {
    let s = aa.collection("auditLogs").doc(), o = { actorUid: t, action: a, detail: n, at: na.serverTimestamp() };
    e ? e.set(s, o) : s.set(o);
  }
  async function nu() {
    let e = await aa.doc("settings/site").get();
    return e.exists ? e.data() : {};
  }
  Nr.exports = {
    admin: Da,
    db: aa,
    FieldValue: na,
    HttpsError: vt,
    REGION: Fd,
    BUCKETS: $r,
    STAFF_ROLES: Kd,
    round2: Tt,
    bad: xt,
    authUid: Us,
    requireVerified: Wd,
    requireRole: zd,
    amountOf: Vd,
    str: Yd,
    assertActive: Jd,
    planDebit: Xd,
    applyDelta: Zd,
    ledger: Qd,
    notify: eu,
    bumpStats: tu,
    audit: au,
    siteSettings: nu
  };
});

// src/staffcode.js
var Bs = I((An) => {
  "use strict";
  var { onCall: Cr } = Z(), Ps = G(), Ir = St(), { db: Ls, HttpsError: sa, REGION: Er } = Ps, su = "settings/staffLimits", Dr = /* @__PURE__ */ new Set(["staffCodeStatus", "staffCodeVerify", "bootstrap", "ownerInfo"]), oa = /* @__PURE__ */ new Map(), Ma = { on: !1, exp: 0 };
  async function Mr() {
    if (Ma.exp > Date.now()) return Ma.on;
    let e = await Ls.doc(su).get();
    return Ma = { on: !!(e.exists && e.data().code === !0), exp: Date.now() + 3e4 }, Ma.on;
  }
  async function Rr(e) {
    let t = e.token.session_id;
    if (!t) return !1;
    let a = oa.get(t);
    if (a && a.exp > Date.now()) return a.ok;
    let n = await Ls.doc(`staffOk/${t}`).get(), s = !!(n.exists && n.data().uid === e.uid);
    return oa.set(t, { ok: s, exp: Date.now() + (s ? 6e4 : 5e3) }), oa.size > 2e3 && oa.clear(), s;
  }
  async function ou(e, t) {
    if (!(Dr.has(t) || !await Mr()) && !await Rr(e))
      throw new sa("permission-denied", "CODE_REQUIRED: \u0987\u09AE\u09C7\u0987\u09B2\u09C7 \u09AA\u09BE\u09A0\u09BE\u09A8\u09CB \u0995\u09CB\u09A1 \u09A6\u09BF\u09AF\u09BC\u09C7 \u09B2\u0997\u0987\u09A8 \u09A8\u09BF\u09B6\u09CD\u099A\u09BF\u09A4 \u0995\u09B0\u09C1\u09A8\u0964");
  }
  var Or = (e) => !!(e.auth && e.auth.token && e.auth.token.admin === !0);
  An.staffCodeStatus = Cr({ region: Er }, async (e) => {
    if (!e.auth) throw new sa("unauthenticated", "Sign in first.");
    if (!Or(e)) return { need: !1, ok: !0 };
    let t = await Mr();
    return { need: t, ok: t ? await Rr(e.auth) : !0, email: e.auth.token.email || "" };
  });
  An.staffCodeVerify = Cr({ region: Er }, async (e) => {
    if (!e.auth || !Or(e)) throw new sa("permission-denied", "Admin only.");
    let t = e.auth.token;
    if (!t.session_id) throw new sa("failed-precondition", "\u0986\u09AC\u09BE\u09B0 \u09B2\u0997\u0987\u09A8 \u0995\u09B0\u09C1\u09A8\u0964");
    if (!(t.amr || []).includes("password")) throw new sa("permission-denied", "\u0986\u0997\u09C7 \u09AA\u09BE\u09B8\u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u09A1 \u09A6\u09BF\u09AF\u09BC\u09C7 \u09B2\u0997\u0987\u09A8 \u0995\u09B0\u09C1\u09A8, \u09A4\u09BE\u09B0\u09AA\u09B0 \u0995\u09CB\u09A1 \u09A6\u09BF\u09A8\u0964");
    let a = String((e.data || {}).proof || "");
    if (!a || a.length > 8e3) throw Ps.bad("\u0995\u09CB\u09A1 \u09AF\u09BE\u099A\u09BE\u0987 \u09B9\u09AF\u09BC\u09A8\u09BF\u0964 \u0986\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09C1\u09A8\u0964");
    let n = Ir.checkToken ? await Ir.checkToken(a).catch(() => null) : null, s = n && n.iat && n.iat * 1e3 > Date.now() - 10 * 6e4;
    if (!n || n.uid !== e.auth.uid || !(n.amr || []).some((o) => o === "otp" || o === "magiclink") || !s) throw new sa("permission-denied", "\u0995\u09CB\u09A1 \u09A0\u09BF\u0995 \u09A8\u09AF\u09BC \u09AC\u09BE \u09AE\u09C7\u09AF\u09BC\u09BE\u09A6 \u09B6\u09C7\u09B7\u0964 \u09A8\u09A4\u09C1\u09A8 \u0995\u09CB\u09A1 \u09A8\u09BF\u09A8\u0964");
    return await Ls.doc(`staffOk/${t.session_id}`).set({ uid: e.auth.uid, at: Date.now() }), oa.delete(t.session_id), Ps.audit(null, e.auth.uid, "staff_code_ok", { sid: t.session_id.slice(0, 8) }), { ok: !0 };
  });
  An.__code = { gate: ou, reset: () => {
    Ma = { on: !1, exp: 0 }, oa.clear();
  }, FREE: Dr };
});

// supa/shims/functions-scheduler.js
var ra = I((sf, Ur) => {
  "use strict";
  Ur.exports = { onSchedule: (e, t) => {
    let a = typeof e == "function" ? e : t;
    return a.__kind = "schedule", a;
  } };
});

// src/lotdraw.js
var _n = I((of, xr) => {
  "use strict";
  var Pr = Se("crypto"), jt = G(), { db: ft, FieldValue: ru, HttpsError: xs } = jt, kn = (e) => Pr.createHash("sha256").update(String(e)).digest("hex"), Lr = (e, t, a) => parseInt(kn(`${e}:${t}:${a}`).slice(0, 12), 16) % a;
  async function Br(e) {
    let t = ft.doc(`lotteries/${e}/private/seed`), a = await t.get();
    if (a.exists) return a.data();
    let n = Pr.randomBytes(32).toString("hex"), s = kn(n);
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
  async function iu(e, t) {
    if (!(await ft.doc(`lotteries/${e}`).get()).exists) throw new xs("not-found", "Lottery not found.");
    return await Br(e), ft.runTransaction(async (n) => {
      let s = ft.doc(`lotteries/${e}`), o = await n.get(s), r = o.data();
      if (!o.exists || !["open", "closed"].includes(r.status)) throw new xs("failed-precondition", "Lottery cannot be drawn.");
      let d = (await n.get(ft.doc(`lotteries/${e}/private/seed`))).data().seed, c = await n.get(ft.collection("lotteryTickets").where("lotteryId", "==", e).where("status", "==", "active"));
      if (c.empty) throw new xs("failed-precondition", "No tickets sold.");
      let u = c.docs.slice().sort((w, y) => (Number(w.data().number) || 0) - (Number(y.data().number) || 0)), m = u[Lr(d, e, u.length)], l = m.data(), f = jt.round2(r.prize), p = ft.doc(`users/${l.uid}`), h = await n.get(p);
      return jt.applyDelta(n, p, { winning: f }), jt.ledger(n, { uid: l.uid, type: "lottery_win", direction: "in", amount: f, bucket: "winning", note: r.title, ref: e }), jt.notify(n, l.uid, "You won the lottery! \u{1F389}", `${r.title}: ${f} added to your winnings.`, "lottery"), n.update(m.ref, { status: "won" }), n.update(s, {
        status: "drawn",
        winnerUid: l.uid,
        winnerName: h.data().username || "",
        winnerTicket: l.number,
        drawnAt: ru.serverTimestamp(),
        drawSeed: d,
        seedHash: kn(d),
        drawCount: u.length,
        drawBy: t === "auto" ? "auto" : "admin"
      }), jt.bumpStats(n, { lotteryPayout: f }), jt.audit(n, t === "auto" ? "system" : t, "lottery_drawn", { lotteryId: e, winner: l.uid, prize: f, auto: t === "auto" }), { winnerTicket: l.number, winnerUid: l.uid };
    });
  }
  xr.exports = { sha: kn, pickIndex: Lr, ensureSeed: Br, drawLottery: iu };
});

// src/features.js
var qt = I((rf, qr) => {
  "use strict";
  var cu = G(), { db: du, HttpsError: uu } = cu, js = { lottery: !0, bonus: !0, referral: !0, refms: !0, checkin: !0, board: !0, livedraw: !0, chat: !0, whatsapp: !0, histgames: !1, sound: !0, wheel: !0 }, Ra = { at: 0, v: null };
  async function jr() {
    if (Ra.v && Date.now() - Ra.at < 15e3) return Ra.v;
    let e = await du.doc("settings/content").get(), t = e.exists && e.data().features || {}, a = {};
    return Object.keys(js).forEach((n) => {
      a[n] = typeof t[n] == "boolean" ? t[n] : js[n];
    }), Ra = { at: Date.now(), v: a }, a;
  }
  var lu = { lottery: "\u09B2\u099F\u09BE\u09B0\u09BF", bonus: "\u09AC\u09CB\u09A8\u09BE\u09B8", referral: "\u09B0\u09C7\u09AB\u09BE\u09B0\u09C7\u09B2", refms: "\u0987\u09A8\u09AD\u09BE\u0987\u099F \u09AA\u09C1\u09B0\u09B8\u09CD\u0995\u09BE\u09B0", checkin: "\u09A6\u09C8\u09A8\u09BF\u0995 \u099A\u09C7\u0995-\u0987\u09A8", chat: "\u09B8\u09BE\u09AA\u09CB\u09B0\u09CD\u099F \u099A\u09CD\u09AF\u09BE\u099F", wheel: "\u09B2\u09BE\u0995\u09BF \u099A\u09BE\u0995\u09BE" };
  async function mu(e) {
    if (!(await jr())[e]) throw new uu("failed-precondition", `${lu[e] || e} \u098F\u0996\u09A8 \u09AC\u09A8\u09CD\u09A7 \u0986\u099B\u09C7\u0964 (This feature is turned off.)`);
  }
  qr.exports = { features: jr, requireFeature: mu, DEFAULTS: js, _reset: () => {
    Ra = { at: 0, v: null };
  } };
});

// src/growth.js
var Ws = I((oe) => {
  "use strict";
  var { onCall: Ce } = Z(), { onSchedule: fu } = ra(), v = G(), pu = _n(), { db: C, FieldValue: qs, HttpsError: He, REGION: Te } = v, W = (e) => {
    let t = Number(e);
    return Number.isFinite(t) ? t : 0;
  }, ia = (e) => e && typeof e == "object" && e.__ts ? e.__ts : e && e.toMillis ? e.toMillis() : typeof e == "number" ? e : 0, Fs = (e) => (e = String(e || ""), e ? e.slice(0, 2) + "***" : "***"), pt = () => globalThis.__ENV || process.env;
  async function Sn() {
    let e = await C.doc("settings/content").get();
    return e.exists ? e.data() : {};
  }
  function Kr(e) {
    let t = e && e.refMs || {}, a = (Array.isArray(t.steps) ? t.steps : []).map((s) => ({ count: Math.round(W(s && s.count)), reward: v.round2(W(s && s.reward)) })).filter((s) => s.count >= 1 && s.count <= 1e5 && s.reward > 0 && s.reward <= 1e6).sort((s, o) => s.count - o.count).slice(0, 20), n = a.filter((s, o) => o === 0 || s.count !== a[o - 1].count);
    return { enabled: !!t.enabled && n.length > 0, minDeposit: Math.max(0, W(t.minDeposit)), bucket: t.bucket === "main" ? "main" : "referral", steps: n };
  }
  async function Wr(e) {
    let a = (await C.collection("users").where("referredBy", "==", e).limit(3e3).get()).docs.map((n) => ({ uid: n.id, username: n.data().username || "", at: ia(n.data().createdAt), deposited: 0 }));
    for (let n = 0; n < a.length; n += 100) {
      let s = a.slice(n, n + 100), o = s.map((c) => c.uid), r = await C.collection("deposits").where("uid", "in", o).where("status", "==", "approved").get(), i = {};
      r.docs.forEach((c) => {
        let u = c.data();
        i[u.uid] = (i[u.uid] || 0) + W(u.amount);
      }), (await Promise.all(o.map((c) => C.doc(`userBooks/${c}`).get()))).forEach((c) => {
        c.exists && (i[c.id] = Math.max(i[c.id] || 0, W(c.data().dep)));
      }), s.forEach((c) => {
        c.deposited = v.round2(i[c.uid] || 0);
      });
    }
    return a;
  }
  var zr = (e, t) => e.filter((a) => t.minDeposit > 0 ? a.deposited >= t.minDeposit : a.deposited > 0 || t.minDeposit === 0).length;
  oe.refProgress = Ce({ region: Te }, async (e) => {
    let t = v.authUid(e), a = Kr(await Sn()), n = await Wr(t), s = zr(n, a), o = await C.doc(`bonusClaims/${t}_refms`).get(), r = o.exists && Array.isArray(o.data().claimed) ? o.data().claimed : [];
    return {
      enabled: a.enabled,
      minDeposit: a.minDeposit,
      steps: a.steps,
      total: n.length,
      active: s,
      claimed: r,
      friends: n.sort((i, d) => d.at - i.at).slice(0, 100).map((i) => ({ name: Fs(i.username), at: i.at, active: a.minDeposit > 0 ? i.deposited >= a.minDeposit : !0, deposited: i.deposited > 0 }))
    };
  });
  oe.claimRefMilestone = Ce({ region: Te }, async (e) => {
    await qt().requireFeature("refms");
    let t = v.requireVerified(e), a = Math.round(W((e.data || {}).count)), n = Kr(await Sn());
    if (!n.enabled) throw new He("failed-precondition", "Invite rewards are off.");
    let s = n.steps.find((r) => r.count === a);
    if (!s) throw v.bad("Unknown reward step.");
    let o = zr(await Wr(t), n);
    if (o < s.count) throw new He("failed-precondition", `\u0986\u09B0\u0993 ${s.count - o} \u099C\u09A8 \u09B8\u0995\u09CD\u09B0\u09BF\u09AF\u09BC \u09AC\u09A8\u09CD\u09A7\u09C1 \u09A6\u09B0\u0995\u09BE\u09B0\u0964`);
    return await C.runTransaction(async (r) => {
      let i = C.doc(`bonusClaims/${t}_refms`), d = C.doc(`users/${t}`), [c, u] = await Promise.all([r.get(i), r.get(d)]);
      v.assertActive(u.data());
      let m = c.exists && Array.isArray(c.data().claimed) ? c.data().claimed : [];
      if (m.includes(s.count)) throw new He("already-exists", "\u098F\u0987 \u09AA\u09C1\u09B0\u09B8\u09CD\u0995\u09BE\u09B0 \u0986\u0997\u09C7\u0987 \u09A8\u09C7\u0993\u09AF\u09BC\u09BE \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964");
      v.applyDelta(r, d, { [n.bucket]: s.reward }), v.ledger(r, { uid: t, type: "referral", direction: "in", amount: s.reward, bucket: n.bucket, note: `Invite reward \xB7 ${s.count} friends`, ref: "refms" }), v.notify(r, t, "Invite reward \u{1F389}", `${s.count} friends joined. +${s.reward}`, "referral"), r.set(i, { uid: t, kind: "refms", claimed: [...m, s.count], updatedAt: Date.now() }), v.bumpStats(r, { bonusPaid: s.reward });
    }), { ok: !0, reward: s.reward };
  });
  var Gr = { mobile: /^01[3-9]\d{8}$/, bank: /^[0-9A-Za-z\- ]{6,30}$/, crypto: /^[0-9A-Za-z]{20,100}$/ };
  oe.wdCardList = Ce({ region: Te }, async (e) => {
    let t = v.authUid(e), a = await C.doc(`users/${t}/private/wdCards`).get(), n = a.exists && Array.isArray(a.data().list) ? a.data().list : [], s = await Promise.all(n.map((o) => C.doc(`paymentMethods/${o.methodId}`).get()));
    return { cards: n.map((o, r) => ({ ...o, index: r, fee: s[r].exists ? Math.max(0, W(s[r].data().cardChangeFee)) : 0, lock: s[r].exists ? s[r].data().cardLock === !0 : !1 })) };
  });
  oe.wdCardChange = Ce({ region: Te }, async (e) => {
    let t = v.requireVerified(e), a = e.data || {}, n = Math.round(W(a.index));
    if (n < 0 || n > 5) throw v.bad("Invalid card.");
    let s = v.str(a.methodId, { max: 80, label: "Method" }), o = v.str(a.accountNumber, { min: 6, max: 34, label: "Account number", pattern: /^[0-9A-Za-z+\- ]+$/ }).replace(/\s+/g, " "), r = v.str(a.holderName, { min: 2, max: 60, label: "Name" }), i = typeof a.bankName == "string" ? a.bankName.trim().slice(0, 60) : "", d = typeof a.branch == "string" ? a.branch.trim().slice(0, 60) : "", c = 0;
    return await C.runTransaction(async (u) => {
      let m = C.doc(`users/${t}/private/wdCards`), l = C.doc(`users/${t}`), [f, p, h] = await Promise.all([u.get(m), u.get(l), u.get(C.doc(`paymentMethods/${s}`))]);
      v.assertActive(p.data());
      let w = f.exists && Array.isArray(f.data().list) ? f.data().list.slice() : [], y = w[n];
      if (!y) throw new He("not-found", "Card not found.");
      let S = await u.get(C.doc(`paymentMethods/${y.methodId}`)), _ = h.data();
      if (!h.exists || _.enabled !== !0 || !["withdraw", "both"].includes(_.type || "both")) throw v.bad("This method is not available.");
      let g = _.kind || "mobile", A = g === "mobile" ? o.replace(/\s/g, "") : o;
      if (Gr[g] && !Gr[g].test(A)) throw v.bad(g === "mobile" ? "\u09AE\u09CB\u09AC\u09BE\u0987\u09B2 \u09A8\u09AE\u09CD\u09AC\u09B0 \u09E7\u09E7 \u09A1\u09BF\u099C\u09BF\u099F, 01 \u09A6\u09BF\u09AF\u09BC\u09C7 \u09B6\u09C1\u09B0\u09C1\u0964" : "\u09B8\u09A0\u09BF\u0995 \u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F \u09A8\u09AE\u09CD\u09AC\u09B0 \u09A6\u09BF\u09A8\u0964");
      if (g === "bank" && (i.length < 2 || d.length < 2)) throw v.bad("\u09AC\u09CD\u09AF\u09BE\u0982\u0995\u09C7\u09B0 \u09A8\u09BE\u09AE \u0993 \u09B6\u09BE\u0996\u09BE \u09A6\u09BF\u09A8\u0964");
      if (w.some((k, $) => $ !== n && k.methodId === s)) throw v.bad("\u098F\u0987 \u09AE\u09C7\u09A5\u09A1\u09C7 \u0986\u0997\u09C7\u0987 \u0986\u09B0\u09C7\u0995\u099F\u09BE \u0995\u09BE\u09B0\u09CD\u09A1 \u0986\u099B\u09C7\u0964");
      if (y.methodId === s && y.accountNumber === A && (y.holderName || "") === r && (y.bankName || "") === i && (y.branch || "") === d) throw v.bad("\u0995\u09BF\u099B\u09C1 \u09AC\u09A6\u09B2\u09BE\u09AF\u09BC\u09A8\u09BF\u0964");
      if (c = S.exists ? Math.min(1e5, Math.max(0, v.round2(W(S.data().cardChangeFee)))) : 0, c > 0) {
        let k = v.planDebit(p.data().balances, c, ["main", "winning", "referral", "commission"]), $ = {};
        for (let [q, E] of Object.entries(k)) $[q] = -E;
        v.applyDelta(u, l, $);
        for (let [q, E] of Object.entries(k)) v.ledger(u, { uid: t, type: "fee", direction: "out", amount: E, bucket: q, note: "Card number change", ref: "wdcard" });
        v.bumpStats(u, { feesCollected: c });
      }
      w[n] = { methodId: s, accountNumber: A, holderName: r, ...i ? { bankName: i, branch: d } : {}, savedAt: y.savedAt || Date.now(), changedAt: Date.now() }, u.set(m, { list: w, updatedAt: Date.now() }), v.notify(u, t, "Card updated", c > 0 ? `Withdraw card changed. Fee ${c}.` : "Withdraw card changed.", "withdraw"), v.audit(u, t, "wd_card_changed", { index: n, from: y.methodId, to: s, fee: c });
    }), { ok: !0, fee: c };
  });
  var Gs = /* @__PURE__ */ new Map();
  async function hu(e) {
    let t = Gs.get(e);
    if (t && t.at > Date.now() - 15e3) return t.v;
    let n = (await C.collection("lotteryTickets").where("lotteryId", "==", e).limit(3e3).get()).docs.map((i) => i.data()).filter((i) => i.status === "active" || i.status === "won").sort((i, d) => W(i.number) - W(d.number)), s = [...new Set(n.map((i) => i.uid))], o = {};
    for (let i = 0; i < s.length; i += 50)
      (await Promise.all(s.slice(i, i + 50).map((c) => C.doc(`users/${c}`).get()))).forEach((c) => {
        c.exists && (o[c.id] = c.data().username || "");
      });
    let r = { players: s.length, entries: n.slice(0, 600).map((i) => ({ t: i.number, n: Fs(o[i.uid]), uid: i.uid })) };
    return Gs.set(e, { at: Date.now(), v: r }), r;
  }
  async function Vr(e, t) {
    if (!t || t.autoDraw !== !0 || t.status !== "open" || !ia(t.endsAt) || ia(t.endsAt) > Date.now() || !(W(t.sold) > 0)) return !1;
    try {
      return await pu.drawLottery(e, "auto"), Gs.delete(e), !0;
    } catch {
      return !1;
    }
  }
  oe.lotteryLive = Ce({ region: Te }, async (e) => {
    let t = v.authUid(e), a = v.str((e.data || {}).lotteryId, { max: 80 }), n = await C.doc(`lotteries/${a}`).get();
    if (!n.exists) throw new He("not-found", "Lottery not found.");
    await Vr(a, n.data()) && (n = await C.doc(`lotteries/${a}`).get());
    let s = n.data(), o = await hu(a);
    return {
      id: a,
      title: s.title || "",
      prize: W(s.prize),
      price: W(s.price),
      sold: W(s.sold),
      total: W(s.totalTickets),
      status: s.status,
      endsAt: ia(s.endsAt),
      now: Date.now(),
      autoDraw: s.autoDraw === !0,
      seedHash: s.seedHash || "",
      drawSeed: s.status === "drawn" && s.drawSeed || "",
      drawCount: W(s.drawCount),
      winnerTicket: s.winnerTicket || null,
      winnerName: s.status === "drawn" ? Fs(s.winnerName) : "",
      winnerIsMe: s.status === "drawn" && s.winnerUid === t,
      players: o.players,
      mine: o.entries.filter((r) => r.uid === t).map((r) => r.t),
      entries: o.entries.map((r) => ({ t: r.t, n: r.n }))
    };
  });
  async function Yr() {
    let e = await C.collection("lotteries").where("status", "==", "open").limit(100).get(), t = 0;
    for (let a of e.docs) await Vr(a.id, a.data()) && t++;
    return t;
  }
  oe.lotteryTick = fu({ region: Te, schedule: "every 1 minutes", timeZone: "Asia/Dhaka", timeoutSeconds: 120 }, async () => {
    await Yr();
  });
  oe.lotteryAutoCheck = Ce({ region: Te }, async (e) => (v.authUid(e), { drawn: await Yr() }));
  var wu = ["deposit", "withdraw", "account", "game", "other"], gu = { deposit: "\u09A1\u09BF\u09AA\u09CB\u099C\u09BF\u099F", withdraw: "\u0989\u0987\u09A5\u09A1\u09CD\u09B0", account: "\u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F", game: "\u0997\u09C7\u09AE", other: "\u0985\u09A8\u09CD\u09AF\u09BE\u09A8\u09CD\u09AF" }, Jr = { fetch: (...e) => fetch(...e) };
  async function Gt(e, t) {
    let a = pt().TELEGRAM_BOT_TOKEN;
    if (!a) return null;
    try {
      return await (await Jr.fetch(`https://api.telegram.org/bot${a}/${e}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(t) })).json();
    } catch {
      return null;
    }
  }
  function Xr(e) {
    if (!e) return "\u099F\u09C7\u09B2\u09BF\u0997\u09CD\u09B0\u09BE\u09AE\u09C7 \u09AA\u09CC\u0981\u099B\u09BE\u09A8\u09CB \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF (\u099F\u09CB\u0995\u09C7\u09A8 \u09A8\u09C7\u0987 \u09AC\u09BE \u09A8\u09C7\u099F\u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u0995 \u09B8\u09AE\u09B8\u09CD\u09AF\u09BE)\u0964";
    if (e.ok) return "";
    let t = String(e.description || ""), a = e.parameters && e.parameters.migrate_to_chat_id;
    return a ? `\u0997\u09CD\u09B0\u09C1\u09AA\u099F\u09BE \u09B8\u09C1\u09AA\u09BE\u09B0\u0997\u09CD\u09B0\u09C1\u09AA \u09B9\u09AF\u09BC\u09C7 \u0997\u09C7\u099B\u09C7, \u09A8\u09A4\u09C1\u09A8 \u0986\u0987\u09A1\u09BF ${a}\u0964 Supabase Secrets \u098F TELEGRAM_CHAT_ID \u098F\u099F\u09BE \u09A6\u09BF\u09AF\u09BC\u09C7 \u09AC\u09A6\u09B2\u09BE\u09A8\u0964` : /chat not found/i.test(t) ? "TELEGRAM_CHAT_ID \u09AD\u09C1\u09B2, \u0985\u09A5\u09AC\u09BE \u09AC\u099F \u0997\u09CD\u09B0\u09C1\u09AA\u09C7 \u09AF\u09CB\u0997 \u0995\u09B0\u09BE \u09A8\u09C7\u0987\u0964 \u0997\u09CD\u09B0\u09C1\u09AA\u09C7 /id \u09B2\u09BF\u0996\u09C7 \u09B8\u09A0\u09BF\u0995 \u0986\u0987\u09A1\u09BF \u09A8\u09BF\u09A8\u0964" : /kicked|not a member|bot was blocked/i.test(t) ? "\u09AC\u099F\u0995\u09C7 \u0997\u09CD\u09B0\u09C1\u09AA \u09A5\u09C7\u0995\u09C7 \u09B8\u09B0\u09BE\u09A8\u09CB \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964 \u0986\u09AC\u09BE\u09B0 \u0997\u09CD\u09B0\u09C1\u09AA\u09C7 \u09AF\u09CB\u0997 \u0995\u09B0\u09C1\u09A8\u0964" : /not enough rights|have no rights/i.test(t) ? "\u0997\u09CD\u09B0\u09C1\u09AA\u09C7 \u09AC\u099F\u09C7\u09B0 \u09AE\u09C7\u09B8\u09C7\u099C \u09AA\u09BE\u09A0\u09BE\u09A8\u09CB\u09B0 \u0985\u09A8\u09C1\u09AE\u09A4\u09BF \u09A8\u09C7\u0987\u0964 \u09AC\u099F\u0995\u09C7 Admin \u09AC\u09BE\u09A8\u09BE\u09A8\u0964" : /unauthorized/i.test(t) ? "TELEGRAM_BOT_TOKEN \u09AD\u09C1\u09B2\u0964 BotFather \u09A5\u09C7\u0995\u09C7 \u0986\u09AC\u09BE\u09B0 \u099F\u09CB\u0995\u09C7\u09A8 \u09A8\u09BF\u09A8\u0964" : "\u099F\u09C7\u09B2\u09BF\u0997\u09CD\u09B0\u09BE\u09AE \u09AC\u09B2\u099B\u09C7: " + t.slice(0, 160);
  }
  async function Zr(e) {
    let t = Xr(e), a = C.doc("tgStatus/last");
    try {
      await a.set(t ? { error: t, at: Date.now() } : { error: "", okAt: Date.now() }, { merge: !0 });
    } catch {
    }
  }
  async function Tn(e, t, a, n = {}) {
    let s = C.doc(`supportThreads/${e}`), o = Date.now();
    await C.collection(`supportThreads/${e}/msgs`).doc().set({ from: t, text: a, at: o, ...n });
    let r = { lastAt: o, lastText: a.slice(0, 120), lastFrom: t };
    t === "user" ? (r.unreadStaff = qs.increment(1), r.status = "open") : (r.unreadUser = qs.increment(1), r.unreadStaff = 0), await s.set(r, { merge: !0 });
  }
  var yu = /* @__PURE__ */ new Set(["ki", "kivabe", "keno", "ami", "amar", "the", "is", "how", "what", "to", "a", "and", "my", "i", "\u0995\u09BF", "\u0995\u09C0", "\u0995\u09BF\u09AD\u09BE\u09AC\u09C7", "\u0995\u09C0\u09AD\u09BE\u09AC\u09C7", "\u0995\u09C7\u09A8", "\u0986\u09AE\u09BF", "\u0986\u09AE\u09BE\u09B0", "\u0986\u09AE\u09BE\u0995\u09C7", "\u0995\u09B0\u09AC", "\u0995\u09B0\u09AC\u09CB", "\u0995\u09B0\u09A4\u09C7", "\u09B9\u09AC\u09C7", "\u09AF\u09BE\u09AF\u09BC", "\u09AF\u09BE\u09AC\u09C7", "\u09A8\u09BE", "\u0993", "\u098F\u09AC\u0982", "\u098F\u09B0", "\u098F\u099F\u09BE", "\u0995\u09CB\u09A5\u09BE\u09AF\u09BC", "\u0995\u09A4", "\u099F\u09BE", "\u099F\u09BF", "\u09A6\u09BF\u09AF\u09BC\u09C7", "\u09A5\u09C7\u0995\u09C7", "\u099C\u09A8\u09CD\u09AF", "\u0986\u099B\u09C7", "\u09A8\u09C7\u0987"]), Hs = (e) => String(e || "").toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim(), Hr = (e) => Hs(e).split(" ").filter((t) => t.length > 1 && !yu.has(t));
  function Ks(e, t) {
    let a = " " + Hs(t) + " ", n = new Set(Hr(t));
    if (!n.size) return null;
    let s = null, o = 0;
    for (let r of Array.isArray(e) ? e : []) {
      if (!r || !r.answer || r.bot === !1) continue;
      let i = 0;
      for (let u of String(r.keys || "").split(",").map(Hs).filter(Boolean)) (a.includes(" " + u + " ") || u.length >= 4 && a.includes(u)) && (i += 3);
      let d = [...new Set(Hr(r.question))], c = d.filter((u) => n.has(u)).length;
      d.length && c >= 2 && c / d.length >= 0.5 && (i += c), i > o && (o = i, s = r);
    }
    return o >= 2 ? s : null;
  }
  async function bu(e, t, a) {
    let n = await Sn();
    if (n.botAuto === !1) return null;
    let s = Ks(n.faqs, t);
    if (!s) return null;
    let o = String(s.id || s.question).slice(0, 60);
    return a && a.botFaq === o && W(a.botAt) > Date.now() - 30 * 6e4 ? null : (await Tn(e, "staff", `${String(s.answer).slice(0, 900)}

\u{1F916} \u09B8\u09CD\u09AC\u09AF\u09BC\u0982\u0995\u09CD\u09B0\u09BF\u09AF\u09BC \u0989\u09A4\u09CD\u09A4\u09B0\u0964 \u0986\u09B0\u09CB \u09B8\u09BE\u09B9\u09BE\u09AF\u09CD\u09AF \u09B2\u09BE\u0997\u09B2\u09C7 \u09B2\u09BF\u0996\u09C1\u09A8 \u2014 \u09B8\u09BE\u09AA\u09CB\u09B0\u09CD\u099F \u099F\u09BF\u09AE \u09A6\u09C7\u0996\u09AC\u09C7\u0964`, { via: "bot", by: "bot" }), await C.doc(`supportThreads/${e}`).set({ botFaq: o, botAt: Date.now(), unreadStaff: qs.increment(1) }, { merge: !0 }), s);
  }
  oe.supportSend = Ce({ region: Te }, async (e) => {
    await qt().requireFeature("chat");
    let t = v.authUid(e), a = e.data || {}, n = v.str(a.text, { min: 1, max: 1e3, label: "Message" }), s = wu.includes(a.topic) ? a.topic : "other", o = (await C.doc(`users/${t}`).get()).data() || {}, r = C.doc(`supportThreads/${t}`), i = await r.get(), d = i.exists ? i.data() : {}, c = Math.floor(Date.now() / 36e5), u = d.rateHour === c ? W(d.rateCount) : 0;
    if (u >= 30) throw new He("resource-exhausted", "\u0985\u09A8\u09C7\u0995 \u09AE\u09C7\u09B8\u09C7\u099C \u09AA\u09BE\u09A0\u09BF\u09AF\u09BC\u09C7\u099B\u09C7\u09A8, \u098F\u0995\u099F\u09C1 \u09AA\u09B0\u09C7 \u0986\u09AC\u09BE\u09B0 \u09B2\u09BF\u0996\u09C1\u09A8\u0964");
    i.exists || await r.set({ uid: t, username: o.username || "", createdAt: Date.now(), unreadUser: 0, unreadStaff: 0 }), await r.set({ rateHour: c, rateCount: u + 1, topic: s, username: o.username || "" }, { merge: !0 }), await Tn(t, "user", n, { topic: s });
    let m = null;
    try {
      m = await bu(t, n, d);
    } catch (f) {
      console.error("botReply", f && f.message), m = null;
    }
    let l = pt().TELEGRAM_CHAT_ID;
    if (l) {
      let f = await Gt("sendMessage", { chat_id: l, text: `\u{1F198} ${o.username || "player"} \xB7 ${gu[s]}

${n}

${m ? `\u{1F916} \u09AC\u099F FAQ \u09A5\u09C7\u0995\u09C7 \u0989\u09A4\u09CD\u09A4\u09B0 \u09A6\u09BF\u09AF\u09BC\u09C7\u099B\u09C7: "${String(m.question).slice(0, 80)}"
` : ""}#U${t.slice(0, 8)} \u2014 \u098F\u0987 \u09AE\u09C7\u09B8\u09C7\u099C\u09C7 Reply \u09A6\u09BF\u09B2\u09C7 \u09AA\u09CD\u09B2\u09C7\u09AF\u09BC\u09BE\u09B0 \u09B8\u09BE\u0987\u099F\u09C7 \u0989\u09A4\u09CD\u09A4\u09B0 \u09AA\u09BE\u09AC\u09C7` });
      f && f.ok && f.result && await C.doc(`tgMap/${f.result.message_id}`).set({ uid: t, at: Date.now() }), await Zr(f);
    }
    return { ok: !0 };
  });
  oe.supportMine = Ce({ region: Te }, async (e) => {
    let t = v.authUid(e), a = await C.collection(`supportThreads/${t}/msgs`).orderBy("at", "desc").limit(60).get(), n = await C.doc(`supportThreads/${t}`).get();
    return n.exists && W(n.data().unreadUser) && await C.doc(`supportThreads/${t}`).update({ unreadUser: 0 }), { msgs: a.docs.map((s) => {
      let o = s.data();
      return { from: o.from, text: o.text, at: o.at, via: o.via || "" };
    }).reverse() };
  });
  oe.adminSupportList = Ce({ region: Te }, async (e) => (v.requireRole(e, ["super", "support"]), {
    threads: (await C.collection("supportThreads").orderBy("lastAt", "desc").limit(100).get()).docs.map((a) => {
      let n = a.data();
      return { uid: a.id, username: n.username || "", lastAt: n.lastAt || 0, lastText: n.lastText || "", lastFrom: n.lastFrom || "", unread: W(n.unreadStaff), topic: n.topic || "" };
    }),
    telegram: !!(pt().TELEGRAM_BOT_TOKEN && pt().TELEGRAM_CHAT_ID),
    tgError: await (async () => {
      try {
        let a = await C.doc("tgStatus/last").get();
        return a.exists ? String(a.data().error || "") : "";
      } catch {
        return "";
      }
    })()
  }));
  oe.adminSupportThread = Ce({ region: Te }, async (e) => {
    v.requireRole(e, ["super", "support"]);
    let t = v.str((e.data || {}).uid, { max: 80 }), a = await C.collection(`supportThreads/${t}/msgs`).orderBy("at", "desc").limit(100).get(), n = await C.doc(`supportThreads/${t}`).get();
    return n.exists && W(n.data().unreadStaff) && await C.doc(`supportThreads/${t}`).update({ unreadStaff: 0 }), { username: n.exists && n.data().username || "", msgs: a.docs.map((s) => {
      let o = s.data();
      return { from: o.from, text: o.text, at: o.at, via: o.via || "" };
    }).reverse() };
  });
  oe.adminSupportReply = Ce({ region: Te }, async (e) => {
    let t = v.requireRole(e, ["super", "support"]), a = e.data || {}, n = v.str(a.uid, { max: 80 }), s = v.str(a.text, { min: 1, max: 1e3, label: "Message" });
    if (!(await C.doc(`supportThreads/${n}`).get()).exists) throw new He("not-found", "Chat not found.");
    return await Tn(n, "staff", s, { by: t, via: "panel" }), await C.runTransaction(async (o) => {
      v.notify(o, n, "Support replied", s.slice(0, 140), "support");
    }), { ok: !0 };
  });
  oe.adminSupportClose = Ce({ region: Te }, async (e) => {
    v.requireRole(e, ["super", "support"]);
    let t = v.str((e.data || {}).uid, { max: 80 });
    return await C.doc(`supportThreads/${t}`).set({ status: "closed", unreadStaff: 0 }, { merge: !0 }), { ok: !0 };
  });
  oe.adminTelegramSetup = Ce({ region: Te }, async (e) => {
    v.requireRole(e, ["super"]);
    let t = pt();
    if (!t.TELEGRAM_BOT_TOKEN) throw new He("failed-precondition", "Supabase Secrets \u098F TELEGRAM_BOT_TOKEN \u09A8\u09C7\u0987\u0964");
    if (!t.TELEGRAM_WEBHOOK_SECRET) throw new He("failed-precondition", "Supabase Secrets \u098F TELEGRAM_WEBHOOK_SECRET \u09A8\u09C7\u0987\u0964");
    let a = await Gt("getMe", {});
    if (!a || !a.ok) throw new He("failed-precondition", "\u09AC\u099F\u09C7\u09B0 \u099F\u09CB\u0995\u09C7\u09A8 \u0995\u09BE\u099C \u0995\u09B0\u099B\u09C7 \u09A8\u09BE\u0964");
    let n = `${String(t.SUPABASE_URL || "").replace(/\/+$/, "")}/functions/v1/api/tg`, s = await Gt("setWebhook", { url: n, secret_token: t.TELEGRAM_WEBHOOK_SECRET, allowed_updates: ["message"] });
    if (!s || !s.ok) throw new He("failed-precondition", "Webhook \u09B8\u09C7\u099F \u09B9\u09AF\u09BC\u09A8\u09BF: " + (s && s.description || "unknown"));
    if (!t.TELEGRAM_CHAT_ID)
      return { ok: !0, bot: a.result.username, chat: !1 };
    let o = await Gt("sendMessage", { chat_id: t.TELEGRAM_CHAT_ID, text: "\u2705 DEEMBD \u09B8\u09BE\u09AA\u09CB\u09B0\u09CD\u099F \u09AC\u099F \u099A\u09BE\u09B2\u09C1 \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964" });
    if (await Zr(o), !o || !o.ok) throw new He("failed-precondition", "\u09AC\u099F \u09B8\u0982\u09AF\u09C1\u0995\u09CD\u09A4 \u09B9\u09AF\u09BC\u09C7\u099B\u09C7, \u0995\u09BF\u09A8\u09CD\u09A4\u09C1 \u0997\u09CD\u09B0\u09C1\u09AA\u09C7 \u09AE\u09C7\u09B8\u09C7\u099C \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF: " + Xr(o));
    return { ok: !0, bot: a.result.username, chat: !0 };
  });
  async function Qr(e) {
    let t = e && e.message;
    if (!t || typeof t.text != "string") return;
    let a = String(t.chat && t.chat.id), n = t.text.trim();
    if (/^\/(id|start)\b/.test(n)) {
      await Gt("sendMessage", { chat_id: a, text: `\u098F\u0987 \u099A\u09CD\u09AF\u09BE\u099F\u09C7\u09B0 \u0986\u0987\u09A1\u09BF: ${a}
\u098F\u099F\u09BE Supabase Secrets \u098F TELEGRAM_CHAT_ID \u09B9\u09BF\u09B8\u09C7\u09AC\u09C7 \u09AC\u09B8\u09BE\u09A8\u0964` });
      return;
    }
    if (t.chat && t.chat.type === "private" && a !== String(pt().TELEGRAM_CHAT_ID || "")) {
      let d = await Sn(), c = d.botAuto === !1 ? null : Ks(d.faqs, n), u = String(pt().SITE_URL || "").replace(/\/+$/, "");
      await Gt("sendMessage", { chat_id: a, text: c ? `${String(c.answer).slice(0, 900)}

\u{1F916} \u09B8\u09CD\u09AC\u09AF\u09BC\u0982\u0995\u09CD\u09B0\u09BF\u09AF\u09BC \u0989\u09A4\u09CD\u09A4\u09B0\u0964${u ? ` \u0986\u09B0\u09CB \u09B8\u09BE\u09B9\u09BE\u09AF\u09CD\u09AF\u09C7\u09B0 \u099C\u09A8\u09CD\u09AF \u09B8\u09BE\u0987\u099F\u09C7\u09B0 \u09B8\u09BE\u09AA\u09CB\u09B0\u09CD\u099F \u099A\u09CD\u09AF\u09BE\u099F\u09C7 \u09B2\u09BF\u0996\u09C1\u09A8: ${u}` : ""}` : `\u0986\u09AA\u09A8\u09BE\u09B0 \u09AA\u09CD\u09B0\u09B6\u09CD\u09A8\u09C7\u09B0 \u0989\u09A4\u09CD\u09A4\u09B0 \u098F\u0996\u09BE\u09A8\u09C7 \u09AA\u09BE\u0993\u09AF\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964${u ? ` \u09B8\u09BE\u0987\u099F\u09C7 \u09B2\u0997\u0987\u09A8 \u0995\u09B0\u09C7 \u09B8\u09BE\u09AA\u09CB\u09B0\u09CD\u099F \u099A\u09CD\u09AF\u09BE\u099F\u09C7 \u09B2\u09BF\u0996\u09C1\u09A8: ${u}` : " \u09B8\u09BE\u0987\u099F\u09C7 \u09B2\u0997\u0987\u09A8 \u0995\u09B0\u09C7 \u09B8\u09BE\u09AA\u09CB\u09B0\u09CD\u099F \u099A\u09CD\u09AF\u09BE\u099F\u09C7 \u09B2\u09BF\u0996\u09C1\u09A8\u0964"}` });
      return;
    }
    if (!pt().TELEGRAM_CHAT_ID || a !== String(pt().TELEGRAM_CHAT_ID)) return;
    let s = t.reply_to_message;
    if (!s) return;
    let o = await C.doc(`tgMap/${s.message_id}`).get();
    if (!o.exists) return;
    let r = o.data().uid, i = t.from && (t.from.first_name || t.from.username) || "Support";
    await Tn(r, "staff", n.slice(0, 1e3), { via: "telegram", by: `tg:${i}` }), await C.runTransaction(async (d) => {
      v.notify(d, r, "Support replied", n.slice(0, 140), "support");
    }), await Gt("sendMessage", { chat_id: a, text: "\u2713 \u09AA\u09CD\u09B2\u09C7\u09AF\u09BC\u09BE\u09B0\u0995\u09C7 \u09AA\u09BE\u09A0\u09BE\u09A8\u09CB \u09B9\u09AF\u09BC\u09C7\u099B\u09C7", reply_to_message_id: t.message_id });
  }
  Qr.__kind = "hook";
  oe.telegramHook = Qr;
  oe.__net = Jr;
  oe.__faq = { faqMatch: Ks };
  var Oa = null;
  try {
    Oa = St();
  } catch {
    Oa = null;
  }
  var ei = (e) => ia(e && e.createdAt), Au = () => {
    let e = new Date(Date.now() + 216e5);
    return e.setUTCHours(0, 0, 0, 0), e.getTime() - 6 * 36e5;
  }, Fr = (e, t) => ({
    kind: "deposit",
    id: e,
    trxId: t.trxId || "",
    username: t.username || "",
    uid: t.uid || "",
    method: t.methodName || t.methodId || "",
    amount: W(t.amount),
    from: t.senderNumber || "",
    to: t.accountNumber || "",
    holder: t.holderName || "",
    status: t.status || "",
    at: ei(t),
    reviewedBy: t.reviewedBy || "",
    shot: t.screenshotPath || "",
    shotStore: t.screenshotStore || "",
    bank: t.bankName ? `${t.bankName}${t.branch ? ", " + t.branch : ""}` : ""
  }), ku = (e, t) => ({
    kind: "withdraw",
    id: e,
    trxId: t.payTrxId || "",
    username: t.username || "",
    uid: t.uid || "",
    method: t.methodName || t.methodId || "",
    amount: W(t.net || t.amount),
    from: t.fromNumber || "",
    to: t.accountNumber || "",
    holder: t.holderName || "",
    status: t.status || "",
    at: ei(t),
    reviewedBy: t.reviewedBy || "",
    shot: t.proofKey || "",
    shotStore: t.proofKey ? "s3" : "",
    bank: t.bankName ? `${t.bankName}${t.branch ? ", " + t.branch : ""}` : ""
  });
  async function _u(e, t, a, n) {
    let s = "%" + a.replace(/[\\%_]/g, (i) => "\\" + i) + "%", o = t.map((i, d) => `coalesce(data->>'${i}','') ilike $1`).join(" or ");
    return (await Oa.sql.unsafe(`select id, data from public.docs where collection = $2 and (${o}) order by coalesce((data->'createdAt'->>'__ts')::bigint, 0) desc limit ${n}`, [s, e])).map((i) => [i.id, i.data]);
  }
  async function Su(e, t, a, n) {
    let s = await C.collection(e).orderBy("createdAt", "desc").limit(5e3).get(), o = a.toLowerCase();
    return s.docs.filter((r) => t.some((i) => String(r.data()[i] || "").toLowerCase().includes(o))).slice(0, n).map((r) => [r.id, r.data()]);
  }
  oe.adminTrxSearch = Ce({ region: Te, timeoutSeconds: 60 }, async (e) => {
    v.requireRole(e, ["super", "finance", "support"]);
    let t = e.data || {}, a = ["deposit", "withdraw"].includes(t.kind) ? t.kind : "all", n = ["today", "approved", "pending", "dup"].includes(t.list) ? t.list : "";
    if (n === "dup") {
      let i = await C.collection("auditLogs").where("action", "==", "duplicate_trx_attempt").orderBy("at", "desc").limit(60).get(), d = [...new Set(i.docs.map((u) => u.data().actorUid).filter(Boolean))], c = {};
      return (await Promise.all(d.map((u) => C.doc(`users/${u}`).get()))).forEach((u) => {
        u.exists && (c[u.id] = u.data().username || "");
      }), { results: i.docs.map((u) => {
        let m = u.data(), l = m.detail || {};
        return { kind: "dup", id: u.id, trxId: l.trxId || "", method: l.methodId || "", username: c[m.actorUid] || "", uid: m.actorUid || "", count: W(l.count), at: ia(m.at) };
      }) };
    }
    if (n) {
      let d = (await C.collection("deposits").where("createdAt", ">=", Au()).orderBy("createdAt", "desc").limit(500).get()).docs.map((c) => Fr(c.id, c.data()));
      return n !== "today" && (d = d.filter((c) => c.status === n)), { results: d.slice(0, 200) };
    }
    let s = v.str(t.q, { min: 2, max: 60, label: "Search" }), o = Oa && Oa.sql ? _u : Su, r = [];
    return a !== "withdraw" && (await o("deposits", ["trxId", "senderNumber", "username", "accountNumber"], s, 40)).forEach(([i, d]) => r.push(Fr(i, d))), a !== "deposit" && (await o("withdrawals", ["payTrxId", "accountNumber", "username", "fromNumber"], s, 40)).forEach(([i, d]) => r.push(ku(i, d))), r.sort((i, d) => d.at - i.at), { results: r.slice(0, 60) };
  });
});

// src/tgadmin.js
var Ua = I((Ft) => {
  "use strict";
  var { onCall: In } = Z(), ot = G(), { db: Q, admin: ai, HttpsError: Ht, REGION: Cn } = ot, ze = () => globalThis.__ENV || process.env, ni = { fetch: (...e) => fetch(...e) }, zs = (e) => Number.isFinite(Number(e)) ? Number(e) : 0, ti = () => new Date(Date.now() + 6 * 36e5).toISOString().slice(0, 10), Vs = (e) => {
    let t = String(e || "");
    return t.length > 7 ? t.slice(0, 3) + "xxxx" + t.slice(-3) : t;
  }, $n = (e) => "\u09F3" + Number(e || 0).toLocaleString("en-IN"), ce = (e) => String(e ?? "").replace(/[&<>]/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[t]), ca = () => !!(ze().TELEGRAM_ADMIN_BOT_TOKEN && ze().TELEGRAM_ADMIN_CHAT_ID);
  async function ht(e, t) {
    let a = ze().TELEGRAM_ADMIN_BOT_TOKEN;
    if (!a) return null;
    try {
      return await (await ni.fetch(`https://api.telegram.org/bot${a}/${e}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(t) })).json();
    } catch {
      return null;
    }
  }
  var En = (e, t = {}) => ht("sendMessage", { chat_id: ze().TELEGRAM_ADMIN_CHAT_ID, text: e, parse_mode: "HTML", disable_web_page_preview: !0, ...t }), Fe = (e, t, a = {}) => ht("sendMessage", { chat_id: e, text: t, parse_mode: "HTML", disable_web_page_preview: !0, ...a }), Nn = (e) => ({ reply_markup: { inline_keyboard: e } });
  async function si(e) {
    let t = await Q.doc(`tgAdmins/${e}`).get();
    if (!t.exists) return null;
    let a = t.data().uid, n = null;
    try {
      n = await ai.auth().getUser(a);
    } catch {
      return null;
    }
    let s = n.customClaims || {};
    return n.disabled || s.admin !== !0 ? null : { uid: a, claims: s, name: t.data().name || "" };
  }
  async function vn(e, t, a) {
    let n = Js()[t];
    if (!n) throw new Ht("not-found", "Unknown action.");
    return n({ data: a, auth: { uid: e.uid, token: { ...e.claims, uid: e.uid } }, fn: t, rawRequest: { headers: { "user-agent": "telegram-admin-bot" }, ip: "" } });
  }
  var Ys = async (e) => await $t().__ctl.ownerUid() === e;
  async function oi(e, t, a) {
    a && a.ok && a.result && await Q.doc(`tgAdminMsg/${e}_${t}`).set({ chat: a.result.chat.id, mid: a.result.message_id, at: Date.now() });
  }
  async function Tu(e) {
    if (!ca()) return;
    let t = await Q.doc(`deposits/${e}`).get();
    if (!t.exists) return;
    let a = t.data(), n = `\u{1F4B0} <b>\u09A8\u09A4\u09C1\u09A8 \u09A1\u09BF\u09AA\u09CB\u099C\u09BF\u099F</b> #${ce(e.slice(-6))}
${ce(a.username || "")} \xB7 <b>${$n(a.amount)}</b> \xB7 ${ce(a.methodName || a.methodId)}
TrxID: <code>${ce(a.trxId)}</code>
\u09AA\u09BE\u09A0\u09BE\u09A8\u09CB: ${ce(Vs(a.senderNumber))} \u2192 ${ce(Vs(a.accountNumber))}`;
    await oi("dep", e, await En(n, Nn([[{ text: "\u2705 \u0985\u09A8\u09C1\u09AE\u09CB\u09A6\u09A8", callback_data: `d:a:${e}` }, { text: "\u274C \u09AC\u09BE\u09A4\u09BF\u09B2", callback_data: `d:r:${e}` }], [{ text: "\u23F3 \u09AA\u09CD\u09B0\u09B8\u09C7\u09B8\u09BF\u0982", callback_data: `d:p:${e}` }]])));
  }
  async function vu(e) {
    if (!ca()) return;
    let t = await Q.doc(`withdrawals/${e}`).get();
    if (!t.exists) return;
    let a = t.data(), n = `\u{1F4E4} <b>\u09A8\u09A4\u09C1\u09A8 \u0989\u0987\u09A5\u09A1\u09CD\u09B0</b> #${ce(e.slice(-6))}
${ce(a.username || "")} \xB7 <b>${$n(a.net || a.amount)}</b> \u09AA\u09BE\u09A0\u09BE\u09A4\u09C7 \u09B9\u09AC\u09C7 \xB7 ${ce(a.methodName || a.methodId)}
\u09A8\u09AE\u09CD\u09AC\u09B0: <code>${ce(a.accountNumber)}</code>${a.holderName ? " \xB7 " + ce(a.holderName) : ""}
(\u099F\u09BE\u0995\u09BE \u09AA\u09BE\u09A0\u09BE\u09A8\u09CB\u09B0 \u09AA\u09B0\u09C7\u0987 "\u09AA\u09BE\u09A0\u09BE\u09A8\u09CB \u09B9\u09AF\u09BC\u09C7\u099B\u09C7" \u099A\u09BE\u09AA\u09C1\u09A8)`;
    await oi("wd", e, await En(n, Nn([[{ text: "\u2705 \u09AA\u09BE\u09A0\u09BE\u09A8\u09CB \u09B9\u09AF\u09BC\u09C7\u099B\u09C7", callback_data: `w:a:${e}` }, { text: "\u274C \u09AC\u09BE\u09A4\u09BF\u09B2", callback_data: `w:r:${e}` }]])));
  }
  async function ri(e, t, a) {
    if (!ca()) return;
    let n = await Q.doc(`tgAdminMsg/${e}_${t}`).get();
    if (!n.exists) return;
    let { chat: s, mid: o } = n.data();
    await ht("editMessageReplyMarkup", { chat_id: s, message_id: o, reply_markup: { inline_keyboard: [] } }), await ht("sendMessage", { chat_id: s, text: a, reply_to_message_id: o, parse_mode: "HTML" }), await n.ref.delete();
  }
  async function $u(e, t, a, n) {
    if (!ca()) return;
    let s = await Q.doc(`users/${a}`).get(), o = ce(s.exists && (s.data().name || s.data().username) || "\u09B8\u09CD\u099F\u09BE\u09AB"), r = new Date(Date.now() + 6 * 36e5).toISOString().slice(11, 16);
    return ri(e, t, `${n ? "\u2705" : "\u274C"} ${o} ${e === "dep" ? n ? "\u0985\u09A8\u09C1\u09AE\u09CB\u09A6\u09A8 \u0995\u09B0\u09C7\u099B\u09C7\u09A8" : "\u09AC\u09BE\u09A4\u09BF\u09B2 \u0995\u09B0\u09C7\u099B\u09C7\u09A8" : n ? "\u09AA\u09BE\u09A0\u09BE\u09A8\u09CB \u09B9\u09AF\u09BC\u09C7\u099B\u09C7 \u09B2\u09BF\u0996\u09C7\u099B\u09C7\u09A8" : "\u09AC\u09BE\u09A4\u09BF\u09B2 \u0995\u09B0\u09C7\u099B\u09C7\u09A8"} \xB7 ${r}`);
  }
  var Nu = (e) => {
    Promise.resolve().then(e).catch(() => {
    });
  };
  async function Iu(e) {
    if (ca()) return En(ce(e));
    let t = Ws();
    if (t.__net && ze().TELEGRAM_BOT_TOKEN && ze().TELEGRAM_CHAT_ID)
      try {
        await t.__net.fetch(`https://api.telegram.org/bot${ze().TELEGRAM_BOT_TOKEN}/sendMessage`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ chat_id: ze().TELEGRAM_CHAT_ID, text: e }) });
      } catch {
      }
    return null;
  }
  Ft.adminTgLinkCode = In({ region: Cn }, async (e) => {
    let t = ot.authUid(e);
    if (e.auth.token.admin !== !0 || e.auth.token.role === "payout") throw new Ht("permission-denied", "\u09B6\u09C1\u09A7\u09C1 \u0985\u09CD\u09AF\u09BE\u09A1\u09AE\u09BF\u09A8\u09B0\u09BE \u099F\u09C7\u09B2\u09BF\u0997\u09CD\u09B0\u09BE\u09AE \u09B2\u09BF\u0982\u0995 \u0995\u09B0\u09A4\u09C7 \u09AA\u09BE\u09B0\u09AC\u09C7\u09A8\u0964");
    let a = String(1e5 + Math.floor(Math.random() * 9e5));
    await Q.doc(`tgLinkCodes/${a}`).set({ uid: t, exp: Date.now() + 10 * 6e4 });
    let n = await Q.doc(`users/${t}`).get();
    return { code: a, linked: !!(n.exists && n.data().tgAdminId), bot: ze().TELEGRAM_ADMIN_BOT_NAME || "" };
  });
  Ft.adminTgUnlink = In({ region: Cn }, async (e) => {
    let t = ot.authUid(e);
    if (e.auth.token.admin !== !0) throw new Ht("permission-denied", "Not allowed.");
    let a = typeof (e.data || {}).uid == "string" && e.data.uid ? e.data.uid : t;
    if (a !== t && !await Ys(t)) throw new Ht("permission-denied", "\u0985\u09A8\u09CD\u09AF\u09C7\u09B0 \u09B2\u09BF\u0982\u0995 \u09B6\u09C1\u09A7\u09C1 \u09AE\u09BE\u09B2\u09BF\u0995 \u0995\u09BE\u099F\u09A4\u09C7 \u09AA\u09BE\u09B0\u09AC\u09C7\u09A8\u0964");
    let n = await Q.doc(`users/${a}`).get(), s = n.exists ? n.data().tgAdminId : "";
    return s && await Q.doc(`tgAdmins/${s}`).delete(), await Q.doc(`users/${a}`).set({ tgAdminId: "" }, { merge: !0 }), ot.audit(null, t, "tg_unlinked", { uid: a }), { ok: !0 };
  });
  Ft.adminTgSetup = In({ region: Cn }, async (e) => {
    let t = await $t().__ctl.requireOwner(e), a = ze(), n = ["TELEGRAM_ADMIN_BOT_TOKEN", "TELEGRAM_ADMIN_CHAT_ID", "TELEGRAM_ADMIN_WEBHOOK_SECRET"].filter((d) => !a[d]);
    if (n.length) throw new Ht("failed-precondition", "Supabase Secrets \u098F \u09A8\u09C7\u0987: " + n.join(", "));
    let s = (a.SUPABASE_URL || "").replace(/\/+$/, ""), o = await ht("setWebhook", { url: `${s}/functions/v1/api/tgadmin`, secret_token: a.TELEGRAM_ADMIN_WEBHOOK_SECRET, allowed_updates: ["message", "callback_query"] });
    if (!o || !o.ok) throw new Ht("failed-precondition", "\u099F\u09C7\u09B2\u09BF\u0997\u09CD\u09B0\u09BE\u09AE webhook \u09AC\u09B8\u09C7\u09A8\u09BF: " + (o && o.description || "\u099F\u09CB\u0995\u09C7\u09A8 \u09AD\u09C1\u09B2 \u09AC\u09BE \u09A8\u09C7\u099F\u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u0995 \u09B8\u09AE\u09B8\u09CD\u09AF\u09BE"));
    let r = await En("\u2705 DEEMBD \u0985\u09CD\u09AF\u09BE\u09A1\u09AE\u09BF\u09A8 \u09AC\u099F \u099A\u09BE\u09B2\u09C1 \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964 \u09AA\u09CD\u09B0\u09A4\u09CD\u09AF\u09C7\u0995\u09C7 \u09B8\u09BE\u0987\u099F\u09C7\u09B0 Roles \u09AA\u09C7\u099C \u09A5\u09C7\u0995\u09C7 \u0995\u09CB\u09A1 \u09A8\u09BF\u09AF\u09BC\u09C7 \u098F\u0996\u09BE\u09A8\u09C7 /link \u0995\u09CB\u09A1 \u09B2\u09BF\u0996\u09C1\u09A8\u0964");
    if (!r || !r.ok) throw new Ht("failed-precondition", "\u0997\u09CD\u09B0\u09C1\u09AA\u09C7 \u09AE\u09C7\u09B8\u09C7\u099C \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF: " + (r && r.description || "") + " \u2014 TELEGRAM_ADMIN_CHAT_ID \u09A0\u09BF\u0995 \u0986\u099B\u09C7 \u0995\u09BF\u09A8\u09BE, \u09AC\u099F \u0997\u09CD\u09B0\u09C1\u09AA\u09C7 Admin \u0995\u09BF\u09A8\u09BE \u09A6\u09C7\u0996\u09C1\u09A8\u0964");
    let i = await Q.collection("tgAdmins").limit(50).get();
    return ot.audit(null, t, "tg_setup", {}), { ok: !0, linked: i.size };
  });
  Ft.adminTgStatus = In({ region: Cn }, async (e) => {
    ot.requireRole(e, ["super"]);
    let t = await Q.collection("tgAdmins").limit(50).get();
    return { configured: ca(), webhookSecret: !!ze().TELEGRAM_ADMIN_WEBHOOK_SECRET, linked: t.docs.map((a) => ({ tgId: a.id, uid: a.data().uid, name: a.data().name || "" })) };
  });
  async function Cu(e) {
    let t = e.chat && e.chat.id, a = e.from || {}, n = String(e.text || "").trim(), [s, ...o] = n.split(/\s+/), r = s.replace(/@\w+$/, "").toLowerCase();
    if (r === "/id" || r === "/start") return Fe(t, `\u098F\u0987 \u099A\u09CD\u09AF\u09BE\u099F\u09C7\u09B0 \u0986\u0987\u09A1\u09BF: <code>${t}</code>
\u0986\u09AA\u09A8\u09BE\u09B0 \u099F\u09C7\u09B2\u09BF\u0997\u09CD\u09B0\u09BE\u09AE \u0986\u0987\u09A1\u09BF: <code>${a.id}</code>`);
    if (r === "/link") {
      let u = String(o[0] || "").replace(/\D/g, ""), m = Q.doc(`tgLinkCodes/${u}`), l = u ? await m.get() : null;
      if (!l || !l.exists || zs(l.data().exp) < Date.now()) return Fe(t, "\u274C \u0995\u09CB\u09A1 \u09AD\u09C1\u09B2 \u09AC\u09BE \u09AE\u09C7\u09AF\u09BC\u09BE\u09A6 \u09B6\u09C7\u09B7\u0964 \u09B8\u09BE\u0987\u099F \u09A5\u09C7\u0995\u09C7 \u09A8\u09A4\u09C1\u09A8 \u0995\u09CB\u09A1 \u09A8\u09BF\u09A8\u0964");
      let f = l.data().uid;
      await m.delete();
      let p = await Q.doc(`users/${f}`).get(), h = p.exists ? p.data().tgAdminId : "";
      h && h !== String(a.id) && await Q.doc(`tgAdmins/${h}`).delete();
      let w = null;
      try {
        w = await ai.auth().getUser(f);
      } catch {
      }
      let y = w && w.customClaims || {};
      if (!w || w.disabled || y.admin !== !0) return Fe(t, "\u274C \u098F\u0987 \u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F \u09B8\u09CD\u099F\u09BE\u09AB \u09A8\u09AF\u09BC \u09AC\u09BE \u09AC\u09CD\u09B2\u0995 \u0995\u09B0\u09BE\u0964");
      let S = p.exists && (p.data().name || p.data().username) || "";
      return await Q.doc(`tgAdmins/${a.id}`).set({ uid: f, name: S, role: y.role || "", at: Date.now() }), await Q.doc(`users/${f}`).set({ tgAdminId: String(a.id) }, { merge: !0 }), ot.audit(null, f, "tg_linked", { tgId: a.id }), Fe(t, `\u2705 \u09B2\u09BF\u0982\u0995 \u09B9\u09AF\u09BC\u09C7\u099B\u09C7: ${ce(S)} \xB7 ${ce(y.role || "")}`);
    }
    let i = await si(a.id);
    if (!i)
      return r.startsWith("/") ? Fe(t, "\u0986\u09AA\u09A8\u09BF \u09B2\u09BF\u0982\u0995 \u0995\u09B0\u09BE \u09A8\u09C7\u0987\u0964 \u09B8\u09BE\u0987\u099F\u09C7\u09B0 Roles \u09AA\u09C7\u099C \u09A5\u09C7\u0995\u09C7 \u0995\u09CB\u09A1 \u09A8\u09BF\u09AF\u09BC\u09C7 /link \u0995\u09CB\u09A1 \u09B2\u09BF\u0996\u09C1\u09A8\u0964") : null;
    let d = await Ys(i.uid);
    if (["/aaj", "/block", "/unblock", "/stop", "/start_wd"].includes(r) && !d) return Fe(t, "\u{1F512} \u098F\u0987 \u0995\u09AE\u09BE\u09A8\u09CD\u09A1 \u09B6\u09C1\u09A7\u09C1 \u09B8\u09BE\u0987\u099F\u09C7\u09B0 \u09AE\u09BE\u09B2\u09BF\u0995 (Super Admin) \u09A6\u09BF\u09A4\u09C7 \u09AA\u09BE\u09B0\u09AC\u09C7\u09A8\u0964");
    if (r === "/aaj") {
      let u = await Q.doc(`books/d_${ti()}`).get(), m = u.exists ? u.data() : {}, [l, f] = await Promise.all([Q.collection("deposits").where("status", "==", "pending").limit(500).get(), Q.collection("withdrawals").where("status", "==", "pending").limit(500).get()]);
      return Fe(t, `\u{1F4CA} <b>\u0986\u099C (${ti()})</b>
\u09A1\u09BF\u09AA\u09CB\u099C\u09BF\u099F: ${$n(m.dep)} (${zs(m.depN)}\u099F\u09BE)
\u0989\u0987\u09A5\u09A1\u09CD\u09B0: ${$n(m.wdNet)} (${zs(m.wdN)}\u099F\u09BE)
\u09AC\u09BE\u0995\u09BF: \u09A1\u09BF\u09AA\u09CB\u099C\u09BF\u099F ${l.size}\u099F\u09BE \xB7 \u0989\u0987\u09A5\u09A1\u09CD\u09B0 ${f.size}\u099F\u09BE
<i>\u09B9\u09BF\u09B8\u09BE\u09AC \u09AA\u09CD\u09B0\u09A4\u09BF \u09E7\u09EB \u09AE\u09BF\u09A8\u09BF\u099F\u09C7 \u0986\u09AA\u09A1\u09C7\u099F \u09B9\u09AF\u09BC\u0964</i>`);
    }
    if (r === "/block" || r === "/unblock") {
      let u = String(o[0] || "").replace(/^@/, "").toLowerCase();
      if (!u) return Fe(t, "\u09B2\u09BF\u0996\u09C1\u09A8: /block username");
      let m = await Q.collection("users").where("username", "==", u).limit(1).get();
      if (m.empty) return Fe(t, "\u274C \u098F\u0987 username \u09AA\u09BE\u0993\u09AF\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964");
      let l = m.docs[0], f = r === "/block";
      return Fe(t, `${f ? "\u26D4 \u09AC\u09CD\u09B2\u0995" : "\u2705 \u0986\u09A8\u09AC\u09CD\u09B2\u0995"} \u0995\u09B0\u09AC\u09C7\u09A8? ${ce(l.data().name || u)} (${ce(l.data().role || "")})`, Nn([[{ text: f ? "\u09B9\u09CD\u09AF\u09BE\u0981, \u09AC\u09CD\u09B2\u0995" : "\u09B9\u09CD\u09AF\u09BE\u0981, \u0986\u09A8\u09AC\u09CD\u09B2\u0995", callback_data: `b:${f ? 1 : 0}:${l.id}` }, { text: "\u09A8\u09BE", callback_data: "x" }]]));
    }
    if (r === "/stop" || r === "/start_wd") {
      let u = r === "/stop";
      return Fe(t, u ? "\u{1F6D1} \u09B8\u09AC \u0989\u0987\u09A5\u09A1\u09CD\u09B0 \u09B8\u09BE\u09AE\u09AF\u09BC\u09BF\u0995 \u09AC\u09A8\u09CD\u09A7 \u0995\u09B0\u09AC\u09C7\u09A8?" : "\u25B6\uFE0F \u0989\u0987\u09A5\u09A1\u09CD\u09B0 \u0986\u09AC\u09BE\u09B0 \u099A\u09BE\u09B2\u09C1 \u0995\u09B0\u09AC\u09C7\u09A8?", Nn([[{ text: u ? "\u09B9\u09CD\u09AF\u09BE\u0981, \u09AC\u09A8\u09CD\u09A7" : "\u09B9\u09CD\u09AF\u09BE\u0981, \u099A\u09BE\u09B2\u09C1", callback_data: u ? "s:1" : "s:0" }, { text: "\u09A8\u09BE", callback_data: "x" }]]));
    }
    return r === "/help" || r.startsWith("/") ? Fe(t, `\u0995\u09AE\u09BE\u09A8\u09CD\u09A1:
/id \u2014 \u0986\u0987\u09A1\u09BF \u09A6\u09C7\u0996\u09C1\u09A8
/link \u0995\u09CB\u09A1 \u2014 \u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F \u09B2\u09BF\u0982\u0995${d ? `
/aaj \u2014 \u0986\u099C\u0995\u09C7\u09B0 \u09B9\u09BF\u09B8\u09BE\u09AC
/block username \xB7 /unblock username
/stop \u2014 \u09B8\u09AC \u0989\u0987\u09A5\u09A1\u09CD\u09B0 \u09AC\u09A8\u09CD\u09A7 \xB7 /start_wd \u2014 \u099A\u09BE\u09B2\u09C1` : ""}`) : null;
  }
  async function Eu(e) {
    let t = String(e.data || ""), a = (d, c) => ht("answerCallbackQuery", { callback_query_id: e.id, text: d, show_alert: !!c });
    if (t === "x")
      return e.message && await ht("editMessageReplyMarkup", { chat_id: e.message.chat.id, message_id: e.message.message_id, reply_markup: { inline_keyboard: [] } }), a("\u09A0\u09BF\u0995 \u0986\u099B\u09C7");
    let n = await si(e.from && e.from.id);
    if (!n) return a("\u0986\u09AA\u09A8\u09BF \u09B2\u09BF\u0982\u0995 \u0995\u09B0\u09BE \u09A8\u09C7\u0987 \u09AC\u09BE \u09AC\u09CD\u09B2\u0995 \u0995\u09B0\u09BE\u0964", !0);
    let s = ce(n.name || "\u09B8\u09CD\u099F\u09BE\u09AB"), [o, r, i] = t.split(":");
    try {
      if (o === "d")
        return r === "p" ? (await vn(n, "markDepositProcessing", { depositId: i }), a("\u09AA\u09CD\u09B0\u09B8\u09C7\u09B8\u09BF\u0982 \u09A6\u09C7\u0996\u09BE\u09A8\u09CB \u09B9\u099A\u09CD\u099B\u09C7")) : (await vn(n, "reviewDeposit", { depositId: i, action: r === "a" ? "approve" : "reject", note: r === "r" ? "Rejected from Telegram" : "" }), ot.audit(null, n.uid, "tg_action", { kind: "deposit", id: i, action: r }), a(r === "a" ? "\u2705 \u0985\u09A8\u09C1\u09AE\u09CB\u09A6\u09A8 \u09B9\u09AF\u09BC\u09C7\u099B\u09C7" : "\u274C \u09AC\u09BE\u09A4\u09BF\u09B2 \u09B9\u09AF\u09BC\u09C7\u099B\u09C7"));
      if (o === "w")
        return await vn(n, "reviewWithdrawal", { withdrawalId: i, action: r === "a" ? "approve" : "reject", note: r === "r" ? "Rejected from Telegram" : "" }), ot.audit(null, n.uid, "tg_action", { kind: "withdraw", id: i, action: r }), a(r === "a" ? "\u2705 \u09AA\u09BE\u09A0\u09BE\u09A8\u09CB \u09B9\u09AF\u09BC\u09C7\u099B\u09C7 \u09AC\u09B2\u09C7 \u09B2\u09C7\u0996\u09BE \u09B9\u09B2\u09CB" : "\u274C \u09AC\u09BE\u09A4\u09BF\u09B2 \u09B9\u09AF\u09BC\u09C7\u099B\u09C7");
      if (o === "b")
        return await vn(n, "setStaffBlocked", { uid: i, blocked: r === "1", reason: "Telegram" }), e.message && await ht("editMessageText", { chat_id: e.message.chat.id, message_id: e.message.message_id, text: `${r === "1" ? "\u26D4 \u09AC\u09CD\u09B2\u0995" : "\u2705 \u0986\u09A8\u09AC\u09CD\u09B2\u0995"} \u09B9\u09AF\u09BC\u09C7\u099B\u09C7 \u2014 ${s}`, parse_mode: "HTML" }), a("\u09B9\u09AF\u09BC\u09C7\u099B\u09C7");
      if (o === "s") {
        if (!await Ys(n.uid)) return a("\u09B6\u09C1\u09A7\u09C1 \u09AE\u09BE\u09B2\u09BF\u0995", !0);
        let d = r === "1";
        return await Q.doc("settings/site").set({ withdraw: d ? { enabled: !1, notice: "\u0989\u0987\u09A5\u09A1\u09CD\u09B0 \u09B8\u09BE\u09AE\u09AF\u09BC\u09BF\u0995 \u09AC\u09A8\u09CD\u09A7 \u0986\u099B\u09C7\u0964 \u098F\u0995\u099F\u09C1 \u09AA\u09B0\u09C7 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09C1\u09A8\u0964" } : { enabled: !0 } }, { merge: !0 }), ot.audit(null, n.uid, d ? "wd_paused" : "wd_resumed", {}), e.message && await ht("editMessageText", { chat_id: e.message.chat.id, message_id: e.message.message_id, text: d ? "\u{1F6D1} \u09B8\u09AC \u0989\u0987\u09A5\u09A1\u09CD\u09B0 \u09AC\u09A8\u09CD\u09A7\u0964 \u099A\u09BE\u09B2\u09C1 \u0995\u09B0\u09A4\u09C7 /start_wd" : "\u25B6\uFE0F \u0989\u0987\u09A5\u09A1\u09CD\u09B0 \u0986\u09AC\u09BE\u09B0 \u099A\u09BE\u09B2\u09C1", parse_mode: "HTML" }), a("\u09B9\u09AF\u09BC\u09C7\u099B\u09C7");
      }
    } catch (d) {
      return a("\u274C " + String(d.message || d).slice(0, 180), !0);
    }
    return a("");
  }
  async function Du(e) {
    if (e) {
      if (e.callback_query) return Eu(e.callback_query);
      if (e.message && e.message.text) return Cu(e.message);
    }
  }
  Ft.tgadminHook = Du;
  Ft.__tga = { newDeposit: Tu, newWithdraw: vu, done: ri, doneBy: $u, alert: Iu, net: ni, mask: Vs, later: Nu };
});

// src/adminctl.js
var $t = I((Nt) => {
  "use strict";
  var { onCall: da } = Z(), de = G(), { db: Pe, admin: Dn, FieldValue: ii, HttpsError: Pa, REGION: ua } = de, wt = (e) => Number.isFinite(Number(e)) ? Number(e) : 0, Xs = () => new Date(Date.now() + 6 * 36e5).toISOString().slice(0, 10), ci = "settings/owner", di = "settings/staffLimits";
  async function la() {
    let e = await Pe.doc(ci).get();
    return e.exists && e.data().uid || "";
  }
  async function Mn(e) {
    let t = de.requireRole(e, ["super"]);
    if (e.auth.token.role !== "super") throw new Pa("permission-denied", "\u09B6\u09C1\u09A7\u09C1 Super Admin \u09AA\u09BE\u09B0\u09AC\u09C7\u09A8\u0964");
    let a = await la();
    if (a && a !== t) throw new Pa("permission-denied", "\u09B6\u09C1\u09A7\u09C1 \u09B8\u09BE\u0987\u099F\u09C7\u09B0 \u09AE\u09BE\u09B2\u09BF\u0995 (Super Admin) \u098F\u099F\u09BE \u0995\u09B0\u09A4\u09C7 \u09AA\u09BE\u09B0\u09AC\u09C7\u09A8\u0964");
    return t;
  }
  Nt.ownerInfo = da({ region: ua }, async (e) => {
    let t = de.requireRole(e, ["super", "finance", "support", "content"]), a = await la();
    !a && e.auth.token.role === "super" && (await Pe.runTransaction(async (s) => {
      let o = Pe.doc(ci), r = await s.get(o);
      if (r.exists && r.data().uid) {
        a = r.data().uid;
        return;
      }
      s.set(o, { uid: t, at: Date.now() }), a = t;
    }), de.audit(null, t, "owner_set", { uid: t }));
    let n = await Ba();
    return { ownerUid: a, isOwner: a === t, limits: n };
  });
  async function Ba() {
    let e = await Pe.doc(di).get(), t = e.exists ? e.data() : {};
    return { on: t.on === !0, maxOne: wt(t.maxOne), maxDay: wt(t.maxDay), credit: t.credit !== !1, idleMin: t.idleMin === void 0 ? 30 : wt(t.idleMin), code: t.code === !0 };
  }
  Nt.saveStaffLimits = da({ region: ua }, async (e) => {
    let t = await Mn(e), a = e.data || {}, n = (i, d) => {
      let c = Math.round(wt(i));
      if (c < 0 || c > 1e9) throw de.bad(d + " \u09A0\u09BF\u0995 \u09A8\u09AF\u09BC\u0964");
      return c;
    }, s = Math.round(wt(a.idleMin === void 0 ? 30 : a.idleMin));
    if (s < 0 || s > 240) throw de.bad("\u0985\u099F\u09CB \u09B2\u0997\u0986\u0989\u099F\u09C7\u09B0 \u09B8\u09AE\u09AF\u09BC \u09E6\u2013\u09E8\u09EA\u09E6 \u09AE\u09BF\u09A8\u09BF\u099F\u0964");
    let o = { on: a.on === !0, maxOne: n(a.maxOne, "\u098F\u0995\u09AC\u09BE\u09B0\u09C7\u09B0 \u09B8\u09C0\u09AE\u09BE"), maxDay: n(a.maxDay, "\u09A6\u09BF\u09A8\u09C7\u09B0 \u09B8\u09C0\u09AE\u09BE"), credit: a.credit !== !1, idleMin: s, updatedAt: Date.now(), updatedBy: t };
    if (o.on && (!o.maxOne || !o.maxDay)) throw de.bad("\u09B8\u09C0\u09AE\u09BE \u099A\u09BE\u09B2\u09C1 \u0995\u09B0\u09A4\u09C7 \u09A6\u09C1\u099F\u09CB \u0985\u0999\u09CD\u0995\u0987 \u09A6\u09BF\u09A8\u0964");
    if (o.on && o.maxOne > o.maxDay) throw de.bad("\u098F\u0995\u09AC\u09BE\u09B0\u09C7\u09B0 \u09B8\u09C0\u09AE\u09BE \u09A6\u09BF\u09A8\u09C7\u09B0 \u09B8\u09C0\u09AE\u09BE\u09B0 \u099A\u09C7\u09AF\u09BC\u09C7 \u09AC\u09C7\u09B6\u09BF \u09B9\u09A4\u09C7 \u09AA\u09BE\u09B0\u09C7 \u09A8\u09BE\u0964");
    let r = await Ba();
    if (o.code = a.code === void 0 ? r.code : a.code === !0, o.code && !r.code) {
      let i = e.auth.token.session_id, d = i ? await Pe.doc(`staffOk/${i}`).get() : null;
      if (!d || !d.exists || d.data().uid !== t) throw new Pa("failed-precondition", "CODE_TEST: \u0986\u0997\u09C7 \u098F\u0995\u09AC\u09BE\u09B0 \u0987\u09AE\u09C7\u0987\u09B2\u09C7\u09B0 \u0995\u09CB\u09A1 \u09A6\u09BF\u09AF\u09BC\u09C7 \u09AA\u09B0\u09C0\u0995\u09CD\u09B7\u09BE \u0995\u09B0\u09C1\u09A8, \u09A4\u09BE\u09B0\u09AA\u09B0 \u099A\u09BE\u09B2\u09C1 \u09B9\u09AC\u09C7\u0964");
    }
    await Pe.doc(di).set(o);
    try {
      Bs().__code.reset();
    } catch {
    }
    return de.audit(null, t, "staff_limits", o), { ok: !0 };
  });
  Nt.staffSession = da({ region: ua }, async (e) => {
    if (de.authUid(e), e.auth.token.admin !== !0) return { idleMin: 0 };
    let t = await Ba();
    return { idleMin: await la() === e.auth.uid ? 0 : t.idleMin };
  });
  Nt.setStaffBlocked = da({ region: ua }, async (e) => {
    let t = await Mn(e), a = e.data || {}, n = de.str(a.uid, { max: 128 }), s = a.blocked === !0, o = typeof a.reason == "string" ? a.reason.trim().slice(0, 200) : "";
    if (n === t) throw de.bad("\u09A8\u09BF\u099C\u09C7\u0995\u09C7 \u09AC\u09CD\u09B2\u0995 \u0995\u09B0\u09BE \u09AF\u09BE\u09AC\u09C7 \u09A8\u09BE\u0964");
    let r = await Dn.auth().getUser(n);
    if (!r.customClaims || r.customClaims.admin !== !0) throw de.bad("\u098F\u099F\u09BE \u09B8\u09CD\u099F\u09BE\u09AB \u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F \u09A8\u09AF\u09BC\u0964");
    return await Dn.auth().updateUser(n, { disabled: s }), await Dn.auth().revokeRefreshTokens(n), await Pe.doc(`users/${n}`).set({ staffBlocked: s, staffBlockReason: s ? o : "", staffBlockedAt: s ? Date.now() : 0 }, { merge: !0 }), de.audit(null, t, s ? "staff_blocked" : "staff_unblocked", { uid: n, reason: o }), { ok: !0 };
  });
  Nt.staffSignOutAll = da({ region: ua }, async (e) => {
    let t = await Mn(e), a = de.str((e.data || {}).uid, { max: 128 });
    return await Dn.auth().revokeRefreshTokens(a), de.audit(null, t, "staff_signed_out", { uid: a }), { ok: !0 };
  });
  var La = class extends Pa {
    constructor(t) {
      super("failed-precondition", t), this.overLimit = !0;
    }
  }, Mu = async (e) => e.auth.token.role === "super" && await la() === e.auth.uid;
  async function Ru(e) {
    if (e.auth.token.role === "super") {
      let a = await la();
      if (!a || a === e.auth.uid) return null;
    }
    let t = await Ba();
    return t.on ? t : null;
  }
  async function Ou(e, t, a, n) {
    if (!t) return null;
    let s = Pe.doc(`staffDaily/${a}_${Xs()}`), o = await e.get(s), r = o.exists ? wt(o.data().approved) : 0, i = wt(n);
    if (i > t.maxOne) throw new La(`\u09F3${i} \u0986\u09AA\u09A8\u09BE\u09B0 \u098F\u0995\u09AC\u09BE\u09B0\u09C7\u09B0 \u09B8\u09C0\u09AE\u09BE\u09B0 (\u09F3${t.maxOne}) \u09AC\u09C7\u09B6\u09BF \u2014 Super Admin-\u098F\u09B0 \u0985\u09A8\u09C1\u09AE\u09A4\u09BF\u09B0 \u099C\u09A8\u09CD\u09AF \u09AA\u09BE\u09A0\u09BE\u09A8\u09CB \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964`);
    if (r + i > t.maxDay) throw new La(`\u0986\u099C \u0986\u09AA\u09A8\u09BE\u09B0 \u09A6\u09BF\u09A8\u09C7\u09B0 \u09B8\u09C0\u09AE\u09BE (\u09F3${t.maxDay}) \u09AA\u09BE\u09B0 \u09B9\u09AF\u09BC\u09C7 \u09AF\u09BE\u09AC\u09C7 \u2014 Super Admin-\u098F\u09B0 \u0985\u09A8\u09C1\u09AE\u09A4\u09BF\u09B0 \u099C\u09A8\u09CD\u09AF \u09AA\u09BE\u09A0\u09BE\u09A8\u09CB \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964`);
    return () => e.set(s, { uid: a, day: Xs(), approved: ii.increment(i), count: ii.increment(1), at: Date.now() }, { merge: !0 });
  }
  async function Uu(e, t, a) {
    if (!(!e || !e.overLimit))
      try {
        await Pe.doc(t).update({ needsSuper: !0, needsSuperBy: a, needsSuperAt: Date.now(), needsSuperWhy: e.message }), de.audit(null, a, "over_limit", { path: t });
      } catch {
      }
  }
  var Pu = (e) => e && typeof e == "object" && e.__ts ? e.__ts : e && e.toMillis ? e.toMillis() : typeof e == "number" ? e : 0, ui = {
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
  }, Lu = { deposit_approved: "dep", withdraw_approved: "wd", payout_approved: "wd" };
  Nt.auditList = da({ region: ua }, async (e) => {
    if (de.requireRole(e, ["super"]), e.auth.token.role !== "super") throw new Pa("permission-denied", "\u09B6\u09C1\u09A7\u09C1 Super Admin\u0964");
    let t = e.data || {}, a = typeof t.actor == "string" ? t.actor.slice(0, 128) : "", n = typeof t.day == "string" && /^\d{4}-\d{2}-\d{2}$/.test(t.day) ? t.day : "", s = await Pe.collection("auditLogs").orderBy("at", "desc").limit(1500).get(), o = Xs(), r = (l) => new Date(l + 6 * 36e5).toISOString().slice(0, 10), i = s.docs.map((l) => {
      let f = l.data(), p = Pu(f.at);
      return { id: l.id, at: p, day: r(p), actor: f.actorUid || "", action: f.action || "", label: ui[f.action] || f.action || "", amount: wt(f.detail && (f.detail.amount ?? f.detail.net ?? f.detail.delta)), detail: f.detail || {} };
    }), d = {};
    i.filter((l) => l.day === o && l.actor).forEach((l) => {
      let f = d[l.actor] = d[l.actor] || { actor: l.actor, actions: 0, dep: 0, depN: 0, wd: 0, wdN: 0 };
      f.actions++;
      let p = Lu[l.action];
      p && (f[p] += Math.abs(l.amount), f[p + "N"]++);
    });
    let c = [...new Set(i.map((l) => l.actor).concat(Object.keys(d)).filter(Boolean))].slice(0, 200), u = {};
    return await Promise.all(c.map(async (l) => {
      let f = await Pe.doc(`users/${l}`).get();
      f.exists && (u[l] = f.data().name || f.data().username || "");
    })), { list: i.filter((l) => (!a || l.actor === a) && (!n || l.day === n)).slice(0, Math.min(300, Math.max(20, wt(t.limit) || 120))).map((l) => ({ ...l, name: u[l.actor] || (l.actor ? "\u09B8\u09BF\u09B8\u09CD\u099F\u09C7\u09AE/\u0985\u099C\u09BE\u09A8\u09BE" : "\u09B8\u09BF\u09B8\u09CD\u099F\u09C7\u09AE"), detail: void 0, uid: l.detail.uid || "", ref: l.detail.depositId || l.detail.withdrawalId || l.detail.path || "" })), today: Object.values(d).map((l) => ({ ...l, name: u[l.actor] || "" })), names: u };
  });
  async function Bu(e, t, a, n) {
    if (!t || t.admin !== !0) return;
    let s = String(a || "").replace(/\d+(\.\d+)+/g, "").slice(0, 200), o = Pe.doc(`staffDevices/${e}`), r = await o.get(), i = r.exists ? r.data().list || [] : [];
    if (i.includes(s) || (await o.set({ list: [s, ...i].slice(0, 12), at: Date.now() }, { merge: !0 }), !i.length)) return;
    let d = (await Pe.doc(`users/${e}`).get()).data() || {};
    try {
      await Ua().__tga.alert(`\u{1F514} \u09A8\u09A4\u09C1\u09A8 \u09A1\u09BF\u09AD\u09BE\u0987\u09B8 \u09A5\u09C7\u0995\u09C7 \u09B8\u09CD\u099F\u09BE\u09AB \u09B2\u0997\u0987\u09A8
${d.name || d.username || e} (${t.role || ""})
${String(a || "").slice(0, 120)}
IP: ${n || "-"}
\u0986\u09AA\u09A8\u09BF \u09A8\u09BE \u099A\u09BF\u09A8\u09B2\u09C7 \u09B8\u09BE\u0987\u099F \u09A5\u09C7\u0995\u09C7 \u09AC\u09CD\u09B2\u0995 \u0995\u09B0\u09C1\u09A8\u0964`);
    } catch {
    }
  }
  Nt.__ctl = { staffLoginCheck: Bu, ACT_BN: ui, ownerUid: la, requireOwner: Mn, getLimits: Ba, prep: Ru, txCheck: Ou, markWaiting: Uu, isOwnerCall: Mu, OverLimit: La };
});

// src/auth.js
var fi = I((xa) => {
  "use strict";
  var xu = wr(), { onCall: mi } = Z(), he = G(), { db: Le, admin: Zs, FieldValue: Kt, HttpsError: Qs, REGION: eo } = he, li = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", ju = () => Array.from({ length: 8 }, () => li[Se("crypto").randomInt(0, li.length)]).join("");
  async function Rn(e, t = "", a = "") {
    let n = Le.doc(`users/${e}`);
    if ((await n.get()).exists) return;
    let s = null;
    for (let o = 0; o < 8 && !s; o++) {
      let r = ju();
      try {
        await Le.doc(`referralCodes/${r}`).create({ uid: e }), s = r;
      } catch (i) {
        if (i.code !== 6 && !/ALREADY_EXISTS/.test(String(i))) throw i;
      }
    }
    if (!s) throw new Qs("internal", "Could not allocate referral code.");
    await Le.runTransaction(async (o) => {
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
        createdAt: Kt.serverTimestamp(),
        lastLoginAt: null,
        lastSeenAt: null
      }), he.bumpStats(o, { totalUsers: 1 }));
    });
  }
  xa.onAuthCreate = xu.region(eo).auth.user().onCreate((e) => Rn(e.uid, e.email || "", e.displayName || ""));
  xa.completeRegistration = mi({ region: eo }, async (e) => {
    let t = he.authUid(e), a = e.data || {}, n = he.str(a.name, { min: 2, max: 60, label: "Name" }), s = he.str(a.username, { min: 3, max: 20, label: "Username", pattern: /^[A-Za-z0-9_]+$/ }).toLowerCase(), o = he.str(a.phone, { min: 8, max: 16, label: "Phone", pattern: /^\+?[0-9]{8,15}$/ }), r = typeof a.referralCode == "string" ? a.referralCode.trim().toUpperCase() : "", i = await Zs.auth().getUser(t);
    await Rn(t, i.email || "", n);
    let d = "";
    if (r) {
      let c = await Le.doc(`referralCodes/${r}`).get();
      if (!c.exists) throw he.bad("Referral code not found.");
      if (c.data().uid === t) throw he.bad("You cannot use your own referral code.");
      d = c.data().uid;
    }
    return await Le.runTransaction(async (c) => {
      let u = Le.doc(`users/${t}`);
      if ((await c.get(u)).data().profileComplete) return;
      let l = Le.doc(`usernames/${s}`);
      if ((await c.get(l)).exists) throw new Qs("already-exists", "Username is already taken.");
      c.set(l, { uid: t }), c.update(u, { name: n, username: s, phone: o, referredBy: d, profileComplete: !0 });
    }), await Zs.auth().updateUser(t, { displayName: n }), { ok: !0 };
  });
  xa.bootstrap = mi({ region: eo }, async (e) => {
    let t = he.authUid(e), a = await Zs.auth().getUser(t);
    await Rn(t, a.email || "", a.displayName || "");
    let n = Le.doc(`users/${t}`), s = await he.siteSettings(), o = he.round2(Number(s.welcomeBonus) || 0), r = he.round2(Number(s.referral?.signupReward) || 0);
    if ((await Le.runTransaction(async (c) => {
      let m = (await c.get(n)).data();
      if (m.status !== "active") return { banned: !0 };
      let l = a.emailVerified && m.profileComplete && !m.signupRewardsGiven, f = null;
      l && m.referredBy && r > 0 && (f = await c.get(Le.doc(`users/${m.referredBy}`)));
      let p = { lastLoginAt: Kt.serverTimestamp(), lastSeenAt: Kt.serverTimestamp() };
      if (l && (p.signupRewardsGiven = !0, o > 0 && (p["balances.main"] = Kt.increment(o), he.ledger(c, { uid: t, type: "bonus", direction: "in", amount: o, bucket: "main", note: "Welcome bonus" }), he.notify(c, t, "Welcome!", `${o} welcome bonus has been added to your wallet.`, "bonus")), f && f.exists && f.data().status === "active")) {
        let h = m.referredBy;
        c.update(Le.doc(`users/${h}`), { "balances.referral": Kt.increment(r) }), he.ledger(c, { uid: h, type: "referral", direction: "in", amount: r, bucket: "referral", note: `Referral: ${m.username}` }), he.notify(c, h, "New referral", `${m.username} joined with your code. +${r}`, "referral"), c.set(Le.doc(`referrals/${t}`), {
          referrerUid: h,
          referredUid: t,
          referredName: m.username,
          rewardAmount: r,
          commissionTotal: 0,
          createdAt: Kt.serverTimestamp()
        }), he.bumpStats(c, { totalReferrals: 1 });
      }
      return c.update(n, p), { banned: !1 };
    })).banned) throw new Qs("permission-denied", "This account is banned.");
    let d = (e.rawRequest?.headers?.["x-forwarded-for"] || e.rawRequest?.ip || "").toString().split(",")[0].trim();
    await Le.collection("loginHistory").add({
      uid: t,
      at: Kt.serverTimestamp(),
      ip: d,
      ua: (e.rawRequest?.headers?.["user-agent"] || "").toString().slice(0, 300)
    });
    try {
      await $t().__ctl.staffLoginCheck(t, e.auth.token, (e.rawRequest?.headers?.["user-agent"] || "").toString(), d);
    } catch {
    }
    return { ok: !0, emailVerified: a.emailVerified };
  });
  xa.ensureUserDoc = Rn;
});

// src/payrot.js
var no = I((mf, yi) => {
  "use strict";
  var Wt = G(), { db: ja } = Wt, hi = 864e5, qu = 25e3, wi = 30, P = (e) => Number.isFinite(Number(e)) ? Number(e) : 0, to = (e) => new Date(e + 6 * 36e5).toISOString().slice(0, 10), zt = (e) => P(e.cycleLimit) > 0, On = (e) => P(e.cycleReceived), ao = (e) => P(e.cycleReserved), gi = (e) => zt(e) ? Math.max(0, Wt.round2(P(e.cycleLimit) - On(e) - ao(e))) : 1 / 0, pi = (e, t) => P(e.priority) - P(t.priority) || P(e.lastActivatedAt) - P(t.lastActivatedAt) || P(e.createdAt) - P(t.createdAt) || String(e.id).localeCompare(String(t.id));
  function Gu(e, t = {}) {
    return {
      accountId: e.id,
      methodId: e.methodId,
      cycleNo: P(e.cycleNo) || 1,
      receivedAmount: On(e),
      limit: P(e.cycleLimit),
      activatedAt: P(e.lastActivatedAt),
      limitReachedAt: P(e.limitReachedAt),
      cooldownStartedAt: P(e.cooldownStartedAt),
      cooldownEndsAt: P(e.cooldownUntil),
      ...t
    };
  }
  async function Hu(e, t, a = {}) {
    let n = a.now || Date.now(), s = Math.max(1, P(a.min) || 1), o = await e.get(ja.doc(`paymentMethods/${t}`)), r = await e.get(ja.collection("paymentAccounts").where("methodId", "==", t)), i = o.exists ? o.data() : null, d = !i || i.autoRotation !== !1, u = (r.docs.length ? await e.getAll(...r.docs.map((g) => g.ref)) : []).filter((g) => g.exists).map((g) => ({ id: g.id, ref: g.ref, ...g.data() })), m = /* @__PURE__ */ new Map(), l = [], f = (g) => u.find((A) => A.id === g), p = (g, A) => {
      Object.assign(g, A), m.set(g.id, { ...m.get(g.id) || {}, ...A });
    }, h = (g, A) => {
      e.set(ja.doc(`paymentCycles/${g.id}_${P(g.cycleNo) || 1}`), Gu(g, { endReason: A, closedAt: n }), { merge: !0 });
    }, w = a.settle;
    if (w) {
      let g = f(w.accountId);
      if (g) {
        let A = {};
        zt(g) && (A.cycleReserved = Math.max(0, Wt.round2(ao(g) - w.amount)), w.outcome === "approve" && (A.cycleReceived = Wt.round2(On(g) + w.amount))), w.outcome === "release" && (g.usedTodayKey === to(n) && (A.usedToday = Math.max(0, Wt.round2(P(g.usedToday) - w.amount))), g.usedMonthKey === to(n).slice(0, 7) && (A.usedMonth = Math.max(0, Wt.round2(P(g.usedMonth) - w.amount))), A.totalCollected = Math.max(0, Wt.round2(P(g.totalCollected) - w.amount)), A.totalDeposits = Math.max(0, P(g.totalDeposits) - 1)), p(g, A);
      }
    }
    let y = a.force || {};
    if (y.reset) {
      let g = f(y.reset);
      g && (h(g, "manual_reset"), p(g, { cycleReceived: 0, cycleNo: (P(g.cycleNo) || 1) + 1, limitReachedAt: 0, cooldownStartedAt: 0, cooldownUntil: 0, ...g.status === "cooldown" ? { status: "standby" } : {} }));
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
        for (let A of u) A.id !== g.id && A.status === "active" && zt(A) && d && p(A, { status: "standby" });
        p(g, { status: "active", lastActivatedAt: n, cooldownStartedAt: 0, cooldownUntil: 0, limitReachedAt: 0 }), l.push({ old: "", next: g.id, reason: "manual" });
      }
    }
    for (let g of u)
      zt(g) && g.status === "cooldown" && P(g.cooldownUntil) && P(g.cooldownUntil) <= n && (e.set(ja.doc(`paymentCycles/${g.id}_${P(g.cycleNo) || 1}`), { completedAt: n, endReason: "cooldown_ended" }, { merge: !0 }), p(g, { status: "standby", cycleReceived: 0, cycleNo: (P(g.cycleNo) || 1) + 1, limitReachedAt: 0, cooldownStartedAt: 0, cooldownUntil: 0 }));
    let S = "", _ = "";
    if (d) {
      for (let k of u)
        if (zt(k) && k.status === "active" && (S = S || k.id, P(k.cycleLimit) - On(k) < s && ao(k) <= 0)) {
          let $ = P(k.cooldownDays) > 0 ? P(k.cooldownDays) : wi;
          p(k, { status: "cooldown", limitReachedAt: n, cooldownStartedAt: n, cooldownUntil: n + $ * hi }), h(k, "limit_reached"), _ = _ || k.id;
        }
      let g = u.filter(zt), A = g.filter((k) => k.status === "active").sort((k, $) => P($.lastActivatedAt) - P(k.lastActivatedAt) || pi(k, $));
      for (let k of A.slice(1)) p(k, { status: "standby" });
      if (!A.length) {
        let k = g.filter(($) => $.status === "standby" && gi($) >= s).sort(pi)[0];
        k ? (p(k, { status: "active", lastActivatedAt: n }), l.push({ old: _ || S, next: k.id, reason: _ ? "limit_reached" : a.reason || "no_active" })) : _ && l.push({ old: _, next: "", reason: "limit_reached_no_standby" });
      }
    }
    for (let [g, A] of m) e.update(f(g).ref, { ...A, updatedAt: n });
    for (let g of l)
      !g.next && !g.old || e.set(ja.collection("paymentRotationLogs").doc(), { methodId: t, oldAccountId: g.old || "", newAccountId: g.next || "", reason: g.reason, at: n });
    return { changed: [...m.keys()], activated: (l.find((g) => g.next) || {}).next || null, accounts: u };
  }
  yi.exports = { rotateTx: Hu, cycleOn: zt, room: gi, n0: P, dayKey: to, DAY: hi, DEFAULT_LIMIT: qu, DEFAULT_COOLDOWN_DAYS: wi };
});

// src/storage.js
var ma = I((Ln, Ni) => {
  "use strict";
  var { onCall: ro } = Z(), Ee = G(), { HttpsError: Vt, REGION: io } = Ee, Fu = () => globalThis.__ENV || process.env, bi = () => {
    let e = Fu(), a = { endpoint: String(e.S3_ENDPOINT || "").replace(/\/+$/, ""), bucket: String(e.S3_BUCKET || ""), key: String(e.S3_ACCESS_KEY_ID || ""), secret: String(e.S3_SECRET_ACCESS_KEY || ""), region: String(e.S3_REGION || "auto") };
    return a.ok = !!(a.endpoint && /^https:\/\//.test(a.endpoint) && a.bucket && a.key && a.secret), a;
  }, co = () => bi().ok, so = new TextEncoder(), Ai = (e) => [...new Uint8Array(e)].map((t) => t.toString(16).padStart(2, "0")).join(""), oo = () => globalThis.crypto && globalThis.crypto.subtle || Se("node:crypto").webcrypto.subtle, Ku = async (e) => Ai(await oo().digest("SHA-256", so.encode(e))), qa = async (e, t) => {
    let a = await oo().importKey("raw", typeof e == "string" ? so.encode(e) : e, { name: "HMAC", hash: "SHA-256" }, !1, ["sign"]);
    return oo().sign("HMAC", a, so.encode(t));
  }, Un = (e) => encodeURIComponent(e).replace(/[!'()*]/g, (t) => "%" + t.charCodeAt(0).toString(16).toUpperCase());
  async function Ga(e, t, { expires: a = 300, contentType: n = "", now: s = Date.now() } = {}) {
    let o = bi();
    if (!o.ok) throw new Vt("failed-precondition", "File storage is not set up yet.");
    let r = new URL(o.endpoint), i = r.host, c = `${r.pathname.replace(/\/+$/, "")}/${Un(o.bucket)}/${t.split("/").map(Un).join("/")}`, u = new Date(s).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, ""), m = u.slice(0, 8), l = `${m}/${o.region}/s3/aws4_request`, f = n ? "content-type;host" : "host", p = { "X-Amz-Algorithm": "AWS4-HMAC-SHA256", "X-Amz-Credential": `${o.key}/${l}`, "X-Amz-Date": u, "X-Amz-Expires": String(a), "X-Amz-SignedHeaders": f }, h = Object.keys(p).sort().map((A) => `${Un(A)}=${Un(p[A])}`).join("&"), w = (n ? `content-type:${n}
` : "") + `host:${i}
`, y = [e, c, h, w, f, "UNSIGNED-PAYLOAD"].join(`
`), S = ["AWS4-HMAC-SHA256", u, l, await Ku(y)].join(`
`), _ = await qa("AWS4" + o.secret, m);
    _ = await qa(_, o.region), _ = await qa(_, "s3"), _ = await qa(_, "aws4_request");
    let g = Ai(await qa(_, S));
    return `${r.protocol}//${i}${c}?${h}&X-Amz-Signature=${g}`;
  }
  var ki = (...e) => (Ee.storageFetch || globalThis.fetch)(...e);
  async function _i(e) {
    let t = await ki(await Ga("HEAD", e, { expires: 60 }), { method: "HEAD" });
    if (t.status === 404) return { exists: !1 };
    if (!t.ok) throw new Vt("unavailable", "File storage did not answer. Please try again.");
    let a = (n) => (t.headers && t.headers.get ? t.headers.get(n) : "") || "";
    return { exists: !0, contentType: a("content-type"), size: Number(a("content-length")) || 0 };
  }
  async function Si(e) {
    try {
      await ki(await Ga("DELETE", e, { expires: 60 }), { method: "DELETE" });
    } catch {
    }
  }
  var uo = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }, Pn = 3 * 1024 * 1024, Ti = 600 * 1024, vi = (e) => typeof e == "string" && e.length <= 220 && /^[A-Za-z0-9_\-/.]+$/.test(e) && !e.includes("..") && !e.startsWith("/");
  async function Wu(e) {
    let t = await _i(e);
    if (!t.exists) throw new Vt("failed-precondition", "The screenshot upload was not found. Please upload again.");
    if (!uo[String(t.contentType).split(";")[0]] || t.size > Pn)
      throw await Si(e), Ee.bad("Screenshot must be a JPG/PNG/WEBP image under 3 MB.");
    return t;
  }
  var $i = (e) => {
    let t = e.auth && e.auth.token || {};
    return t.admin === !0 ? t.role : null;
  };
  async function zu(e, t) {
    let a = Ee.authUid(e), n = $i(e), s = t.split("/");
    if (s[0] === "deposits") return s[1] === a || ["super", "finance", "support"].includes(n);
    if (s[0] === "payouts") {
      if (["super", "finance"].includes(n)) return !0;
      if (n === "payout") {
        let o = await Ee.db.doc(`withdrawals/${s[1]}`).get();
        return o.exists && o.data().assignedTo === a;
      }
      return !1;
    }
    return s[0] === "staff" ? !!n && n !== "payout" : s[0] === "avatars" ? s[1] === a || !!n : !1;
  }
  Ln.storageStatus = ro({ region: io }, async (e) => (Ee.authUid(e), { configured: co(), maxBytes: Pn, types: Object.keys(uo) }));
  Ln.storageUploadUrl = ro({ region: io }, async (e) => {
    let t = Ee.authUid(e), a = e.data || {}, n = $i(e);
    if (!co()) throw new Vt("failed-precondition", "File storage is not set up yet.");
    let s = String(a.contentType || ""), o = uo[s];
    if (!o) throw Ee.bad("Only JPG, PNG or WEBP images.");
    let r = Number(a.size) || 0;
    if (r <= 0 || r > Pn) throw Ee.bad("Image must be under 3 MB.");
    if (a.kind === "avatar" && r > Ti) throw Ee.bad("\u099B\u09AC\u09BF \u09EC\u09E6\u09E6 KB-\u098F\u09B0 \u0995\u09AE \u09B9\u09A4\u09C7 \u09B9\u09AC\u09C7\u0964");
    let i = Math.random().toString(36).slice(2, 10), d = Date.now(), c;
    if (a.kind === "deposit") c = `deposits/${t}/${d}-${i}.${o}`;
    else if (a.kind === "payout") {
      let u = Ee.str(a.withdrawalId, { max: 80, label: "Withdrawal" }), m = await Ee.db.doc(`withdrawals/${u}`).get();
      if (!m.exists || m.data().assignedTo !== t || m.data().status !== "pending") throw new Vt("permission-denied", "This task is not assigned to you.");
      c = `payouts/${u}/${t}-${d}-${i}.${o}`;
    } else if (a.kind === "staff") {
      if (!n || n === "payout") throw new Vt("permission-denied", "Staff only.");
      c = `staff/${t}/${d}-${i}.${o}`;
    } else if (a.kind === "avatar")
      c = `avatars/${t}/${d}-${i}.${o}`;
    else throw Ee.bad("Unknown upload type.");
    return { url: await Ga("PUT", c, { expires: 300, contentType: s }), key: c, contentType: s, expiresIn: 300 };
  });
  Ln.storageViewUrl = ro({ region: io }, async (e) => {
    let t = e.data && e.data.key;
    if (!vi(t)) throw Ee.bad("Invalid file.");
    if (!await zu(e, t)) throw new Vt("permission-denied", "You cannot view this file.");
    return { url: await Ga("GET", t, { expires: 300 }), expiresIn: 300 };
  });
  Ni.exports.helpers = { presign: Ga, headObject: _i, deleteObject: Si, verifyImage: Wu, configured: co, safeKey: vi, MAX_BYTES: Pn, AVATAR_MAX: Ti };
});

// src/wdcore.js
var lo = I((ff, Ii) => {
  "use strict";
  var It = G(), { db: Vu, FieldValue: Yu } = It, Ct = (e) => Number.isFinite(Number(e)) ? Number(e) : 0;
  function Ju(e = Date.now()) {
    let t = new Date(e + 216e5);
    return t.setUTCHours(0, 0, 0, 0), new Date(t.getTime() - 6 * 36e5);
  }
  function Xu(e) {
    let t = e && e.withdraw || {};
    return {
      enabled: t.enabled !== !1,
      min: Ct(t.min),
      max: Ct(t.max),
      feePct: Ct(t.feePct),
      feeFlat: Ct(t.feeFlat),
      allowedBuckets: Array.isArray(t.allowedBuckets) && t.allowedBuckets.length ? t.allowedBuckets : ["winning", "referral", "commission"],
      dailyLimit: Ct(t.dailyLimit),
      dailyCount: Ct(t.dailyCount),
      maxPending: Ct(t.maxPending) || 3,
      processingText: typeof t.processingText == "string" ? t.processingText : "",
      notice: typeof t.notice == "string" ? t.notice : ""
    };
  }
  function Zu(e, t, a, n, s, o, r = {}) {
    e.update(t, { status: n ? "approved" : "rejected", stage: n ? "done" : "rejected", note: o, reviewedAt: Yu.serverTimestamp(), reviewedBy: s, ...r }), n ? (It.notify(e, a.uid, "Withdrawal approved", `${a.net} has been sent to ${a.accountNumber}.`, "withdraw"), It.ledger(e, { uid: a.uid, type: "withdraw", direction: "out", amount: 0, bucket: a.bucket, note: `Paid ${a.net} (fee ${a.fee})`, ref: t.id }), It.bumpStats(e, { totalWithdrawals: a.amount, feesCollected: a.fee, withdrawCount: 1, pendingWithdrawals: -1 })) : (It.applyDelta(e, Vu.doc(`users/${a.uid}`), a.plan && Object.keys(a.plan).length ? a.plan : { [a.bucket]: a.amount }), It.ledger(e, { uid: a.uid, type: "withdraw_refund", direction: "in", amount: a.amount, bucket: a.bucket, note: "Withdrawal rejected", ref: t.id }), It.notify(e, a.uid, "Withdrawal rejected", o || "Your withdrawal was rejected and the amount was returned.", "withdraw"), It.bumpStats(e, { pendingWithdrawals: -1 }));
  }
  Ii.exports = { n0: Ct, startOfDhakaDay: Ju, withdrawSettings: Xu, finalize: Zu };
});

// src/wallet.js
var Ci = I((yt) => {
  "use strict";
  var { onCall: Et } = Z(), b = G(), { db: R, admin: Qu, FieldValue: gt, HttpsError: X, REGION: Dt } = b, Ha = no(), fa = () => $t().__ctl, el = () => Ua().__tga, jn = async (e) => {
    try {
      await e(el());
    } catch {
    }
  }, fo = (e, t) => e && e.enabled === !0 && [t, "both"].includes(e.type || "both"), xn = () => new Date(Date.now() + 6 * 36e5).toISOString().slice(0, 10), mo = () => xn().slice(0, 7), J = (e) => Number.isFinite(Number(e)) ? Number(e) : 0;
  yt.depositPick = Et({ region: Dt }, async (e) => {
    b.authUid(e);
    let t = e.data || {}, a = b.str(t.methodId, { max: 80, label: "Method" }), n = Number(t.amount);
    if (!Number.isFinite(n) || n <= 0 || n > 1e8) throw b.bad("Invalid amount.");
    let s = await R.doc(`paymentMethods/${a}`).get();
    if (!s.exists || !fo(s.data(), "deposit")) throw new X("failed-precondition", "This payment method is not available.");
    let o = await R.collection("paymentAccounts").where("methodId", "==", a).where("status", "==", "active").get(), r = (u) => ({ day: J(u.dailyLimit) - (u.usedTodayKey === xn() ? J(u.usedToday) : 0), month: J(u.monthlyLimit) - (u.usedMonthKey === mo() ? J(u.usedMonth) : 0) }), d = o.docs.map((u) => ({ id: u.id, ...u.data() })).filter((u) => {
      let m = r(u);
      return m.day >= n && m.month >= n && Ha.room(u) >= n;
    }).sort((u, m) => J(u.priority) - J(m.priority) || r(m).day - r(u).day || J(u.lastUsedAt) - J(m.lastUsedAt))[0];
    if (!d) return { account: null };
    let c = { id: d.id, methodId: d.methodId, accountType: d.accountType || "", accountName: d.accountName || "", holderName: d.holderName || "", accountNumber: d.accountNumber || "" };
    return d.bankName && (c.bankName = d.bankName, c.branch = d.branch || ""), { account: c };
  });
  yt.submitDeposit = Et({ region: Dt }, async (e) => {
    let t = b.requireVerified(e), a = e.data || {}, n = b.str(a.methodId, { max: 80, label: "Method" }), s = a.accountId ? b.str(a.accountId, { max: 120, label: "Account" }) : "", o = b.amountOf(a.amount), r = b.str(a.trxId, { min: 4, max: 40, label: "Transaction ID", pattern: /^[A-Za-z0-9_-]+$/ }).toUpperCase(), i = typeof a.senderNumber == "string" ? a.senderNumber.trim().slice(0, 30) : "", d = typeof a.screenshotPath == "string" ? a.screenshotPath.trim().slice(0, 200) : "";
    if (d) {
      if (!d.startsWith(`deposits/${t}/`) || d.includes("..")) throw b.bad("Invalid screenshot path.");
      let k = ma().helpers;
      if (k.configured() && a.store === "s3") await k.verifyImage(d);
      else {
        let $ = Qu.storage().bucket().file(d), [q] = await $.exists();
        if (!q) throw new X("failed-precondition", "Screenshot upload was not found. Please upload again.");
        let [E] = await $.getMetadata();
        if (!String(E.contentType || "").startsWith("image/")) throw b.bad("Screenshot must be an image.");
      }
    }
    let c = d && a.store === "s3" ? "s3" : "", m = (await b.siteSettings()).deposit || {}, l = J(m.min) || 1, f = J(m.max) || 1e7;
    if (o < l || o > f) throw b.bad(`Amount must be between ${l} and ${f}.`);
    if ((await R.collection("deposits").where("uid", "==", t).where("status", "==", "pending").count().get()).data().count >= 5) throw new X("resource-exhausted", "Too many pending deposits. Please wait for review.");
    let h = new Date(Date.now() + 6 * 36e5);
    h.setUTCHours(0, 0, 0, 0);
    let w = new Date(h.getTime() - 6 * 36e5), S = (await R.collection("deposits").where("uid", "==", t).where("createdAt", ">=", w).get()).docs.filter((k) => k.data().status !== "rejected").reduce((k, $) => k + J($.data().amount), 0), g = (await R.doc(`users/${t}`).get()).data()?.dupTrx || {};
    if (g.blockedUntil && g.blockedUntil > Date.now()) throw new X("permission-denied", `Deposits are blocked until ${new Date(g.blockedUntil).toISOString().slice(0, 16).replace("T", " ")} UTC because of repeated duplicate transaction IDs.`);
    if ((await R.doc(`trxIndex/${n}_${r}`).get()).exists) {
      let k = g.lastAt && g.lastAt > Date.now() - 864e5 ? (g.count || 0) + 1 : 1, $ = { "dupTrx.count": k, "dupTrx.lastAt": Date.now() };
      throw k >= 2 && ($["dupTrx.blockedUntil"] = Date.now() + 864e5), await R.doc(`users/${t}`).update($), await R.doc("stats/global").set({ duplicateAttempts: gt.increment(1) }, { merge: !0 }), b.audit(null, t, "duplicate_trx_attempt", { methodId: n, trxId: r, count: k }), new X("already-exists", k >= 2 ? "This transaction ID was already used. Deposits are blocked for 24 hours." : "This transaction ID was already used. Another attempt will block deposits for 24 hours.");
    }
    let A = R.collection("deposits").doc();
    return await R.runTransaction(async (k) => {
      let $ = [k.get(R.doc(`paymentMethods/${n}`)), k.get(R.doc(`users/${t}`)), k.get(R.doc(`trxIndex/${n}_${r}`))];
      s && $.push(k.get(R.doc(`paymentAccounts/${s}`)));
      let [q, E, B, F] = await Promise.all($);
      b.assertActive(E.data());
      let te = q.data();
      if (!q.exists || !fo(te, "deposit")) throw b.bad("This payment method is not available.");
      if (te.minAmount && o < te.minAmount) throw b.bad(`Minimum for ${te.name} is ${te.minAmount}.`);
      if (te.maxAmount && o > te.maxAmount) throw b.bad(`Maximum for ${te.name} is ${te.maxAmount}.`);
      let be = E.data().rg || {}, _e = be.pendingLimitAt && be.pendingLimitAt <= Date.now() ? J(be.pendingLimit) : J(be.dailyDepositLimit);
      if (_e > 0 && S + o > _e) throw new X("failed-precondition", `Your daily deposit limit is ${_e}. Remaining today: ${Math.max(0, b.round2(_e - S))}.`);
      if (B.exists) throw new X("already-exists", "This transaction ID has already been submitted.");
      let Na = te.accountNumber || "", hn = "", Ia = "", sr = "";
      if (s) {
        let pe = F && F.exists ? F.data() : null;
        if (!pe || pe.status !== "active" || pe.methodId !== n) throw new X("failed-precondition", "This payment account is no longer available. Please choose again.");
        let or = pe.usedTodayKey === xn() ? J(pe.usedToday) : 0, rr = pe.usedMonthKey === mo() ? J(pe.usedMonth) : 0;
        if (or + o > J(pe.dailyLimit) || rr + o > J(pe.monthlyLimit)) throw new X("failed-precondition", "This account reached its limit. Please choose again.");
        let _d = Ha.cycleOn(pe) ? { cycleReserved: b.round2(J(pe.cycleReserved) + o) } : {};
        if (Ha.cycleOn(pe) && o > Ha.room(pe)) throw new X("failed-precondition", "This payment number has reached its limit. Please try again shortly.");
        k.update(F.ref, {
          usedToday: b.round2(or + o),
          usedTodayKey: xn(),
          usedMonth: b.round2(rr + o),
          usedMonthKey: mo(),
          totalDeposits: gt.increment(1),
          totalCollected: gt.increment(o),
          lastUsedAt: Date.now(),
          ..._d
        }), Na = pe.accountNumber || "", hn = pe.holderName || "", Ia = pe.bankName || "", sr = pe.branch || "";
      }
      k.set(R.doc(`trxIndex/${n}_${r}`), { uid: t, depositId: A.id }), k.set(A, {
        uid: t,
        username: E.data().username,
        methodId: n,
        methodName: te.name,
        accountId: s,
        accountNumber: Na,
        holderName: hn,
        ...Ia ? { bankName: Ia, branch: sr } : {},
        amount: o,
        trxId: r,
        senderNumber: i,
        screenshotPath: d,
        screenshotStore: c,
        status: "pending",
        note: "",
        createdAt: gt.serverTimestamp(),
        reviewedAt: null,
        reviewedBy: null
      }), b.notify(k, t, "Deposit submitted", `${o} is waiting for approval.`, "deposit"), b.bumpStats(k, { pendingDeposits: 1 });
    }), await jn((k) => k.newDeposit(A.id)), { ok: !0, depositId: A.id };
  });
  yt.reviewDeposit = Et({ region: Dt }, async (e) => {
    let t = b.requireRole(e, ["super", "finance"]), a = e.data || {}, n = b.str(a.depositId, { max: 80 }), s = a.action === "approve";
    if (!s && a.action !== "reject") throw b.bad("Invalid action.");
    let o = typeof a.note == "string" ? a.note.trim().slice(0, 300) : "", r = await b.siteSettings(), i = Number(r.referral?.depositCommissionPct) || 0, d = s ? await fa().prep(e) : null;
    try {
      await R.runTransaction(async (c) => {
        let u = R.doc(`deposits/${n}`), m = await c.get(u);
        if (!m.exists) throw new X("not-found", "Deposit not found.");
        let l = m.data();
        if (l.status !== "pending") throw new X("failed-precondition", `Already ${l.status}.`);
        let f = await fa().txCheck(c, d, t, l.amount), p = R.doc(`users/${l.uid}`), h = await c.get(p), w = null, y = null;
        s && i > 0 && h.data().referredBy && (w = await c.get(R.doc(`users/${h.data().referredBy}`)), y = await c.get(R.doc(`referrals/${l.uid}`))), l.accountId && await Ha.rotateTx(c, l.methodId, { now: Date.now(), min: Math.max(1, J((r.deposit || {}).min) || 1), settle: { accountId: l.accountId, amount: l.amount, outcome: s ? "approve" : "release" } });
        let S = { status: s ? "approved" : "rejected", note: o, reviewedAt: gt.serverTimestamp(), reviewedBy: t, needsSuper: !1 };
        if (c.update(u, S), f && f(), s) {
          if (b.applyDelta(c, p, { main: l.amount }), b.ledger(c, { uid: l.uid, type: "deposit", direction: "in", amount: l.amount, bucket: "main", note: l.methodName, ref: n }), b.notify(c, l.uid, "Deposit approved", `${l.amount} has been added to your wallet.`, "deposit"), b.bumpStats(c, { totalDeposits: l.amount, depositCount: 1, pendingDeposits: -1 }), w && w.exists && w.data().status === "active") {
            let _ = b.round2(l.amount * i / 100);
            _ > 0 && (b.applyDelta(c, w.ref, { commission: _ }), b.ledger(c, { uid: w.id, type: "commission", direction: "in", amount: _, bucket: "commission", note: `Deposit by ${h.data().username}`, ref: n }), b.notify(c, w.id, "Referral commission", `+${_} from ${h.data().username}'s deposit.`, "referral"), y && y.exists && c.update(y.ref, { commissionTotal: gt.increment(_) }), b.bumpStats(c, { commissionPaid: _ }));
          }
        } else
          c.delete(R.doc(`trxIndex/${l.methodId}_${l.trxId}`)), b.notify(c, l.uid, "Deposit rejected", o || "Your deposit request was rejected.", "deposit"), b.bumpStats(c, { pendingDeposits: -1 });
        b.audit(c, t, s ? "deposit_approved" : "deposit_rejected", { depositId: n, amount: l.amount, uid: l.uid });
      });
    } catch (c) {
      throw await fa().markWaiting(c, `deposits/${n}`, t), c;
    }
    return await jn((c) => c.doneBy("dep", n, t, s)), { ok: !0 };
  });
  yt.markDepositProcessing = Et({ region: Dt }, async (e) => {
    let t = b.requireRole(e, ["super", "finance"]), a = b.str((e.data || {}).depositId, { max: 80 });
    return await R.runTransaction(async (n) => {
      let s = R.doc(`deposits/${a}`), o = await n.get(s), r = o.exists ? o.data() : null;
      if (!r || r.status !== "pending") throw new X("failed-precondition", "Only a pending deposit can be marked processing.");
      r.stage !== "processing" && (n.update(s, { stage: "processing", processingAt: Date.now(), processingBy: t }), b.notify(n, r.uid, "Deposit processing", `Your deposit of ${r.amount} is being checked.`, "deposit"), b.audit(n, t, "deposit_processing", { depositId: a }));
    }), { ok: !0 };
  });
  yt.refundDeposit = Et({ region: Dt }, async (e) => {
    let t = b.requireRole(e, ["super", "finance"]), a = e.data || {}, n = b.str(a.depositId, { max: 80 }), s = b.str(a.note, { min: 3, max: 300, label: "Reason" });
    return await R.runTransaction(async (o) => {
      let r = R.doc(`deposits/${n}`), i = await o.get(r), d = i.exists ? i.data() : null;
      if (!d || d.status !== "approved") throw new X("failed-precondition", "Only an approved deposit can be refunded.");
      let c = R.doc(`users/${d.uid}`), u = await o.get(c), m = J(u.data()?.balances?.main);
      if (m + 1e-9 < J(d.amount)) throw new X("failed-precondition", `The player's main wallet has only ${b.round2(m)} \u2014 they already used part of this deposit.`);
      o.update(r, { status: "refunded", refundNote: s, refundedAt: gt.serverTimestamp(), refundedBy: t }), b.applyDelta(o, c, { main: -J(d.amount) }), b.ledger(o, { uid: d.uid, type: "deposit_refund", direction: "out", amount: d.amount, bucket: "main", note: s, ref: n }), b.notify(o, d.uid, "Deposit refunded", `${d.amount} was returned to you. ${s}`, "deposit"), b.bumpStats(o, { totalDeposits: -J(d.amount), depositCount: -1, depositsRefunded: J(d.amount) }), b.audit(o, t, "deposit_refunded", { depositId: n, amount: d.amount, uid: d.uid, note: s });
    }), { ok: !0 };
  });
  var Bn = lo();
  yt.requestWithdraw = Et({ region: Dt }, async (e) => {
    let t = b.requireVerified(e), a = e.data || {}, n = b.str(a.methodId, { max: 80, label: "Method" }), s = a.bucket ? b.str(a.bucket, { max: 20, label: "Wallet" }) : "auto", o = b.amountOf(a.amount), r = b.str(a.accountNumber, { min: 6, max: 34, label: "Account number", pattern: /^[0-9A-Za-z+\- ]+$/ }), i = typeof a.holderName == "string" ? a.holderName.trim().slice(0, 60) : "", d = typeof a.bankName == "string" ? a.bankName.trim().slice(0, 60) : "", c = typeof a.branch == "string" ? a.branch.trim().slice(0, 60) : "", u = await b.siteSettings(), m = Bn.withdrawSettings(u);
    if (!m.enabled) throw new X("failed-precondition", m.notice || "Withdrawals are paused right now. Please try again later.");
    let l = m.allowedBuckets;
    if (s !== "auto" && !l.includes(s)) throw b.bad("This wallet cannot be withdrawn from.");
    let f = b.round2(o * m.feePct / 100 + m.feeFlat);
    if (f >= o) throw b.bad("Amount is too small after fees.");
    if ((await R.collection("withdrawals").where("uid", "==", t).where("status", "==", "pending").count().get()).data().count >= m.maxPending) throw new X("resource-exhausted", `You already have ${m.maxPending} pending withdrawal(s). Please wait until they are processed.`);
    if (m.dailyLimit > 0 || m.dailyCount > 0) {
      let y = (await R.collection("withdrawals").where("uid", "==", t).where("createdAt", ">=", Bn.startOfDhakaDay()).get()).docs.filter((_) => _.data().status !== "rejected"), S = y.reduce((_, g) => _ + Bn.n0(g.data().amount), 0);
      if (m.dailyCount > 0 && y.length >= m.dailyCount) throw new X("failed-precondition", `Daily limit reached: ${m.dailyCount} withdrawal(s) per day. Try again tomorrow.`);
      if (m.dailyLimit > 0 && S + o > m.dailyLimit) throw new X("failed-precondition", `Daily withdraw limit is ${m.dailyLimit}. You can withdraw ${Math.max(0, b.round2(m.dailyLimit - S))} more today.`);
    }
    let h = R.collection("withdrawals").doc();
    return await R.runTransaction(async (w) => {
      let y = R.doc(`users/${t}/private/wdCards`), [S, _, g] = await Promise.all([w.get(R.doc(`paymentMethods/${n}`)), w.get(R.doc(`users/${t}`)), w.get(y)]);
      b.assertActive(_.data());
      let A = S.data();
      if (!S.exists || !fo(A, "withdraw")) throw b.bad("This withdraw method is not available.");
      let k = g.exists && Array.isArray(g.data().list) ? g.data().list : [], $ = k.find((be) => be.methodId === n);
      if ($ && A.cardLock === !0 && String($.accountNumber).replace(/\s+/g, "") !== String(r).replace(/\s+/g, ""))
        throw new X("failed-precondition", '\u098F\u0987 \u09AE\u09C7\u09A5\u09A1\u09C7 \u0986\u09AA\u09A8\u09BE\u09B0 \u09B8\u09C7\u09AD \u0995\u09B0\u09BE \u0995\u09BE\u09B0\u09CD\u09A1 \u0986\u099B\u09C7\u0964 \u0985\u09A8\u09CD\u09AF \u09A8\u09AE\u09CD\u09AC\u09B0\u09C7 \u09A4\u09C1\u09B2\u09A4\u09C7 \u0995\u09BE\u09B0\u09CD\u09A1 \u09A5\u09C7\u0995\u09C7 "\u09A8\u09AE\u09CD\u09AC\u09B0 \u09AC\u09A6\u09B2\u09BE\u09A8" \u09AC\u09CD\u09AF\u09AC\u09B9\u09BE\u09B0 \u0995\u09B0\u09C1\u09A8\u0964 (Use the saved card or change its number.)');
      if (!$ && k.length < 6 && w.set(y, { list: [...k, { methodId: n, accountNumber: r, holderName: i, ...d ? { bankName: d, branch: c } : {}, savedAt: Date.now() }], updatedAt: Date.now() }), A.kind === "bank" && (d.length < 2 || c.length < 2 || i.length < 2)) throw b.bad("Bank name, branch and account holder name are required for a bank withdrawal.");
      let q = Math.max(m.min || 0, A.withdrawMin || 0), E = Math.min(m.max || 1 / 0, A.withdrawMax || 1 / 0);
      if (o < q || o > E) throw b.bad(`Amount must be between ${q} and ${E === 1 / 0 ? "\u221E" : E}.`);
      let B = s === "auto" ? l : [s], F = b.planDebit(_.data().balances, o, B), te = {};
      for (let [be, _e] of Object.entries(F)) te[be] = -_e;
      b.applyDelta(w, _.ref, te), b.ledger(w, { uid: t, type: "withdraw_hold", direction: "out", amount: o, bucket: Object.keys(F)[0], note: A.name, ref: h.id }), b.notify(w, t, "Withdrawal requested", `${o} is waiting for approval (you receive ${b.round2(o - f)}).`, "withdraw"), w.set(h, {
        uid: t,
        username: _.data().username,
        methodId: n,
        methodName: A.name,
        bucket: Object.keys(F)[0],
        plan: F,
        holderName: i,
        accountNumber: r,
        ...d ? { bankName: d, branch: c } : {},
        amount: o,
        fee: f,
        net: b.round2(o - f),
        status: "pending",
        stage: "new",
        note: "",
        createdAt: gt.serverTimestamp(),
        reviewedAt: null,
        reviewedBy: null
      }), b.bumpStats(w, { pendingWithdrawals: 1 });
    }), await jn((w) => w.newWithdraw(h.id)), { ok: !0, withdrawalId: h.id, fee: f, net: b.round2(o - f) };
  });
  yt.reviewWithdrawal = Et({ region: Dt }, async (e) => {
    let t = b.requireRole(e, ["super", "finance"]), a = e.data || {}, n = b.str(a.withdrawalId, { max: 80 }), s = a.action === "approve";
    if (!s && a.action !== "reject") throw b.bad("Invalid action.");
    let o = typeof a.note == "string" ? a.note.trim().slice(0, 300) : "", r = s ? await fa().prep(e) : null;
    try {
      await R.runTransaction(async (i) => {
        let d = R.doc(`withdrawals/${n}`), c = await i.get(d);
        if (!c.exists) throw new X("not-found", "Withdrawal not found.");
        let u = c.data();
        if (u.status !== "pending") throw new X("failed-precondition", `Already ${u.status}.`);
        let m = s && !u.assignedTo && u.stage !== "paid_review" ? await fa().txCheck(i, r, t, u.amount) : null;
        if (u.stage === "paid_review") throw new X("failed-precondition", "An agent already paid this. Review it in Payout Review.");
        if (u.assignedTo && s) throw new X("failed-precondition", "This request is assigned to a payout agent. Unassign it first.");
        u.assignedTo && i.update(R.doc(`payoutAgents/${u.assignedTo}`), { openCount: gt.increment(-1) }), Bn.finalize(i, d, u, s, t, o), m && m(), b.audit(i, t, s ? "withdraw_approved" : "withdraw_rejected", { withdrawalId: n, amount: u.amount, uid: u.uid });
      });
    } catch (i) {
      throw await fa().markWaiting(i, `withdrawals/${n}`, t), i;
    }
    return await jn((i) => i.doneBy("wd", n, t, s)), { ok: !0 };
  });
  yt.saveWithdrawSettings = Et({ region: Dt }, async (e) => {
    let t = b.requireRole(e, ["super", "finance"]), a = e.data || {}, n = (d, c, u, m) => {
      let l = Number(d);
      if (!Number.isFinite(l) || l < c || l > u) throw b.bad(`${m} must be between ${c} and ${u}.`);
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
    let o = Array.isArray(a.allowedBuckets) ? a.allowedBuckets.filter((d) => ["main", "winning", "referral", "commission"].includes(d)) : null;
    if (o) {
      if (!o.length) throw b.bad("Pick at least one wallet.");
      s.allowedBuckets = o;
    }
    let r = R.doc("settings/site"), i = (await r.get()).data() || {};
    return await r.set({ withdraw: { ...i.withdraw || {}, ...s } }, { merge: !0 }), b.audit(null, t, "withdraw_settings", s), { ok: !0, withdraw: { ...i.withdraw || {}, ...s } };
  });
});

// supa/shims/functions-firestore.js
var Di = I((hf, Ei) => {
  "use strict";
  Ei.exports = { onDocumentCreated: (e, t) => {
    let a = typeof e == "function" ? e : t;
    return a.__kind = "trigger", a;
  } };
});

// src/admin.js
var Mi = I((pa) => {
  "use strict";
  var { onCall: Gn } = Z(), { onDocumentCreated: tl } = Di(), x = G(), { db: Ve, admin: Yt, FieldValue: al, HttpsError: Fa, REGION: Ka } = x, qn = () => $t().__ctl;
  pa.adminAdjustBalance = Gn({ region: Ka }, async (e) => {
    let t = x.requireRole(e, ["super", "finance"]), a = e.data || {}, n = x.str(a.uid, { max: 128 }), s = x.str(a.bucket, { max: 20 });
    if (!x.BUCKETS.includes(s)) throw x.bad("Invalid wallet.");
    let o = x.amountOf(Math.abs(Number(a.delta)), { min: 0.01, max: 1e7, label: "Amount" }) * (Number(a.delta) < 0 ? -1 : 1), r = x.str(a.reason, { min: 3, max: 200, label: "Reason" }), i = o > 0 ? await qn().prep(e) : null;
    if (i && !i.credit) throw new Fa("permission-denied", "\u0993\u09AF\u09BC\u09BE\u09B2\u09C7\u099F\u09C7 \u099F\u09BE\u0995\u09BE \u09AF\u09CB\u0997 \u0995\u09B0\u09BE\u09B0 \u0985\u09A8\u09C1\u09AE\u09A4\u09BF Super Admin \u09AC\u09A8\u09CD\u09A7 \u09B0\u09C7\u0996\u09C7\u099B\u09C7\u09A8\u0964");
    return await Ve.runTransaction(async (d) => {
      let c = Ve.doc(`users/${n}`), u = await d.get(c), m = i ? await qn().txCheck(d, i, t, o) : null;
      if (m && m(), !u.exists) throw new Fa("not-found", "User not found.");
      if (x.round2((u.data().balances?.[s] || 0) + o) < 0) throw x.bad("Balance cannot go below zero.");
      x.applyDelta(d, c, { [s]: o }), x.ledger(d, { uid: n, type: "admin_adjust", direction: o > 0 ? "in" : "out", amount: Math.abs(o), bucket: s, note: r }), x.notify(d, n, "Balance updated", `${o > 0 ? "+" : ""}${o} (${r})`, "info"), x.audit(d, t, "balance_adjust", { uid: n, bucket: s, delta: o, reason: r });
    }), { ok: !0 };
  });
  pa.setUserStatus = Gn({ region: Ka }, async (e) => {
    let t = x.requireRole(e, ["super", "support"]), a = e.data || {}, n = x.str(a.uid, { max: 128 }), s = a.banned === !0, o = typeof a.reason == "string" ? a.reason.trim().slice(0, 200) : "";
    if ((await Yt.auth().getUser(n)).customClaims?.admin) throw new Fa("permission-denied", "Staff accounts cannot be banned here.");
    return await Ve.doc(`users/${n}`).update({ status: s ? "banned" : "active", banReason: s ? o : "" }), await Yt.auth().updateUser(n, { disabled: s }), s && await Yt.auth().revokeRefreshTokens(n), x.audit(null, t, s ? "user_banned" : "user_unbanned", { uid: n, reason: o }), { ok: !0 };
  });
  pa.setStaffRole = Gn({ region: Ka }, async (e) => {
    let t = await qn().requireOwner(e), a = e.data || {}, n = await Yt.auth().getUserByEmail(x.str(a.email, { max: 200, label: "Email" })), s = a.role === null ? null : x.str(a.role, { max: 20 });
    if (s && !x.STAFF_ROLES.includes(s)) throw x.bad("Invalid role.");
    let o = await qn().ownerUid();
    if (o && n.uid === o && s !== "super") throw new Fa("permission-denied", "\u09B8\u09BE\u0987\u099F\u09C7\u09B0 \u09AE\u09BE\u09B2\u09BF\u0995\u09C7\u09B0 (Super Admin) \u09B0\u09CB\u09B2 \u09AC\u09A6\u09B2\u09BE\u09A8\u09CB \u09AF\u09BE\u09AC\u09C7 \u09A8\u09BE\u0964");
    if (o && s === "super" && n.uid !== o) throw new Fa("permission-denied", "Super Admin \u09B6\u09C1\u09A7\u09C1 \u098F\u0995\u099C\u09A8 \u2014 \u09B8\u09BE\u0987\u099F\u09C7\u09B0 \u09AE\u09BE\u09B2\u09BF\u0995\u0964 \u0985\u09A8\u09CD\u09AF \u0995\u09BE\u0989\u0995\u09C7 Super Admin \u0995\u09B0\u09BE \u09AF\u09BE\u09AC\u09C7 \u09A8\u09BE\u0964");
    if (n.uid === t && s !== "super") throw x.bad("You cannot demote yourself.");
    let r = Ea(), i = s === "staff" ? [...new Set((Array.isArray(a.apps) ? a.apps : []).filter((u) => r.KEYS.includes(u)))] : null;
    if (s === "staff" && !i.length) throw x.bad("\u0985\u09A8\u09CD\u09A4\u09A4 \u098F\u0995\u099F\u09BE \u0985\u09CD\u09AF\u09BE\u09AA \u09AC\u09C7\u099B\u09C7 \u09A8\u09BF\u09A8\u0964");
    if (s === "staff" && n.uid === t) throw x.bad("You cannot demote yourself.");
    await Yt.auth().setCustomUserClaims(n.uid, s === "staff" ? { admin: !0, role: s, lim: i } : s ? { admin: !0, role: s } : { admin: !1, role: null }), await Yt.auth().revokeRefreshTokens(n.uid), await Ve.doc(`users/${n.uid}`).set({ role: s || "user", staffApps: i || [] }, { merge: !0 });
    let d = Ve.doc(`payoutAgents/${n.uid}`), c = await d.get();
    if (s === "payout") {
      let u = (await Ve.doc(`users/${n.uid}`).get()).data() || {};
      await d.set(c.exists ? { active: !0, name: u.name || n.displayName || "", email: n.email } : { active: !0, name: u.name || n.displayName || "", email: n.email, methods: [], floatGiven: 0, floatReturned: 0, paidTotal: 0, paidCount: 0, reviewTotal: 0, reviewCount: 0, openCount: 0, createdAt: Date.now() }, { merge: !0 });
    } else c.exists && await d.set({ active: !1 }, { merge: !0 });
    return x.audit(null, t, "staff_role", { uid: n.uid, role: s, apps: i }), { ok: !0 };
  });
  pa.adminNotify = Gn({ region: Ka, timeoutSeconds: 300 }, async (e) => {
    let t = x.requireRole(e, ["super", "support"]), a = e.data || {}, n = x.str(a.title, { max: 80, label: "Title" }), s = x.str(a.body, { max: 400, label: "Message" }), o = (i) => ({ ref: Ve.collection("users").doc(i).collection("notifications").doc(), data: { title: n, body: s, type: "announcement", read: !1, createdAt: al.serverTimestamp() } }), r = 0;
    if (a.uid) {
      let i = o(String(a.uid));
      await i.ref.set(i.data), r = 1;
    } else {
      let i = null;
      for (; ; ) {
        let d = Ve.collection("users").where("status", "==", "active").orderBy("__name__").limit(400);
        i && (d = d.startAfter(i));
        let c = await d.get();
        if (c.empty) break;
        let u = Ve.batch();
        c.docs.forEach((m) => {
          let l = o(m.id);
          u.set(l.ref, l.data);
        }), await u.commit(), r += c.size, i = c.docs[c.docs.length - 1];
      }
    }
    return x.audit(null, t, "notify", { title: n, recipients: r }), { ok: !0, recipients: r };
  });
  pa.pushOnNotification = tl({ document: "users/{uid}/notifications/{nid}", region: Ka }, async (e) => {
    let t = e.data?.data();
    if (!t) return;
    let n = (await Ve.collection("users").doc(e.params.uid).collection("devices").get()).docs.map((r) => r.id);
    if (!n.length) return;
    let s = await Yt.messaging().sendEachForMulticast({ tokens: n, notification: { title: t.title, body: t.body } }), o = [];
    s.responses.forEach((r, i) => {
      !r.success && /registration-token-not-registered|invalid-registration-token/.test(r.error?.code || "") && o.push(n[i]);
    }), await Promise.all(o.map((r) => Ve.doc(`users/${e.params.uid}/devices/${r}`).delete()));
  });
});

// src/math.js
var Pi = I((gf, Ui) => {
  "use strict";
  var Ri = Se("crypto"), po = {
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
  }, nl = 0.99, ho = () => Ri.randomInt(0, 2 ** 32) / 2 ** 32;
  function wo(e) {
    let t = [], a = 1;
    for (let n = 0; n <= e; n++)
      t.push(a / 2 ** e), a = a * (e - n) / (n + 1);
    return t;
  }
  var sl = { low: { base: 1, spread: 4, e: 2 }, medium: { base: 0.4, spread: 30, e: 3 }, high: { base: 0.15, spread: 300, e: 4.5 } };
  function Oi(e, t, a, n = 1e3) {
    let s = sl[t];
    if (!s) throw new Error("bad risk");
    let o = wo(e), r = o.map((d, c) => s.base + Math.pow(Math.abs(c - e / 2) / (e / 2), s.e) * s.spread), i = r.reduce((d, c, u) => d + c * o[u], 0);
    return r.map((d) => Math.min(n, Math.round(d * a / i * 100) / 100));
  }
  function ol(e, t, a, n) {
    let s = Oi(e, t, a, n), o = wo(e);
    return s.reduce((r, i, d) => r + i * o[d], 0);
  }
  function rl(e) {
    let t = [];
    for (let a = 0; a < e; a++) t.push(Ri.randomInt(0, 2));
    return { path: t, slot: t.reduce((a, n) => a + n, 0) };
  }
  function il(e) {
    let t = e.reduce((a, n) => a + n.weight, 0);
    return e.reduce((a, n) => a + n.mult * n.weight, 0) / t;
  }
  function cl(e) {
    let t = e.reduce((n, s) => n + s.weight, 0), a = ho() * t;
    for (let n = 0; n < e.length; n++)
      if (a -= e[n].weight, a < 0) return n;
    return e.length - 1;
  }
  function dl(e, t = 1e3) {
    let a = ho();
    return Math.min(t, Math.max(1, Math.floor(100 * e / (1 - a)) / 100));
  }
  var ul = (e, t) => Math.floor(Math.exp(t * e) * 100) / 100, ll = (e, t) => Math.log(e) / t;
  function ml(e = {}) {
    let t = { ...po, ...e };
    for (let a of ["plinko", "wheel", "rocket"]) t[a] = { ...po[a], ...e[a] || {} };
    return t;
  }
  Ui.exports = {
    DEFAULTS: po,
    MAX_RTP: nl,
    binomProbs: wo,
    plinkoTable: Oi,
    plinkoRtp: ol,
    plinkoDrop: rl,
    wheelRtp: il,
    wheelSpin: cl,
    rocketCrashPoint: dl,
    rocketMultiplierAt: ul,
    rocketCrashTimeMs: ll,
    mergeConfig: ml,
    randFloat: ho
  };
});

// src/games.js
var Bi = I((Jt) => {
  "use strict";
  var { onCall: ha } = Z(), H = G(), Ye = Pi(), { db: ue, FieldValue: go, HttpsError: Hn, REGION: wa } = H;
  async function Fn() {
    let e = await ue.doc("settings/games").get();
    return Ye.mergeConfig(e.exists ? e.data() : {});
  }
  function yo(e, t, a) {
    let n = e[t];
    if (!n.enabled) throw new Hn("failed-precondition", "This game is currently disabled.");
    if (e.rtp > Ye.MAX_RTP) throw new Hn("failed-precondition", "Game configuration is invalid.");
    if (a < n.minBet || a > n.maxBet) throw H.bad(`Bet must be between ${n.minBet} and ${n.maxBet}.`);
  }
  function bo(e, t, a, n, s, o, r) {
    let i = H.planDebit(a.balances, s, ["main", "winning"]), d = {};
    for (let [c, u] of Object.entries(i)) d[c] = -u;
    H.applyDelta(e, t, d), H.ledger(e, { uid: n, type: "bet", direction: "out", amount: s, bucket: Object.keys(i)[0], note: o, ref: r }), H.bumpStats(e, { betVolume: s });
  }
  function Ao(e, t, a, n, s, o) {
    n <= 0 || (H.applyDelta(e, t, { winning: n }), H.ledger(e, { uid: a, type: "win", direction: "in", amount: n, bucket: "winning", note: s, ref: o }), H.bumpStats(e, { winPayout: n }));
  }
  Jt.getGameConfig = ha({ region: wa }, async (e) => {
    H.authUid(e);
    let t = await Fn(), a = {};
    for (let n of t.plinko.rows) {
      a[n] = {};
      for (let s of ["low", "medium", "high"]) a[n][s] = Ye.plinkoTable(n, s, t.rtp, t.plinko.maxMultiplier);
    }
    return { rtp: t.rtp, plinko: { ...t.plinko, tables: a }, wheel: t.wheel, rocket: t.rocket };
  });
  Jt.playPlinko = ha({ region: wa }, async (e) => {
    let t = H.requireVerified(e), a = e.data || {}, n = await Fn(), s = H.amountOf(a.bet, { label: "Bet" });
    yo(n, "plinko", s);
    let o = Number(a.rows), r = String(a.risk);
    if (!n.plinko.rows.includes(o) || !["low", "medium", "high"].includes(r)) throw H.bad("Invalid Plinko settings.");
    let i = Ye.plinkoTable(o, r, n.rtp, n.plinko.maxMultiplier), d = Ye.plinkoDrop(o), c = i[d.slot], u = H.round2(s * c), m = ue.collection("gameHistory").doc();
    return await ue.runTransaction(async (l) => {
      let f = ue.doc(`users/${t}`), p = await l.get(f);
      H.assertActive(p.data()), bo(l, f, p.data(), t, s, "plinko", m.id), Ao(l, f, t, u, "plinko", m.id), l.set(m, { uid: t, game: "plinko", bet: s, payout: u, multiplier: c, status: "settled", detail: { rows: o, risk: r, path: d.path, slot: d.slot }, at: go.serverTimestamp() });
    }), { path: d.path, slot: d.slot, multiplier: c, payout: u, historyId: m.id };
  });
  Jt.playWheel = ha({ region: wa }, async (e) => {
    let t = H.requireVerified(e), a = e.data || {}, n = await Fn(), s = H.amountOf(a.bet, { label: "Bet" });
    yo(n, "wheel", s);
    let o = n.wheel.segments;
    if (!Array.isArray(o) || o.length < 2 || Ye.wheelRtp(o) > Ye.MAX_RTP) throw new Hn("failed-precondition", "Wheel configuration is invalid.");
    let r = Ye.wheelSpin(o), i = o[r].mult, d = H.round2(s * i), c = ue.collection("gameHistory").doc();
    return await ue.runTransaction(async (u) => {
      let m = ue.doc(`users/${t}`), l = await u.get(m);
      H.assertActive(l.data()), bo(u, m, l.data(), t, s, "wheel", c.id), Ao(u, m, t, d, "wheel", c.id), u.set(c, { uid: t, game: "wheel", bet: s, payout: d, multiplier: i, status: "settled", detail: { segment: r, label: o[r].label }, at: go.serverTimestamp() });
    }), { segment: r, label: o[r].label, multiplier: i, payout: d, historyId: c.id };
  });
  Jt.rocketStart = ha({ region: wa }, async (e) => {
    let t = H.requireVerified(e), a = e.data || {}, n = await Fn(), s = H.amountOf(a.bet, { label: "Bet" });
    yo(n, "rocket", s);
    let o = Ye.rocketCrashPoint(n.rtp, n.rocket.maxMultiplier), r = ue.collection("rocketRounds").doc().id, i = Date.now();
    return await ue.runTransaction(async (d) => {
      let c = ue.doc(`users/${t}`), u = await d.get(c);
      H.assertActive(u.data()), bo(d, c, u.data(), t, s, "rocket", r), d.set(ue.doc(`rocketRounds/${r}`), { uid: t, bet: s, startedAt: i, status: "running", growth: n.rocket.growth }), d.set(ue.doc(`rocketSecrets/${r}`), { crash: o }), d.set(ue.doc(`gameHistory/${r}`), { uid: t, game: "rocket", bet: s, payout: 0, multiplier: 0, status: "running", detail: {}, at: go.serverTimestamp() });
    }), { roundId: r, startedAt: i, growth: n.rocket.growth };
  });
  async function Li(e, t, a) {
    return ue.runTransaction(async (n) => {
      let s = ue.doc(`rocketRounds/${t}`), [o, r] = await Promise.all([n.get(s), n.get(ue.doc(`rocketSecrets/${t}`))]);
      if (!o.exists || o.data().uid !== e) throw new Hn("not-found", "Round not found.");
      let i = o.data(), d = r.data().crash;
      if (i.status !== "running") return { status: i.status, crash: i.status === "running" ? void 0 : d, multiplier: i.cashedAt || null, payout: i.payout || 0 };
      let c = Date.now() - i.startedAt, u = Ye.rocketCrashTimeMs(d, i.growth), m = ue.doc(`gameHistory/${t}`);
      if (c >= u)
        return n.update(s, { status: "crashed", payout: 0 }), n.update(m, { status: "settled", detail: { crash: d } }), { status: "crashed", crash: d, payout: 0 };
      let l = Ye.rocketMultiplierAt(c, i.growth);
      if (!a) return { status: "running", multiplier: l };
      let f = H.round2(i.bet * l);
      return Ao(n, ue.doc(`users/${e}`), e, f, "rocket", t), n.update(s, { status: "cashed", payout: f, cashedAt: l }), n.update(m, { status: "settled", payout: f, multiplier: l, detail: { crash: d } }), { status: "cashed", multiplier: l, payout: f, crash: d };
    });
  }
  Jt.rocketPoll = ha({ region: wa }, (e) => Li(H.authUid(e), H.str((e.data || {}).roundId, { max: 80 }), !1));
  Jt.rocketCashout = ha({ region: wa }, (e) => Li(H.requireVerified(e), H.str((e.data || {}).roundId, { max: 80 }), !0));
});

// src/engagement.js
var qi = I((za) => {
  "use strict";
  var bf = Se("crypto"), { onCall: Kn } = Z(), K = G(), { db: ve, FieldValue: Wa, HttpsError: rt, REGION: Wn } = K;
  za.buyLotteryTickets = Kn({ region: Wn }, async (e) => {
    await qt().requireFeature("lottery");
    let t = K.requireVerified(e), a = e.data || {}, n = K.str(a.lotteryId, { max: 80 }), s = Math.floor(K.amountOf(a.qty, { min: 1, max: 50, label: "Quantity" })), o = [];
    return (await ve.doc(`lotteries/${n}`).get()).exists && await _n().ensureSeed(n), await ve.runTransaction(async (r) => {
      let i = ve.doc(`lotteries/${n}`), d = ve.doc(`users/${t}`), [c, u] = await Promise.all([r.get(i), r.get(d)]);
      K.assertActive(u.data());
      let m = c.data();
      if (!c.exists || m.status !== "open") throw new rt("failed-precondition", "This lottery is closed.");
      if (m.endsAt && m.endsAt.toMillis() <= Date.now()) throw new rt("failed-precondition", "This lottery has ended.");
      if ((m.sold || 0) + s > m.totalTickets) throw new rt("failed-precondition", "Not enough tickets left.");
      let l = u.data().rg?.excludedUntil;
      if ((l?.toMillis ? l.toMillis() : Number(l) || 0) > Date.now()) throw new rt("failed-precondition", "You are on a self-exclusion break.");
      if (Number(m.maxPerUser) > 0 && (await r.get(ve.collection("lotteryTickets").where("lotteryId", "==", n).where("uid", "==", t).count())).data().count + s > Number(m.maxPerUser))
        throw new rt("failed-precondition", `Maximum ${m.maxPerUser} tickets per player.`);
      let f = K.round2(m.price * s), p = K.planDebit(u.data().balances, f, ["main", "winning"]), h = {};
      for (let [w, y] of Object.entries(p)) h[w] = -y;
      K.applyDelta(r, d, h), K.ledger(r, { uid: t, type: "lottery", direction: "out", amount: f, bucket: Object.keys(p)[0], note: m.title, ref: n });
      for (let w = 1; w <= s; w++) {
        let y = (m.sold || 0) + w;
        o.push(y), r.set(ve.collection("lotteryTickets").doc(), { lotteryId: n, lotteryTitle: m.title, uid: t, number: y, price: m.price, status: "active", createdAt: Wa.serverTimestamp() });
      }
      r.update(i, { sold: Wa.increment(s) }), K.bumpStats(r, { lotterySales: f });
    }), { ok: !0, numbers: o };
  });
  za.adminDrawLottery = Kn({ region: Wn, timeoutSeconds: 120 }, async (e) => {
    let t = K.requireRole(e, ["super", "finance"]), a = K.str((e.data || {}).lotteryId, { max: 80 });
    return { ok: !0, winnerTicket: (await _n().drawLottery(a, t)).winnerTicket };
  });
  za.adminCancelLottery = Kn({ region: Wn, timeoutSeconds: 300 }, async (e) => {
    let t = K.requireRole(e, ["super", "finance"]), a = K.str((e.data || {}).lotteryId, { max: 80 });
    await ve.runTransaction(async (s) => {
      let o = await s.get(ve.doc(`lotteries/${a}`));
      if (!o.exists || !["open", "closed"].includes(o.data().status)) throw new rt("failed-precondition", "Lottery cannot be cancelled.");
      s.update(o.ref, { status: "cancelled", cancelledAt: Wa.serverTimestamp() });
    });
    let n = 0;
    for (; ; ) {
      let s = await ve.collection("lotteryTickets").where("lotteryId", "==", a).where("status", "==", "active").limit(100).get();
      if (s.empty) break;
      let o = {};
      s.docs.forEach((r) => {
        (o[r.data().uid] ||= []).push(r);
      });
      for (let [r, i] of Object.entries(o))
        await ve.runTransaction(async (d) => {
          let u = (await d.getAll(...i.map((l) => l.ref))).filter((l) => l.data().status === "active");
          if (!u.length) return;
          let m = K.round2(u.reduce((l, f) => l + f.data().price, 0));
          K.applyDelta(d, ve.doc(`users/${r}`), { main: m }), K.ledger(d, { uid: r, type: "lottery_refund", direction: "in", amount: m, bucket: "main", note: "Lottery cancelled", ref: a }), K.notify(d, r, "Lottery cancelled", `${m} was refunded to your wallet.`, "lottery"), u.forEach((l) => d.update(l.ref, { status: "refunded" })), n += u.length;
        });
    }
    return K.audit(null, t, "lottery_cancelled", { lotteryId: a, refundedTickets: n }), { ok: !0, refundedTickets: n };
  });
  function ji(e, t) {
    let a = globalThis.crypto && globalThis.crypto.getRandomValues ? globalThis.crypto : Se("node:crypto").webcrypto, n = t - e + 1, s = new Uint32Array(1), o = Math.floor(4294967296 / n) * n, r;
    do
      a.getRandomValues(s), r = s[0];
    while (r >= o);
    return e + r % n;
  }
  function fl(e) {
    let t = e.reduce((n, s) => n + s.weight, 0), a = ji(1, t);
    for (let n = 0; n < e.length; n++)
      if (a -= e[n].weight, a <= 0) return n;
    return e.length - 1;
  }
  var pl = (e) => (Array.isArray(e) ? e : []).map((t) => ({ amount: Math.round(Number(t && t.amount)), weight: Math.round(Number(t && t.weight)) })).filter((t) => t.amount > 0 && t.amount <= 1e6 && t.weight > 0 && t.weight <= 1e5).slice(0, 12), xi = (e) => new Date(e + 6 * 36e5).toISOString().slice(0, 7);
  za.claimBonus = Kn({ region: Wn }, async (e) => {
    await qt().requireFeature("bonus");
    let t = K.requireVerified(e), a = K.str((e.data || {}).bonusId, { max: 80 }), n = { once: 1 / 0, daily: 24 * 36e5, weekly: 168 * 36e5, monthly: 0 }, s = 0, o = -1;
    return await ve.runTransaction(async (r) => {
      let [i, d, c] = await Promise.all([r.get(ve.doc(`bonuses/${a}`)), r.get(ve.doc(`users/${t}`)), r.get(ve.doc(`bonusClaims/${t}_${a}`))]);
      K.assertActive(d.data());
      let u = i.data();
      if (!i.exists || !u.enabled) throw new rt("failed-precondition", "This bonus is not available.");
      let m = u.type in n ? u.type : "once";
      if (c.exists) {
        if (m === "once") throw new rt("already-exists", "You already claimed this bonus.");
        let f = c.data().lastClaimAt && c.data().lastClaimAt.toMillis ? c.data().lastClaimAt.toMillis() : Number(c.data().lastClaimMs) || 0;
        if (m === "monthly") {
          if (xi(f) === xi(Date.now())) throw new rt("failed-precondition", "Already claimed this month. Available again next month.");
        } else {
          let p = f + n[m] - Date.now();
          if (p > 0) throw new rt("failed-precondition", `Available again in ${Math.ceil(p / 6e4)} min.`);
        }
      }
      let l = pl(u.prizes);
      u.kind === "lucky" && l.length ? (o = fl(l), s = l[o].amount) : u.kind === "random" && Number(u.maxAmount) > Number(u.amount) ? s = ji(Math.max(1, Math.round(u.amount)), Math.round(u.maxAmount)) : s = K.round2(u.amount), K.applyDelta(r, d.ref, { main: s }), K.ledger(r, { uid: t, type: "bonus", direction: "in", amount: s, bucket: "main", note: u.title, ref: a }), r.set(c.ref, { uid: t, bonusId: a, lastClaimAt: Wa.serverTimestamp(), lastClaimMs: Date.now(), lastAmount: s, count: Wa.increment(1) }, { merge: !0 }), K.bumpStats(r, { bonusPaid: s });
    }), { ok: !0, amount: s, prizeIndex: o };
  });
});

// src/ads.js
var Hi = I((Gi) => {
  "use strict";
  var { onCall: hl } = Z(), ga = G(), { db: zn, FieldValue: Vn } = ga;
  Gi.adEvent = hl({ region: ga.REGION }, async (e) => {
    let t = ga.authUid(e), a = e.data || {}, n = ga.str(a.adId, { max: 80, label: "Ad" }), s = a.type === "click" ? "click" : a.type === "view" ? "view" : "";
    if (!s) throw ga.bad("Invalid event.");
    let o = await zn.doc("settings/content").get();
    if (!(o.exists && Array.isArray(o.data().ads) ? o.data().ads : []).some((i) => i && i.id === n)) throw ga.bad("Unknown ad.");
    return await zn.runTransaction(async (i) => {
      let d = zn.doc(`adSeen/${n}_${t}`), c = await i.get(d), u = c.exists ? c.data() : {}, m = { updatedAt: Date.now() };
      s === "view" ? (m.views = Vn.increment(1), u.viewedAt || (m.uniqueViews = Vn.increment(1))) : (m.clicks = Vn.increment(1), u.clickedAt || (m.uniqueClicks = Vn.increment(1))), i.set(zn.doc(`stats/ad_${n}`), m, { merge: !0 }), i.set(d, { uid: t, [s === "view" ? "viewedAt" : "clickedAt"]: Date.now() }, { merge: !0 });
    }), { ok: !0 };
  });
});

// supa/shims/firebase-admin-firestore.js
var Ki = I((_f, Fi) => {
  "use strict";
  var { AggregateField: wl, FieldValue: gl } = Ca();
  Fi.exports = { AggregateField: wl, FieldValue: gl };
});

// src/ag/errors.js
var ya = I((Sf, zi) => {
  "use strict";
  var Yn = {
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
  }, Wi = (e) => Yn[e] || { msg: "Unknown error", en: "Something went wrong. Please try again.", bn: "\u0995\u09BF\u099B\u09C1 \u098F\u0995\u099F\u09BE \u09B8\u09AE\u09B8\u09CD\u09AF\u09BE \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964 \u0986\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09C1\u09A8\u0964" }, yl = (e) => !!(Yn[e] && Yn[e].retry), ko = class extends Error {
    constructor(t, a = "") {
      super(`${t} ${Wi(t).msg}${a ? ` \u2014 ${a}` : ""}`), this.code = t, this.detail = a;
    }
  };
  zi.exports = { CODES: Yn, info: Wi, isRetryable: yl, AgError: ko };
});

// src/ag/config.js
var Xn = I((Tf, Ji) => {
  "use strict";
  var { db: Vi } = G(), { AgError: bl } = ya(), Al = 60 * 1e3, Jn = null, _o = 0, Yi = {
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
  async function kl({ fresh: e = !1, requireSecret: t = !0 } = {}) {
    if (!e && Jn && Date.now() - _o < Al) return Jn;
    let [a, n] = await Promise.all([Vi.doc("adminConfig/gameApi").get(), Vi.doc("adminPrivate/gameApi").get()]), s = { ...Yi, ...a.exists ? a.data() : {}, secretKey: n.exists ? String(n.data().secretKey || "") : "" };
    if (s.terminalType = s.terminalType === "PC" ? "PC" : "PHONE", Jn = s, _o = Date.now(), t && (!s.baseUrl || !s.merchantCode || !s.secretKey)) throw new bl("C20001", "Game API is not configured (base URL, merchant code, secret key).");
    return s;
  }
  function _l() {
    Jn = null, _o = 0;
  }
  Ji.exports = { loadConfig: kl, clearConfigCache: _l, DEFAULTS: Yi };
});

// src/ag/sign.js
var vo = I((vf, ec) => {
  "use strict";
  var So = Se("crypto"), Zn = "HmacSHA256", Sl = {
    merchant: "x-merchant-code",
    timestamp: "x-timestamp",
    nonce: "x-nonce",
    sign: "x-sign",
    signType: "x-content-processing-type"
  };
  function Xi(e, t, a, n, s) {
    let o = s == null ? "" : Buffer.isBuffer(s) ? s.toString("utf8") : String(s);
    return String(e) + String(t) + String(a) + String(n) + o;
  }
  function To(e, t, a, n, s, o = Zn) {
    if (!e) throw new Error("Secret key missing");
    return So.createHmac("sha256", Buffer.from(String(e), "utf8")).update(Buffer.from(Xi(t, a, n, o, s), "utf8")).digest("hex");
  }
  function Zi(e, t) {
    let a = String(e || "").toLowerCase(), n = String(t || "").toLowerCase();
    return !/^[0-9a-f]+$/.test(a) || a.length !== n.length ? !1 : So.timingSafeEqual(Buffer.from(a, "utf8"), Buffer.from(n, "utf8"));
  }
  function Tl(e, t, a, n, s, o, r = Zn) {
    return Zi(To(e, t, a, n, s, r), o);
  }
  var Qi = () => So.randomBytes(16).toString("hex");
  function vl(e, t, a) {
    let n = Date.now().toString(), s = Qi();
    return {
      "X-MERCHANT-CODE": t,
      "X-TIMESTAMP": n,
      "X-NONCE": s,
      "X-SIGN": To(e, t, n, s, a),
      "X-CONTENT-PROCESSING-TYPE": Zn
    };
  }
  function $l(e, t) {
    if (!e) return "";
    if (typeof e.get == "function") return e.get(t) || "";
    let a = e[t] ?? e[t.toLowerCase()] ?? e[t.toUpperCase()];
    return Array.isArray(a) ? String(a[0]) : a == null ? "" : String(a);
  }
  ec.exports = { SIGN_TYPE: Zn, HEADERS: Sl, rawString: Xi, sign: To, verify: Tl, safeEqualHex: Zi, newNonce: Qi, signedHeaders: vl, header: $l };
});

// src/ag/client.js
var No = I(($f, oc) => {
  "use strict";
  var Nl = Se("crypto"), Mt = vo(), tc = ya(), { db: Il, FieldValue: Cl } = G(), $o = 12e3, El = [400, 1200, 2500], Dl = 30, ac = () => "TRACE_" + Nl.randomBytes(10).toString("hex").toUpperCase(), Je = class extends Error {
    /** kind: timeout | network | http | badjson | badsign | provider */
    constructor(t, a, n = {}) {
      super(a), this.kind = t, Object.assign(this, n);
    }
  }, nc = (e) => e instanceof Je && ["timeout", "network"].includes(e.kind) || e instanceof Je && e.kind === "http" && e.status >= 500 || e instanceof Je && e.kind === "provider" && tc.isRetryable(e.code), Ml = (e) => new Promise((t) => setTimeout(t, e)), sc = (e) => e && e.success !== !1 && (e.code === "C10000" || e.code == null && e.success === !0);
  async function Rl(e, t, a, n) {
    let s = { "Content-Type": "application/json", ...Mt.signedHeaders(e.secretKey, e.merchantCode, a) }, o = new AbortController(), r = setTimeout(() => o.abort(), $o), i, d;
    try {
      i = await n(e.baseUrl.replace(/\/+$/, "") + t, { method: "POST", headers: s, body: a, signal: o.signal }), d = await i.text();
    } catch (l) {
      throw new Je(
        l.name === "AbortError" ? "timeout" : "network",
        l.name === "AbortError" ? `Provider timed out after ${$o / 1e3}s` : `Could not reach provider: ${l.cause?.code || l.message}`
      );
    } finally {
      clearTimeout(r);
    }
    if (!i.ok) throw new Je("http", `Provider returned HTTP ${i.status}`, { status: i.status, body: String(d).slice(0, 300) });
    let c = Mt.header(i.headers, "X-SIGN"), u = e.verifyResponseSign || "auto";
    if (u !== "off" && (c || u === "strict") && !(c && Mt.verify(
      e.secretKey,
      Mt.header(i.headers, "X-MERCHANT-CODE") || e.merchantCode,
      Mt.header(i.headers, "X-TIMESTAMP"),
      Mt.header(i.headers, "X-NONCE"),
      d,
      c,
      Mt.header(i.headers, "X-CONTENT-PROCESSING-TYPE") || Mt.SIGN_TYPE
    )))
      throw new Je("badsign", "Provider response signature is invalid");
    let m;
    try {
      m = JSON.parse(d);
    } catch {
      throw new Je("badjson", "Provider returned a non-JSON response", { body: String(d).slice(0, 300) });
    }
    if (!sc(m)) throw new Je("provider", `${m.code || "ERROR"}: ${m.msg || tc.info(m.code).msg}`, { code: m.code || "C10001", providerMsg: m.msg });
    return m;
  }
  async function Ol(e, t, a = {}, n = {}) {
    let s = n.fetchImpl || fetch, o = n.retries ?? 2, r = { reqTraceId: ac(), ...a }, i = JSON.stringify(r), d = Date.now(), c = 0, u = null, m = null;
    for (; c <= o; c++)
      try {
        m = await Rl(e, t, i, s), u = null;
        break;
      } catch (l) {
        if (u = l, !nc(l) || c === o) break;
        await Ml(El[c] || 2500);
      }
    if (n.log !== !1) {
      let l = {
        endpoint: t,
        reqTraceId: r.reqTraceId,
        attempts: Math.min(c + 1, o + 1),
        ok: !u,
        code: u ? u.code || u.kind : m.code,
        message: u ? u.message : "",
        latencyMs: Date.now() - d,
        request: i.slice(0, 2e3),
        at: Cl.serverTimestamp(),
        expireAt: new Date(Date.now() + Dl * 864e5)
      };
      Il.collection("agApiLogs").add(l).catch(() => {
      });
    }
    if (u) throw u;
    return m;
  }
  oc.exports = { call: Ol, trace: ac, ClientError: Je, isSuccess: sc, transient: nc, TIMEOUT_MS: $o };
});

// src/ag/engine.js
var gc = I((Nf, wc) => {
  "use strict";
  var Rt = Se("crypto"), { AgError: j } = ya(), z = (e) => Math.round((Number(e) + Number.EPSILON) * 100) / 100, Va = (e) => z(Math.max(0, e)).toFixed(2), Ul = /^[A-Za-z0-9_\-.]{1,128}$/, Ya = 10;
  function we(e, t, a = 128) {
    let n = e[t];
    if (n == null || String(n).trim() === "") throw new j(t === "playerId" ? "G20001" : "C10002", `${t} is required`);
    let s = String(n).trim();
    if (s.length > a) throw new j("C10002", `${t} too long`);
    return s;
  }
  function Qn(e, t) {
    let a = e[t];
    if (a == null || a === "") throw new j("C10002", `${t} is required`);
    if (typeof a != "number" && !/^\d+(\.\d+)?$/.test(String(a).trim())) throw new j("C10002", `${t} must be a non-negative decimal`);
    let n = Number(a);
    if (!Number.isFinite(n) || n < 0 || n > 1e12) throw new j("C10002", `${t} out of range`);
    return z(n);
  }
  function rc(e, t, a) {
    let n = e[t];
    if (n == null || n === "") {
      if (a !== void 0) return a;
      throw new j("C10002", `${t} is required`);
    }
    let s = String(n).trim().toLowerCase();
    if (n === !0 || n === 1 || ["true", "1", "y", "yes"].includes(s)) return !0;
    if (n === !1 || n === 0 || ["false", "0", "n", "no"].includes(s)) return !1;
    throw new j("C10002", `${t} must be boolean (got ${typeof n}: ${JSON.stringify(n).slice(0, 40)})`);
  }
  function ic(e, t) {
    let a = e[t];
    if (a == null || a === "") throw new j("C10002", `${t} is required`);
    let n = Number(a);
    if (!Number.isFinite(n) || n < 0) throw new j("C10002", `${t} must be a Unix ms timestamp`);
    return n;
  }
  function Ja(e) {
    let t = we(e, "playerId");
    if (!Ul.test(t)) throw new j("G20006", "playerId has an invalid format");
    return t;
  }
  function Xa(e, t) {
    let a = we(e, "currencyCode", 16);
    if (t.currencyCode && a !== t.currencyCode) throw new j("G20005", `wallet currency is ${t.currencyCode}, got ${a}`);
    return a;
  }
  function it(e) {
    let t = String(e);
    return /^[A-Za-z0-9_\-.:]{1,200}$/.test(t) && !/^\.+$/.test(t) && !t.startsWith("__") ? t : "h_" + Rt.createHash("sha256").update(t).digest("hex");
  }
  function cc(e) {
    let t = Object.keys(e || {}).filter((a) => a !== "reqTraceId").sort();
    return Rt.createHash("sha256").update(JSON.stringify(t.map((a) => [a, e[a]]))).digest("hex");
  }
  var Ot = (e) => z((Number(e?.main) || 0) + (Number(e?.winning) || 0));
  function Io(e, t) {
    if (Ot(e) + 1e-9 < t) return null;
    let a = z(t), n = {};
    for (let s of ["main", "winning"]) {
      let o = z(Math.min(Math.max(Number(e?.[s]) || 0, 0), a));
      o > 0 && (n[s] = o, a = z(a - o));
    }
    return a > 0 ? null : n;
  }
  function Co(e, t, a) {
    let { db: n, FieldValue: s } = e, o = {}, r = {}, i = s.serverTimestamp();
    return {
      delta(d, c) {
        o[d] = z((o[d] || 0) + c);
      },
      stat(d, c) {
        r[d] = z((r[d] || 0) + c);
      },
      ledger(d, c, u, m, l, f, p) {
        m > 0 && t.set(n.collection("transactions").doc(), { uid: d, type: c, direction: u, amount: z(m), bucket: l, note: f, ref: p, createdAt: i });
      },
      flush() {
        let d = {};
        for (let [u, m] of Object.entries(o)) m !== 0 && (d[`balances.${u}`] = s.increment(m));
        Object.keys(d).length && t.update(a, d);
        let c = {};
        for (let [u, m] of Object.entries(r)) m !== 0 && (c[u] = s.increment(m));
        Object.keys(c).length && t.set(n.doc(`statsShards/ag_${e.statShard ?? Rt.randomInt(0, Ya)}`), c, { merge: !0 });
      },
      after(d) {
        let c = { ...d || {} };
        for (let [u, m] of Object.entries(o)) c[u] = z((Number(c[u]) || 0) + m);
        return c;
      }
    };
  }
  function dc(e) {
    return "MB" + Rt.createHash("sha1").update(String(e) + Rt.randomBytes(4).toString("hex")).digest("hex").slice(0, 18).toUpperCase();
  }
  function uc(e, t, a) {
    if (e.status !== "active") throw new j("G30001", `account is ${e.status}`);
    let n = e.rg?.excludedUntil;
    if ((n?.toMillis ? n.toMillis() : Number(n) || 0) > a) throw new j("G30001", "player is self-excluded");
    if (t && t.status === "forced") throw new j("G30001", "session was force-logged-out");
  }
  async function Eo(e, t, a, n, s, o = []) {
    let { db: r, FieldValue: i } = e, d = cc(a);
    return r.runTransaction(async (c) => {
      let u = r.doc(`agTransactions/${t}`), [m] = c.getMany ? await c.getMany([u, ...o]) : [await c.get(u)];
      if (m.exists) {
        let p = m.data();
        if (p.requestHash !== d) throw new j("G300016", `transactionId already used with a different payload (${t})`);
        return { data: p.response, replay: !0 };
      }
      let { data: l, record: f } = await s(c);
      return c.set(u, { ...n, ...f, requestHash: d, response: l, createdAt: i.serverTimestamp(), at: e.now }), { data: l, replay: !1 };
    });
  }
  async function lc(e, t) {
    let a = Ja(t);
    Xa(t, e.cfg);
    let n = await e.db.doc(`users/${a}`).get();
    if (!n.exists) throw new j("G20006", a);
    return { balance: Va(Ot(n.data().balances)) };
  }
  async function mc(e, t) {
    let a = Ja(t);
    Xa(t, e.cfg);
    let n = await e.db.doc(`users/${a}`).get();
    if (!n.exists) throw new j("G20006", a);
    let s = n.data(), o = String(e.cfg.siteUrl || "").replace(/\/+$/, ""), r = /^https:\/\//.test(s.photoURL || "") ? s.photoURL : e.cfg.defaultAvatarUrl || (o ? `${o}/icons/icon-192.png` : "");
    return { nickName: String(s.username || s.name || "Player").slice(0, 32), avatarUrl: r };
  }
  async function fc(e, t) {
    let a = Ja(t), n = Xa(t, e.cfg), s = we(t, "gameCode"), o = we(t, "roundId"), r = we(t, "betId"), i = we(t, "transactionId"), d = Qn(t, "betAmount"), c = we(t, "timestamp", 40), { db: u } = e;
    e.statShard = Rt.randomInt(0, Ya);
    let m = [u.doc(`users/${a}`), u.doc(`agBets/${it(r)}`), u.doc(`agSessions/${a}`), u.doc(`statsShards/ag_${e.statShard}`)];
    return Eo(e, `bet_${it(i)}`, t, { kind: "bet", transactionId: i, betId: r, roundId: o, gameCode: s, playerId: a, uid: a, currencyCode: n, betAmount: d, providerTime: c }, async (l) => {
      let f = u.doc(`users/${a}`), p = u.doc(`agBets/${it(r)}`), h = u.doc(`agSessions/${a}`), [w, y, S] = await Promise.all([l.get(f), l.get(p), l.get(h)]);
      if (!w.exists) throw new j("G20006", a);
      let _ = w.data();
      uc(_, S.exists ? S.data() : null, e.now);
      let g = y.exists ? y.data() : null;
      if (g && g.status === "cancelled") throw new j("C10002", `bet ${r} was already cancelled`);
      if (g && g.uid !== a) throw new j("C10002", `bet ${r} belongs to another player`);
      let A = Io(_.balances, d);
      if (!A) throw new j("G30003", `needs ${d}, has ${Ot(_.balances)}`);
      let k = Co(e, l, f);
      for (let [B, F] of Object.entries(A)) k.delta(B, -F);
      k.ledger(a, "game_bet", "out", d, Object.keys(A)[0] || "main", s, r), k.stat("agBetVolume", d), k.stat("agBetCount", 1);
      let $ = g?.merchantBetId || dc(r), q = g?.debitPlan || {};
      l.set(p, {
        betId: r,
        merchantBetId: $,
        uid: a,
        playerId: a,
        gameCode: s,
        roundId: o,
        currencyCode: n,
        betAmount: z((g?.betAmount || 0) + d),
        debitPlan: { main: z((q.main || 0) + (A.main || 0)), winning: z((q.winning || 0) + (A.winning || 0)) },
        winAmount: g?.winAmount || 0,
        winReversed: g?.winReversed || 0,
        betRefunded: !1,
        status: g?.status === "settled" ? "settled" : "placed",
        isFree: !1,
        createdAt: g?.createdAt || e.FieldValue.serverTimestamp(),
        updatedAt: e.FieldValue.serverTimestamp(),
        at: g?.at || e.now
      }, { merge: !0 }), k.flush();
      let E = { merchantBetId: $, balance: Va(Ot(k.after(_.balances))) };
      return { data: E, record: { merchantBetId: $, balanceAfter: E.balance, debitPlan: A } };
    }, m);
  }
  async function pc(e, t) {
    let a = Ja(t), n = Xa(t, e.cfg), s = we(t, "gameCode"), o = we(t, "roundId"), r = we(t, "betId"), i = we(t, "transactionId"), d = Qn(t, "betAmount"), c = Qn(t, "winAmount"), u = rc(t, "isFree", !1), m = rc(t, "isEnd"), l = ic(t, "betTime"), f = ic(t, "settledTime"), p = we(t, "type", 16);
    if (!["win", "bet_win"].includes(p)) throw new j("C10002", "type must be win or bet_win");
    let { db: h } = e;
    e.statShard = Rt.randomInt(0, Ya);
    let w = [h.doc(`users/${a}`), h.doc(`agBets/${it(r)}`), h.doc(`agSessions/${a}`), h.doc(`statsShards/ag_${e.statShard}`)];
    return Eo(e, `win_${it(i)}`, t, { kind: "win", type: p, transactionId: i, betId: r, roundId: o, gameCode: s, playerId: a, uid: a, currencyCode: n, betAmount: d, winAmount: c, isFree: u, isEnd: m, betTime: l, settledTime: f }, async (y) => {
      let S = h.doc(`users/${a}`), _ = h.doc(`agBets/${it(r)}`), g = h.doc(`agSessions/${a}`), [A, k, $] = await Promise.all([y.get(S), y.get(_), y.get(g)]);
      if (!A.exists) throw new j("G20006", a);
      let q = A.data(), E = k.exists ? k.data() : null;
      if (E && E.uid !== a) throw new j("C10002", `bet ${r} belongs to another player`);
      if (E && E.status === "cancelled") throw new j("C10002", `bet ${r} was cancelled`);
      let B = Co(e, y, S), F = {}, te = p === "bet_win" && !u && d > 0;
      if (te) {
        if (uc(q, $.exists ? $.data() : null, e.now), F = Io(q.balances, d), !F) throw new j("G30003", `needs ${d}, has ${Ot(q.balances)}`);
        for (let [hn, Ia] of Object.entries(F)) B.delta(hn, -Ia);
        B.ledger(a, "game_bet", "out", d, Object.keys(F)[0] || "main", s, r), B.stat("agBetVolume", d), B.stat("agBetCount", 1);
      }
      c > 0 && (B.delta("winning", c), B.ledger(a, "game_win", "in", c, "winning", s + (u ? " (free spin)" : ""), r), B.stat("agWinPayout", c)), !E && p === "win" && B.stat("agOrphanWins", 1);
      let be = E?.merchantBetId || dc(r), _e = E?.debitPlan || {};
      y.set(_, {
        betId: r,
        merchantBetId: be,
        uid: a,
        playerId: a,
        gameCode: s,
        roundId: o,
        currencyCode: n,
        betAmount: z((E?.betAmount || 0) + (te ? d : 0)),
        declaredBetAmount: d,
        debitPlan: { main: z((_e.main || 0) + (F.main || 0)), winning: z((_e.winning || 0) + (F.winning || 0)) },
        winAmount: z((E?.winAmount || 0) + c),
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
      let Na = { merchantBetId: be, balance: Va(Ot(B.after(q.balances))) };
      return { data: Na, record: { merchantBetId: be, balanceAfter: Na.balance, debitPlan: F } };
    }, w);
  }
  async function hc(e, t) {
    let a = Ja(t), n = Xa(t, e.cfg), s = we(t, "gameCode"), o = we(t, "betId"), r = we(t, "merchantBetId"), i = Qn(t, "betAmount"), d = we(t, "cancelType", 8).toUpperCase(), c = we(t, "transactionId");
    if (!["BET", "WIN"].includes(d)) throw new j("C10002", "cancelType must be BET or WIN");
    let { db: u } = e;
    e.statShard = Rt.randomInt(0, Ya);
    let m = [u.doc(`users/${a}`), u.doc(`agBets/${it(o)}`), u.doc(`statsShards/ag_${e.statShard}`)];
    return Eo(e, `cancel_${it(c)}`, t, { kind: "cancel", cancelType: d, transactionId: c, betId: o, gameCode: s, playerId: a, uid: a, currencyCode: n, betAmount: i, merchantBetId: r }, async (l) => {
      let f = u.doc(`users/${a}`), p = u.doc(`agBets/${it(o)}`), [h, w] = await Promise.all([l.get(f), l.get(p)]);
      if (!h.exists) throw new j("G20006", a);
      let y = h.data(), S = Co(e, l, f), _ = w.exists ? w.data() : null;
      if (_ && _.uid !== a) throw new j("C10002", `bet ${o} belongs to another player`);
      let g = 0, A = 0, k = "", $ = e.FieldValue.serverTimestamp();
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
          betRefunded: d === "BET",
          status: d === "BET" ? "cancelled" : "placed",
          cancelledBeforeBet: !0,
          createdAt: $,
          updatedAt: $,
          at: e.now
        }), k = "no matching bet; tombstone stored";
      else if (d === "BET") {
        if (_.betRefunded)
          k = "bet already refunded";
        else {
          let B = _.debitPlan || {};
          for (let F of ["main", "winning"]) B[F] > 0 && S.delta(F, B[F]);
          g = z((B.main || 0) + (B.winning || 0)), S.ledger(a, "game_refund", "in", g, "main", `${s} bet cancelled`, o), S.stat("agBetVolume", -g), S.stat("agCancelCount", 1), Math.abs(g - i) > 1e-3 && (k = `refunded the ${g} actually debited (request said ${i})`);
        }
        l.set(p, { status: "cancelled", betRefunded: !0, cancelledAt: $, updatedAt: $ }, { merge: !0 });
      } else {
        let B = z((_.winAmount || 0) - (_.winReversed || 0));
        if (B > 0) {
          let F = y.balances || {}, te = z(Math.min(Math.max(Number(F.winning) || 0, 0), B)), be = z(Math.min(Math.max(Number(F.main) || 0, 0), z(B - te))), _e = z(B - te - be);
          te + _e > 0 && S.delta("winning", -(te + _e)), be > 0 && S.delta("main", -be), A = B, S.ledger(a, "game_win_reversal", "out", A, "winning", `${s} win cancelled`, o), S.stat("agWinPayout", -A), S.stat("agCancelCount", 1), _e > 0 && (k = `player balance short by ${_e}; recorded as negative winning balance`, S.stat("agDebt", _e));
        } else k = "nothing to reverse";
        l.set(p, { winReversed: z((_.winReversed || 0) + A), winCancelledAt: $, updatedAt: $ }, { merge: !0 });
      }
      S.flush();
      let E = { merchantBetId: _?.merchantBetId || r, betId: o, balance: Va(Ot(S.after(y.balances))), currencyCode: n };
      return { data: E, record: { refunded: g, reversed: A, note: k, balanceAfter: E.balance } };
    }, m);
  }
  var Pl = {
    "/wallet/balance": (e, t) => lc(e, t),
    "/player/info": (e, t) => mc(e, t),
    "/wallet/bet": async (e, t) => (await fc(e, t)).data,
    "/wallet/win": async (e, t) => (await pc(e, t)).data,
    "/wallet/cancel": async (e, t) => (await hc(e, t)).data
  };
  wc.exports = { ROUTES: Pl, STAT_SHARDS: Ya, balance: lc, playerInfo: mc, bet: fc, win: pc, cancel: hc, planDebit: Io, safeId: it, requestHash: cc, playable: Ot, round2: z, money: Va };
});

// src/ag/callbacks.js
var Ac = I((If, bc) => {
  "use strict";
  var Ll = Se("crypto"), bt = vo(), $e = ya(), { ROUTES: Do, requestHash: Bl } = gc(), xl = 24 * 36e5, jl = /* @__PURE__ */ new Set(["/wallet/balance", "/player/info"]), ql = 90;
  function es(e, t = null, a) {
    return { success: e === "C10000", code: e, msg: a || $e.info(e).msg, data: e === "C10000" ? t : null };
  }
  function yc(e) {
    let t = String(e || "").split("?")[0].replace(/\/+$/, "");
    return Object.keys(Do).find((a) => t === a || t.endsWith(a)) || null;
  }
  function Gl(e, t) {
    let a = bt.header(e, "x-forwarded-for");
    return (a ? a.split(",")[0] : t || "").trim();
  }
  var Mo = $s(), Hl = (e, t) => Mo.run(() => Fl(e, t));
  async function Fl(e, t) {
    let a = Date.now(), n = yc(t.path), s = Buffer.isBuffer(t.rawBody) ? t.rawBody.toString("utf8") : String(t.rawBody ?? ""), o = null, r, i = "";
    try {
      if (t.method !== "POST") throw new $e.AgError("C10003", "POST required");
      if (!n) throw new $e.AgError("C10002", `unknown endpoint ${t.path}`);
      let l = t.headers || {}, f = bt.header(l, "X-MERCHANT-CODE"), p = bt.header(l, "X-TIMESTAMP"), h = bt.header(l, "X-NONCE"), w = bt.header(l, "X-SIGN"), y = bt.header(l, "X-CONTENT-PROCESSING-TYPE");
      if (!f || !p || !h || !w || !y) throw new $e.AgError("C10003", "missing signature headers");
      if (h.length > 64 || w.length > 256) throw new $e.AgError("C10003", "header too long");
      if (!e.cfg.merchantCode || !e.cfg.secretKey) throw new $e.AgError("C20001", "merchant not configured on our side");
      if (f !== e.cfg.merchantCode) throw new $e.AgError("C20001", `unknown merchant ${f}`);
      if (y !== bt.SIGN_TYPE) throw new $e.AgError("C10003", `unsupported signType ${y}`);
      let S = Number(p), _ = (Number(e.cfg.timestampToleranceSec) || 300) * 1e3;
      if (!/^\d{10,16}$/.test(p) || !Number.isFinite(S) || Math.abs(e.now - S) > _) throw new $e.AgError("C10003", "timestamp outside allowed window");
      if (!bt.verify(e.cfg.secretKey, f, p, h, s, w, y)) throw new $e.AgError("C10004");
      let g = Array.isArray(e.cfg.callbackIpWhitelist) ? e.cfg.callbackIpWhitelist.filter(Boolean) : [];
      if (g.length && !g.includes(t.ip)) throw new $e.AgError("C10003", `IP ${t.ip} not allowed`);
      try {
        o = JSON.parse(s || "{}");
      } catch {
        throw new $e.AgError("C10002", "body is not valid JSON");
      }
      if (!o || typeof o != "object" || Array.isArray(o)) throw new $e.AgError("C10002", "body must be a JSON object");
      let A = e.db.doc(`agNonces/${Ll.createHash("sha256").update(f + ":" + h).digest("hex")}`), k = Bl(o), $ = async () => {
        try {
          await A.create({ route: n, bodyHash: k, at: e.now, expireAt: new Date(e.now + xl) });
        } catch (E) {
          if (!(E.code === 6 || /ALREADY_EXISTS/i.test(String(E.message || E)))) throw E;
          let B = await A.get();
          if (!B.exists || B.data().bodyHash !== k) throw new $e.AgError("C10003", "nonce already used (replay)");
          i = "identical retry (same nonce + payload)";
        }
      }, q;
      if (jl.has(n)) {
        let [, E] = await Promise.all([$(), Do[n](e, o)]);
        q = E;
      } else
        await $(), q = await Do[n](e, o);
      r = es("C10000", q);
    } catch (l) {
      l instanceof $e.AgError ? (r = es(l.code), i = l.detail || i) : (r = es("C10001"), i = String(l && l.stack || l).slice(0, 500));
    }
    Mo.mark("done");
    let d = Mo.summary();
    d && Date.now() - a > 1500 && (i = (i ? i + " | " : "") + "timing " + d);
    let c = JSON.stringify(r), u = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };
    e.cfg.secretKey && e.cfg.merchantCode && Object.assign(u, bt.signedHeaders(e.cfg.secretKey, e.cfg.merchantCode, c));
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
      response: c.slice(0, 1e3),
      at: e.now,
      expireAt: new Date(e.now + ql * 864e5)
    };
    return { status: t.method === "POST" ? 200 : 405, headers: u, body: c, log: m };
  }
  bc.exports = { handle: Hl, wrap: es, routeOf: yc, clientIp: Gl };
});

// src/ag/platform.js
var Oo = I((ge) => {
  "use strict";
  var _c = Se("net"), { onCall: Xe, onRequest: Kl, HttpsError: Ut } = Z(), { onSchedule: Sc } = ra(), { AggregateField: ba } = Ki(), N = G(), { db: O, admin: Wl, FieldValue: le, REGION: De } = N, Aa = ya(), { loadConfig: At, clearConfigCache: zl, DEFAULTS: Tc } = Xn(), Ne = No(), kc = Ac(), Vl = ["slots", "live", "sports", "fishing", "lottery", "cards", "crash"], Yl = (e = "", t = "", a = "") => {
    let n = `${e} ${t} ${a}`.toUpperCase();
    return /LIVE|BACCARAT|ROULETTE/.test(n) ? "live" : /SPORT/.test(n) ? "sports" : /FISH/.test(n) ? "fishing" : /LOTT|KENO|BINGO/.test(n) ? "lottery" : /CARD|POKER|RUMMY|TEEN|ANDAR|TABLE/.test(n) ? "cards" : /CRASH|AVIATOR|ROCKET/.test(n) ? "crash" : "slots";
  }, ts = (e) => String(e).replace(/[\/\s]/g, "_").slice(0, 400), Jl = ["BR_BRL", "GB_GBP", "DK_DKK", "DE_EUR", "ES_EUR", "FI_EUR", "FR_EUR", "ID_IDR", "IT_EUR", "NL_EUR", "NO_NOK", "PL_PLN", "PT_EUR", "TH_THB", "TR_TRY", "VN_VND", "MM_MMK", "SG_SGD", "NG_NGN", "US_USD", "PK_PKR", "CO_COP", "PH_PHP", "MX_MXN", "AR_ARS", "KE_KES", "CL_CLP", "ZA_ZAR", "BD_BDT", "IN_INR", "LK_LKR"], vc = ["en", "ar", "az", "bg", "bn", "cs", "da", "de", "el", "en-stkus", "es", "et", "fa", "fi", "fr", "hi", "hu", "hy", "id", "it", "ja", "ko", "lo", "lt", "mn", "my", "ms", "nl", "no", "pl", "pt", "pt-br", "ro", "ru", "sh", "si", "sk", "sq", "sv", "th", "tr", "uk", "ur", "uz", "vi"];
  function Ro(e, t = "Game service error") {
    if (e instanceof Ut) return e;
    if (e instanceof Aa.AgError || e instanceof Ne.ClientError && e.kind === "provider") {
      let a = e.code || "C10001", n = Aa.info(a);
      return new Ut("failed-precondition", n.en, { agCode: a, bn: n.bn, providerMsg: e.providerMsg || e.detail || "", retry: Aa.isRetryable(a) });
    }
    if (e instanceof Ne.ClientError) {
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
      throw Ro(a);
    }
  }, Xl = (e) => {
    let a = String(e.rawRequest?.headers?.["x-forwarded-for"] || "").split(",")[0].trim() || String(e.rawRequest?.ip || "").replace(/^::ffff:/, "");
    return _c.isIP(a) ? a : "";
  }, Xt = (e, t, a, n) => {
    let s = Number(e);
    if (!Number.isInteger(s) || s < t || s > a) throw N.bad(`${n} must be a whole number ${t}-${a}.`);
    return s;
  }, ns = (e, t) => {
    let a = N.str(e, { max: 40, label: t }), n = Date.parse(a);
    if (!Number.isFinite(n)) throw N.bad(`${t} must be an ISO-8601 date/time.`);
    return { s: new Date(n).toISOString(), ms: n };
  }, as = /^[A-Za-z0-9-]{1,50}$/, Za = /^[A-Za-z0-9_\-.]{1,128}$/;
  ge.agCallback = Kl({ region: De, timeoutSeconds: 30, memory: "256MiB", minInstances: 0, concurrency: 80, invoker: "public" }, async (e, t) => {
    let a;
    try {
      a = await At({ requireSecret: !1 });
    } catch {
      a = { ...Tc };
    }
    let n = await kc.handle({ db: O, FieldValue: le, cfg: a, now: Date.now() }, {
      method: e.method,
      path: e.path || e.url,
      headers: e.headers,
      rawBody: e.rawBody || Buffer.from(""),
      ip: kc.clientIp(e.headers, e.ip)
    });
    O.collection("agCallbackLogs").add({ ...n.log, at: le.serverTimestamp(), atMs: n.log.at }).catch((s) => console.error("log", s.message)), n.log.code === "C10001" && console.error("agCallback internal error", n.log.detail), t.status(n.status).set(n.headers).send(n.body);
  });
  ge.adminSaveGameApiConfig = Xe({ region: De }, ct(async (e) => {
    let t = N.requireRole(e, ["super"]), a = e.data || {}, n = N.str(a.baseUrl, { max: 200, label: "Base URL", pattern: /^https:\/\/[^\s]+$/ }).replace(/\/+$/, ""), s = N.str(a.currencyCode || "BD_BDT", { max: 20, label: "Currency" });
    if (!Jl.includes(s)) throw N.bad("Unsupported currency code (see PDF \xA72.7).");
    let o = N.str(a.lang || "bn", { max: 10, label: "Language" });
    if (!vc.includes(o)) throw N.bad("Unsupported language (see PDF \xA72.8).");
    let r = N.str(a.subMerchantCode || "site", { max: 50, label: "Sub-merchant code", pattern: as }), i = a.siteUrl ? N.str(a.siteUrl, { max: 200, label: "Site URL", pattern: /^https:\/\/[^\s/]+(\/[^\s]*)?$/ }).replace(/\/+$/, "") : "", d = (Array.isArray(a.callbackIpWhitelist) ? a.callbackIpWhitelist : String(a.callbackIpWhitelist || "").split(/[\s,]+/)).map((m) => String(m).trim()).filter(Boolean);
    if (d.some((m) => !_c.isIP(m))) throw N.bad("IP allow-list contains an invalid IP address.");
    let c = {
      baseUrl: n,
      merchantCode: N.str(a.merchantCode, { max: 64, label: "Merchant code" }),
      currencyCode: s,
      lang: o,
      subMerchantCode: r,
      siteUrl: i,
      terminalType: a.terminalType === "PC" ? "PC" : "PHONE",
      env: a.env === "prod" ? "prod" : "staging",
      verifyResponseSign: ["auto", "strict", "off"].includes(a.verifyResponseSign) ? a.verifyResponseSign : "auto",
      timestampToleranceSec: Xt(a.timestampToleranceSec ?? 300, 30, 900, "Timestamp tolerance"),
      callbackIpWhitelist: d.slice(0, 50),
      categoryMap: typeof a.categoryMap == "object" && a.categoryMap ? a.categoryMap : {},
      updatedAt: le.serverTimestamp(),
      updatedBy: t
    };
    await O.doc("adminConfig/gameApi").set(c, { merge: !0 });
    let u = typeof a.secretKey == "string" && a.secretKey.trim().length > 0;
    return u && await O.doc("adminPrivate/gameApi").set({ secretKey: a.secretKey.trim(), rotatedAt: le.serverTimestamp() }), await O.doc("adminConfig/gameApiStatus").set({ ok: !1, testedAt: null, message: "Configuration changed \u2014 run the connection test." }), zl(), N.audit(null, t, "game_api_config", { baseUrl: n, merchantCode: c.merchantCode, env: c.env, secretChanged: u }), { ok: !0 };
  }));
  ge.adminGetGameApiConfig = Xe({ region: De }, ct(async (e) => {
    N.requireRole(e, ["super"]);
    let [t, a, n, s] = await Promise.all([O.doc("adminConfig/gameApi").get(), O.doc("adminPrivate/gameApi").get(), O.doc("adminConfig/gameApiStatus").get(), O.doc("adminConfig/agMerchant").get()]), o = String((globalThis.__ENV || process.env).SUPABASE_URL || "").replace(/\/+$/, ""), r = String((globalThis.__ENV || process.env).PUBLIC_API_URL || "").replace(/\/+$/, ""), i = { ...Tc, ...t.exists ? t.data() : {} };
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
  ge.adminTestGameApi = Xe({ region: De, timeoutSeconds: 60 }, async (e) => {
    N.requireRole(e, ["super"]);
    let t = Date.now(), a;
    try {
      let n = await At({ fresh: !0 }), o = ((await Ne.call(n, "/game/v5/providers", {}, { retries: 0 })).data?.providers || []).length;
      a = { ok: !0, latencyMs: Date.now() - t, message: `Connected \u2014 ${o} provider(s) returned.`, providerCount: o };
    } catch (n) {
      let s = Ro(n);
      a = { ok: !1, latencyMs: Date.now() - t, message: n.message || s.message, agCode: s.details?.agCode || null, kind: n.kind || s.details?.kind || "config", httpStatus: n.status || null };
    }
    return await O.doc("adminConfig/gameApiStatus").set({ ...a, testedAt: le.serverTimestamp() }), a;
  });
  ge.adminSyncGames = Xe({ region: De, timeoutSeconds: 540, memory: "512MiB" }, ct(async (e) => {
    let t = N.requireRole(e, ["super", "content"]), a = await At({ fresh: !0 }), s = ((await Ne.call(a, "/game/v5/providers", {})).data?.providers || []).map((m) => typeof m == "string" ? { name: m, code: m } : m);
    await O.doc("adminConfig/agProviders").set({ providers: s, syncedAt: le.serverTimestamp() });
    let o = (await Ne.call(a, "/game/v5/categories", { currencyCode: a.currencyCode, lang: a.lang })).data?.categoryDataList || [], r = 0, i = [], d = /* @__PURE__ */ new Set(), c = new Set((await O.collection("games").limit(2e4).get()).docs.map((m) => m.id));
    for (let m of o) {
      let l = m.categoryCode || m.code;
      if (!l) continue;
      let f = (a.categoryMap || {})[l] || Yl(l, m.categoryName), p = 0;
      for (let h = 1; h <= 200; h++) {
        let w = await Ne.call(a, "/game/v5/games", { categoryCode: l, currencyCode: a.currencyCode, lang: a.lang, pageIndex: h }), y = w.data?.gameItemList || w.data?.gameltemList || [];
        if (!y.length) break;
        let S = O.batch();
        for (let g of y) {
          let A = g.gameCode;
          if (!A) continue;
          let k = Number.isInteger(Number(g.status)) ? Number(g.status) : 1;
          S.set(O.doc(`games/${ts(A)}`), {
            gameCode: String(A),
            name: g.gameName || g.name || String(A),
            gameType: g.gameType || "",
            status: k,
            imageUrl: g.imageUrl || g.gameIcon || g.iconUrl || "",
            provider: g.providerCode || g.provider || "",
            categoryCode: l,
            categoryName: m.categoryName || l,
            lobbyCategory: f,
            syncedAt: le.serverTimestamp(),
            ...c.has(ts(A)) ? {} : { addedAt: Date.now() }
          }, { merge: !0 }), d.add(String(A)), r++, p++;
        }
        await S.commit();
        let _ = Number(w.data?.totalSize) || 0;
        if (_ && p >= _) break;
      }
      i.push({ code: l, name: m.categoryName || l, lobby: f, count: p });
    }
    let u = O.batch();
    return i.forEach((m) => u.set(O.doc(`gameCategories/${ts(m.code)}`), { ...m, syncedAt: le.serverTimestamp() }, { merge: !0 })), await u.commit(), N.audit(null, t, "games_synced", { providers: s.length, categories: i.length, games: r, unique: d.size }), { ok: !0, providers: s.length, categories: i.length, games: d.size };
  }));
  function Zl(e, t) {
    let a = String(e.rawRequest?.headers?.origin || "").replace(/\/+$/, ""), n = [t.siteUrl, String((globalThis.__ENV || process.env).SITE_URL || "").replace(/\/+$/, "")].filter(Boolean);
    if (a && (n.includes(a) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(a))) return a;
    if (t.siteUrl) return t.siteUrl;
    throw new Ut("failed-precondition", "Set the Site URL in Admin \u2192 Game API (needed for the game exit page).");
  }
  ge.launchGame = Xe({ region: De, timeoutSeconds: 30 }, ct(async (e) => {
    let t = N.requireVerified(e), a = e.data || {}, n = N.str(a.gameCode, { max: 120, label: "Game" }), [s, o, r] = await Promise.all([O.doc(`games/${ts(n)}`).get(), O.doc(`users/${t}`).get(), At()]), i = o.data();
    N.assertActive(i);
    let d = i.rg?.excludedUntil;
    if ((d?.toMillis ? d.toMillis() : Number(d) || 0) > Date.now()) throw new Ut("failed-precondition", "You are on a self-exclusion break. Games are unavailable until it ends.");
    if (!s.exists || s.data().enabled === !1) throw new Aa.AgError("G20002");
    if (s.data().status === 0) throw new Aa.AgError("G20003");
    if (s.data().status === 2) throw new Aa.AgError("G20010");
    let c = Xl(e);
    if (!c) throw new Ut("failed-precondition", "Could not determine your IP address.");
    let u = a.terminalType === "PC" ? "PC" : a.terminalType === "PHONE" ? "PHONE" : r.terminalType, m = Zl(e, r), l = {
      gameCode: s.data().gameCode,
      playerId: t,
      currencyCode: r.currencyCode,
      language: vc.includes(a.language) ? a.language : r.lang,
      terminalType: u,
      returnUrl: `${m}/exitGame.html?game=${encodeURIComponent(s.data().gameCode)}`,
      ipAddress: c,
      subMerchantCode: r.subMerchantCode || "site",
      nickName: String(i.username || i.name || "Player").slice(0, 32)
    };
    /^https:\/\//.test(i.photoURL || "") && (l.avatarUrl = i.photoURL);
    let f = await Ne.call(r, "/game/v5/game/url", l), p = f.data?.gameUrl || f.data?.url;
    if (!p || !/^https?:\/\//.test(p)) throw new Ut("unavailable", "The game provider did not return a game URL.");
    return await O.doc(`agSessions/${t}`).set({
      uid: t,
      status: "active",
      gameCode: s.data().gameCode,
      gameName: s.data().name || "",
      terminalType: u,
      ip: c,
      expireTime: f.data?.expireTime || null,
      launchedAt: le.serverTimestamp(),
      launchedAtMs: Date.now(),
      closedAt: null,
      forcedAt: null
    }, { merge: !0 }), await O.collection("gameHistory").add({ uid: t, game: s.data().gameCode, provider: "ag", status: "launched", at: le.serverTimestamp() }), { gameUrl: p, gameCode: s.data().gameCode, gameName: s.data().name || "", expireTime: f.data?.expireTime || null };
  }));
  ge.agExitGame = Xe({ region: De }, ct(async (e) => {
    let t = N.authUid(e), a = O.doc(`agSessions/${t}`);
    return await O.runTransaction(async (n) => {
      let s = await n.get(a);
      s.exists && s.data().status === "active" && n.update(a, { status: "closed", closedAt: le.serverTimestamp() });
    }), { ok: !0 };
  }));
  async function $c(e, t, a, { revokeTokens: n = !1, reason: s = "" } = {}) {
    let o = "SKIPPED", r = "";
    try {
      let i = await Ne.call(e, "/game/v5/player/force/logout", { playerId: t });
      o = i.data?.logoutStatus || "SUCCESS", r = i.data?.message || "";
    } catch (i) {
      o = "FAILED", r = Ro(i).message;
    }
    return await O.doc(`agSessions/${t}`).set({ uid: t, status: "forced", forcedAt: le.serverTimestamp(), forcedBy: a, forceReason: s, providerLogout: o }, { merge: !0 }), n && (await Wl.auth().revokeRefreshTokens(t), await O.doc(`users/${t}`).set({ sessionsRevokedAt: le.serverTimestamp() }, { merge: !0 })), await O.collection("users").doc(t).collection("notifications").add({
      title: "Signed out of games",
      body: s || "Your game session was ended by support.",
      type: "security",
      read: !1,
      createdAt: le.serverTimestamp()
    }), { playerId: t, logoutStatus: o, message: r };
  }
  ge.adminForceLogout = Xe({ region: De, timeoutSeconds: 300 }, ct(async (e) => {
    let t = N.requireRole(e, ["super", "support"]), a = e.data || {}, n = await At(), s = typeof a.reason == "string" ? a.reason.trim().slice(0, 200) : "", o = [];
    a.all === !0 ? o = (await O.collection("agSessions").where("status", "==", "active").limit(200).get()).docs.map((d) => d.id) : o = [N.str(a.uid, { max: 128, label: "Player", pattern: Za })];
    let r = [];
    for (let i of o) r.push(await $c(n, i, t, { revokeTokens: a.revokeTokens === !0, reason: s }));
    return N.audit(null, t, "ag_force_logout", { count: r.length, all: a.all === !0, revokeTokens: a.revokeTokens === !0, failed: r.filter((i) => i.logoutStatus === "FAILED").length }), { ok: !0, results: r };
  }));
  ge.forceLogoutOne = $c;
  ge.adminAgRtp = Xe({ region: De, timeoutSeconds: 60 }, ct(async (e) => {
    let t = N.requireRole(e, ["super", "finance"]), a = e.data || {}, n = await At(), s = n.currencyCode, o, r = null;
    switch (a.action) {
      case "subMerchant": {
        let i = N.str(a.subMerchantCode || n.subMerchantCode, { max: 50, label: "Sub-merchant", pattern: as }), d = Xt(a.rtp, 1, 100, "RTP");
        o = await Ne.call(n, "/game/v5/set/sub/merchant/rtp", { subMerchantCode: i, rtp: d, currencyCode: s }), r = { scope: "SUB_MERCHANT", subMerchantCode: i, rtp: d, changed: o.data?.changedRtpValue };
        break;
      }
      case "player": {
        let i = N.str(a.playerId, { max: 128, label: "Player", pattern: Za }), d = Xt(a.rtp, 1, 100, "RTP");
        o = await Ne.call(n, "/game/v5/set/player/rtp", { currencyCode: s, rtp: d, playerId: i }), r = { scope: "PLAYER", playerId: i, rtp: d, changed: o.data?.changedRtpValue };
        break;
      }
      case "batch": {
        let i = [...new Set((Array.isArray(a.playerIds) ? a.playerIds : []).map((c) => String(c).trim()).filter(Boolean))];
        if (!i.length || i.length > 50) throw N.bad("Provide 1-50 player IDs.");
        if (i.some((c) => !Za.test(c))) throw N.bad("One of the player IDs is invalid.");
        let d = Xt(a.rtp, 1, 100, "RTP");
        o = await Ne.call(n, "/game/v5/batch/set/player/rtp", { currencyCode: s, rtp: d, playerIds: i }), r = { scope: "BATCH", playerIds: i, rtp: d, accepted: !0 };
        break;
      }
      case "effective": {
        let i = { currencyCode: s };
        a.subMerchantCode && (i.subMerchantCode = N.str(a.subMerchantCode, { max: 50, pattern: as, label: "Sub-merchant" })), a.playerId && (i.playerId = N.str(a.playerId, { max: 128, pattern: Za, label: "Player" })), o = await Ne.call(n, "/game/v5/rtp/effective", i);
        break;
      }
      case "history": {
        let i = ns(a.startTime, "Start time"), d = ns(a.endTime, "End time");
        if (i.ms >= d.ms) throw N.bad("Start time must be before end time.");
        if (i.ms < Date.now() - 31 * 864e5) throw N.bad("Only the past month can be queried (PDF \xA75.4.4).");
        let c = { currencyCode: s, startTime: i.s, endTime: d.s, pageSize: Xt(a.pageSize ?? 20, 1, 100, "Page size") };
        a.cursor && (c.cursor = N.str(a.cursor, { max: 200, label: "Cursor" })), a.subMerchantCode && (c.subMerchantCode = N.str(a.subMerchantCode, { max: 50, pattern: as, label: "Sub-merchant" })), a.playerId && (c.playerId = N.str(a.playerId, { max: 128, pattern: Za, label: "Player" })), Array.isArray(a.playerIds) && a.playerIds.length && (c.playerIds = a.playerIds.slice(0, 50).map(String)), o = await Ne.call(n, "/game/v5/rtp/change/history", c);
        break;
      }
      default:
        throw N.bad("Unknown RTP action.");
    }
    return r && (await O.collection("agRtpChanges").add({ ...r, currencyCode: s, by: t, at: le.serverTimestamp() }), N.audit(null, t, "ag_rtp_change", r)), { ok: !0, data: o.data ?? {} };
  }));
  async function Nc(e, { startIso: t, endIso: a, pageNum: n, pageSize: s, sort: o }) {
    let i = (await Ne.call(e, "/game/v5/game/record", { pageNum: n, pageSize: s, reqData: { startTime: t, endTime: a, sort: o } })).data?.gameRecordList || [];
    if (i.length) {
      let d = O.batch();
      for (let c of i) {
        if (c.orderNo === void 0 || c.orderNo === null) continue;
        let u = c.playerId || c.playerUniqueId || "", m = Number(c.betAmount) || 0, l = Number(c.winAmount) || 0;
        d.set(O.doc(`agGameRecords/${String(c.orderNo)}`), {
          orderNo: String(c.orderNo),
          playerId: u,
          uid: u,
          betAmount: m,
          winAmount: l,
          ggr: Math.round((m - l) * 100) / 100,
          betTime: c.betTime || "",
          winTime: c.winTime || "",
          betTimeMs: Date.parse(c.betTime) || 0,
          gameCode: c.gameCode || "",
          currencyCode: c.currencyCode || "",
          roundId: c.roundId || "",
          syncedAt: le.serverTimestamp()
        }, { merge: !0 });
      }
      await d.commit();
    }
    return i;
  }
  ge.adminAgGameRecords = Xe({ region: De, timeoutSeconds: 120 }, ct(async (e) => {
    N.requireRole(e, ["super", "finance", "support"]);
    let t = e.data || {}, a = await At(), n = ns(t.startTime, "Start time"), s = ns(t.endTime, "End time");
    if (n.ms >= s.ms) throw N.bad("Start time must be before end time.");
    let o = await Nc(a, { startIso: n.s, endIso: s.s, pageNum: Xt(t.pageNum ?? 1, 1, 1e5, "Page"), pageSize: Xt(t.pageSize ?? 20, 1, 100, "Page size"), sort: t.sort !== !1 });
    return { ok: !0, records: o, hasMore: o.length >= (Number(t.pageSize) || 20) };
  }));
  async function Ic(e) {
    let a = (await Ne.call(e, "/game/v5/merchant/info", {})).data || {}, n = a.apiType === 0 || a.apiType === "0" || a.apiType === "SINGLE_WALLET" ? "SINGLE_WALLET" : a.apiType === 1 || a.apiType === "1" || a.apiType === "TRANSFER_WALLET" ? "TRANSFER_WALLET" : String(a.apiType ?? ""), s = (a.walletInfos || []).map((i) => ({ billingMode: i.billingMode || "", rtp: Number(i.rtp) || null, currencyCode: i.currencyCode || "", balance: Number(i.balance) || 0 })), o = s.find((i) => i.currencyCode === e.currencyCode), r = {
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
  ge.adminAgMerchantInfo = Xe({ region: De, timeoutSeconds: 60 }, ct(async (e) => (N.requireRole(e, ["super", "finance"]), { ok: !0, merchant: { ...await Ic(await At({ fresh: !0 })), syncedAt: Date.now() } })));
  ge.adminAgReport = Xe({ region: De, timeoutSeconds: 60 }, ct(async (e) => {
    N.requireRole(e, ["super", "finance"]);
    let t = e.data || {}, a = Number(t.from) || Date.now() - 864e5, n = Number(t.to) || Date.now();
    if (a >= n || n - a > 400 * 864e5) throw N.bad("Invalid date range.");
    let s = O.collection("agBets").where("at", ">=", a).where("at", "<", n), [o, r, i, d] = await Promise.all([
      s.aggregate({ bets: ba.sum("betAmount"), wins: ba.sum("winAmount"), reversed: ba.sum("winReversed"), n: ba.count() }).get(),
      s.where("status", "==", "cancelled").aggregate({ refunded: ba.sum("betAmount"), n: ba.count() }).get(),
      O.collection("statsShards").get(),
      O.collection("agSessions").where("status", "==", "active").count().get()
    ]), c = o.data(), u = r.data(), m = (c.bets || 0) - (u.refunded || 0), l = (c.wins || 0) - (c.reversed || 0), f = {};
    return i.docs.filter((p) => p.id.startsWith("ag_")).forEach((p) => {
      for (let [h, w] of Object.entries(p.data())) f[h] = Math.round(((f[h] || 0) + (Number(w) || 0)) * 100) / 100;
    }), {
      ok: !0,
      range: { from: a, to: n },
      betCount: c.n || 0,
      cancelledCount: u.n || 0,
      turnover: Math.round(m * 100) / 100,
      payout: Math.round(l * 100) / 100,
      ggr: Math.round((m - l) * 100) / 100,
      rtpActual: m > 0 ? Math.round(l / m * 1e4) / 100 : null,
      activeSessions: d.data().count,
      lifetime: f
    };
  }));
  ge.agScheduledSync = Sc({ region: De, schedule: "every 30 minutes", timeZone: "Asia/Dhaka", timeoutSeconds: 300 }, async () => {
    let e;
    try {
      e = await At({ fresh: !0 });
    } catch {
      return;
    }
    try {
      await Ic(e);
    } catch (a) {
      console.error("merchant sync", a.message);
    }
    try {
      let a = /* @__PURE__ */ new Date(), n = new Date(a.getTime() - 40 * 6e4);
      for (let s = 1; s <= 50 && !((await Nc(e, { startIso: n.toISOString(), endIso: a.toISOString(), pageNum: s, pageSize: 100, sort: !1 })).length < 100); s++)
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
  ge.agCleanup = Sc({ region: De, schedule: "every day 04:10", timeZone: "Asia/Dhaka", timeoutSeconds: 540 }, async () => {
    let e = /* @__PURE__ */ new Date();
    for (let t of ["agNonces", "agCallbackLogs", "agApiLogs"])
      for (let a = 0; a < 40; a++) {
        let n = await O.collection(t).where("expireAt", "<", e).limit(400).get();
        if (n.empty) break;
        let s = O.batch();
        n.docs.forEach((o) => s.delete(o.ref)), await s.commit();
      }
  });
  ge.LOBBY = Vl;
});

// src/account.js
var Cc = I((Qa) => {
  "use strict";
  var { onCall: os } = Z(), Be = G(), { db: Zt, admin: Uo, FieldValue: ss, HttpsError: Ql, REGION: rs } = Be;
  Qa.setResponsibleGaming = os({ region: rs }, async (e) => {
    let t = Be.authUid(e), a = e.data || {}, n = Zt.doc(`users/${t}`), s = {};
    if (await Zt.runTransaction(async (o) => {
      let r = await o.get(n);
      Be.assertActive(r.data());
      let i = { ...r.data().rg || {} }, d = Date.now();
      if (i.pendingLimitAt && i.pendingLimitAt <= d && (i.dailyDepositLimit = i.pendingLimit, delete i.pendingLimit, delete i.pendingLimitAt), a.dailyDepositLimit !== void 0) {
        let c = Number(a.dailyDepositLimit) || 0;
        if (c < 0 || c > 1e8) throw Be.bad("Invalid limit.");
        let u = Number(i.dailyDepositLimit) || 0;
        c > 0 && (u === 0 || c < u) ? (i.dailyDepositLimit = Be.round2(c), delete i.pendingLimit, delete i.pendingLimitAt, s.applied = "now") : c !== u && (i.pendingLimit = Be.round2(c), i.pendingLimitAt = d + 24 * 36e5, s.applied = "in24h");
      }
      if (a.excludeDays !== void 0) {
        let c = Number(a.excludeDays);
        if (![1, 7, 30, 90, 180, 365].includes(c)) throw Be.bad("Choose 1, 7, 30, 90, 180 or 365 days.");
        let u = d + c * 864e5, m = i.excludedUntil?.toMillis ? i.excludedUntil.toMillis() : Number(i.excludedUntil) || 0;
        i.excludedUntil = Math.max(m, u), s.excludedUntil = i.excludedUntil, o.set(Zt.doc(`agSessions/${t}`), { uid: t, status: "forced", forcedAt: ss.serverTimestamp(), forceReason: "self-exclusion" }, { merge: !0 });
      }
      o.update(n, { rg: i }), s.rg = i;
    }), s.excludedUntil)
      try {
        let { loadConfig: o } = Xn();
        await No().call(await o(), "/game/v5/player/force/logout", { playerId: t }, { retries: 1 });
      } catch (o) {
        console.warn("self-exclusion provider logout", o.message);
      }
    return { ok: !0, ...s };
  });
  Qa.revokeMySessions = os({ region: rs }, async (e) => {
    let t = Be.authUid(e);
    return await Uo.auth().revokeRefreshTokens(t), await Zt.doc(`users/${t}`).set({ sessionsRevokedAt: ss.serverTimestamp() }, { merge: !0 }), await Zt.collection("loginHistory").add({ uid: t, event: "logout_all", at: ss.serverTimestamp() }), { ok: !0 };
  });
  Qa.adminListStaff = os({ region: rs }, async (e) => (Be.requireRole(e, ["super"]), { staff: (await Zt.collection("users").where("role", "in", Be.STAFF_ROLES).limit(100).get()).docs.map((a) => ({ uid: a.id, name: a.data().name || "", username: a.data().username || "", email: a.data().email || "", role: a.data().role, status: a.data().status, apps: a.data().staffApps || [], blocked: a.data().staffBlocked === !0, blockReason: a.data().staffBlockReason || "" })) }));
  Qa.adminSignOutUser = os({ region: rs, timeoutSeconds: 60 }, async (e) => {
    let t = Be.requireRole(e, ["super", "support"]), a = Be.str((e.data || {}).uid, { max: 128, label: "User" });
    if (!await Uo.auth().getUser(a).catch(() => null)) throw new Ql("not-found", "User not found.");
    await Uo.auth().revokeRefreshTokens(a), await Zt.doc(`users/${a}`).set({ sessionsRevokedAt: ss.serverTimestamp() }, { merge: !0 });
    try {
      let { loadConfig: s } = Xn(), { forceLogoutOne: o } = Oo();
      await o(await s(), a, t, { reason: "Signed out by support" });
    } catch (s) {
      console.warn("provider logout", s.message);
    }
    return Be.audit(null, t, "user_signed_out", { uid: a }), { ok: !0 };
  });
});

// src/fswrite.js
var Uc = I((Oc) => {
  "use strict";
  var { onCall: em } = Z(), Qt = G(), { db: Ec, HttpsError: Mc, REGION: tm } = Qt, { merge: Dc, setPath: am, plain: nm } = Ca(), me = (e) => typeof e == "number" && Number.isFinite(e), Ze = (e) => typeof e == "string", Po = (e) => {
    let t = e.auth && e.auth.token || {};
    return t.admin === !0 ? t.role : null;
  }, Me = (e, t) => t.includes(Po(e)) || Po(e) === "staff" && e.__path && Ea().staffMayWrite(e.auth.token, e.__path), Rc = (e) => new Mc("permission-denied", e || "You do not have permission."), sm = (e, t) => [.../* @__PURE__ */ new Set([...Object.keys(e || {}), ...Object.keys(t || {})])].filter((n) => JSON.stringify((e || {})[n]) !== JSON.stringify((t || {})[n])), is = (e, t, a) => sm(e, t).every((n) => a.includes(n)), T = (e, t) => {
    if (!e) throw Rc(t);
  };
  function om(e, t, a, n, s, o) {
    e.__path = a;
    let r = a.split("/"), i = Po(e) !== null;
    if (r[0] === "users" && r.length === 2) {
      T(n === "update" && t === r[1], "Not allowed."), T(is(s, o, ["name", "phone", "photoURL", "lastSeenAt"]), "You cannot change that field."), T(Ze(o.name) && o.name.length >= 2 && o.name.length <= 60, "Name must be 2-60 characters."), T(Ze(o.phone) && /^\+?[0-9]{8,15}$/.test(o.phone), "Invalid phone number."), T(Ze(o.photoURL) && o.photoURL.length < 600, "Invalid photo."), T(o.photoURL === (s || {}).photoURL || o.photoURL === "" || /^https:\/\/[^\s"'<>]+$/.test(o.photoURL), "Invalid photo.");
      return;
    }
    if (r[0] === "users" && r[2] === "notifications" && r.length === 4) {
      if (T(t === r[1], "Not allowed."), n === "delete") return;
      T(n === "update" && is(s, o, ["read"]) && typeof o.read == "boolean", "Not allowed.");
      return;
    }
    if (r[0] === "users" && r[2] === "devices" && r.length === 4) {
      if (T(t === r[1], "Not allowed."), n === "delete") return;
      T(Object.keys(o).every((d) => ["platform", "updatedAt"].includes(d)) && Ze(o.platform) && o.platform.length <= 40, "Invalid device.");
      return;
    }
    if (r[0] === "users" && r[2] === "private" && r[3] === "withdrawAccounts" && r.length === 4) {
      if (T(t === r[1], "Not allowed."), n === "delete") return;
      T(Object.keys(o).every((d) => ["list", "updatedAt"].includes(d)) && Array.isArray(o.list) && o.list.length <= 6, "Invalid saved accounts."), T(o.list.every((d) => d && typeof d == "object" && !Array.isArray(d) && Object.keys(d).length <= 8 && JSON.stringify(d).length <= 400 && Object.values(d).every((c) => ["string", "number", "boolean"].includes(typeof c))), "Invalid saved accounts.");
      return;
    }
    if (r[0] === "paymentMethods" && r.length === 2) {
      if (T(Me(e, ["super", "finance"])), n === "delete") return;
      T(Ze(o.name) && o.name.length > 0 && o.name.length <= 60 && typeof o.enabled == "boolean", "Invalid payment method."), T(o.type === void 0 || ["deposit", "withdraw", "both"].includes(o.type), "Invalid type."), T(o.minAmount === void 0 || me(o.minAmount) && o.minAmount >= 0, "Invalid minimum."), T(o.cardChangeFee === void 0 || me(o.cardChangeFee) && o.cardChangeFee >= 0 && o.cardChangeFee <= 1e5, "Invalid card change fee."), T(o.cardLock === void 0 || typeof o.cardLock == "boolean", "Invalid card lock."), T(["logo", "cardBg"].every((d) => o[d] === void 0 || Ze(o[d]) && o[d].length <= 300), "Invalid logo.");
      return;
    }
    if (r[0] === "paymentAccounts" && r.length === 2) {
      if (T(Me(e, ["super", "finance"])), n === "delete") return;
      T(Ze(o.methodId) && Ze(o.accountNumber) && ["active", "standby", "cooldown", "paused", "disabled", "maintenance", "locked", "archived"].includes(o.status) && me(o.dailyLimit) && me(o.monthlyLimit), "Invalid payment account."), T(["bankName", "branch"].every((d) => o[d] === void 0 || typeof o[d] == "string" && o[d].length <= 60), "Invalid bank details."), T(o.cycleLimit === void 0 || me(o.cycleLimit) && o.cycleLimit >= 0 && o.cycleLimit <= 1e8, "Invalid cycle limit."), T(o.cooldownDays === void 0 || me(o.cooldownDays) && o.cooldownDays >= 0 && o.cooldownDays <= 365, "Invalid cooldown.");
      return;
    }
    if (r[0] === "paymentAccounts" && r[2] === "private" && r.length === 4) {
      T(Me(e, ["super", "finance"]));
      return;
    }
    if ((r[0] === "banners" || r[0] === "legal") && r.length === 2) {
      T(Me(e, ["super", "content"]));
      return;
    }
    if (r[0] === "bonuses" && r.length === 2) {
      if (T(Me(e, ["super", "content", "finance"])), n === "delete") return;
      T(Ze(o.title) && me(o.amount) && o.amount > 0 && o.amount <= 1e6 && ["once", "daily", "weekly", "monthly"].includes(o.type) && typeof o.enabled == "boolean", "Invalid bonus."), T(o.kind === void 0 || ["fixed", "random", "lucky"].includes(o.kind), "Invalid bonus kind."), T(o.maxAmount === void 0 || me(o.maxAmount) && o.maxAmount >= o.amount && o.maxAmount <= 1e6, "Maximum must be \u2265 minimum (up to 1,000,000)."), T(o.prizes === void 0 || Array.isArray(o.prizes) && o.prizes.length <= 12 && o.prizes.every((d) => d && me(d.amount) && d.amount > 0 && d.amount <= 1e6 && me(d.weight) && d.weight > 0 && d.weight <= 1e5), "Invalid prizes (max 12)."), T(o.kind !== "lucky" || Array.isArray(o.prizes) && o.prizes.length >= 2, "A lucky draw needs at least 2 prizes.");
      return;
    }
    if (r[0] === "lotteries" && r.length === 2) {
      if (T(Me(e, ["super", "content"])), n === "delete") {
        T(s && s.sold === 0, "Tickets were already sold.");
        return;
      }
      if (!s) {
        T(o.sold === 0 && o.status === "open" && me(o.price) && me(o.prize) && me(o.totalTickets), "Invalid lottery.");
        return;
      }
      T(is(s, o, ["title", "price", "prize", "endsAt", "totalTickets", "maxPerUser", "imageUrl", "status", "autoDraw"]), "You cannot change that field."), T(["open", "closed"].includes(o.status) && ["open", "closed"].includes(s.status) && o.totalTickets >= s.sold, "Invalid lottery.");
      return;
    }
    if (r[0] === "games" && r.length === 2) {
      T(n === "update" && Me(e, ["super", "content"]) && is(s, o, ["enabled", "featured", "sort", "lobbyCategory", "name", "imageUrl"]), "Not allowed.");
      return;
    }
    if (r[0] === "settings" && r.length === 2 && /^ban_/.test(r[1])) {
      if (T(Me(e, ["super", "content"]) && /^ban_[a-z0-9_]{2,40}$/.test(r[1]), "Not allowed."), n === "delete") return;
      T(Ze(o.data) && /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(o.data) && o.data.length <= 7e5 && me(o.v), "Picture must be a WEBP/JPG/PNG under 500 KB.");
      return;
    }
    if (r[0] === "settings" && r.length === 2 && r[1] === "lottery") {
      if (T(Me(e, ["super"]), "Not allowed."), n === "delete") return;
      let d = (c, u, m) => o[c] === void 0 || me(o[c]) && o[c] >= u && o[c] <= m;
      T(d("userShowMin", 1, 1440) && d("seenShowMin", 0, 1440) && d("adminKeepHours", 1, 720), "Minutes/hours out of range."), T(Object.keys(o).every((c) => ["userShowMin", "seenShowMin", "adminKeepHours", "updatedAt"].includes(c)), "Unknown setting.");
      return;
    }
    if (r[0] === "settings" && r.length === 2 && r[1] === "wheel") {
      if (T(Me(e, ["super"]), "Not allowed."), n === "delete") return;
      T(Object.keys(o).every((c) => ["enabled", "dailyFree", "perReferral", "maxExtraPerDay", "prizes", "updatedAt"].includes(c)), "Unknown setting."), T(o.enabled === void 0 || typeof o.enabled == "boolean", "Invalid switch.");
      let d = (c, u, m) => o[c] === void 0 || me(o[c]) && Number.isInteger(o[c]) && o[c] >= u && o[c] <= m;
      T(d("dailyFree", 0, 5) && d("perReferral", 0, 5) && d("maxExtraPerDay", 0, 20), "Spin counts out of range."), T(Array.isArray(o.prizes) && o.prizes.length >= 2 && o.prizes.length <= 12 && o.prizes.every((c) => c && typeof c == "object" && me(c.amount) && c.amount >= 0 && c.amount <= 1e5 && me(c.weight) && Number.isInteger(c.weight) && c.weight >= 1 && c.weight <= 1e5 && (c.label === void 0 || Ze(c.label) && c.label.length <= 14)), "Prizes: 2\u201312, amount 0\u2013100,000, chance 1\u2013100,000.");
      return;
    }
    if (r[0] === "settings" && r.length === 2) {
      let d = r[1];
      T(d === "support" && Me(e, ["super", "support"]) || d === "content" && Me(e, ["super", "content", "support"]) || d === "site" && Me(e, ["super", "finance"]) || !["support", "content", "site"].includes(d) && Me(e, ["super"]), "Not allowed.");
      return;
    }
    throw Rc("Not allowed.");
  }
  Oc.fsWrite = em({ region: tm }, async (e) => {
    let t = Qt.authUid(e), a = (e.data || {}).ops;
    if (!Array.isArray(a) || !a.length || a.length > 400) throw Qt.bad("Invalid request.");
    return await Ec.runTransaction(async (n) => {
      let s = [];
      for (let o of a) {
        let r = Qt.str(o.path, { max: 300, label: "Path" });
        if (!/^[A-Za-z0-9_\-./]+$/.test(r) || r.includes("..") || r.split("/").length % 2 !== 0) throw Qt.bad("Invalid path.");
        let i = Ec.doc(r), d = await n.get(i), c = d.exists ? d.data() : void 0, u = o.op === "create" ? "set" : o.op;
        if (!["set", "update", "delete"].includes(u)) throw Qt.bad("Invalid operation.");
        let m;
        if (u === "delete") m = void 0;
        else {
          let l = nm(o.data || {});
          if (typeof l != "object" || Array.isArray(l)) throw Qt.bad("Invalid data.");
          if (u === "update") {
            if (!c) throw new Mc("not-found", "Document not found.");
            m = JSON.parse(JSON.stringify(c));
            for (let [f, p] of Object.entries(l)) am(m, f, p);
          } else m = o.merge && c ? Dc(JSON.parse(JSON.stringify(c)), l) : Dc({}, l);
        }
        om(e, t, r, u === "delete" ? "delete" : c ? "update" : "create", c, m), s.push({ ref: i, type: u, data: o.data, merge: !!o.merge });
      }
      for (let o of s)
        o.type === "delete" ? n.delete(o.ref) : o.type === "update" ? n.update(o.ref, o.data) : n.set(o.ref, o.data, { merge: o.merge });
    }), { ok: !0 };
  });
});

// src/rotation.js
var xc = I((en) => {
  "use strict";
  var { onCall: Bo } = Z(), { onSchedule: rm } = ra(), xe = G(), cs = no(), { db: Qe, FieldValue: im, HttpsError: Lo, REGION: ds } = xe, us = cs.n0, Pc = async () => {
    let e = await xe.siteSettings();
    return Math.max(1, us((e.deposit || {}).min) || 1);
  }, Lc = (e) => e && typeof e.toMillis == "function" ? e.toMillis() : us(e);
  async function Bc(e = Date.now()) {
    let t = await Pc(), a = await Qe.collection("paymentMethods").get(), n = 0;
    for (let i of a.docs)
      (await Qe.runTransaction((c) => cs.rotateTx(c, i.id, { now: e, min: t, reason: "tick" }))).changed.length && n++;
    let s = await xe.siteSettings(), o = us((s.deposit || {}).expireHours), r = 0;
    if (o > 0) {
      let i = await Qe.collection("deposits").where("status", "==", "pending").limit(200).get();
      for (let d of i.docs) {
        let c = d.data();
        if (!c.createdAt || Lc(c.createdAt) > e - o * 36e5) continue;
        await Qe.runTransaction(async (m) => {
          let l = await m.get(d.ref);
          return !l.exists || l.data().status !== "pending" ? !1 : (c.accountId && await cs.rotateTx(m, c.methodId, { now: e, min: t, settle: { accountId: c.accountId, amount: c.amount, outcome: "release" } }), m.update(d.ref, { status: "expired", note: "Expired: not reviewed in time", reviewedAt: im.serverTimestamp(), reviewedBy: "system" }), xe.notify(m, c.uid, "Deposit expired", "Your deposit request expired. Please contact support if you already paid.", "deposit"), xe.bumpStats(m, { pendingDeposits: -1 }), xe.audit(m, "system", "deposit_expired", { depositId: d.id, amount: c.amount }), !0);
        }) && r++;
      }
    }
    return { rotated: n, expired: r };
  }
  en.paymentRotationTick = rm({ region: ds, schedule: "every 10 minutes", timeZone: "Asia/Dhaka", timeoutSeconds: 300 }, async () => {
    await Bc();
  });
  en.paymentSync = Bo({ region: ds }, async (e) => {
    let t = xe.authUid(e), a = e.auth.token.admin === !0 && (["super", "finance"].includes(e.auth.token.role) || e.auth.token.role === "staff" && Ea().limOf(e.auth.token).includes("payments")), n = Qe.doc("system/paymentTick"), s = await n.get(), o = s.exists ? us(s.data().at) : 0;
    return !(a && (e.data || {}).force) && Date.now() - o < 45e3 ? { ok: !0, skipped: !0 } : (await n.set({ at: Date.now(), by: t }, { merge: !0 }), { ok: !0, ...await Bc() });
  });
  var cm = ["activate", "pause", "resume", "reset"];
  en.paymentAccountAction = Bo({ region: ds }, async (e) => {
    let t = xe.requireRole(e, ["super", "finance"]), a = e.data || {}, n = xe.str(a.accountId, { max: 120, label: "Account" }), s = a.action;
    if (!cm.includes(s)) throw xe.bad("Invalid action.");
    let o = await Pc(), i = await Qe.doc(`paymentAccounts/${n}`).get();
    if (!i.exists) throw new Lo("not-found", "Account not found.");
    let d = i.data().methodId;
    return await Qe.runTransaction(async (c) => {
      let m = (await cs.rotateTx(c, d, { now: Date.now(), min: o, force: { [s]: n }, reason: "manual" })).accounts.find((l) => l.id === n);
      if (!m) throw new Lo("not-found", "Account not found.");
      xe.audit(c, t, `payment_account_${s}`, { accountId: n, number: m.accountNumber || "", methodId: d });
    }).catch((c) => {
      throw c;
    }), { ok: !0 };
  });
  en.paymentAccountHistory = Bo({ region: ds }, async (e) => {
    xe.requireRole(e, ["super", "finance"]);
    let t = xe.str((e.data || {}).accountId, { max: 120, label: "Account" }), a = await Qe.doc(`paymentAccounts/${t}`).get();
    if (!a.exists) throw new Lo("not-found", "Account not found.");
    let [n, s, o] = await Promise.all([
      Qe.collection("paymentCycles").where("accountId", "==", t).get(),
      Qe.collection("deposits").where("accountId", "==", t).limit(200).get(),
      Qe.collection("paymentRotationLogs").where("methodId", "==", a.data().methodId).limit(200).get()
    ]), r = (i) => JSON.parse(JSON.stringify(i));
    return {
      cycles: n.docs.map((i) => r(i.data())).sort((i, d) => d.cycleNo - i.cycleNo),
      deposits: s.docs.map((i) => ({ id: i.id, amount: i.data().amount, status: i.data().status, trxId: i.data().trxId, username: i.data().username, at: Lc(i.data().createdAt) })).sort((i, d) => d.at - i.at).slice(0, 100),
      logs: o.docs.map((i) => r(i.data())).filter((i) => i.oldAccountId === t || i.newAccountId === t).sort((i, d) => d.at - i.at).slice(0, 50)
    };
  });
});

// src/payout.js
var qc = I((Ke) => {
  "use strict";
  var { onCall: et } = Z(), D = G(), jo = lo(), tn = ma().helpers, { db: ne, FieldValue: ye, HttpsError: Ae, REGION: tt } = D, xo = () => $t().__ctl, dm = () => Ua().__tga, um = async (e) => {
    try {
      await e(dm());
    } catch {
    }
  }, re = jo.n0, Re = (e) => ne.doc(`payoutAgents/${e}`), _a = ["super", "finance"], ka = (e) => e && typeof e == "object" && e.__ts ? e.__ts : e && e.toMillis ? e.toMillis() : typeof e == "number" ? e : 0;
  async function qo(e) {
    let t = D.requireRole(e, ["payout"]), a = await Re(t).get();
    if (!a.exists || a.data().active === !1) throw new Ae("permission-denied", "Your payout access is turned off.");
    return t;
  }
  var lm = (e, t) => ({
    id: e,
    methodId: t.methodId,
    methodName: t.methodName,
    accountNumber: t.accountNumber,
    holderName: t.holderName || "",
    bankName: t.bankName || "",
    branch: t.branch || "",
    amount: t.net,
    stage: t.stage,
    createdAt: ka(t.createdAt),
    assignedAt: ka(t.assignedAt),
    reviewNote: t.reviewNote || "",
    paidAt: ka(t.paidAt),
    payTrxId: t.payTrxId || "",
    hasProof: !!t.proofKey,
    status: t.status
  });
  Ke.payoutMyTasks = et({ region: tt }, async (e) => {
    let t = await qo(e), n = (await ne.collection("withdrawals").where("assignedTo", "==", t).limit(300).get()).docs.map((r) => lm(r.id, r.data())), s = (await Re(t).get()).data() || {}, o = jo.startOfDhakaDay().getTime();
    return {
      open: n.filter((r) => r.status === "pending" && r.stage === "assigned").sort((r, i) => r.assignedAt - i.assignedAt),
      review: n.filter((r) => r.status === "pending" && r.stage === "paid_review").sort((r, i) => i.paidAt - r.paidAt),
      done: n.filter((r) => r.status === "approved").sort((r, i) => i.paidAt - r.paidAt).slice(0, 50),
      today: n.filter((r) => r.status === "approved" && r.paidAt >= o).reduce((r, i) => ({ count: r.count + 1, total: D.round2(r.total + re(i.amount)) }), { count: 0, total: 0 }),
      me: { name: s.name || "", methods: s.methods || [], ...ls(s) },
      storage: tn.configured()
    };
  });
  function ls(e) {
    let t = re(e.floatGiven), a = re(e.floatReturned), n = re(e.paidTotal), s = re(e.reviewTotal);
    return { floatGiven: t, floatReturned: a, paidTotal: n, paidCount: re(e.paidCount), reviewTotal: s, reviewCount: re(e.reviewCount), remaining: D.round2(t - a - n - s), openCount: Math.max(0, re(e.openCount)) };
  }
  Ke.payoutMarkPaid = et({ region: tt }, async (e) => {
    let t = await qo(e), a = e.data || {}, n = D.str(a.withdrawalId, { max: 80 }), s = D.str(a.trxId, { min: 4, max: 40, label: "Transaction ID", pattern: /^[A-Za-z0-9_-]+$/ }).toUpperCase(), o = typeof a.fromNumber == "string" ? a.fromNumber.replace(/[^0-9+]/g, "").slice(0, 20) : "", r = typeof a.proofKey == "string" ? a.proofKey.trim() : "";
    if (tn.configured()) {
      if (!r) throw D.bad("Please upload the payment screenshot.");
      if (!tn.safeKey(r) || !r.startsWith(`payouts/${n}/${t}-`)) throw D.bad("Invalid screenshot.");
      await tn.verifyImage(r);
    }
    return await ne.runTransaction(async (i) => {
      let d = ne.doc(`withdrawals/${n}`), c = await i.get(d), u = c.exists ? c.data() : null;
      if (!u || u.assignedTo !== t) throw new Ae("permission-denied", "This task is not assigned to you.");
      if (u.status !== "pending" || u.stage !== "assigned") throw new Ae("failed-precondition", "This task is not waiting for payment.");
      i.update(d, { stage: "paid_review", paidBy: t, paidAt: Date.now(), payTrxId: s, fromNumber: o, proofKey: r, reviewNote: "" }), i.update(Re(t), { reviewTotal: ye.increment(re(u.net)), reviewCount: ye.increment(1), openCount: ye.increment(-1), lastPaidAt: Date.now() }), D.audit(i, t, "payout_paid", { withdrawalId: n, net: u.net, trx: s });
    }), { ok: !0 };
  });
  Ke.payoutReturn = et({ region: tt }, async (e) => {
    let t = await qo(e), a = e.data || {}, n = D.str(a.withdrawalId, { max: 80 }), s = D.str(a.reason, { min: 3, max: 200, label: "Reason" });
    return await ne.runTransaction(async (o) => {
      let r = ne.doc(`withdrawals/${n}`), i = await o.get(r), d = i.exists ? i.data() : null;
      if (!d || d.assignedTo !== t) throw new Ae("permission-denied", "This task is not assigned to you.");
      if (d.status !== "pending" || d.stage !== "assigned") throw new Ae("failed-precondition", "You can only return a task you have not paid yet.");
      o.update(r, { stage: "new", assignedTo: null, assignedName: "", assignedAt: null, returnReason: s, returnedBy: t, returnedAt: Date.now() }), o.update(Re(t), { openCount: ye.increment(-1), returnedCount: ye.increment(1) }), D.audit(o, t, "payout_returned", { withdrawalId: n, reason: s });
    }), { ok: !0 };
  });
  async function jc(e, t, a) {
    await ne.runTransaction(async (n) => {
      let s = ne.doc(`withdrawals/${e}`), [o, r] = await Promise.all([n.get(s), n.get(Re(t))]), i = o.exists ? o.data() : null;
      if (!r.exists || r.data().active === !1) throw new Ae("failed-precondition", "That agent is not active.");
      if (!i || i.status !== "pending") throw new Ae("failed-precondition", "This request is no longer pending.");
      if (i.stage === "paid_review") throw new Ae("failed-precondition", "Already paid \u2014 waiting for review.");
      i.assignedTo !== t && (i.assignedTo && n.update(Re(i.assignedTo), { openCount: ye.increment(-1) }), n.update(s, { stage: "assigned", assignedTo: t, assignedName: r.data().name || "", assignedAt: Date.now(), assignedBy: a }), n.update(Re(t), { openCount: ye.increment(1) }), D.notify(n, t, "New payout task", `Send ${i.net} by ${i.methodName}.`, "payout"));
    });
  }
  Ke.payoutAssign = et({ region: tt }, async (e) => {
    let t = D.requireRole(e, _a), a = e.data || {}, n = Array.isArray(a.withdrawalIds) ? a.withdrawalIds.slice(0, 100).map((r) => D.str(r, { max: 80 })) : [];
    if (!n.length) throw D.bad("Pick at least one request.");
    let s = D.str(a.agentUid, { max: 80, label: "Agent" }), o = { ok: 0, failed: [] };
    for (let r of n)
      try {
        await jc(r, s, t), o.ok++;
      } catch (i) {
        o.failed.push({ id: r, error: i.message });
      }
    return D.audit(null, t, "payout_assign", { agentUid: s, count: o.ok }), o;
  });
  Ke.payoutAutoAssign = et({ region: tt }, async (e) => {
    let t = D.requireRole(e, _a), a = e.data || {}, n = a.mode === "method" ? "method" : "equal", s = Array.isArray(a.agentUids) && a.agentUids.length ? new Set(a.agentUids.map(String)) : null, o = (await ne.collection("payoutAgents").where("active", "==", !0).get()).docs.map((d) => ({ uid: d.id, methods: d.data().methods || [], load: Math.max(0, re(d.data().openCount)) })).filter((d) => !s || s.has(d.uid));
    if (!o.length) throw new Ae("failed-precondition", "No active payout agents.");
    let r = (await ne.collection("withdrawals").where("status", "==", "pending").limit(500).get()).docs.filter((d) => !d.data().assignedTo && d.data().stage !== "paid_review").sort((d, c) => ka(d.data().createdAt) - ka(c.data().createdAt)), i = { ok: 0, skipped: 0, failed: [] };
    for (let d of r) {
      let c = n === "method" ? o.filter((m) => !m.methods.length || m.methods.includes(d.data().methodId)) : o;
      if (!c.length) {
        i.skipped++;
        continue;
      }
      let u = c.reduce((m, l) => l.load < m.load ? l : m, c[0]);
      try {
        await jc(d.id, u.uid, t), u.load++, i.ok++;
      } catch (m) {
        i.failed.push({ id: d.id, error: m.message });
      }
    }
    return D.audit(null, t, "payout_auto_assign", { mode: n, count: i.ok }), i;
  });
  Ke.payoutUnassign = et({ region: tt }, async (e) => {
    let t = D.requireRole(e, _a), a = D.str((e.data || {}).withdrawalId, { max: 80 });
    return await ne.runTransaction(async (n) => {
      let s = ne.doc(`withdrawals/${a}`), o = await n.get(s), r = o.exists ? o.data() : null;
      if (!r || r.status !== "pending" || !r.assignedTo) throw new Ae("failed-precondition", "Nothing to unassign.");
      if (r.stage === "paid_review") throw new Ae("failed-precondition", "Already paid \u2014 review it instead.");
      n.update(s, { stage: "new", assignedTo: null, assignedName: "", assignedAt: null }), n.update(Re(r.assignedTo), { openCount: ye.increment(-1) }), D.audit(n, t, "payout_unassign", { withdrawalId: a });
    }), { ok: !0 };
  });
  Ke.payoutReview = et({ region: tt }, async (e) => {
    let t = D.requireRole(e, _a), a = e.data || {}, n = D.str(a.withdrawalId, { max: 80 }), s = a.action;
    if (!["approve", "send_back"].includes(s)) throw D.bad("Invalid action.");
    let o = typeof a.note == "string" ? a.note.trim().slice(0, 300) : "";
    if (s === "send_back" && o.length < 3) throw D.bad("Write why it is sent back.");
    let r = s === "approve" ? await xo().prep(e) : null;
    try {
      await ne.runTransaction(async (i) => {
        let d = ne.doc(`withdrawals/${n}`), c = await i.get(d), u = c.exists ? c.data() : null;
        if (!u || u.status !== "pending" || u.stage !== "paid_review") throw new Ae("failed-precondition", "This payment is not waiting for review.");
        let m = s === "approve" ? await xo().txCheck(i, r, t, u.amount) : null;
        if (u.paidBy === t) throw new Ae("permission-denied", "You cannot approve a payment you made yourself.");
        let l = re(u.net);
        s === "approve" ? (jo.finalize(i, d, u, !0, t, o, { approvedBy: t }), m && m(), i.update(Re(u.paidBy), { reviewTotal: ye.increment(-l), reviewCount: ye.increment(-1), paidTotal: ye.increment(l), paidCount: ye.increment(1) })) : (i.update(d, { stage: "assigned", reviewNote: o, sentBackAt: Date.now(), sentBackBy: t }), i.update(Re(u.paidBy), { reviewTotal: ye.increment(-l), reviewCount: ye.increment(-1), openCount: ye.increment(1) }), D.notify(i, u.paidBy, "Payout sent back", o, "payout")), D.audit(i, t, s === "approve" ? "payout_approved" : "payout_sent_back", { withdrawalId: n, net: l, agent: u.paidBy });
      });
    } catch (i) {
      throw await xo().markWaiting(i, `withdrawals/${n}`, t), i;
    }
    return s === "approve" && await um((i) => i.doneBy("wd", n, t, !0)), { ok: !0 };
  });
  Ke.payoutAgents = et({ region: tt }, async (e) => {
    D.requireRole(e, _a);
    let t = await ne.collection("payoutAgents").limit(50).get(), a = (await ne.collection("withdrawals").where("status", "==", "pending").limit(500).get()).docs.map((o) => ({ id: o.id, ...o.data() })), n = t.docs.map((o) => {
      let r = o.data(), i = a.filter((d) => d.assignedTo === o.id);
      return {
        uid: o.id,
        name: r.name || "",
        email: r.email || "",
        active: r.active !== !1,
        methods: r.methods || [],
        ...ls(r),
        openCount: i.filter((d) => d.stage === "assigned").length,
        reviewCount: i.filter((d) => d.stage === "paid_review").length,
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
      createdAt: ka(o.createdAt),
      paidBy: o.paidBy || "",
      paidAt: re(o.paidAt),
      payTrxId: o.payTrxId || "",
      fromNumber: o.fromNumber || "",
      proofKey: o.proofKey || "",
      returnReason: o.returnReason || "",
      reviewNote: o.reviewNote || ""
    })).sort((o, r) => o.createdAt - r.createdAt);
    return { agents: n, queue: s, storage: tn.configured() };
  });
  Ke.payoutAgentSave = et({ region: tt }, async (e) => {
    let t = D.requireRole(e, ["super"]), a = e.data || {}, n = D.str(a.agentUid, { max: 80 }), s = Re(n);
    if (!(await s.get()).exists) throw new Ae("not-found", "Agent not found.");
    let r = {};
    return typeof a.active == "boolean" && (r.active = a.active), Array.isArray(a.methods) && (r.methods = a.methods.slice(0, 20).map((i) => D.str(i, { max: 80 }))), await s.update(r), D.audit(null, t, "payout_agent_save", { uid: n, ...r }), { ok: !0 };
  });
  Ke.payoutFloat = et({ region: tt }, async (e) => {
    let t = D.requireRole(e, ["super"]), a = e.data || {}, n = D.str(a.agentUid, { max: 80 }), s = D.amountOf(a.amount, { max: 1e8 }), o = a.direction === "take" ? "take" : "give", r = typeof a.note == "string" ? a.note.trim().slice(0, 200) : "";
    return await ne.runTransaction(async (i) => {
      let d = await i.get(Re(n));
      if (!d.exists) throw new Ae("not-found", "Agent not found.");
      if (o === "take" && s > ls(d.data()).remaining + 1e-9) throw D.bad("Cannot take back more than the agent has left.");
      i.update(Re(n), o === "give" ? { floatGiven: ye.increment(s) } : { floatReturned: ye.increment(s) }), i.set(ne.collection("payoutFloat").doc(), { agentUid: n, amount: s, direction: o, note: r, by: t, at: Date.now() }), D.audit(i, t, "payout_float", { uid: n, amount: s, dir: o });
    }), { ok: !0 };
  });
  Ke.payoutReport = et({ region: tt }, async (e) => {
    D.requireRole(e, _a);
    let t = e.data || {}, a = D.str(t.agentUid, { max: 80 }), n = re(t.from), s = re(t.to) || Date.now() + 864e5, o = await Re(a).get();
    if (!o.exists) throw new Ae("not-found", "Agent not found.");
    let r = (await ne.collection("withdrawals").where("paidBy", "==", a).limit(1e3).get()).docs.map((c) => ({ id: c.id, ...c.data() })).filter((c) => re(c.paidAt) >= n && re(c.paidAt) <= s).map((c) => ({ id: c.id, methodName: c.methodName, accountNumber: c.accountNumber, net: c.net, status: c.status, stage: c.stage, payTrxId: c.payTrxId || "", fromNumber: c.fromNumber || "", proofKey: c.proofKey || "", paidAt: re(c.paidAt), approvedBy: c.approvedBy || c.reviewedBy || "" })).sort((c, u) => u.paidAt - c.paidAt), i = (await ne.collection("payoutFloat").where("agentUid", "==", a).limit(300).get()).docs.map((c) => c.data()).sort((c, u) => u.at - c.at), d = {};
    for (let c of r.filter((u) => u.status === "approved")) {
      let u = c.accountNumber;
      d[u] = d[u] || { accountNumber: u, methodName: c.methodName, count: 0, total: 0 }, d[u].count++, d[u].total = D.round2(d[u].total + re(c.net));
    }
    return { agent: { uid: a, name: o.data().name || "", ...ls(o.data()) }, rows: r, float: i, byNumber: Object.values(d).sort((c, u) => u.total - c.total) };
  });
});

// src/community.js
var zc = I((Sa) => {
  "use strict";
  var { onCall: sn } = Z(), V = G(), { db: se, FieldValue: Gc, HttpsError: Go, REGION: on } = V, Fc = 24 * 36e5, mm = 6 * 36e5, Hc = (e) => new Date(e + mm).toISOString().slice(0, 10), nn = (e) => e && typeof e == "object" && e.__ts ? e.__ts : e && e.toMillis ? e.toMillis() : typeof e == "number" ? e : 0, L = (e) => {
    let t = Number(e);
    return Number.isFinite(t) ? t : 0;
  }, fm = ["super", "finance", "support"];
  async function Kc() {
    let e = await se.doc("settings/content").get();
    return e.exists ? e.data() : {};
  }
  var pm = (e) => (Array.isArray(e) ? e : []).slice(0, 7).map((t) => Math.max(0, Math.min(1e5, Math.round(L(t)))));
  function Wc(e, t, a) {
    let n = pm(e && e.rewards), s = !!(e && e.enabled) && n.some((m) => m > 0), o = Hc(a), r = Hc(a - Fc), i = t ? L(t.streak) : 0, d = t ? t.lastDay : "", c = d === o;
    !c && d !== r && (i = 0);
    let u = i % 7;
    return { enabled: s, rewards: n, streak: i, claimedToday: c, today: o, nextIndex: u, lastDay: d || "" };
  }
  Sa.checkinStatus = sn({ region: on }, async (e) => {
    let t = V.authUid(e), [a, n] = await Promise.all([Kc(), se.doc(`bonusClaims/${t}_checkin`).get()]), s = Wc(a.checkin, n.exists ? n.data() : null, Date.now());
    return { enabled: s.enabled, rewards: s.rewards, streak: s.streak, claimedToday: s.claimedToday, nextIndex: s.nextIndex };
  });
  Sa.claimCheckin = sn({ region: on }, async (e) => {
    await qt().requireFeature("checkin");
    let t = V.requireVerified(e), a = 0, n = 0, s = 0;
    return await se.runTransaction(async (o) => {
      let [r, i, d] = await Promise.all([o.get(se.doc("settings/content")), o.get(se.doc(`users/${t}`)), o.get(se.doc(`bonusClaims/${t}_checkin`))]);
      V.assertActive(i.data());
      let c = Date.now(), u = Wc((r.exists ? r.data() : {}).checkin, d.exists ? d.data() : null, c);
      if (!u.enabled) throw new Go("failed-precondition", "Daily check-in is not available right now.");
      if (u.claimedToday) throw new Go("failed-precondition", "You already checked in today. Come back tomorrow.");
      n = u.nextIndex, s = u.streak + 1, a = V.round2(u.rewards[n] || 0), a > 0 && (V.applyDelta(o, i.ref, { main: a }), V.ledger(o, { uid: t, type: "bonus", direction: "in", amount: a, bucket: "main", note: `Daily check-in \xB7 day ${n + 1}`, ref: "checkin" }), V.bumpStats(o, { bonusPaid: a })), o.set(d.ref, { uid: t, bonusId: "checkin", lastDay: u.today, streak: s, best: Math.max(s, L(d.exists ? d.data().best : 0)), lastClaimAt: Gc.serverTimestamp(), lastClaimMs: c, lastAmount: a, count: Gc.increment(1) }, { merge: !0 });
    }), { ok: !0, amount: a, day: n, streak: s };
  });
  var hm = (e) => {
    let t = String(e || "").trim();
    return t ? t.slice(0, Math.min(2, t.length)) + "***" : "Player";
  }, an = { at: 0, data: null };
  Sa.publicBoard = sn({ region: on }, async (e) => {
    V.authUid(e);
    let t = (await Kc()).board || {};
    if (!t.enabled) return { enabled: !1, weekly: [], latest: [] };
    if (an.data && Date.now() - an.at < 6e4 && an.min === L(t.minShow)) return an.data;
    let a = Math.max(0, L(t.minShow)), n = Date.now() - 7 * Fc, o = (await se.collection("transactions").where("type", "in", ["win", "game_win"]).where("createdAt", ">=", n).orderBy("createdAt", "desc").limit(4e3).get()).docs.map((l) => l.data()).filter((l) => L(l.amount) >= a && L(l.amount) > 0), r = /* @__PURE__ */ new Map();
    for (let l of o) {
      let f = r.get(l.uid);
      (!f || L(l.amount) > f.amount) && r.set(l.uid, { uid: l.uid, amount: L(l.amount), game: l.note || "" });
    }
    let i = [...r.values()].sort((l, f) => f.amount - l.amount).slice(0, 10), d = o.slice(0, 20), c = [.../* @__PURE__ */ new Set([...i.map((l) => l.uid), ...d.map((l) => l.uid)])], u = /* @__PURE__ */ new Map();
    await Promise.all(c.map(async (l) => {
      let f = await se.doc(`users/${l}`).get(), p = f.exists ? f.data() : {};
      u.set(l, hm(p.username || p.name));
    }));
    let m = {
      enabled: !0,
      weekly: i.map((l) => ({ name: u.get(l.uid), amount: l.amount, game: l.game })),
      latest: d.map((l) => ({ name: u.get(l.uid), amount: L(l.amount), game: l.note || "", at: nn(l.createdAt) }))
    };
    return an = { at: Date.now(), data: m, min: L(t.minShow) }, m;
  });
  var at = ["main", "winning", "referral", "commission"];
  Sa.adminReconcile = sn({ region: on, timeoutSeconds: 120 }, async (e) => {
    V.requireRole(e, ["super", "finance"]);
    let t = 6e4, [a, n] = await Promise.all([se.collection("users").limit(2e4).get(), se.collection("transactions").orderBy("createdAt", "desc").limit(t).get()]), s = /* @__PURE__ */ new Map();
    for (let u of n.docs) {
      let m = u.data();
      if (!m.uid) continue;
      let l = L(m.amount) * (m.direction === "out" ? -1 : 1), f = at.includes(m.bucket) ? m.bucket : "main", p = s.get(m.uid) || { main: 0, winning: 0, referral: 0, commission: 0 };
      p[f] += l, s.set(m.uid, p);
    }
    let o = await se.collection("userBooks").limit(5e4).get();
    for (let u of o.docs) {
      let m = u.data().carry;
      if (!m) continue;
      let l = s.get(u.id) || { main: 0, winning: 0, referral: 0, commission: 0 };
      for (let f of at) l[f] += L(m[f]);
      s.set(u.id, l);
    }
    let r = n.docs.length >= t, i = { main: 0, winning: 0, referral: 0, commission: 0 }, d = [];
    for (let u of a.docs) {
      let m = u.data(), l = m.balances || {};
      for (let w of at) i[w] += L(l[w]);
      let f = s.get(u.id) || { main: 0, winning: 0, referral: 0, commission: 0 }, p = {}, h = !1;
      for (let w of at)
        p[w] = V.round2(L(l[w]) - f[w]), Math.abs(p[w]) >= 0.01 && (h = !0);
      h && d.push({ uid: u.id, name: m.username || m.name || m.email || u.id, balances: at.reduce((w, y) => ({ ...w, [y]: V.round2(L(l[y])) }), {}), ledger: at.reduce((w, y) => ({ ...w, [y]: V.round2(f[y]) }), {}), diff: p });
    }
    d.sort((u, m) => Math.max(...at.map((l) => Math.abs(m.diff[l]))) - Math.max(...at.map((l) => Math.abs(u.diff[l]))));
    let c = (await se.doc("stats/global").get()).data() || {};
    return {
      at: Date.now(),
      users: a.size,
      ledgerRows: n.size,
      partial: r,
      totals: at.reduce((u, m) => ({ ...u, [m]: V.round2(i[m]) }), {}),
      allBalances: V.round2(at.reduce((u, m) => u + i[m], 0)),
      deposits: L(c.totalDeposits),
      withdrawals: L(c.totalWithdrawals),
      bonusPaid: L(c.bonusPaid),
      mismatched: d.length,
      diffs: d.slice(0, 50)
    };
  });
  Sa.adminUserOverview = sn({ region: on }, async (e) => {
    V.requireRole(e, fm);
    let t = V.str((e.data || {}).uid, { max: 128, label: "User" }), a = await se.doc(`users/${t}`).get();
    if (!a.exists) throw new Go("not-found", "User not found.");
    let n = a.data(), [s, o, r, i, d, c] = await Promise.all([
      se.collection("transactions").where("uid", "==", t).orderBy("createdAt", "desc").limit(25).get(),
      se.collection("deposits").where("uid", "==", t).orderBy("createdAt", "desc").limit(200).get(),
      se.collection("withdrawals").where("uid", "==", t).orderBy("createdAt", "desc").limit(200).get(),
      se.collection("loginHistory").where("uid", "==", t).orderBy("at", "desc").limit(10).get(),
      se.collection("referrals").where("referrerUid", "==", t).limit(500).get(),
      se.doc(`bonusClaims/${t}_checkin`).get()
    ]), u = await se.doc(`userBooks/${t}`).get(), m = u.exists ? u.data() : {}, l = (h, w) => h.filter((y) => w(y.data())).reduce((y, S) => y + L(S.data().amount), 0), f = o.docs, p = r.docs;
    return {
      user: { uid: t, name: n.name || "", username: n.username || "", email: n.email || "", phone: n.phone || "", status: n.status || "active", role: n.role || "user", createdAt: nn(n.createdAt), lastLoginAt: nn(n.lastLoginAt), referredBy: n.referredBy || "" },
      balances: at.reduce((h, w) => ({ ...h, [w]: V.round2(L((n.balances || {})[w])) }), {}),
      totals: {
        deposited: V.round2(Math.max(L(m.dep), l(f, (h) => h.status === "approved"))),
        depositCount: Math.max(L(m.depN), f.filter((h) => h.data().status === "approved").length),
        withdrawn: V.round2(Math.max(L(m.wd), l(p, (h) => h.status === "approved" || h.status === "paid"))),
        withdrawCount: Math.max(L(m.wdN), p.filter((h) => ["approved", "paid"].includes(h.data().status)).length),
        pendingDeposits: f.filter((h) => h.data().status === "pending").length,
        pendingWithdraws: p.filter((h) => h.data().status === "pending").length,
        referrals: d.size,
        checkinStreak: c.exists ? L(c.data().streak) : 0
      },
      books: { dep: V.round2(m.dep), depN: L(m.depN), wd: V.round2(m.wd), wdN: L(m.wdN), bonus: V.round2(m.bonus), bet: V.round2(m.bet), win: V.round2(m.win), firstDep: L(m.firstDep), lastDep: L(m.lastDep), lastWd: L(m.lastWd) },
      ledger: s.docs.map((h) => {
        let w = h.data();
        return { type: w.type, direction: w.direction, amount: L(w.amount), bucket: w.bucket, note: w.note || "", at: nn(w.createdAt) };
      }),
      logins: i.docs.map((h) => {
        let w = h.data();
        return { at: nn(w.at), ok: w.success !== !1, device: w.device || w.ua || "", ip: w.ip || "" };
      })
    };
  });
});

// src/books.js
var ps = I((Ta) => {
  "use strict";
  var { onCall: Fo } = Z(), { onSchedule: wm } = ra(), cn = G(), { db: gm, HttpsError: ym, REGION: ms } = cn, fe = null;
  try {
    fe = St();
  } catch {
    fe = null;
  }
  var Ko = 864e5, Xc = 6 * 36e5, dn = (e) => new Date(e + Xc).toISOString().slice(0, 10), bm = (e) => Date.parse(e + "T00:00:00Z") - Xc, M = (e) => {
    let t = Number(e);
    return Number.isFinite(t) ? t : 0;
  }, Ue = (e) => Math.round(M(e) * 100) / 100, Am = (e, t = "createdAt") => {
    let a = e && e[t];
    return a && typeof a == "object" && a.__ts ? a.__ts : typeof a == "number" ? a : 0;
  }, km = ["bet", "win", "game_bet", "game_win", "game_refund", "game_win_reversal"], Wo = ["super", "finance"], Oe = (e) => `coalesce((data->'${e}'->>'__ts')::numeric::bigint, case when jsonb_typeof(data->'${e}') = 'number' then (data->>'${e}')::numeric::bigint end, 0)`, Vc = (e) => String(e || "other").trim().toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 24) || "other", _m = (e) => {
    let t = /Paid\s+([\d.]+)\s*\(fee\s*([\d.]+)\)/i.exec(String(e || ""));
    return t ? { net: M(t[1]), fee: M(t[2]) } : null;
  };
  function Zc(e) {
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
  var Sm = /* @__PURE__ */ new Set(["firstDep", "firstAt"]), Tm = /* @__PURE__ */ new Set(["lastDep", "lastWd", "lastAt"]);
  function un(e, t) {
    for (let [a, n] of Object.entries(t))
      n != null && (typeof n == "number" ? Sm.has(a) ? e[a] = e[a] ? Math.min(e[a], n) : n : Tm.has(a) ? e[a] = Math.max(M(e[a]), n) : e[a] = Ue(M(e[a]) + n) : typeof n == "object" ? (e[a] = e[a] && typeof e[a] == "object" ? e[a] : {}, un(e[a], n)) : typeof n == "string" && (e[a] || (e[a] = n)));
    return e;
  }
  async function vm(e, t) {
    for (let a = 0; a < t.length; a += 500) {
      let n = t.slice(a, a + 500);
      await e`insert into public.docs (path, collection, id, data) select * from jsonb_to_recordset(${e.json(n)}::jsonb) as x(path text, collection text, id text, data jsonb)
      on conflict (path) do update set data = excluded.data`;
    }
  }
  async function Qc(e, t) {
    let a = [...t.keys()];
    if (!a.length) return;
    let n = /* @__PURE__ */ new Map();
    for (let o = 0; o < a.length; o += 2e3) (await e`select path, data from public.docs where path = any(${a.slice(o, o + 2e3)}) for update`).forEach((r) => n.set(r.path, r.data));
    let s = a.map((o) => {
      let [r, i] = o.split("/");
      return { path: o, collection: r, id: i, data: un(n.get(o) || {}, t.get(o)) };
    });
    await vm(e, s);
  }
  var rn = null;
  async function fs() {
    return !fe || !fe.sql ? { ok: !1, error: "db" } : rn || (rn = (async () => {
      let e = 0;
      for (let t = 0; t < 20; t++) {
        let a = await $m();
        if (e += a.rows, !a.more) return { ok: !0, rows: e, upTo: a.upTo };
      }
      return { ok: !0, rows: e, more: !0 };
    })().finally(() => {
      rn = null;
    }), rn);
  }
  async function $m() {
    return fe.sql.begin(async (t) => {
      await t`insert into public.docs (path, collection, id, data) values ('books/meta', 'books', 'meta', '{"upTo":0}'::jsonb) on conflict (path) do nothing`;
      let [a] = await t`select data from public.docs where path = 'books/meta' for update`, n = M(a.data.upTo), s = Date.now() - 12e4;
      if (s <= n) return { rows: 0, upTo: n };
      let o = await t.unsafe(`select id, data, ${Oe("createdAt")} as ts from public.docs where collection = 'transactions' and ${Oe("createdAt")} >= $1 and ${Oe("createdAt")} < $2 order by 3 limit 20001`, [n, s]), r = !1;
      if (o.length > 2e4) {
        for (r = !0, s = Number(o[2e4].ts); o.length && Number(o[o.length - 1].ts) >= s; ) o.pop();
        o.length || (o.push(...await t.unsafe(`select id, data, ${Oe("createdAt")} as ts from public.docs where collection = 'transactions' and ${Oe("createdAt")} = $1`, [s])), s += 1);
      }
      let i = await t.unsafe(`select id, data, ${Oe("reviewedAt")} as ts from public.docs where collection = 'withdrawals' and data->>'status' in ('approved','rejected') and ${Oe("reviewedAt")} >= $1 and ${Oe("reviewedAt")} < $2`, [n, s]), d = await t.unsafe(`select id, data, ${Oe("reviewedAt")} as ts from public.docs where collection = 'deposits' and data->>'status' = 'rejected' and ${Oe("reviewedAt")} >= $1 and ${Oe("reviewedAt")} < $2`, [n, s]), c = /* @__PURE__ */ new Map(), u = (l, f) => {
        c.has(l) || c.set(l, {}), un(c.get(l), f);
      }, m = (l, f, p) => {
        u("books/all", f), u("books/d_" + dn(l), p ? { ...f, ...p } : f);
      };
      for (let l of o) {
        let f = l.data, p = Number(l.ts), h = Zc(f);
        if (!h || !f.uid) continue;
        let w = {};
        f.type === "deposit" && (h.m = { [Vc(f.note)]: { n: String(f.note || "").slice(0, 30), i: M(f.amount), iN: 1 } }, w.depU = { [f.uid]: 1 }), m(p, h, w);
        let y = {};
        f.type === "deposit" ? Object.assign(y, { dep: M(f.amount), depN: 1, firstDep: p, lastDep: p }) : f.type === "deposit_refund" ? Object.assign(y, { dep: -M(f.amount), depN: -1 }) : ["bonus", "referral", "commission"].includes(f.type) ? y.bonus = M(f.amount) : f.type === "lottery" ? y.lotSell = M(f.amount) : f.type === "lottery_win" ? y.lotWin = M(f.amount) : f.type === "lottery_refund" ? y.lotSell = -M(f.amount) : h.bet !== void 0 ? y.bet = h.bet : h.win !== void 0 ? y.win = h.win : f.type === "fee" ? y.fee = M(f.amount) : f.type === "admin_adjust" && (y[f.direction === "out" ? "adjOut" : "adjIn"] = M(f.amount)), Object.keys(y).length && u("userBooks/" + f.uid, y);
      }
      for (let l of i) {
        let f = l.data, p = Number(l.ts);
        f.status === "approved" ? (m(p, { wd: M(f.amount), wdNet: M(f.net), wdFee: M(f.fee), wdN: 1, m: { [Vc(f.methodName)]: { n: String(f.methodName || "").slice(0, 30), o: M(f.net), oN: 1 } } }, { wdU: { [f.uid]: 1 } }), u("userBooks/" + f.uid, { wd: M(f.amount), wdN: 1, lastWd: p })) : m(p, { wdRejN: 1 });
      }
      for (let l of d) m(Number(l.ts), { depRejN: 1 });
      return await Qc(t, c), await t`update public.docs set data = data || ${t.json({ upTo: s, at: Date.now() })}::jsonb where path = 'books/meta'`, { rows: o.length + i.length + d.length, upTo: s, more: r };
    });
  }
  async function ed() {
    let e = await gm.doc("books/meta").get();
    return e.exists ? M(e.data().upTo) : 0;
  }
  var Nm = (e) => e.reduce((t, a) => un(t, Object.fromEntries(Object.entries(a).filter(([n]) => !["depU", "wdU", "at", "upTo"].includes(n)))), {});
  function Ho(e, t) {
    e = e || {};
    let a = { ...e };
    return delete a.depU, delete a.wdU, a.depUsers = e.depU ? Object.keys(e.depU).length : void 0, a.wdUsers = e.wdU ? Object.keys(e.wdU).length : void 0, a.netCash = Ue(M(e.dep) - M(e.depRef) - M(e.wdNet)), Object.assign(a, t || {});
  }
  Ta.booksTick = wm({ region: ms, schedule: "every 15 minutes", timeZone: "Asia/Dhaka", timeoutSeconds: 120 }, async () => {
    await fs();
  });
  Ta.adminBooks = Fo({ region: ms, timeoutSeconds: 120 }, async (e) => {
    cn.requireRole(e, Wo);
    let t = e.data || {};
    if (!fe || !fe.sql) throw new ym("unavailable", "Database not ready.");
    let a = await fs().catch((h) => ({ ok: !1, error: String(h.message || h) })), n = /^\d{4}-\d{2}-\d{2}$/, s = n.test(t.from || "") ? t.from : null, o = n.test(t.to || "") ? t.to : dn(Date.now()), [r] = await fe.sql`select data from public.docs where path = 'books/all'`, i = s || dn(Date.now() - 365 * Ko), d = await fe.sql`select id, data from public.docs where collection = 'books' and id >= ${"d_" + i} and id <= ${"d_" + o} order by id`, c = s ? Ho(Nm(d.map((h) => h.data)), {
      depUsers: new Set(d.flatMap((h) => Object.keys(h.data.depU || {}))).size,
      wdUsers: new Set(d.flatMap((h) => Object.keys(h.data.wdU || {}))).size
    }) : null, u = d.slice(-62).map((h) => ({ day: h.id.slice(2), dep: Ue(h.data.dep), wd: Ue(h.data.wdNet), depN: M(h.data.depN), wdN: M(h.data.wdN) })), [m] = await fe.sql`select count(*) filter (where (data->>'depN')::numeric > 0)::int as dep, count(*) filter (where (data->>'wdN')::numeric > 0)::int as wd from public.docs where collection = 'userBooks'`, [l] = await fe.sql`select coalesce(sum(coalesce((data->'balances'->>'main')::numeric,0) + coalesce((data->'balances'->>'winning')::numeric,0) + coalesce((data->'balances'->>'referral')::numeric,0) + coalesce((data->'balances'->>'commission')::numeric,0)),0)::float as b, count(*)::int as n from public.docs where collection = 'users'`, f = await fe.sql`select collection, count(*)::int as n, coalesce(sum((data->>'amount')::numeric),0)::float as a from public.docs where collection in ('deposits','withdrawals') and data->>'status' = 'pending' group by collection`, p = Object.fromEntries(f.map((h) => [h.collection, { n: h.n, a: Ue(h.a) }]));
    return {
      all: Ho(r ? r.data : {}, { depUsers: m.dep, wdUsers: m.wd }),
      period: c,
      from: s,
      to: o,
      series: u,
      balances: Ue(l.b),
      players: l.n,
      pending: { deposits: p.deposits || { n: 0, a: 0 }, withdrawals: p.withdrawals || { n: 0, a: 0 } },
      upTo: a.upTo || await ed(),
      roll: a.ok ? void 0 : a.error,
      firstDay: (await fe.sql`select min(id) as d from public.docs where collection = 'books' and id like 'd\\_%'`)[0].d
    };
  });
  Ta.adminBooksUsers = Fo({ region: ms }, async (e) => {
    cn.requireRole(e, Wo);
    let t = e.data || {}, a = ["dep", "wd", "net", "bonus"].includes(t.sort) ? t.sort : "dep", n = String(t.q || "").trim().slice(0, 40), s = a === "net" ? "coalesce((b.data->>'dep')::numeric,0) - coalesce((b.data->>'wd')::numeric,0)" : `coalesce((b.data->>'${a}')::numeric,0)`, o = "%" + n.replace(/[%_\\]/g, (i) => "\\" + i) + "%", r = await fe.sql.unsafe(`select b.id, b.data, u.data->>'username' as username, u.data->>'name' as name, u.data->>'phone' as phone from public.docs b
    left join public.docs u on u.path = 'users/' || b.id where b.collection = 'userBooks' ${n ? "and (u.data->>'username' ilike $1 or u.data->>'name' ilike $1 or u.data->>'phone' ilike $1 or b.id = $2)" : ""}
    order by ${s} desc limit 100`, n ? [o, n] : []);
    return { sort: a, list: r.map((i) => ({
      uid: i.id,
      username: i.username || "",
      name: i.name || "",
      dep: Ue(i.data.dep),
      depN: M(i.data.depN),
      wd: Ue(i.data.wd),
      wdN: M(i.data.wdN),
      bonus: Ue(i.data.bonus),
      bet: Ue(i.data.bet),
      win: Ue(i.data.win),
      lot: Ue(M(i.data.lotSell) - M(i.data.lotWin)),
      firstDep: M(i.data.firstDep),
      lastDep: M(i.data.lastDep),
      lastWd: M(i.data.lastWd),
      net: Ue(M(i.data.dep) - M(i.data.wd))
    })) };
  });
  var Yc = {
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
  function Jc(e, t) {
    let a = e.type;
    if (!Yc[a]) return null;
    let n = M(e.amount), s;
    if (a === "withdraw") {
      let r = _m(e.note);
      if (!r) return null;
      n = r.net, s = -1;
    } else a === "deposit" || a === "lottery" || a === "fee" ? s = 1 : a === "admin_adjust" ? s = e.direction === "out" ? 1 : -1 : s = -1;
    let o = a === "bonus" && e.ref === "checkin" ? "\u099A\u09C7\u0995-\u0987\u09A8" : a === "bonus" && e.ref === "wheel" ? "\u09B2\u09BE\u0995\u09BF \u099A\u09BE\u0995\u09BE" : Yc[a];
    return { t: Am(e), ty: a, label: o, u: t || "", uid: e.uid, a: Ue(n), s, note: a === "deposit" ? String(e.note || "") : a === "bonus" ? String(e.note || "").slice(0, 40) : "" };
  }
  async function Im(e, t) {
    let a = bm(e), n = a + Ko, s = /* @__PURE__ */ new Map(), o = await fe.sql.unsafe(`select id, data from public.docs where collection = 'transactions' and data->>'type' not in (${km.map((c) => `'${c}'`).join(",")}, 'game_day') and ${Oe("createdAt")} >= $1 and ${Oe("createdAt")} < $2 order by ${Oe("createdAt")} limit 5000`, [a, n]), r = {}, i = [...new Set(o.map((c) => c.data.uid))].filter(Boolean);
    for (let c = 0; c < i.length; c += 500) (await fe.sql`select id, data->>'username' as u from public.docs where collection = 'users' and id = any(${i.slice(c, c + 500)})`).forEach((u) => {
      r[u.id] = u.u;
    });
    o.forEach((c) => {
      let u = Jc(c.data, r[c.data.uid]);
      u && s.set(c.id, u);
    });
    let d = 0;
    if (t) for (let c of await t(e)) {
      if (c.c !== "tx" || s.has(c.id)) continue;
      let u = Jc(c.d || c, c.u);
      u && (s.set(c.id, u), d++);
    }
    return { lines: [...s.values()].sort((c, u) => c.t - u.t), fromArchive: d };
  }
  Ta.adminBookDay = Fo({ region: ms, timeoutSeconds: 120 }, async (e) => {
    cn.requireRole(e, Wo);
    let t = String((e.data || {}).day || "");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(t)) throw cn.bad("Invalid day.");
    t >= dn(Date.now() - 3 * Ko) && await fs().catch(() => null);
    let [a] = await fe.sql`select data from public.docs where path = ${"books/d_" + t}`, n = zo().__archive, { lines: s, fromArchive: o } = await Im(t, n && n.moneyOfDay), [r] = await fe.sql`select min(id) as d from public.docs where collection = 'books' and id like 'd\\_%'`;
    return { day: t, book: Ho(a ? a.data : {}), lines: s.slice(0, 3e3), more: s.length > 3e3, count: s.length, fromArchive: o, firstDay: r.d ? r.d.slice(2) : null };
  });
  Ta.__books = { rollup: fs, dayKey: dn, txEffect: Zc, upToNow: ed, mergeDocs: Qc, add: un };
});

// src/archive.js
var zo = I((We) => {
  "use strict";
  var mn = Se("zlib"), { onCall: Lt } = Z(), { onSchedule: td } = ra(), Ie = G(), je = ma().helpers, { db: ee, HttpsError: va, REGION: lt } = Ie, ie = null;
  try {
    ie = St();
  } catch {
    ie = null;
  }
  var ad = ["bet", "win", "game_bet", "game_win", "game_refund", "game_win_reversal"], Pt = 864e5, nd = 6 * 36e5, ut = (e) => new Date(e + nd).toISOString().slice(0, 10), ln = (e) => Date.parse(e + "T00:00:00Z") - nd, U = (e) => {
    let t = Number(e);
    return Number.isFinite(t) ? t : 0;
  }, gs = (e, t = "createdAt") => {
    let a = e && e[t];
    return a && typeof a == "object" && a.__ts ? a.__ts : typeof a == "number" ? a : 0;
  }, Vo = { fetch: (...e) => (Ie.storageFetch || globalThis.fetch)(...e) };
  async function ys() {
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
  async function bs(e, t) {
    let a = await je.presign("PUT", e, { expires: 300, contentType: "application/gzip" }), n = await Vo.fetch(a, { method: "PUT", headers: { "content-type": "application/gzip" }, body: t });
    if (!n.ok) throw new Error("upload failed " + n.status);
    let s = await je.headObject(e);
    if (!s.exists || s.size && s.size !== t.length) throw new Error("upload not confirmed");
  }
  async function sd(e) {
    let t = await Vo.fetch(await je.presign("GET", e, { expires: 120 }), { method: "GET" });
    if (!t.ok) throw new va("unavailable", "\u0986\u09B0\u09CD\u0995\u09BE\u0987\u09AD \u09AB\u09BE\u0987\u09B2 \u09AA\u09A1\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964");
    let a = await t.arrayBuffer();
    return mn.gunzipSync(Buffer.from(a)).toString("utf8");
  }
  async function od(e) {
    let t = {}, a = [...new Set(e)].filter(Boolean);
    for (let n = 0; n < a.length; n += 500)
      (await ie.sql`select id, data->>'username' as u from public.docs where collection = 'users' and id = any(${a.slice(n, n + 500)})`).forEach((o) => {
        t[o.id] = o.u || "";
      });
    return t;
  }
  async function Yo(e, t) {
    let a = ee.doc(`archiveDays/${e}`), n = await a.get(), s = n.exists ? n.data() : { day: e, parts: [], rows: 0, ag: 0, bytes: 0 };
    t.money ? (s.money = [...s.money || [], t.key], s.mrows = U(s.mrows) + U(t.rows), s.mbytes = U(s.mbytes) + U(t.bytes)) : (s.parts = [...s.parts || [], t.key], s.rows = U(s.rows) + U(t.rows), s.ag = U(s.ag) + U(t.ag), s.bytes = U(s.bytes) + U(t.bytes)), s.updatedAt = Date.now(), await a.set(s);
  }
  async function Cm(e) {
    let t = await ie.sql`select path, id, data from public.docs where collection = 'transactions' and data->>'type' = any(${ad})
    and coalesce((data->'createdAt'->>'__ts')::numeric::bigint, 0) < ${e} order by coalesce((data->'createdAt'->>'__ts')::numeric::bigint, 0) limit 20000`;
    if (!t.length) return 0;
    let a = await od(t.map((s) => s.data.uid)), n = /* @__PURE__ */ new Map();
    t.forEach((s) => {
      let o = ut(gs(s.data) || e - 1);
      n.has(o) || n.set(o, []), n.get(o).push(s);
    });
    for (let [s, o] of n) {
      let r = o.map((l) => {
        let f = l.data;
        return JSON.stringify({ c: "tx", id: l.id, t: gs(f), uid: f.uid, u: a[f.uid] || "", ty: f.type, d: f.direction, a: U(f.amount), b: f.bucket || "main", g: f.note || "", r: f.ref || "" });
      }), i = mn.gzipSync(Buffer.from(r.join(`
`) + `
`, "utf8")), d = `archive/rounds/${s}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.jsonl.gz`;
      await bs(d, i);
      let c = /* @__PURE__ */ new Map();
      o.forEach((l) => {
        let f = l.data, p = String(f.note || "").replace(/ \(free spin\)$| bet cancelled$| win cancelled$/, ""), h = [f.uid, p, f.bucket || "main", f.direction === "out" ? "out" : "in"].join("|"), w = c.get(h) || { uid: f.uid, g: p, b: f.bucket || "main", d: f.direction === "out" ? "out" : "in", a: 0, n: 0 };
        w.a += U(f.amount), /bet$/.test(f.type) && (w.n += 1), c.set(h, w);
      });
      let u = ln(s) + Pt - 1e3, m = [...c.values()].filter((l) => l.a > 0).map((l, f) => {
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
          let h = m.slice(p, p + 500);
          await l`insert into public.docs (path, collection, id, data) select * from jsonb_to_recordset(${l.json(h)}::jsonb) as x(path text, collection text, id text, data jsonb)`;
        }
        let f = o.map((p) => p.path);
        for (let p = 0; p < f.length; p += 5e3) await l`delete from public.docs where path = any(${f.slice(p, p + 5e3)})`;
      }), await Yo(s, { key: d, rows: o.length, bytes: i.length });
    }
    return t.length;
  }
  async function Em(e) {
    let t = await ie.sql`select path, id, data from public.docs where collection = 'agTransactions' and coalesce((data->>'at')::numeric::bigint, 0) < ${e} order by coalesce((data->>'at')::numeric::bigint, 0) limit 20000`;
    if (!t.length) return 0;
    let a = /* @__PURE__ */ new Map();
    t.forEach((n) => {
      let s = ut(U(n.data.at) || e - 1);
      a.has(s) || a.set(s, []), a.get(s).push(n);
    });
    for (let [n, s] of a) {
      let o = mn.gzipSync(Buffer.from(s.map((d) => JSON.stringify({ c: "ag", id: d.id, ...d.data })).join(`
`) + `
`, "utf8")), r = `archive/rounds/${n}/${Date.now()}-ag-${Math.random().toString(36).slice(2, 7)}.jsonl.gz`;
      await bs(r, o);
      let i = s.map((d) => d.path);
      for (let d = 0; d < i.length; d += 5e3) await ie.sql`delete from public.docs where path = any(${i.slice(d, d + 5e3)})`;
      await Yo(n, { key: r, ag: s.length, bytes: o.length });
    }
    return t.length;
  }
  async function Dm(e, t) {
    let a = ut(Date.now() - e * Pt), n = t > 0 ? ut(Date.now() - t * Pt) : "", s = await ee.collection("archiveDays").get(), o = 0;
    for (let r of s.docs) {
      let i = r.data(), d = r.id < a && (i.parts || []).length, c = n && r.id < n && (i.money || []).length;
      if (!(!d && !c)) {
        if (d) {
          for (let u of i.parts || []) await je.deleteObject(u);
          i.parts = [], i.rows = 0, i.ag = 0, i.bytes = 0, i.gamePurgedAt = Date.now();
        }
        if (c) {
          for (let u of i.money || []) await je.deleteObject(u);
          i.money = [], i.mrows = 0, i.mbytes = 0;
        }
        !(i.parts || []).length && !(i.money || []).length ? await ee.doc(`archiveDays/${r.id}`).delete() : await ee.doc(`archiveDays/${r.id}`).set(i), o++;
      }
    }
    return o;
  }
  var hs = (e, t) => `select path, id, data from public.docs where collection = '${e}' ${t}`, dt = (e) => `coalesce((data->'${e}'->>'__ts')::numeric::bigint, case when jsonb_typeof(data->'${e}') = 'number' then (data->>'${e}')::numeric::bigint end, 0)`;
  async function Mm(e, t) {
    let n = Math.min(e, t), s = ad.map((f) => `'${f}'`).join(","), o = await ie.sql.unsafe(hs("transactions", `and data->>'type' not in (${s}) and ${dt("createdAt")} < $1 order by ${dt("createdAt")} limit 8000`), [n]), r = await ie.sql.unsafe(hs("deposits", `and data->>'status' <> 'pending' and ${dt("createdAt")} < $1 and ${dt("reviewedAt")} < $2 order by ${dt("createdAt")} limit 8000`), [n, t]), i = await ie.sql.unsafe(hs("withdrawals", `and data->>'status' in ('approved','rejected') and ${dt("createdAt")} < $1 and ${dt("reviewedAt")} < $2 order by ${dt("createdAt")} limit 8000`), [n, t]), d = await ie.sql.unsafe(hs("lotteryTickets", `and ${dt("createdAt")} < $1 and data->>'lotteryId' in (select id from public.docs where collection = 'lotteries' and data->>'status' in ('drawn','cancelled')) order by ${dt("createdAt")} limit 8000`), [n]), c = [...o.map((f) => ["tx", f]), ...r.map((f) => ["dep", f]), ...i.map((f) => ["wd", f]), ...d.map((f) => ["tk", f])];
    if (!c.length) return 0;
    let u = await od(c.map(([, f]) => f.data.uid)), m = /* @__PURE__ */ new Map();
    c.forEach(([f, p]) => {
      let h = ut(gs(p.data) || n - 1);
      m.has(h) || m.set(h, []), m.get(h).push([f, p]);
    });
    let l = ps().__books;
    for (let [f, p] of m) {
      let h = p.map(([_, g]) => JSON.stringify({ c: _, id: g.id, t: gs(g.data), u: u[g.data.uid] || g.data.username || "", d: g.data })), w = mn.gzipSync(Buffer.from(h.join(`
`) + `
`, "utf8")), y = `archive/money/${f}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.jsonl.gz`;
      await bs(y, w);
      let S = /* @__PURE__ */ new Map();
      p.forEach(([_, g]) => {
        if (_ !== "tx" || !g.data.uid) return;
        let A = g.data, k = ["main", "winning", "referral", "commission"].includes(A.bucket) ? A.bucket : "main", $ = "userBooks/" + A.uid;
        S.has($) || S.set($, { carry: {} });
        let q = S.get($).carry;
        q[k] = Math.round((U(q[k]) + U(A.amount) * (A.direction === "out" ? -1 : 1)) * 100) / 100;
      }), await ie.sql.begin(async (_) => {
        await l.mergeDocs(_, S);
        let g = p.map(([, A]) => A.path);
        for (let A = 0; A < g.length; A += 5e3) await _`delete from public.docs where path = any(${g.slice(A, A + 5e3)})`;
      }), await Yo(f, { key: y, rows: p.length, bytes: w.length, money: !0 });
    }
    return c.length;
  }
  async function Jo(e) {
    if (!je.configured()) return [];
    let t = await ee.doc(`archiveDays/${e}`).get();
    if (!t.exists) return [];
    let a = [];
    for (let n of t.data().money || []) {
      let s = await sd(n);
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
  async function Xo(e) {
    let t = ee.doc("archiveMeta/backup");
    if (!je.configured())
      return await t.set({ lastRun: Date.now(), ok: !1, error: "storage", by: e }, { merge: !0 }), { ok: !1, error: "storage" };
    let a = await ys();
    if (e === "auto" && !a.backup) return { ok: !1, error: "off" };
    let n = ut(Date.now()), s = Date.now();
    try {
      let o = mn.createGzip({ level: 6 }), r = [];
      o.on("data", (p) => r.push(p));
      let i = new Promise((p, h) => {
        o.on("end", p), o.on("error", h);
      }), d = "", c = 0;
      for (; ; ) {
        let p = await ie.sql`select path, collection, id, data from public.docs where path > ${d} order by path limit 5000`;
        if (!p.length || (o.write(p.map((h) => JSON.stringify(h)).join(`
`) + `
`) || await new Promise((h) => o.once("drain", h)), c += p.length, d = p[p.length - 1].path, p.length < 5e3)) break;
      }
      o.end(), await i;
      let u = Buffer.concat(r), m = `backup/full/${n}-${Date.now().toString(36)}.jsonl.gz`;
      await bs(m, u), await ee.doc(`backups/${n}`).set({ day: n, key: m, rows: c, bytes: u.length, at: Date.now(), by: e, ms: Date.now() - s });
      let l = (await ee.collection("backups").get()).docs.map((p) => ({ id: p.id, ...p.data() })).sort((p, h) => p.id < h.id ? 1 : -1);
      for (let p of l.slice(a.backupKeep))
        await je.deleteObject(p.key).catch(() => null), await ee.doc(`backups/${p.id}`).delete();
      let f = { ok: !0, lastRun: Date.now(), rows: c, bytes: u.length, by: e, error: "" };
      return await t.set(f, { merge: !0 }), f;
    } catch (o) {
      let r = { ok: !1, lastRun: Date.now(), error: String(o && o.message || o).slice(0, 200), by: e };
      return await t.set(r, { merge: !0 }), r;
    }
  }
  async function Zo(e) {
    let t = ee.doc("archiveMeta/state");
    if (!je.configured())
      return await t.set({ lastRun: Date.now(), ok: !1, error: "storage", by: e }, { merge: !0 }), { ok: !1, error: "storage" };
    if (!ie || !ie.sql) return { ok: !1, error: "db" };
    let a = await ys();
    if (e === "auto" && !a.enabled) return { ok: !1, error: "off" };
    let n = ln(ut(Date.now())), s = 0, o = 0, r = 0, i = 0, d = "", c = Date.now();
    try {
      let m = ps().__books;
      await m.rollup();
      let l = await m.upToNow(), f = Math.min(n - (a.afterDays - 1) * Pt, l), p = n - Math.max(3, a.afterDays) * Pt, h = n - (a.moneyDays - 1) * Pt;
      for (let w = 0; w < 40 && Date.now() - c < 9e4; w++) {
        let y = await Cm(f);
        if (s += y, y < 2e4) break;
      }
      for (let w = 0; w < 20 && Date.now() - c < 12e4; w++) {
        let y = await Mm(h, l);
        if (r += y, y < 8e3) break;
      }
      for (let w = 0; w < 20 && Date.now() - c < 14e4; w++) {
        let y = await Em(p);
        if (o += y, y < 2e4) break;
      }
      i = await Dm(a.keepDays, a.moneyKeep);
    } catch (m) {
      d = String(m && m.message || m).slice(0, 200);
    }
    let u = { ok: !d, rounds: s, ag: o, money: r, purged: i, error: d, lastRun: Date.now(), by: e };
    return await t.set(u, { merge: !0 }), u;
  }
  We.archiveTick = td({ region: lt, schedule: "0 3 * * *", timeZone: "Asia/Dhaka", timeoutSeconds: 300 }, async () => {
    await Zo("auto");
  });
  We.adminArchiveRun = Lt({ region: lt, timeoutSeconds: 300 }, async (e) => {
    let t = Ie.requireRole(e, ["super", "finance"]);
    return Zo(t);
  });
  We.adminArchiveStatus = Lt({ region: lt }, async (e) => {
    Ie.requireRole(e, ["super", "finance"]);
    let [t, a, n] = await Promise.all([ys(), ee.doc("archiveMeta/state").get(), ee.collection("archiveDays").get()]), s = null;
    if (ie && ie.sql)
      try {
        let [o] = await ie.sql`select pg_database_size(current_database())::bigint as b`, r = await ie.sql`select collection, count(*)::int as n from public.docs where collection in ('transactions','agTransactions','notifications','auditLogs','loginEvents','deposits','withdrawals','users') group by collection`;
        s = { bytes: Number(o.b), counts: Object.fromEntries(r.map((i) => [i.collection, i.n])) };
      } catch {
        s = null;
      }
    return {
      configured: je.configured(),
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
  We.adminArchiveDay = Lt({ region: lt, timeoutSeconds: 120 }, async (e) => {
    Ie.requireRole(e, ["super", "finance", "support"]);
    let t = e.data || {}, a = String(t.day || "");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(a)) throw Ie.bad("Invalid day.");
    let n = await ee.doc(`archiveDays/${a}`).get();
    if (!n.exists) throw new va("not-found", "\u098F\u0987 \u09A6\u09BF\u09A8\u09C7\u09B0 \u0986\u09B0\u09CD\u0995\u09BE\u0987\u09AD \u09A8\u09C7\u0987\u0964");
    let s = String(t.q || "").trim().toLowerCase().slice(0, 60), o = String(t.game || "").slice(0, 120), r = 3e3, i = [], d = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map(), u = 0, m = 0, l = 0, f = /* @__PURE__ */ new Set();
    for (let p of n.data().parts || []) {
      if (/-ag-/.test(p)) continue;
      let h = await sd(p);
      for (let w of h.split(`
`)) {
        if (!w) continue;
        let y;
        try {
          y = JSON.parse(w);
        } catch {
          continue;
        }
        if (y.c !== "tx" || (c.set(y.g, (c.get(y.g) || 0) + 1), o && y.g !== o) || s && !(String(y.u).toLowerCase().includes(s) || String(y.uid).toLowerCase().startsWith(s) || String(y.g).toLowerCase().includes(s))) continue;
        u++, f.add(y.uid), y.d === "out" ? m += y.a : l += y.a;
        let S = y.uid + "|" + y.g, _ = d.get(S) || { u: y.u || y.uid.slice(0, 8), uid: y.uid, g: y.g, n: 0, bet: 0, win: 0 };
        /bet$/.test(y.ty) && _.n++, y.d === "out" ? _.bet += y.a : _.win += y.a, d.set(S, _), i.length < r && i.push({ t: y.t, u: y.u, uid: y.uid, g: y.g, ty: y.ty, d: y.d, a: y.a, b: y.b });
      }
    }
    return i.sort((p, h) => p.t - h.t), {
      day: a,
      total: u,
      players: f.size,
      bet: Math.round(m * 100) / 100,
      win: Math.round(l * 100) / 100,
      truncated: u > i.length,
      rows: i,
      groups: [...d.values()].sort((p, h) => h.bet - p.bet).slice(0, 200),
      games: [...c.entries()].sort((p, h) => h[1] - p[1]).slice(0, 60).map(([p, h]) => ({ g: p, n: h }))
    };
  });
  We.adminArchiveDownload = Lt({ region: lt }, async (e) => {
    Ie.requireRole(e, ["super", "finance"]);
    let t = String((e.data || {}).day || ""), a = await ee.doc(`archiveDays/${t}`).get();
    if (!a.exists) throw new va("not-found", "\u098F\u0987 \u09A6\u09BF\u09A8\u09C7\u09B0 \u0986\u09B0\u09CD\u0995\u09BE\u0987\u09AD \u09A8\u09C7\u0987\u0964");
    return { files: await Promise.all((a.data().parts || []).map(async (n) => ({ name: n.split("/").pop(), url: await je.presign("GET", n, { expires: 300 }) }))) };
  });
  We.backupTick = td({ region: lt, schedule: "30 2 * * *", timeZone: "Asia/Dhaka", timeoutSeconds: 300 }, async () => {
    await Xo("auto");
  });
  We.adminBackups = Lt({ region: lt, timeoutSeconds: 300 }, async (e) => {
    let t = Ie.requireRole(e, ["super", "finance"]), a = e.data || {};
    if (a.run) {
      if (e.auth.token.role !== "super") throw new va("permission-denied", "\u09B6\u09C1\u09A7\u09C1 Super Admin \u098F\u0996\u09A8\u0987 \u09AC\u09CD\u09AF\u09BE\u0995\u0986\u09AA \u099A\u09BE\u09B2\u09BE\u09A4\u09C7 \u09AA\u09BE\u09B0\u09AC\u09C7\u0964");
      await Xo(t);
    }
    if (a.download) {
      let o = await ee.doc(`backups/${String(a.download).slice(0, 12)}`).get();
      if (!o.exists) throw new va("not-found", "\u098F\u0987 \u09AC\u09CD\u09AF\u09BE\u0995\u0986\u09AA \u09A8\u09C7\u0987\u0964");
      return Ie.audit(null, t, "backup_download", { day: o.id }), { url: await je.presign("GET", o.data().key, { expires: 300 }) };
    }
    let n = (await ee.collection("backups").get()).docs.map((o) => ({ day: o.id, rows: U(o.data().rows), bytes: U(o.data().bytes), at: U(o.data().at), by: o.data().by || "" })).sort((o, r) => o.day < r.day ? 1 : -1), s = await ee.doc("archiveMeta/backup").get();
    return { configured: je.configured(), list: n, state: s.exists ? s.data() : null, cfg: await ys() };
  });
  We.adminArchiveSearch = Lt({ region: lt, timeoutSeconds: 120 }, async (e) => {
    Ie.requireRole(e, ["super", "finance", "support"]);
    let t = e.data || {}, a = String(t.q || "").trim().toLowerCase().slice(0, 60);
    if (a.length < 3) throw Ie.bad("\u0985\u09A8\u09CD\u09A4\u09A4 \u09E9\u099F\u09BE \u0985\u0995\u09CD\u09B7\u09B0 \u09B2\u09BF\u0996\u09C1\u09A8\u0964");
    let n = /^\d{4}-\d{2}-\d{2}$/, s = n.test(t.to || "") ? t.to : ut(Date.now()), o = n.test(t.from || "") ? t.from : ut(ln(s) - 30 * Pt);
    if (ln(s) - ln(o) > 62 * Pt) throw Ie.bad("\u098F\u0995\u09AC\u09BE\u09B0\u09C7 \u09B8\u09B0\u09CD\u09AC\u09CB\u099A\u09CD\u099A \u09EC\u09E8 \u09A6\u09BF\u09A8 \u0996\u09CB\u0981\u099C\u09BE \u09AF\u09BE\u09AF\u09BC\u0964");
    let r = (await ee.collection("archiveDays").get()).docs.filter((c) => c.id >= o && c.id <= s && (c.data().money || []).length).map((c) => c.id).sort().reverse(), i = [], d = 0;
    for (let c of r) {
      for (let u of await Jo(c)) {
        d++;
        let m = u.d || {};
        if ([u.u, m.uid, m.username, m.trxId, m.accountNumber, m.senderNumber, m.holderName, m.note, m.ref, u.id].map((f) => String(f || "").toLowerCase()).some((f) => f.includes(a)) && (i.push({ day: c, c: u.c, id: u.id, t: u.t, u: u.u, uid: m.uid, type: m.type || "", status: m.status || "", amount: U(m.amount), net: U(m.net), method: m.methodName || "", trxId: m.trxId || "", account: m.accountNumber || "", direction: m.direction || "", note: String(m.note || "").slice(0, 80), number: m.number }), i.length >= 300))
          break;
      }
      if (i.length >= 300) break;
    }
    return { q: a, from: o, to: s, days: r.length, scanned: d, hits: i };
  });
  We.myOldMonths = Lt({ region: lt }, async (e) => {
    Ie.authUid(e);
    let t = (await ee.collection("archiveDays").get()).docs.filter((a) => (a.data().money || []).length).map((a) => a.id.slice(0, 7));
    return { months: [...new Set(t)].sort().reverse() };
  });
  var ws = /* @__PURE__ */ new Map();
  We.myOldHistory = Lt({ region: lt, timeoutSeconds: 120 }, async (e) => {
    let t = Ie.authUid(e), a = String((e.data || {}).month || "");
    if (!/^\d{4}-\d{2}$/.test(a)) throw Ie.bad("Invalid month.");
    let n = Date.now(), o = (ws.get(t) || []).filter((u) => n - u < 36e5);
    if (o.length >= 20) throw new va("resource-exhausted", "\u098F\u0995\u099F\u09C1 \u09AA\u09B0\u09C7 \u0986\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09C1\u09A8\u0964");
    o.push(n), ws.set(t, o), ws.size > 5e3 && ws.clear();
    let r = await ee.doc("settings/content").get(), i = r.exists && r.data().features && r.data().features.histgames === !0, d = (await ee.collection("archiveDays").get()).docs.filter((u) => u.id.startsWith(a) && (u.data().money || []).length).map((u) => u.id).sort(), c = [];
    for (let u of d) for (let m of await Jo(u)) {
      let l = m.d || {};
      if (l.uid === t)
        if (m.c === "tx") {
          if (!i && l.type === "game_day") continue;
          c.push({ k: "tx", id: m.id, t: m.t, type: l.type, direction: l.direction, amount: U(l.amount), bucket: l.bucket || "main", note: String(l.note || "").slice(0, 80) });
        } else m.c === "dep" ? c.push({ k: "dep", id: m.id, t: m.t, amount: U(l.amount), status: l.status, method: l.methodName || "", trxId: l.trxId || "" }) : m.c === "wd" ? c.push({ k: "wd", id: m.id, t: m.t, amount: U(l.amount), net: U(l.net), status: l.status, method: l.methodName || "", account: String(l.accountNumber || "").replace(/^(.{3}).*(.{3})$/, "$1\u2022\u2022\u2022$2") }) : m.c === "tk" && c.push({ k: "tk", id: m.id, t: m.t, number: l.number, won: !!l.won, lottery: l.lotteryTitle || "" });
    }
    return c.sort((u, m) => m.t - u.t), { month: a, items: c.slice(0, 2e3), more: c.length > 2e3 };
  });
  We.__archive = { runArchive: Zo, runBackup: Xo, moneyOfDay: Jo, net: Vo, dayKey: ut };
});

// src/v43.js
var ld = I((pn, ud) => {
  "use strict";
  var { onCall: As } = Z(), ke = G(), { db: kt, FieldValue: Rm, HttpsError: fn, REGION: ks } = ke, mt = (e) => {
    let t = Number(e);
    return Number.isFinite(t) ? t : 0;
  }, Qo = (e, t, a, n) => {
    let s = Math.round(Number(e));
    return Number.isFinite(s) ? Math.min(a, Math.max(t, s)) : n;
  }, rd = (e) => new Date(e + 6 * 36e5).toISOString().slice(0, 10);
  pn.lotterySeen = As({ region: ks }, async (e) => {
    let t = ke.authUid(e), a = ke.str((e.data || {}).lotteryId, { max: 80, label: "Lottery" });
    if (!/^[A-Za-z0-9_-]+$/.test(a)) throw ke.bad("Invalid lottery.");
    let n = await kt.doc(`lotteries/${a}`).get();
    if (!n.exists || !["drawn", "cancelled"].includes(n.data().status)) return { ok: !0, counted: !1 };
    try {
      await kt.doc(`lotSeen/${t}_${a}`).create({ uid: t, lotteryId: a, seenAt: Rm.serverTimestamp() });
    } catch (s) {
      if (!(s.code === 6 || /ALREADY_EXISTS/i.test(String(s.message || s)))) throw s;
    }
    return { ok: !0, counted: !0 };
  });
  function id(e) {
    e = e && typeof e == "object" ? e : {};
    let t = (Array.isArray(e.prizes) ? e.prizes : []).slice(0, 12).map((a) => ({
      label: String(a && a.label || "").slice(0, 14),
      amount: Math.round(mt(a && a.amount)),
      weight: Math.round(mt(a && a.weight))
    })).filter((a) => a.amount >= 0 && a.amount <= 1e5 && a.weight >= 1 && a.weight <= 1e5);
    return {
      enabled: e.enabled === !0 && t.length >= 2,
      dailyFree: Qo(e.dailyFree, 0, 5, 1),
      perReferral: Qo(e.perReferral, 0, 5, 1),
      maxExtraPerDay: Qo(e.maxExtraPerDay, 0, 20, 3),
      prizes: t
    };
  }
  async function cd() {
    let e = await kt.doc("settings/wheel").get();
    return id(e.exists ? e.data() : {});
  }
  async function dd(e) {
    let t = await kt.collection("referrals").where("referrerUid", "==", e).count().get();
    return mt(t.data().count);
  }
  function er(e, t, a, n) {
    let s = rd(n), o = t.day === s, r = o ? mt(t.freeUsed) : 0, i = o ? mt(t.extraToday) : 0, d = Math.max(0, e.dailyFree - r), c = Math.max(0, a * e.perReferral - mt(t.extraUsed)), u = Math.min(c, Math.max(0, e.maxExtraPerDay - i));
    return { today: s, same: o, freeUsed: r, extraToday: i, freeLeft: d, extraLeft: u, spinsLeft: d + u };
  }
  function Om(e) {
    let t = e.reduce((r, i) => r + i.weight, 0), a = globalThis.crypto && globalThis.crypto.getRandomValues ? globalThis.crypto : Se("node:crypto").webcrypto, n = new Uint32Array(1), s = Math.floor(4294967296 / t) * t, o;
    do
      a.getRandomValues(n), o = n[0];
    while (o >= s);
    o = o % t + 1;
    for (let r = 0; r < e.length; r++)
      if (o -= e[r].weight, o <= 0) return r;
    return e.length - 1;
  }
  pn.wheelState = As({ region: ks }, async (e) => {
    let t = ke.authUid(e), [a, n, s] = await Promise.all([cd(), kt.doc(`users/${t}/private/wheel`).get(), dd(t)]), o = er(a, n.exists ? n.data() : {}, s, Date.now());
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
  pn.wheelSpin = As({ region: ks }, async (e) => {
    await qt().requireFeature("wheel");
    let t = ke.requireVerified(e), [a, n] = await Promise.all([dd(t), cd()]), s = null;
    return await kt.runTransaction(async (o) => {
      let r = Date.now(), [i, d] = await Promise.all([o.get(kt.doc(`users/${t}`)), o.get(kt.doc(`users/${t}/private/wheel`))]);
      if (!n.enabled) throw new fn("failed-precondition", "\u09B2\u09BE\u0995\u09BF \u099A\u09BE\u0995\u09BE \u098F\u0996\u09A8 \u09AC\u09A8\u09CD\u09A7 \u0986\u099B\u09C7\u0964");
      ke.assertActive(i.data());
      let c = i.data().rg && i.data().rg.excludedUntil;
      if ((c && c.toMillis ? c.toMillis() : mt(c)) > r) throw new fn("failed-precondition", "\u0986\u09AA\u09A8\u09BF \u09AC\u09BF\u09B0\u09A4\u09BF\u09A4\u09C7 \u0986\u099B\u09C7\u09A8, \u098F\u0996\u09A8 \u099A\u09BE\u0995\u09BE \u0998\u09CB\u09B0\u09BE\u09A8\u09CB \u09AF\u09BE\u09AC\u09C7 \u09A8\u09BE\u0964");
      let m = d.exists ? d.data() : {}, l = er(n, m, a, r);
      if (l.spinsLeft <= 0) throw new fn("failed-precondition", "\u0986\u099C\u0995\u09C7\u09B0 \u09B8\u09CD\u09AA\u09BF\u09A8 \u09B6\u09C7\u09B7\u0964 \u0995\u09BE\u09B2 \u0986\u09AC\u09BE\u09B0 \u0986\u09B8\u09C1\u09A8, \u09AC\u09BE \u09AC\u09A8\u09CD\u09A7\u09C1 \u0986\u09A8\u09B2\u09C7 \u09AC\u09BE\u09A1\u09BC\u09A4\u09BF \u09B8\u09CD\u09AA\u09BF\u09A8 \u09AA\u09BE\u09AC\u09C7\u09A8\u0964");
      let f = l.freeLeft > 0, p = Om(n.prizes), h = n.prizes[p], w = ke.round2(h.amount);
      w > 0 && (ke.applyDelta(o, i.ref, { main: w }), ke.ledger(o, { uid: t, type: "bonus", direction: "in", amount: w, bucket: "main", note: "\u09B2\u09BE\u0995\u09BF \u099A\u09BE\u0995\u09BE", ref: "wheel" }), ke.bumpStats(o, { bonusPaid: w, wheelPaid: w })), ke.bumpStats(o, { wheelSpins: 1 });
      let y = [{ at: r, amount: w, label: h.label }].concat(Array.isArray(m.history) ? m.history : []).slice(0, 10);
      o.set(d.ref, {
        day: l.today,
        freeUsed: l.freeUsed + (f ? 1 : 0),
        extraToday: l.extraToday + (f ? 0 : 1),
        extraUsed: mt(m.extraUsed) + (f ? 0 : 1),
        spins: mt(m.spins) + 1,
        won: ke.round2(mt(m.won) + w),
        history: y,
        updatedAt: r
      }, { merge: !0 }), s = { index: p, amount: w, label: h.label, spinsLeft: l.spinsLeft - 1, usedFree: f };
    }), { ok: !0, ...s };
  });
  pn.profilePhotoSet = As({ region: ks }, async (e) => {
    let t = ke.authUid(e), a = (e.data || {}).key, n = ma().helpers, s = kt.doc(`users/${t}`), o = await s.get();
    if (!o.exists) throw new fn("not-found", "User profile not found.");
    let r = o.data().photoKey || "";
    if (a === "" || a === null)
      return await s.update({ photoKey: "", photoAt: Date.now() }), r && await n.deleteObject(r), { ok: !0, photoKey: "" };
    if (!n.safeKey(a) || !a.startsWith(`avatars/${t}/`)) throw ke.bad("Invalid picture.");
    let i = await n.headObject(a);
    if (!i.exists) throw new fn("failed-precondition", "\u099B\u09AC\u09BF \u0986\u09AA\u09B2\u09CB\u09A1 \u09AA\u09BE\u0993\u09AF\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF, \u0986\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09C1\u09A8\u0964");
    if (!["image/jpeg", "image/png", "image/webp"].includes(String(i.contentType).split(";")[0]) || i.size > n.AVATAR_MAX)
      throw await n.deleteObject(a), ke.bad("\u099B\u09AC\u09BF JPG/PNG/WEBP \u09B9\u09A4\u09C7 \u09B9\u09AC\u09C7, \u09EC\u09E6\u09E6 KB-\u098F\u09B0 \u0995\u09AE\u0964");
    return await s.update({ photoKey: a, photoAt: Date.now() }), r && r !== a && await n.deleteObject(r), { ok: !0, photoKey: a };
  });
  ud.exports.__v43 = { cleanWheel: id, left: er, dayKey: rd };
});

// src/index.js
var Js = I((qe) => {
  "use strict";
  Object.assign(
    qe,
    fi(),
    Ci(),
    Mi(),
    Bi(),
    qi(),
    Hi(),
    Oo(),
    Cc(),
    Uc(),
    xc(),
    qc(),
    ma(),
    zc(),
    Ws(),
    zo(),
    ps(),
    $t(),
    Ua(),
    Bs(),
    ld()
  );
  delete qe.ensureUserDoc;
  delete qe.LOBBY;
  delete qe.forceLogoutOne;
  delete qe.helpers;
  delete qe.__net;
  delete qe.__archive;
  delete qe.__books;
  delete qe.__ctl;
  delete qe.__tga;
  delete qe.__faq;
  delete qe.__v43;
});

// supa/handler.js
var gd = I((Bf, wd) => {
  "use strict";
  var Y = St(), { HttpsError: ar } = Z(), Um = {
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
  }, Pm = (e) => String(e).toUpperCase().replace(/-/g, "_"), Lm = null, $a = () => Lm ||= Js();
  function md(e) {
    return {
      "access-control-allow-origin": Y.env.ALLOWED_ORIGIN || "*",
      "access-control-allow-headers": "authorization, apikey, content-type, x-client-info, x-supabase-api-version",
      "access-control-allow-methods": "POST, GET, OPTIONS",
      "access-control-max-age": "86400",
      vary: "origin",
      ...e
    };
  }
  var Ge = (e, t, a) => ({ status: e, headers: md({ "content-type": "application/json", "cache-control": "no-store", ...a || {} }), body: JSON.stringify(t) }), Bm = (e) => e instanceof ar || e && e.name === "HttpsError" ? Ge(Um[e.code] || 500, { error: { status: Pm(e.code), code: e.code, message: e.message, details: e.details === void 0 ? null : e.details } }) : (console.error("unhandled", e && e.stack || e), Ge(500, { error: { status: "INTERNAL", code: "internal", message: "Something went wrong on the server. Please try again.", details: null } }));
  function xm(e) {
    try {
      let t = String(e).split(".");
      return t.length !== 3 ? {} : JSON.parse(Buffer.from(t[1].replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8")) || {};
    } catch {
      return {};
    }
  }
  var _s = Y.tokenCache = /* @__PURE__ */ new Map();
  Y.checkToken = (e) => fd(e);
  async function fd(e) {
    if (Y.verifyToken) return Y.verifyToken(e);
    let t = _s.get(e);
    if (t && t.exp > Date.now()) return t.user;
    let a = String(Y.env.SUPABASE_URL || "").replace(/\/$/, "") + "/auth/v1/user", n = await Y.fetch(a, { headers: { apikey: Y.env.SUPABASE_ANON_KEY || Y.env.SUPABASE_SERVICE_ROLE_KEY || "", authorization: "Bearer " + e } });
    if (!n.ok) return null;
    let s = await n.json();
    if (!s || !s.id) return null;
    let o = xm(e), r = {
      uid: s.id,
      email: s.email || "",
      confirmed: !!s.email_confirmed_at,
      app: s.app_metadata || {},
      lastSignIn: s.last_sign_in_at,
      sid: o.session_id || "",
      amr: Array.isArray(o.amr) ? o.amr.map((i) => i && i.method || String(i)) : [],
      iat: Number(o.iat) || 0
    };
    return _s.set(e, { user: r, exp: Date.now() + (Number(Y.env.TOKEN_CACHE_MS) >= 0 && Y.env.TOKEN_CACHE_MS !== void 0 && Y.env.TOKEN_CACHE_MS !== "" ? Number(Y.env.TOKEN_CACHE_MS) : 3e3) }), _s.size > 500 && _s.clear(), r;
  }
  var jm = (e) => e && {
    uid: e.uid,
    token: { uid: e.uid, email: e.email, email_verified: e.confirmed || !Y.requireVerified(), admin: e.app.admin === !0, role: e.app.role || null, lim: Array.isArray(e.app.lim) ? e.app.lim : null, session_id: e.sid || "", amr: e.amr || [], iat: e.iat || 0, auth_time: e.lastSignIn ? Math.floor(Date.parse(e.lastSignIn) / 1e3) : void 0 }
  }, Ss = (e) => e == null ? Buffer.alloc(0) : Buffer.from(e), pd = (e) => {
    let t = {};
    for (let [a, n] of Object.entries(e || {})) t[String(a).toLowerCase()] = n;
    return t;
  }, tr = (e, t) => {
    if (e = String(e || ""), t = String(t || ""), !e || !t || e.length !== t.length) return !1;
    let a = 0;
    for (let n = 0; n < e.length; n++) a |= e.charCodeAt(n) ^ t.charCodeAt(n);
    return a === 0;
  }, Ts = Y.rateLimit = Y.rateLimit || /* @__PURE__ */ new Map(), qm = /* @__PURE__ */ new Set(["submitDeposit", "depositPick", "requestWithdraw", "supportSend", "claimBonus", "claimCheckin", "completeRegistration", "wdCardChange", "buyLotteryTickets", "claimRefMilestone", "myOldHistory", "revokeMySessions", "adEvent", "staffCodeVerify"]);
  function Gm(e, t) {
    let a = qm.has(t), n = Number(a ? Y.env.RATE_STRICT || 40 : Y.env.RATE_ALL || 900);
    if (!(n > 0) || !e) return !1;
    let s = Date.now(), o = e + "|" + (a ? t : "*"), r = Ts.get(o);
    return (!r || s - r.t > 6e4) && (r = { t: s, n: 0 }, Ts.set(o, r)), Ts.size > 2e4 && Ts.clear(), ++r.n > n ? (r.n === n + 1 && console.warn("rate-limited", o), !0) : !1;
  }
  async function Hm(e) {
    let t = pd(e.headers), a = String(e.method || "GET").toUpperCase();
    if (a === "OPTIONS") return { status: 204, headers: md(), body: "" };
    let s = new URL(e.url, "http://x").pathname, o = s.indexOf("/api/");
    o >= 0 ? s = s.slice(o + 4) : s.endsWith("/api") && (s = "/"), s = s.replace(/\/+$/, "") || "/";
    try {
      if (s === "/health") return Ge(200, { ok: !0, time: Date.now() });
      if (s === "/agw" || s.startsWith("/agw/")) {
        let p = $a().agCallback, h = { status: 200, headers: {}, body: "" }, w = { status(y) {
          return h.status = y, w;
        }, set(y) {
          return Object.assign(h.headers, y), w;
        }, send(y) {
          return h.body = y, w;
        } };
        return await p({ method: a, path: s, url: s, headers: t, rawBody: Ss(e.body), ip: t["x-forwarded-for"] ? String(t["x-forwarded-for"]).split(",")[0].trim() : "" }, w), { status: h.status, headers: { "cache-control": "no-store", ...h.headers }, body: typeof h.body == "string" ? h.body : JSON.stringify(h.body) };
      }
      if (s === "/tg") {
        if (!Y.env.TELEGRAM_WEBHOOK_SECRET || !tr(t["x-telegram-bot-api-secret-token"], Y.env.TELEGRAM_WEBHOOK_SECRET)) return Ge(401, { ok: !1 });
        let p = null;
        try {
          p = JSON.parse(Ss(e.body).toString("utf8") || "{}");
        } catch {
          p = null;
        }
        try {
          await $a().telegramHook(p);
        } catch {
        }
        return Ge(200, { ok: !0 });
      }
      if (s === "/tgadmin") {
        if (!Y.env.TELEGRAM_ADMIN_WEBHOOK_SECRET || !tr(t["x-telegram-bot-api-secret-token"], Y.env.TELEGRAM_ADMIN_WEBHOOK_SECRET)) return Ge(401, { ok: !1 });
        let p = null;
        try {
          p = JSON.parse(Ss(e.body).toString("utf8") || "{}");
        } catch {
          p = null;
        }
        try {
          await $a().tgadminHook(p);
        } catch (h) {
          console.error("tgadmin", h && h.message);
        }
        return Ge(200, { ok: !0 });
      }
      if (s.startsWith("/_cron/")) {
        if (!Y.env.CRON_SECRET || !tr(t["x-cron-secret"], Y.env.CRON_SECRET)) return Ge(401, { error: { code: "unauthenticated", message: "bad secret" } });
        let p = $a()[s.slice(7)];
        return !p || p.__kind !== "schedule" ? Ge(404, { error: { code: "not-found", message: "unknown job" } }) : (await p(), Ge(200, { ok: !0 }));
      }
      if (a !== "POST") return Ge(405, { error: { code: "invalid-argument", message: "POST only" } });
      let r = s.slice(1), i = $a()[r];
      if (!i || i.__kind !== "call") return Ge(404, { error: { status: "NOT_FOUND", code: "not-found", message: "Unknown function." } });
      let d = null, c = /^Bearer\s+(.+)$/i.exec(t.authorization || "");
      if (c) {
        let p = await fd(c[1]).catch(() => null);
        p && (d = jm(p));
      }
      let u = {}, m = Ss(e.body).toString("utf8");
      if (m)
        try {
          let p = JSON.parse(m);
          u = p && p.data !== void 0 ? p.data : p;
        } catch {
          throw new ar("invalid-argument", "Bad JSON.");
        }
      let l = t["x-forwarded-for"] ? String(t["x-forwarded-for"]).split(",")[0].trim() : t["cf-connecting-ip"] || "";
      if (d && Gm("u:" + d.uid, r)) throw new ar("resource-exhausted", "\u0985\u09A8\u09C7\u0995 \u09AC\u09C7\u09B6\u09BF \u0985\u09A8\u09C1\u09B0\u09CB\u09A7 \u2014 \u098F\u0995 \u09AE\u09BF\u09A8\u09BF\u099F \u09AA\u09B0\u09C7 \u0986\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09C1\u09A8\u0964");
      d && d.token.admin === !0 && await $a().__code.gate(d, r);
      let f = await i({ data: u, auth: d, fn: r, rawRequest: { headers: t, ip: l } });
      return Ge(200, { result: f === void 0 ? null : f });
    } catch (r) {
      return Bm(r);
    }
  }
  function hd(e) {
    let t = String(Y.env.ALLOWED_ORIGIN || "").split(",").map((n) => n.trim().replace(/\/+$/, "")).filter(Boolean);
    if (!t.length || t.includes("*")) return "*";
    let a = String(e || "").replace(/\/+$/, "");
    return t.includes(a) ? a : t[0];
  }
  async function Fm(e) {
    let t = await Hm(e), a = t.headers || (t.headers = {});
    return "access-control-allow-origin" in a && (a["access-control-allow-origin"] = hd(pd(e.headers).origin)), t;
  }
  wd.exports = { handle: Fm, pickOrigin: hd };
});

// supa/entry-deno.mjs
var bd = cr(St(), 1), Ad = cr(gd(), 1);
import Km from "npm:postgres@3.4.4";
var kd = {};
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
]) kd[e] = Deno.env.get(e) || "";
var nr = Deno.env.get("DB_URL") || Deno.env.get("SUPABASE_DB_URL"), yd = Deno.env.get("DB_PREPARE"), Wm = yd ? yd === "1" : !!nr && !/:6543(\/|$|\?)/.test(nr), zm = Km(nr, { max: 4, prepare: Wm, idle_timeout: 20, connect_timeout: 10, onnotice() {
} });
bd.default.configure({ sql: zm, env: kd });
Deno.serve(async (e) => {
  let t = {};
  e.headers.forEach((s, o) => {
    t[o] = s;
  });
  let a = e.method === "GET" || e.method === "HEAD" || e.method === "OPTIONS" ? void 0 : new Uint8Array(await e.arrayBuffer()), n = await (0, Ad.handle)({ method: e.method, url: e.url, headers: t, body: a });
  return new Response(n.status === 204 ? null : n.body, { status: n.status, headers: n.headers });
});
