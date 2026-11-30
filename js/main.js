/* =========================================================
   Cabinet Dermo Lilyan — interactions
   ========================================================= */
(() => {
  const PHONE = "213542148027";             // 05 42 14 80 27 au format international
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const wa = (msg) => `https://wa.me/${PHONE}?text=${encodeURIComponent(msg)}`;
  const store = {
    get(k){ try { return localStorage.getItem(k); } catch { return null; } },
    set(k,v){ try { localStorage.setItem(k,v); } catch {} }
  };

  let lang = ["ar", "en"].includes(store.get("lilyan-lang")) ? store.get("lilyan-lang") : "fr";
  const T = () => window.DATA[lang];

  /* ---------- WhatsApp links ---------- */
  function wireWA(root = document){
    $$("[data-wa]", root).forEach(a => {
      a.href = wa(a.dataset.wa);
      a.target = "_blank"; a.rel = "noopener";
    });
  }
  wireWA();

  /* ---------- Loader ---------- */
  document.body.classList.add("loading");
  const finishLoad = () => {
    $("#loader").classList.add("done");
    document.body.classList.remove("loading");
    document.body.classList.add("ready");
  };
  setTimeout(finishLoad, 1600); // le script est en bas de page : le DOM est déjà prêt

  /* ---------- Nav ---------- */
  const nav = $("#nav"), fab = $(".fab");
  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle("scrolled", y > 30);
    fab.classList.toggle("show", y > window.innerHeight * .6);
  };
  window.addEventListener("scroll", onScroll, { passive:true }); onScroll();
  $("#burger").addEventListener("click", () => nav.classList.toggle("open"));
  $$("#navLinks a").forEach(a => a.addEventListener("click", () => nav.classList.remove("open")));

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold:.12, rootMargin:"0px 0px -40px 0px" });
  const observeReveals = (root = document) => $$(".reveal:not(.in)", root).forEach((el, i) => {
    el.style.transitionDelay = `${(i % 4) * 80}ms`; io.observe(el);
  });
  observeReveals();

  /* ---------- Counters ---------- */
  const cio = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, end = +el.dataset.count; let n = 0;
    const tick = () => { n += Math.max(1, Math.ceil(end / 30)); el.textContent = Math.min(n, end); if (n < end) requestAnimationFrame(tick); };
    tick(); cio.unobserve(el);
  }), { threshold:1 });
  $$("[data-count]").forEach(el => cio.observe(el));

  /* ---------- Soft cursor ---------- */
  const cur = $(".cursor");
  if (matchMedia("(hover:hover) and (pointer:fine)").matches){
    let x = 0, y = 0, cx = 0, cy = 0;
    window.addEventListener("mousemove", e => { x = e.clientX; y = e.clientY; });
    (function loop(){ cx += (x - cx) * .18; cy += (y - cy) * .18; cur.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(loop); })();
    document.addEventListener("mouseover", e => cur.classList.toggle("big", !!e.target.closest("a,button,.spot,input")));
  }

  /* ---------- Pillar spotlight ---------- */
  $$(".pillar").forEach(p => p.addEventListener("mousemove", e => {
    const r = p.getBoundingClientRect();
    p.style.setProperty("--mx", `${e.clientX - r.left}px`);
    p.style.setProperty("--my", `${e.clientY - r.top}px`);
  }));

  /* ---------- Laser demo : hairs vanish as the beam passes ---------- */
  $$(".laser-demo__skin i").forEach((h, i, all) => h.style.setProperty("--d", `${(i + .5) / all.length * 4}s`));

  /* =========================================================
     FACE MAP
     ========================================================= */
  const spotsG = $("#spots"), face = $("#face"), card = $("#fmCard"), chips = $("#fmChips");
  let activeZone = null;
  const SVGNS = "http://www.w3.org/2000/svg";

  function buildFace(){
    spotsG.innerHTML = ""; chips.innerHTML = "";
    const base = window.DATA.fr.zones;
    T().zones.forEach((z, i) => {
      const { x, y } = base[i];
      const g = document.createElementNS(SVGNS, "g");
      g.setAttribute("class", "spot"); g.setAttribute("tabindex", "0"); g.setAttribute("role", "button");
      g.setAttribute("aria-label", z.zone); g.dataset.id = z.id;
      const left = x > 200;
      g.innerHTML = `<circle class="halo" cx="${x}" cy="${y}" r="6"/><circle class="core" cx="${x}" cy="${y}" r="5"/>
        <text x="${left ? x + 14 : x - 14}" y="${y + 4}" text-anchor="${left ? "start" : "end"}">${z.zone}</text>`;
      g.addEventListener("click", () => {
        selectZone(z.id);
        // sur mobile la carte est sous le visage : on la ramène à l'écran
        if (innerWidth < 860) card.scrollIntoView({ behavior:"smooth", block:"center" });
      });
      g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " "){ e.preventDefault(); selectZone(z.id); } });
      spotsG.appendChild(g);

      const b = document.createElement("button");
      b.textContent = z.zone; b.dataset.id = z.id;
      b.addEventListener("click", () => selectZone(z.id));
      chips.appendChild(b);
    });
    if (activeZone) selectZone(activeZone);
  }

  function selectZone(id){
    activeZone = id;
    const z = T().zones.find(z => z.id === id);
    $("#fmZone").textContent = z.zone;
    $("#fmTreat").textContent = z.treat;
    $("#fmDesc").textContent = z.desc;
    $("#fmTime").textContent = z.time;
    $("#fmLast").textContent = z.last;
    const book = $("#fmBook");
    book.href = wa(T().waZone + z.wa); book.target = "_blank"; book.rel = "noopener";
    card.classList.remove("on"); void card.offsetWidth; card.classList.add("on");
    $$(".spot", spotsG).forEach(s => s.classList.toggle("on", s.dataset.id === id));
    $$("button", chips).forEach(s => s.classList.toggle("on", s.dataset.id === id));
  }

  new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting){ face.classList.add("drawn"); o.disconnect(); } }), { threshold:.3 }).observe(face);

  /* =========================================================
     QUIZ
     ========================================================= */
  const stage = $("#qStage"), bar = $("#qBar");
  let answers = [];

  function renderQuiz(){
    const step = answers.length, Q = T().quiz;
    bar.style.width = `${(step / Q.length) * 100}%`;
    if (step >= Q.length) return renderResult();
    const q = Q[step];
    stage.innerHTML = `<div class="q">
      <span class="q__step">${T().step} ${step + 1} / ${Q.length}</span>
      <h3>${q.q}</h3>
      <div class="q__opts">${q.opts.map(o => `<button class="q__opt" data-k="${o.k}"><span>${o.i}</span><b>${o.t}</b><small>${o.s}</small></button>`).join("")}</div>
      ${step ? `<button class="q__back">${T().back}</button>` : ""}
    </div>`;
    $$(".q__opt", stage).forEach(b => b.addEventListener("click", () => { answers.push(b.dataset.k); renderQuiz(); }));
    $(".q__back", stage)?.addEventListener("click", () => { answers.pop(); renderQuiz(); });
  }

  function renderResult(){
    const t = T(), r = t.results[answers[0]];
    const notes = [t.mod[answers[1]], t.mod[answers[2]]].filter(Boolean).join(" ");
    stage.innerHTML = `<div class="result">
      <div class="result__orb"><span>${r.i}</span></div>
      <span class="q__step">${t.rTitle}</span>
      <h3>${r.t}</h3>
      <p>${r.d} ${notes}</p>
      <div class="result__tags">${r.tags.map(x => `<span>${x}</span>`).join("")}</div>
      <div class="result__actions">
        <a class="btn btn--glow" target="_blank" rel="noopener" href="${wa(t.waQuiz + r.t)}">${t.rBook}</a>
        ${answers[2] === "mariage" ? `<a class="btn btn--ghost" href="#mariee">🤍 ${({ ar:"برنامج العروس", en:"Bridal Programme" })[lang] || "Programme Mariée"}</a>` : ""}
        <button class="btn btn--ghost" id="qAgain">${t.rAgain}</button>
      </div></div>`;
    $("#qAgain").addEventListener("click", () => { answers = []; renderQuiz(); });
  }

  /* =========================================================
     BRIDE PLANNER
     ========================================================= */
  const dateInput = $("#weddingDate"), tl = $("#timeline"), countEl = $("#brideCount");
  const DAY = 864e5;
  const today = () => { const d = new Date(); d.setHours(0,0,0,0); return d; };
  const fmt = (d) => d.toLocaleDateString(({ ar:"ar-DZ", en:"en-GB" })[lang] || "fr-FR", { day:"numeric", month:"short", year:"numeric" });

  (function presetDate(){
    const saved = store.get("lilyan-wedding");
    const d = saved ? new Date(saved) : new Date(today().getTime() + 200 * DAY);
    dateInput.value = d.toISOString().slice(0, 10);
    dateInput.min = today().toISOString().slice(0, 10);
  })();

  function renderBride(){
    const t = T();
    if (!dateInput.value){ tl.innerHTML = ""; countEl.innerHTML = ""; return; }
    const wed = new Date(dateInput.value + "T00:00:00");
    const left = Math.round((wed - today()) / DAY);
    countEl.innerHTML = t.bCount(left);
    let nextMarked = false;
    tl.innerHTML = t.bride.map((s, i) => {
      const when = new Date(wed.getTime() + s.d * DAY);
      const diff = Math.round((when - today()) / DAY);
      // étape trop tardive pour un délai court : on la marque comme « à adapter »
      const past = diff < 0;
      let cls = past ? "past" : "";
      if (!past && !nextMarked){ cls = "next"; nextMarked = true; }
      const label = past ? t.bPast : (cls === "next" ? `${t.bNext} · ${t.bIn(diff)}` : t.bIn(diff));
      return `<li class="tl ${cls}" style="animation-delay:${i * 90}ms">
        <span class="tl__when">${label}</span>
        <h4>${s.t}</h4><p>${s.p}${past && left > 0 && s.d < 0 ? " " + t.bTooLate : ""}</p>
        <span class="tl__date">${fmt(when)}</span></li>`;
    }).join("");
  }
  dateInput.addEventListener("change", () => { store.set("lilyan-wedding", dateInput.value); renderBride(); });

  // pétales qui tombent
  const petals = $(".bride__petals");
  for (let i = 0; i < 16; i++){
    const p = document.createElement("i");
    p.style.left = `${Math.random() * 100}%`;
    p.style.animationDuration = `${10 + Math.random() * 12}s`;
    p.style.animationDelay = `${-Math.random() * 20}s`;
    p.style.setProperty("--dx", `${(Math.random() - .5) * 200}px`);
    p.style.transform = `scale(${.5 + Math.random()})`;
    petals.appendChild(p);
  }

  /* =========================================================
     LANGUAGE (FR / AR)
     ========================================================= */
  const nodes = $$("[data-i18n]");
  nodes.forEach(n => n.dataset.fr = n.innerHTML);   // le HTML d'origine sert de version française

  function applyLang(){
    const html = document.documentElement;
    html.lang = lang; html.dir = lang === "ar" ? "rtl" : "ltr";
    nodes.forEach(n => {
      const k = n.dataset.i18n;
      const d = { ar:window.AR, en:window.EN }[lang];
      n.innerHTML = d && d[k] != null ? d[k] : n.dataset.fr;
    });
    $("#langBtn").setAttribute("aria-label", ({ fr:"Langue : français", en:"Language: English", ar:"اللغة: العربية" })[lang]);
    buildFace(); renderQuiz(); renderBride();
    // les modules Lily et Skin Lab écoutent cet événement pour se retraduire
    document.dispatchEvent(new CustomEvent("lilyan:lang", { detail: lang }));
  }
  window.LILYAN = { wa, store, getLang: () => lang, observeReveals };
  $("#langBtn").addEventListener("click", (e) => {
    const order = ["fr", "en", "ar"];
    lang = e.target.closest("[data-l]")?.dataset.l || order[(order.indexOf(lang) + 1) % 3];
    store.set("lilyan-lang", lang);
    applyLang();
  });
  applyLang();

  $("#year").textContent = new Date().getFullYear();
})();
