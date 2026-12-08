"use strict";
// Shape checks for every piece of content the admin panel can save.
// Each function returns a cleaned copy or throws an Error with a short message.

const S = (v, max, req) => {
  if (v == null) v = "";
  if (typeof v !== "string") throw new Error("Text expected");
  v = v.trim();
  if (v.length > max) throw new Error("Text is too long (max " + max + " characters)");
  if (req && !v) throw new Error("A required field is empty");
  return v;
};
const A = (v, max, f) => {
  if (!Array.isArray(v)) throw new Error("List expected");
  if (v.length > max) throw new Error("Too many items (max " + max + ")");
  return v.map(f);
};
const O = v => { if (!v || typeof v !== "object" || Array.isArray(v)) throw new Error("Object expected"); return v; };
const IMG = v => {
  v = S(v, 200);
  if (v && !/^(\/media\/\d+|assets\/[\w.-]+)$/.test(v)) throw new Error("Unknown image");
  return v;
};
const USES = ["cc", "c", "cr", "co", "cor"];
const SERVICES = ["Not sure yet", "Organising", "Leasing and sales", "Consulting", "Management"];
const TIME = v => { v = S(v, 5, true); if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(v)) throw new Error("Time must look like 07:00"); return v; };

const building = r => {
  if (!Array.isArray(r) || r.length !== 6) throw new Error("Bad building row");
  const use = S(r[4], 4, true);
  if (!USES.includes(use)) throw new Error("Unknown building type");
  return [S(r[0], 120, true), S(r[1], 120), S(r[2], 160), S(r[3], 160), use, S(r[5], 30)];
};

const docs = {
  buildings: v => { O(v); return { current: A(v.current, 60, building), past: A(v.past, 120, building) }; },
  faq: v => A(v, 30, q => { O(q); return { q_en: S(q.q_en, 300, true), a_en: S(q.a_en, 2000, true), q_am: S(q.q_am, 300), a_am: S(q.a_am, 2000) }; }),
  contact: v => {
    O(v);
    const phones = A(v.phones, 6, p => { p = S(p, 30, true); if (!/^\+?[\d ]{7,20}$/.test(p)) throw new Error("Phone numbers may only contain digits, spaces and +"); return p; });
    if (!phones.length) throw new Error("At least one phone number is needed");
    const email = S(v.email, 120, true);
    if (!/^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i.test(email)) throw new Error("Email address is not valid");
    const whatsapp = S(v.whatsapp, 20, true).replace(/[\s+]/g, "");
    if (!/^\d{9,15}$/.test(whatsapp)) throw new Error("WhatsApp number must be digits with the country code, like 251911714355");
    const telegram = S(v.telegram, 40, true);
    if (!/^(\+\d{9,15}|[A-Za-z]\w{3,31})$/.test(telegram)) throw new Error("Telegram must be a +number or a username");
    const map = S(v.map, 400, true);
    if (!/^https:\/\/[^\s"<>]+$/.test(map)) throw new Error("Map link must start with https://");
    return { phones, email, whatsapp, telegram, map };
  },
  hours: v => {
    O(v);
    const days = A(v.days, 7, d => { O(d); return { closed: d.closed === true, open: TIME(d.open), close: TIME(d.close) }; });
    if (days.length !== 7) throw new Error("Seven days expected");
    days.forEach(d => { if (!d.closed && d.open >= d.close) throw new Error("Closing time must be after opening time"); });
    return { days };
  },
  gallery: v => {
    const g = A(v, 8, p => { O(p); return { src: IMG(S(p.src, 200, true)), pos: /^\d{1,3}% \d{1,3}%$/.test(p.pos || "") ? p.pos : "", cur: p.cur === true,
      name_en: S(p.name_en, 120, true), name_am: S(p.name_am, 120), loc_en: S(p.loc_en, 160), loc_am: S(p.loc_am, 160), alt_en: S(p.alt_en, 200), alt_am: S(p.alt_am, 200) }; });
    if (g.length < 2) throw new Error("The gallery needs at least two photos");
    return g;
  },
  testimonials: v => A(v, 20, t => { O(t); return { quote_en: S(t.quote_en, 800, true), quote_am: S(t.quote_am, 800), name_en: S(t.name_en, 120, true), name_am: S(t.name_am, 120), role_en: S(t.role_en, 160), role_am: S(t.role_am, 160), show: t.show === true }; }),
  spaces: v => A(v, 60, s => { O(s); return { title_en: S(s.title_en, 140, true), title_am: S(s.title_am, 140), loc_en: S(s.loc_en, 160), loc_am: S(s.loc_am, 160),
    size: S(s.size, 40), floor: S(s.floor, 40), price_en: S(s.price_en, 80), price_am: S(s.price_am, 80), photo: IMG(s.photo), show: s.show === true }; }),
  texts: v => {
    O(v);
    const side = o => {
      const out = {};
      const keys = Object.keys(O(o || {}));
      if (keys.length > 600) throw new Error("Too many texts");
      for (const k of keys) { if (!/^[A-Za-z0-9_]{1,40}$/.test(k)) throw new Error("Bad text key"); const t = S(o[k], 3000); if (t) out[k] = t; }
      return out;
    };
    return { en: side(v.en), am: side(v.am) };
  }
};

const hasLink = t => /(https?:\/\/|www\.|\b[a-z0-9-]+\.(?:com|net|org|ru|xyz|io|info|biz|top|site|online)\b)/i.test(t.replace(/[^\s@]+@[^\s@]+\.[a-z]{2,}/gi, ""));
const enquiry = v => {
  O(v);
  const e = { name: S(v.name, 120, true), phone: S(v.phone, 30, true), building: S(v.building, 200), service: S(v.service, 40) || SERVICES[0], message: S(v.message, 3000), lang: v.lang === "am" ? "am" : "en" };
  if (!SERVICES.includes(e.service)) throw new Error("Unknown service");
  if (!/^[+\d][\d\s().-]{6,28}$/.test(e.phone)) throw new Error("Bad phone");
  if (hasLink(e.name + " " + e.building + " " + e.message)) throw new Error("Links are not allowed");
  return e;
};

module.exports = { docs, enquiry, S };
