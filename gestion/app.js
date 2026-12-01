import { db, demo } from "./db.js?v=2";
import { t, lang, setLang } from "./i18n.js";

/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const view = $("#view");
const h = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const money = (n) => Number(n || 0).toLocaleString("fr-FR") + (lang === "ar" ? " دج" : " DA");
// Algeria is UTC+1 all year (no DST), so a fixed offset is exact.
const OFF = 3600e3;
const algDate = (iso) => new Date(new Date(iso).getTime() + OFF).toISOString().slice(0, 10);
const algTime = (iso) => new Date(new Date(iso).getTime() + OFF).toISOString().slice(11, 16);
const toISO = (d, tm = "00:00") => new Date(`${d}T${tm}:00+01:00`).toISOString();
const today = () => algDate(new Date().toISOString());
const addDays = (d, n) => { const x = new Date(d + "T12:00:00Z"); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const loc = () => (lang === "ar" ? "ar-DZ-u-nu-latn" : "fr-FR");
const fmtDay = (d, o = { weekday: "long", day: "numeric", month: "long" }) => new Date(d + "T12:00:00Z").toLocaleDateString(loc(), { ...o, timeZone: "UTC" });
const waNum = (p) => { const d = String(p || "").replace(/\D/g, ""); return d.startsWith("213") ? d : d.startsWith("0") ? "213" + d.slice(1) : d; };
const STATUSES = ["planned", "confirmed", "came", "noshow", "cancelled"];
const CATS = ["products", "rent", "salary", "bills", "equipment", "other"];
const METHODS = ["cash", "card", "ccp"];
const sum = (rows, k = "amount") => rows.reduce((s, r) => s + Number(r[k] || 0), 0);

const I = {
  plus: '<path d="M12 5v14M5 12h14"/>', wa: '<path d="M4 20l1.3-3.9A8 8 0 1 1 8 19.2z"/><path d="M9 9.5c.3 2 2.5 4.3 4.5 4.6l1-1.1 1.8.8"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  coin: '<circle cx="12" cy="12" r="8"/><path d="M12 8v8M9.5 10h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3h4"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>', prev: '<path d="M15 6l-6 6 6 6"/>', next: '<path d="M9 6l6 6-6 6"/>',
  cal: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  users: '<circle cx="9" cy="9" r="3.5"/><path d="M3 19c.8-3.5 3-5 6-5s5.2 1.5 6 5M16 5.5a3 3 0 0 1 0 6M18 14c1.6.6 2.6 2.2 3 5"/>',
  wallet: '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M16 14.5h2"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/>',
  dl: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
};
const icon = (n) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

function toast(msg) {
  const el = $("#toast"); el.textContent = msg; el.classList.add("on");
  clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("on"), 2600);
}
async function safe(fn) {
  try { return await fn(); }
  catch (e) { console.error(e); toast(navigator.onLine ? `${t("error")} : ${e.message || e}` : t("offline")); }
}

/* ---------- shared cache ---------- */
const C = { patients: [], treatments: [] };
async function refreshCache() {
  [C.patients, C.treatments] = await Promise.all([db.list("patients", { order: "full_name" }), db.list("treatments", { order: "name" })]);
}
const pById = (id) => C.patients.find((p) => p.id === id);
const trById = (id) => C.treatments.find((x) => x.id === id);
const pLabel = (p) => (p.phone ? `${p.full_name} · ${p.phone}` : p.full_name);

/* ---------- generic form dialog ---------- */
// fields: {name,label,type,value,options:[[v,label]],required,list,hint}
function form(title, fields, { onInput, canDelete } = {}) {
  const dlg = $("#dlg");
  dlg.innerHTML = `<form method="dialog" class="sheet">
    <header><h2>${h(title)}</h2></header>
    <div class="fields">${fields.map(field).join("")}</div>
    <footer>
      ${canDelete ? `<button type="button" class="btn btn--danger" data-del>${t("delete")}</button>` : ""}
      <span class="grow"></span>
      <button type="button" class="btn btn--ghost" data-x>${t("cancel")}</button>
      <button class="btn btn--main" value="ok">${t("save")}</button>
    </footer></form>`;
  const f = dlg.querySelector("form");
  const values = () => Object.fromEntries(fields.map((x) => {
    const el = f.elements[x.name];
    return [x.name, x.type === "checkbox" ? el.checked : x.type === "number" ? (el.value === "" ? null : Math.round(Number(el.value))) : el.value.trim()];
  }));
  if (onInput) f.addEventListener("input", (e) => onInput(e.target.name, values(), f.elements));
  dlg.showModal();
  return new Promise((res) => {
    f.querySelector("[data-x]").onclick = () => { dlg.close(); res(null); };
    f.querySelector("[data-del]")?.addEventListener("click", () => { if (confirm(t("confirm_delete"))) { dlg.close(); res("delete"); } });
    f.onsubmit = (e) => { e.preventDefault(); dlg.close(); res(values()); };
    dlg.oncancel = () => res(null);
  });
}
function field(x) {
  const v = x.value ?? "";
  const req = x.required ? "required" : "";
  let input;
  if (x.type === "select") input = `<select name="${x.name}" ${req}>${x.options.map(([ov, ol]) => `<option value="${h(ov)}" ${String(ov) === String(v) ? "selected" : ""}>${h(ol)}</option>`).join("")}</select>`;
  else if (x.type === "textarea") input = `<textarea name="${x.name}" rows="2">${h(v)}</textarea>`;
  else if (x.type === "checkbox") return `<label class="check"><input type="checkbox" name="${x.name}" ${v ? "checked" : ""}> ${h(x.label)}</label>`;
  else input = `<input name="${x.name}" type="${x.type || "text"}" value="${h(v)}" ${req} ${x.list ? `list="${x.list}" autocomplete="off"` : ""} ${x.type === "number" ? 'min="0" step="1" inputmode="numeric"' : ""}>`;
  return `<label class="fld ${x.wide ? "fld--wide" : ""}"><span>${h(x.label)}</span>${input}${x.hint ? `<small>${h(x.hint)}</small>` : ""}</label>`;
}
function patientList() {
  return `<datalist id="pl">${C.patients.map((p) => `<option value="${h(pLabel(p))}">`).join("")}</datalist>`;
}
function findPatient(txt) {
  const s = txt.trim().toLowerCase();
  return C.patients.find((p) => pLabel(p).toLowerCase() === s) || C.patients.filter((p) => p.full_name.toLowerCase() === s).at(0) || null;
}

/* ---------- appointments ---------- */
async function apptForm(a = null, preset = {}) {
  const p = a ? pById(a.patient_id) : preset.patient_id ? pById(preset.patient_id) : null;
  const tr = a ? trById(a.treatment_id) : C.treatments[0];
  document.body.insertAdjacentHTML("beforeend", patientList());
  const v = await form(a ? t("edit") : t("new_appt"), [
    { name: "patient", label: t("patient"), value: p ? pLabel(p) : "", required: true, list: "pl", wide: true, hint: a ? "" : t("new_patient_hint") },
    { name: "phone", label: t("phone"), type: "tel", value: p?.phone || "" },
    { name: "treatment_id", label: t("treatment"), type: "select", value: a?.treatment_id || tr?.id || "", options: [["", "—"], ...C.treatments.map((x) => [x.id, x.name])] },
    { name: "date", label: t("date"), type: "date", value: a ? algDate(a.starts_at) : preset.date || today(), required: true },
    { name: "time", label: t("time"), type: "time", value: a ? algTime(a.starts_at) : "10:00", required: true },
    { name: "duration_min", label: t("duration"), type: "number", value: a?.duration_min ?? tr?.duration_min ?? 30 },
    { name: "price", label: t("price"), type: "number", value: a?.price ?? tr?.price ?? 0 },
    { name: "status", label: t("status"), type: "select", value: a?.status || "planned", options: STATUSES.map((s) => [s, t(s)]) },
    { name: "notes", label: t("notes"), type: "textarea", value: a?.notes || "", wide: true },
  ], {
    canDelete: !!a,
    onInput(name, val, el) {
      if (name === "treatment_id") { const x = trById(val.treatment_id); if (x) { el.price.value = x.price; el.duration_min.value = x.duration_min; } }
      if (name === "patient") { const x = findPatient(val.patient); if (x) el.phone.value = x.phone || ""; }
    },
  });
  $("#pl")?.remove();
  if (!v) return false;
  return safe(async () => {
    if (v === "delete") { await db.remove("appointments", a.id); return true; }
    let pat = findPatient(v.patient);
    if (!pat) { pat = await db.insert("patients", { full_name: v.patient, phone: v.phone || null }); C.patients.push(pat); }
    else if (v.phone && v.phone !== pat.phone) Object.assign(pat, await db.update("patients", pat.id, { phone: v.phone }));
    const row = { patient_id: pat.id, treatment_id: v.treatment_id || null, starts_at: toISO(v.date, v.time),
      duration_min: v.duration_min || 30, price: v.price || 0, status: v.status, notes: v.notes || null };
    const start = new Date(row.starts_at).getTime(), end = start + row.duration_min * 60e3;
    const sameDay = await db.list("appointments", { gte: ["starts_at", toISO(v.date)], lt: ["starts_at", toISO(addDays(v.date, 1))] });
    const clash = sameDay.some((o) => o.id !== a?.id && o.status !== "cancelled" &&
      new Date(o.starts_at).getTime() < end && new Date(o.starts_at).getTime() + o.duration_min * 60e3 > start);
    if (clash && row.status !== "cancelled" && !confirm(t("overlap"))) return false;
    a ? await db.update("appointments", a.id, row) : await db.insert("appointments", row);
    return true;
  });
}

function apptCard(a, { showDate = false } = {}) {
  const p = pById(a.patient_id) || { full_name: "?" };
  const tr = trById(a.treatment_id);
  const d = algDate(a.starts_at), tm = algTime(a.starts_at);
  const msg = encodeURIComponent(t("remind_msg")(p.full_name.split(" ")[0], fmtDay(d), tm));
  return `<article class="appt s-${a.status}" data-id="${a.id}">
    <div class="appt__time"><b>${tm}</b><small>${showDate ? fmtDay(d, { day: "numeric", month: "short" }) : a.duration_min + " min"}</small></div>
    <div class="appt__body">
      <a href="#patient/${p.id}" class="appt__name">${h(p.full_name)}</a>
      <span>${h(tr?.name || "—")} · ${money(a.price)}</span>
      ${a.notes ? `<em>${h(a.notes)}</em>` : ""}
    </div>
    <select class="status" data-status aria-label="${t("status")}">${STATUSES.map((s) => `<option value="${s}" ${s === a.status ? "selected" : ""}>${t(s)}</option>`).join("")}</select>
    <div class="appt__acts">
      ${p.phone ? `<a class="ibtn" target="_blank" rel="noopener" href="https://wa.me/${waNum(p.phone)}?text=${msg}" title="${t("remind")}">${icon("wa")}</a>` : ""}
      <button class="ibtn" data-pay title="${t("cash_in")}">${icon("coin")}</button>
      <button class="ibtn" data-edit title="${t("edit")}">${icon("edit")}</button>
    </div></article>`;
}
function bindAppts(root, rows, rerender) {
  root.onclick = async (e) => {
    const card = e.target.closest(".appt"); if (!card) return;
    const a = rows.find((x) => x.id === card.dataset.id);
    if (e.target.closest("[data-edit]")) { if (await apptForm(a)) rerender(); }
    if (e.target.closest("[data-pay]")) { if (await paymentForm(null, { patient_id: a.patient_id, appointment_id: a.id, amount: a.price })) { toast("✓"); rerender(); } }
  };
  root.onchange = (e) => {
    const sel = e.target.closest("[data-status]"); if (!sel) return;
    const card = sel.closest(".appt");
    safe(async () => { await db.update("appointments", card.dataset.id, { status: sel.value }); card.className = `appt s-${sel.value}`; rows.find((x) => x.id === card.dataset.id).status = sel.value; });
  };
}

/* ---------- views ---------- */
const st = { date: today(), mode: "day", month: today().slice(0, 7), q: "" };

async function vAgenda() {
  const from = st.mode === "week" ? addDays(st.date, -((new Date(st.date + "T12:00:00Z").getUTCDay() + 6) % 7)) : st.date;
  const to = addDays(from, st.mode === "week" ? 7 : 1);
  const rows = await db.list("appointments", { gte: ["starts_at", toISO(from)], lt: ["starts_at", toISO(to)], order: "starts_at" });
  const live = rows.filter((a) => a.status !== "cancelled" && a.status !== "noshow");
  const title = st.mode === "week" ? `${fmtDay(from, { day: "numeric", month: "short" })} – ${fmtDay(addDays(to, -1), { day: "numeric", month: "short" })}` : fmtDay(st.date);
  let list;
  if (!rows.length) list = `<p class="empty">${t("no_appt")}</p>`;
  else if (st.mode === "day") list = rows.map((a) => apptCard(a)).join("");
  else list = [...Array(7)].map((_, i) => addDays(from, i)).map((d) => {
    const ds = rows.filter((a) => algDate(a.starts_at) === d);
    return ds.length ? `<h3 class="dayhead ${d === today() ? "is-today" : ""}">${fmtDay(d)}</h3>${ds.map((a) => apptCard(a)).join("")}` : "";
  }).join("");
  view.innerHTML = `
    <div class="bar">
      <div class="seg">${["day", "week"].map((m) => `<button data-mode="${m}" class="${st.mode === m ? "on" : ""}">${t(m)}</button>`).join("")}</div>
      <button class="btn btn--main" data-new>${icon("plus")} ${t("new_appt")}</button>
    </div>
    <div class="datenav">
      <button class="ibtn" data-step="-1" aria-label="prev">${icon(lang === "ar" ? "next" : "prev")}</button>
      <label class="datenav__t"><b>${h(title)}</b><input type="date" value="${st.date}" data-pick aria-label="${t("date")}"></label>
      <button class="ibtn" data-step="1" aria-label="next">${icon(lang === "ar" ? "prev" : "next")}</button>
      ${st.date !== today() ? `<button class="chip" data-today>${t("today")}</button>` : ""}
    </div>
    <div class="kpis kpis--mini">
      <div><small>${t("appts")}</small><b>${live.length}</b></div>
      <div><small>${t("expected")}</small><b>${money(sum(live, "price"))}</b></div>
    </div>
    <section class="list" id="alist">${list}</section>`;
  bindAppts($("#alist"), rows, render);
  view.querySelectorAll("[data-mode]").forEach((b) => (b.onclick = () => { st.mode = b.dataset.mode; render(); }));
  view.querySelectorAll("[data-step]").forEach((b) => (b.onclick = () => { st.date = addDays(st.date, Number(b.dataset.step) * (st.mode === "week" ? 7 : 1)); render(); }));
  $("[data-today]", view)?.addEventListener("click", () => { st.date = today(); render(); });
  $("[data-pick]", view).onchange = (e) => { if (e.target.value) { st.date = e.target.value; render(); } };
  $("[data-new]", view).onclick = async () => { if (await apptForm(null, { date: st.date })) render(); };
}

async function vPatients() {
  const q = st.q.toLowerCase();
  const rows = C.patients.filter((p) => !q || p.full_name.toLowerCase().includes(q) || (p.phone || "").includes(q));
  view.innerHTML = `
    <div class="bar">
      <input class="search" type="search" placeholder="${t("search")}" value="${h(st.q)}" data-q>
      <button class="btn btn--main" data-new>${icon("plus")} ${t("add_patient")}</button>
    </div>
    <section class="list">${rows.length ? rows.map((p) => `
      <a class="prow" href="#patient/${p.id}"><span class="av">${h(p.full_name.trim()[0] || "?")}</span>
      <span><b>${h(p.full_name)}</b><small>${h(p.phone || "")}</small></span></a>`).join("") : `<p class="empty">${t("no_patient")}</p>`}</section>`;
  const qi = $("[data-q]", view);
  qi.oninput = () => { st.q = qi.value; const pos = qi.selectionStart; vPatients().then(() => { const n = $("[data-q]", view); n.focus(); n.setSelectionRange(pos, pos); }); };
  $("[data-new]", view).onclick = async () => { const p = await patientForm(); if (p) location.hash = `#patient/${p.id}`; };
}

async function patientForm(p = null) {
  const v = await form(p ? p.full_name : t("add_patient"), [
    { name: "full_name", label: t("full_name"), value: p?.full_name, required: true, wide: true },
    { name: "phone", label: t("phone"), type: "tel", value: p?.phone },
    { name: "birth_date", label: t("birth"), type: "date", value: p?.birth_date },
    { name: "notes", label: t("notes"), type: "textarea", value: p?.notes, wide: true },
  ], { canDelete: !!p });
  if (!v) return null;
  return safe(async () => {
    if (v === "delete") { await db.remove("patients", p.id); await refreshCache(); location.hash = "#patients"; return null; }
    const row = { full_name: v.full_name, phone: v.phone || null, birth_date: v.birth_date || null, notes: v.notes || null };
    const r = p ? await db.update("patients", p.id, row) : await db.insert("patients", row);
    await refreshCache();
    return r;
  });
}

async function vPatient(id) {
  const p = pById(id);
  if (!p) { location.hash = "#patients"; return; }
  const [appts, pays] = await Promise.all([
    db.list("appointments", { eq: { patient_id: id }, order: "starts_at" }),
    db.list("payments", { eq: { patient_id: id }, order: "paid_on" }),
  ]);
  appts.reverse(); pays.reverse();
  const billed = sum(appts.filter((a) => a.status === "came"), "price"), paid = sum(pays);
  view.innerHTML = `
    <a href="#patients" class="back">${icon(lang === "ar" ? "next" : "prev")} ${t("patients")}</a>
    <header class="phead">
      <span class="av av--lg">${h(p.full_name.trim()[0] || "?")}</span>
      <div><h1>${h(p.full_name)}</h1><small>${h(p.phone || "")}${p.birth_date ? " · " + fmtDay(p.birth_date, { day: "numeric", month: "short", year: "numeric" }) : ""}</small></div>
      <button class="ibtn" data-editp title="${t("edit")}">${icon("edit")}</button>
    </header>
    ${p.notes ? `<p class="pnotes">${h(p.notes)}</p>` : ""}
    <div class="acts">
      ${p.phone ? `<a class="btn btn--ghost" href="tel:${h(p.phone)}">${icon("phone")} ${t("call")}</a><a class="btn btn--ghost" target="_blank" rel="noopener" href="https://wa.me/${waNum(p.phone)}">${icon("wa")} WhatsApp</a>` : ""}
      <button class="btn btn--main" data-newa>${icon("plus")} ${t("new_appt")}</button>
      <button class="btn btn--ghost" data-newp>${icon("coin")} ${t("new_payment")}</button>
    </div>
    <div class="kpis">
      <div><small>${t("billed")}</small><b>${money(billed)}</b></div>
      <div><small>${t("paid")}</small><b>${money(paid)}</b></div>
      <div class="${billed - paid > 0 ? "warn" : ""}"><small>${t("balance")}</small><b>${money(Math.max(0, billed - paid))}</b></div>
    </div>
    <h2 class="sub">${t("history")}</h2>
    <section class="list" id="plist">${appts.length ? appts.map((a) => apptCard(a, { showDate: true })).join("") : `<p class="empty">${t("no_appt")}</p>`}</section>
    <h2 class="sub">${t("payments")}</h2>
    <section class="list" id="paylist">${pays.length ? pays.map(moneyRow).join("") : `<p class="empty">${t("nothing")}</p>`}</section>`;
  bindAppts($("#plist"), appts, render);
  bindMoney($("#paylist"), pays, []);
  $("[data-editp]", view).onclick = async () => { if (await patientForm(p)) render(); };
  $("[data-newa]", view).onclick = async () => { if (await apptForm(null, { patient_id: id })) render(); };
  $("[data-newp]", view).onclick = async () => { if (await paymentForm(null, { patient_id: id })) render(); };
}

/* ---------- money ---------- */
async function paymentForm(pay = null, preset = {}) {
  const pid = pay?.patient_id ?? preset.patient_id;
  document.body.insertAdjacentHTML("beforeend", patientList());
  const v = await form(t("new_payment"), [
    { name: "patient", label: t("patient"), value: pid && pById(pid) ? pLabel(pById(pid)) : "", list: "pl", wide: true },
    { name: "amount", label: t("amount"), type: "number", value: pay?.amount ?? preset.amount ?? "", required: true },
    { name: "method", label: t("method"), type: "select", value: pay?.method || "cash", options: METHODS.map((m) => [m, t(m)]) },
    { name: "paid_on", label: t("date"), type: "date", value: pay?.paid_on || today(), required: true },
    { name: "is_deposit", label: t("deposit"), type: "checkbox", value: pay?.is_deposit },
    { name: "note", label: t("note"), type: "textarea", value: pay?.note, wide: true },
  ], { canDelete: !!pay });
  $("#pl")?.remove();
  if (!v) return false;
  return safe(async () => {
    if (v === "delete") { await db.remove("payments", pay.id); return true; }
    if (!(v.amount > 0)) { toast(t("amount") + " : " + t("required")); return false; }
    const pat = v.patient ? findPatient(v.patient) : null;
    const row = { patient_id: pat?.id || null, appointment_id: pay?.appointment_id ?? preset.appointment_id ?? null,
      amount: v.amount, method: v.method, paid_on: v.paid_on, is_deposit: v.is_deposit, note: v.note || null };
    pay ? await db.update("payments", pay.id, row) : await db.insert("payments", row);
    return true;
  });
}
async function expenseForm(x = null) {
  const v = await form(t("new_expense"), [
    { name: "label", label: t("label"), value: x?.label, required: true, wide: true },
    { name: "amount", label: t("amount"), type: "number", value: x?.amount ?? "", required: true },
    { name: "category", label: t("category"), type: "select", value: x?.category || "products", options: CATS.map((c) => [c, t("cat_" + c)]) },
    { name: "spent_on", label: t("date"), type: "date", value: x?.spent_on || today(), required: true },
    { name: "note", label: t("note"), type: "textarea", value: x?.note, wide: true },
  ], { canDelete: !!x });
  if (!v) return false;
  return safe(async () => {
    if (v === "delete") { await db.remove("expenses", x.id); return true; }
    if (!(v.amount > 0)) { toast(t("amount") + " : " + t("required")); return false; }
    const row = { label: v.label, amount: v.amount, category: v.category, spent_on: v.spent_on, note: v.note || null };
    x ? await db.update("expenses", x.id, row) : await db.insert("expenses", row);
    return true;
  });
}
function moneyRow(r) {
  const out = "spent_on" in r && !("paid_on" in r);
  const who = out ? `${h(r.label)}<small>${t("cat_" + r.category)}</small>` : `${h(pById(r.patient_id)?.full_name || "—")}<small>${t(r.method)}${r.is_deposit ? " · " + t("deposit") : ""}</small>`;
  return `<button class="mrow ${out ? "out" : "in"}" data-id="${r.id}" data-kind="${out ? "x" : "p"}">
    <span class="mrow__d">${fmtDay(out ? r.spent_on : r.paid_on, { day: "numeric", month: "short" })}</span>
    <span class="mrow__w">${who}</span>
    <b>${out ? "−" : "+"}${money(r.amount)}</b></button>`;
}
function bindMoney(root, pays, exps) {
  root.onclick = async (e) => {
    const b = e.target.closest(".mrow"); if (!b) return;
    const ok = b.dataset.kind === "p" ? await paymentForm(pays.find((x) => x.id === b.dataset.id)) : await expenseForm(exps.find((x) => x.id === b.dataset.id));
    if (ok) render();
  };
}

async function vMoney() {
  const m = st.month, from = m + "-01";
  const next = new Date(from + "T12:00:00Z"); next.setUTCMonth(next.getUTCMonth() + 1);
  const to = next.toISOString().slice(0, 10);
  const [pays, exps, todayPays] = await Promise.all([
    db.list("payments", { gte: ["paid_on", from], lt: ["paid_on", to] }),
    db.list("expenses", { gte: ["spent_on", from], lt: ["spent_on", to] }),
    db.list("payments", { eq: { paid_on: today() } }),
  ]);
  const inc = sum(pays), out = sum(exps);
  const days = [...Array(Math.round((new Date(to) - new Date(from)) / 864e5))].map((_, i) => addDays(from, i));
  const perDay = days.map((d) => sum(pays.filter((p) => p.paid_on === d)));
  const max = Math.max(1, ...perDay);
  const byMethod = METHODS.map((k) => [k, sum(pays.filter((p) => p.method === k))]).filter(([, v]) => v);
  const rows = [...pays, ...exps].sort((a, b) => (b.paid_on || b.spent_on).localeCompare(a.paid_on || a.spent_on));
  view.innerHTML = `
    <div class="bar">
      <input type="month" value="${m}" data-month aria-label="${t("date")}">
      <span class="grow"></span>
      <button class="btn btn--ghost" data-exp>${icon("plus")} ${t("new_expense")}</button>
      <button class="btn btn--main" data-pay>${icon("plus")} ${t("new_payment")}</button>
    </div>
    <div class="kpis">
      <div><small>${t("today_in")}</small><b>${money(sum(todayPays))}</b></div>
      <div><small>${t("month_in")}</small><b>${money(inc)}</b></div>
      <div><small>${t("expenses")}</small><b>${money(out)}</b></div>
      <div class="${inc - out < 0 ? "warn" : "good"}"><small>${t("net")}</small><b>${money(inc - out)}</b></div>
    </div>
    ${byMethod.length ? `<p class="methods">${byMethod.map(([k, v]) => `<span>${t(k)} <b>${money(v)}</b></span>`).join("")}</p>` : ""}
    <figure class="chart" aria-label="${t("by_day")}">
      <figcaption>${t("by_day")}</figcaption>
      <div class="bars">${perDay.map((v, i) => `<i style="--h:${(v / max) * 100}%" class="${days[i] === today() ? "is-today" : ""}" title="${fmtDay(days[i], { day: "numeric", month: "short" })} · ${money(v)}"></i>`).join("")}</div>
    </figure>
    <div class="bar"><h2 class="sub">${t("payments")} & ${t("expenses")}</h2><span class="grow"></span>
      <button class="btn btn--ghost btn--sm" data-csv>${icon("dl")} ${t("export")}</button></div>
    <section class="list" id="mlist">${rows.length ? rows.map(moneyRow).join("") : `<p class="empty">${t("nothing")}</p>`}</section>`;
  bindMoney($("#mlist"), pays, exps);
  $("[data-month]", view).onchange = (e) => { if (e.target.value) { st.month = e.target.value; render(); } };
  $("[data-pay]", view).onclick = async () => { if (await paymentForm()) render(); };
  $("[data-exp]", view).onclick = async () => { if (await expenseForm()) render(); };
  $("[data-csv]", view).onclick = () => csv(`caisse-${m}.csv`,
    [[t("date"), "Type", t("patient") + " / " + t("label"), t("method") + " / " + t("category"), t("amount"), t("note")],
     ...rows.map((r) => r.paid_on ? [r.paid_on, t("income"), pById(r.patient_id)?.full_name || "", t(r.method), r.amount, r.note || ""]
       : [r.spent_on, t("expenses"), r.label, t("cat_" + r.category), -r.amount, r.note || ""])]);
}

function csv(name, rows) {
  const body = rows.map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(";")).join("\r\n");
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob(["﻿" + body], { type: "text/csv" })), download: name });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function vSettings() {
  view.innerHTML = `
    <section class="card">
      <h2 class="sub">${t("language")}</h2>
      <div class="seg">${[["fr", "Français"], ["ar", "العربية"]].map(([l, n]) => `<button data-lang="${l}" class="${lang === l ? "on" : ""}">${n}</button>`).join("")}</div>
    </section>
    <section class="card">
      <div class="bar"><h2 class="sub">${t("treatments")}</h2><span class="grow"></span><button class="btn btn--main btn--sm" data-addt>${icon("plus")} ${t("add_treatment")}</button></div>
      <div class="list">${C.treatments.map((x) => `<button class="mrow" data-t="${x.id}"><span class="mrow__w">${h(x.name)}<small>${x.duration_min} min</small></span><b>${money(x.price)}</b></button>`).join("")}</div>
    </section>
    <section class="card">
      <h2 class="sub">${t("export")}</h2>
      <div class="acts"><button class="btn btn--ghost" data-xp>${icon("dl")} ${t("patients")}</button><button class="btn btn--ghost" data-xa>${icon("dl")} ${t("agenda")}</button></div>
    </section>
    <div class="acts">
      ${demo ? `<button class="btn btn--danger" data-reset>${t("reset_demo")}</button>` : `<button class="btn btn--ghost" data-out>${t("logout")}</button>`}
    </div>`;
  view.querySelectorAll("[data-lang]").forEach((b) => (b.onclick = () => { setLang(b.dataset.lang); shell(); render(); }));
  const trForm = async (x) => {
    const v = await form(x ? x.name : t("add_treatment"), [
      { name: "name", label: t("name"), value: x?.name, required: true, wide: true },
      { name: "price", label: t("price"), type: "number", value: x?.price ?? 0 },
      { name: "duration_min", label: t("duration"), type: "number", value: x?.duration_min ?? 30 },
    ], { canDelete: !!x });
    if (!v) return;
    await safe(async () => {
      if (v === "delete") await db.remove("treatments", x.id);
      else { const row = { name: v.name, price: v.price || 0, duration_min: v.duration_min || 30 }; x ? await db.update("treatments", x.id, row) : await db.insert("treatments", row); }
      await refreshCache(); render();
    });
  };
  $("[data-addt]", view).onclick = () => trForm();
  view.querySelectorAll("[data-t]").forEach((b) => (b.onclick = () => trForm(trById(b.dataset.t))));
  $("[data-xp]", view).onclick = () => csv("patientes.csv", [[t("full_name"), t("phone"), t("birth"), t("notes")], ...C.patients.map((p) => [p.full_name, p.phone, p.birth_date, p.notes])]);
  $("[data-xa]", view).onclick = () => safe(async () => {
    const all = await db.list("appointments", { order: "starts_at" });
    csv("rendez-vous.csv", [[t("date"), t("time"), t("patient"), t("treatment"), t("price"), t("status"), t("notes")],
      ...all.map((a) => [algDate(a.starts_at), algTime(a.starts_at), pById(a.patient_id)?.full_name, trById(a.treatment_id)?.name, a.price, t(a.status), a.notes])]);
  });
  $("[data-reset]", view)?.addEventListener("click", async () => { if (confirm(t("confirm_delete"))) { db.reset(); await refreshCache(); render(); } });
  $("[data-out]", view)?.addEventListener("click", async () => { await db.signOut(); start(); });
}

/* ---------- shell, login, router ---------- */
const TABS = [["agenda", "cal"], ["patients", "users"], ["money", "wallet"], ["settings", "gear"]];
function shell() {
  document.title = `Lilyan · ${t("app")}`;
  $("#demo").hidden = !demo; $("#demo").textContent = t("demo");
  $("#tabs").innerHTML = TABS.map(([k, ic]) => `<a href="#${k}" data-tab="${k}">${icon(ic)}<span>${t(k)}</span></a>`).join("");
  $("#sub").textContent = t("app");
}
async function render() {
  const [route, arg] = (location.hash.slice(1) || "agenda").split("/");
  const tab = route === "patient" ? "patients" : route;
  document.querySelectorAll("#tabs a").forEach((a) => a.classList.toggle("on", a.dataset.tab === tab));
  const fn = { agenda: vAgenda, patients: vPatients, patient: () => vPatient(arg), money: vMoney, settings: vSettings }[route] || vAgenda;
  await safe(fn);
}

function loginView() {
  document.body.classList.add("is-login");
  view.innerHTML = `<form class="login card" id="loginf">
    <h1>${t("login")}</h1>
    <label class="fld"><span>${t("email")}</span><input name="email" type="email" autocomplete="username" required></label>
    <label class="fld"><span>${t("password")}</span><input name="password" type="password" autocomplete="current-password" required></label>
    <p class="err" hidden></p>
    <button class="btn btn--main">${t("signin")}</button>
    <div class="seg">${[["fr", "FR"], ["ar", "ع"]].map(([l, n]) => `<button type="button" data-lang="${l}" class="${lang === l ? "on" : ""}">${n}</button>`).join("")}</div>
  </form>`;
  view.querySelectorAll("[data-lang]").forEach((b) => (b.onclick = () => { setLang(b.dataset.lang); shell(); loginView(); }));
  $("#loginf").onsubmit = async (e) => {
    e.preventDefault();
    const f = e.target, err = $(".err", f);
    f.querySelector("button.btn").disabled = true;
    try { await db.signIn(f.email.value.trim(), f.password.value); start(); }
    catch (x) { err.hidden = false; err.textContent = x.message === "not_staff" ? t("not_staff") : navigator.onLine ? t("bad_login") : t("offline"); f.querySelector("button.btn").disabled = false; }
  };
}

async function start() {
  shell();
  if (!(await safe(() => db.session()))) return loginView();
  document.body.classList.remove("is-login");
  await safe(refreshCache);
  render();
}
window.addEventListener("hashchange", render);
start();
