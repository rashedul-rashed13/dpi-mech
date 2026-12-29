const SHEET_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vTOpGckSa0h109LeMg19bM3mVvuZnRs9ex7WreHuVb61aBgJ06sm1KJ3AZsi-ih2SCMLpuIFrxXOlxS/pub?gid=814030651&single=true&output=csv";

function parseCsvRows(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && next === "\n") i++;
      row.push(cell);
      if (row.some((v) => v.trim() !== "")) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }
  if (cell.length || row.length) {
    row.push(cell);
    if (row.some((v) => v.trim() !== "")) rows.push(row);
  }
  return rows;
}

function csvToMembers(csvText) {
  const rows = parseCsvRows(csvText);
  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.trim().toLowerCase());
  const idx = (name) => headers.indexOf(name);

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
    facebook: (r[idx("facebook")] || "").trim(),
    photo_url: (r[idx("photo_url")] || "").trim()
  })).filter((m) => m.name);
}

let members = [];
let loadError = "";

const statusSourceEl = document.getElementById("statusSource");
const listEl = document.getElementById("list");
const searchInput = document.getElementById("searchInput");
const clearSearchBtn = document.getElementById("clearSearchBtn");
const statusCount = document.getElementById("statusCount");
const backdrop = document.getElementById("sheetBackdrop");
let activeMember = null;

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[ch]));
}

function buildAvatarSvg(name) {
  return `
    <div class="avatar" title="${escapeHtml(name)}">
      <svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true">
        <rect width="40" height="40" fill="#e2f1ec"></rect>
        <circle cx="20" cy="14.5" r="6.2" fill="#5e8372"></circle>
        <path d="M6.5 38c1.9-7.2 7.2-11 13.5-11s11.6 3.8 13.5 11" fill="#0f6b56"></path>
      </svg>
    </div>
  `;
}

function fitCardText(el, basePx, minPx) {
  if (!el) return;
  let size = basePx;
  el.style.fontSize = `${size}px`;
  let guard = 0;
  while ((el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1) && size > minPx && guard < 12) {
    size -= 0.5;
    el.style.fontSize = `${size}px`;
    guard++;
  }
}

function renderList(items) {
  const q = searchInput.value.trim();
  clearSearchBtn.classList.toggle("hidden", !q);
  statusCount.textContent = `${items.length} ${items.length === 1 ? "advisor" : "advisors"}`;
  listEl.innerHTML = "";

  if (!items.length) {
    const message = loadError
      ? `Live sheet unavailable: ${escapeHtml(loadError)}`
      : q
        ? "No matching advisor found."
        : "No advisor records found in live sheet.";
    listEl.innerHTML = `<div class="advisor-card" style="justify-content:center;padding:20px;color:var(--muted);">${message}</div>`;
    return;
  }

  const frag = document.createDocumentFragment();
  items.forEach((m) => {
    const badgeHtml = m.role && m.role.trim() ? `<span class="role-badge">${escapeHtml(m.role.trim())}</span>` : "";
    const metaLine = [m.company, m.location].map((s) => (s || "").trim()).filter(Boolean).join(", ");

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "advisor-card";
    btn.innerHTML = `
      ${buildAvatarSvg(m.name)}
      <div class="card-body">
        <div class="card-top">
          <span class="card-name fit-line">${escapeHtml(m.name)}</span>
          ${badgeHtml}
        </div>
        ${m.work_designation ? `<div class="card-desig fit-line">${escapeHtml(m.work_designation)}</div>` : ""}
        ${metaLine ? `<div class="card-meta fit-line-1">${escapeHtml(metaLine)}</div>` : ""}
      </div>
      <span class="chevron" aria-hidden="true">&rsaquo;</span>
    `;
    btn.addEventListener("click", () => openSheet(m));
    frag.appendChild(btn);
  });

  listEl.appendChild(frag);
  fitAllCards();
}

function fitAllCards() {
  requestAnimationFrame(() => {
    listEl.querySelectorAll(".card-name").forEach((el) => fitCardText(el, 13.5, 11));
    listEl.querySelectorAll(".card-desig").forEach((el) => fitCardText(el, 12, 10));
    listEl.querySelectorAll(".card-meta").forEach((el) => fitCardText(el, 11.5, 9.5));
  });
}

function buildDirectTelHref(raw) {
  const cleaned = String(raw || "").replace(/[^\d+]/g, "");
  return cleaned ? `tel:${cleaned}` : "";
}

function setActionLink(el, href, enabled, unavailableLabel) {
  if (!el) return;
  if (enabled && href) {
    el.href = href;
    el.classList.remove("is-disabled");
    el.removeAttribute("aria-disabled");
  } else {
    el.removeAttribute("href");
    el.classList.add("is-disabled");
    el.setAttribute("aria-disabled", "true");
    el.title = unavailableLabel;
  }
}

function cleanPhoneForWa(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  if (!digits) return "";
  return digits.startsWith("0") ? `88${digits}` : digits;
}

function openSheet(m) {
  activeMember = m;
  document.getElementById("sheetAvatar").innerHTML = buildAvatarSvg(m.name);
  document.getElementById("sheetName").textContent = m.name;

  const roleEl = document.getElementById("sheetRole");
  roleEl.textContent = m.role || "";
  roleEl.classList.toggle("hidden", !m.role);

  document.getElementById("designationRow").classList.toggle("hidden", !m.work_designation);
  document.getElementById("sheetDesignation").textContent = m.work_designation || "";

  document.getElementById("workRow").classList.toggle("hidden", !m.company);
  document.getElementById("sheetWork").textContent = m.company || "";

  document.getElementById("locationRow").classList.toggle("hidden", !m.location);
  document.getElementById("sheetLocation").textContent = m.location || "";

  const batchSession = [m.batch ? `Batch ${m.batch}` : "", m.session ? `Session ${m.session}` : ""].filter(Boolean).join(" • ");
  document.getElementById("batchRow").classList.toggle("hidden", !batchSession);
  document.getElementById("sheetBatchSession").textContent = batchSession;

  document.getElementById("phoneRow").classList.toggle("hidden", !m.phone);
  document.getElementById("sheetPhone").textContent = m.phone;

  document.getElementById("emailRow").classList.toggle("hidden", !m.email);
  document.getElementById("sheetEmail").textContent = m.email;

  const telHref = buildDirectTelHref(m.phone);
  const waNumber = cleanPhoneForWa(m.whatsapp);
  const fbUrl = (m.facebook || "").trim();

  const callBtn = document.getElementById("callBtn");
  callBtn.removeAttribute("target");
  setActionLink(callBtn, telHref, Boolean(telHref), "Phone number unavailable");
  callBtn.onclick = (e) => {
    if (!telHref) return e.preventDefault();
    e.preventDefault();
    window.location.href = telHref;
  };

  setActionLink(document.getElementById("waBtn"), waNumber ? `https://wa.me/${waNumber}` : "", Boolean(waNumber), "WhatsApp unavailable");
  setActionLink(document.getElementById("mailBtn"), m.email ? `mailto:${m.email}` : "", Boolean(m.email), "Email unavailable");
  setActionLink(document.getElementById("fbBtn"), fbUrl, Boolean(fbUrl), "Facebook unavailable");

  backdrop.classList.add("open");
  backdrop.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeSheet() {
  backdrop.classList.remove("open");
  backdrop.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function applyFilter() {
  const q = searchInput.value.trim().toLowerCase();
  if (!q) return renderList(members);
  renderList(members.filter((m) =>
    [m.name, m.role, m.work_designation, m.company, m.location, m.batch, m.session]
      .join(" ").toLowerCase().includes(q)
  ));
}

async function copyVal(val, btn) {
  if (!val) return;
  try { await navigator.clipboard.writeText(val); } catch {}
  const prev = btn.textContent;
  btn.textContent = "Copied!";
  setTimeout(() => { btn.textContent = prev; }, 1400);
}

document.getElementById("copyPhoneBtn").addEventListener("click", (e) => copyVal(activeMember?.phone, e.currentTarget));
document.getElementById("copyEmailBtn").addEventListener("click", (e) => copyVal(activeMember?.email, e.currentTarget));
searchInput.addEventListener("input", applyFilter);
clearSearchBtn.addEventListener("click", () => { searchInput.value = ""; applyFilter(); searchInput.focus(); });
document.getElementById("closeSheetBtn").addEventListener("click", closeSheet);
document.getElementById("closeSheetIcon").addEventListener("click", closeSheet);
backdrop.addEventListener("click", (e) => { if (e.target === backdrop) closeSheet(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeSheet(); });
window.addEventListener("resize", fitAllCards);

async function initAdvisors() {
  members = [];
  loadError = "";
  if (statusSourceEl) statusSourceEl.textContent = "Loading Live Sheet...";
  renderList([]);

  try {
    const bustUrl = `${SHEET_CSV_URL}${SHEET_CSV_URL.includes("?") ? "&" : "?"}_t=${Date.now()}`;
    const res = await fetch(bustUrl, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const csvText = await res.text();
    const parsed = csvToMembers(csvText);
    members = parsed;
    if (statusSourceEl) statusSourceEl.textContent = "Live Sheet";
    applyFilter();
  } catch (err) {
    members = [];
    loadError = err && err.message ? err.message : "Failed to fetch CSV";
    if (statusSourceEl) statusSourceEl.textContent = "Live Sheet Error";
    renderList([]);
  }
}

initAdvisors();
