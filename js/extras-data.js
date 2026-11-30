/* =========================================================
   Données des nouvelles rubriques (FR / AR)
   - FICHES : fiche détaillée de chaque soin + suivi post-soin
   - BEFORE_AFTER : galerie avant/après (mettre de vraies photos
     dans img/avant-apres/ et renseigner before/after)
   - JOURNAL : articles du blog
   Informations indicatives : le médecin les valide/adapte.
   ========================================================= */
window.FICHES = {
  botox:{
    fr:{ name:"Botox", tag:"Rides d'expression", what:"La toxine botulique détend les muscles responsables des rides d'expression (front, ride du lion, pattes d'oie) pour un visage reposé, sans figer l'expression.",
      facts:{ dur:"10–15 min", anesth:"Aucune (aiguille très fine)", down:"Aucune", onset:"3 à 10 jours", last:"4 à 6 mois", sessions:"1 + contrôle à J14" },
      ideal:["Rides du front","Ride du lion","Pattes d'oie","Prévention des rides"],
      before:["Évitez aspirine et anti-inflammatoires 3 jours avant (sauf avis médical)","Venez sans maquillage"],
      contra:["Grossesse et allaitement","Certaines maladies neuromusculaires","Infection sur la zone"] },
    ar:{ name:"بوتوكس", tag:"تجاعيد التعابير", what:"يرخي البوتوكس العضلات المسؤولة عن تجاعيد التعابير (الجبهة، بين الحاجبين، حول العين) لوجه مرتاح دون تجميد التعابير.",
      facts:{ dur:"10–15 د", anesth:"لا يوجد (إبرة رفيعة جداً)", down:"لا توجد", onset:"3 إلى 10 أيام", last:"4 إلى 6 أشهر", sessions:"1 + مراقبة بعد 14 يوماً" },
      ideal:["تجاعيد الجبهة","بين الحاجبين","حول العين","الوقاية من التجاعيد"],
      before:["تجنبي الأسبرين ومضادات الالتهاب 3 أيام قبل (إلا بنصيحة طبية)","تعالي بدون مكياج"],
      contra:["الحمل والرضاعة","بعض الأمراض العصبية العضلية","التهاب في المنطقة"] },
    care:[
      { d:0, fr:["Restez droite 4 h, ne vous allongez pas","Ne massez pas et ne touchez pas les zones","Pas de sport ni de casquette serrée aujourd'hui"], ar:["ابقي مستقيمة 4 ساعات ولا تستلقي","لا تدلكي ولا تلمسي المناطق","لا رياضة ولا قبعة ضيقة اليوم"] },
      { d:1, fr:["Pas de hammam, sauna ni bain très chaud pendant 48 h","Maquillage autorisé"], ar:["لا حمام ولا ساونا ولا ماء ساخن جداً لمدة 48 ساعة","المكياج مسموح"] },
      { d:3, fr:["L'effet commence à apparaître","Gardez votre routine habituelle + SPF"], ar:["يبدأ التأثير بالظهور","حافظي على روتينك المعتاد + واقي الشمس"] },
      { d:14, fr:["Résultat complet : rendez-vous de contrôle si besoin d'une retouche"], ar:["النتيجة كاملة: موعد مراقبة إذا احتجتِ لتعديل"] } ],
    alert:{ fr:"Paupière qui tombe, gêne pour avaler ou respirer : contactez immédiatement le cabinet ou les urgences.", ar:"تدلي الجفن أو صعوبة في البلع أو التنفس: اتصلي فوراً بالعيادة أو بالاستعجالات." },
    next:120
  },
  filler:{
    fr:{ name:"Filler (acide hyaluronique)", tag:"Volume & contours", what:"Gel d'acide hyaluronique, une molécule naturellement présente dans la peau, injecté pour redonner volume, hydratation et définition.",
      facts:{ dur:"20–45 min", anesth:"Crème anesthésiante + lidocaïne dans le produit", down:"Gonflement 24–72 h possible", onset:"Immédiat", last:"6 à 18 mois", sessions:"1 + contrôle à J14" },
      ideal:["Lèvres","Pommettes","Cernes creux","Menton","Ovale du visage"],
      before:["Évitez aspirine et alcool 48 h avant","Pas de soin dentaire 2 semaines avant/après","Planifiez au moins 2 semaines avant un événement"],
      contra:["Grossesse et allaitement","Bouton de fièvre actif","Maladie auto-immune non stabilisée"] },
    ar:{ name:"فيلر (حمض الهيالورونيك)", tag:"الحجم والملامح", what:"جل من حمض الهيالورونيك، مادة موجودة طبيعياً في البشرة، يُحقن لإعادة الحجم والترطيب والتحديد.",
      facts:{ dur:"20–45 د", anesth:"كريم مخدر + ليدوكائين في المنتج", down:"انتفاخ ممكن 24–72 ساعة", onset:"فوري", last:"6 إلى 18 شهراً", sessions:"1 + مراقبة بعد 14 يوماً" },
      ideal:["الشفاه","الوجنتان","الهالات الغائرة","الذقن","خط الفك"],
      before:["تجنبي الأسبرين والكحول 48 ساعة قبل","لا علاج أسنان أسبوعين قبل/بعد","خططي قبل المناسبة بأسبوعين على الأقل"],
      contra:["الحمل والرضاعة","حبة حمى نشطة","مرض مناعي غير مستقر"] },
    care:[
      { d:0, fr:["Froid (glace dans un linge) 10 min si gonflement","Pas de maquillage pendant 12 h","Pas de sport aujourd'hui"], ar:["ثلج ملفوف في قماش 10 دقائق إذا انتفخت المنطقة","لا مكياج لمدة 12 ساعة","لا رياضة اليوم"] },
      { d:1, fr:["Gonflement ou petit bleu : c'est normal","Évitez hammam, sauna et soleil intense 48 h","Dormez sur le dos, tête surélevée"], ar:["انتفاخ أو كدمة صغيرة: هذا طبيعي","تجنبي الحمام والساونا والشمس القوية 48 ساعة","نامي على ظهرك مع رفع الرأس"] },
      { d:3, fr:["Le gonflement diminue, le résultat se dessine","Pas de massage du visage pendant 1 semaine"], ar:["ينقص الانتفاخ وتظهر النتيجة","لا تدليك للوجه لمدة أسبوع"] },
      { d:14, fr:["Résultat définitif : contrôle avec le Dr Hidour"], ar:["النتيجة النهائية: مراقبة مع الدكتورة هيدور"] } ],
    alert:{ fr:"Douleur intense, peau qui blanchit ou devient violacée, troubles de la vision : appelez le cabinet IMMÉDIATEMENT.", ar:"ألم شديد، بشرة تبيض أو تصبح بنفسجية، اضطراب في الرؤية: اتصلي بالعيادة فوراً." },
    next:270
  },
  fullface:{
    fr:{ name:"Full face 🇹🇷", tag:"Harmonisation globale", what:"Une approche globale qui combine plusieurs techniques (fillers, Botox…) en un plan unique pour équilibrer tout le visage, inspirée des protocoles appris à Istanbul.",
      facts:{ dur:"45–90 min", anesth:"Crème anesthésiante", down:"24–72 h de gonflement possible", onset:"Immédiat, final à J14", last:"12 à 18 mois", sessions:"1 à 2 + contrôle" },
      ideal:["Visage fatigué","Perte de volume","Profil à harmoniser","Ovale relâché"],
      before:["Consultation préalable obligatoire","Pas d'aspirine 3 jours avant","Prévoir 2 semaines avant un événement"],
      contra:["Grossesse et allaitement","Infection ou bouton de fièvre actif"] },
    ar:{ name:"Full face 🇹🇷", tag:"تنسيق شامل", what:"مقاربة شاملة تجمع عدة تقنيات (فيلر، بوتوكس…) في خطة واحدة لتوازن الوجه كاملاً، مستوحاة من بروتوكولات إسطنبول.",
      facts:{ dur:"45–90 د", anesth:"كريم مخدر", down:"انتفاخ ممكن 24–72 ساعة", onset:"فوري، نهائي بعد 14 يوماً", last:"12 إلى 18 شهراً", sessions:"1 إلى 2 + مراقبة" },
      ideal:["وجه متعب","فقدان الحجم","تنسيق الملامح","ترهل خط الفك"],
      before:["استشارة مسبقة إجبارية","لا أسبرين 3 أيام قبل","خططي قبل المناسبة بأسبوعين"],
      contra:["الحمل والرضاعة","التهاب أو حبة حمى نشطة"] },
    care:null, careFrom:"filler", alertFrom:"filler", next:365
  },
  prp:{
    fr:{ name:"PRP", tag:"Régénération", what:"On prélève un peu de votre sang, on le centrifuge pour concentrer les plaquettes, puis on réinjecte ce plasma riche en facteurs de croissance dans la peau ou le cuir chevelu.",
      facts:{ dur:"30–45 min", anesth:"Crème anesthésiante", down:"Rougeurs 24 h", onset:"2 à 4 semaines", last:"Entretien 1 à 2 fois/an", sessions:"Cure de 3 à 4, espacées d'1 mois" },
      ideal:["Éclat du teint","Cicatrices d'acné","Cernes","Chute de cheveux"],
      before:["Buvez beaucoup d'eau la veille","Mangez normalement le jour J","Évitez les anti-inflammatoires 1 semaine avant"],
      contra:["Troubles de la coagulation","Anémie importante","Infection ou cancer en cours"] },
    ar:{ name:"PRP", tag:"تجديد", what:"نأخذ قليلاً من دمك، ونفصله لتركيز الصفائح، ثم نعيد حقن البلازما الغنية بعوامل النمو في البشرة أو فروة الرأس.",
      facts:{ dur:"30–45 د", anesth:"كريم مخدر", down:"احمرار 24 ساعة", onset:"2 إلى 4 أسابيع", last:"صيانة مرة إلى مرتين في السنة", sessions:"3 إلى 4 جلسات بفاصل شهر" },
      ideal:["إشراقة البشرة","آثار حب الشباب","الهالات","تساقط الشعر"],
      before:["اشربي الكثير من الماء في اليوم السابق","كلي بشكل عادي يوم الجلسة","تجنبي مضادات الالتهاب أسبوعاً قبل"],
      contra:["اضطرابات تخثر الدم","فقر دم حاد","التهاب أو سرطان"] },
    care:[
      { d:0, fr:["Ne lavez pas la zone pendant 6 h","Pas de maquillage pendant 12 h","Petites rougeurs : normal"], ar:["لا تغسلي المنطقة لمدة 6 ساعات","لا مكياج لمدة 12 ساعة","احمرار خفيف: طبيعي"] },
      { d:1, fr:["Nettoyant doux et crème hydratante uniquement","Pas de hammam ni de sport intense 48 h","SPF 50 obligatoire"], ar:["غسول لطيف وكريم مرطب فقط","لا حمام ولا رياضة قوية 48 ساعة","واقي الشمس SPF 50 ضروري"] },
      { d:3, fr:["Reprise de votre routine (sans acides ni rétinol pendant 1 semaine)"], ar:["عودي لروتينك (بدون أحماض أو ريتينول لمدة أسبوع)"] },
      { d:28, fr:["C'est le moment de votre séance suivante"], ar:["حان وقت الجلسة التالية"] } ],
    alert:{ fr:"Rougeur qui s'étend, chaleur, fièvre : contactez le cabinet.", ar:"احمرار يتوسع، سخونة، حمى: اتصلي بالعيادة." },
    next:28
  },
  laser:{
    fr:{ name:"Épilation laser", tag:"Visage & corps", what:"Le laser cible le pigment du poil et détruit progressivement le follicule. Résultat durable après plusieurs séances.",
      facts:{ dur:"5–45 min selon la zone", anesth:"Non nécessaire (sensation d'élastique)", down:"Rougeurs quelques heures", onset:"Les poils tombent en 10–14 jours", last:"Durable", sessions:"6 à 8, toutes les 4–8 semaines" },
      ideal:["Lèvre supérieure & menton","Aisselles","Maillot","Jambes & bras"],
      before:["Rasez la zone la veille (pas de cire ni de fil 4 semaines avant)","Pas de bronzage ni d'autobronzant 2 semaines avant","Pas de crème le jour J"],
      contra:["Grossesse","Peau bronzée","Certains médicaments photosensibilisants","Lésion ou infection sur la zone"] },
    ar:{ name:"إزالة الشعر بالليزر", tag:"الوجه والجسم", what:"يستهدف الليزر صبغة الشعرة ويدمر البصيلة تدريجياً. نتيجة دائمة بعد عدة جلسات.",
      facts:{ dur:"5–45 د حسب المنطقة", anesth:"غير ضروري (إحساس كضربة مطاط)", down:"احمرار لبضع ساعات", onset:"يسقط الشعر خلال 10–14 يوماً", last:"دائم", sessions:"6 إلى 8، كل 4–8 أسابيع" },
      ideal:["الشارب والذقن","الإبط","البيكيني","الساقان والذراعان"],
      before:["احلقي المنطقة في اليوم السابق (لا حلاوة ولا خيط 4 أسابيع قبل)","لا تسمير لمدة أسبوعين قبل","لا كريم يوم الجلسة"],
      contra:["الحمل","بشرة مسمرة","بعض الأدوية المحسسة للضوء","جرح أو التهاب في المنطقة"] },
    care:[
      { d:0, fr:["Appliquez un gel apaisant (aloe vera)","Pas de soleil, pas de déodorant parfumé sur les aisselles aujourd'hui"], ar:["ضعي جلاً مهدئاً (ألوفيرا)","لا شمس ولا مزيل عرق معطر على الإبط اليوم"] },
      { d:1, fr:["SPF 50 sur les zones exposées pendant 2 semaines","Pas de hammam ni de gommage 48 h"], ar:["واقي الشمس SPF 50 على المناطق المكشوفة لمدة أسبوعين","لا حمام ولا تقشير 48 ساعة"] },
      { d:10, fr:["Les poils tombent : c'est normal, exfoliez doucement","Entre les séances : rasoir uniquement, jamais de cire ni de pince"], ar:["يتساقط الشعر: هذا طبيعي، قشري بلطف","بين الجلسات: الشفرة فقط، لا حلاوة ولا ملقط"] },
      { d:35, fr:["C'est le moment de votre séance suivante"], ar:["حان وقت الجلسة التالية"] } ],
    alert:{ fr:"Cloques, brûlure ou croûtes : contactez le cabinet.", ar:"فقاعات أو حرق أو قشور: اتصلي بالعيادة." },
    next:35
  },
  hydra:{
    fr:{ name:"Hydratation & éclat", tag:"Coup d'éclat", what:"Soins qui nettoient, hydratent en profondeur et réveillent le teint, pour une peau repulpée et lumineuse — même sans maquillage.",
      facts:{ dur:"30–60 min", anesth:"Aucune", down:"Aucune", onset:"Immédiat", last:"1 à 2 semaines, cumulatif", sessions:"1 par mois en entretien" },
      ideal:["Teint terne","Peau déshydratée","Avant un événement","Toutes les peaux"],
      before:["Pas de rétinol ni de gommage 48 h avant"],
      contra:["Lésion active ou poussée d'eczéma sur le visage"] },
    ar:{ name:"ترطيب وإشراقة", tag:"إشراقة سريعة", what:"علاجات تنظف وترطب بعمق وتنعش البشرة، لبشرة ممتلئة ومشرقة — حتى بدون مكياج.",
      facts:{ dur:"30–60 د", anesth:"لا يوجد", down:"لا توجد", onset:"فوري", last:"1 إلى 2 أسبوع، تراكمي", sessions:"مرة في الشهر للصيانة" },
      ideal:["بشرة باهتة","بشرة جافة","قبل مناسبة","كل أنواع البشرة"],
      before:["لا ريتينول ولا تقشير 48 ساعة قبل"],
      contra:["جرح نشط أو أكزيما على الوجه"] },
    care:[
      { d:0, fr:["Pas de maquillage pendant 6 h","Profitez de l'éclat ✨"], ar:["لا مكياج لمدة 6 ساعات","استمتعي بالإشراقة ✨"] },
      { d:1, fr:["SPF 50 et crème hydratante matin et soir"], ar:["واقي الشمس وكريم مرطب صباحاً ومساءً"] },
      { d:28, fr:["Séance d'entretien conseillée"], ar:["جلسة صيانة مستحسنة"] } ],
    alert:{ fr:"Réaction inhabituelle (rougeur forte, démangeaisons) : contactez le cabinet.", ar:"رد فعل غير عادي (احمرار قوي، حكة): اتصلي بالعيادة." },
    next:28
  }
};

window.BEFORE_AFTER = [
  // Pour une vraie photo : { t:"lips", before:"img/avant-apres/levres-avant.jpg", after:"img/avant-apres/levres-apres.jpg", fr:"…", ar:"…" }
  { t:"botox", fr:"Botox · rides du front", ar:"بوتوكس · تجاعيد الجبهة" },
  { t:"lips",  fr:"Filler · lèvres",        ar:"فيلر · الشفاه" },
  { t:"laser", fr:"Laser · aisselles",      ar:"ليزر · الإبط" }
];

window.JOURNAL = [
  { id:"botox-mythes", cat:{fr:"Botox",ar:"بوتوكس"}, min:3, emoji:"💉", tone:"#e9cfc0",
    fr:{ t:"Botox : 5 idées reçues à oublier", p:["« Le Botox fige le visage. » Faux : bien dosé, il détend seulement les muscles ciblés. Vous gardez vos expressions, en plus reposée.","« C'est dangereux. » La toxine botulique est utilisée en médecine depuis des décennies. Le vrai critère de sécurité : un médecin formé et un produit authentique.","« Une fois commencé, on ne peut plus arrêter. » Si vous arrêtez, les muscles reprennent simplement leur activité normale, sans effet rebond.","« C'est réservé aux plus de 40 ans. » Dès que les rides d'expression s'installent, une petite dose peut les prévenir.","« Ça fait très mal. » L'aiguille est très fine, la séance dure une dizaine de minutes."] },
    ar:{ t:"البوتوكس: 5 أفكار خاطئة", p:["« البوتوكس يجمد الوجه. » خطأ: بالجرعة المناسبة يرخي العضلات المستهدفة فقط وتحتفظين بتعابيرك.","« إنه خطير. » يُستعمل في الطب منذ عقود. معيار الأمان الحقيقي: طبيب مكوّن ومنتج أصلي.","« إذا بدأتِ لا يمكنك التوقف. » إذا توقفتِ، تعود العضلات لنشاطها العادي ببساطة.","« إنه لمن تجاوزن الأربعين فقط. » عندما تظهر خطوط التعابير، جرعة صغيرة تقي منها.","« مؤلم جداً. » الإبرة رفيعة جداً والجلسة حوالي عشر دقائق."] } },
  { id:"laser-soleil", cat:{fr:"Laser",ar:"ليزر"}, min:2, emoji:"☀️", tone:"#f4e1c4",
    fr:{ t:"Laser et soleil algérien : le bon calendrier", p:["Le laser cible le pigment : une peau bronzée augmente le risque de brûlure. L'idéal est donc de commencer à l'automne ou en hiver.","Entre les séances, protégez les zones traitées avec un SPF 50 et évitez la plage dans les deux semaines qui suivent une séance.","Vous voulez être prête pour l'été ? Commencez en octobre ou novembre : avec une séance toutes les 4 à 8 semaines, vous aurez fait l'essentiel avant juin."] },
    ar:{ t:"الليزر وشمس الجزائر: التوقيت الصحيح", p:["الليزر يستهدف الصبغة: البشرة المسمرة تزيد خطر الحرق. لذلك الأفضل البدء في الخريف أو الشتاء.","بين الجلسات احمي المناطق المعالجة بواقي SPF 50 وتجنبي البحر أسبوعين بعد كل جلسة.","تريدين أن تكوني جاهزة للصيف؟ ابدئي في أكتوبر أو نوفمبر: بجلسة كل 4 إلى 8 أسابيع ستنهين الأهم قبل جوان."] } },
  { id:"prp", cat:{fr:"PRP",ar:"PRP"}, min:2, emoji:"🩸", tone:"#f0c9c0",
    fr:{ t:"PRP : comment votre propre sang régénère votre peau", p:["Le PRP (plasma riche en plaquettes) utilise un petit prélèvement de votre sang, centrifugé pour concentrer les plaquettes et leurs facteurs de croissance.","Réinjecté dans la peau, il stimule la production de collagène : teint plus lumineux, texture affinée, cicatrices atténuées. Sur le cuir chevelu, il aide à densifier les cheveux.","Comme il vient de vous, le risque d'allergie est minime. Comptez une cure de 3 à 4 séances à un mois d'intervalle."] },
    ar:{ t:"PRP: كيف يجدد دمك بشرتك", p:["الـ PRP يستعمل عينة صغيرة من دمك تُفصل لتركيز الصفائح وعوامل النمو.","عند حقنه في البشرة يحفز إنتاج الكولاجين: إشراقة أكثر، ملمس أنعم وآثار أخف. وفي فروة الرأس يساعد على تكثيف الشعر.","بما أنه منك، خطر الحساسية ضئيل جداً. احسبي 3 إلى 4 جلسات بفاصل شهر."] } },
  { id:"ete-mostaganem", cat:{fr:"Routine",ar:"روتين"}, min:2, emoji:"🌊", tone:"#cfe0e3",
    fr:{ t:"Peau et climat méditerranéen : la routine anti-chaleur", p:["Soleil, humidité marine et chaleur : la peau produit plus de sébum mais se déshydrate quand même.","Le matin : gel nettoyant doux, sérum vitamine C, fluide hydratant léger et SPF 50 à renouveler toutes les 2 heures à la plage.","Le soir : démaquillage soigneux (SPF + sueur + sel), puis un hydratant apaisant. Une fois par semaine, un masque hydratant."] },
    ar:{ t:"البشرة والمناخ المتوسطي: روتين ضد الحرارة", p:["الشمس ورطوبة البحر والحرارة: تفرز البشرة دهوناً أكثر لكنها تجف رغم ذلك.","صباحاً: جل غسول لطيف، سيروم فيتامين C، مرطب خفيف وواقي SPF 50 يُجدد كل ساعتين على الشاطئ.","مساءً: إزالة جيدة للمكياج (واقي + عرق + ملح) ثم مرطب مهدئ. مرة في الأسبوع قناع مرطب."] } },
  { id:"mariee-timing", cat:{fr:"Mariée",ar:"العروس"}, min:2, emoji:"🤍", tone:"#efe4d8",
    fr:{ t:"Mariée : la règle des 6 mois", p:["Le secret d'une peau parfaite le jour J, c'est l'anticipation. Les soins ont besoin de temps pour donner leur plein résultat.","Laser : 6 mois avant. PRP et hydratation : 2 à 3 mois avant. Filler : 4 semaines avant. Botox : 3 semaines avant. Dernier soin éclat : 1 semaine avant.","Et surtout, ne testez rien de nouveau la dernière semaine ! Utilisez notre Programme Mariée pour obtenir votre calendrier."] },
    ar:{ t:"العروس: قاعدة الستة أشهر", p:["سر البشرة المثالية يوم الزفاف هو التحضير المسبق. العلاجات تحتاج وقتاً لتعطي نتيجتها الكاملة.","الليزر: قبل 6 أشهر. PRP والترطيب: قبل 2 إلى 3 أشهر. الفيلر: قبل 4 أسابيع. البوتوكس: قبل 3 أسابيع. الإشراقة الأخيرة: قبل أسبوع.","والأهم، لا تجربي أي شيء جديد في الأسبوع الأخير! استعملي برنامج العروس للحصول على رزنامتك."] } }
];
