/* =========================================================
   LILY — assistante beauté du Cabinet Lilyan
   1) Essaie l'IA (POST /api/chat → Claude, voir api/chat.js)
   2) Sinon, utilise le moteur local ci-dessous (mots-clés
      FR / AR / darija / EN) — le site marche donc toujours.
   ========================================================= */
(() => {
  const $ = (s) => document.querySelector(s);
  const { wa, store } = window.LILYAN;
  const C = window.CATALOG;
  const API_URL = "/api/chat";

  const log = $("#chatLog"), form = $("#chatForm"), input = $("#chatInput"), chipsEl = $("#chatChips");
  let uiLang = window.LILYAN.getLang();
  let history = [];            // [{role:"user"|"assistant", content:string}]
  let busy = false;
  let apiDown = false;         // après un échec, on reste en mode local pour la session

  /* ---------- Textes de l'interface ---------- */
  const UI = {
    fr:{ ph:"Ex. : j'ai des taches brunes sur les joues…",
         hello:"Bonjour, je suis Lily 🌸 l'assistante du Dr Hidour. Dites-moi ce qui vous préoccupe (taches, acné, rides, poils, cernes…) et je vous dirai quel soin peut vous aider.",
         chips:["J'ai des taches brunes","J'ai de l'acné","Je veux des lèvres plus pulpeuses","Je perds mes cheveux","Mon mariage approche"],
         book:"Réserver", waIntro:"Bonjour Dr Hidour, Lily m'a conseillé : ", err:"Petit souci de connexion, je réessaie avec mes connaissances locales." },
    ar:{ ph:"مثال: عندي بقع بنية على الخدود…",
         hello:"مرحباً، أنا ليلي 🌸 مساعدة الدكتورة هيدور. أخبريني بما يزعجك (بقع، حب الشباب، تجاعيد، شعر زائد، هالات…) وسأقترح عليكِ العلاج المناسب.",
         chips:["عندي بقع على الوجه","عندي حب الشباب","نحب شفايف منفوخين","يطيح لي الشعر","عرسي قريب"],
         book:"احجزي", waIntro:"السلام عليكم دكتورة هيدور، ليلي نصحتني بـ: ", err:"مشكلة اتصال صغيرة، سأجيبك بمعلوماتي المحلية." },
    en:{ ph:"E.g. I have dark spots on my cheeks…",
         hello:"Hello, I'm Lily 🌸 Dr Hidour's assistant. Tell me what's bothering you (dark spots, acne, wrinkles, unwanted hair, dark circles…) and I'll tell you which treatment can help.",
         chips:["I have dark spots","I have acne","I want fuller lips","I'm losing hair","My wedding is coming up"],
         book:"Book", waIntro:"Hello Dr Hidour, Lily recommended: ", err:"Small connection issue, I'll answer with my local knowledge." }
  };
  const ui = () => UI[uiLang];

  /* ---------- Rendu ---------- */
  const esc = (s) => s.replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));

  function bubble(role, text, treatments = [], replyLang = uiLang){
    const el = document.createElement("div");
    el.className = `msg msg--${role}`;
    el.dir = "auto";
    el.innerHTML = `<p>${esc(text).replace(/\n/g, "<br>")}</p>`;
    if (treatments.length){
      const L = replyLang === "en" ? "en" : replyLang === "ar" ? "ar" : "fr";
      const cards = document.createElement("div");
      cards.className = "msg__cards";
      treatments.filter(id => C[id]).forEach(id => {
        const t = C[id];
        const a = document.createElement("a");
        a.className = "tcard"; a.target = "_blank"; a.rel = "noopener";
        a.href = wa(UI[L].waIntro + t[L]);
        a.innerHTML = `<span class="tcard__i">${t.i}</span><span class="tcard__t"><b>${esc(t[L])}</b><small>${esc(t["d" + L])}</small></span><span class="tcard__go">${UI[L].book} →</span>`;
        cards.appendChild(a);
      });
      el.appendChild(cards);
    }
    log.appendChild(el);
    log.scrollTo({ top: log.scrollHeight, behavior: "smooth" });
  }

  function typing(on){
    let t = log.querySelector(".msg--typing");
    if (on && !t){
      t = document.createElement("div"); t.className = "msg msg--bot msg--typing";
      t.innerHTML = "<p><i></i><i></i><i></i></p>"; log.appendChild(t);
      log.scrollTo({ top: log.scrollHeight, behavior: "smooth" });
    } else if (!on && t) t.remove();
  }

  function setChips(list){
    chipsEl.innerHTML = "";
    (list || []).slice(0, 5).forEach(txt => {
      const b = document.createElement("button"); b.type = "button"; b.textContent = txt;
      b.addEventListener("click", () => send(txt));
      chipsEl.appendChild(b);
    });
  }

  function reset(){
    history = []; log.innerHTML = "";
    bubble("bot", ui().hello);
    setChips(ui().chips);
  }

  /* ---------- Envoi ---------- */
  async function send(text){
    text = text.trim();
    if (!text || busy) return;
    busy = true; input.value = ""; autosize();
    bubble("user", text);
    history.push({ role:"user", content:text });
    setChips([]); typing(true);

    let answer = null;
    if (!apiDown){
      try { answer = await askAPI(); }
      catch { apiDown = true; }
    }
    if (!answer) answer = localAnswer(text);
    // petit délai pour que la réponse locale ne paraisse pas « robotique »
    await new Promise(r => setTimeout(r, answer.source === "local" ? 650 : 0));

    typing(false);
    bubble("bot", answer.reply, answer.treatments, answer.lang || detectLang(text));
    history.push({ role:"assistant", content:answer.reply });
    setChips(answer.followups?.length ? answer.followups : []);
    busy = false; input.focus();
  }

  async function askAPI(){
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 25000);
    const profile = (() => { try { return JSON.parse(store.get("lilyan-skin") || "null"); } catch { return null; } })();
    const res = await fetch(API_URL, {
      method:"POST", headers:{ "Content-Type":"application/json" }, signal:ctrl.signal,
      body: JSON.stringify({ messages: history.slice(-12), lang: uiLang, profile })
    });
    clearTimeout(timer);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (!data || typeof data.reply !== "string") throw new Error("bad payload");
    return { reply:data.reply, treatments:data.treatments || [], followups:data.followups || [], source:"ai" };
  }

  /* =========================================================
     MOTEUR LOCAL (secours sans IA)
     ========================================================= */
  function detectLang(t){
    if (/[؀-ۿ]/.test(t)) return "ar";
    if (/\b(i|i'm|my|have|hair|skin|want|dark|spots|wrinkles|lips|how|what|price|hello|hi)\b/i.test(t) &&
        !/\b(je|j'ai|mon|ma|mes|des|les|une|est)\b/i.test(t)) return "en";
    return "fr";
  }
  const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

  // Chaque intention : mots-clés, soins proposés, réponse en 3 langues
  const INTENTS = [
    { id:"redflag", k:["grain de beaute","grain de beauté","naevus","mole","saigne","bleeding","infection","pus","fievre","fever","allergie","allergy","gonfle","swollen","شامة","تنزف","حساسية","التهاب","حمى"], t:["consult"],
      fr:"⚠️ Ce que vous décrivez mérite d'être examiné rapidement par un médecin. Un grain de beauté qui change, saigne ou démange, une infection ou une réaction allergique ne se traitent pas à distance. Prenez rendez-vous au plus vite (ou consultez en urgence si c'est sévère).",
      ar:"⚠️ ما تصفينه يحتاج فحصاً طبياً سريعاً. الشامة التي تتغير أو تنزف، الالتهاب أو الحساسية لا تُعالج عن بُعد. احجزي موعداً في أقرب وقت (أو توجهي للاستعجالات إذا كان الأمر خطيراً).",
      en:"⚠️ What you describe should be examined by a doctor soon. A mole that changes or bleeds, an infection or an allergic reaction can't be handled remotely. Please book an appointment quickly (or go to urgent care if it's severe)." },
    { id:"spots", k:["tache","taches","pigment","melasma","masque de grossesse","hyperpigment","dark spot","dark spots","spots","sun spot","marque","marques","بقع","كلف","تصبغ","نمش","لكلف","تبقع"], t:["consult","prp","hydra"],
      fr:"Les taches brunes (soleil, mélasma, marques d'acné) se traitent d'abord par un bon diagnostic : le Dr Hidour identifie leur origine et propose un protocole (PRP, soins éclat). À la maison : SPF 50 chaque matin, même à l'intérieur, et un sérum vitamine C ou acide azélaïque.",
      ar:"البقع البنية (الشمس، الكلف، آثار الحبوب) تبدأ بتشخيص جيد: تحدد الدكتورة هيدور سببها وتقترح بروتوكولاً (PRP، علاجات الإشراقة). في البيت: واقي شمس SPF 50 كل صباح حتى داخل المنزل، وسيروم فيتامين C أو حمض الأزيليك.",
      en:"Dark spots (sun, melasma, acne marks) start with a proper diagnosis: Dr Hidour identifies the cause and builds a plan (PRP, glow treatments). At home: SPF 50 every morning, even indoors, plus a vitamin C or azelaic acid serum." },
    { id:"acne", k:["acne","acné","bouton","boutons","pimple","pimples","breakout","points noirs","blackhead","comedon","حب الشباب","حبوب","الحبوب","البثور","لحبوب","حبات"], t:["consult","prp"],
      fr:"Pour l'acné, une consultation permet d'en trouver la cause (hormonale, cosmétiques inadaptés…) et d'adapter le traitement. Le PRP aide aussi à atténuer les cicatrices. En attendant : nettoyant doux, niacinamide, acide salicylique 2–3 soirs/semaine, et ne pas percer les boutons.",
      ar:"بالنسبة لحب الشباب، الاستشارة تساعد على معرفة السبب (هرموني، مستحضرات غير مناسبة…) وتكييف العلاج. الـ PRP يساعد أيضاً على تخفيف الآثار. في الأثناء: غسول لطيف، نياسيناميد، حمض الساليسيليك 2–3 مرات في الأسبوع، ولا تعصري الحبوب.",
      en:"For acne, a consultation helps find the cause (hormonal, wrong products…) and adapt treatment. PRP also helps fade scars. Meanwhile: gentle cleanser, niacinamide, salicylic acid 2–3 evenings a week, and don't pick." },
    { id:"scars", k:["cicatrice","cicatrices","scar","scars","trous","اثار","آثار","ندوب"], t:["prp","consult"],
      fr:"Les cicatrices (d'acné notamment) peuvent être nettement améliorées par le PRP, qui stimule la régénération de la peau. Le Dr Hidour évaluera leur profondeur pour vous proposer le bon nombre de séances.",
      ar:"الندوب (خاصة آثار الحبوب) يمكن تحسينها بشكل واضح بالـ PRP الذي يحفز تجدد البشرة. ستقيّم الدكتورة عمقها لتقترح عدد الجلسات المناسب.",
      en:"Scars (especially acne scars) can be clearly improved with PRP, which boosts skin regeneration. Dr Hidour will assess their depth to suggest the right number of sessions." },
    { id:"wrinkles", k:["ride","rides","ridule","wrinkle","wrinkles","fine lines","patte d'oie","crow","front","forehead","vieillir","aging","anti-age","botox","بوتوكس","تجاعيد","التجاعيد","خطوط","كبر"], t:["botox","prp"],
      fr:"Pour les rides d'expression (front, ride du lion, pattes d'oie), le Botox est le soin de référence : séance de 10–15 minutes, effet visible en quelques jours, qui dure 4 à 6 mois. Pour les ridules et la qualité de peau, le PRP est un excellent complément.",
      ar:"لتجاعيد التعابير (الجبهة، بين الحاجبين، حول العين) البوتوكس هو العلاج المرجعي: جلسة 10–15 دقيقة، تظهر النتيجة خلال أيام وتدوم 4 إلى 6 أشهر. والـ PRP مكمل ممتاز لتحسين جودة البشرة.",
      en:"For expression lines (forehead, frown lines, crow's feet), Botox is the reference treatment: a 10–15 minute session, visible within days, lasting 4–6 months. PRP is a great add-on for fine lines and skin quality." },
    { id:"lips", k:["levre","lèvres","levres","lip","lips","pulpeuse","bouche","شفايف","الشفاه","شفاه","شفة"], t:["filler"],
      fr:"Pour des lèvres plus pulpeuses, hydratées ou mieux dessinées, le filler à l'acide hyaluronique donne un résultat immédiat et naturel, dosé selon votre visage. Il dure en général 6 à 12 mois.",
      ar:"لشفاه أكثر امتلاءً أو ترطيباً أو تحديداً، الفيلر بحمض الهيالورونيك يعطي نتيجة فورية وطبيعية حسب ملامحك، ويدوم عادة من 6 إلى 12 شهراً.",
      en:"For fuller, hydrated or better-defined lips, hyaluronic acid filler gives an immediate, natural result tailored to your face. It usually lasts 6–12 months." },
    { id:"eyes", k:["cerne","cernes","yeux creux","poches","dark circle","dark circles","under eye","هالات","الهالات","تحت العين","سواد العين"], t:["filler","prp"],
      fr:"Les cernes creusés s'améliorent avec un filler délicat dans la vallée des larmes ; les cernes pigmentés ou une peau fine répondent bien au PRP. Le Dr Hidour déterminera lequel vous convient.",
      ar:"الهالات الغائرة تتحسن بفيلر رقيق تحت العين، أما الهالات الداكنة أو البشرة الرقيقة فتستجيب جيداً للـ PRP. ستحدد الدكتورة ما يناسبك.",
      en:"Hollow under-eyes improve with delicate filler in the tear trough; pigmented circles or thin skin respond well to PRP. Dr Hidour will tell you which suits you." },
    { id:"volume", k:["pommette","pommettes","joue creuse","cheek","cheeks","menton","chin","machoire","mâchoire","jawline","ovale","double menton","relachement","sagging","harmonis","profil","full face","filler","فيلر","الوجنتين","الخدود","الذقن","الفك","ترهل"], t:["fullface","filler"],
      fr:"Pour redessiner les pommettes, le menton ou l'ovale du visage, le filler — ou une harmonisation Full face, technique perfectionnée par le Dr Hidour à Istanbul — redonne structure et équilibre, tout en restant naturel.",
      ar:"لإعادة رسم الوجنتين أو الذقن أو خط الفك، الفيلر — أو تنسيق Full face الذي طورته الدكتورة هيدور في إسطنبول — يعيد البنية والتوازن مع الحفاظ على مظهر طبيعي.",
      en:"To reshape cheekbones, chin or jawline, filler — or a Full face harmonisation, a technique Dr Hidour refined in Istanbul — restores structure and balance while staying natural." },
    { id:"hair", k:["poil","poils","duvet","moustache","epilation","épilation","hair removal","unwanted hair","laser","rasoir","cire","شعر زائد","الشعر الزائد","زغب","الشارب","ليزر","نتف","الحلاوة"], t:["laser"],
      fr:"L'épilation laser réduit durablement les poils sur le visage (lèvre, menton) comme sur le corps. Comptez en moyenne 6 à 8 séances espacées de quelques semaines. Évitez le soleil et la cire avant les séances.",
      ar:"الليزر يقلل الشعر بشكل دائم في الوجه (الشارب، الذقن) والجسم. في المتوسط 6 إلى 8 جلسات بفاصل أسابيع. تجنبي الشمس والحلاوة قبل الجلسات.",
      en:"Laser hair removal durably reduces hair on the face (lip, chin) and body. Expect 6–8 sessions a few weeks apart. Avoid sun and waxing before sessions." },
    { id:"hairloss", k:["chute de cheveux","perds mes cheveux","cheveux","alopecie","hair loss","losing hair","thinning","تساقط الشعر","يطيح","يطيحلي","الشعر يطيح","صلع"], t:["prp","consult"],
      fr:"Pour la chute de cheveux, le PRP du cuir chevelu stimule les follicules et densifie la chevelure, généralement en cure de 3 à 4 séances. Une consultation permet aussi de rechercher une cause (carence, hormones, stress).",
      ar:"لتساقط الشعر، PRP فروة الرأس يحفز البصيلات ويكثف الشعر، عادة في 3 إلى 4 جلسات. والاستشارة تساعد في البحث عن السبب (نقص، هرمونات، توتر).",
      en:"For hair loss, scalp PRP stimulates follicles and thickens hair, usually over 3–4 sessions. A consultation also looks for a cause (deficiency, hormones, stress)." },
    { id:"dry", k:["seche","sèche","deshydrat","déshydrat","tiraille","dry","dehydrated","flaky","terne","dull","eclat","éclat","glow","fatigue","sans maquillage","جافة","جفاف","باهتة","نضارة","إشراقة","مكياج"], t:["hydra","prp"],
      fr:"Pour une peau sèche, terne ou fatiguée, nos soins d'hydratation & éclat et le PRP redonnent une peau repulpée et lumineuse — même sans maquillage. À la maison : sérum à l'acide hyaluronique sur peau humide, crème aux céramides et SPF.",
      ar:"للبشرة الجافة أو الباهتة أو المتعبة، علاجات الترطيب والإشراقة والـ PRP تعيد لك بشرة ممتلئة ومشرقة — حتى بدون مكياج. في البيت: سيروم حمض الهيالورونيك على بشرة رطبة، كريم بالسيراميد وواقي شمس.",
      en:"For dry, dull or tired skin, our hydration & glow treatments and PRP bring back plump, luminous skin — even without makeup. At home: hyaluronic acid serum on damp skin, a ceramide cream and SPF." },
    { id:"oily", k:["grasse","brillance","brille","pores","oily","shiny","pore","دهنية","لمعان","المسام"], t:["consult","prp"],
      fr:"Pour une peau grasse ou des pores dilatés : gel nettoyant doux, niacinamide, hydratant léger non comédogène et SPF fluide. En cabinet, le Dr Hidour peut proposer un protocole adapté (PRP, soins de peau) après diagnostic.",
      ar:"للبشرة الدهنية أو المسام الواسعة: جل غسول لطيف، نياسيناميد، مرطب خفيف غير مسبب للحبوب وواقي شمس سائل. في العيادة تقترح الدكتورة بروتوكولاً مناسباً بعد التشخيص.",
      en:"For oily skin or enlarged pores: gentle gel cleanser, niacinamide, a light non-comedogenic moisturiser and fluid SPF. In clinic, Dr Hidour can suggest a protocol after diagnosis." },
    { id:"bride", k:["mariage","mariee","mariée","wedding","bride","fiancaille","عرس","عرسي","زفاف","عروس","خطوبة"], t:["bride","laser","hydra"],
      fr:"Félicitations 🤍 ! Idéalement, on commence 6 mois avant : laser en premier, puis PRP/hydratation, filler environ 4 semaines avant et Botox 3 semaines avant. Utilisez notre Programme Mariée plus bas sur la page pour obtenir votre calendrier personnalisé.",
      ar:"مبروك 🤍! من الأفضل البدء قبل 6 أشهر: الليزر أولاً، ثم PRP/ترطيب، الفيلر قبل 4 أسابيع تقريباً والبوتوكس قبل 3 أسابيع. استعملي برنامج العروس في الصفحة للحصول على رزنامتك.",
      en:"Congratulations 🤍! Ideally start 6 months ahead: laser first, then PRP/hydration, filler about 4 weeks before and Botox 3 weeks before. Use our Bridal programme further down the page for a personal timeline." },
    { id:"price", k:["prix","tarif","combien","cout","coût","price","cost","how much","promo","سعر","الثمن","شحال","بشحال","قداش","السومة"], t:[],
      fr:"Les tarifs dépendent du soin et de la zone traitée. Ils sont publiés dans les stories « TARIFS » et « Promo » de notre Instagram, et le cabinet vous répond directement sur WhatsApp au 05 42 14 80 27.",
      ar:"الأسعار تختلف حسب العلاج والمنطقة. تجدينها في ستوريات « TARIFS » و« Promo » على إنستغرام، ويجيبك الطاقم مباشرة على واتساب 05 42 14 80 27.",
      en:"Prices depend on the treatment and area. They're posted in the 'TARIFS' and 'Promo' story highlights on our Instagram, and the clinic answers directly on WhatsApp at +213 542 14 80 27." },
    { id:"cancel", k:["annuler","annulation","empechement","empêchement","decaler","décaler","reporter","cancel","reschedule","can't come","نلغي","إلغاء","الغاء","تأجيل","ما نقدرش نجي"], t:[],
      fr:"Aucun souci : en cas d'empêchement, merci de prévenir le cabinet au moins 24 h à l'avance au 05 42 14 80 27 (appel ou WhatsApp), pour que le créneau puisse être proposé à une autre patiente.",
      ar:"لا مشكل: في حال وجود مانع، يرجى إعلام العيادة قبل 24 ساعة على الأقل على 05 42 14 80 27 (اتصال أو واتساب)، حتى يُعطى الموعد لزبونة أخرى.",
      en:"No problem: if you can't make it, please let the clinic know at least 24 hours ahead at +213 542 14 80 27 (call or WhatsApp) so the slot can go to another patient." },
    { id:"where", k:["adresse","ou etes","où êtes","horaire","ouvert","rendez-vous","rdv","where","address","open","appointment","book","وين","عنوان","موعد","نحجز","الوقت"], t:["consult"],
      fr:"Dermo Lilyan Clinique se trouve Cité 5 Juillet, bloc D n°70, à Mostaganem (itinéraire Google Maps dans la section Contact). Les consultations se font sur rendez-vous : appelez ou écrivez sur WhatsApp au 05 42 14 80 27, ou par e-mail à hidourfatiha@gmail.com.",
      ar:"عيادة ديرمو ليليان في حي 5 جويلية، العمارة D رقم 70، مستغانم (المسار على خرائط Google في قسم الاتصال). الاستشارات بموعد مسبق: اتصلي أو راسلينا على واتساب 05 42 14 80 27 أو عبر البريد hidourfatiha@gmail.com.",
      en:"Dermo Lilyan Clinique is at Cité 5 Juillet, block D no. 70, Mostaganem (Google Maps directions in the Contact section). Consultations are by appointment: call or WhatsApp +213 542 14 80 27, or email hidourfatiha@gmail.com." },
    { id:"pregnant", k:["enceinte","grossesse","allaite","pregnant","breastfeeding","حامل","الحمل","ترضع","رضاعة"], t:["consult"],
      fr:"Pendant la grossesse et l'allaitement, le Botox, les fillers et certains actifs (rétinol notamment) sont déconseillés. Vous pouvez garder une routine douce : nettoyant, hydratant, SPF. Parlez-en au Dr Hidour pour les options sûres.",
      ar:"خلال الحمل والرضاعة، يُنصح بتجنب البوتوكس والفيلر وبعض المكونات (مثل الريتينول). يمكنك الحفاظ على روتين لطيف: غسول، مرطب، واقي شمس. استشيري الدكتورة للخيارات الآمنة.",
      en:"During pregnancy and breastfeeding, Botox, fillers and some actives (notably retinol) are not recommended. Keep a gentle routine: cleanser, moisturiser, SPF. Ask Dr Hidour about safe options." }
  ];

  const SMALLTALK = {
    hi:{ k:["bonjour","salut","coucou","hello","hi","hey","salam","السلام","سلام","مرحبا","اهلا"],
      fr:"Bonjour 🌸 Racontez-moi : qu'aimeriez-vous améliorer sur votre peau ou votre visage ?",
      ar:"أهلاً 🌸 أخبريني: ماذا تحبين أن تحسّني في بشرتك أو وجهك؟",
      en:"Hi 🌸 Tell me: what would you like to improve about your skin or face?" },
    thanks:{ k:["merci","thank","thanks","شكرا","يعطيك","بارك"],
      fr:"Avec plaisir 🤍 N'hésitez pas à revenir, et à faire le Skin Lab pour obtenir votre routine personnalisée.",
      ar:"بكل سرور 🤍 عودي متى شئتِ، وجربي Skin Lab للحصول على روتينك الخاص.",
      en:"My pleasure 🤍 Come back anytime, and try the Skin Lab for your personal routine." }
  };

  const FOLLOW = {
    fr:["Combien de séances faut-il ?","Est-ce que ça fait mal ?","Quels sont les tarifs ?","Prendre rendez-vous"],
    ar:["كم جلسة أحتاج؟","هل هو مؤلم؟","شحال السعر؟","نحجز موعد"],
    en:["How many sessions?","Does it hurt?","What are the prices?","Book an appointment"]
  };
  const FAQ_LOCAL = [
    { k:["mal","douleur","douloureux","hurt","pain","painful","مؤلم","يوجع","ألم"],
      fr:"La plupart des soins sont bien tolérés : les aiguilles sont très fines et une crème anesthésiante peut être appliquée. Le laser donne une sensation de petit élastique sur la peau.",
      ar:"أغلب العلاجات محتملة جداً: الإبر رفيعة ويمكن وضع كريم مخدر. الليزر يعطي إحساساً يشبه ضربة مطاط صغيرة.",
      en:"Most treatments are well tolerated: needles are very fine and a numbing cream can be applied. Laser feels like a small rubber-band snap." },
    { k:["seance","séance","séances","combien de fois","sessions","how many","جلسة","جلسات"],
      fr:"Botox et filler : une séance, avec un contrôle ensuite. PRP : cure de 3 à 4 séances. Laser : 6 à 8 séances. Le Dr Hidour adapte selon votre cas.",
      ar:"البوتوكس والفيلر: جلسة واحدة مع متابعة. PRP: من 3 إلى 4 جلسات. الليزر: من 6 إلى 8 جلسات. تكيّف الدكتورة حسب حالتك.",
      en:"Botox and filler: one session plus a check-up. PRP: 3–4 sessions. Laser: 6–8 sessions. Dr Hidour adapts to your case." }
  ];

  function localAnswer(text){
    const L = detectLang(text);
    const n = norm(text);
    // mots courts latins : on exige une frontière de mot (« mal » ≠ « normal », « hi » ≠ « chin »)
    const has = (k) => {
      const kk = norm(k);
      if (!/^[a-z' ]+$/.test(kk) || kk.length > 5) return n.includes(kk);
      const re = kk.length <= 3 ? `\\b${kk}\\b` : `\\b${kk}`;
      return new RegExp(re).test(n);
    };
    const hits = INTENTS.filter(it => it.k.some(has));
    const pick = (o) => o[L] || o.fr;

    // urgence en priorité
    const red = hits.find(h => h.id === "redflag");
    if (red) return { reply:pick(red), treatments:red.t, followups:[], lang:L, source:"local" };

    if (hits.length){
      const top = hits.slice(0, 2);
      const reply = top.map(pick).join("\n\n");
      const treatments = [...new Set(top.flatMap(h => h.t))].slice(0, 3);
      return { reply, treatments, followups:FOLLOW[L], lang:L, source:"local" };
    }
    const faq = FAQ_LOCAL.find(f => f.k.some(has));
    if (faq) return { reply:pick(faq), treatments:[], followups:FOLLOW[L].slice(2), lang:L, source:"local" };
    for (const s of Object.values(SMALLTALK)) if (s.k.some(has)) return { reply:pick(s), treatments:[], followups:UI[L].chips, lang:L, source:"local" };

    const unsure = {
      fr:"Je veux être sûre de bien vous orienter 🌸 Pouvez-vous préciser ? Par exemple : taches, acné, rides, lèvres, cernes, poils, chute de cheveux, peau sèche…",
      ar:"أريد أن أوجهك بشكل صحيح 🌸 هل يمكنك التوضيح؟ مثلاً: بقع، حب الشباب، تجاعيد، شفاه، هالات، شعر زائد، تساقط الشعر، بشرة جافة…",
      en:"I want to point you in the right direction 🌸 Could you tell me more? For example: dark spots, acne, wrinkles, lips, dark circles, unwanted hair, hair loss, dry skin…"
    };
    return { reply:unsure[L], treatments:[], followups:UI[L].chips, lang:L, source:"local" };
  }

  /* ---------- Saisie ---------- */
  function autosize(){ input.style.height = "auto"; input.style.height = Math.min(input.scrollHeight, 120) + "px"; }
  input.addEventListener("input", autosize);
  input.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey){ e.preventDefault(); send(input.value); } });
  form.addEventListener("submit", e => { e.preventDefault(); send(input.value); });
  $("#chatReset").addEventListener("click", reset);

  function applyUiLang(){
    input.placeholder = ui().ph;
    if (history.length === 0) reset();           // pas de conversation : on retraduit l'accueil
  }
  document.addEventListener("lilyan:lang", e => { uiLang = e.detail; applyUiLang(); });
  applyUiLang();

  window.LILY = { send, localAnswer };          // pratique pour tester depuis la console
})();
