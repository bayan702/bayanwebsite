/* Bayan admin dashboard (Arabic only). Every action is checked by Row Level Security in Supabase. */
(function () {
  "use strict";
  var CFG = window.BAYAN_CONFIG || {};
  var SEED = window.BAYAN_SEED;
  var sb = null;
  var state = { cats: [], svcs: [], content: {}, contact: {}, session: null };

  var CONTENT_FIELDS = [
    ["hero_title", "عنوان الواجهة الرئيسية", "text"],
    ["hero_tagline", "الشعار النصي (Tagline)", "text"],
    ["hero_text", "نص الواجهة الرئيسية", "area"],
    ["about_text", "مقدمة من نحن", "area"],
    ["vision", "الرؤية", "area"],
    ["mission", "الرسالة", "area"],
    ["values", "القيم والمبادئ المهنية (كل قيمة في سطر)", "area"],
    ["objectives", "الأهداف (كل هدف في سطر)", "area"],
    ["footer_note", "عبارة التذييل", "text"]
  ];
  var DEFAULT_CONTENT = null;

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function msg(text, ok) {
    var el = $("msg");
    el.textContent = text;
    el.className = "msg " + (ok ? "ok" : "err");
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    clearTimeout(msg._t);
    msg._t = setTimeout(function () { el.className = "msg"; }, 5000);
  }
  function errText(e) {
    var m = (e && e.message) || "";
    var detail = " [تفاصيل: " + m + (e && e.code ? " | الرمز: " + e.code : "") + (e && e.details ? " | " + e.details : "") + "]";
    if (/row-level security|permission/i.test(m)) return "ليست لديك صلاحية لتنفيذ هذه العملية." + detail;
    if (/duplicate|unique/i.test(m)) return "هذا الرمز مستخدم مسبقاً، جرّب اسماً آخر." + detail;
    if (/foreign key/i.test(m)) return "لا يمكن تنفيذ العملية لوجود بيانات مرتبطة بها." + detail;
    return "حدث خطأ: " + m + detail;
  }
  function slugify(s) {
    var base = String(s || "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    return base || ("item-" + Date.now().toString(36));
  }
  function show(view) {
    $("view-login").classList.toggle("hidden", view !== "login");
    $("view-app").classList.toggle("hidden", view !== "app");
  }
  function client() {
    if (sb) return sb;
    if (!window.supabase || !CFG.SUPABASE_URL) return null;
    sb = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_KEY, { auth: { persistSession: true, autoRefreshToken: true } });
    return sb;
  }

  /* ---------- Session & role ---------- */
  function boot() {
    var c = client();
    if (!c) { msg("تعذر الاتصال بقاعدة البيانات. تحقق من ملف config.js.", false); show("login"); return; }
    c.auth.getSession().then(function (r) {
      if (r.data && r.data.session) return enter(r.data.session);
      show("login");
    });
    c.auth.onAuthStateChange(function (event, session) {
      if (event === "SIGNED_OUT") show("login");
    });
  }
  function enter(session) {
    state.session = session;
    return client().rpc("is_admin").then(function (r) {
      if (r.error) {
        msg("تعذر التحقق من الصلاحية. التفاصيل: " + r.error.message, false);
        show("login");
        return;
      }
      if (r.data !== true) {
        msg("هذا الحساب لا يملك صلاحية المدير. المعرّف: " + session.user.id, false);
        client().auth.signOut();
        show("login");
        return;
      }
      $("whoami").textContent = "مسجّل الدخول: " + session.user.email;
      show("app");
      return loadAll();
    });
  }

  $("login-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var email = $("l-email").value.trim(), pass = $("l-pass").value;
    if (!email || !pass) { msg("أدخل البريد وكلمة المرور.", false); return; }
    client().auth.signInWithPassword({ email: email, password: pass }).then(function (r) {
      if (r.error) { msg("بيانات الدخول غير صحيحة.", false); return; }
      $("l-pass").value = "";
      enter(r.data.session);
    });
  });
  $("btn-logout").addEventListener("click", function () {
    client().auth.signOut().then(function () { show("login"); msg("تم تسجيل الخروج بأمان.", true); });
  });

  /* ---------- Load data ---------- */
  function loadAll() {
    var c = client();
    return Promise.all([
      c.from("categories").select("*").order("sort_order"),
      c.from("services").select("*").order("sort_order"),
      c.from("site_settings").select("*")
    ]).then(function (res) {
      if (res[0].error || res[1].error || res[2].error) { msg(errText(res[0].error || res[1].error || res[2].error), false); return; }
      state.cats = res[0].data || [];
      state.svcs = res[1].data || [];
      state.content = {};
      state.contact = {};
      (res[2].data || []).forEach(function (row) {
        if (row.key === "content") state.content = row.value || {};
        if (row.key === "contact") state.contact = row.value || {};
      });
      renderServices();
      renderCategories();
      renderContent();
      renderContact();
    });
  }

  /* ---------- Tabs ---------- */
  document.querySelectorAll(".tabs button").forEach(function (b) {
    b.addEventListener("click", function () {
      document.querySelectorAll(".tabs button").forEach(function (x) { x.classList.remove("on"); });
      b.classList.add("on");
      ["services", "categories", "pages", "contact", "analytics", "account"].forEach(function (t) {
        $("tab-" + t).classList.toggle("hidden", t !== b.dataset.tab);
      });
      if (b.dataset.tab === "analytics") loadAnalytics();
    });
  });

  /* ---------- Services ---------- */
  function catName(slug) {
    var c = state.cats.filter(function (x) { return x.slug === slug; })[0];
    return c ? c.name_ar + " / " + c.name_en : "—";
  }
  function renderServices() {
    var cats = state.cats.map(function (c) { return '<option value="' + esc(c.slug) + '">' + esc(c.name_ar) + "</option>"; }).join("");
    $("svc-cat").innerHTML = cats;
    if (!state.svcs.length) {
      $("svc-list").innerHTML = '<p class="hint">لا توجد خدمات بعد. اضغط "تحميل الخدمات الافتراضية" للبدء، ثم عدّل النصوص.</p>';
      return;
    }
    var rows = state.svcs.map(function (s) {
      return "<tr>" +
        "<td><strong>" + esc(s.title_ar) + "</strong><br><span class=\"hint\" dir=\"ltr\">" + esc(s.title_en) + "</span></td>" +
        "<td>" + esc(catName(s.category_slug)) + "</td>" +
        "<td>" + esc(s.sort_order) + "</td>" +
        '<td><button class="btn btn-ghost" data-act="svc-pub" data-slug="' + esc(s.slug) + '" type="button">' + (s.is_published ? "منشورة" : "مخفية") + "</button></td>" +
        '<td><div class="row-actions"><button class="btn btn-ghost" data-act="svc-edit" data-slug="' + esc(s.slug) + '" type="button">تعديل</button>' +
        '<button class="btn btn-danger" data-act="svc-del" data-slug="' + esc(s.slug) + '" type="button">حذف</button></div></td>' +
        "</tr>";
    }).join("");
    $("svc-list").innerHTML = '<div style="overflow-x:auto"><table><thead><tr><th>الخدمة</th><th>التصنيف</th><th>الترتيب</th><th>الحالة</th><th>إجراءات</th></tr></thead><tbody>' + rows + "</tbody></table></div>";
  }
  function openSvcForm(s) {
    $("svc-form-wrap").classList.remove("hidden");
    $("svc-form-title").textContent = s ? "تعديل خدمة" : "خدمة جديدة";
    $("svc-id").value = s ? s.slug : "";
    $("svc-title-ar").value = s ? s.title_ar : "";
    $("svc-title-en").value = s ? s.title_en : "";
    $("svc-desc-ar").value = s ? (s.desc_ar || "") : "";
    $("svc-desc-en").value = s ? (s.desc_en || "") : "";
    $("svc-cat").value = s ? s.category_slug : (state.cats[0] ? state.cats[0].slug : "");
    $("svc-sort").value = s ? s.sort_order : (state.svcs.length + 1);
    $("svc-pub").checked = s ? !!s.is_published : true;
    $("svc-form-wrap").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function closeSvcForm() { $("svc-form-wrap").classList.add("hidden"); $("svc-form").reset(); }
  $("svc-new").addEventListener("click", function () { openSvcForm(null); });
  $("svc-cancel").addEventListener("click", closeSvcForm);
  $("svc-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var ta = $("svc-title-ar").value.trim(), te = $("svc-title-en").value.trim();
    if (!ta || !te) { msg("العنوان مطلوب بالعربية والإنجليزية.", false); return; }
    if (!$("svc-cat").value) { msg("اختر تصنيفاً أولاً.", false); return; }
    var existing = $("svc-id").value;
    var slug = existing || slugify(te);
    var row = {
      slug: slug, category_slug: $("svc-cat").value,
      title_ar: ta, title_en: te,
      desc_ar: $("svc-desc-ar").value.trim(), desc_en: $("svc-desc-en").value.trim(),
      sort_order: parseInt($("svc-sort").value, 10) || 0,
      is_published: $("svc-pub").checked
    };
    client().from("services").upsert(row, { onConflict: "slug" }).then(function (r) {
      if (r.error) { msg(errText(r.error), false); return; }
      msg("تم حفظ الخدمة.", true);
      closeSvcForm();
      loadAll();
    });
  });
  $("svc-list").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-act]");
    if (!b) return;
    var slug = b.dataset.slug;
    var s = state.svcs.filter(function (x) { return x.slug === slug; })[0];
    if (!s) return;
    if (b.dataset.act === "svc-edit") openSvcForm(s);
    if (b.dataset.act === "svc-pub") {
      client().from("services").update({ is_published: !s.is_published }).eq("slug", slug).then(function (r) {
        if (r.error) { msg(errText(r.error), false); return; }
        msg(s.is_published ? "أُخفيت الخدمة عن الزوار." : "نُشرت الخدمة.", true);
        loadAll();
      });
    }
    if (b.dataset.act === "svc-del") {
      if (!confirm("حذف الخدمة \"" + s.title_ar + "\" نهائياً؟ لا يمكن التراجع.")) return;
      client().from("services").delete().eq("slug", slug).then(function (r) {
        if (r.error) { msg(errText(r.error), false); return; }
        msg("تم حذف الخدمة.", true);
        loadAll();
      });
    }
  });

  /* ---------- Categories ---------- */
  function renderCategories() {
    if (!state.cats.length) { $("cat-list").innerHTML = '<p class="hint">لا توجد تصنيفات بعد.</p>'; return; }
    var rows = state.cats.map(function (c) {
      var count = state.svcs.filter(function (s) { return s.category_slug === c.slug; }).length;
      return "<tr><td><strong>" + esc(c.name_ar) + "</strong><br><span class=\"hint\" dir=\"ltr\">" + esc(c.name_en) + "</span></td>" +
        "<td>" + esc(c.sort_order) + "</td><td>" + count + "</td>" +
        '<td><button class="btn btn-ghost" data-cact="cat-pub" data-slug="' + esc(c.slug) + '" type="button">' + (c.is_published ? "منشور" : "مخفي") + "</button></td>" +
        '<td><div class="row-actions"><button class="btn btn-ghost" data-cact="cat-edit" data-slug="' + esc(c.slug) + '" type="button">تعديل</button>' +
        '<button class="btn btn-danger" data-cact="cat-del" data-slug="' + esc(c.slug) + '" type="button">حذف</button></div></td></tr>';
    }).join("");
    $("cat-list").innerHTML = '<div style="overflow-x:auto"><table><thead><tr><th>التصنيف</th><th>الترتيب</th><th>عدد الخدمات</th><th>الحالة</th><th>إجراءات</th></tr></thead><tbody>' + rows + "</tbody></table></div>";
  }
  function openCatForm(c) {
    $("cat-form-wrap").classList.remove("hidden");
    $("cat-form-title").textContent = c ? "تعديل تصنيف" : "تصنيف جديد";
    $("cat-slug").value = c ? c.slug : "";
    $("cat-ar").value = c ? c.name_ar : "";
    $("cat-en").value = c ? c.name_en : "";
    $("cat-sort").value = c ? c.sort_order : (state.cats.length + 1);
    $("cat-pub").checked = c ? !!c.is_published : true;
    var f = { imp: "importance", scope: "scope", ben: "beneficiaries", mat: "materials" };
    Object.keys(f).forEach(function (k) {
      $("cat-" + k + "-ar").value = c ? (c[f[k] + "_ar"] || "") : "";
      $("cat-" + k + "-en").value = c ? (c[f[k] + "_en"] || "") : "";
    });
    $("cat-form-wrap").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  $("cat-new").addEventListener("click", function () { openCatForm(null); });
  $("cat-cancel").addEventListener("click", function () { $("cat-form-wrap").classList.add("hidden"); });
  $("cat-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var ar = $("cat-ar").value.trim(), en = $("cat-en").value.trim();
    if (!ar || !en) { msg("اسم التصنيف مطلوب بالعربية والإنجليزية.", false); return; }
    var existing = $("cat-slug").value;
    var row = {
      slug: existing || slugify(en), name_ar: ar, name_en: en,
      sort_order: parseInt($("cat-sort").value, 10) || 0,
      is_published: $("cat-pub").checked,
      importance_ar: $("cat-imp-ar").value, importance_en: $("cat-imp-en").value,
      scope_ar: $("cat-scope-ar").value, scope_en: $("cat-scope-en").value,
      beneficiaries_ar: $("cat-ben-ar").value, beneficiaries_en: $("cat-ben-en").value,
      materials_ar: $("cat-mat-ar").value, materials_en: $("cat-mat-en").value
    };
    client().from("categories").upsert(row, { onConflict: "slug" }).then(function (r) {
      if (r.error) { msg(errText(r.error), false); return; }
      msg("تم حفظ التصنيف.", true);
      $("cat-form-wrap").classList.add("hidden");
      loadAll();
    });
  });
  $("cat-list").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-cact]");
    if (!b) return;
    var slug = b.dataset.slug;
    var c = state.cats.filter(function (x) { return x.slug === slug; })[0];
    if (!c) return;
    if (b.dataset.cact === "cat-edit") openCatForm(c);
    if (b.dataset.cact === "cat-pub") {
      client().from("categories").update({ is_published: !c.is_published }).eq("slug", slug).then(function (r) {
        if (r.error) { msg(errText(r.error), false); return; }
        msg(c.is_published ? "أُخفي التصنيف عن الزوار." : "نُشر التصنيف.", true);
        loadAll();
      });
    }
    if (b.dataset.cact === "cat-del") {
      var count = state.svcs.filter(function (s) { return s.category_slug === slug; }).length;
      if (count) { msg("لا يمكن حذف تصنيف يحتوي على " + count + " خدمة. انقلها إلى تصنيف آخر أولاً، أو أخفِ التصنيف.", false); return; }
      if (!confirm("حذف التصنيف \"" + c.name_ar + "\" نهائياً؟")) return;
      client().from("categories").delete().eq("slug", slug).then(function (r) {
        if (r.error) { msg(errText(r.error), false); return; }
        msg("تم حذف التصنيف.", true);
        loadAll();
      });
    }
  });

  /* ---------- Import defaults ---------- */
  $("btn-import").addEventListener("click", function () {
    if (!confirm("سيتم إضافة التصنيفات والخدمات الافتراضية، وتحديث الموجود منها بنفس الرمز. هل تريد المتابعة؟")) return;
    var cats = SEED.categories.map(function (c, i) {
      return {
        slug: c.slug, name_ar: c.ar, name_en: c.en, sort_order: i + 1, is_published: c.published,
        importance_ar: c.importance.ar, importance_en: c.importance.en,
        scope_ar: c.scope.ar, scope_en: c.scope.en,
        beneficiaries_ar: c.beneficiaries.ar, beneficiaries_en: c.beneficiaries.en,
        materials_ar: c.materials.ar, materials_en: c.materials.en
      };
    });
    var svcs = SEED.services.map(function (s, i) {
      return { slug: s[0], category_slug: s[1], title_ar: s[2], title_en: s[3], desc_ar: s[4], desc_en: s[5], sort_order: i + 1, is_published: true };
    });
    client().from("categories").upsert(cats, { onConflict: "slug" }).then(function (r) {
      if (r.error) { msg(errText(r.error), false); return; }
      return client().from("services").upsert(svcs, { onConflict: "slug" }).then(function (r2) {
        if (r2.error) { msg(errText(r2.error), false); return; }
        msg("تم تحميل التصنيفات والخدمات الافتراضية. عدّل النصوص حسب احتياجك.", true);
        loadAll();
      });
    });
  });

  /* ---------- Page content ---------- */
  function renderContent() {
    var html = CONTENT_FIELDS.map(function (f) {
      var v = state.content[f[0]] || {};
      var input = f[2] === "area"
        ? '<textarea id="ct-' + f[0] + '-ar">' + esc(v.ar || "") + "</textarea>"
        : '<input id="ct-' + f[0] + '-ar" value="' + esc(v.ar || "") + '">';
      var inputEn = f[2] === "area"
        ? '<textarea dir="ltr" id="ct-' + f[0] + '-en">' + esc(v.en || "") + "</textarea>"
        : '<input dir="ltr" id="ct-' + f[0] + '-en" value="' + esc(v.en || "") + '">';
      return '<div class="full"><h3 style="margin:8px 0 4px">' + esc(f[1]) + "</h3></div>" +
        '<div><label for="ct-' + f[0] + '-ar">عربي</label>' + input + "</div>" +
        '<div><label for="ct-' + f[0] + '-en">English</label>' + inputEn + "</div>";
    }).join("");
    $("content-fields").innerHTML = html;
  }
  $("content-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var out = {};
    CONTENT_FIELDS.forEach(function (f) {
      out[f[0]] = { ar: $("ct-" + f[0] + "-ar").value, en: $("ct-" + f[0] + "-en").value };
    });
    client().from("site_settings").upsert({ key: "content", value: out, updated_at: new Date().toISOString() }, { onConflict: "key" }).then(function (r) {
      if (r.error) { msg(errText(r.error), false); return; }
      msg("تم حفظ محتوى الصفحات.", true);
      loadAll();
    });
  });

  /* ---------- Contact ---------- */
  function renderContact() {
    var c = state.contact || {};
    $("ct-wa").value = c.whatsapp || "";
    $("ct-email").value = c.email || "";
    $("ct-fb").value = c.facebook || "";
    $("ct-ig").value = c.instagram || "";
  }
  $("contact-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var wa = $("ct-wa").value.replace(/\D/g, "");
    var email = $("ct-email").value.trim();
    if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { msg("البريد الإلكتروني غير صحيح.", false); return; }
    var value = { whatsapp: wa, email: email, facebook: $("ct-fb").value.trim(), instagram: $("ct-ig").value.trim() };
    client().from("site_settings").upsert({ key: "contact", value: value, updated_at: new Date().toISOString() }, { onConflict: "key" }).then(function (r) {
      if (r.error) { msg(errText(r.error), false); return; }
      msg("تم حفظ معلومات التواصل.", true);
      loadAll();
    });
  });

  /* ---------- Analytics (real counts only) ---------- */
  function dayKey(d) {
    var m = ("0" + (d.getMonth() + 1)).slice(-2), day = ("0" + d.getDate()).slice(-2);
    return d.getFullYear() + "-" + m + "-" + day;
  }
  function topList(map, limit) {
    return Object.keys(map).map(function (k) { return [k, map[k]]; })
      .sort(function (a, b) { return b[1] - a[1]; }).slice(0, limit);
  }
  function listHtml(items, labelFn) {
    if (!items.length) return '<p class="hint">لا توجد بيانات بعد.</p>';
    return "<ul style=\"padding-inline-start:18px\">" + items.map(function (i) {
      return "<li>" + esc(labelFn(i[0])) + " — <strong>" + i[1] + "</strong></li>";
    }).join("") + "</ul>";
  }
  function loadAnalytics() {
    var since = new Date(Date.now() - 30 * 864e5).toISOString();
    client().from("analytics_events").select("event_type,path,service_slug,referrer_host,created_at")
      .gte("created_at", since).order("created_at", { ascending: false }).limit(20000)
      .then(function (r) {
        if (r.error) { $("an-cards").innerHTML = '<p class="hint">' + esc(errText(r.error)) + "</p>"; return; }
        var rows = r.data || [];
        var weekAgo = Date.now() - 7 * 864e5;
        var pv = 0, pv7 = 0, sv = 0, wa = 0;
        var days = {}, pages = {}, svcs = {}, src = {};
        var now = new Date();
        for (var i = 13; i >= 0; i--) { var d = new Date(now); d.setDate(now.getDate() - i); days[dayKey(d)] = 0; }
        rows.forEach(function (x) {
          var t = new Date(x.created_at).getTime();
          if (x.event_type === "pageview") {
            pv++;
            if (t >= weekAgo) pv7++;
            var k = dayKey(new Date(x.created_at));
            if (k in days) days[k]++;
            pages[x.path || "/"] = (pages[x.path || "/"] || 0) + 1;
            var s = x.referrer_host || "direct";
            src[s] = (src[s] || 0) + 1;
          }
          if (x.event_type === "service_view" && x.service_slug) { sv++; svcs[x.service_slug] = (svcs[x.service_slug] || 0) + 1; }
          if (x.event_type === "whatsapp_click") wa++;
        });
        $("an-cards").innerHTML =
          '<div class="stat"><div class="n">' + pv + '</div><div class="l">زيارات الصفحات (30 يوماً)</div></div>' +
          '<div class="stat"><div class="n">' + pv7 + '</div><div class="l">زيارات آخر 7 أيام</div></div>' +
          '<div class="stat"><div class="n">' + sv + '</div><div class="l">مشاهدات صفحات الخدمات</div></div>' +
          '<div class="stat"><div class="n">' + wa + '</div><div class="l">نقرات واتساب</div></div>' +
          '<div class="stat"><div class="n" style="font-size:1rem">غير متاح</div><div class="l">الزوار الفريدون (لا نتتبع الهويات)</div></div>';
        var max = Math.max.apply(null, Object.keys(days).map(function (k) { return days[k]; }).concat([1]));
        $("an-bars").innerHTML = Object.keys(days).map(function (k) {
          var h = Math.round((days[k] / max) * 100);
          return '<div style="height:' + Math.max(h, 2) + '%"><b>' + days[k] + "</b><span>" + k.slice(5) + "</span></div>";
        }).join("");
        $("an-pages").innerHTML = listHtml(topList(pages, 8), function (p) { return p; });
        $("an-services").innerHTML = listHtml(topList(svcs, 8), function (slug) {
          var s = state.svcs.filter(function (x) { return x.slug === slug; })[0];
          return s ? s.title_ar : slug;
        });
        $("an-sources").innerHTML = listHtml(topList(src, 8), function (h) { return h; });
      });
  }
  $("an-refresh").addEventListener("click", loadAnalytics);

  /* ---------- Account ---------- */
  $("pass-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var a = $("pw1").value, b = $("pw2").value;
    if (a.length < 8) { msg("كلمة المرور يجب أن تكون 8 أحرف على الأقل.", false); return; }
    if (a !== b) { msg("كلمتا المرور غير متطابقتين.", false); return; }
    client().auth.updateUser({ password: a }).then(function (r) {
      if (r.error) { msg("تعذر تغيير كلمة المرور: " + r.error.message, false); return; }
      $("pw1").value = ""; $("pw2").value = "";
      msg("تم تغيير كلمة المرور بنجاح.", true);
    });
  });

  boot();
})();
