/* =========================================================
   Rubriques inspirées des meilleurs sites de cliniques :
   fiches soins + comparateur, réservation guidée, avant/après,
   suivi post-soin quotidien, carte cadeau, journal.
   ========================================================= */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const { wa, store } = window.LILYAN;
  const F = window.FICHES, C = window.CATALOG;
  const ORDER = ["botox", "filler", "fullface", "prp", "laser", "hydra"];
  const DAY = 864e5;
  let L = window.LILYAN.getLang();
  const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
  const today0 = () => { const d = new Date(); d.setHours(0,0,0,0); return d; };
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
  const fmt = (d, o = { weekday:"short", day:"numeric", month:"short" }) => d.toLocaleDateString(({ ar:"ar-DZ", en:"en-GB" })[L] || "fr-FR", o);
  const fiche = (id) => F[id][L];
  const careOf = (id) => F[id].care || F[F[id].careFrom].care;
  const alertOf = (id) => (F[id].alert || F[F[id].alertFrom].alert)[L];

  const TX = {
    fr:{ facts:{ dur:["⏱","Durée"], anesth:["💆","Anesthésie"], down:["🌙","Éviction sociale"], onset:["✨","Résultat visible"], last:["⏳","Tenue du résultat"], sessions:["🔁","Séances"] },
      ideal:"Idéal pour", before:"Avant la séance", contra:"Contre-indications", book:"Réserver ce soin", follow:"Mon suivi après ce soin", indic:"Informations indicatives, confirmées en consultation.",
      compareOn:"⇄ Comparer les soins", compareOff:"✕ Fermer le comparateur", treat:"Soin",
      before_:"Avant", after_:"Après", drag:"Glisser pour comparer",
      dayN:(n,t)=> n === 0 ? `Aujourd'hui, c'est le jour de votre ${t}` : `Jour ${n} après votre ${t}`, future:(n,t)=>`Votre ${t} est dans ${n} jour${n>1?"s":""} : préparez-vous`,
      todo:"À faire aujourd'hui", timeline:"Votre suivi", dLabel:(d)=> d === 0 ? "Jour J" : `J+${d}`, alert:"Quand appeler le cabinet",
      next:"Prochaine séance conseillée", ics:"📅 Ajouter le rappel au calendrier", bookNext:"Réserver la prochaine séance", prep:"Pour bien préparer votre séance",
      bk:{ title:"Prendre rendez-vous", s1:"Quel soin vous intéresse ?", s2:"Quand préférez-vous venir ?", s3:"Encore quelques détails", s4:"Votre demande est prête ✨",
        unsure:"Je ne sais pas encore — consultation", morning:"Matin", afternoon:"Après-midi", name:"Votre prénom", first:"C'est ma première visite", photo:"Je souhaite envoyer des photos pour une pré-consultation",
        next:"Continuer", back:"← Retour", send:"Envoyer sur WhatsApp", cal:"📅 Ajouter au calendrier (à confirmer)", note:"Le cabinet vous confirme le créneau exact sur WhatsApp. En cas d'empêchement, merci de prévenir 24 h à l'avance. Aucune donnée n'est enregistrée sur ce site.",
        sumT:"Soin(s)", sumD:"Préférence", sumN:"Nom", close:"Fermer", step:(a,b)=>`Étape ${a}/${b}` },
      gift:{ amounts:["5 000 DA","10 000 DA","20 000 DA"], free:"Montant libre (à préciser)", card:"Carte cadeau", forL:"Pour", fromL:"De la part de", ph:"Avec tout mon amour 🌸", themes:["Rose poudré","Prune","Champagne"],
        wa:(g)=>`Bonjour, je souhaite commander une carte cadeau Lilyan 🎁\nCadeau : ${g.what}\nPour : ${g.to||"—"}\nDe la part de : ${g.from||"—"}\nMessage : ${g.msg||"—"}`, valid:"Valable 6 mois · Cabinet Dermo Lilyan · Mostaganem" },
      jr:{ all:"Tout", min:(n)=>`${n} min de lecture`, read:"Lire →", share:"Partager", copied:"Lien copié ✓", ask:"Poser une question à Lily", book:"Prendre rendez-vous" }
    },
    ar:{ facts:{ dur:["⏱","المدة"], anesth:["💆","التخدير"], down:["🌙","فترة التعافي"], onset:["✨","ظهور النتيجة"], last:["⏳","مدة النتيجة"], sessions:["🔁","الجلسات"] },
      ideal:"مثالي لـ", before:"قبل الجلسة", contra:"موانع", book:"احجزي هذا العلاج", follow:"متابعتي بعد هذا العلاج", indic:"معلومات تقريبية، تؤكدها الطبيبة في الاستشارة.",
      compareOn:"⇄ قارني العلاجات", compareOff:"✕ إغلاق المقارنة", treat:"العلاج",
      before_:"قبل", after_:"بعد", drag:"اسحبي للمقارنة",
      dayN:(n,t)=> n === 0 ? `اليوم هو يوم ${t}` : `اليوم ${n} بعد ${t}`, future:(n,t)=>`${t} بعد ${n} يوم: استعدي`,
      todo:"ما يجب فعله اليوم", timeline:"متابعتك", dLabel:(d)=> d === 0 ? "يوم العلاج" : `اليوم ${d}`, alert:"متى تتصلين بالعيادة",
      next:"الجلسة القادمة المقترحة", ics:"📅 أضيفي التذكير إلى الرزنامة", bookNext:"احجزي الجلسة القادمة", prep:"لتحضير جلستك جيداً",
      bk:{ title:"حجز موعد", s1:"أي علاج يهمك؟", s2:"متى تفضلين المجيء؟", s3:"بعض التفاصيل", s4:"طلبك جاهز ✨",
        unsure:"لا أعرف بعد — استشارة", morning:"صباحاً", afternoon:"مساءً", name:"اسمك", first:"هذه أول زيارة لي", photo:"أريد إرسال صور لاستشارة مسبقة",
        next:"متابعة", back:"→ رجوع", send:"إرسال عبر واتساب", cal:"📅 أضيفي إلى الرزنامة (في انتظار التأكيد)", note:"تؤكد لك العيادة الموعد بالضبط عبر واتساب. في حال وجود مانع، يرجى إعلامنا قبل 24 ساعة. لا تُحفظ أي معلومة في هذا الموقع.",
        sumT:"العلاج", sumD:"التفضيل", sumN:"الاسم", close:"إغلاق", step:(a,b)=>`الخطوة ${a}/${b}` },
      gift:{ amounts:["5 000 دج","10 000 دج","20 000 دج"], free:"مبلغ حر (يُحدد لاحقاً)", card:"بطاقة هدية", forL:"إلى", fromL:"من", ph:"مع كل حبي 🌸", themes:["وردي","برقوقي","شمبانيا"],
        wa:(g)=>`السلام عليكم، أريد طلب بطاقة هدية ليليان 🎁\nالهدية: ${g.what}\nإلى: ${g.to||"—"}\nمن: ${g.from||"—"}\nالرسالة: ${g.msg||"—"}`, valid:"صالحة 6 أشهر · عيادة ديرمو ليليان · مستغانم" },
      jr:{ all:"الكل", min:(n)=>`${n} د قراءة`, read:"اقرئي ←", share:"مشاركة", copied:"تم نسخ الرابط ✓", ask:"اسألي ليلي", book:"احجزي موعداً" }
    },
    en:{ facts:{ dur:["⏱","Duration"], anesth:["💆","Anaesthesia"], down:["🌙","Downtime"], onset:["✨","Visible result"], last:["⏳","Result lasts"], sessions:["🔁","Sessions"] },
      ideal:"Ideal for", before:"Before the session", contra:"Contraindications", book:"Book this treatment", follow:"My follow-up after this treatment", indic:"Indicative information, confirmed in consultation.",
      compareOn:"⇄ Compare treatments", compareOff:"✕ Close the comparison", treat:"Treatment",
      before_:"Before", after_:"After", drag:"Drag to compare",
      dayN:(n,t)=> n === 0 ? `Today is the day of your ${t}` : `Day ${n} after your ${t}`, future:(n,t)=>`Your ${t} is in ${n} day${n>1?"s":""}: get ready`,
      todo:"To do today", timeline:"Your follow-up", dLabel:(d)=> d === 0 ? "Day 0" : `D+${d}`, alert:"When to call the clinic",
      next:"Recommended next session", ics:"📅 Add the reminder to my calendar", bookNext:"Book the next session", prep:"To prepare your session well",
      bk:{ title:"Book an appointment", s1:"Which treatment interests you?", s2:"When would you prefer to come?", s3:"A few more details", s4:"Your request is ready ✨",
        unsure:"I'm not sure yet — consultation", morning:"Morning", afternoon:"Afternoon", name:"Your first name", first:"It's my first visit", photo:"I'd like to send photos for a pre-consultation",
        next:"Continue", back:"← Back", send:"Send on WhatsApp", cal:"📅 Add to calendar (to be confirmed)", note:"The clinic confirms the exact slot with you on WhatsApp. If you can't come, please let us know 24 h in advance. No data is stored on this site.",
        sumT:"Treatment(s)", sumD:"Preference", sumN:"Name", close:"Close", step:(a,b)=>`Step ${a}/${b}` },
      gift:{ amounts:["5,000 DA","10,000 DA","20,000 DA"], free:"Custom amount (to be specified)", card:"Gift card", forL:"For", fromL:"From", ph:"With all my love 🌸", themes:["Powder pink","Plum","Champagne"],
        wa:(g)=>`Hello, I'd like to order a Lilyan gift card 🎁
Gift: ${g.what}
For: ${g.to||"—"}
From: ${g.from||"—"}
Message: ${g.msg||"—"}`, valid:"Valid 6 months · Cabinet Dermo Lilyan · Mostaganem" },
      jr:{ all:"All", min:(n)=>`${n} min read`, read:"Read →", share:"Share", copied:"Link copied ✓", ask:"Ask Lily a question", book:"Book an appointment" }
    }
  };
  const t = () => TX[L];

  function downloadICS(title, date, desc){
    const d = iso(date).replace(/-/g, ""), d2 = iso(new Date(date.getTime() + DAY)).replace(/-/g, "");
    const stamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    const ics = ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Cabinet Lilyan//FR","BEGIN:VEVENT",
      `UID:${Date.now()}@cabinet-lilyan`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${d2}`,
      `SUMMARY:${title}`, `DESCRIPTION:${desc.replace(/\n/g, "\\n")}`, "LOCATION:Dermo Lilyan Clinique\\, Cité 5 Juillet bloc D n°70\\, Mostaganem",
      "BEGIN:VALARM","TRIGGER:-PT12H","ACTION:DISPLAY",`DESCRIPTION:${title}`,"END:VALARM","END:VEVENT","END:VCALENDAR"].join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([ics], { type:"text/calendar" }));
    a.download = "lilyan-rappel.ics"; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  /* =========================================================
     1. FICHES SOINS + COMPARATEUR
     ========================================================= */
  let curFiche = "botox", comparing = false;
  function renderFiches(){
    $("#ficheTabs").innerHTML = ORDER.map(id => `<button role="tab" class="${id === curFiche ? "on" : ""}" data-id="${id}"><span>${C[id].i}</span>${esc(fiche(id).name)}</button>`).join("");
    $$("#ficheTabs button").forEach(b => b.addEventListener("click", () => { curFiche = b.dataset.id; renderFiches(); }));
    const f = fiche(curFiche);
    const list = (arr) => `<ul>${arr.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
    $("#fiche").innerHTML = `<div class="fiche__in" key="${curFiche}">
      <div class="fiche__main">
        <span class="fiche__tag">${esc(f.tag)}</span>
        <h3>${esc(f.name)}</h3>
        <p>${esc(f.what)}</p>
        <div class="fiche__ideal"><small>${t().ideal}</small>${f.ideal.map(x => `<span>${esc(x)}</span>`).join("")}</div>
        <div class="fiche__act">
          <button class="btn btn--glow" data-bookfor="${curFiche}">${t().book}</button>
          <button class="btn btn--ghost" data-follow="${curFiche}">${t().follow}</button>
        </div>
      </div>
      <div class="fiche__facts">${Object.entries(t().facts).map(([k, [ico, lbl]]) => `<div><span>${ico}</span><small>${lbl}</small><b>${esc(f.facts[k])}</b></div>`).join("")}</div>
      <div class="fiche__lists"><div><h4>📝 ${t().before}</h4>${list(f.before)}</div><div><h4>⚠️ ${t().contra}</h4>${list(f.contra)}</div></div>
      <p class="tiny">${t().indic}</p></div>`;
    $("[data-bookfor]").addEventListener("click", e => openBooking([e.currentTarget.dataset.bookfor]));
    $("[data-follow]").addEventListener("click", e => { setSuivi(e.currentTarget.dataset.follow); $("#suivi").scrollIntoView({ behavior:"smooth" }); });
    renderCompare();
  }
  function renderCompare(){
    $("#compareBtn").textContent = comparing ? t().compareOff : t().compareOn;
    $("#compare").hidden = !comparing;
    $("#fiche").hidden = comparing; $("#ficheTabs").hidden = comparing;
    if (!comparing) return;
    $("#compare").innerHTML = `<div class="compare__scroll"><table><thead><tr><th>${t().treat}</th>${ORDER.map(id => `<th><span>${C[id].i}</span>${esc(fiche(id).name)}</th>`).join("")}</tr></thead>
      <tbody>${Object.entries(t().facts).map(([k, [ico, lbl]]) => `<tr><th>${ico} ${lbl}</th>${ORDER.map(id => `<td>${esc(fiche(id).facts[k])}</td>`).join("")}</tr>`).join("")}
      <tr><th>💗 ${t().ideal}</th>${ORDER.map(id => `<td>${esc(fiche(id).ideal.slice(0, 3).join(", "))}</td>`).join("")}</tr>
      <tr><th></th>${ORDER.map(id => `<td><button class="linkish" data-bookfor="${id}">${t().book} →</button></td>`).join("")}</tr></tbody></table></div>`;
    $$("#compare [data-bookfor]").forEach(b => b.addEventListener("click", () => openBooking([b.dataset.bookfor])));
  }
  $("#compareBtn").addEventListener("click", () => { comparing = !comparing; renderFiches(); });

  /* =========================================================
     2. AVANT / APRÈS
     ========================================================= */
  const skin = `<defs><linearGradient id="bsk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7dccd"/><stop offset="1" stop-color="#e9bfa9"/></linearGradient></defs><rect width="400" height="300" fill="url(#bsk)"/>`;
  const ART = {
    botox:(before) => `<svg viewBox="0 0 400 300">${skin}
      <path d="M90 190c30-22 70-24 96-10M214 180c26-14 66-12 96 10" stroke="#6b4434" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M110 238c22 14 52 14 74 0M216 238c22 14 52 14 74 0" stroke="#6b4434" stroke-width="3" fill="none" stroke-linecap="round"/>
      ${before ? `<g stroke="#b98670" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".9">
        <path d="M70 70c40-10 80 8 130 0s90-10 130 4"/><path d="M80 105c40-8 80 8 120 0s80-8 120 4"/><path d="M95 138c35-6 70 6 105 0s70-6 105 2"/>
        <path d="M190 168l-4-22M210 168l4-22"/><path d="M60 230l-22-8M60 244l-24 2M340 230l22-8M340 244l24 2"/></g>` : ""}</svg>`,
    lips:(before) => `<svg viewBox="0 0 400 300">${skin}
      <path d="M200 120v40" stroke="#d9ae98" stroke-width="2"/>
      ${before
        ? `<path d="M110 175c30-14 60-20 90-10 30-10 60-4 90 10-30 8-60 10-90 10s-60-2-90-10z" fill="#c07a76"/><path d="M110 175c30 22 150 22 180 0-30 14-150 14-180 0z" fill="#a8605e"/>`
        : `<path d="M100 172c30-26 66-34 100-18 34-16 70-8 100 18-32 10-66 12-100 12s-68-2-100-12z" fill="#c97b79"/><path d="M100 172c34 48 166 48 200 0-36 20-164 20-200 0z" fill="#b0605f"/><path d="M150 196c30 10 70 10 100 0" stroke="#e7a3a0" stroke-width="5" fill="none" stroke-linecap="round" opacity=".6"/>`}
      </svg>`,
    laser:(before) => `<svg viewBox="0 0 400 300">${skin}
      <path d="M0 260c80-40 140-60 200-60s120 20 200 60" stroke="#d9ae98" stroke-width="3" fill="none"/>
      ${before ? `<g stroke="#4a3026" stroke-width="2.2" stroke-linecap="round">${Array.from({ length:90 }, (_, i) => {
        const x = 60 + (i * 37) % 280, y = 70 + ((i * 53) % 140), a = ((i * 29) % 40) - 20;
        return `<path d="M${x} ${y}l${(a / 4).toFixed(1)} -14"/>`; }).join("")}</g>` : `<ellipse cx="200" cy="140" rx="140" ry="80" fill="#fff" opacity=".12"/>`}</svg>`
  };
  function renderBA(){
    $("#baGrid").innerHTML = window.BEFORE_AFTER.map((b, i) => {
      const before = b.before ? `<img src="${b.before}" alt="">` : ART[b.t](true);
      const after = b.after ? `<img src="${b.after}" alt="">` : ART[b.t](false);
      return `<figure class="baf reveal in" style="--pos:50%">
        <div class="baf__img"><div class="baf__l baf__before">${before}</div><div class="baf__l baf__after">${after}</div>
          <span class="baf__badge b1">${t().before_}</span><span class="baf__badge b2">${t().after_}</span>
          <div class="baf__handle"><i>⟷</i></div>
          <input type="range" min="0" max="100" value="50" aria-label="${t().drag} — ${esc(b[L])}"></div>
        <figcaption>${esc(b[L])}</figcaption></figure>`;
    }).join("");
    $$(".baf").forEach(fig => {
      const r = $("input", fig);
      r.addEventListener("input", () => fig.style.setProperty("--pos", r.value + "%"));
    });
  }

  /* =========================================================
     3. SUIVI POST-SOIN
     ========================================================= */
  const suT = $("#suTreat"), suD = $("#suDate");
  function getSuivi(){ try { return JSON.parse(store.get("lilyan-suivi")) || null; } catch { return null; } }
  function setSuivi(id){ const s = getSuivi() || { date:iso(today0()) }; s.t = id; store.set("lilyan-suivi", JSON.stringify(s)); renderSuivi(); }
  function renderSuivi(){
    const s = getSuivi() || { t:"botox", date:iso(today0()) };
    suT.innerHTML = ORDER.map(id => `<option value="${id}" ${id === s.t ? "selected" : ""}>${C[id].i} ${esc(fiche(id).name)}</option>`).join("");
    suD.value = s.date;
    const name = fiche(s.t).name, when = new Date(s.date + "T00:00:00");
    const n = Math.round((today0() - when) / DAY);
    const out = $("#suOut");
    if (n < 0){
      out.innerHTML = `<div class="su-today"><small>${C[s.t].i}</small><h3>${esc(t().future(-n, name))}</h3>
        <h4>${t().prep}</h4><ul class="su-list">${fiche(s.t).before.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>`;
      return;
    }
    const steps = careOf(s.t);
    const cur = [...steps].reverse().find(st => st.d <= n) || steps[0];
    const nextDate = new Date(when.getTime() + F[s.t].next * DAY);
    out.innerHTML = `<div class="su-today">
        <div class="su-day"><b>${n}</b><span>${L === "ar" ? "يوم" : (L === "en" ? "day" : "jour") + (n > 1 ? "s" : "")}</span></div>
        <h3>${esc(t().dayN(n, name))}</h3>
        <h4>✅ ${t().todo}</h4><ul class="su-list">${cur[L].map(x => `<li>${esc(x)}</li>`).join("")}</ul>
      </div>
      <ol class="su-tl">${steps.map(st => `<li class="${st === cur ? "now" : st.d < n ? "past" : ""}"><span>${t().dLabel(st.d)} · ${fmt(new Date(when.getTime() + st.d * DAY), { day:"numeric", month:"short" })}</span><p>${esc(st[L][0])}</p></li>`).join("")}</ol>
      <div class="su-alert"><b>🚨 ${t().alert}</b><p>${esc(alertOf(s.t))}</p><a href="tel:+213542148027">📞 05 42 14 80 27</a></div>
      <div class="su-next"><div><small>${t().next}</small><b>${fmt(nextDate, { weekday:"long", day:"numeric", month:"long", year:"numeric" })}</b></div>
        <div class="su-next__act"><button class="btn btn--small btn--ghost" id="suIcs">${t().ics}</button><button class="btn btn--small btn--glow" data-bookfor="${s.t}">${t().bookNext}</button></div></div>`;
    $("#suIcs").addEventListener("click", () => downloadICS(`Lilyan · ${name}`, nextDate, `${t().next} — Cabinet Dermo Lilyan · 05 42 14 80 27`));
    $("[data-bookfor]", out).addEventListener("click", () => openBooking([s.t]));
  }
  const saveSuivi = () => { store.set("lilyan-suivi", JSON.stringify({ t:suT.value, date:suD.value || iso(today0()) })); renderSuivi(); };
  suT.addEventListener("change", saveSuivi); suD.addEventListener("change", saveSuivi);

  /* =========================================================
     4. RÉSERVATION GUIDÉE (→ WhatsApp)
     ========================================================= */
  const dlg = $("#bookDlg"), din = $("#bookIn");
  let bk;
  function openBooking(pre = []){
    bk = { step:1, treats:new Set(pre), day:null, slot:null, name:"", first:true, photo:false };
    renderBooking();
    if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
  }
  function closeBooking(){ dlg.close ? dlg.close() : dlg.removeAttribute("open"); }
  dlg.addEventListener("click", e => { if (e.target === dlg) closeBooking(); });

  function renderBooking(){
    const b = t().bk, s = bk.step;
    const bar = `<div class="bk-bar"><i style="width:${s * 25}%"></i></div>`;
    const head = `<header class="bk-head"><div><small>${b.step(s, 4)}</small><h3 id="bookTitle">${b.title}</h3></div><button class="bk-x" aria-label="${b.close}">✕</button></header>`;
    let body = "", ok = true;
    if (s === 1){
      body = `<h4>${b.s1}</h4><div class="bk-treats">${[...ORDER, "consult"].map(id => {
        const label = id === "consult" ? b.unsure : fiche(id).name;
        return `<button class="bk-opt ${bk.treats.has(id) ? "on" : ""}" data-id="${id}"><span>${C[id].i}</span>${esc(label)}</button>`; }).join("")}</div>`;
      ok = bk.treats.size > 0;
    }
    if (s === 2){
      const days = []; let d = today0();
      while (days.length < 14){ d = new Date(d.getTime() + DAY); if (d.getDay() !== 5) days.push(d); }   // vendredi : week-end
      body = `<h4>${b.s2}</h4><div class="bk-days">${days.map(x => `<button class="bk-day ${bk.day === iso(x) ? "on" : ""}" data-d="${iso(x)}"><small>${fmt(x, { weekday:"short" })}</small><b>${x.getDate()}</b><small>${fmt(x, { month:"short" })}</small></button>`).join("")}</div>
        <div class="bk-slots">${[["morning","☀️"],["afternoon","🌤"]].map(([k, i]) => `<button class="bk-opt ${bk.slot === k ? "on" : ""}" data-slot="${k}"><span>${i}</span>${b[k]}</button>`).join("")}</div>`;
      ok = bk.day && bk.slot;
    }
    if (s === 3){
      body = `<h4>${b.s3}</h4><label class="bk-field"><span>${b.name}</span><input id="bkName" maxlength="40" value="${esc(bk.name)}"></label>
        <label class="bk-check"><input type="checkbox" id="bkFirst" ${bk.first ? "checked" : ""}><span></span>${b.first}</label>
        <label class="bk-check"><input type="checkbox" id="bkPhoto" ${bk.photo ? "checked" : ""}><span></span>${b.photo}</label>`;
      ok = bk.name.trim().length > 1;
    }
    if (s === 4){
      const treats = [...bk.treats].map(id => id === "consult" ? b.unsure : fiche(id).name).join(", ");
      const day = new Date(bk.day + "T00:00:00");
      body = `<h4>${b.s4}</h4><dl class="bk-sum"><dt>${b.sumT}</dt><dd>${esc(treats)}</dd><dt>${b.sumD}</dt><dd>${fmt(day, { weekday:"long", day:"numeric", month:"long" })} · ${b[bk.slot]}</dd><dt>${b.sumN}</dt><dd>${esc(bk.name)}</dd></dl>
        <a class="btn btn--glow bk-send" target="_blank" rel="noopener" href="${wa(bookingMsg(treats, day))}">${b.send}</a>
        <button class="btn btn--ghost bk-cal">${b.cal}</button><p class="tiny">${b.note}</p>`;
    }
    const nav = s < 4 ? `<footer class="bk-foot">${s > 1 ? `<button class="bk-back">${b.back}</button>` : "<span></span>"}<button class="btn btn--glow bk-next" ${ok ? "" : "disabled"}>${b.next}</button></footer>`
                      : `<footer class="bk-foot"><button class="bk-back">${b.back}</button><span></span></footer>`;
    din.innerHTML = bar + head + `<div class="bk-body">${body}</div>` + nav;

    $(".bk-x", din).addEventListener("click", closeBooking);
    $(".bk-back", din)?.addEventListener("click", () => { bk.step--; renderBooking(); });
    $(".bk-next", din)?.addEventListener("click", () => { bk.step++; renderBooking(); });
    $$("[data-id]", din).forEach(x => x.addEventListener("click", () => { bk.treats.has(x.dataset.id) ? bk.treats.delete(x.dataset.id) : bk.treats.add(x.dataset.id); renderBooking(); }));
    $$("[data-d]", din).forEach(x => x.addEventListener("click", () => { bk.day = x.dataset.d; renderBooking(); }));
    $$("[data-slot]", din).forEach(x => x.addEventListener("click", () => { bk.slot = x.dataset.slot; renderBooking(); }));
    const nm = $("#bkName", din);
    if (nm){ nm.addEventListener("input", () => { bk.name = nm.value; $(".bk-next", din).disabled = bk.name.trim().length < 2; }); nm.focus(); }
    $("#bkFirst", din)?.addEventListener("change", e => bk.first = e.target.checked);
    $("#bkPhoto", din)?.addEventListener("change", e => bk.photo = e.target.checked);
    $(".bk-cal", din)?.addEventListener("click", () => downloadICS(`Lilyan · ${({ ar:"موعد (في انتظار التأكيد)", en:"Appointment to confirm" })[L] || "RDV à confirmer"}`, new Date(bk.day + "T00:00:00"), "Dermo Lilyan Clinique · Cité 5 Juillet, bloc D n°70, Mostaganem · 05 42 14 80 27 · Prévenir 24 h à l'avance en cas d'empêchement"));
  }
  function bookingMsg(treats, day){
    const b = t().bk;
    const lines = L === "en"
      ? [`Hello Dr Hidour 🌸`, `I'd like to book an appointment.`, `${b.sumT}: ${treats}`, `${b.sumD}: ${fmt(day, { weekday:"long", day:"numeric", month:"long" })} (${b[bk.slot]})`, `${b.sumN}: ${bk.name}`, bk.first ? "First visit" : "Already a patient of the clinic", bk.photo ? "I'll send you photos for a pre-consultation." : ""]
      : L === "ar"
      ? [`السلام عليكم دكتورة هيدور 🌸`, `أريد حجز موعد.`, `${b.sumT}: ${treats}`, `${b.sumD}: ${fmt(day, { weekday:"long", day:"numeric", month:"long" })} (${b[bk.slot]})`, `${b.sumN}: ${bk.name}`, bk.first ? "أول زيارة" : "زبونة سابقة", bk.photo ? "سأرسل صوراً لاستشارة مسبقة." : ""]
      : [`Bonjour Dr Hidour 🌸`, `Je souhaite prendre rendez-vous.`, `${b.sumT} : ${treats}`, `${b.sumD} : ${fmt(day, { weekday:"long", day:"numeric", month:"long" })} (${b[bk.slot]})`, `${b.sumN} : ${bk.name}`, bk.first ? "Première visite" : "Déjà patiente du cabinet", bk.photo ? "Je vous envoie des photos pour une pré-consultation." : ""];
    return lines.filter(Boolean).join("\n");
  }
  // les boutons « Réserver » principaux ouvrent l'assistant (le lien WhatsApp reste en secours)
  $$("[data-book]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); openBooking(); }));

  /* =========================================================
     5. CARTE CADEAU
     ========================================================= */
  const THEMES = [
    { bg:["#f6dfd3","#d99b8b"], ink:"#3d1f2e", acc:"#6e2f45" },
    { bg:["#3d1f2e","#6e2f45"], ink:"#f7f1ea", acc:"#e8c3b0" },
    { bg:["#f3e6cf","#b8935a"], ink:"#2a1520", acc:"#6e2f45" }
  ];
  let theme = 0;
  const gWhat = $("#gWhat"), gTo = $("#gTo"), gFrom = $("#gFrom"), gMsg = $("#gMsg");
  // [libellé affiché dans la liste, texte imprimé sur la carte]
  const giftOpts = () => [...t().gift.amounts.map(a => [a, a]), ...["botox","filler","prp","laser","hydra"].map(id => [`${C[id].i} ${fiche(id).name}`, fiche(id).name]), [t().gift.free, t().gift.free]];
  function renderGiftForm(){
    const sel = gWhat.selectedIndex;
    gWhat.innerHTML = giftOpts().map(([lbl, plain]) => `<option value="${esc(plain)}">${esc(lbl)}</option>`).join("");
    gWhat.selectedIndex = Math.max(0, sel);
    gMsg.placeholder = t().gift.ph;
    $("#gThemes").innerHTML = THEMES.map((th, i) => `<button type="button" role="radio" aria-checked="${i === theme}" class="${i === theme ? "on" : ""}" data-t="${i}" style="--a:${th.bg[0]};--b:${th.bg[1]}"><i></i>${t().gift.themes[i]}</button>`).join("");
    $$("#gThemes button").forEach(b => b.addEventListener("click", () => { theme = +b.dataset.t; renderGiftForm(); }));
    renderGift();
  }
  const giftData = () => ({ to:gTo.value.trim(), from:gFrom.value.trim(), msg:gMsg.value.trim(), what:gWhat.value });
  function renderGift(){
    const g = giftData(), th = THEMES[theme], tg = t().gift;
    const card = $("#gCard");
    card.style.cssText = `--a:${th.bg[0]};--b:${th.bg[1]};--ink:${th.ink};--acc:${th.acc}`;
    card.innerHTML = `<svg class="gcard__lily" viewBox="-115 -2 230 258" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M0 86C3 52 17 24 42 6c5 32-12 62-42 80ZM0 86C-3 52-17 24-42 6c-5 32 12 62 42 80ZM0 86C28 58 62 44 104 48 86 72 50 86 0 86ZM0 86C-28 58-62 44-104 48-86 72-50 86 0 86ZM0 128C-18 110-50 110-52 126-54 142-20 146 0 128 20 110 50 110 52 126 54 142 20 146 0 128ZM-14 116C-38 104-70 100-92 108-108 114-104 132-92 128M14 116C38 104 70 100 92 108 108 114 104 132 92 128M0 128C-22 152-22 196 0 228 22 196 22 152 0 128Z"/><circle cx="0" cy="246" r="6" fill="currentColor" stroke="none"/></svg>
      <div class="gcard__top"><b>Lilyan</b><small>${tg.card}</small></div>
      <div class="gcard__what">${esc(g.what)}</div>
      <p class="gcard__msg">${esc(g.msg || tg.ph)}</p>
      <div class="gcard__people"><span><small>${tg.forL}</small>${esc(g.to || "—")}</span><span><small>${tg.fromL}</small>${esc(g.from || "—")}</span></div>
      <small class="gcard__valid">${tg.valid}</small>`;
  }
  [gTo, gFrom, gMsg, gWhat].forEach(el => el.addEventListener("input", renderGift));
  $("#gOrder").addEventListener("click", () => window.open(wa(t().gift.wa(giftData())), "_blank", "noopener"));
  $("#gDl").addEventListener("click", async () => {
    await document.fonts?.ready;
    const g = giftData(), th = THEMES[theme], tg = t().gift, W = 1200, H = 750;
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const x = cv.getContext("2d");
    const grd = x.createLinearGradient(0, 0, W, H); grd.addColorStop(0, th.bg[0]); grd.addColorStop(1, th.bg[1]);
    x.fillStyle = grd; x.beginPath(); x.roundRect(0, 0, W, H, 48); x.fill();
    x.save(); x.globalAlpha = .18; x.strokeStyle = x.fillStyle = th.acc; x.translate(1010, 130); x.scale(2, 2); x.lineWidth = 6; x.lineCap = x.lineJoin = "round";
    x.stroke(new Path2D("M0 86C3 52 17 24 42 6c5 32-12 62-42 80ZM0 86C-3 52-17 24-42 6c-5 32 12 62 42 80ZM0 86C28 58 62 44 104 48 86 72 50 86 0 86ZM0 86C-28 58-62 44-104 48-86 72-50 86 0 86ZM0 128C-18 110-50 110-52 126-54 142-20 146 0 128 20 110 50 110 52 126 54 142 20 146 0 128ZM-14 116C-38 104-70 100-92 108-108 114-104 132-92 128M14 116C38 104 70 100 92 108 108 114 104 132 92 128M0 128C-22 152-22 196 0 228 22 196 22 152 0 128Z")); x.beginPath(); x.arc(0, 246, 6, 0, 7); x.fill(); x.restore();
    const rtl = L === "ar"; x.direction = rtl ? "rtl" : "ltr"; x.textAlign = rtl ? "right" : "left";
    const X = rtl ? W - 80 : 80, serif = rtl ? "Readex Pro" : "Outfit", sans = rtl ? "Readex Pro" : "Plus Jakarta Sans";
    x.fillStyle = th.ink;
    x.font = `200 92px Outfit`; x.textAlign = "left"; x.direction = "ltr"; x.fillText("Lilyan", 80, 140);
    x.direction = rtl ? "rtl" : "ltr"; x.textAlign = rtl ? "right" : "left";
    x.font = `600 26px ${sans}`; x.fillStyle = th.acc; x.fillText(tg.card.toUpperCase(), X, rtl ? 140 : 190);
    x.fillStyle = th.ink; x.font = `300 66px ${serif}`; x.fillText(g.what, X, 330, W - 160);
    x.font = `400 34px ${sans}`; x.fillText(g.msg || tg.ph, X, 410, W - 160);
    x.font = `600 22px ${sans}`; x.fillStyle = th.acc;
    x.fillText(tg.forL.toUpperCase(), X, 560); x.fillText(tg.fromL.toUpperCase(), rtl ? X - 480 : X + 480, 560);
    x.fillStyle = th.ink; x.font = `400 44px ${serif}`;
    x.fillText(g.to || "—", X, 615); x.fillText(g.from || "—", rtl ? X - 480 : X + 480, 615);
    x.font = `500 20px ${sans}`; x.globalAlpha = .7; x.fillText(tg.valid, X, 700);
    const a = document.createElement("a"); a.download = "carte-cadeau-lilyan.png"; a.href = cv.toDataURL("image/png"); a.click();
  });

  /* =========================================================
     6. JOURNAL
     ========================================================= */
  let jrCat = "all";
  const rd = $("#readDlg"), rin = $("#readIn");
  function renderJournal(){
    const J = window.JOURNAL, cats = [...new Set(J.map(a => a.cat.fr))];
    $("#jrFilter").innerHTML = [["all", t().jr.all], ...cats.map(c => [c, J.find(a => a.cat.fr === c).cat[L]])]
      .map(([k, lbl]) => `<button class="${k === jrCat ? "on" : ""}" data-c="${esc(k)}">${esc(lbl)}</button>`).join("");
    $$("#jrFilter button").forEach(b => b.addEventListener("click", () => { jrCat = b.dataset.c; renderJournal(); }));
    $("#jrGrid").innerHTML = J.filter(a => jrCat === "all" || a.cat.fr === jrCat).map((a, i) => `
      <article class="jr-card ${i === 0 && jrCat === "all" ? "jr-card--big" : ""}" style="--tone:${a.tone}" data-a="${a.id}" tabindex="0">
        <div class="jr-card__art"><span>${a.emoji}</span></div>
        <div class="jr-card__body"><small>${esc(a.cat[L])} · ${t().jr.min(a.min)}</small><h3>${esc(a[L].t)}</h3><p>${esc(a[L].p[0])}</p><span class="linkish">${t().jr.read}</span></div>
      </article>`).join("");
    $$(".jr-card").forEach(c => {
      c.addEventListener("click", () => openArticle(c.dataset.a));
      c.addEventListener("keydown", e => { if (e.key === "Enter") openArticle(c.dataset.a); });
    });
  }
  function openArticle(id){
    const a = window.JOURNAL.find(x => x.id === id); if (!a) return;
    rin.innerHTML = `<button class="bk-x" aria-label="${t().bk.close}">✕</button>
      <div class="rd-art" style="--tone:${a.tone}"><span>${a.emoji}</span></div>
      <small class="rd-cat">${esc(a.cat[L])} · ${t().jr.min(a.min)}</small><h2>${esc(a[L].t)}</h2>
      ${a[L].p.map(p => `<p>${esc(p)}</p>`).join("")}
      <div class="rd-act"><button class="btn btn--glow" id="rdBook">${t().jr.book}</button><a class="btn btn--ghost" href="#lily" id="rdLily">💬 ${t().jr.ask}</a><button class="btn btn--ghost" id="rdShare">↗ ${t().jr.share}</button></div>`;
    $(".bk-x", rin).addEventListener("click", () => rd.close());
    $("#rdBook").addEventListener("click", () => { rd.close(); openBooking(); });
    $("#rdLily").addEventListener("click", () => rd.close());
    $("#rdShare").addEventListener("click", async (e) => {
      const url = location.href.split("#")[0] + "#journal-" + id;
      try { if (navigator.share) await navigator.share({ title:a[L].t, url }); else { await navigator.clipboard.writeText(url); e.target.textContent = t().jr.copied; } } catch {}
    });
    rd.showModal ? rd.showModal() : rd.setAttribute("open", "");
  }
  rd.addEventListener("click", e => { if (e.target === rd) rd.close(); });
  if (location.hash.startsWith("#journal-")) setTimeout(() => openArticle(location.hash.slice(9)), 1800);

  /* ---------- Langue ---------- */
  function renderAll(){ renderFiches(); renderBA(); renderSuivi(); renderGiftForm(); renderJournal(); if (dlg.open) renderBooking(); }
  document.addEventListener("lilyan:lang", e => { L = e.detail; renderAll(); });
  renderAll();
  window.LILYAN.openBooking = openBooking;
})();
