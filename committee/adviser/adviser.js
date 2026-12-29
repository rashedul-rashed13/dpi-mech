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
  return String(v).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

function setStatus(sourceText, countText) {
  if (statusSourceEl) statusSourceEl.textContent = sourceText;
  if (statusCount && countText !== undefined) statusCount.textContent = countText;
}

function showBox(html) {
  if (!listEl) return;
  listEl.innerHTML = `<div class="advisor-card" style="display:block;padding:12px;color:var(--text);font-size:12px;line-height:1.45;">${html}</div>`;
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
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(cell); cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && next === "\n") i++;
      row.push(cell);
      if (row.some((x) => x.trim() !== "")) rows.push(row);
      row = []; cell = "";
    } else {
      cell += ch;
    }
  }
  if (cell.length || row.length) {
    row.push(cell);
    if (row.some((x) => x.trim() !== "")) rows.push(row);
  }
  return rows;
}

function pickCol(row, headers, aliases) {
  for (const key of aliases) {
    const i = headers.indexOf(key);
    if (i !== -1 && row[i] !== undefined) return String(row[i]).trim();
  }
  return "";
}

function csvToMembers(csvText) {
  const trimmed = String(csvText || "").trim();
  if (!trimmed) return { error: "CSV is empty.", rows: [] };
  if (/<!doctype html>|<html/i.test(trimmed)) {
    return { error: "URL returned HTML instead of CSV. Check Publish to web.", rows: [] };
  }

  const rows = parseCsvRows(trimmed);
  if (rows.length < 2) return { error: "CSV has no data rows.", rows: [] };

  const headers = rows[0].map((h) => h.replace(/^\uFEFF/, "").trim().toLowerCase());
  const parsed = rows.slice(1).map((r, i) => ({
    id: String(i + 1),
    name: pickCol(r, headers, ["name", "full_name"]),
    role: pickCol(r, headers, ["role"]),
    work_designation: pickCol(r, headers, ["designation", "work_designation"]),
    company: pickCol(r, headers, ["workplace", "company"]),
    location: pickCol(r, headers, ["location"]),
    batch: pickCol(r, headers, ["batch"]),
    session: pickCol(r, headers, ["session"]),
    phone: pickCol(r, headers, ["phone", "mobile"]),
    email: pickCol(r, headers, ["email", "mail"]),
    whatsapp: pickCol(r, headers, ["whatsapp", "wa"]),
    facebook: pickCol(r, headers, ["facebook", "fb"]),
    photo_url: pickCol(r, headers, ["photo_url"])
  })).filter((m) => m.name);

  return { error: "", rows: parsed };
}

function normalizeBdPhone(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("880")) return `+${digits}`;
  if (digits.startsWith("0")) return `+88${digits}`;
  if (digits.length === 10 && digits.startsWith("1")) return `+880${digits}`;
  return `+${digits}`;
}

function cleanPhoneForWa(raw) {
  const norm = normalizeBdPhone(raw).replace(/\D/g, "");
  return norm;
}

function renderList(items) {
  const q = (searchInput?.value || "").trim();
  if (clearSearchBtn) clearSearchBtn.classList.toggle("hidden", !q);
  setStatus("Live Sheet", `${items.length} ${items.length === 1 ? "advisor" : "advisors"}`);
  if (!listEl) return;

  if (!items.length) {
    showBox(q ? "No matching advisor found." : "No advisor rows found in CSV.");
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
  document.getElementById("sheetBatchSession").textContent = [
    m.batch ? `Batch ${m.batch}` : "",
    m.session ? `Session ${m.session}` : ""
  ].filter(Boolean).join(" • ");
  document.getElementById("sheetPhone").textContent = m.phone || "";
  document.getElementById("sheetEmail").textContent = m.email || "";

  const dialPhone = normalizeBdPhone(m.phone);
  const telHref = dialPhone ? `tel:${dialPhone}` : "";
  const waNum = cleanPhoneForWa(m.whatsapp || m.phone);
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
  setStatus("Loading CSV...", "0 advisors");
  showBox("Fetching live CSV from Google Sheets...");

  try {
    const url = `${SHEET_CSV_URL}${SHEET_CSV_URL.includes("?") ? "&" : "?"}_t=${Date.now()}`;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    const result = csvToMembers(text);

    if (result.error) {
      setStatus("CSV Error", "0 advisors");
      showBox(`<strong>CSV Problem:</strong> ${escapeHtml(result.error)}`);
      return;
    }

    members = result.rows;
    applyFilter();
  } catch (err) {
    setStatus("Fetch Error", "0 advisors");
    showBox(`<strong>Could not fetch CSV:</strong> ${escapeHtml(err?.message || "Fetch error")}`);
  }
}

searchInput?.addEventListener("input", applyFilter);
clearSearchBtn?.addEventListener("click", () => { searchInput.value = ""; applyFilter(); searchInput.focus(); });
document.getElementById("closeSheetBtn")?.addEventListener("click", closeSheet);
document.getElementById("closeSheetIcon")?.addEventListener("click", closeSheet);
backdrop?.addEventListener("click", (e) => { if (e.target === backdrop) closeSheet(); });

init();
