const T = {
  fr: {
    app: "Gestion du cabinet", login: "Connexion", email: "E-mail", password: "Mot de passe", signin: "Se connecter",
    bad_login: "E-mail ou mot de passe incorrect.", not_staff: "Ce compte n'a pas accès au cabinet.",
    demo: "Mode démo : les données restent sur cet appareil.", logout: "Se déconnecter",
    agenda: "Agenda", patients: "Patientes", money: "Caisse", settings: "Réglages",
    today: "Aujourd'hui", day: "Jour", week: "Semaine", new_appt: "Nouveau RDV", no_appt: "Aucun rendez-vous.",
    appts: "RDV", expected: "Prévu", patient: "Patiente", treatment: "Soin", date: "Date", time: "Heure",
    duration: "Durée (min)", price: "Prix (DA)", status: "Statut", notes: "Notes", save: "Enregistrer", cancel: "Annuler",
    delete: "Supprimer", confirm_delete: "Supprimer définitivement ?", edit: "Modifier",
    planned: "Prévu", confirmed: "Confirmé", came: "Venue", noshow: "Absente", cancelled: "Annulé",
    remind: "Rappel WhatsApp", call: "Appeler", cash_in: "Encaisser",
    overlap: "Attention : un autre RDV est déjà prévu à ce moment. Enregistrer quand même ?",
    new_patient_hint: "Nouvelle patiente ? Tapez son nom, elle sera créée.",
    search: "Rechercher (nom ou téléphone)", add_patient: "Nouvelle patiente", full_name: "Nom complet",
    phone: "Téléphone", birth: "Date de naissance", no_patient: "Aucune patiente.", history: "Rendez-vous",
    payments: "Paiements", billed: "Soins faits", paid: "Payé", balance: "Reste à payer",
    amount: "Montant (DA)", method: "Mode", cash: "Espèces", card: "Carte", ccp: "CCP / BaridiMob",
    deposit: "Acompte", note: "Note", new_payment: "Paiement", new_expense: "Dépense",
    income: "Encaissé", expenses: "Dépenses", net: "Bénéfice", today_in: "Encaissé aujourd'hui",
    month_in: "Encaissé ce mois", label: "Libellé", category: "Catégorie",
    cat_products: "Produits", cat_rent: "Loyer", cat_salary: "Salaire", cat_bills: "Factures", cat_equipment: "Matériel", cat_other: "Autre",
    export: "Exporter (CSV)", nothing: "Rien pour cette période.", treatments: "Soins & tarifs", add_treatment: "Ajouter un soin",
    name: "Nom", language: "Langue", reset_demo: "Effacer les données démo", required: "Champ obligatoire",
    remind_msg: (n, d, t) => `Bonjour ${n}, nous vous rappelons votre rendez-vous au Cabinet Dermo Lilyan le ${d} à ${t}. Merci de confirmer 🌸`,
    days: ["Dim","Lun","Mar","Mer","Jeu","Ven","Sam"], by_day: "Encaissé par jour", all: "Tout",
    offline: "Pas de connexion : réessayez.", error: "Erreur",
  },
  ar: {
    app: "تسيير العيادة", login: "تسجيل الدخول", email: "البريد الإلكتروني", password: "كلمة السر", signin: "دخول",
    bad_login: "البريد أو كلمة السر غير صحيحة.", not_staff: "هذا الحساب ليس له حق الدخول.",
    demo: "وضع تجريبي: البيانات تبقى على هذا الجهاز.", logout: "خروج",
    agenda: "المواعيد", patients: "المريضات", money: "الصندوق", settings: "الإعدادات",
    today: "اليوم", day: "يوم", week: "أسبوع", new_appt: "موعد جديد", no_appt: "لا توجد مواعيد.",
    appts: "مواعيد", expected: "المتوقع", patient: "المريضة", treatment: "العلاج", date: "التاريخ", time: "الساعة",
    duration: "المدة (دقيقة)", price: "السعر (دج)", status: "الحالة", notes: "ملاحظات", save: "حفظ", cancel: "إلغاء",
    delete: "حذف", confirm_delete: "حذف نهائي؟", edit: "تعديل",
    planned: "مبرمج", confirmed: "مؤكد", came: "حضرت", noshow: "غائبة", cancelled: "ملغى",
    remind: "تذكير واتساب", call: "اتصال", cash_in: "تحصيل",
    overlap: "تنبيه: يوجد موعد آخر في نفس الوقت. حفظ على أي حال؟",
    new_patient_hint: "مريضة جديدة؟ اكتبي اسمها وسيتم إنشاؤها.",
    search: "بحث (الاسم أو الهاتف)", add_patient: "مريضة جديدة", full_name: "الاسم الكامل",
    phone: "الهاتف", birth: "تاريخ الميلاد", no_patient: "لا توجد مريضات.", history: "المواعيد",
    payments: "المدفوعات", billed: "العلاجات المنجزة", paid: "المدفوع", balance: "الباقي",
    amount: "المبلغ (دج)", method: "طريقة الدفع", cash: "نقدا", card: "بطاقة", ccp: "CCP / بريدي موب",
    deposit: "عربون", note: "ملاحظة", new_payment: "دفعة", new_expense: "مصروف",
    income: "المحصّل", expenses: "المصاريف", net: "الربح", today_in: "محصّل اليوم",
    month_in: "محصّل الشهر", label: "البيان", category: "الفئة",
    cat_products: "منتجات", cat_rent: "كراء", cat_salary: "أجور", cat_bills: "فواتير", cat_equipment: "معدات", cat_other: "أخرى",
    export: "تصدير (CSV)", nothing: "لا شيء في هذه الفترة.", treatments: "العلاجات والأسعار", add_treatment: "إضافة علاج",
    name: "الاسم", language: "اللغة", reset_demo: "مسح البيانات التجريبية", required: "خانة إجبارية",
    remind_msg: (n, d, t) => `مرحبا ${n}، نذكّرك بموعدك في عيادة ليليان يوم ${d} على الساعة ${t}. يرجى التأكيد 🌸`,
    days: ["أحد","إثنين","ثلاثاء","أربعاء","خميس","جمعة","سبت"], by_day: "المحصّل حسب اليوم", all: "الكل",
    offline: "لا يوجد اتصال: أعيدي المحاولة.", error: "خطأ",
  },
};

export let lang = (() => { try { return localStorage.getItem("lg-lang") === "ar" ? "ar" : "fr"; } catch { return "fr"; } })();
export const t = (k) => T[lang][k] ?? k;
export function setLang(l) {
  lang = l;
  try { localStorage.setItem("lg-lang", l); } catch {}
  document.documentElement.lang = l;
  document.documentElement.dir = l === "ar" ? "rtl" : "ltr";
}
setLang(lang);
