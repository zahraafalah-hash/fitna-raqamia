(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const WORKS = window.WORKS || [];

  const SIT = {
    bill:     { short: "فاتورة الكهرباء", name: "فاتورة الكهرباء",             color: "var(--yellow)", icon: "assets/img/bulb.svg" },
    ai:       { short: "الذكاء الاصطناعي", name: "الذكاء الاصطناعي يعرف أسراري", color: "var(--blue)",   icon: "assets/img/app-icon.svg" },
    location: { short: "موقعي مكشوف", name: "موقعي مكشوف",                 color: "var(--pink)",   icon: "assets/img/cursor.svg" },
    sticker:  { short: "صورتي ستيكر", name: "صورتي أصبحت ستيكر",           color: "var(--teal)",   icon: "assets/img/shield.svg" },
    rumor:    { short: "خبر صدّقته", name: "خبر صدّقته ونشرته",           color: "#8b3fb0",       icon: "assets/img/wifi.svg" }
  };
  const TYPE = {
    video: "فيديو", image: "صورة", pdf: "PDF", presentation: "عرض",
    book: "كتاب رقمي", interactive: "نشاط تفاعلي"
  };
  const TYPE_ICON = {
    video: '<path d="M8 5v14l11-7z" fill="currentColor"/>',
    image: '<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="9" cy="10" r="1.6" fill="currentColor"/><path d="M21 16l-5-5-8 8"/>',
    pdf: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/>',
    presentation: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v4M8 20h8"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>',
    interactive: '<path d="M6 9h4M8 7v4"/><circle cx="15.5" cy="9.5" r="1" fill="currentColor"/><circle cx="17.5" cy="12" r="1" fill="currentColor"/><path d="M6 4h12a4 4 0 0 1 4 4v5a4 4 0 0 1-7 2.6L14 14h-4l-1 1.6A4 4 0 0 1 2 13V8a4 4 0 0 1 4-4z"/>'
  };
  const icon = t => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${TYPE_ICON[t] || ""}</svg>`;
  const PLACE = { 1: "الأول", 2: "الثاني", 3: "الثالث" };
  const winText = w => `فائز بالمركز ${PLACE[w.win]}`;
  const CUP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4h10v6a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 15v4M8.5 20h7"/></svg>';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const toAr = n => String(n).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]);

  /* ---------- Smooth scroll ---------- */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  const scrollToEl = el => {
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -80 });
    else el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href");
    if (id.length < 2) return;
    const el = $(id);
    if (!el) return;
    e.preventDefault();
    requestAnimationFrame(() => { lenis && lenis.resize(); scrollToEl(id === "#top" ? document.body : el); });
  });

  /* ---------- Header ---------- */
  const hdr = $("#hdr");
  let lastY = 0;
  const onScroll = () => {
    const y = window.scrollY;
    hdr.classList.toggle("scrolled", y > 20);
    hdr.classList.toggle("hide", y > 500 && y > lastY + 4 && !document.body.classList.contains("modal-open"));
    if (y < lastY - 4 || y < 500) hdr.classList.remove("hide");
    lastY = y;
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Word-by-word splitting ---------- */
  $$("[data-split]").forEach(el => {
    let i = 0;
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(" "); return; }
            const w = document.createElement("span");
            w.className = "w";
            w.innerHTML = `<span style="--i:${i++}">${esc(part)}</span>`;
            frag.append(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) {
          const w = document.createElement("span");
          w.className = "w";
          const inner = document.createElement("span");
          inner.style.setProperty("--i", i++);
          n.replaceWith(w);
          inner.append(n);
          w.append(inner);
        }
      });
    };
    walk(el);
    el.classList.add("split");
  });

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target;
      el.classList.add("in");
      if (el.dataset.count !== undefined) countUp(el);
      if (el.id === "sticker") setTimeout(() => el.classList.add("done"), reduce ? 0 : 1050);
      io.unobserve(el);
    });
  }, { threshold: 0.18, rootMargin: "0px 0px -6% 0px" });
  const observe = () => $$(".split:not(.in), .reveal:not(.in), .mini:not(.in), #sticker, [data-count], #giant").forEach(el => io.observe(el));

  function countUp(el) {
    const target = +el.dataset.count;
    if (reduce) { el.textContent = toAr(target); return; }
    const t0 = performance.now(), dur = 1400;
    const step = t => {
      const p = Math.min(1, (t - t0) / dur);
      el.textContent = toAr(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ---------- Sticker tilt ---------- */
  const sticker = $("#sticker"), sw = $("#stickerWrap");
  if (finePointer && !reduce && sticker) {
    sw.addEventListener("pointermove", e => {
      const r = sw.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      sticker.style.setProperty("--ry", `${x * 16}deg`);
      sticker.style.setProperty("--rx", `${-y * 16}deg`);
    });
    sw.addEventListener("pointerleave", () => { sticker.style.setProperty("--ry", "0deg"); sticker.style.setProperty("--rx", "0deg"); });
  }

  /* ---------- Gallery ---------- */
  const schools = [...new Set(WORKS.map(w => w.school))];
  $("#schoolsCount").dataset.count = schools.length;
  function thumbHTML(w) {
    const s = SIT[w.situation];
    if (w.thumb) return `<img src="${w.thumb}" alt="" loading="lazy" decoding="async">`;
    return `<div class="ph" style="--c:${s.color}"><img src="${s.icon}" alt=""></div>`;
  }
  function cardHTML(w, i) {
    const s = SIT[w.situation];
    return `<button class="card${w.broken ? " broken" : ""}" type="button" data-id="${w.id}" style="--i:${Math.min(i, 8)};--c:${s.color}" ${w.broken ? 'aria-disabled="true"' : ""} aria-label="${esc(TYPE[w.type])}: ${esc(w.school)}، ${esc(w.student)}${w.win ? `، ${winText(w)}` : ""}">
        <div class="th">${thumbHTML(w)}<span class="type">${icon(w.type)}${TYPE[w.type]}</span>${w.type === "video" ? `<span class="play">${icon("video")}</span>` : ""}${w.win ? `<span class="win">${CUP}${winText(w)}</span>` : ""}</div>
        <div class="body"><span class="sch">${esc(w.school)}</span><span class="meta"><span class="stage">${esc(w.stage)}</span>${esc(w.student)}</span></div>
      </button>`;
  }
  function render() {
    $$(".cards[data-sit]").forEach(box => {
      const k = box.dataset.sit, list = WORKS.filter(w => w.situation === k);
      box.innerHTML = list.map(cardHTML).join("");
      const n = $(`[data-n="${k}"]`);
      if (n) n.textContent = `${toAr(list.length)} ${list.length > 10 ? "عملاً" : "أعمال"}`;
    });
    lenis && lenis.resize();
  }
  document.addEventListener("click", e => {
    const c = e.target.closest(".card"); if (!c) return;
    const w = WORKS.find(x => x.id === c.dataset.id);
    if (!w || w.broken) return;
    openModal(w);
  });

  /* ---------- Modal ---------- */
  const modal = $("#modal"), stage = $("#mStage");
  let lastFocus = null;
  function openModal(w) {
    lastFocus = document.activeElement;
    const s = SIT[w.situation];
    if (w.type === "video") {
      stage.innerHTML = `<video src="${w.file}" poster="${w.thumb || ""}" controls controlsList="nodownload noremoteplayback" disablePictureInPicture playsinline preload="metadata"></video>`;
    } else if (w.type === "image") {
      stage.innerHTML = `<img src="${w.file}" alt="${esc(s.name)}، عمل ${esc(w.student)}">`;
    } else if (w.url) {
      stage.innerHTML = `<div class="cover">${w.thumb ? `<img src="${w.thumb}" alt="">` : `<div class="ph" style="--c:${s.color}"><img src="${s.icon}" alt=""></div>`}</div>`;
    } else if (w.pages) {
      stage.innerHTML = `<div class="pages">${Array.from({ length: w.pages }, (_, i) => `<img src="media/pages/${w.id}/${i + 1}.jpg" alt="صفحة ${toAr(i + 1)}" loading="${i < 2 ? "eager" : "lazy"}">`).join("")}</div>`;
    }
    const tag = $("#mTag"); tag.style.setProperty("--c", s.color); $("span", tag).textContent = s.name;
    const win = $("#mWin"); win.hidden = !w.win;
    win.innerHTML = w.win ? `${CUP}<span>${winText(w)} في المرحلة ${esc(w.stage)}</span>` : "";
    $("#mTitle").textContent = w.school;
    $("#mDl").innerHTML = [
      ["الطالب/ة", w.student], ["المرحلة", w.stage], ["المعلم/ة المشرف/ة", w.teacher], ["نوع العمل", TYPE[w.type]]
    ].map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("");
    const open = $("#mOpen");
    if (w.url) { open.hidden = false; open.href = w.url; open.firstChild.textContent = w.type === "book" ? "افتح الكتاب " : "افتح النشاط "; }
    else open.hidden = true;
    const note = $("#mNote"); note.hidden = !w.note; note.textContent = w.note || "";
    modal.classList.add("open");
    document.body.classList.add("modal-open");
    document.documentElement.style.overflow = "hidden";
    lenis && lenis.stop();
    requestAnimationFrame(() => requestAnimationFrame(() => modal.classList.add("show")));
    stage.scrollTop = 0;
    $(".m-scroll", modal).scrollTop = 0;
    $(".x", modal).focus({ preventScroll: true });
    const v = $("video", stage); if (v) v.play().catch(() => {});
  }
  function closeModal() {
    if (!modal.classList.contains("open")) return;
    modal.classList.remove("show");
    const v = $("video", stage); if (v) v.pause();
    setTimeout(() => { modal.classList.remove("open"); stage.innerHTML = ""; }, reduce ? 0 : 350);
    document.body.classList.remove("modal-open");
    document.documentElement.style.overflow = "";
    lenis && lenis.start();
    lastFocus && lastFocus.focus({ preventScroll: true });
  }
  modal.addEventListener("click", e => { if (e.target.closest("[data-close]")) closeModal(); });
  document.addEventListener("keydown", e => {
    if (!modal.classList.contains("open")) return;
    if (e.key === "Escape") closeModal();
    if (e.key === "Tab") {
      const f = $$("button, a[href]:not([hidden]), video", modal).filter(x => !x.hidden);
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- منصة الفائزين ---------- */
  const pod = $("#pod"), podRow = $("#podRow");
  const MEDAL = { 1: ["#fdc804", "#e0a100"], 2: ["#40d1be", "#0a8f88"], 3: ["#ff8fbb", "#d6336f"] };
  const medal = n => {
    const pts = Array.from({ length: 40 }, (_, i) => {
      const r = i % 2 ? 57 : 64, a = i * Math.PI / 20;
      return `${(70 + r * Math.sin(a)).toFixed(1)},${(66 - r * Math.cos(a)).toFixed(1)}`;
    }).join(" ");
    return `<svg class="medal" viewBox="0 0 140 172" aria-hidden="true"><path d="M42 110l-14 60 22-12 16 12 8-56z" fill="#e20263"/><path d="M98 110l14 60-22-12-16 12-8-56z" fill="#029bf3"/><polygon points="${pts}" fill="${MEDAL[n][1]}"/><circle cx="70" cy="66" r="48" fill="${MEDAL[n][0]}" stroke="#fff" stroke-width="3"/><text x="70" y="87" text-anchor="middle" font-weight="700" font-size="60" fill="#3e0450">${n}</text></svg>`;
  };
  function showPodium(st) {
    $("#podTitle em").textContent = `المرحلة ${st}`;
    $$(".pod-tabs button").forEach(b => b.setAttribute("aria-pressed", b.dataset.stage === st));
    podRow.innerHTML = [1, 2, 3].map(n => {
      const w = WORKS.find(x => x.win === n && x.stage === st);
      if (!w) return "";
      return `<div class="pc n${n}">${medal(n)}<div class="pn">${esc(w.student)}</div><div class="lid"></div>
        <div class="blk"><b class="pl">المركز ${PLACE[n]}</b><span class="ps">مدرسة ${esc(w.school)}</span><span class="pt">بإشراف أ. ${esc(w.podiumTeacher || w.teacher)}</span><button class="pw" type="button" data-work="${w.id}" aria-label="شاهد عمل ${esc(w.student)}">شاهد العمل</button></div></div>`;
    }).join("");
  }
  let podOpener = null;
  function openPodium(opener) {
    podOpener = opener;
    showPodium("الإعدادية");
    pod.classList.add("open");
    document.body.classList.add("modal-open");
    document.documentElement.style.overflow = "hidden";
    lenis && lenis.stop();
    requestAnimationFrame(() => requestAnimationFrame(() => pod.classList.add("show")));
    $(".x", pod).focus({ preventScroll: true });
  }
  function closePodium() {
    pod.classList.remove("show", "open");
    document.body.classList.remove("modal-open");
    document.documentElement.style.overflow = "";
    lenis && lenis.start();
    podOpener && podOpener.focus({ preventScroll: true });
  }
  $$("[data-pod]").forEach(b => b.addEventListener("click", () => openPodium(b)));
  pod.addEventListener("click", e => {
    if (e.target.closest("[data-close]")) return closePodium();
    const tab = e.target.closest("[data-stage]");
    if (tab) return showPodium(tab.dataset.stage);
    const b = e.target.closest("[data-work]");
    if (b) { closePodium(); openModal(WORKS.find(w => w.id === b.dataset.work)); }
  });
  document.addEventListener("keydown", e => {
    if (!pod.classList.contains("open")) return;
    if (e.key === "Escape") closePodium();
    if (e.key === "Tab") {
      const f = $$("button", pod), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- منع حفظ الأعمال (يصعّب التحميل ولا يمنعه تماماً) ---------- */
  const PROTECTED = ".card, .stage-v";
  ["contextmenu", "dragstart"].forEach(ev => document.addEventListener(ev, e => {
    if (e.target.closest && e.target.closest(PROTECTED)) e.preventDefault();
  }));
  document.addEventListener("keydown", e => {
    if ((e.ctrlKey || e.metaKey) && e.code === "KeyS") e.preventDefault();
  });

  /* ---------- Marquee ---------- */
  const concepts = ["التحقق من المصدر", "الخصوصية", "الاحتيال الإلكتروني", "البصمة الرقمية", "التنمّر الإلكتروني", "كلمات مرور قوية", "التفكير قبل النشر", "حماية الموقع الجغرافي", "الإبلاغ عن الإساءة", "احترام الآخرين", "الروابط المشبوهة", "الذكاء الاصطناعي الآمن", "الإشاعات", "المواطنة الرقمية"];
  const cs = ["var(--yellow)", "var(--teal)", "var(--pink)", "var(--blue)"];
  const pillC = (t, i) => `<span class="pill${i % 5 === 2 ? " hl" : ""}"><i style="--c:${cs[i % 4]}"></i>${esc(t)}</span>`;
  const pillS = (t, i) => `<span class="pill${i % 6 === 3 ? " hl" : ""}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10l9-5 9 5-9 5z"/><path d="M7 12.5V17c3 2 7 2 10 0v-4.5"/></svg>${esc(t)}</span>`;
  const half = Math.ceil(schools.length / 2);
  const rowsData = [
    [schools.slice(0, half).map(pillS).join(""), 70],
    [concepts.map(pillC).join(""), 55],
    [schools.slice(half).map(pillS).join(""), 75]
  ];
  $("#rows").innerHTML = rowsData.map(([h, d], i) => `<div class="row${i === 1 ? " rev" : ""}" style="--dur:${d}s">${h}${reduce ? "" : h}</div>`).join("");

  /* ---------- Footer ---------- */
  $("#schoolList").innerHTML = schools.slice().sort((a, b) => a.localeCompare(b, "ar")).map(s => `<li>${esc(s)}</li>`).join("");
  // حروف «فِطنة رقمية» مع محارف الوصل (ZWJ) حتى تبقى متصلة وهي تظهر حرفاً حرفاً
  const Z = "‍";
  const letters = [["فِ" + Z], [Z + "ط" + Z], [Z + "ن" + Z], [Z + "ة"], [" "], ["ر", "y"], ["ق" + Z, "y"], [Z + "م" + Z, "y"], [Z + "ي" + Z, "y"], [Z + "ة", "y"]];
  const giant = $("#giant");
  giant.innerHTML = `<span aria-hidden="true">${letters.map(([ch, c], i) => ch === " " ? `<span class="ch">&nbsp;</span>` : `<span class="ch${c ? " " + c : ""}" style="--i:${i}">${ch}</span>`).join("")}</span>`;
  const fitGiant = () => {
    giant.style.fontSize = "100px";
    const w = giant.firstElementChild.getBoundingClientRect().width;
    const target = document.documentElement.clientWidth * 0.94;
    giant.style.fontSize = `${Math.floor(100 * target / w)}px`;
  };
  fitGiant();
  document.fonts && document.fonts.ready.then(fitGiant);
  addEventListener("resize", fitGiant);

  /* ---------- Rating ---------- */
  const QUESTIONS = ["هل استفدت من الأعمال المعروضة؟", "هل غيّرت المبادرة نظرتك للأمان الرقمي؟", "هل تتمنى أن تتكرر المبادرة؟"];
  const OPTS = [["😍", "نعم"], ["🙂", "إلى حدٍّ ما"], ["😕", "لا"]];
  const cfg = window.FITNA_CONFIG || {};
  const online = !!(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY);
  const store = {
    get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
  };
  let device = store.get("fitna_device", null);
  if (!device) { device = (crypto.randomUUID ? crypto.randomUUID() : Date.now() + "-" + Math.random().toString(36).slice(2)); store.set("fitna_device", device); }
  const votes = store.get("fitna_votes", {});

  $("#qs").innerHTML = QUESTIONS.map((q, i) => `
    <div class="q reveal" style="--d:${i * 120}ms" data-q="${i + 1}">
      <div class="big" aria-live="polite">؟</div>
      <h3>${q}</h3>
      <div class="opts" role="group" aria-label="${q}">
        ${OPTS.map(([em, l], j) => `<button class="opt" type="button" data-c="${j + 1}" aria-pressed="false"><span class="em" aria-hidden="true">${em}</span><span>${l}</span></button>`).join("")}
      </div>
      <div class="res"><div class="bar"><i></i><i></i><i></i></div><p></p></div>
    </div>`).join("");

  const api = async (fn, body) => {
    const r = await fetch(`${cfg.SUPABASE_URL.replace(/\/$/, "")}/rest/v1/rpc/${fn}`, {
      method: "POST",
      headers: Object.assign({ "Content-Type": "application/json", apikey: cfg.SUPABASE_ANON_KEY },
        cfg.SUPABASE_ANON_KEY.startsWith("eyJ") ? { Authorization: `Bearer ${cfg.SUPABASE_ANON_KEY}` } : {}),
      body: JSON.stringify(body || {})
    });
    if (!r.ok) throw new Error(r.status);
    return r.json();
  };

  function showResult(card, counts) {
    card.classList.add("voted");
    const big = $(".big", card);
    if (!counts) { big.textContent = "شكراً لك"; big.classList.add("small"); $(".res .bar", card).classList.add("none"); $(".res p", card).textContent = "سُجّل رأيك."; return; }
    const total = counts.reduce((a, b) => a + b, 0) || 1;
    const pct = counts.map(n => Math.round(n * 100 / total));
    const target = pct[0];
    if (reduce) big.textContent = toAr(target) + "٪";
    else {
      const t0 = performance.now();
      const step = t => { const p = Math.min(1, (t - t0) / 1200); big.textContent = toAr(Math.round(target * (1 - Math.pow(1 - p, 3)))) + "٪"; if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }
    const bars = $$(".bar i", card);
    requestAnimationFrame(() => bars.forEach((b, i) => b.style.width = pct[i] + "%"));
    $(".res p", card).innerHTML = `<span>${OPTS.map((o, i) => `${o[0]} ${toAr(pct[i])}٪`).join(" · ")}</span><span>${toAr(counts.reduce((a, b) => a + b, 0))} صوت</span>`;
  }

  function markChoice(card, c) { $$(".opt", card).forEach(b => b.setAttribute("aria-pressed", b.dataset.c == c)); }

  $("#qs").addEventListener("click", async e => {
    const b = e.target.closest(".opt"); if (!b) return;
    const card = b.closest(".q"), q = +card.dataset.q, c = +b.dataset.c;
    if (votes[q]) return;
    votes[q] = c; store.set("fitna_votes", votes);
    markChoice(card, c);
    if (!online) { showResult(card, null); return; }
    card.classList.add("voted");
    try { const res = await api("cast_vote", { p_question: q, p_choice: c, p_device: device }); showResult(card, res[q] || res[String(q)]); }
    catch { $(".big", card).textContent = "شكراً لك"; $(".big", card).classList.add("small"); $(".res .bar", card).classList.add("none"); $(".res p", card).textContent = "تعذّر الاتصال الآن، حاول لاحقاً."; }
  });

  (async () => {
    $("#rateNote").textContent = online ? "صوت واحد لكل جهاز في كل سؤال." : "";
    let res = null;
    if (online && Object.keys(votes).length) { try { res = await api("get_results"); } catch {} }
    $$(".q").forEach(card => {
      const q = card.dataset.q;
      if (votes[q]) { markChoice(card, votes[q]); showResult(card, res ? res[q] : (online ? [0, 0, 0] : null)); }
    });
  })();

  render();
  observe();
})();
