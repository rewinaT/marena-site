"use strict";
/* Marena admin panel. Plain JavaScript, no libraries. All text put on screen goes through textContent. */

/* ---------- labels in both languages ---------- */
const T = {
  en: {
    signin: "Sign in", signin_sub: "Marena website admin", user: "User name", pass: "Password", setup_t: "Create the admin account",
    setup_sub: "This is done once. Choose your own user name and password.", setup_code: "Setup code", pass2: "Repeat password", create: "Create account",
    setup_closed: "The admin account has not been created yet and setup is switched off on the server.", pw_rule: "At least 10 characters.", pw_mismatch: "The two passwords are not the same.",
    n_dash: "Overview", n_enq: "Enquiries", n_bld: "Buildings", n_spaces: "Available spaces", n_tm: "Testimonials", n_faq: "FAQ", n_gal: "Gallery photos", n_contact: "Contact and hours", n_text: "Page text", n_acc: "Account",
    view_site: "Open the website", preview: "Preview with latest changes", signout: "Sign out", save: "Save", saved: "Saved. Visitors see it within a few minutes.", restore: "Restore original", restore_q: "Go back to the original built-in content for this section? Your saved changes here will be removed.",
    restored: "Original content restored.", add: "Add", remove: "Remove", up: "Move up", down: "Move down", remove_q: "Remove this item?", english: "English", amharic: "Amharic", loading: "Loading…",
    no_defaults: "The current website content could not be read, so this editor starts empty.",
    d_help: "Visits are counted without cookies and without storing who the visitor is.", d_today: "Visits today", d_7: "Visits, last 7 days", d_30: "Visits, last 30 days", d_u30: "Visitors, last 30 days", d_new: "New enquiries",
    d_chart: "Visits per day, last 30 days", d_clicks: "What visitors clicked (30 days)", d_lang: "Language used (30 days)", d_ref: "Where visitors came from (30 days)", d_none: "Nothing recorded yet.",
    c_whatsapp: "WhatsApp", c_telegram: "Telegram", c_phone: "Phone call", c_email: "Email", c_directions: "Get directions", c_ask_service: "Ask about a service", c_ask_space: "Ask about a space", c_form_sent: "Form sent", c_lang_am: "Switched to Amharic", c_lang_en: "Switched to English", direct: "Direct or unknown",
    e_help: "Every request sent from the website form is kept here. The email notification still arrives as before.", e_all: "All", e_new: "New", e_contacted: "Contacted", e_closed: "Closed", e_none: "No enquiries here.",
    e_note: "Your note", e_del_q: "Delete this enquiry for good? This cannot be undone.", e_building: "Building", e_service: "Service", e_wa: "WhatsApp", e_call: "Call", delete: "Delete",
    b_help: "These lists appear on the website under Clients. The order here is the order on the page.", b_cur: "Currently serving", b_past: "Previously served", b_name: "Building name", b_loc: "Location", b_type: "Building type", b_floors: "Floors (for example B+G+8)",
    s_help: "Vacant shops and offices you want to advertise. The section only appears on the website when at least one space is shown.", s_title: "Title", s_size: "Size (for example 45 m²)", s_floor: "Floor", s_price: "Price text (optional)", s_photo: "Photo (optional)", s_show: "Show on the website",
    t_help: "The section only appears on the website when at least one testimonial is shown.", t_warn: "Only add real words from real clients who agreed to be quoted.", t_quote: "What they said", t_name: "Name", t_role: "Role and building",
    f_help: "Questions and answers shown on the website, in this order.", f_q: "Question", f_a: "Answer",
    g_help: "The photo panels in the Clients section. Use two to eight photos. Use only photos you have the right to publish.", g_photo: "Photo", g_name: "Building name", g_alt: "Photo description (for screen readers)", g_cur: "Current client",
    choose: "Choose photo", uploading: "Uploading…", no_photo: "No photo", clear: "Clear",
    k_help: "Contact details used across the website, and the opening hours behind the Open now badge.", k_phones: "Phone numbers", k_phone: "Phone number", k_email: "Email", k_wa: "WhatsApp number (digits with country code)", k_tg: "Telegram (+number or username)", k_map: "Map link",
    k_hours: "Opening hours (Addis Ababa time)", k_closed: "Closed", k_open: "Opens", k_close: "Closes", k_hint: "The sentence visitors read (for example “Open 7:00 AM to 7:00 PM”) is edited under Page text: search for “Open”.",
    days: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    x_help: "Every heading and paragraph on the website, in both languages. Changed texts are marked. Empty a box and save to go back to the original.", x_search: "Search the text…", x_all: "All sections", x_count: "texts",
    a_help: "Change your password here.", a_cur: "Current password", a_new: "New password", a_change: "Change password", a_done: "Password changed.",
    sec_header: "Top menu", sec_hero: "Top of page", sec_about: "About", sec_services: "Services", sec_process: "How we work", sec_clients: "Clients", sec_faq: "FAQ", sec_contact: "Contact", sec_footer: "Footer", sec_other: "Other"
  },
  am: {
    signin: "ግባ", signin_sub: "የማሪና ድረ-ገጽ አስተዳደር", user: "የተጠቃሚ ስም", pass: "የይለፍ ቃል", setup_t: "የአስተዳዳሪ መለያ ይፍጠሩ",
    setup_sub: "ይህ አንድ ጊዜ ብቻ ይደረጋል። የራስዎን የተጠቃሚ ስምና የይለፍ ቃል ይምረጡ።", setup_code: "የማዋቀሪያ ኮድ", pass2: "የይለፍ ቃሉን ይድገሙ", create: "መለያ ፍጠር",
    setup_closed: "የአስተዳዳሪ መለያ ገና አልተፈጠረም፤ ማዋቀሪያውም በሰርቨሩ ላይ ተዘግቷል።", pw_rule: "ቢያንስ 10 ፊደላት።", pw_mismatch: "ሁለቱ የይለፍ ቃላት አይመሳሰሉም።",
    n_dash: "አጠቃላይ እይታ", n_enq: "ጥያቄዎች", n_bld: "ህንፃዎች", n_spaces: "ክፍት ቦታዎች", n_tm: "ምስክርነቶች", n_faq: "ጥያቄና መልስ", n_gal: "የፎቶ ማዕከል", n_contact: "አድራሻና የስራ ሰዓት", n_text: "የገጽ ጽሑፍ", n_acc: "መለያ",
    view_site: "ድረ-ገጹን ክፈት", preview: "ከአዳዲስ ለውጦች ጋር ቅድመ-እይታ", signout: "ውጣ", save: "አስቀምጥ", saved: "ተቀምጧል። ጎብኚዎች በጥቂት ደቂቃዎች ውስጥ ያዩታል።", restore: "የመጀመሪያውን መልስ", restore_q: "ለዚህ ክፍል ወደ መጀመሪያው ይዘት ይመለስ? እዚህ ያስቀመጧቸው ለውጦች ይወገዳሉ።",
    restored: "የመጀመሪያው ይዘት ተመልሷል።", add: "ጨምር", remove: "አስወግድ", up: "ወደ ላይ", down: "ወደ ታች", remove_q: "ይህ ይወገድ?", english: "እንግሊዝኛ", amharic: "አማርኛ", loading: "በመጫን ላይ…",
    no_defaults: "የአሁኑ የድረ-ገጽ ይዘት ሊነበብ አልቻለም፤ ስለዚህ ይህ ማስተካከያ ባዶ ሆኖ ይጀምራል።",
    d_help: "ጉብኝቶች የሚቆጠሩት ያለ ኩኪ እና የጎብኚውን ማንነት ሳይመዘግቡ ነው።", d_today: "የዛሬ ጉብኝቶች", d_7: "ጉብኝቶች፣ ባለፉት 7 ቀናት", d_30: "ጉብኝቶች፣ ባለፉት 30 ቀናት", d_u30: "ጎብኚዎች፣ ባለፉት 30 ቀናት", d_new: "አዲስ ጥያቄዎች",
    d_chart: "ዕለታዊ ጉብኝቶች፣ ባለፉት 30 ቀናት", d_clicks: "ጎብኚዎች የተጫኗቸው (30 ቀናት)", d_lang: "የተጠቀሙበት ቋንቋ (30 ቀናት)", d_ref: "ጎብኚዎች የመጡበት (30 ቀናት)", d_none: "እስካሁን የተመዘገበ የለም።",
    c_whatsapp: "ዋትስአፕ", c_telegram: "ቴሌግራም", c_phone: "የስልክ ጥሪ", c_email: "ኢሜይል", c_directions: "አቅጣጫ", c_ask_service: "ስለ አገልግሎት ጥያቄ", c_ask_space: "ስለ ቦታ ጥያቄ", c_form_sent: "የተላከ ቅጽ", c_lang_am: "ወደ አማርኛ ቀይረዋል", c_lang_en: "ወደ እንግሊዝኛ ቀይረዋል", direct: "በቀጥታ ወይም ያልታወቀ",
    e_help: "ከድረ-ገጹ ቅጽ የተላከ እያንዳንዱ ጥያቄ እዚህ ይቀመጣል። የኢሜይል ማሳወቂያው እንደበፊቱ ይደርሳል።", e_all: "ሁሉም", e_new: "አዲስ", e_contacted: "የተገናኙ", e_closed: "የተዘጉ", e_none: "እዚህ ምንም ጥያቄ የለም።",
    e_note: "የእርስዎ ማስታወሻ", e_del_q: "ይህ ጥያቄ ለዘለቄታው ይሰረዝ? መመለስ አይቻልም።", e_building: "ህንፃ", e_service: "አገልግሎት", e_wa: "ዋትስአፕ", e_call: "ደውል", delete: "ሰርዝ",
    b_help: "እነዚህ ዝርዝሮች በድረ-ገጹ ላይ በደንበኞች ክፍል ይታያሉ። እዚህ ያለው ቅደም ተከተል በገጹ ላይም ይሆናል።", b_cur: "አሁን የምናገለግላቸው", b_past: "ከዚህ በፊት ያገለገልናቸው", b_name: "የህንፃ ስም", b_loc: "አድራሻ", b_type: "የህንፃ ዓይነት", b_floors: "ወለሎች (ለምሳሌ B+G+8)",
    s_help: "ማስተዋወቅ የሚፈልጓቸው ክፍት ሱቆችና ቢሮዎች። ክፍሉ በድረ-ገጹ ላይ የሚታየው ቢያንስ አንድ ቦታ እንዲታይ ሲደረግ ብቻ ነው።", s_title: "ርዕስ", s_size: "ስፋት (ለምሳሌ 45 ሜ²)", s_floor: "ወለል", s_price: "የዋጋ ጽሑፍ (አማራጭ)", s_photo: "ፎቶ (አማራጭ)", s_show: "በድረ-ገጹ ላይ አሳይ",
    t_help: "ክፍሉ በድረ-ገጹ ላይ የሚታየው ቢያንስ አንድ ምስክርነት እንዲታይ ሲደረግ ብቻ ነው።", t_warn: "ለመጠቀስ የተስማሙ እውነተኛ ደንበኞች የተናገሩትን ብቻ ያስገቡ።", t_quote: "የተናገሩት", t_name: "ስም", t_role: "ኃላፊነትና ህንፃ",
    f_help: "በድረ-ገጹ ላይ የሚታዩ ጥያቄዎችና መልሶች፣ በዚህ ቅደም ተከተል።", f_q: "ጥያቄ", f_a: "መልስ",
    g_help: "በደንበኞች ክፍል ያሉ የፎቶ ፓነሎች። ከሁለት እስከ ስምንት ፎቶ ይጠቀሙ። ለማተም መብት ያለዎትን ፎቶ ብቻ ይጠቀሙ።", g_photo: "ፎቶ", g_name: "የህንፃ ስም", g_alt: "የፎቶ መግለጫ (ለስክሪን አንባቢ)", g_cur: "የአሁን ደንበኛ",
    choose: "ፎቶ ምረጥ", uploading: "በመጫን ላይ…", no_photo: "ፎቶ የለም", clear: "አጽዳ",
    k_help: "በድረ-ገጹ ሁሉ የሚጠቀሙ የአድራሻ መረጃዎች እና «አሁን ክፍት ነው» ምልክት የሚመሰረትበት የስራ ሰዓት።", k_phones: "ስልክ ቁጥሮች", k_phone: "ስልክ ቁጥር", k_email: "ኢሜይል", k_wa: "የዋትስአፕ ቁጥር (ከአገር ኮድ ጋር)", k_tg: "ቴሌግራም (+ቁጥር ወይም የተጠቃሚ ስም)", k_map: "የካርታ ሊንክ",
    k_hours: "የስራ ሰዓት (በአዲስ አበባ ሰዓት)", k_closed: "ዝግ", k_open: "የሚከፈትበት", k_close: "የሚዘጋበት", k_hint: "ጎብኚዎች የሚያነቡት ዓረፍተ ነገር በ«የገጽ ጽሑፍ» ስር ይስተካከላል፤ “Open” ብለው ይፈልጉ።",
    days: ["እሁድ", "ሰኞ", "ማክሰኞ", "ረቡዕ", "ሐሙስ", "ዓርብ", "ቅዳሜ"],
    x_help: "በድረ-ገጹ ላይ ያለ እያንዳንዱ ርዕስና አንቀጽ፣ በሁለቱም ቋንቋ። የተቀየሩ ጽሑፎች ምልክት ይደረግባቸዋል። ወደ መጀመሪያው ለመመለስ ሳጥኑን ባዶ አድርገው ያስቀምጡ።", x_search: "ጽሑፉን ፈልግ…", x_all: "ሁሉም ክፍሎች", x_count: "ጽሑፎች",
    a_help: "የይለፍ ቃልዎን እዚህ ይቀይሩ።", a_cur: "የአሁኑ የይለፍ ቃል", a_new: "አዲስ የይለፍ ቃል", a_change: "የይለፍ ቃል ቀይር", a_done: "የይለፍ ቃል ተቀይሯል።",
    sec_header: "የላይኛው ምናሌ", sec_hero: "የገጹ መጀመሪያ", sec_about: "ስለ እኛ", sec_services: "አገልግሎቶች", sec_process: "የአሰራር ሂደት", sec_clients: "ደንበኞች", sec_faq: "ጥያቄና መልስ", sec_contact: "አድራሻ", sec_footer: "የገጹ ግርጌ", sec_other: "ሌላ"
  }
};
let lang = "en";
try { if (localStorage.getItem("adminLang") === "am") lang = "am"; } catch (e) {}
const t = k => T[lang][k] ?? T.en[k] ?? k;

/* ---------- tiny DOM helpers ---------- */
function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === "class") el.className = v;
    else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k in el && k !== "list") el[k] = v;
    else el.setAttribute(k, v);
  }
  for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid);
  return el;
}
const app = document.getElementById("app");
function toast(msg, bad) {
  const d = h("div", { class: bad ? "err" : "" }, msg);
  document.getElementById("toast").append(d);
  setTimeout(() => d.remove(), bad ? 7000 : 3500);
}
async function api(method, url, body) {
  const r = await fetch("/api/admin/" + url, { method, credentials: "same-origin", headers: body === undefined ? { "X-Admin": "1" } : { "X-Admin": "1", "Content-Type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (r.status === 401 && S.authed) { S.authed = false; boot(); }
  if (!r.ok) throw new Error(j.error || "Error " + r.status);
  return j;
}
const guard = fn => async (...a) => { try { await fn(...a); } catch (e) { toast(e.message, true); } };
const field = (label, input, cls) => h("label", { class: "f " + (cls || "") }, h("span", {}, label), input);
const langButtons = () => h("div", { class: "langs" }, ["en", "am"].map(l => h("button", { type: "button", class: lang === l ? "on" : "", onclick: () => { lang = l; try { localStorage.setItem("adminLang", l); } catch (e) {} document.documentElement.lang = l; S.authed ? shell() : gate(); } }, l === "en" ? "English" : "አማርኛ")));

/* ---------- state ---------- */
const S = { authed: false, needsSetup: false, setupOpen: false, username: "", site: "/", view: "dash", content: {}, defaults: null, newEnq: 0 };

// read the built-in content of the public page (what shows when nothing has been changed)
function loadDefaults() {
  return new Promise(resolve => {
    const f = h("iframe", { class: "probe", src: "/", title: "", tabIndex: -1 });
    f.setAttribute("aria-hidden", "true");
    const done = v => { clearTimeout(timer); f.remove(); resolve(v); };
    const timer = setTimeout(() => done(null), 15000);
    f.addEventListener("load", () => { try { done(JSON.parse(JSON.stringify(f.contentWindow.__defaults || null))); } catch (e) { done(null); } });
    document.body.append(f);
  });
}

/* ---------- sign in and first setup ---------- */
function gate() {
  const setup = S.needsSetup;
  const err = h("p", {});
  const user = h("input", { type: "text", autocomplete: "username", required: true });
  const pass = h("input", { type: "password", autocomplete: setup ? "new-password" : "current-password", required: true });
  const pass2 = h("input", { type: "password", autocomplete: "new-password", required: true });
  const code = h("input", { type: "text", autocomplete: "off", required: true });
  const form = h("form", { class: "stack", onsubmit: guard(async e => {
    e.preventDefault();
    if (setup && pass.value !== pass2.value) throw new Error(t("pw_mismatch"));
    await api("POST", setup ? "setup" : "login", setup ? { code: code.value, username: user.value, password: pass.value } : { username: user.value, password: pass.value });
    boot();
  }) },
    setup && field(t("setup_code"), code),
    field(t("user"), user), field(t("pass") + (setup ? " · " + t("pw_rule") : ""), pass), setup && field(t("pass2"), pass2),
    h("button", { class: "btn", type: "submit" }, setup ? t("create") : t("signin")));
  app.replaceChildren(h("div", { class: "gate" },
    h("img", { src: "/assets/logo-light.png", alt: "Marena Property Solution PLC" }),
    h("h1", {}, setup ? t("setup_t") : t("signin")),
    h("p", {}, setup ? (S.setupOpen ? t("setup_sub") : t("setup_closed")) : t("signin_sub")),
    (!setup || S.setupOpen) && form, err, langButtons()));
}

/* ---------- shell ---------- */
const NAV = [["dash", "n_dash"], ["enq", "n_enq"], ["bld", "n_bld"], ["spaces", "n_spaces"], ["tm", "n_tm"], ["faq", "n_faq"], ["gal", "n_gal"], ["contact", "n_contact"], ["text", "n_text"], ["acc", "n_acc"]];
let main;
function shell() {
  main = h("div", { class: "main" });
  const nav = h("nav", {}, NAV.map(([id, label]) => h("button", { type: "button", class: S.view === id ? "on" : "", onclick: () => { S.view = id; shell(); } }, h("span", {}, t(label)), id === "enq" && S.newEnq ? h("span", { class: "badge" }, String(S.newEnq)) : null)));
  app.replaceChildren(h("div", { class: "shell" },
    h("aside", { class: "side" }, h("img", { src: "/assets/logo-light.png", alt: "Marena" }), nav,
      h("div", { class: "foot" }, h("a", { href: S.site, target: "_blank", rel: "noopener" }, t("view_site")), h("a", { href: "/", target: "_blank", rel: "noopener" }, t("preview")), langButtons(),
        h("button", { class: "btn ghost small", type: "button", onclick: guard(async () => { await api("POST", "logout", {}); S.authed = false; boot(); }) }, t("signout")))),
    main));
  guard(VIEWS[S.view])();
}
const head = (title, help, ...extra) => [h("div", { class: "head" }, h("h1", {}, t(title)), ...extra), h("p", { class: "help" }, t(help))];

/* ---------- reusable list editor ---------- */
// fields: [{ k, label, type: text | area | select | check | image, options: [[value, label]], wide }]
function listEditor(items, fields, opts) {
  const data = items.map(x => ({ ...x }));
  const box = h("div", {});
  const o = opts || {};
  function draw() {
    box.replaceChildren(
      ...data.map((it, i) => {
        const title = h("b", {}, it[o.title || fields[0].k] || "…");
        const body = h("div", { class: "grid2" }, fields.map(f => {
          let input;
          if (f.type === "area") input = h("textarea", { value: it[f.k] || "", oninput: e => { it[f.k] = e.target.value; } });
          else if (f.type === "select") { input = h("select", { onchange: e => { it[f.k] = e.target.value; } }, f.options.map(([v, l]) => h("option", { value: v }, l))); input.value = it[f.k] || f.options[0][0]; it[f.k] = input.value; }
          else if (f.type === "check") return h("label", { class: "f check" + (f.wide ? " wide" : "") }, h("input", { type: "checkbox", checked: !!it[f.k], onchange: e => { it[f.k] = e.target.checked; } }), h("span", {}, f.label));
          else if (f.type === "image") input = imagePicker(it[f.k] || "", v => { it[f.k] = v; }, f.optional);
          else input = h("input", { type: "text", value: it[f.k] || "", oninput: e => { it[f.k] = e.target.value; if (f.k === (o.title || fields[0].k)) title.textContent = e.target.value || "…"; } });
          return field(f.label, input, f.wide || f.type === "area" || f.type === "image" ? "wide" : "");
        }));
        const move = d => () => { const j = i + d; if (j < 0 || j >= data.length) return; [data[i], data[j]] = [data[j], data[i]]; draw(); };
        return h("div", { class: "item" },
          h("header", {}, h("em", {}, String(i + 1).padStart(2, "0")), title,
            h("button", { class: "btn ghost small", type: "button", title: t("up"), "aria-label": t("up"), disabled: i === 0, onclick: move(-1) }, "↑"),
            h("button", { class: "btn ghost small", type: "button", title: t("down"), "aria-label": t("down"), disabled: i === data.length - 1, onclick: move(1) }, "↓"),
            h("button", { class: "btn danger small", type: "button", onclick: () => { if (confirm(t("remove_q"))) { data.splice(i, 1); draw(); } } }, t("remove"))),
          body);
      }),
      h("button", { class: "btn ghost", type: "button", onclick: () => { data.push({ ...(o.blank || {}) }); draw(); box.querySelector(".item:last-of-type input, .item:last-of-type textarea")?.focus(); } }, "+ " + t("add")));
  }
  draw();
  return { el: box, get: () => data.map(x => ({ ...x })) };
}
function imagePicker(value, onchange, optional) {
  const wrap = h("div", { class: "thumb" });
  const draw = () => {
    const file = h("input", { type: "file", accept: "image/jpeg,image/png,image/webp", "aria-label": t("choose"), onchange: guard(async e => {
      const f = e.target.files[0];
      if (!f) return;
      wrap.replaceChildren(h("span", {}, t("uploading")));
      try { value = (await api("POST", "media", { data: await shrink(f) })).url; onchange(value); } finally { draw(); }
    }) });
    wrap.replaceChildren(value ? h("img", { src: value.startsWith("/") ? value : "/" + value, alt: "" }) : h("span", { class: "none" }, t("no_photo")), file,
      optional && value ? h("button", { class: "btn ghost small", type: "button", onclick: () => { value = ""; onchange(""); draw(); } }, t("clear")) : null);
  };
  draw();
  return wrap;
}
// scale a chosen photo down in the browser before upload and return base64 JPEG
async function shrink(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error("This file could not be read as a photo")); i.src = url; });
    const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
    const c = h("canvas", { width: Math.round(img.naturalWidth * k), height: Math.round(img.naturalHeight * k) });
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.85).split(",")[1];
  } finally { URL.revokeObjectURL(url); }
}
// a page for one saved content document: editor, save bar, optional restore
function docPage(title, help, parts, save, restoreKeys) {
  const bar = h("div", { class: "bar" },
    h("button", { class: "btn", type: "button", onclick: guard(async () => { await save(); toast(t("saved")); }) }, t("save")),
    restoreKeys && restoreKeys.some(k => S.content[k]) ? h("button", { class: "btn ghost", type: "button", onclick: guard(async () => {
      if (!confirm(t("restore_q"))) return;
      for (const k of restoreKeys) { await api("DELETE", "content/" + k); delete S.content[k]; }
      toast(t("restored")); shell();
    }) }, t("restore")) : null);
  main.replaceChildren(...head(title, help), !S.defaults && restoreKeys ? h("p", { class: "note" }, t("no_defaults")) : null, ...parts, bar);
}
const put = async (key, value) => { S.content[key] = (await api("PUT", "content/" + key, value)).value; };
const both = (k, label, type) => [{ k: k + "_en", label: label + " · " + t("english"), type }, { k: k + "_am", label: label + " · " + t("amharic"), type }];
const D = k => (S.defaults && S.defaults[k]) || null;

/* ---------- views ---------- */
const VIEWS = {
  async dash() {
    main.replaceChildren(...head("n_dash", "d_help"), h("p", { class: "boot" }, t("loading")));
    const st = await api("GET", "stats");
    const days = [];
    for (let i = 29; i >= 0; i--) days.push(new Date(Date.parse(st.today + "T00:00:00Z") - i * 864e5).toISOString().slice(0, 10));
    const in30 = new Set(days), in7 = new Set(days.slice(-7));
    const sum = (kind, set) => st.hits.filter(x => x.kind === kind && set.has(x.day)).reduce((a, x) => a + x.n, 0);
    const perDay = Object.fromEntries(st.hits.filter(x => x.kind === "view").map(x => [x.day, x.n]));
    const group = kind => { const m = {}; st.hits.filter(x => x.kind === kind && in30.has(x.day)).forEach(x => { m[x.key] = (m[x.key] || 0) + x.n; }); return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 12); };
    S.newEnq = (st.enquiries.find(e => e.status === "new") || { n: 0 }).n;
    const card = (label, n) => h("div", { class: "card" }, h("small", {}, t(label)), h("b", {}, String(n)));
    const max = Math.max(1, ...days.map(d => perDay[d] || 0));
    const chart = h("div", { class: "chart", role: "img", "aria-label": t("d_chart") }, days.map(d => { const i = h("i", { class: d === st.today ? "today" : "", "data-tip": d.slice(5) + ": " + (perDay[d] || 0) }); i.style.height = Math.round(100 * (perDay[d] || 0) / max) + "%"; return i; }));
    const table = (rows, name) => rows.length ? h("table", {}, h("tbody", {}, rows.map(([k, n]) => h("tr", {}, h("td", {}, name(k)), h("td", { class: "n" }, String(n)))))) : h("p", { class: "empty" }, t("d_none"));
    main.replaceChildren(...head("n_dash", "d_help"),
      h("div", { class: "cards" }, card("d_today", perDay[st.today] || 0), card("d_7", sum("view", in7)), card("d_30", sum("view", in30)), card("d_u30", sum("uniq", in30)), card("d_new", S.newEnq)),
      h("h2", {}, t("d_chart")), chart,
      h("div", { class: "cols" },
        h("div", {}, h("h2", {}, t("d_clicks")), table(group("click"), k => t("c_" + k))),
        h("div", {}, h("h2", {}, t("d_lang")), table(group("lang"), k => k === "am" ? t("amharic") : t("english"))),
        h("div", {}, h("h2", {}, t("d_ref")), table(group("ref"), k => k === "direct" ? t("direct") : k))));
    const b = document.querySelector(".side nav button:nth-child(2)");
    if (b && S.newEnq && !b.querySelector(".badge")) b.append(h("span", { class: "badge" }, String(S.newEnq)));
  },

  async enq() {
    main.replaceChildren(...head("n_enq", "e_help"), h("p", { class: "boot" }, t("loading")));
    const rows = await api("GET", "enquiries");
    let filter = "all";
    const list = h("div", {}), tabs = h("div", { class: "tabs" });
    const draw = () => {
      tabs.replaceChildren(...["all", "new", "contacted", "closed"].map(f => h("button", { type: "button", class: filter === f ? "on" : "", onclick: () => { filter = f; draw(); } },
        t("e_" + f) + " (" + (f === "all" ? rows.length : rows.filter(r => r.status === f).length) + ")")));
      const shown = rows.filter(r => filter === "all" || r.status === filter);
      list.replaceChildren(...(shown.length ? shown.map(r => {
        const status = h("select", {}, ["new", "contacted", "closed"].map(s => h("option", { value: s }, t("e_" + s)))); status.value = r.status;
        const note = h("textarea", { value: r.note, placeholder: t("e_note"), "aria-label": t("e_note") });
        const digits = r.phone.replace(/[^\d]/g, "").replace(/^0/, "251");
        return h("div", { class: "enq " + r.status },
          h("div", { class: "top" }, h("b", {}, r.name), h("a", { href: "tel:" + r.phone.replace(/[^\d+]/g, "") }, r.phone), h("a", { href: "https://wa.me/" + digits, target: "_blank", rel: "noopener" }, t("e_wa")),
            h("time", {}, new Date(r.created_at).toLocaleString(lang === "am" ? "am-ET" : "en-GB", { dateStyle: "medium", timeStyle: "short" }))),
          h("p", { class: "meta" }, [r.building && t("e_building") + ": " + r.building, t("e_service") + ": " + r.service, r.lang === "am" ? t("amharic") : t("english")].filter(Boolean).join("  ·  ")),
          r.message ? h("p", { class: "msg" }, r.message) : null,
          h("div", { class: "act" }, status, note,
            h("button", { class: "btn small", type: "button", onclick: guard(async () => { await api("PATCH", "enquiries/" + r.id, { status: status.value, note: note.value }); r.status = status.value; r.note = note.value; S.newEnq = rows.filter(x => x.status === "new").length; toast(t("saved")); draw(); }) }, t("save")),
            h("button", { class: "btn danger small", type: "button", onclick: guard(async () => { if (!confirm(t("e_del_q"))) return; await api("DELETE", "enquiries/" + r.id); rows.splice(rows.indexOf(r), 1); draw(); }) }, t("delete"))));
      }) : [h("p", { class: "empty" }, t("e_none"))]));
    };
    draw();
    main.replaceChildren(...head("n_enq", "e_help"), tabs, list);
  },

  bld() {
    const src = S.content.buildings || D("buildings") || { current: [], past: [] };
    const use = D("use") || { cc: ["Commercial centre"], c: ["Commercial building"], cr: ["Commercial and residential apartments"], co: ["Commercial and office building"], cor: ["Commercial, office and residential apartments"] };
    const K = ["name_en", "name_am", "loc_en", "loc_am", "use", "floors"];
    const toObj = r => Object.fromEntries(K.map((k, i) => [k, r[i]])), toRow = o => K.map(k => o[k] || "");
    const fields = [...both("name", t("b_name")), ...both("loc", t("b_loc")), { k: "use", label: t("b_type"), type: "select", options: Object.entries(use).map(([k, v]) => [k, v[lang === "am" ? 1 : 0] || v[0]]) }, { k: "floors", label: t("b_floors") }];
    const cur = listEditor(src.current.map(toObj), fields, { blank: { use: "cr" } }), past = listEditor(src.past.map(toObj), fields, { blank: { use: "cr" } });
    docPage("n_bld", "b_help", [h("h2", {}, t("b_cur")), cur.el, h("h2", {}, t("b_past")), past.el], () => put("buildings", { current: cur.get().map(toRow), past: past.get().map(toRow) }), ["buildings"]);
  },

  spaces() {
    const ed = listEditor(S.content.spaces || [], [...both("title", t("s_title")), ...both("loc", t("b_loc")), { k: "size", label: t("s_size") }, { k: "floor", label: t("s_floor") }, ...both("price", t("s_price")),
      { k: "photo", label: t("s_photo"), type: "image", optional: true }, { k: "show", label: t("s_show"), type: "check", wide: true }], { blank: { show: true, photo: "" } });
    docPage("n_spaces", "s_help", [ed.el], () => put("spaces", ed.get()));
  },

  tm() {
    const ed = listEditor(S.content.testimonials || [], [...both("quote", t("t_quote"), "area"), ...both("name", t("t_name")), ...both("role", t("t_role")), { k: "show", label: t("s_show"), type: "check", wide: true }], { blank: { show: true }, title: "name_en" });
    docPage("n_tm", "t_help", [h("p", { class: "note" }, t("t_warn")), ed.el], () => put("testimonials", ed.get()));
  },

  faq() {
    const ed = listEditor(S.content.faq || D("faq") || [], [...both("q", t("f_q")), ...both("a", t("f_a"), "area")]);
    docPage("n_faq", "f_help", [ed.el], () => put("faq", ed.get()), ["faq"]);
  },

  gal() {
    const ed = listEditor(S.content.gallery || D("gallery") || [], [{ k: "src", label: t("g_photo"), type: "image" }, ...both("name", t("g_name")), ...both("loc", t("b_loc")), ...both("alt", t("g_alt")), { k: "cur", label: t("g_cur"), type: "check", wide: true }], { title: "name_en", blank: { src: "", cur: false } });
    docPage("n_gal", "g_help", [ed.el], () => put("gallery", ed.get()), ["gallery"]);
  },

  contact() {
    const c = S.content.contact || D("contact") || { phones: [], email: "", whatsapp: "", telegram: "", map: "" };
    const hrs = (S.content.hours || D("hours") || { days: Array.from({ length: 7 }, () => ({ closed: false, open: "07:00", close: "19:00" })) }).days.map(d => ({ ...d }));
    const phones = listEditor(c.phones.map(p => ({ p })), [{ k: "p", label: t("k_phone"), wide: true }]);
    const inp = v => h("input", { type: "text", value: v || "" });
    const email = inp(c.email), wa = inp(c.whatsapp), tg = inp(c.telegram), map = inp(c.map);
    const table = h("table", {}, h("thead", {}, h("tr", {}, h("th", {}, ""), h("th", {}, t("k_closed")), h("th", {}, t("k_open")), h("th", {}, t("k_close")))),
      h("tbody", {}, hrs.map((d, i) => h("tr", {}, h("td", {}, t("days")[i]),
        h("td", {}, h("input", { type: "checkbox", checked: d.closed, "aria-label": t("days")[i] + ": " + t("k_closed"), onchange: e => { d.closed = e.target.checked; } })),
        h("td", {}, h("input", { type: "time", value: d.open, "aria-label": t("days")[i] + ": " + t("k_open"), onchange: e => { d.open = e.target.value; } })),
        h("td", {}, h("input", { type: "time", value: d.close, "aria-label": t("days")[i] + ": " + t("k_close"), onchange: e => { d.close = e.target.value; } }))))));
    docPage("n_contact", "k_help", [h("h2", {}, t("k_phones")), phones.el,
      h("div", { class: "grid2" }, field(t("k_email"), email), field(t("k_wa"), wa), field(t("k_tg"), tg), field(t("k_map"), map)),
      h("h2", {}, t("k_hours")), table, h("p", { class: "help" }, t("k_hint"))],
    async () => {
      await put("contact", { phones: phones.get().map(x => x.p || ""), email: email.value, whatsapp: wa.value, telegram: tg.value, map: map.value });
      await put("hours", { days: hrs });
    }, ["contact", "hours"]);
  },

  text() {
    const managed = /^(q\d+|a\d+|g\d+w?|a_g\d+|tm.*|sp\d.*)$/;
    const all = (D("texts") || []).filter(x => !managed.test(x.k));
    const saved = S.content.texts || { en: {}, am: {} };
    const val = { en: {}, am: {} };
    all.forEach(x => { val.en[x.k] = saved.en[x.k] ?? x.en; val.am[x.k] = saved.am[x.k] ?? x.am; });
    const secName = s => T.en["sec_" + s] ? t("sec_" + s) : t("sec_other");
    const secs = [...new Set(all.map(x => x.sec))];
    const search = h("input", { type: "search", placeholder: t("x_search"), "aria-label": t("x_search") });
    const pick = h("select", { "aria-label": t("x_all") }, h("option", { value: "" }, t("x_all")), secs.map(s => h("option", { value: s }, secName(s))));
    const list = h("div", {}), count = h("p", { class: "help" });
    const draw = () => {
      const needle = search.value.trim().toLowerCase();
      const shown = all.filter(x => (!pick.value || x.sec === pick.value) && (!needle || (val.en[x.k] + " " + val.am[x.k] + " " + x.k).toLowerCase().includes(needle)));
      count.textContent = shown.length + " " + t("x_count");
      list.replaceChildren(...shown.slice(0, 400).map(x => {
        const row = h("div", { class: "txt" });
        const mark = () => row.classList.toggle("changed", val.en[x.k] !== x.en || val.am[x.k] !== x.am);
        const box = (l, label) => h("textarea", { value: val[l][x.k], lang: l, "aria-label": label + ": " + x.en.slice(0, 60), onchange: e => { val[l][x.k] = e.target.value.trim() || x[l]; e.target.value = val[l][x.k]; mark(); }, oninput: e => { val[l][x.k] = e.target.value; mark(); } });
        row.append(h("small", {}, secName(x.sec) + " · " + x.k), box("en", t("english")), box("am", t("amharic")));
        mark();
        return row;
      }));
    };
    search.addEventListener("input", draw); pick.addEventListener("change", draw);
    draw();
    docPage("n_text", "x_help", [h("div", { class: "tools" }, search, pick), count, list], () => {
      const out = { en: {}, am: {} };
      all.forEach(x => { for (const l of ["en", "am"]) { const v = (val[l][x.k] || "").trim(); if (v && v !== x[l]) out[l][x.k] = v; } });
      return put("texts", out);
    }, ["texts"]);
  },

  acc() {
    const cur = h("input", { type: "password", autocomplete: "current-password", required: true }), p1 = h("input", { type: "password", autocomplete: "new-password", required: true }), p2 = h("input", { type: "password", autocomplete: "new-password", required: true });
    main.replaceChildren(...head("n_acc", "a_help"), h("form", { class: "stack gate-form", onsubmit: guard(async e => {
      e.preventDefault();
      if (p1.value !== p2.value) throw new Error(t("pw_mismatch"));
      await api("POST", "password", { current: cur.value, password: p1.value });
      e.target.reset(); toast(t("a_done"));
    }) }, h("p", {}, t("user") + ": " + S.username), field(t("a_cur"), cur), field(t("a_new") + " · " + t("pw_rule"), p1), field(t("pass2"), p2), h("div", {}, h("button", { class: "btn", type: "submit" }, t("a_change")))));
  }
};

/* ---------- start ---------- */
async function boot() {
  document.documentElement.lang = lang;
  try {
    Object.assign(S, await api("GET", "state"));
    if (!S.authed) return gate();
    app.replaceChildren(h("p", { class: "boot" }, t("loading")));
    const [content, defaults] = await Promise.all([api("GET", "content"), S.defaults ? S.defaults : loadDefaults()]);
    S.content = content; S.defaults = defaults;
    shell();
  } catch (e) {
    app.replaceChildren(h("p", { class: "boot" }, e.message));
  }
}
boot();
