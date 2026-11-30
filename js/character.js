/* =========================================================
   Personnage « Dr Hidour » illustré (SVG fait main)
   - blouse blanche, stéthoscope, badge, cheveux miel ondulés
   - les yeux suivent la souris ; la tête se tourne vers le soin
     survolé, sourcils levés + sourire + bulle de dialogue
   - clignements, respiration, regards spontanés au repos
   - mobile : on touche un mot → elle regarde + bulle « Découvrir »
   ========================================================= */
(() => {
  const host = document.getElementById("charStage");
  if (!host) return;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const touch = matchMedia("(hover:none)").matches;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let L = window.LILYAN?.getLang?.() || "fr";

  /* ---------- Mots autour d'elle ---------- */
  const WORDS = [
    { id:"botox",    i:"💉", fr:"Botox",       ar:"بوتوكس", en:"Botox",   x:6,  y:22, go:"fiche" },
    { id:"filler",   i:"💋", fr:"Filler",      ar:"فيلر", en:"Filler",      x:84, y:10, go:"fiche" },
    { id:"laser",    i:"✨", fr:"Laser",       ar:"ليزر", en:"Laser",      x:90, y:40, go:"fiche" },
    { id:"prp",      i:"🩸", fr:"PRP",         ar:"PRP", en:"PRP",       x:0,  y:44, go:"fiche" },
    { id:"fullface", i:"🌸", fr:"Full face",   ar:"Full face", en:"Full face", x:80, y:68, go:"fiche" },
    { id:"dermo",    i:"🧴", fr:"Dermo",       ar:"العناية", en:"Skin care",   x:4,  y:72, go:"#skinlab" },
    { id:"hydra",    i:"💧", fr:"Éclat",       ar:"إشراقة", en:"Glow",    x:2,  y:0,  go:"fiche" },
    { id:"bride",    i:"🤍", fr:"Mariée",      ar:"العروس", en:"Bridal",    x:88, y:88, go:"#mariee" }
  ];
  const SAY = {
    fr:{ botox:"Botox : un regard reposé, sans figer vos expressions ✨", filler:"Des lèvres et des contours sublimés, tout en naturel 💋",
         laser:"Adieu rasoir et cire : l'épilation laser durable ✨", prp:"Votre propre plasma pour une peau qui rayonne 🌿",
         fullface:"L'harmonie de tout le visage, ma technique d'Istanbul 🇹🇷", dermo:"Faites le test de peau pour votre routine sur-mesure 🧪",
         hydra:"Un coup d'éclat, même sans maquillage 💧", bride:"Future mariée ? On prépare le grand jour ensemble 🤍",
         hello:"Bonjour ! Je suis le Dr Hidour 🌸 Survolez un soin…", helloTouch:"Bonjour ! Touchez un soin autour de moi 🌸", more:"Découvrir →" },
    ar:{ botox:"البوتوكس: نظرة مرتاحة دون تجميد التعابير ✨", filler:"شفاه وملامح أجمل بشكل طبيعي 💋",
         laser:"وداعاً للشفرة والحلاوة: ليزر بنتيجة دائمة ✨", prp:"بلازما من دمك لبشرة مشرقة 🌿",
         fullface:"تناسق الوجه كاملاً بتقنية إسطنبول 🇹🇷", dermo:"جربي اختبار البشرة لروتين مخصص 🧪",
         hydra:"إشراقة حتى بدون مكياج 💧", bride:"عروس المستقبل؟ نحضّر اليوم الكبير معاً 🤍",
         hello:"مرحباً! أنا الدكتورة هيدور 🌸 مرري على علاج…", helloTouch:"مرحباً! المسي علاجاً حولي 🌸", more:"اكتشفي ←" },
    en:{ botox:"Botox: a rested look, without freezing your expressions ✨", filler:"Lips and contours enhanced, always natural 💋",
         laser:"Goodbye razor and wax: lasting laser hair removal ✨", prp:"Your own plasma for glowing skin 🌿",
         fullface:"Harmony for the whole face, my Istanbul technique 🇹🇷", dermo:"Take the skin test for your tailored routine 🧪",
         hydra:"A glow boost, even without makeup 💧", bride:"Bride-to-be? Let's prepare the big day together 🤍",
         hello:"Hello! I'm Dr Hidour 🌸 Hover over a treatment…", helloTouch:"Hello! Tap a treatment around me 🌸", more:"Discover →" }
  };

  /* ---------- Dessin ---------- */
  const eye = (cx, side) => {
    // œil en amande, iris large (style illustration douce)
    const w = 25, top = 22, bot = 17, cy = 216;
    const tilt = side === "L" ? -2 : 2;                       // coin externe légèrement relevé
    const xo = side === "L" ? cx - w : cx + w, xi = side === "L" ? cx + w : cx - w;
    const path = `M${cx - w} ${cy + (side === "L" ? tilt : 0)} C${cx - w + 7} ${cy - top} ${cx + w - 7} ${cy - top} ${cx + w} ${cy + (side === "R" ? -tilt : 0)} C${cx + w - 8} ${cy + bot} ${cx - w + 8} ${cy + bot} ${cx - w} ${cy + (side === "L" ? tilt : 0)} Z`;
    const f = side === "L" ? -1 : 1;
    return `
    <g class="ch-eye" id="eye${side}" style="transform-origin:${cx}px ${cy}px">
      <clipPath id="clip${side}"><path d="${path}"/></clipPath>
      <path d="${path}" fill="#fffafa"/>
      <g clip-path="url(#clip${side})">
        <g class="ch-iris" id="iris${side}">
          <circle cx="${cx}" cy="${cy + 1}" r="16" fill="url(#irisG)"/>
          <circle cx="${cx}" cy="${cy + 1}" r="16" fill="none" stroke="#3a1f12" stroke-width="1.2" opacity=".5"/>
          <circle cx="${cx}" cy="${cy + 1}" r="7" fill="#1d0f0a"/>
          <circle cx="${cx - 5}" cy="${cy - 5}" r="4.2" fill="#fff"/>
          <circle cx="${cx + 5}" cy="${cy + 6}" r="2" fill="#fff" opacity=".85"/>
        </g>
        <path d="M${cx - w} ${cy - top} H${cx + w} V${cy - 8} C${cx + 8} ${cy - 16} ${cx - 8} ${cy - 16} ${cx - w} ${cy - 8} Z" fill="#000" opacity=".08"/>
      </g>
      <!-- ligne de cils épaisse + 3 cils au coin externe -->
      <path d="M${cx - w - 1} ${cy + 1} C${cx - w + 6} ${cy - top - 2} ${cx + w - 6} ${cy - top - 2} ${cx + w + 1} ${cy - 1}" fill="none" stroke="#2a1711" stroke-width="4.6" stroke-linecap="round"/>
      <path d="M${xo} ${cy - 2} q${f * 8} -3 ${f * 12} -10 M${xo - f * 5} ${cy - 11} q${f * 6} -4 ${f * 8} -12 M${xo - f * 12} ${cy - 17} q${f * 3} -5 ${f * 3} -11" fill="none" stroke="#2a1711" stroke-width="2.6" stroke-linecap="round"/>
      <!-- pli de la paupière -->
      <path d="M${cx - w + 4} ${cy - top - 6} C${cx - 8} ${cy - top - 13} ${cx + 8} ${cy - top - 13} ${cx + w - 4} ${cy - top - 6}" fill="none" stroke="#d99a86" stroke-width="1.8" stroke-linecap="round" opacity=".7"/>
      <!-- fard à paupières rosé -->
      <path d="M${cx - w} ${cy - 4} C${cx - w + 6} ${cy - top - 10} ${cx + w - 6} ${cy - top - 10} ${cx + w} ${cy - 4} C${cx + w - 8} ${cy - top} ${cx - w + 8} ${cy - top} ${cx - w} ${cy - 4} Z" fill="#e7899f" opacity=".22"/>
    </g>
    <path class="ch-arc" id="arc${side}" d="M${cx - w + 2} ${cy + 2} C${cx - 10} ${cy - 15} ${cx + 10} ${cy - 15} ${cx + w - 2} ${cy + 2}" fill="none" stroke="#2a1711" stroke-width="4.6" stroke-linecap="round"/>`;
  };

  const SVG = `
  <svg class="ch" viewBox="0 0 400 540" role="img" aria-label="Illustration du Dr Fatiha Hidour en blouse médicale">
    <defs>
      <linearGradient id="hairG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9c27e"/><stop offset=".55" stop-color="#d29a52"/><stop offset="1" stop-color="#b47a3c"/></linearGradient>
      <linearGradient id="hairHi" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbe3ad"/><stop offset="1" stop-color="#e6b56e" stop-opacity="0"/></linearGradient>
      <radialGradient id="skinG" cx="50%" cy="40%" r="65%"><stop offset="0" stop-color="#fde3d3"/><stop offset="1" stop-color="#f3c5ae"/></radialGradient>
      <radialGradient id="irisG" cx="45%" cy="40%" r="60%"><stop offset="0" stop-color="#b07a46"/><stop offset=".6" stop-color="#6e4220"/><stop offset="1" stop-color="#3b2010"/></radialGradient>
      <linearGradient id="coatG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#eadfe6"/></linearGradient>
      <linearGradient id="metalG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#c9c3cc"/><stop offset="1" stop-color="#8f8796"/></linearGradient>
      <linearGradient id="lipG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8414f"/><stop offset="1" stop-color="#a92434"/></linearGradient>
    </defs>

    <g class="ch-body" id="chBody">
      <!-- blouse -->
      <path d="M40 540 C42 450 86 408 168 386 L200 444 L232 386 C314 408 358 450 360 540 Z" fill="url(#coatG)"/>
      <path d="M168 386 L200 446 L232 386 C222 380 178 380 168 386 Z" fill="#f4a9c0"/>
      <path d="M186 392 C192 404 208 404 214 392" fill="none" stroke="#e98aa9" stroke-width="2"/>
      <path d="M168 386 L200 446 L176 478 L144 398 Z" fill="#f6f1f4" stroke="#e3d6de" stroke-width="1.5"/>
      <path d="M232 386 L200 446 L224 478 L256 398 Z" fill="#f6f1f4" stroke="#e3d6de" stroke-width="1.5"/>
      <path d="M200 446 V540" stroke="#e3d6de" stroke-width="1.5"/>
      <circle cx="200" cy="492" r="4" fill="#e3d6de"/><circle cx="200" cy="524" r="4" fill="#e3d6de"/>
      <!-- poche + stylo + petit lys brodé -->
      <path d="M236 470 h56 v42 q0 8 -8 8 h-40 q-8 0 -8 -8 z" fill="#fbf7f9" stroke="#e3d6de" stroke-width="1.5"/>
      <rect x="248" y="452" width="6" height="30" rx="3" fill="#c77a99"/><rect x="258" y="456" width="5" height="26" rx="2.5" fill="#9b7bff"/>
      <path d="M272 492 c-3 5 -3 10 0 15 3 -5 3 -10 0 -15z M272 507 c-5 -1 -8 -4 -9 -9 4 .5 7 4 9 9z m0 0 c5 -1 8 -4 9 -9 -4 .5 -7 4 -9 9z" fill="#e98aa9"/>
      <!-- badge -->
      <g class="ch-badge"><rect x="104" y="458" width="78" height="30" rx="8" fill="#fff" stroke="#efc6d5" stroke-width="1.5"/>
        <rect x="104" y="458" width="10" height="30" rx="4" fill="#e98aa9"/>
        <text x="120" y="472" font-family="Outfit, sans-serif" font-size="10" font-weight="500" fill="#5e3350">Dr Hidour</text>
        <text x="120" y="483" font-family="Outfit, sans-serif" font-size="7" fill="#a07a90">Dermo Lilyan</text></g>
      <!-- stéthoscope -->
      <path d="M163 390 C146 426 146 462 172 476 C188 484 206 476 206 458" fill="none" stroke="#7f4b6c" stroke-width="6" stroke-linecap="round"/>
      <path d="M237 390 C254 426 252 456 232 470" fill="none" stroke="#7f4b6c" stroke-width="6" stroke-linecap="round"/>
      <circle cx="206" cy="458" r="12" fill="url(#metalG)" stroke="#8f8796" stroke-width="1.5"/><circle cx="206" cy="458" r="5" fill="#e9e4ec"/>
      <!-- cou -->
      <path d="M178 318 L174 392 Q200 404 226 392 L222 318 Z" fill="#f1c2ab"/>
      <path d="M176 340 Q200 362 224 340 L224 330 L176 330 Z" fill="#dfa48c" opacity=".5"/>
    </g>

    <g class="ch-head" id="chHead">
      <!-- cheveux arrière -->
      <path d="M200 58 C112 56 58 118 62 212 C64 270 48 318 62 360 C70 388 60 404 76 414 C96 428 116 412 122 398 C134 410 150 402 148 384 C152 350 150 320 152 300 L248 300 C250 320 248 350 252 384 C250 402 266 410 278 398 C284 412 304 428 324 414 C340 404 330 388 338 360 C352 318 336 270 338 212 C342 118 288 56 200 58 Z" fill="url(#hairG)"/>
      <path d="M76 330 C70 360 80 392 100 404 M100 300 C96 340 104 372 122 390 M324 330 C330 360 320 392 300 404 M300 300 C304 340 296 372 278 390" fill="none" stroke="#b47a3c" stroke-width="3" opacity=".45" stroke-linecap="round"/>
      <path d="M90 250 C84 290 90 330 106 360 M310 250 C316 290 310 330 294 360" fill="none" stroke="#fbe3ad" stroke-width="3" opacity=".5" stroke-linecap="round"/>
      <path d="M86 300 C80 340 90 372 112 388 M314 300 C320 340 310 372 288 388" fill="none" stroke="#b47a3c" stroke-width="3" opacity=".5" stroke-linecap="round"/>
      <!-- oreilles + créoles -->
      <ellipse cx="101" cy="222" rx="13" ry="21" fill="#f1c2ab"/><ellipse cx="299" cy="222" rx="13" ry="21" fill="#f1c2ab"/>
      <circle cx="101" cy="250" r="8" fill="none" stroke="#e2b25f" stroke-width="2.6"/><circle cx="299" cy="250" r="8" fill="none" stroke="#e2b25f" stroke-width="2.6"/>
      <!-- visage -->
      <path d="M200 98 C262 98 300 142 300 208 C300 264 270 314 230 334 C214 342 186 342 170 334 C130 314 100 264 100 208 C100 142 138 98 200 98 Z" fill="url(#skinG)"/>
      <g class="ch-cheek"><ellipse cx="138" cy="266" rx="20" ry="11" fill="#ff8fa6"/><ellipse cx="262" cy="266" rx="20" ry="11" fill="#ff8fa6"/></g>
      <!-- sourcils -->
      <g class="ch-brows" id="chBrows">
        <path d="M138 182 C148 170 166 166 186 174 C168 170 152 172 138 182 Z" fill="#a8733f" stroke="#a8733f" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M262 182 C252 170 234 166 214 174 C232 170 248 172 262 182 Z" fill="#a8733f" stroke="#a8733f" stroke-width="2.4" stroke-linejoin="round"/>
      </g>
      ${eye(164, "L")}${eye(236, "R")}
      <!-- nez -->
      <path d="M199 236 C197 250 192 258 199 262 C204 263 209 261 211 258" fill="none" stroke="#d08f78" stroke-width="2.6" stroke-linecap="round"/>
      <!-- bouche : deux états qui se fondent -->
      <g class="ch-mouth" data-m="o">
        <ellipse cx="200" cy="294" rx="10" ry="12" fill="#8e1f30"/>
        <ellipse cx="200" cy="294" rx="10" ry="12" fill="none" stroke="url(#lipG)" stroke-width="5"/>
      </g>
      <g class="ch-mouth" data-m="kiss">
        <path d="M190 292 C190 283 199 285 200 288 C201 285 210 283 210 292 C210 301 190 301 190 292 Z" fill="url(#lipG)"/>
        <path d="M192 292 H208" stroke="#c22f40" stroke-width="1.8" stroke-linecap="round"/>
      </g>
      <g class="ch-mouth" data-m="smirk">
        <path d="M180 292 C194 288 212 288 228 281 C220 296 196 302 180 292 Z" fill="url(#lipG)"/>
        <path d="M181 292 C196 295 214 292 227 282" fill="none" stroke="#b62a3b" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M229 280 q4 -1 6 1" stroke="#d08f78" stroke-width="2" stroke-linecap="round"/>
      </g>
      <g class="ch-mouth" data-m="laugh">
        <path d="M168 282 C184 285 216 285 232 282 C228 322 172 322 168 282 Z" fill="#8e1f30"/>
        <path d="M172 284 C186 288 214 288 228 284 L226 293 C210 296 190 296 174 293 Z" fill="#fff"/>
        <ellipse cx="200" cy="308" rx="14" ry="6" fill="#e8707f"/>
        <path d="M168 282 C184 285 216 285 232 282 C228 322 172 322 168 282 Z" fill="none" stroke="#c4566a" stroke-width="3"/>
      </g>
      <g class="ch-mouth" data-m="soft">
        <path d="M176 290 C186 282 195 284 200 288 C205 284 214 282 224 290 C212 294 188 294 176 290 Z" fill="url(#lipG)"/>
        <path d="M176 290 C188 306 212 306 224 290 C212 296 188 296 176 290 Z" fill="#c22f40"/>
        <path d="M190 298 C196 300 204 300 210 298" stroke="#f08a96" stroke-width="2" stroke-linecap="round" opacity=".7"/>
      </g>
      <g class="ch-mouth" data-m="grin">
        <path d="M170 284 C184 284 194 288 200 291 C206 288 216 284 230 284 C216 293 184 293 170 284 Z" fill="url(#lipG)"/>
        <path d="M170 284 C184 312 216 312 230 284 C216 296 184 296 170 284 Z" fill="#fff"/>
        <path d="M170 284 C184 312 216 312 230 284 C222 304 178 304 170 284 Z" fill="none" stroke="#b62a3b" stroke-width="4"/>
        <path d="M167 282 q-4 -1 -6 2 M233 282 q4 -1 6 2" stroke="#d08f78" stroke-width="2" stroke-linecap="round"/>
      </g>
      <!-- frange et mèches avant (raie sur le côté) -->
      <path d="M104 196 C96 124 146 82 206 84 C262 86 304 126 300 188 C286 146 258 120 222 116 C204 142 160 168 104 196 Z" fill="url(#hairG)"/>
      <path d="M222 116 C206 150 170 174 120 192" fill="none" stroke="#b47a3c" stroke-width="2.4" opacity=".55"/>
      <path d="M150 104 C176 92 214 92 246 104 C214 100 180 104 150 118 Z" fill="url(#hairHi)" opacity=".9"/>
      <path d="M104 176 C90 236 98 296 124 338 C116 290 114 236 124 192 Z" fill="url(#hairG)"/>
      <path d="M296 170 C312 234 302 296 280 342 C290 290 290 232 280 186 Z" fill="url(#hairG)"/>
      <path d="M112 210 C104 250 108 290 122 320" fill="none" stroke="#fbe3ad" stroke-width="3" opacity=".6" stroke-linecap="round"/>
    </g>
  </svg>`;

  host.innerHTML = `
    <div class="ch-halo" aria-hidden="true"></div>
    <div class="ch-wrap">${SVG}</div>
    <div class="ch-bubble" id="chBubble" role="status"><p></p><button type="button" class="ch-more"></button></div>
    <div class="ch-words">${WORDS.map(w => `<button type="button" class="ch-word" data-id="${w.id}" style="--x:${w.x}%;--y:${w.y}%"><span>${w.i}</span><b>${w.fr}</b></button>`).join("")}</div>`;

  const head = $("#chHead"), body = $("#chBody"), brows = $("#chBrows");
  const irisL = $("#irisL"), irisR = $("#irisR"), svg = $(".ch", host);
  const bubble = $("#chBubble"), bubbleP = $("p", bubble), more = $(".ch-more", bubble);
  // une grimace par soin : [yeux, bouche, rougeur, sourcils]
  const FACE = {
    rest:    ["",       "soft",  .32,  0], hello:["happy", "grin", .5, -4],
    botox:   ["wink",   "smirk", .35, -3], filler:  ["half",  "kiss",  .6, -2],
    laser:   ["wide",   "o",     .3,  -9], prp:     ["squint","smirk", .3,  2],
    fullface:["happy",  "grin",  .45, -4], dermo:   ["wide",  "soft",  .3, -6],
    hydra:   ["happy",  "grin",  .5,  -3], bride:   ["happy", "laugh", .7, -6]
  };
  let browT = 0;
  function setFace(k){
    const [eyes, mouth, blush, brow] = FACE[k] || FACE.rest;
    host.dataset.eyes = eyes; host.dataset.mouth = mouth;
    host.style.setProperty("--blush", blush); browT = brow;
  }

  /* ---------- Regard ---------- */
  // cible : point en coordonnées écran que le personnage regarde
  let target = null, focus = null, lastMove = 0;
  const cur = { ex:0, ey:0, rot:0, hx:0, hy:0, brow:0 };
  function svgPoint(x, y){                         // écran → coordonnées du SVG
    const r = svg.getBoundingClientRect();
    return { x:(x - r.left) / r.width * 400, y:(y - r.top) / r.height * 540 };
  }
  function tick(t){
    let ex = 0, ey = 0, rot = 0, hx = 0, hy = 0, brow = browT;
    if (target){
      const p = svgPoint(target.x, target.y);
      const dx = p.x - 200, dy = p.y - 214, d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / 240);
      ex = dx / d * 7 * k; ey = dy / d * 4.5 * k;                       // pupilles
      rot = Math.max(-9, Math.min(9, dx / 26)) * (focus ? 1 : .5);     // tête
      hx = Math.max(-8, Math.min(8, dx / 30)) * (focus ? 1 : .4);
      hy = Math.max(-6, Math.min(6, dy / 40)) * (focus ? 1 : .4);
    }
    const s = reduce ? 1 : .12;
    for (const [k, v] of Object.entries({ ex, ey, rot, hx, hy, brow })) cur[k] += (v - cur[k]) * s;
    const breathe = reduce ? 0 : Math.sin(t / 900) * 2;
    irisL.setAttribute("transform", `translate(${cur.ex} ${cur.ey})`);
    irisR.setAttribute("transform", `translate(${cur.ex} ${cur.ey})`);
    head.setAttribute("transform", `translate(${cur.hx} ${cur.hy + breathe * .6}) rotate(${cur.rot} 200 330)`);
    body.setAttribute("transform", `translate(0 ${breathe})`);
    brows.setAttribute("transform", `translate(0 ${cur.brow})`);
    // au repos, elle regarde de temps en temps un soin au hasard
    if (!focus && performance.now() - lastMove > 3500 && !reduce) idleGlance(t);
    requestAnimationFrame(tick);
  }
  let idleNext = 0, idleIdx = 0;
  function idleGlance(t){
    if (t < idleNext) return;
    idleNext = t + 1800 + Math.random() * 1600;
    if (Math.random() < .3){ target = null; return; }                // parfois elle regarde droit devant (vous !)
    const ws = $$(".ch-word", host); const w = ws[(idleIdx = (idleIdx + 1 + Math.floor(Math.random() * 3)) % ws.length)];
    const r = w.getBoundingClientRect(); target = { x:r.left + r.width / 2, y:r.top + r.height / 2 };
  }

  addEventListener("pointermove", e => {
    if (e.pointerType === "touch") return;
    lastMove = performance.now();
    if (!focus) target = { x:e.clientX, y:e.clientY };
  }, { passive:true });

  /* ---------- Clignement ---------- */
  function blink(){
    host.classList.add("blinking");
    setTimeout(() => host.classList.remove("blinking"), 140);
    setTimeout(blink, 2400 + Math.random() * 3200);
  }
  if (!reduce) setTimeout(blink, 1800);

  /* ---------- Survol / toucher des mots ---------- */
  let hideT;
  function say(text, withMore){
    bubbleP.textContent = text;
    more.hidden = !withMore;
    bubble.classList.remove("show"); void bubble.offsetWidth; bubble.classList.add("show");
  }
  function lookAt(btn){
    const r = btn.getBoundingClientRect();
    focus = btn.dataset.id; target = { x:r.left + r.width / 2, y:r.top + r.height / 2 };
    $$(".ch-word", host).forEach(b => b.classList.toggle("on", b === btn));
    setFace(focus);
    host.classList.add("excited");
    clearTimeout(hideT);
    say(SAY[L][focus], touch);
    more.textContent = SAY[L].more;
  }
  function release(){
    focus = null; host.classList.remove("excited");
    $$(".ch-word", host).forEach(b => b.classList.remove("on"));
    setFace("rest");
    hideT = setTimeout(() => bubble.classList.remove("show"), 900);
  }
  function go(id){
    const w = WORDS.find(x => x.id === id);
    if (w.go === "fiche"){
      const tabBtn = $(`#ficheTabs button[data-id="${id}"]`);
      tabBtn?.click();
      document.getElementById("fiches")?.scrollIntoView({ behavior:"smooth" });
    } else document.querySelector(w.go)?.scrollIntoView({ behavior:"smooth" });
  }
  $$(".ch-word", host).forEach(btn => {
    btn.addEventListener("pointerenter", e => { if (e.pointerType !== "touch") lookAt(btn); });
    btn.addEventListener("pointerleave", e => { if (e.pointerType !== "touch") release(); });
    btn.addEventListener("focus", () => lookAt(btn));
    btn.addEventListener("blur", release);
    btn.addEventListener("click", e => {
      if (touch || e.pointerType === "touch"){ lookAt(btn); lastMove = performance.now(); clearTimeout(hideT); hideT = setTimeout(release, 4500); }
      else go(btn.dataset.id);
    });
  });
  more.addEventListener("click", () => { if (focus) go(focus); });

  // toucher le personnage : petit sourire et coucou
  $(".ch-wrap", host).addEventListener("click", () => {
    setFace("hello");
    say(touch ? SAY[L].helloTouch : SAY[L].hello, false);
    setTimeout(() => { if (!focus) release(); }, 2600);
  });

  /* ---------- Langue ---------- */
  function applyLang(){
    $$(".ch-word", host).forEach(b => { const w = WORDS.find(x => x.id === b.dataset.id); $("b", b).textContent = w[L]; });
    if (focus) say(SAY[L][focus], touch);
  }
  document.addEventListener("lilyan:lang", e => { L = e.detail; applyLang(); });
  applyLang();

  setFace("rest");
  requestAnimationFrame(tick);
  // bonjour à l'arrivée
  setTimeout(() => { say(touch ? SAY[L].helloTouch : SAY[L].hello, false); setTimeout(() => { if (!focus) bubble.classList.remove("show"); }, 3800); }, 2200);
})();
