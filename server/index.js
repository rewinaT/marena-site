"use strict";
// Marena website server: serves the public page with admin-managed content mixed in,
// and the admin panel with its API. If the database is unreachable the public page
// is still served with its built-in content.
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const zlib = require("node:zlib");
const { promisify } = require("node:util");
const { Pool } = require("pg");
const V = require("./validate");

const scrypt = promisify(crypto.scrypt);
const ROOT = path.join(__dirname, "..");
const PORT = +process.env.PORT || 3000;
const SETUP_CODE = process.env.SETUP_CODE || "";
const SESSION_DAYS = 14;
const PUBLIC_SITE = process.env.PUBLIC_SITE || "https://marenaproperties.net";
// pages that may read saved content and send enquiries and visit counts to this server
const PUBLIC_ORIGINS = new Set((process.env.PUBLIC_ORIGINS || "https://marenaproperties.net,https://www.marenaproperties.net").split(",").map(x => x.trim()).filter(Boolean));

/* ---------- database ---------- */
const pool = new Pool({
  // separate PG* settings are used when the host provides them (a password with special characters can break a URL)
  ...(process.env.PGHOST
    ? { host: process.env.PGHOST, port: +process.env.PGPORT || 5432, database: process.env.PGDATABASE, user: process.env.PGUSER, password: process.env.PGPASSWORD }
    : { connectionString: process.env.DATABASE_URL }),
  max: 4,
  connectionTimeoutMillis: 8000,
  ssl: process.env.PGSSLMODE === "require" ? { rejectUnauthorized: false } : undefined
});
pool.on("error", e => console.error("db pool:", e.message));
const q = (text, params) => pool.query(text, params);
const SCHEMA = `
create table if not exists content (key text primary key, value jsonb not null, updated_at timestamptz not null default now());
create table if not exists admin (id int primary key check (id = 1), username text not null, pass text not null, created_at timestamptz not null default now());
create table if not exists sessions (token text primary key, expires_at timestamptz not null);
create table if not exists enquiries (id serial primary key, created_at timestamptz not null default now(), name text not null, phone text not null,
  building text not null default '', service text not null default '', message text not null default '', lang text not null default 'en',
  status text not null default 'new', note text not null default '');
create table if not exists media (id serial primary key, mime text not null, bytes bytea not null, created_at timestamptz not null default now());
create table if not exists hits (day text not null, kind text not null, key text not null, n int not null default 0, primary key (day, kind, key));
create table if not exists visitors (day text not null, h text not null, primary key (day, h));
`;
let dbReady = false;
let cms = {};          // key -> value, mirrors the content table
let pages = {};        // cached rendered page buffers

async function initDb() {
  try {
    await q(SCHEMA);
    const r = await q("select key, value from content");
    cms = Object.fromEntries(r.rows.map(x => [x.key, x.value]));
    pages = {};
    dbReady = true;
    console.log("database ready,", r.rows.length, "content documents");
  } catch (e) {
    dbReady = false;
    console.error("database not ready:", e.message);
    setTimeout(initDb, 10000);
  }
}

/* ---------- small helpers ---------- */
class HttpError extends Error { constructor(status, message) { super(message); this.status = status; } }
const sha = s => crypto.createHash("sha256").update(s).digest("hex");
const today = () => new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10); // Addis Ababa date
const ipOf = req => String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || req.socket.remoteAddress || "?";
const safeEq = (a, b) => { const x = Buffer.from(sha(a)), y = Buffer.from(sha(b)); return crypto.timingSafeEqual(x, y); };

// sliding-window rate limits kept in memory
const windows = new Map();
function limited(key, max, ms) {
  const now = Date.now(), list = (windows.get(key) || []).filter(t => now - t < ms);
  if (list.length >= max) { windows.set(key, list); return true; }
  list.push(now); windows.set(key, list); return false;
}
setInterval(() => { const now = Date.now(); for (const [k, l] of windows) if (!l.length || now - l[l.length - 1] > 864e5) windows.delete(k); }, 600000).unref();

function readJson(req, max) {
  return new Promise((resolve, reject) => {
    let n = 0; const parts = [];
    req.on("data", c => { n += c.length; if (n > max) { reject(new HttpError(413, "Too large")); req.destroy(); } else parts.push(c); });
    req.on("end", () => { try { resolve(parts.length ? JSON.parse(Buffer.concat(parts).toString("utf8")) : {}); } catch (e) { reject(new HttpError(400, "Bad request")); } });
    req.on("error", reject);
  });
}
// this address is the admin side: keep all of it out of search engines
const BASE_HEADERS = { "X-Content-Type-Options": "nosniff", "Referrer-Policy": "strict-origin-when-cross-origin", "X-Robots-Tag": "noindex, nofollow" };
function send(res, status, body, headers) {
  res.writeHead(status, { ...BASE_HEADERS, ...headers });
  res.end(body);
}
const json = (res, status, obj, headers) => send(res, status, JSON.stringify(obj), { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers });

/* ---------- passwords and sessions ---------- */
async function hashPassword(pw) {
  const salt = crypto.randomBytes(16);
  const key = await scrypt(pw, salt, 64);
  return salt.toString("hex") + ":" + key.toString("hex");
}
async function checkPassword(pw, stored) {
  const [s, k] = String(stored).split(":");
  if (!s || !k) return false;
  const key = await scrypt(pw, Buffer.from(s, "hex"), 64);
  return crypto.timingSafeEqual(key, Buffer.from(k, "hex"));
}
const cookieOf = req => { const m = /(?:^|;\s*)sid=([A-Za-z0-9_-]{20,})/.exec(req.headers.cookie || ""); return m ? m[1] : ""; };
const isLocal = req => /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host || "");
const sessionCookie = (req, token, age) => "sid=" + token + "; Path=/; HttpOnly; SameSite=Strict; Max-Age=" + age + (isLocal(req) ? "" : "; Secure");
async function startSession(req) {
  const token = crypto.randomBytes(32).toString("base64url");
  await q("insert into sessions (token, expires_at) values ($1, now() + ($2 || ' days')::interval)", [sha(token), String(SESSION_DAYS)]);
  return sessionCookie(req, token, SESSION_DAYS * 86400);
}
async function authed(req) {
  const t = cookieOf(req);
  if (!t || !dbReady) return false;
  const r = await q("select 1 from sessions where token = $1 and expires_at > now()", [sha(t)]);
  return r.rows.length > 0;
}
const checkNewPassword = pw => { if (typeof pw !== "string" || pw.length < 10 || pw.length > 200) throw new HttpError(400, "Password must be at least 10 characters"); };

/* ---------- public page ---------- */
const TEMPLATE = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const MARK = "<script>\n(async function () {";
if (!TEMPLATE.includes(MARK)) console.error("index.html: content marker not found, admin content will not show");
function page(enc) {
  if (!pages.html) {
    const data = JSON.stringify(cms).replace(/</g, "\\u003c").replace(/[\u2028\u2029]/g, c => "\\u" + c.charCodeAt(0).toString(16));
    const html = dbReady && Object.keys(cms).length ? TEMPLATE.replace(MARK, () => "<script>window.__CMS = " + data + ";</script>\n" + MARK) : TEMPLATE;
    pages = { html: Buffer.from(html, "utf8") };
    pages.gz = zlib.gzipSync(pages.html);
  }
  return enc ? pages.gz : pages.html;
}
const MIME = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".png": "image/png", ".jpg": "image/jpeg",
  ".webp": "image/webp", ".ico": "image/x-icon", ".txt": "text/plain; charset=utf-8", ".xml": "application/xml; charset=utf-8", ".svg": "image/svg+xml" };
const ROOT_FILES = new Set(["favicon.ico"]);
function staticFile(res, dir, name, cache) {
  if (!/^[\w.-]+$/.test(name) || name.startsWith(".")) return false;
  const file = path.join(ROOT, dir, name);
  let data;
  try { data = fs.readFileSync(file); } catch (e) { return false; }
  send(res, 200, data, { "Content-Type": MIME[path.extname(name).toLowerCase()] || "application/octet-stream", "Cache-Control": cache });
  return true;
}
const ADMIN_HEADERS = {
  "Cache-Control": "no-store",
  "X-Frame-Options": "DENY",
  "Content-Security-Policy": "default-src 'self'; img-src 'self' data: blob:; style-src 'self'; script-src 'self'; frame-src 'self'; base-uri 'none'; form-action 'self'"
};

/* ---------- visit counting (no cookies, no addresses kept) ---------- */
let salt = { day: "", v: "" };
const CLICKS = new Set(["whatsapp", "telegram", "phone", "email", "directions", "ask_service", "ask_space", "form_sent", "lang_am", "lang_en"]);
const bump = (day, kind, key) => q("insert into hits (day, kind, key, n) values ($1, $2, $3, 1) on conflict (day, kind, key) do update set n = hits.n + 1", [day, kind, key]);
async function hit(req, b) {
  const ua = String(req.headers["user-agent"] || "");
  if (!ua || /bot|crawl|spider|slurp|preview|monitor|headless|curl|wget|python|http-client/i.test(ua)) return;
  const day = today(), ip = ipOf(req);
  if (limited("hit:" + ip, 60, 60000)) return;
  if (b.t === "click") { if (CLICKS.has(b.k)) await bump(day, "click", b.k); return; }
  if (b.t !== "view") return;
  if (salt.day !== day) { salt = { day, v: crypto.randomBytes(16).toString("hex") }; q("delete from visitors where day < $1", [day]).catch(() => {}); }
  await bump(day, "view", "all");
  await bump(day, "lang", b.lang === "am" ? "am" : "en");
  const r = await q("insert into visitors (day, h) values ($1, $2) on conflict do nothing", [day, sha(salt.v + ip + ua).slice(0, 24)]);
  if (r.rowCount) {
    await bump(day, "uniq", "all");
    let ref = "direct";
    try { const h = new URL(String(b.ref)).hostname.replace(/^www\./, ""); if (h && !h.endsWith(new URL(PUBLIC_SITE).hostname) && h !== String(req.headers.host || "")) ref = h.slice(0, 80); } catch (e) {}
    await bump(day, "ref", ref);
  }
}

/* ---------- media ---------- */
function sniff(buf) {
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf.length > 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (buf.length > 12 && buf.toString("latin1", 0, 4) === "RIFF" && buf.toString("latin1", 8, 12) === "WEBP") return "image/webp";
  return "";
}
// forget uploaded photos that no saved content uses any more
async function sweepMedia() {
  const used = [...JSON.stringify(cms).matchAll(/\/media\/(\d+)/g)].map(m => +m[1]);
  await q("delete from media where created_at < now() - interval '1 day' and not (id = any($1::int[]))", [used]);
}

/* ---------- API ---------- */
async function api(req, res, url) {
  const p = url.pathname, m = req.method;

  // the public website lives on another address and may call these three
  if (p === "/api/hit" || p === "/api/enquiry" || p === "/api/public/content") {
    const o = req.headers.origin;
    if (o && PUBLIC_ORIGINS.has(o)) { res.setHeader("Access-Control-Allow-Origin", o); res.setHeader("Vary", "Origin"); }
    if (m === "OPTIONS") return send(res, 204, "", { "Access-Control-Allow-Methods": "GET, POST", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400" });
  }
  if (p === "/api/public/content" && m === "GET") {
    return send(res, 200, JSON.stringify(dbReady ? cms : {}), { "Content-Type": "application/json; charset=utf-8", "Cache-Control": dbReady ? "public, max-age=60" : "no-store" });
  }
  if (p === "/api/hit" && m === "POST") {
    const b = await readJson(req, 2000).catch(() => null);
    if (b && dbReady) hit(req, b).catch(e => console.error("hit:", e.message));
    return send(res, 204, "");
  }
  if (p === "/api/enquiry" && m === "POST") {
    const b = await readJson(req, 20000);
    if (b.botcheck) return json(res, 200, { ok: true });
    let e;
    try { e = V.enquiry(b); } catch (err) { throw new HttpError(400, err.message); }
    if (!dbReady) throw new HttpError(503, "Try again later");
    if (limited("enq:" + ipOf(req), 5, 3600e3) || limited("enq:all", 300, 864e5)) throw new HttpError(429, "Too many requests");
    await q("insert into enquiries (name, phone, building, service, message, lang) values ($1, $2, $3, $4, $5, $6)", [e.name, e.phone, e.building, e.service, e.message, e.lang]);
    return json(res, 200, { ok: true });
  }
  if (!p.startsWith("/api/admin/")) throw new HttpError(404, "Not found");
  if (!dbReady) throw new HttpError(503, "The database is not available right now. Try again in a minute.");

  // every change must come from the admin page itself
  if (m !== "GET") {
    if (req.headers["x-admin"] !== "1") throw new HttpError(403, "Forbidden");
    const o = req.headers.origin;
    if (o) {
      let oh = ""; try { oh = new URL(o).host; } catch (e) {}
      if (oh !== req.headers.host && oh !== req.headers["x-forwarded-host"]) throw new HttpError(403, "Forbidden");
    }
  }
  const a = p.slice("/api/admin/".length);
  const ip = ipOf(req);

  if (a === "state" && m === "GET") {
    const has = (await q("select username from admin where id = 1")).rows[0];
    const ok = has ? await authed(req) : false;
    return json(res, 200, { needsSetup: !has, setupOpen: !has && !!SETUP_CODE, authed: ok, username: ok ? has.username : "", site: PUBLIC_SITE });
  }
  if (a === "setup" && m === "POST") {
    if (limited("setup:" + ip, 5, 900000) || limited("setup:all", 30, 900000)) throw new HttpError(429, "Too many attempts. Wait 15 minutes.");
    const b = await readJson(req, 4000);
    if (!SETUP_CODE || typeof b.code !== "string" || !safeEq(b.code.trim(), SETUP_CODE)) throw new HttpError(403, "The setup code is not correct");
    let username;
    try { username = V.S(b.username, 60, true); } catch (e) { throw new HttpError(400, "Choose a user name"); }
    checkNewPassword(b.password);
    if ((await q("select 1 from admin where id = 1")).rows.length) throw new HttpError(409, "The admin account already exists");
    const r = await q("insert into admin (id, username, pass) values (1, $1, $2) on conflict (id) do nothing", [username, await hashPassword(b.password)]);
    if (!r.rowCount) throw new HttpError(409, "The admin account already exists");
    return json(res, 200, { ok: true }, { "Set-Cookie": await startSession(req) });
  }
  if (a === "login" && m === "POST") {
    if (limited("login:" + ip, 6, 900000) || limited("login:all", 40, 900000)) throw new HttpError(429, "Too many attempts. Wait 15 minutes.");
    const b = await readJson(req, 4000);
    const row = (await q("select username, pass from admin where id = 1")).rows[0];
    const good = row && typeof b.password === "string" && typeof b.username === "string" && b.password.length <= 200 &&
      (await checkPassword(b.password, row.pass)) && b.username.trim().toLowerCase() === row.username.toLowerCase();
    if (!good) throw new HttpError(401, "User name or password is not correct");
    await q("delete from sessions where expires_at < now()");
    return json(res, 200, { ok: true }, { "Set-Cookie": await startSession(req) });
  }

  if (!(await authed(req))) throw new HttpError(401, "Please sign in");

  if (a === "logout" && m === "POST") {
    await q("delete from sessions where token = $1", [sha(cookieOf(req))]);
    return json(res, 200, { ok: true }, { "Set-Cookie": sessionCookie(req, "x", 0) });
  }
  if (a === "password" && m === "POST") {
    const b = await readJson(req, 4000);
    const row = (await q("select pass from admin where id = 1")).rows[0];
    if (limited("pw:" + ip, 6, 900000) || typeof b.current !== "string" || !(await checkPassword(b.current, row.pass))) throw new HttpError(403, "Current password is not correct");
    checkNewPassword(b.password);
    await q("update admin set pass = $1 where id = 1", [await hashPassword(b.password)]);
    await q("delete from sessions where token <> $1", [sha(cookieOf(req))]); // sign out everywhere else
    return json(res, 200, { ok: true });
  }
  if (a === "content" && m === "GET") return json(res, 200, cms);
  if (a.startsWith("content/")) {
    const key = a.slice(8);
    if (!Object.prototype.hasOwnProperty.call(V.docs, key)) throw new HttpError(404, "Unknown content");
    if (m === "PUT") {
      let value;
      try { value = V.docs[key](await readJson(req, 400000)); } catch (e) { if (e instanceof HttpError) throw e; throw new HttpError(400, e.message); }
      await q("insert into content (key, value) values ($1, $2::jsonb) on conflict (key) do update set value = excluded.value, updated_at = now()", [key, JSON.stringify(value)]);
      cms[key] = value; pages = {};
      sweepMedia().catch(e => console.error("sweep:", e.message));
      return json(res, 200, { ok: true, value });
    }
    if (m === "DELETE") {
      await q("delete from content where key = $1", [key]);
      delete cms[key]; pages = {};
      return json(res, 200, { ok: true });
    }
  }
  if (a === "enquiries" && m === "GET") {
    const r = await q("select id, created_at, name, phone, building, service, message, lang, status, note from enquiries order by id desc limit 500");
    return json(res, 200, r.rows);
  }
  const em = /^enquiries\/(\d+)$/.exec(a);
  if (em && m === "PATCH") {
    const b = await readJson(req, 8000);
    if (!["new", "contacted", "closed"].includes(b.status)) throw new HttpError(400, "Bad status");
    let note; try { note = V.S(b.note, 2000); } catch (e) { throw new HttpError(400, e.message); }
    await q("update enquiries set status = $1, note = $2 where id = $3", [b.status, note, +em[1]]);
    return json(res, 200, { ok: true });
  }
  if (em && m === "DELETE") {
    await q("delete from enquiries where id = $1", [+em[1]]);
    return json(res, 200, { ok: true });
  }
  if (a === "media" && m === "POST") {
    const b = await readJson(req, 7000000);
    const buf = Buffer.from(String(b.data || ""), "base64");
    const mime = sniff(buf);
    if (!mime) throw new HttpError(400, "Only JPEG, PNG or WebP photos can be uploaded");
    if (buf.length > 4500000) throw new HttpError(413, "Photo is too large");
    const r = await q("insert into media (mime, bytes) values ($1, $2) returning id", [mime, buf]);
    return json(res, 200, { url: "/media/" + r.rows[0].id });
  }
  if (a === "stats" && m === "GET") {
    const from = new Date(Date.now() + 3 * 3600e3 - 89 * 864e5).toISOString().slice(0, 10);
    const r = await q("select day, kind, key, n from hits where day >= $1 order by day", [from]);
    const e = await q("select status, count(*)::int as n from enquiries group by status");
    return json(res, 200, { today: today(), hits: r.rows, enquiries: e.rows });
  }
  throw new HttpError(404, "Not found");
}

/* ---------- request router ---------- */
async function handle(req, res) {
  const url = new URL(req.url, "http://x");
  const p = url.pathname;
  if (p.startsWith("/api/")) return api(req, res, url);
  if (req.method !== "GET" && req.method !== "HEAD") throw new HttpError(405, "Method not allowed");

  if (p === "/" || p === "/index.html") {
    const gz = /\bgzip\b/.test(String(req.headers["accept-encoding"] || ""));
    return send(res, 200, page(gz), { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache", "Vary": "Accept-Encoding", "X-Frame-Options": "SAMEORIGIN", ...(gz ? { "Content-Encoding": "gzip" } : {}) });
  }
  if (p === "/admin") return send(res, 302, "", { Location: "/admin/" });
  if (p === "/admin/") { res.writeHead(200, { ...BASE_HEADERS, ...ADMIN_HEADERS, "Content-Type": MIME[".html"] }); return res.end(fs.readFileSync(path.join(ROOT, "admin", "index.html"))); }
  if (p.startsWith("/admin/")) { if (staticFile(res, "admin", p.slice(7), "no-cache")) return; throw new HttpError(404, "Not found"); }
  if (p.startsWith("/assets/")) { if (staticFile(res, "assets", p.slice(8), "public, max-age=604800")) return; throw new HttpError(404, "Not found"); }
  if (ROOT_FILES.has(p.slice(1))) { if (staticFile(res, "", p.slice(1), "public, max-age=3600")) return; }
  if (p === "/robots.txt") return send(res, 200, "User-agent: *\nDisallow: /\n", { "Content-Type": MIME[".txt"] });
  if (p === "/healthz") return json(res, 200, { ok: true, db: dbReady });
  const mm = /^\/media\/(\d{1,9})$/.exec(p);
  if (mm && dbReady) {
    const r = await q("select mime, bytes from media where id = $1", [+mm[1]]);
    if (r.rows[0]) return send(res, 200, r.rows[0].bytes, { "Content-Type": r.rows[0].mime, "Cache-Control": "public, max-age=31536000, immutable" });
  }
  let notFound = "Not found";
  try { notFound = fs.readFileSync(path.join(ROOT, "404.html")); } catch (e) {}
  send(res, 404, notFound, { "Content-Type": MIME[".html"] });
}

const server = http.createServer((req, res) => {
  handle(req, res).catch(e => {
    if (res.headersSent) return res.end();
    if (e instanceof HttpError) return json(res, e.status, { error: e.message });
    console.error(req.method, req.url, e);
    json(res, 500, { error: "Something went wrong" });
  });
});
server.requestTimeout = 30000;
if (require.main === module) {
  initDb();
  server.listen(PORT, () => console.log("listening on", PORT));
}
module.exports = { server, initDb, pool };
