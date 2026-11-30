/* =========================================================
   SKIN LAB — test de type de peau, routine sur-mesure,
   rituel quotidien (cases à cocher + série de jours),
   indice UV du jour à Mostaganem, conseil du jour.
   Tout est stocké dans le navigateur de la patiente.
   ========================================================= */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const { wa, store } = window.LILYAN;
  const C = window.CATALOG;
  let L = window.LILYAN.getLang();
  let tab = "test";

  const DAY = 864e5;
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const getJSON = (k, def) => { try { return JSON.parse(store.get(k)) ?? def; } catch { return def; } };
  const setJSON = (k, v) => store.set(k, JSON.stringify(v));

  /* ---------- Textes ---------- */
  const TX = {
    fr:{
      q:[
        { q:"Deux heures après avoir lavé votre visage (sans crème), votre peau est…", o:[["Tiraillée, rugueuse","dry",2],["Confortable","normal",2],["Brillante sur le front et le nez","combo",2],["Brillante partout","oily",2]] },
        { q:"En fin de journée, votre visage…", o:[["Est mat et parfois sec","dry",1],["Reste à peu près pareil","normal",1],["Brille sur la zone T","combo",1],["Brille partout","oily",1]] },
        { q:"Vos pores sont…", o:[["Presque invisibles","dry",1],["Visibles surtout sur le nez","combo",1],["Dilatés sur tout le visage","oily",2],["Peu visibles","normal",1]] },
        { q:"Quand vous essayez un nouveau produit…", o:[["Aucune réaction","none",0],["Parfois quelques rougeurs","sens",1],["Souvent rougeurs, picotements ou démangeaisons","sens",3]] },
        { q:"Les boutons, chez vous, c'est…", o:[["Rare","none",0],["De temps en temps (règles, stress)","combo",1],["Fréquent","oily",1]] }
      ],
      concernsQ:"Qu'aimeriez-vous améliorer ? (plusieurs choix)",
      concerns:{ spots:"Taches", acne:"Acné", wrinkles:"Rides", dull:"Teint terne / déshydratation", eyes:"Cernes", pores:"Pores", redness:"Rougeurs" },
      types:{ dry:"Peau sèche", normal:"Peau normale", combo:"Peau mixte", oily:"Peau grasse" },
      typeDesc:{ dry:"Elle manque de lipides : elle tiraille, peut peler et marque vite les ridules. Elle adore les textures riches et les céramides.",
                 normal:"Équilibrée, ni trop grasse ni trop sèche. L'objectif : la protéger et garder son éclat.",
                 combo:"Zone T plus grasse, joues normales à sèches. Il faut hydrater sans alourdir.",
                 oily:"Elle produit plus de sébum : brillance, pores visibles, tendance aux imperfections. Elle aime les textures légères." },
      sens:"& sensible", sensNote:"Peau sensible : introduisez un seul nouveau produit à la fois et faites un test sur le cou 48 h avant.",
      next:"Suivant", back:"← Retour", see:"Voir mon résultat ✨", redo:"Refaire le test", step:"Question",
      seeRoutine:"Voir ma routine →", noProfile:"Faites d'abord le test de peau pour obtenir une routine 100 % personnalisée.", doTest:"Faire le test",
      am:"Matin ☀️", pm:"Soir 🌙", boost:"Booster au cabinet", boostTxt:"Pour aller plus loin que la routine, le Dr Hidour peut vous proposer :",
      book:"Réserver", waTxt:"Bonjour Dr Hidour, d'après mon Skin Lab (", waTxt2:"), je suis intéressée par : ",
      ritualIntro:"Cochez chaque étape faite aujourd'hui. Revenez demain pour garder votre série 🔥",
      allDone:"Rituel complet ! Votre peau vous dit merci 🌸", progress:(a,b)=>`${a}/${b} étapes`,
      streak:(n)=> n ? `<b>${n}</b> jour${n>1?"s":""} de suite` : "Commencez votre série aujourd'hui",
      streakT:"Ma série 🔥", week:["L","M","M","J","V","S","D"],
      uvT:"UV aujourd'hui · Mostaganem", uvLoading:"Chargement de l'indice UV…", uvFail:"SPF 50 tous les jours, même quand il fait gris ☁️",
      uvLvl:[[2,"Faible","Un SPF 30 suffit, mais gardez le réflexe."],[5,"Modéré","SPF 50 le matin, chapeau à midi."],[7,"Élevé","SPF 50, à renouveler toutes les 2 h dehors."],[10,"Très élevé","Évitez le soleil de 12 h à 16 h, SPF 50+ toutes les 2 h."],[99,"Extrême","Restez à l'ombre, SPF 50+ et protection maximale."]],
      tipT:"Conseil du jour",
      tips:["Appliquez votre sérum sur une peau encore légèrement humide : il pénètre mieux.","Changez votre taie d'oreiller deux fois par semaine si vous avez des boutons.","Le SPF se met en dernier le matin, deux doigts de produit pour tout le visage.","Ne frottez pas : tamponnez votre visage avec une serviette propre.","Rétinol et grossesse ne font pas bon ménage : demandez conseil.","Buvez de l'eau, mais l'hydratation de la peau passe aussi par une bonne crème.","Les taches foncent avec le soleil : le SPF est votre meilleur anti-taches.","Démaquillez-vous toujours le soir, même après une longue journée.","Un nouveau produit ? Testez-le 48 h dans le cou avant le visage.","Le contour des yeux s'applique en tapotant avec l'annulaire.","Les gommages : une à deux fois par semaine maximum.","Après un Botox, évitez le sport et le hammam pendant 24 h.","Le laser se fait sur une peau non bronzée : protégez-vous avant les séances.","Votre routine marche si vous la faites tous les jours : la régularité avant tout."]
    },
    ar:{
      q:[
        { q:"بعد ساعتين من غسل وجهك (بدون كريم)، بشرتك…", o:[["مشدودة وخشنة","dry",2],["مريحة","normal",2],["لامعة في الجبهة والأنف","combo",2],["لامعة في كل الوجه","oily",2]] },
        { q:"في آخر النهار، وجهك…", o:[["مطفي وأحياناً جاف","dry",1],["تقريباً كما هو","normal",1],["يلمع في المنطقة T","combo",1],["يلمع في كل مكان","oily",1]] },
        { q:"مسامك…", o:[["تقريباً غير مرئية","dry",1],["ظاهرة خاصة في الأنف","combo",1],["واسعة في كل الوجه","oily",2],["قليلة الظهور","normal",1]] },
        { q:"عندما تجربين منتجاً جديداً…", o:[["لا يحدث شيء","none",0],["أحياناً احمرار خفيف","sens",1],["غالباً احمرار أو وخز أو حكة","sens",3]] },
        { q:"الحبوب عندك…", o:[["نادرة","none",0],["من حين لآخر (الدورة، التوتر)","combo",1],["متكررة","oily",1]] }
      ],
      concernsQ:"ماذا تحبين أن تحسّني؟ (عدة اختيارات)",
      concerns:{ spots:"البقع", acne:"حب الشباب", wrinkles:"التجاعيد", dull:"بشرة باهتة / جفاف", eyes:"الهالات", pores:"المسام", redness:"الاحمرار" },
      types:{ dry:"بشرة جافة", normal:"بشرة عادية", combo:"بشرة مختلطة", oily:"بشرة دهنية" },
      typeDesc:{ dry:"تنقصها الدهون: مشدودة، قد تتقشر وتظهر عليها الخطوط بسرعة. تحب القوام الغني والسيراميد.",
                 normal:"متوازنة، لا دهنية ولا جافة. الهدف: حمايتها والحفاظ على إشراقتها.",
                 combo:"المنطقة T دهنية والخدود عادية أو جافة. يجب الترطيب بدون إثقال.",
                 oily:"تفرز دهوناً أكثر: لمعان، مسام ظاهرة، ميل للحبوب. تحب القوام الخفيف." },
      sens:"وحساسة", sensNote:"بشرة حساسة: أدخلي منتجاً جديداً واحداً في كل مرة وجربيه على الرقبة 48 ساعة قبل.",
      next:"التالي", back:"→ رجوع", see:"اكتشفي النتيجة ✨", redo:"إعادة الاختبار", step:"السؤال",
      seeRoutine:"← روتيني", noProfile:"قومي أولاً باختبار البشرة لتحصلي على روتين مخصص 100٪.", doTest:"ابدئي الاختبار",
      am:"الصباح ☀️", pm:"المساء 🌙", boost:"تعزيز في العيادة", boostTxt:"للذهاب أبعد من الروتين، يمكن للدكتورة هيدور أن تقترح:",
      book:"احجزي", waTxt:"السلام عليكم دكتورة هيدور، حسب Skin Lab (", waTxt2:")، أنا مهتمة بـ: ",
      ritualIntro:"ضعي علامة على كل خطوة قمتِ بها اليوم. عودي غداً للحفاظ على سلسلتك 🔥",
      allDone:"الروتين مكتمل! بشرتك تشكرك 🌸", progress:(a,b)=>`${a}/${b} خطوات`,
      streak:(n)=> n ? `<b>${n}</b> يوم متتالي` : "ابدئي سلسلتك اليوم",
      streakT:"سلسلتي 🔥", week:["ن","ث","ر","خ","ج","س","ح"],
      uvT:"الأشعة اليوم · مستغانم", uvLoading:"جاري تحميل مؤشر الأشعة…", uvFail:"واقي الشمس SPF 50 كل يوم، حتى في الطقس الغائم ☁️",
      uvLvl:[[2,"ضعيف","SPF 30 يكفي، لكن حافظي على العادة."],[5,"متوسط","SPF 50 صباحاً وقبعة في الظهيرة."],[7,"مرتفع","SPF 50، جدديه كل ساعتين في الخارج."],[10,"مرتفع جداً","تجنبي الشمس من 12 إلى 16، SPF 50+ كل ساعتين."],[99,"شديد","ابقي في الظل، SPF 50+ وحماية قصوى."]],
      tipT:"نصيحة اليوم",
      tips:["ضعي السيروم على بشرة رطبة قليلاً: يتغلغل أفضل.","غيّري غطاء الوسادة مرتين في الأسبوع إذا كانت لديك حبوب.","واقي الشمس هو آخر خطوة صباحاً، بمقدار إصبعين لكل الوجه.","لا تفركي وجهك: جففيه بالتربيت بمنشفة نظيفة.","الريتينول لا يناسب الحمل: اطلبي النصيحة.","اشربي الماء، لكن ترطيب البشرة يحتاج أيضاً كريماً جيداً.","البقع تغمق مع الشمس: الواقي هو أفضل علاج للبقع.","أزيلي المكياج دائماً في المساء، حتى بعد يوم طويل.","منتج جديد؟ جربيه 48 ساعة على الرقبة قبل الوجه.","كريم العين يوضع بالتربيت بالإصبع البنصر.","التقشير: مرة إلى مرتين في الأسبوع كحد أقصى.","بعد البوتوكس، تجنبي الرياضة والحمام 24 ساعة.","الليزر يكون على بشرة غير مسمرة: احمي نفسك قبل الجلسات.","الروتين ينجح عندما تلتزمين به يومياً: الاستمرارية أولاً."]
    },
    en:{
      q:[
        { q:"Two hours after washing your face (no cream), your skin feels…", o:[["Tight, rough","dry",2],["Comfortable","normal",2],["Shiny on the forehead and nose","combo",2],["Shiny all over","oily",2]] },
        { q:"At the end of the day, your face…", o:[["Is matte and sometimes dry","dry",1],["Stays about the same","normal",1],["Shines on the T-zone","combo",1],["Shines all over","oily",1]] },
        { q:"Your pores are…", o:[["Almost invisible","dry",1],["Visible mainly on the nose","combo",1],["Enlarged all over the face","oily",2],["Barely visible","normal",1]] },
        { q:"When you try a new product…", o:[["No reaction","none",0],["Sometimes a little redness","sens",1],["Often redness, stinging or itching","sens",3]] },
        { q:"Breakouts, for you, are…", o:[["Rare","none",0],["Occasional (period, stress)","combo",1],["Frequent","oily",1]] }
      ],
      concernsQ:"What would you like to improve? (several choices)",
      concerns:{ spots:"Dark spots", acne:"Acne", wrinkles:"Wrinkles", dull:"Dull / dehydrated skin", eyes:"Dark circles", pores:"Pores", redness:"Redness" },
      types:{ dry:"Dry skin", normal:"Normal skin", combo:"Combination skin", oily:"Oily skin" },
      typeDesc:{ dry:"It lacks lipids: it feels tight, can flake and shows fine lines quickly. It loves rich textures and ceramides.",
                 normal:"Balanced, neither too oily nor too dry. The goal: protect it and keep its glow.",
                 combo:"Oilier T-zone, normal to dry cheeks. Hydrate without weighing it down.",
                 oily:"It produces more sebum: shine, visible pores, prone to blemishes. It loves light textures." },
      sens:"& sensitive", sensNote:"Sensitive skin: introduce one new product at a time and patch-test on the neck 48 h before.",
      next:"Next", back:"← Back", see:"See my result ✨", redo:"Retake the test", step:"Question",
      seeRoutine:"See my routine →", noProfile:"Take the skin test first to get a 100% personalised routine.", doTest:"Take the test",
      am:"Morning ☀️", pm:"Evening 🌙", boost:"Boost at the clinic", boostTxt:"To go further than the routine, Dr Hidour can offer you:",
      book:"Book", waTxt:"Hello Dr Hidour, based on my Skin Lab (", waTxt2:"), I'm interested in: ",
      ritualIntro:"Tick each step done today. Come back tomorrow to keep your streak 🔥",
      allDone:"Ritual complete! Your skin says thank you 🌸", progress:(a,b)=>`${a}/${b} steps`,
      streak:(n)=> n ? `<b>${n}</b> day${n>1?"s":""} in a row` : "Start your streak today",
      streakT:"My streak 🔥", week:["M","T","W","T","F","S","S"],
      uvT:"UV today · Mostaganem", uvLoading:"Loading the UV index…", uvFail:"SPF 50 every day, even when it's cloudy ☁️",
      uvLvl:[[2,"Low","SPF 30 is enough, but keep the habit."],[5,"Moderate","SPF 50 in the morning, a hat at noon."],[7,"High","SPF 50, reapply every 2 h outdoors."],[10,"Very high","Avoid the sun from 12 to 4 pm, SPF 50+ every 2 h."],[99,"Extreme","Stay in the shade, SPF 50+ and maximum protection."]],
      tipT:"Tip of the day",
      tips:["Apply your serum to slightly damp skin: it absorbs better.","Change your pillowcase twice a week if you have breakouts.","SPF goes on last in the morning, two fingers of product for the whole face.","Don't rub: pat your face dry with a clean towel.","Retinol and pregnancy don't mix: ask for advice.","Drink water, but skin hydration also needs a good cream.","Dark spots get darker in the sun: SPF is your best anti-spot.","Always remove your makeup at night, even after a long day.","A new product? Test it for 48 h on your neck before your face.","Apply eye cream by tapping with your ring finger.","Scrubs: once or twice a week maximum.","After Botox, avoid sport and the hammam for 24 h.","Laser is done on untanned skin: protect yourself before sessions.","Your routine works if you do it every day: consistency first."]
    }
  };
  const t = () => TX[L];

  /* ---------- Routine engine ---------- */
  // Chaque étape : id, libellé FR/AR, détail FR/AR
  const ENS = {"Nettoyant crème ou lait": "Cream or milk cleanser", "Sans savon, ne tiraille pas.": "Soap-free, no tightness.", "Gel nettoyant doux": "Gentle gel cleanser", "pH physiologique.": "Skin-friendly pH.", "Insistez sur la zone T.": "Focus on the T-zone.", "Gel moussant purifiant doux": "Gentle purifying foaming gel", "Sans sulfates agressifs.": "No harsh sulfates.", "Sérum vitamine C": "Vitamin C serum", "Anti-taches et éclat, antioxydant.": "Fades spots, adds glow, antioxidant.", "Sérum niacinamide": "Niacinamide serum", "Régule le sébum, resserre les pores, apaise.": "Controls oil, tightens pores, soothes.", "Sérum acide hyaluronique": "Hyaluronic acid serum", "Sur peau humide, pour repulper.": "On damp skin, to plump.", "Contour des yeux à la caféine": "Caffeine eye cream", "En tapotant, défatigue le regard.": "Tap it in to refresh tired eyes.", "Crème riche aux céramides": "Rich ceramide cream", "Répare la barrière cutanée.": "Repairs the skin barrier.", "Crème hydratante légère": "Light moisturiser", "Confort toute la journée.": "Comfort all day.", "Gel-crème hydratant": "Hydrating gel-cream", "Hydrate sans briller.": "Hydrates without shine.", "Fluide non comédogène": "Non-comedogenic fluid", "Léger, effet matifiant.": "Light, mattifying.", "SPF 50 fluide matifiant": "Mattifying SPF 50 fluid", "SPF 50": "SPF 50", "Teinté de préférence, à renouveler toutes les 2 h dehors.": "Tinted if possible, reapply every 2 h outdoors.", "Tous les jours, même à l'intérieur.": "Every day, even indoors.", "Démaquillage (huile ou baume)": "Makeup removal (oil or balm)", "Puis votre nettoyant du matin.": "Then your morning cleanser.", "Acide salicylique (BHA)": "Salicylic acid (BHA)", "1 à 2 soirs/semaine, peau sensible.": "1–2 evenings/week, sensitive skin.", "2 à 3 soirs/semaine.": "2–3 evenings/week.", "Acide azélaïque": "Azelaic acid", "Atténue les taches, doux pour les peaux réactives.": "Fades spots, gentle on reactive skin.", "Rétinol (débutez doucement)": "Retinol (start slowly)", "2 soirs/semaine au début. Pas pendant la grossesse.": "2 evenings/week at first. Not during pregnancy.", "Sérum apaisant (centella)": "Soothing serum (centella)", "Calme les rougeurs.": "Calms redness.", "Contour des yeux": "Eye cream", "Texture hydratante.": "Hydrating texture.", "Masque hydratant (2×/semaine)": "Hydrating mask (2×/week)", "Coup d'éclat express.": "Express glow boost."};
  const S = (id, fr, ar, dfr, dar) => ({ id, fr, ar, dfr, dar, en:ENS[fr] || fr, den:ENS[dfr] || dfr });
  function buildRoutine(p){
    const ty = p.type, c = new Set(p.concerns || []), sens = p.sensitive;
    const am = [], pm = [];
    const cleanser = {
      dry:S("clean","Nettoyant crème ou lait","غسول كريمي أو حليب","Sans savon, ne tiraille pas.","بدون صابون، لا يشد البشرة."),
      normal:S("clean","Gel nettoyant doux","جل غسول لطيف","pH physiologique.","درجة حموضة متوازنة."),
      combo:S("clean","Gel nettoyant doux","جل غسول لطيف","Insistez sur la zone T.","ركزي على المنطقة T."),
      oily:S("clean","Gel moussant purifiant doux","جل رغوي منقي لطيف","Sans sulfates agressifs.","بدون كبريتات قوية.")
    }[ty];
    am.push(cleanser);
    if (c.has("spots") || (!c.size)) am.push(S("serum","Sérum vitamine C","سيروم فيتامين C","Anti-taches et éclat, antioxydant.","ضد البقع ويمنح الإشراقة."));
    else if (c.has("acne") || c.has("pores") || c.has("redness")) am.push(S("serum","Sérum niacinamide","سيروم نياسيناميد","Régule le sébum, resserre les pores, apaise.","ينظم الدهون ويقلص المسام ويهدئ."));
    else am.push(S("serum","Sérum acide hyaluronique","سيروم حمض الهيالورونيك","Sur peau humide, pour repulper.","على بشرة رطبة لملئها."));
    if (c.has("eyes")) am.push(S("eye","Contour des yeux à la caféine","كريم محيط العين بالكافيين","En tapotant, défatigue le regard.","بالتربيت، يخفف تعب العينين."));
    const moist = {
      dry:S("moist","Crème riche aux céramides","كريم غني بالسيراميد","Répare la barrière cutanée.","يصلح حاجز البشرة."),
      normal:S("moist","Crème hydratante légère","كريم مرطب خفيف","Confort toute la journée.","راحة طوال اليوم."),
      combo:S("moist","Gel-crème hydratant","جل-كريم مرطب","Hydrate sans briller.","يرطب بدون لمعان."),
      oily:S("moist","Fluide non comédogène","مرطب سائل غير مسبب للحبوب","Léger, effet matifiant.","خفيف بلمسة مطفية.")
    }[ty];
    am.push(moist);
    am.push(S("spf", ty === "oily" || ty === "combo" ? "SPF 50 fluide matifiant" : "SPF 50", ty === "oily" || ty === "combo" ? "واقي شمس SPF 50 سائل مطفي" : "واقي شمس SPF 50",
      c.has("spots") ? "Teinté de préférence, à renouveler toutes les 2 h dehors." : "Tous les jours, même à l'intérieur.",
      c.has("spots") ? "يفضل الملون، جدديه كل ساعتين في الخارج." : "كل يوم حتى داخل المنزل."));

    pm.push(S("remove","Démaquillage (huile ou baume)","إزالة المكياج (زيت أو بلسم)","Puis votre nettoyant du matin.","ثم غسول الصباح."));
    if (c.has("acne")) pm.push(S("active","Acide salicylique (BHA)","حمض الساليسيليك BHA", sens ? "1 à 2 soirs/semaine, peau sensible." : "2 à 3 soirs/semaine.", sens ? "1 إلى 2 مساءً في الأسبوع." : "2 إلى 3 مساءً في الأسبوع."));
    else if (c.has("spots")) pm.push(S("active","Acide azélaïque","حمض الأزيليك","Atténue les taches, doux pour les peaux réactives.","يخفف البقع ولطيف على البشرة الحساسة."));
    else if (c.has("wrinkles")) pm.push(S("active","Rétinol (débutez doucement)","ريتينول (ابدئي تدريجياً)","2 soirs/semaine au début. Pas pendant la grossesse.","مساءين في الأسبوع في البداية. ليس أثناء الحمل."));
    else if (c.has("redness")) pm.push(S("active","Sérum apaisant (centella)","سيروم مهدئ (سنتيلا)","Calme les rougeurs.","يهدئ الاحمرار."));
    if (c.has("eyes")) pm.push(S("eye","Contour des yeux","كريم محيط العين","Texture hydratante.","قوام مرطب."));
    pm.push({ ...moist, id:"moist-pm" });
    if (c.has("dull") || ty === "dry") pm.push(S("mask","Masque hydratant (2×/semaine)","قناع مرطب (مرتين في الأسبوع)","Coup d'éclat express.","إشراقة سريعة."));

    const boost = new Set();
    if (c.has("spots")) { boost.add("consult"); boost.add("prp"); }
    if (c.has("acne") || c.has("redness")) boost.add("consult");
    if (c.has("wrinkles")) boost.add("botox");
    if (c.has("dull") || ty === "dry") boost.add("hydra");
    if (c.has("eyes")) boost.add("filler");
    if (c.has("pores")) boost.add("prp");
    if (!boost.size) boost.add("hydra");
    return { am, pm, boost:[...boost].slice(0, 3) };
  }
  const DEFAULT_PROFILE = { type:"normal", sensitive:false, concerns:[], isDefault:true };

  /* ---------- Rendering ---------- */
  const panel = $("#labPanel");
  let qi = 0, scores = {}, picks = [];

  function profileLabel(p){ return `${t().types[p.type]}${p.sensitive ? " " + t().sens : ""}`; }

  function renderTest(){
    const Q = t().q;
    if (qi < Q.length){
      const q = Q[qi];
      panel.innerHTML = `<div class="lab-q">
        <div class="lab-q__dots">${Q.map((_, i) => `<i class="${i < qi ? "done" : i === qi ? "now" : ""}"></i>`).join("")}<i class="${qi === Q.length ? "now" : ""}"></i></div>
        <span class="q__step">${t().step} ${qi + 1} / ${Q.length + 1}</span>
        <h3>${q.q}</h3>
        <div class="lab-q__opts">${q.o.map((o, i) => `<button class="pill" data-i="${i}">${o[0]}</button>`).join("")}</div>
        ${qi ? `<button class="q__back">${t().back}</button>` : ""}</div>`;
      $$(".pill", panel).forEach(b => b.addEventListener("click", () => {
        const [, k, v] = q.o[+b.dataset.i];
        picks[qi] = [k, v]; qi++; renderTest();
      }));
      $(".q__back", panel)?.addEventListener("click", () => { qi--; renderTest(); });
      return;
    }
    // dernière étape : préoccupations
    const chosen = new Set(getJSON("lilyan-skin-draft", []));
    panel.innerHTML = `<div class="lab-q">
      <div class="lab-q__dots">${Q.map(() => `<i class="done"></i>`).join("")}<i class="now"></i></div>
      <span class="q__step">${t().step} ${Q.length + 1} / ${Q.length + 1}</span>
      <h3>${t().concernsQ}</h3>
      <div class="lab-q__opts">${Object.entries(t().concerns).map(([k, v]) => `<button class="pill toggle ${chosen.has(k) ? "on" : ""}" data-k="${k}">${v}</button>`).join("")}</div>
      <div class="lab-q__end"><button class="q__back">${t().back}</button><button class="btn btn--glow" id="labSee">${t().see}</button></div></div>`;
    $$(".toggle", panel).forEach(b => b.addEventListener("click", () => {
      b.classList.toggle("on");
      setJSON("lilyan-skin-draft", $$(".toggle.on", panel).map(x => x.dataset.k));
    }));
    $(".q__back", panel).addEventListener("click", () => { qi--; renderTest(); });
    $("#labSee").addEventListener("click", () => {
      scores = { dry:0, normal:0, combo:0, oily:0, sens:0 };
      picks.forEach(([k, v]) => { if (k in scores) scores[k] += v; });
      const type = ["dry","normal","combo","oily"].sort((a, b) => scores[b] - scores[a])[0];
      const profile = { type, sensitive:scores.sens >= 3, concerns:$$(".toggle.on", panel).map(x => x.dataset.k), date:dayKey() };
      setJSON("lilyan-skin", profile);
      renderResult(profile, true);
      renderToday();
    });
  }

  function renderResult(p, fresh){
    panel.innerHTML = `<div class="lab-res ${fresh ? "pop" : ""}">
      <div class="lab-res__badge t-${p.type}"><span>${{ dry:"🏜️", normal:"🌿", combo:"🌗", oily:"💧" }[p.type]}</span></div>
      <div>
        <h3>${profileLabel(p)}</h3>
        <p>${t().typeDesc[p.type]}</p>
        ${p.sensitive ? `<p class="lab-note">⚠️ ${t().sensNote}</p>` : ""}
        ${p.concerns.length ? `<div class="result__tags left">${p.concerns.map(k => `<span>${t().concerns[k]}</span>`).join("")}</div>` : ""}
        <div class="lab-res__act"><button class="btn btn--glow" data-go="routine">${t().seeRoutine}</button><button class="btn btn--ghost" id="labRedo">${t().redo}</button></div>
      </div></div>`;
    $("[data-go]", panel).addEventListener("click", () => setTab("routine"));
    $("#labRedo").addEventListener("click", () => { qi = 0; picks = []; renderTest(); });
  }

  function renderRoutine(){
    const saved = getJSON("lilyan-skin", null);
    if (!saved){
      panel.innerHTML = `<div class="lab-empty"><span>🧪</span><p>${t().noProfile}</p><button class="btn btn--glow" data-go="test">${t().doTest}</button></div>`;
      $("[data-go]", panel).addEventListener("click", () => setTab("test"));
      return;
    }
    const r = buildRoutine(saved);
    const col = (title, steps) => `<div class="rcol"><h4>${title}</h4><ol>${steps.map((s, i) => `
      <li style="animation-delay:${i * 70}ms"><span class="rcol__n">${i + 1}</span><div><b>${s[L]}</b><small>${s["d" + L]}</small></div></li>`).join("")}</ol></div>`;
    panel.innerHTML = `<div class="routine">
      <p class="routine__for">${profileLabel(saved)}${saved.concerns.length ? " · " + saved.concerns.map(k => t().concerns[k]).join(", ") : ""}</p>
      <div class="routine__cols">${col(t().am, r.am)}${col(t().pm, r.pm)}</div>
      ${saved.sensitive ? `<p class="lab-note">⚠️ ${t().sensNote}</p>` : ""}
      <div class="boost"><h4>💎 ${t().boost}</h4><p>${t().boostTxt}</p>
        <div class="boost__row">${r.boost.map(id => `<a class="tcard" target="_blank" rel="noopener" href="${wa(t().waTxt + profileLabel(saved) + t().waTxt2 + C[id][L])}">
          <span class="tcard__i">${C[id].i}</span><span class="tcard__t"><b>${C[id][L]}</b><small>${C[id]["d" + L]}</small></span><span class="tcard__go">${t().book} →</span></a>`).join("")}</div>
      </div></div>`;
  }

  /* ---------- Rituel du jour ---------- */
  function ritualSteps(){
    const p = getJSON("lilyan-skin", null) || DEFAULT_PROFILE;
    const r = buildRoutine(p);
    return [...r.am.map(s => ({ ...s, key:"am-" + s.id, part:"am" })), ...r.pm.map(s => ({ ...s, key:"pm-" + s.id, part:"pm" }))];
  }
  const doneToday = () => new Set(getJSON("lilyan-ritual-" + dayKey(), []));
  // un jour compte dans la série si au moins la moitié des étapes sont cochées
  function dayCounts(key){ const n = getJSON("lilyan-ritual-" + key, []).length; return n >= Math.ceil(ritualSteps().length / 2); }
  function streakCount(){
    let n = 0, d = new Date();
    if (!dayCounts(dayKey(d))) d = new Date(d.getTime() - DAY);   // aujourd'hui pas encore fait : on part d'hier
    while (dayCounts(dayKey(d)) && n < 365){ n++; d = new Date(d.getTime() - DAY); }
    return n;
  }

  function renderRitual(){
    const steps = ritualSteps(), done = doneToday();
    const hasProfile = !!getJSON("lilyan-skin", null);
    const part = (p, title) => `<div class="rcol"><h4>${title}</h4>${steps.filter(s => s.part === p).map(s => `
      <label class="check ${done.has(s.key) ? "on" : ""}"><input type="checkbox" data-k="${s.key}" ${done.has(s.key) ? "checked" : ""}><span class="check__box"></span><span>${s[L]}</span></label>`).join("")}</div>`;
    panel.innerHTML = `<div class="ritual">
      <div class="ritual__top"><p>${t().ritualIntro}</p><div class="ring" style="--p:${done.size / steps.length}"><span>${t().progress(done.size, steps.length)}</span></div></div>
      ${!hasProfile ? `<p class="lab-note">🧪 ${t().noProfile} <button class="linkish" data-go="test">${t().doTest} →</button></p>` : ""}
      <div class="routine__cols">${part("am", t().am)}${part("pm", t().pm)}</div>
      <p class="ritual__done ${done.size === steps.length ? "show" : ""}">${t().allDone}</p></div>`;
    $("[data-go]", panel)?.addEventListener("click", () => setTab("test"));
    $$("input", panel).forEach(cb => cb.addEventListener("change", () => {
      const set = doneToday();
      cb.checked ? set.add(cb.dataset.k) : set.delete(cb.dataset.k);
      setJSON("lilyan-ritual-" + dayKey(), [...set]);
      const wasDone = $(".ritual__done", panel).classList.contains("show");
      renderRitual(); renderStreak();
      if (set.size === steps.length && !wasDone) burst();
    }));
  }

  function burst(){
    const host = $(".lab");
    for (let i = 0; i < 28; i++){
      const p = document.createElement("i"); p.className = "confetti";
      p.style.left = 50 + (Math.random() - .5) * 30 + "%";
      p.style.setProperty("--x", (Math.random() - .5) * 600 + "px");
      p.style.setProperty("--y", -(150 + Math.random() * 260) + "px");
      p.style.setProperty("--r", Math.random() * 720 + "deg");
      p.style.background = ["#c98b7d","#b8935a","#f1d2c5","#6e2f45","#7a8b6a"][i % 5];
      host.appendChild(p); setTimeout(() => p.remove(), 1600);
    }
  }

  /* ---------- Cartes « aujourd'hui » ---------- */
  function renderStreak(){
    const el = $("#streakCard"), n = streakCount();
    const today = new Date(); const dow = (today.getDay() + 6) % 7;   // lundi = 0
    const dots = t().week.map((w, i) => {
      const d = new Date(today.getTime() - (dow - i) * DAY);
      const cls = i > dow ? "future" : dayCounts(dayKey(d)) ? "on" : i === dow ? "today" : "";
      return `<span class="${cls}"><i></i>${w}</span>`;
    }).join("");
    el.innerHTML = `<small>${t().streakT}</small><p class="streak__n">${t().streak(n)}</p><div class="week">${dots}</div>
      <button class="linkish" data-go="ritual">${({ ar:"← روتين اليوم", en:"Tick my ritual →" })[L] || "Cocher mon rituel →"}</button>`;
    $("[data-go]", el).addEventListener("click", () => { setTab("ritual"); $(".lab").scrollIntoView({ behavior:"smooth", block:"start" }); });
  }

  function renderTip(){
    const doy = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / DAY);
    const tips = t().tips;
    $("#tipCard").innerHTML = `<small>${t().tipT} · ${new Date().toLocaleDateString(({ ar:"ar-DZ", en:"en-GB" })[L] || "fr-FR", { weekday:"long", day:"numeric", month:"long" })}</small>
      <p class="tip__txt">💡 ${tips[doy % tips.length]}</p>`;
  }

  let uv = null, uvState = "loading";
  function renderUV(){
    const el = $("#uvCard");
    if (uvState === "loading"){ el.innerHTML = `<small>${t().uvT}</small><p class="uv__adv">${t().uvLoading}</p>`; return; }
    if (uvState === "fail"){ el.innerHTML = `<small>${t().uvT}</small><div class="uv__row"><span class="uv__sun">☀️</span><p class="uv__adv">${t().uvFail}</p></div>`; return; }
    const [, label, adv] = t().uvLvl.find(([max]) => uv <= max);
    const pct = Math.min(uv / 11, 1);
    el.innerHTML = `<small>${t().uvT}</small>
      <div class="uv__row"><span class="uv__val" style="--p:${pct}"><b>${Math.round(uv)}</b></span><div><b class="uv__lbl">${label}</b><p class="uv__adv">${adv}</p></div></div>`;
  }
  async function loadUV(){
    // Open-Meteo : API publique sans clé ; on n'envoie que les coordonnées de Mostaganem.
    const cacheKey = "lilyan-uv-" + dayKey();
    const cached = store.get(cacheKey);
    if (cached){ uv = +cached; uvState = "ok"; return renderUV(); }
    try {
      const r = await fetch("https://api.open-meteo.com/v1/forecast?latitude=35.93&longitude=0.09&daily=uv_index_max&timezone=Africa%2FAlgiers&forecast_days=1");
      const j = await r.json();
      uv = j?.daily?.uv_index_max?.[0];
      if (typeof uv !== "number") throw new Error("no uv");
      store.set(cacheKey, String(uv)); uvState = "ok";
    } catch { uvState = "fail"; }
    renderUV();
  }

  function renderToday(){ renderUV(); renderTip(); renderStreak(); }

  /* ---------- Tabs ---------- */
  const tabs = $("#labTabs"), ink = $(".lab__ink");
  function moveInk(){
    const b = $(`[data-tab="${tab}"]`, tabs);
    ink.style.width = b.offsetWidth + "px";
    ink.style.transform = `translateX(${b.offsetLeft}px)`;
  }
  function setTab(name){
    tab = name;
    $$("[data-tab]", tabs).forEach(b => { b.classList.toggle("on", b.dataset.tab === name); b.setAttribute("aria-selected", b.dataset.tab === name); });
    moveInk();
    if (name === "test"){
      const saved = getJSON("lilyan-skin", null);
      saved && qi === 0 && !picks.length ? renderResult(saved, false) : renderTest();
    }
    if (name === "routine") renderRoutine();
    if (name === "ritual") renderRitual();
    panel.classList.remove("swap"); void panel.offsetWidth; panel.classList.add("swap");
  }
  $$("[data-tab]", tabs).forEach(b => b.addEventListener("click", () => setTab(b.dataset.tab)));
  window.addEventListener("resize", moveInk);

  document.addEventListener("lilyan:lang", e => { L = e.detail; setTab(tab); renderToday(); requestAnimationFrame(moveInk); });

  setTab(getJSON("lilyan-skin", null) ? "ritual" : "test");   // une patiente qui revient arrive direct sur son rituel
  renderToday(); loadUV();
  requestAnimationFrame(moveInk);
  document.fonts?.ready.then(moveInk);
})();
