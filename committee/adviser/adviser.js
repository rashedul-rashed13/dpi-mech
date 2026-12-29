const SHEET_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vTOpGckSa0h109LeMg19bM3mVvuZnRs9ex7WreHuVb61aBgJ06sm1KJ3AZsi-ih2SCMLpuIFrxXOlxS/pub?gid=814030651&single=true&output=csv";

const listEl = document.getElementById("list");
const searchInput = document.getElementById("searchInput");
const clearSearchBtn = document.getElementById("clearSearchBtn");
const statusSourceEl = document.getElementById("statusSource");
const statusCount = document.getElementById("statusCount");
const backdrop = document.getElementById("sheetBackdrop");

let members = [];
let activeMember = null;

function escapeHtml(v = "") {
  return String(v).replace(/[&<>"']/g, (c) => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
}

function parseCsvRows(text) {
  const rows = [];
  let row = [], cell = "", inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i], next = text[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') { cell += '"'; i++; }
      else if (ch === '"') inQuotes = false;
      else cell += ch;
    } else if (ch === '"') inQuotes = true;
    else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && next === "\n") i++;
      row.push(cell);
      if (row.some((x) => x.trim() !== "")) rows.push(row);
      row = []; cell = "";
    } else cell += ch;
  }
  if (cell.length || row.length) {
    row.push(cell);
    if (row.some((x) => x.trim() !== "")) rows.push(row);
  }
  return rows;
}

function csvToMembers(csvText) {
  const rows = parseCsvRows(csvText);
  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.trim().toLowerCase());
  const idx = (k) => headers.indexOf(k);
  return rows.slice(1).map((r, i) => ({
    id: (r[idx("id")] || String(i + 1)).trim(),
    name: (r[idx("name")] || "").trim(),
    role: (r[idx("role")] || "").trim(),
    work_designation: (r[idx("work_designation")] || r[idx("designation")] || "").trim(),
    company: (r[idx("company")] || r[idx("workplace")] || "").trim(),
    location: (r[idx("location")] || "").trim(),
    batch: (r[idx("batch")] || "").trim(),
    session: (r[idx("session")] || "").trim(),
    phone: (r[idx("phone")] || "").trim(),
    email: (r[idx("email")] || "").trim(),
    whatsapp: (r[idx("whatsapp")] || "").trim(),
    facebook: (r[idx("facebook")] || "").trim()
  })).filter((m) => m.name);
}

function showMessage(msg) {
  if (statusCount) statusCount.textContent = "0 advisors";
  if (listEl) {
    listEl.innerHTML = `<div class="advisor-card" style="justify-content:center;padding:16px;color:var(--muted);">${escapeHtml(msg)}</div>`;
  }
}

function renderList(items) {
  const q = searchInput ? searchInput.value.trim() : "";
  if (clearSearchBtn) clearSearchBtn.classList.toggle("hidden", !q);
  if (statusCount) statusCount.textContent = `${items.length} ${items.length === 1 ? "advisor" : "advisors"}`;
  if (!listEl) return;

  if (!items.length) {
    showMessage(q ? "No matching advisor found." : "Live sheet returned 0 rows.");
    return;
  }

  const frag = document.createDocumentFragment();
  items.forEach((m) => {
    const meta = [m.company, m.location].filter(Boolean).join(", ");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "advisor-card";
    btn.innerHTML = `
      <div class="card-body">
        <div class="card-top">
          <span class="card-name fit-line">${escapeHtml(m.name)}</span>
          ${m.role ? `<span class="role-badge">${escapeHtml(m.role)}</span>` : ""}
        </div>
        ${m.work_designation ? `<div class="card-desig fit-line">${escapeHtml(m.work_designation)}</div>` : ""}
        ${meta ? `<div class="card-meta fit-line-1">${escapeHtml(meta)}</div>` : ""}
      </div>
      <span class="chevron" aria-hidden="true">&rsaquo;</span>
    `;
    btn.addEventListener("click", () => openSheet(m));
    frag.appendChild(btn);
  });
  listEl.replaceChildren(frag);
}

function applyFilter() {
  const q = (searchInput?.value || "").trim().toLowerCase();
  if (!q) return renderList(members);
  renderList(members.filter((m) =>
    [m.name, m.role, m.work_designation, m.company, m.location, m.batch, m.session].join(" ").toLowerCase().includes(q)
  ));
}

function buildDirectTelHref(raw) {
  const cleaned = String(raw || "").replace(/[^\d+]/g, "");
  return cleaned ? `tel:${cleaned}` : "";
}

function cleanPhoneForWa(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  return digits ? (digits.startsWith("0") ? `88${digits}` : digits) : "";
}

function setActionLink(el, href, enabled, label) {
  if (!el) return;
  if (enabled && href) {
    el.href = href;
    el.classList.remove("is-disabled");
    el.removeAttribute("aria-disabled");
  } else {
    el.removeAttribute("href");
    el.classList.add("is-disabled");
    el.setAttribute("aria-disabled", "true");
    el.title = label;
  }
}

function openSheet(m) {
  activeMember = m;
  document.getElementById("sheetName").textContent = m.name;
  const roleEl = document.getElementById("sheetRole");
  roleEl.textContent = m.role || "";
  roleEl.classList.toggle("hidden", !m.role);
  document.getElementById("sheetDesignation").textContent = m.work_designation || "";
  document.getElementById("sheetWork").textContent = m.company || "";
  document.getElementById("sheetLocation").textContent = m.location || "";
  document.getElementById("sheetBatchSession").textContent = [m.batch ? `Batch ${m.batch}` : "", m.session ? `Session ${m.session}` : ""].filter(Boolean).join(" • ");
  document.getElementById("sheetPhone").textContent = m.phone || "";
  document.getElementById("sheetEmail").textContent = m.email || "";

  const telHref = buildDirectTelHref(m.phone);
  const waNum = cleanPhoneForWa(m.whatsapp);
  const fbUrl = (m.facebook || "").trim();

  const callBtn = document.getElementById("callBtn");
  callBtn.removeAttribute("target");
  setActionLink(callBtn, telHref, Boolean(telHref), "Phone unavailable");
  callBtn.onclick = (e) => { e.preventDefault(); if (telHref) window.location.href = telHref; };

  setActionLink(document.getElementById("waBtn"), waNum ? `https://wa.me/${waNum}` : "", Boolean(waNum), "WhatsApp unavailable");
  setActionLink(document.getElementById("mailBtn"), m.email ? `mailto:${m.email}` : "", Boolean(m.email), "Email unavailable");
  setActionLink(document.getElementById("fbBtn"), fbUrl, Boolean(fbUrl), "Facebook unavailable");

  backdrop.classList.add("open");
  backdrop.setAttribute("aria-hidden", "false");
}

function closeSheet() {
  backdrop.classList.remove("open");
  backdrop.setAttribute("aria-hidden", "true");
}

async function init() {
  if (statusSourceEl) statusSourceEl.textContent = "Loading Live Sheet...";
  showMessage("Loading advisors from Google Sheet...");
  try {
    const url = `${SHEET_CSV_URL}${SHEET_CSV_URL.includes("?") ? "&" : "?"}_t=${Date.now()}`;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const csvText = await res.text();
    members = csvToMembers(csvText);
    if (statusSourceEl) statusSourceEl.textContent = "Live Sheet";
    applyFilter();
  } catch (err) {
    members = [];
    if (statusSourceEl) statusSourceEl.textContent = "Live Sheet Error";
    showMessage(`Could not load live sheet: ${err?.message || "Fetch error"}`);
  }
}

searchInput?.addEventListener("input", applyFilter);
clearSearchBtn?.addEventListener("click", () => { searchInput.value = ""; applyFilter(); searchInput.focus(); });
document.getElementById("closeSheetBtn")?.addEventListener("click", closeSheet);
document.getElementById("closeSheetIcon")?.addEventListener("click", closeSheet);
backdrop?.addEventListener("click", (e) => { if (e.target === backdrop) closeSheet(); });

init();
