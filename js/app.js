/* Bayan website: shared logic for all public pages. Vanilla JS, no build step. */
(function () {
  "use strict";

  var CFG = window.BAYAN_CONFIG || {};
  var SEED = window.BAYAN_SEED;

  /* ---------- Language ---------- */
  function getLang() {
    var p = new URLSearchParams(location.search).get("lang");
    try {
      if (p === "ar" || p === "en") { localStorage.setItem("bayan_lang", p); return p; }
      var saved = localStorage.getItem("bayan_lang");
      if (saved === "ar" || saved === "en") return saved;
    } catch (e) { /* storage blocked: fall through */ }
    return "ar";
  }
  var LANG = getLang();
  var IS_AR = LANG === "ar";
  document.documentElement.lang = LANG;
  document.documentElement.dir = IS_AR ? "rtl" : "ltr";

  function tr(ar, en) { return IS_AR ? ar : en; }
  function L(obj) { return obj ? (obj[LANG] || obj.ar || obj.en || "") : ""; }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function withLang(path) {
    var hashAt = path.indexOf("#");
    var hash = hashAt >= 0 ? path.slice(hashAt) : "";
    var base = hashAt >= 0 ? path.slice(0, hashAt) : path;
    var sep = base.indexOf("?") >= 0 ? "&" : "?";
    return base + sep + "lang=" + LANG + hash;
  }
  function langHref(code) {
    var u = new URL(location.href);
    u.searchParams.set("lang", code);
    return u.pathname + u.search + u.hash;
  }

  /* ---------- Default page text (editable from /admin) ---------- */
  var DEFAULT_CONTENT = {
    hero_title: { ar: "بيان — مكتب الاستشارات البحثية", en: "Bayan — Research Consulting Office" },
    hero_tagline: { ar: "معاً نحو بحث علمي متميز", en: "Together Towards Distinguished Scientific Research" },
    hero_text: {
      ar: "نقدم استشارات بحثية وإحصائية وأكاديمية بمنهجية علمية دقيقة، لمساعدتك في إنجاز بحثك بثقة وجودة.",
      en: "We provide research, statistical and academic consulting with rigorous scientific methodology, helping you complete your work with confidence and quality."
    },
    about_text: {
      ar: "بيان مكتب استشارات بحثية يهدف إلى دعم الباحثين وطلبة الدراسات العليا وأعضاء هيئة التدريس بخدمات علمية متخصصة، تجمع بين الدقة المنهجية والالتزام بالمعايير الأكاديمية.",
      en: "Bayan is a research consulting office that supports researchers, postgraduate students and faculty members with specialized scientific services that combine methodological precision and academic standards."
    },
    vision: { ar: "أن نكون مرجعاً موثوقاً في الاستشارات البحثية والأكاديمية.", en: "To be a trusted reference in research and academic consulting." },
    mission: { ar: "تقديم خدمات بحثية وإحصائية عالية الجودة، بمنهجية علمية دقيقة وتواصل واضح مع العملاء.", en: "To deliver high-quality research and statistical services with rigorous methodology and clear communication." },
    values: {
      ar: "الدقة العلمية\nالأمانة والسرية\nالالتزام بالمواعيد\nالشفافية في التعامل\nاحترام أخلاقيات البحث العلمي",
      en: "Scientific accuracy\nIntegrity and confidentiality\nCommitment to deadlines\nTransparency\nRespect for research ethics"
    },
    objectives: {
      ar: "رفع جودة الأبحاث الجامعية\nدعم الباحثين في كل مراحل البحث\nنشر ثقافة المنهجية العلمية\nتقديم حلول تحليلية دقيقة وقابلة للتفسير",
      en: "Raise the quality of academic research\nSupport researchers at every stage\nSpread a culture of scientific method\nDeliver accurate, interpretable analytical solutions"
    },
    footer_note: { ar: "معاً نحو بحث علمي متميز", en: "Together Towards Distinguished Scientific Research" }
  };

  /* ---------- UI strings ---------- */
  var UI = {
    home: tr("الرئيسية", "Home"), about: tr("من نحن", "About Us"),
    services: tr("خدماتنا", "Our Services"), contact: tr("تواصل معنا", "Contact Us"),
    wa: tr("واتساب", "WhatsApp"), menu: tr("القائمة", "Menu"),
    explore: tr("استكشف الخدمات", "Explore Services"),
    contactWa: tr("تواصل عبر واتساب", "Contact Us via WhatsApp"),
    aboutTitle: tr("من نحن", "About Us"),
    aboutMore: tr("اعرف المزيد عنا", "Learn more about us"),
    featured: tr("خدمات مختارة", "Featured Services"),
    featuredSub: tr("نقدم مجموعة متكاملة من الخدمات البحثية والإحصائية والأكاديمية.", "A complete range of research, statistical and academic services."),
    viewAll: tr("عرض جميع الخدمات", "View all services"),
    why: tr("لماذا بيان؟", "Why Choose Bayan?"),
    whySub: tr("نلتزم بمعايير واضحة في كل عمل نقدمه.", "We follow clear standards in everything we deliver."),
    how: tr("كيف نعمل", "How We Work"),
    howSub: tr("أربع خطوات واضحة من أول تواصل حتى التسليم.", "Four clear steps from first contact to delivery."),
    ctaTitle: tr("ابدأ بحثك معنا", "Start your research with us"),
    ctaText: tr("أرسل طلبك عبر واتساب وسنرد عليك بعرض سعر مناسب.", "Send your request via WhatsApp and we will reply with a suitable quotation."),
    details: tr("تفاصيل الخدمة", "Service details"),
    showDesc: tr("عرض الوصف", "Show description"),
    reqWa: tr("اطلب هذه الخدمة عبر واتساب", "Request This Service via WhatsApp"),
    quoteNote: tr("لا نعرض أسعاراً ثابتة. يُرسل عرض السعر بعد دراسة احتياجك.", "We do not publish fixed prices. A quotation is provided after reviewing your needs."),
    importance: tr("الأهمية والفائدة", "Importance and benefits"),
    scope: tr("نطاق العمل", "Scope of work"),
    beneficiaries: tr("المستفيدون", "Intended beneficiaries"),
    materials: tr("المطلوب منك", "Required information or materials"),
    notFound: tr("الخدمة غير متاحة حالياً.", "This service is not available at the moment."),
    backServices: tr("العودة إلى الخدمات", "Back to services"),
    rights: tr("جميع الحقوق محفوظة", "All rights reserved"),
    waMsgGeneric: tr("مرحباً، أرغب في الاستفسار عن خدمات بيان.", "Hello, I would like to ask about Bayan's services."),
    waMsgService: function (title) {
      return tr("مرحباً، أرغب في طلب عرض سعر لخدمة: ", "Hello, I would like to request a quotation for the service: ") + title;
    },
    setWa: tr("سيتم إضافة رقم واتساب قريباً.", "The WhatsApp number will be added soon."),
    lblWhy: [
      { t: tr("الجودة", "Quality"), d: tr("مخرجات مراجعة بعناية، بمعايير أكاديمية واضحة.", "Carefully reviewed outputs that meet clear academic standards.") },
      { t: tr("الدقة", "Accuracy"), d: tr("تحقق من البيانات والحسابات قبل تسليم أي نتيجة.", "Data and calculations are verified before any result is delivered.") },
      { t: tr("المنهجية العلمية", "Scientific methodology"), d: tr("اختيار الأدوات والاختبارات بناءً على طبيعة الدراسة وأهدافها.", "Tools and tests are chosen based on the study's nature and goals.") },
      { t: tr("الموثوقية", "Reliability"), d: tr("التزام بالمواعيد وسرية كاملة للبيانات والمعلومات.", "Commitment to deadlines and full confidentiality of data.") }
    ],
    lblHow: [
      { t: tr("التواصل", "Contact"), d: tr("أرسل طلبك وعنوان الخدمة عبر واتساب.", "Send your request and service name via WhatsApp.") },
      { t: tr("فهم الاحتياج", "Understand the need"), d: tr("نراجع طلبك ونحدد النطاق والمتطلبات.", "We review your request and define scope and requirements.") },
      { t: tr("التنفيذ", "Delivery"), d: tr("ننفذ العمل بخطة واضحة مع متابعة مستمرة.", "We carry out the work with a clear plan and ongoing follow-up.") },
      { t: tr("المراجعة والتسليم", "Review and handover"), d: tr("نراجع النتائج معك ثم نسلم العمل النهائي.", "We review the results with you, then deliver the final work.") }
    ]
  };

  /* ---------- Remote data (Supabase), with seed fallback ---------- */
  var sb = null;
  function client() {
    if (sb) return sb;
    try {
      if (window.supabase && CFG.SUPABASE_URL && CFG.SUPABASE_KEY) {
        sb = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_KEY, {
          auth: { persistSession: true, autoRefreshToken: true }
        });
      }
    } catch (e) { sb = null; }
    return sb;
  }

  function seedCategories() {
    return SEED.categories.map(function (c, i) {
      return {
        slug: c.slug, published: c.published, sort: i + 1,
        name: { ar: c.ar, en: c.en },
        importance: c.importance, scope: c.scope, beneficiaries: c.beneficiaries, materials: c.materials
      };
    });
  }
  function seedServices() {
    return SEED.services.map(function (s, i) {
      return {
        slug: s[0], cat: s[1], sort: i + 1, published: true,
        title: { ar: s[2], en: s[3] }, desc: { ar: s[4], en: s[5] }
      };
    });
  }
  function fromDbCategory(r) {
    return {
      slug: r.slug, published: r.is_published, sort: r.sort_order,
      name: { ar: r.name_ar, en: r.name_en },
      importance: { ar: r.importance_ar, en: r.importance_en },
      scope: { ar: r.scope_ar, en: r.scope_en },
      beneficiaries: { ar: r.beneficiaries_ar, en: r.beneficiaries_en },
      materials: { ar: r.materials_ar, en: r.materials_en }
    };
  }
  function fromDbService(r) {
    return {
      slug: r.slug, cat: r.category_slug, sort: r.sort_order, published: r.is_published,
      title: { ar: r.title_ar, en: r.title_en }, desc: { ar: r.desc_ar, en: r.desc_en }
    };
  }

  function loadData() {
    var base = { categories: seedCategories(), services: seedServices(), content: DEFAULT_CONTENT, contact: {}, source: "seed" };
    var c = client();
    if (!c) return Promise.resolve(base);
    return Promise.all([
      c.from("categories").select("*").order("sort_order"),
      c.from("services").select("*").order("sort_order"),
      c.from("site_settings").select("*")
    ]).then(function (res) {
      if (res[0].error || res[1].error || res[2].error) return base;
      var cats = res[0].data || [], svcs = res[1].data || [], sets = res[2].data || [];
      var out = { source: "db", categories: base.categories, services: base.services, content: DEFAULT_CONTENT, contact: {} };
      if (cats.length) out.categories = cats.map(fromDbCategory);
      if (svcs.length) out.services = svcs.map(fromDbService);
      sets.forEach(function (row) {
        if (row.key === "content" && row.value) {
          var merged = {};
          Object.keys(DEFAULT_CONTENT).forEach(function (k) { merged[k] = DEFAULT_CONTENT[k]; });
          Object.keys(row.value).forEach(function (k) { if (row.value[k]) merged[k] = row.value[k]; });
          out.content = merged;
        }
        if (row.key === "contact" && row.value) out.contact = row.value;
      });
      return out;
    }).catch(function () { return base; });
  }

  /* ---------- Analytics (no personal data, no IP, no user ids) ---------- */
  function track(type, slug) {
    try {
      var c = client();
      if (!c) return;
      var ref = "direct";
      if (document.referrer) {
        try {
          var h = new URL(document.referrer).hostname;
          if (h && h !== location.hostname) ref = h;
        } catch (e) { ref = "other"; }
      }
      c.from("analytics_events").insert({
        event_type: type, path: location.pathname, service_slug: slug || null, referrer_host: ref
      }).then(function () {}, function () {});
    } catch (e) { /* analytics must never break the page */ }
  }

  /* ---------- Helpers ---------- */
  function waUrl(message, contact) {
    var num = String((contact && contact.whatsapp) || "").replace(/\D/g, "");
    if (!num) return null;
    return "https://wa.me/" + num + "?text=" + encodeURIComponent(message);
  }
  function openWa(message, contact, slug) {
    var u = waUrl(message, contact);
    track("whatsapp_click", slug);
    if (!u) { toast(UI.setWa); return; }
    window.open(u, "_blank", "noopener");
  }
  var toastTimer = null;
  function toast(msg) {
    var el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("show"); }, 3200);
  }
  function visibleCategories(data) {
    return data.categories.filter(function (c) { return c.published; }).sort(function (a, b) { return a.sort - b.sort; });
  }
  function visibleServices(data) {
    var catOk = {};
    visibleCategories(data).forEach(function (c) { catOk[c.slug] = true; });
    return data.services.filter(function (s) { return s.published && catOk[s.cat]; })
      .sort(function (a, b) { return a.sort - b.sort; });
  }
  function catOf(data, slug) {
    for (var i = 0; i < data.categories.length; i++) if (data.categories[i].slug === slug) return data.categories[i];
    return null;
  }

  /* ---------- Shared chrome ---------- */
  function headerHtml(page, data) {
    var nav = [
      ["index.html", UI.home, "home"], ["about.html", UI.about, "about"],
      ["services.html", UI.services, "services"], ["index.html#contact", UI.contact, "contact"]
    ];
    var links = nav.map(function (n) {
      var active = n[2] === page ? " active" : "";
      return '<a class="' + active.trim() + '" href="' + withLang(n[0]) + '">' + esc(n[1]) + "</a>";
    }).join("");
    var wa = waUrl(UI.waMsgGeneric, data.contact);
    return '' +
      '<div class="container">' +
      '<a class="brand" href="' + withLang("index.html") + '" aria-label="' + esc(tr("بيان — الرئيسية", "Bayan — Home")) + '">' +
      '<img src="assets/logo-mark.png" alt="' + esc(tr("شعار بيان", "Bayan logo")) + '" width="120" height="52"></a>' +
      '<nav class="nav" id="mainnav" aria-label="' + esc(tr("التنقل الرئيسي", "Main navigation")) + '">' + links + "</nav>" +
      '<div class="nav-actions">' +
      '<div class="lang-switch" role="group" aria-label="Language">' +
      '<a href="' + langHref("ar") + '" hreflang="ar" class="' + (IS_AR ? "on" : "") + '">العربية</a>' +
      '<a href="' + langHref("en") + '" hreflang="en" class="' + (IS_AR ? "" : "on") + '">English</a>' +
      "</div>" +
      '<a class="btn btn-ghost wa-mini" href="' + (wa || "#") + '" target="_blank" rel="noopener" data-wa="generic" style="padding:8px 14px">' + esc(UI.wa) + "</a>" +
      '<button class="menu-btn" id="menubtn" aria-expanded="false" aria-controls="mainnav" aria-label="' + esc(UI.menu) + '">☰</button>' +
      "</div></div>";
  }

  function footerHtml(data) {
    var c = data.contact || {};
    var content = data.content;
    var email = c.email ? '<a href="mailto:' + esc(c.email) + '">' + esc(c.email) + "</a>" : "";
    var fb = c.facebook ? '<a href="' + esc(c.facebook) + '" target="_blank" rel="noopener">Facebook</a>' : "";
    var ig = c.instagram ? '<a href="' + esc(c.instagram) + '" target="_blank" rel="noopener">Instagram</a>' : "";
    var wa = c.whatsapp ? '<a href="' + esc(waUrl(UI.waMsgGeneric, c)) + '" target="_blank" rel="noopener">WhatsApp</a>' : "";
    return '<div class="container"><div class="cols">' +
      '<div><img src="assets/logo-full.png" alt="' + esc(tr("شعار بيان الكامل", "Full Bayan logo")) + '" width="200" height="110">' +
      "<p>" + esc(L(content.footer_note)) + "</p></div>" +
      "<div><h4>" + esc(UI.contact) + "</h4>" +
      (wa ? "<div>" + wa + "</div>" : "") +
      (email ? "<div>" + email + "</div>" : "") +
      (fb ? "<div>" + fb + "</div>" : "") +
      (ig ? "<div>" + ig + "</div>" : "") +
      (!wa && !email && !fb && !ig ? "<p>" + esc(UI.setWa) + "</p>" : "") +
      "</div>" +
      "<div><h4>" + esc(UI.services) + "</h4>" +
      '<div><a href="' + withLang("services.html") + '">' + esc(UI.services) + "</a></div>" +
      '<div><a href="' + withLang("about.html") + '">' + esc(UI.about) + "</a></div></div>" +
      "</div>" +
      '<div class="copy">© ' + new Date().getFullYear() + " " + esc(tr("بيان — مكتب الاستشارات البحثية", "Bayan Research Consulting Office")) + ". " + esc(UI.rights) + "</div>" +
      "</div>";
  }

  function mountChrome(page, data) {
    var h = document.getElementById("site-header");
    if (h) { h.className = "topbar"; h.innerHTML = headerHtml(page, data); }
    var f = document.getElementById("site-footer");
    if (f) { f.innerHTML = footerHtml(data); }
    var menu = document.getElementById("menubtn");
    if (menu) menu.addEventListener("click", function () {
      var nav = document.getElementById("mainnav");
      var open = nav.classList.toggle("open");
      menu.setAttribute("aria-expanded", open ? "true" : "false");
    });
    var waBtn = document.querySelector('[data-wa="generic"]');
    if (waBtn) waBtn.addEventListener("click", function (e) {
      e.preventDefault(); openWa(UI.waMsgGeneric, data.contact, null);
    });
    var t = document.getElementById("toast");
    if (!t) { t = document.createElement("div"); t.id = "toast"; t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
  }

  /* ---------- Page renderers ---------- */
  function renderHome(data) {
    var c = data.content, contact = data.contact;
    var featured = visibleServices(data).slice(0, 6);
    var catMap = {}; visibleCategories(data).forEach(function (cat, i) { catMap[cat.slug] = i + 1; });
    var icon = function (n) { return '<div class="icon" aria-hidden="true">' + n + "</div>"; };

    var html = "";
    // 1 Hero
    html += '<section class="hero" id="top"><div class="container">' +
      '<img class="hero-logo" src="assets/logo-full.png" alt="' + esc(tr("شعار بيان المعتمد", "Approved Bayan logo")) + '" width="440" height="282">' +
      "<h1>" + esc(L(c.hero_title)) + "</h1>" +
      '<p class="tagline">' + esc(L(c.hero_tagline)) + "</p>" +
      '<p class="lead">' + esc(L(c.hero_text)) + "</p>" +
      '<div class="cta-row">' +
      '<a class="btn btn-gold" href="' + withLang("services.html") + '">' + esc(UI.explore) + "</a>" +
      '<button class="btn btn-outline" id="hero-wa">' + esc(UI.contactWa) + "</button>" +
      "</div></div></section>";

    // 2 About
    html += '<section><div class="container"><div class="section-head">' +
      '<p class="eyebrow">' + esc(UI.aboutTitle) + "</p><h2>" + esc(UI.aboutTitle) + '</h2><hr class="gold-line">' +
      "</div><div class=\"prose\"><p style=\"text-align:center\">" + esc(L(c.about_text)) + "</p>" +
      '<p style="text-align:center"><a class="btn btn-ghost" href="' + withLang("about.html") + '">' + esc(UI.aboutMore) + "</a></p></div></div></section>";

    // 3 Featured services
    var cards = featured.map(function (s, i) {
      var cat = catOf(data, s.cat);
      return '<article class="card" data-card>' +
        icon(i + 1) +
        "<h3>" + esc(L(s.title)) + "</h3>" +
        '<p class="desc">' + esc(L(s.desc)) + "</p>" +
        '<div class="links"><a href="' + withLang("service.html?id=" + encodeURIComponent(s.slug)) + '">' + esc(UI.details) + "</a>" +
        '<button type="button" class="show-desc">' + esc(UI.showDesc) + "</button></div>" +
        "</article>";
    }).join("");
    html += '<section style="background:var(--white)"><div class="container"><div class="section-head">' +
      "<h2>" + esc(UI.featured) + '</h2><hr class="gold-line"><p style="margin-top:14px">' + esc(UI.featuredSub) + "</p></div>" +
      '<div class="grid">' + cards + "</div>" +
      '<p style="text-align:center;margin-top:28px"><a class="btn btn-navy" href="' + withLang("services.html") + '">' + esc(UI.viewAll) + "</a></p>" +
      "</div></section>";

    // 4 Why Bayan
    var why = UI.lblWhy.map(function (w) {
      return '<article class="card feature">' + icon("✓") + "<h3>" + esc(w.t) + "</h3><p>" + esc(w.d) + "</p></article>";
    }).join("");
    html += '<section><div class="container"><div class="section-head"><h2>' + esc(UI.why) + '</h2><hr class="gold-line"><p style="margin-top:14px">' + esc(UI.whySub) + "</p></div>" +
      '<div class="grid">' + why + "</div></div></section>";

    // 5 How we work
    var steps = UI.lblHow.map(function (s, i) {
      return '<div class="step"><div class="num">' + (i + 1) + "</div><h3 style=\"color:var(--white)\">" + esc(s.t) + "</h3><p>" + esc(s.d) + "</p></div>";
    }).join("");
    html += '<section class="dark"><div class="container"><div class="section-head"><h2>' + esc(UI.how) + '</h2><hr class="gold-line" style="background:var(--gold-soft)"><p style="margin-top:14px">' + esc(UI.howSub) + "</p></div>" +
      '<div class="steps">' + steps + "</div></div></section>";

    // 6 Contact CTA
    html += '<section id="contact"><div class="container"><div class="contact-box">' +
      "<h2>" + esc(UI.ctaTitle) + "</h2><p>" + esc(UI.ctaText) + "</p>" +
      '<div class="cta-row"><button class="btn btn-navy" id="cta-wa">' + esc(UI.contactWa) + "</button></div>" +
      "</div></div></section>";

    document.getElementById("home-main").innerHTML = html;
    wireCards();
    bindWa("hero-wa", UI.waMsgGeneric, contact, null);
    bindWa("cta-wa", UI.waMsgGeneric, contact, null);
  }

  function renderServices(data) {
    var cats = visibleCategories(data);
    var services = visibleServices(data);
    var html = '<section class="page-hero"><div class="container"><h1>' + esc(UI.services) + "</h1>" +
      "<p>" + esc(tr("مجموعة متكاملة من الخدمات البحثية والإحصائية والأكاديمية، مع تفاصيل كل خدمة وطلب عرض السعر عبر واتساب.", "A complete range of research, statistical and academic services. Each has its own details page and a quotation request via WhatsApp.")) + "</p></div></section>";
    cats.forEach(function (cat, idx) {
      var list = services.filter(function (s) { return s.cat === cat.slug; });
      if (!list.length) return;
      var cards = list.map(function (s, i) {
        return '<article class="card" data-card>' +
          '<div class="icon" aria-hidden="true">' + (i + 1) + "</div>" +
          "<h3>" + esc(L(s.title)) + "</h3>" +
          '<p class="desc">' + esc(L(s.desc)) + "</p>" +
          '<div class="links"><a href="' + withLang("service.html?id=" + encodeURIComponent(s.slug)) + '">' + esc(UI.details) + "</a>" +
          '<button type="button" class="show-desc">' + esc(UI.showDesc) + "</button></div></article>";
      }).join("");
      html += '<section style="' + (idx % 2 ? "background:var(--white)" : "") + '"><div class="container">' +
        '<div class="section-head"><p class="eyebrow">' + esc(String(idx + 1).padStart(2, "0")) + "</p><h2>" + esc(L(cat.name)) + '</h2><hr class="gold-line"></div>' +
        '<div class="grid">' + cards + "</div></div></section>";
    });
    document.getElementById("services-main").innerHTML = html;
    wireCards();
  }

  function renderService(data) {
    var id = new URLSearchParams(location.search).get("id");
    var svc = visibleServices(data).filter(function (s) { return s.slug === id; })[0];
    var box = document.getElementById("service-main");
    if (!svc) {
      box.innerHTML = '<section class="page-hero"><div class="container"><h1>' + esc(UI.notFound) + '</h1><p><a class="btn btn-outline" href="' + withLang("services.html") + '">' + esc(UI.backServices) + "</a></p></div></section>";
      return;
    }
    var cat = catOf(data, svc.cat) || { name: { ar: "", en: "" }, importance: {}, scope: {}, beneficiaries: {}, materials: {} };
    track("service_view", svc.slug);
    document.title = L(svc.title) + " | " + tr("بيان", "Bayan");
    setMeta("description", L(svc.desc));
    var msg = UI.waMsgService(L(svc.title));
    box.innerHTML = '<section class="page-hero"><div class="container"><p class="eyebrow" style="color:var(--gold-soft)">' + esc(L(cat.name)) + "</p><h1>" + esc(L(svc.title)) + "</h1><p>" + esc(L(svc.desc)) + "</p></div></section>" +
      '<section><div class="container detail">' +
      '<div class="block"><h3>' + esc(UI.importance) + "</h3><p>" + esc(L(cat.importance)) + "</p></div>" +
      '<div class="block"><h3>' + esc(UI.scope) + "</h3><p>" + esc(L(cat.scope)) + "</p></div>" +
      '<div class="block"><h3>' + esc(UI.beneficiaries) + "</h3><p>" + esc(L(cat.beneficiaries)) + "</p></div>" +
      '<div class="block"><h3>' + esc(UI.materials) + "</h3><p>" + esc(L(cat.materials)) + "</p></div>" +
      '<div class="quote-box"><p>' + esc(UI.quoteNote) + '</p><button class="btn btn-gold" id="svc-wa">' + esc(UI.reqWa) + "</button></div>" +
      '<p style="text-align:center;margin-top:24px"><a href="' + withLang("services.html") + '">← ' + esc(UI.backServices) + "</a></p>" +
      "</div></section>";
    var b = document.getElementById("svc-wa");
    b.addEventListener("click", function () { openWa(msg, data.contact, svc.slug); });
  }

  function renderAbout(data) {
    var c = data.content;
    var list = function (txt) {
      return "<ul>" + String(L(txt)).split("\n").filter(Boolean).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>";
    };
    document.getElementById("about-main").innerHTML =
      '<section class="page-hero"><div class="container"><h1>' + esc(UI.aboutTitle) + "</h1><p>" + esc(L(c.hero_tagline)) + "</p></div></section>" +
      '<section><div class="container prose">' +
      '<div class="block"><h3>' + esc(tr("مقدمة", "Introduction")) + "</h3><p>" + esc(L(c.about_text)) + "</p></div>" +
      '<div class="block"><h3>' + esc(tr("رؤيتنا", "Vision")) + "</h3><p>" + esc(L(c.vision)) + "</p></div>" +
      '<div class="block"><h3>' + esc(tr("رسالتنا", "Mission")) + "</h3><p>" + esc(L(c.mission)) + "</p></div>" +
      '<div class="block"><h3>' + esc(tr("قيمنا والمبادئ المهنية", "Values and professional principles")) + "</h3>" + list(c.values) + "</div>" +
      '<div class="block"><h3>' + esc(tr("أهدافنا", "Objectives")) + "</h3>" + list(c.objectives) + "</div>" +
      '<p style="text-align:center"><a class="btn btn-navy" href="' + withLang("services.html") + '">' + esc(UI.services) + "</a></p>" +
      "</div></section>";
  }

  /* ---------- Interaction ---------- */
  function wireCards() {
    document.querySelectorAll("[data-card]").forEach(function (card) {
      var btn = card.querySelector(".show-desc");
      if (btn) btn.addEventListener("click", function () {
        var open = card.classList.toggle("open");
        btn.textContent = open ? tr("إخفاء الوصف", "Hide description") : UI.showDesc;
      });
    });
  }
  function bindWa(id, msg, contact, slug) {
    var el = document.getElementById(id);
    if (el) el.addEventListener("click", function () { openWa(msg, contact, slug); });
  }
  function setMeta(name, value) {
    var m = document.querySelector('meta[name="' + name + '"]');
    if (!m) { m = document.createElement("meta"); m.name = name; document.head.appendChild(m); }
    m.content = value;
  }

  /* ---------- Boot ---------- */
  function boot() {
    var page = document.body.getAttribute("data-page");
    track("pageview", null);
    loadData().then(function (data) {
      mountChrome(page, data);
      if (page === "home") renderHome(data);
      if (page === "services") renderServices(data);
      if (page === "service") renderService(data);
      if (page === "about") renderAbout(data);
      var f = document.getElementById("site-footer");
      if (f) f.setAttribute("data-source", data.source);
    });
  }

  window.BAYAN = { boot: boot, tr: tr, L: L, esc: esc, DEFAULT_CONTENT: DEFAULT_CONTENT, LANG: LANG };
  document.addEventListener("DOMContentLoaded", boot);
})();
