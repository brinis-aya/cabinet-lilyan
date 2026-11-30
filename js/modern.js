/* =========================================================
   Effets modernes : inclinaison 3D des cartes, boutons
   magnétiques, barre de progression, onglets mobiles,
   indications « glisser » sur les carrousels.
   ========================================================= */
(() => {
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Inclinaison 3D + reflet ---------- */
  const TILT = ".pillar,.reel,.jr-card,.step,.ccard,.today__card,.fiche__facts div,.values div";
  function bindTilt(el){
    if (el.dataset.tilt) return; el.dataset.tilt = "1"; el.classList.add("tilt");
    el.addEventListener("pointermove", e => {
      const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      el.classList.add("tilting");
      el.style.transform = `perspective(900px) rotateX(${(0.5 - py) * 6}deg) rotateY(${(px - 0.5) * 7}deg) translateZ(4px)`;
      el.style.setProperty("--gx", px * 100 + "%"); el.style.setProperty("--gy", py * 100 + "%");
    });
    el.addEventListener("pointerleave", () => { el.classList.remove("tilting"); el.style.transform = ""; });
  }
  if (fine && !reduce){
    $$(TILT).forEach(bindTilt);
    // les cartes créées plus tard (journal, skin lab…) sont aussi prises en charge
    new MutationObserver(() => $$(TILT).forEach(bindTilt)).observe(document.body, { childList:true, subtree:true });

    /* boutons magnétiques */
    document.addEventListener("pointermove", e => {
      const b = e.target.closest?.(".btn--glow");
      $$(".btn--glow.mag").forEach(x => { if (x !== b){ x.classList.remove("mag"); x.style.translate = ""; } });
      if (!b) return;
      const r = b.getBoundingClientRect();
      b.classList.add("mag");
      b.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.15}px ${(e.clientY - r.top - r.height / 2) * 0.25}px`;
    });
  }

  /* ---------- Barre de progression ---------- */
  const bar = document.createElement("div"); bar.className = "progress"; document.body.appendChild(bar);
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  };
  addEventListener("scroll", onScroll, { passive:true }); onScroll();

  /* ---------- Onglet actif (barre mobile) ---------- */
  const tabs = $$("#tabbar a[data-sec]");
  const secs = ["soins", "lily", "skinlab"].map(id => document.getElementById(id)).filter(Boolean);
  const setActive = (id) => tabs.forEach(a => a.classList.toggle("on", a.dataset.sec === id));
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) setActive(e.target.id); });
  }, { rootMargin:"-45% 0px -50% 0px" });
  secs.forEach(s => io.observe(s));
  addEventListener("scroll", () => { if (scrollY < innerHeight * 0.5) setActive("top"); }, { passive:true });
  setActive("top");

  /* ---------- « Glisser » au-dessus des carrousels mobiles ---------- */
  const label = () => ({ ar:"اسحبي", en:"Swipe" })[document.documentElement.lang] || "Glissez";
  [".pillars", ".reels", ".jr-grid", ".ba__grid", ".steps"].forEach(sel => {
    const el = document.querySelector(sel); if (!el) return;
    const h = document.createElement("div"); h.className = "swipe-hint";
    h.innerHTML = `<span>${label()}</span><i>→</i>`;
    el.parentNode.insertBefore(h, el);
  });
  document.addEventListener("lilyan:lang", () => $$(".swipe-hint span").forEach(s => s.textContent = label()));
})();
