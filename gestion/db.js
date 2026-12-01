// One data API for both modes: Supabase (shared, online) or demo (localStorage on this device).
const cfg = window.LILYAN_CONFIG || {};
// ?demo = try the app with sample data on this device only, no login (never touches Supabase).
export const demo = !cfg.url || !cfg.key || new URLSearchParams(location.search).has("demo");

// q = { eq:{col:val}, gte:[col,val], lt:[col,val], order:"col" }
let sb, api;

if (!demo) {
  sb = window.supabase.createClient(cfg.url, cfg.key);
  const run = async (p) => { const { data, error } = await p; if (error) throw error; return data; };
  api = {
    async list(table, q = {}) {
      let r = sb.from(table).select("*");
      for (const [c, v] of Object.entries(q.eq || {})) r = r.eq(c, v);
      if (q.gte) r = r.gte(...q.gte);
      if (q.lt) r = r.lt(...q.lt);
      if (q.order) r = r.order(q.order);
      return run(r);
    },
    insert: (table, row) => run(sb.from(table).insert(row).select().single()),
    update: (table, id, patch) => run(sb.from(table).update(patch).eq("id", id).select().single()),
    remove: (table, id) => run(sb.from(table).delete().eq("id", id)),
    async session() { return (await sb.auth.getSession()).data.session; },
    async signIn(email, password) {
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw error;
      // RLS hides staff rows from non-staff accounts: an empty result means "no access".
      const me = await run(sb.from("staff").select("user_id"));
      if (!me.length) { await sb.auth.signOut(); throw new Error("not_staff"); }
    },
    signOut: () => sb.auth.signOut(),
  };
} else {
  const KEY = "lilyan-gestion-demo";
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || seed(); } catch { return seed(); } };
  const save = (s) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
  const uid = () => crypto.randomUUID();
  let S = load();
  api = {
    async list(table, q = {}) {
      let rows = (S[table] || []).filter((r) =>
        Object.entries(q.eq || {}).every(([c, v]) => r[c] === v) &&
        (!q.gte || r[q.gte[0]] >= q.gte[1]) && (!q.lt || r[q.lt[0]] < q.lt[1]));
      if (q.order) rows = rows.slice().sort((a, b) => String(a[q.order]).localeCompare(String(b[q.order])));
      return rows.map((r) => ({ ...r }));
    },
    async insert(table, row) { const r = { id: uid(), created_at: new Date().toISOString(), ...row }; (S[table] ||= []).push(r); save(S); return { ...r }; },
    async update(table, id, patch) { const r = S[table].find((x) => x.id === id); Object.assign(r, patch); save(S); return { ...r }; },
    async remove(table, id) {
      S[table] = S[table].filter((x) => x.id !== id);
      if (table === "patients") S.appointments = S.appointments.filter((a) => a.patient_id !== id); // mirrors "on delete cascade"
      save(S);
    },
    session: async () => ({ demo: true }),
    signIn: async () => {}, signOut: async () => {},
    reset() { localStorage.removeItem(KEY); S = load(); },
  };
}

function seed() {
  const tr = [["Botox",20,25000],["Filler",45,35000],["Full face",90,90000],["PRP",45,15000],["Épilation laser",30,6000],["Soin hydratation",60,8000],["Consultation",20,2000]]
    .map(([name, duration_min, price]) => ({ id: crypto.randomUUID(), name, duration_min, price }));
  const p = [["Amina B.","0550112233"],["Sarah K.","0661223344"],["Lina M.","0770334455"]]
    .map(([full_name, phone]) => ({ id: crypto.randomUUID(), full_name, phone, notes: "", created_at: new Date().toISOString() }));
  const d = new Date(Date.now() + 3600e3).toISOString().slice(0, 10); // today in Algiers
  const at = (h) => new Date(`${d}T${h}:00+01:00`).toISOString();
  const appointments = [
    { id: crypto.randomUUID(), patient_id: p[0].id, treatment_id: tr[0].id, starts_at: at("10:00"), duration_min: 20, price: 25000, status: "came", notes: "" },
    { id: crypto.randomUUID(), patient_id: p[1].id, treatment_id: tr[4].id, starts_at: at("11:30"), duration_min: 30, price: 6000, status: "confirmed", notes: "" },
    { id: crypto.randomUUID(), patient_id: p[2].id, treatment_id: tr[1].id, starts_at: at("15:00"), duration_min: 45, price: 35000, status: "planned", notes: "" },
  ];
  const payments = [{ id: crypto.randomUUID(), patient_id: p[0].id, appointment_id: appointments[0].id, amount: 25000, method: "cash", is_deposit: false, paid_on: d, note: "" }];
  const expenses = [{ id: crypto.randomUUID(), label: "Produits Botox", category: "products", amount: 40000, spent_on: d, note: "" }];
  return { treatments: tr, patients: p, appointments, payments, expenses };
}

export const db = api;
