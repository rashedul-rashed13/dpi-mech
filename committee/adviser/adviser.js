const SHEET_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vTOpGckSa0h109LeMg19bM3mVvuZnRs9ex7WreHuVb61aBgJ06sm1KJ3AZsi-ih2SCMLpuIFrxXOlxS/pub?gid=814030651&single=true&output=csv";

const listEl = document.getElementById("list");
const searchInput = document.getElementById("searchInput");
const clearSearchBtn = document.getElementById("clearSearchBtn");
const statusSourceEl = document.getElementById("statusSource");
const statusCount = document.getElementById("statusCount");
const backdrop = document.getElementById("sheetBackdrop");

let members = [];
let activeMember = null;

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[ch]));
}

function setStatus(sourceText, countText) {
  if (statusSourceEl) statusSourceEl.textContent = sourceText;
  if (statusCount && countText !== undefined) statusCount.textContent = countText;
}

function showBox(html) {
  if (!listEl) return;
  listEl.innerHTML = `<div class="advisor-card" style="display:block;padding:12px;color:var(--text);font-size:12px;line-height:1.45;">${html}</div>`;
}

function resolvePhotoUrl(rawUrl = "") {
  const url = String(rawUrl || "").trim();
  if (!url) return "";

  // Google Drive /file/d/<ID>/view or open?id=<ID> -> direct thumbnail/viewable image URL
  const driveFileMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (driveFileMatch) {
    return `https://drive.google.com/thumbnail?id=${driveFileMatch[1]}&sz=w400`;
  }

  const driveOpenMatch = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (url.includes("drive.google.com") && driveOpenMatch) {
    return `https://drive.google.com/thumbnail?id=${driveOpenMatch[1]}&sz=w400`;
  }

  // Google Photos / Dropbox / direct image links
  if (url.includes("dropbox.com")) {
    return url.replace(/([?&])dl=0\b/, "$1raw=1").replace(/([?&])dl=1\b/, "$1raw=1");
  }

  return url;
}

function buildFallbackAvatar(name) {
  return `
    <svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true" style="width:100%;height:100%;display:block;">
      <rect width="40" height="40" fill="#e2f1ec"></rect>
      <circle cx="20" cy="14.5" r="6.2" fill="#5e8372"></circle>
      <path d="M6.5 38c1.9-7.2 7.2-11 13.5-11s11.6 3.8 13.5 11" fill="#0f6b56"></path>
    </svg>
  `;
}

function buildAvatarHtml(name, photoUrl = "") {
  const resolved = resolvePhotoUrl(photoUrl);
  const safeName = escapeHtml(name);
  if (!resolved) {
    return `<div class="avatar" title="${safeName}">${buildFallbackAvatar(name)}</div>`;
  }

  return `
    <div class="avatar" title="${safeName}">
      <img
        src="${escapeHtml(resolved)}"
        alt="${safeName}"
        loading="lazy"
        referrerpolicy="no-referrer"
        style="width:100%;height:100%;object-fit:cover;display:block;"
        onerror="this.style.display='none';this.nextElementSibling.style.display='block';"
      />
      <div style="display:none;width:100%;height:100%;">${buildFallbackAvatar(name)}</div>
    </div>
  `;
}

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
      if (row.some((x) => x.trim() !== "")) rows.push(row);
      row = [];
      cell = "";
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

function normalizeBdPhone(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("880")) return `+${digits}`;
  if (digits.startsWith("0")) return `+88${digits}`;
  if (digits.length === 10 && digits.startsWith("1")) return `+880${digits}`;
  return `+${digits}`;
}

function csvToMembers(csvText) {
  const trimmed = String(csvText || "").trim();
  if (!trimmed) return { error: "CSV is empty.", rows: [] };
  if (/<!doctype html>|<html/i.test(trimmed)) {
    return { error: "Sheet returned HTML instead of CSV. Check Publish to web.", rows: [] };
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
    photo_url: pickCol(r, headers, ["photo_url", "photo", "image", "image_url"])
  })).filter((m) => m.name);

  return { error: "", rows: parsed };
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

function fitAllCards() {
  requestAnimationFrame(() => {
    listEl.querySelectorAll(".card-name").forEach((el) => fitCardText(el, 13.5, 11));
    listEl.querySelectorAll(".card-desig").forEach((el) => fitCardText(el, 12, 10));
    listEl.querySelectorAll(".card-meta").forEach((el) => fitCardText(el, 11.5, 9.5));
  });
}

function renderList(items) {
  const q = (searchInput?.value || "").trim();
  if (clearSearchBtn) clearSearchBtn.classList.toggle("hidden", !q);
  setStatus("Live Sheet", `${items.length} ${items.length === 1 ? "advisor" : "advisors"}`);
  if (!listEl) return;

  if (!items.length) {
    showBox(q ? "No matching advisor found." : "No advisor rows in live sheet.");
    return;
  }

  const frag = document.createDocumentFragment();
  items.forEach((m) => {
    const meta = [m.company, m.location].filter(Boolean).join(", ");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "advisor-card";
    btn.innerHTML = `
      ${buildAvatarHtml(m.name, m.photo_url)}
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
  fitAllCards();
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
  document.getElementById("sheetAvatar").innerHTML = buildAvatarHtml(m.name, m.photo_url);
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

  const batchSession = [
    m.batch ? `Batch ${m.batch}` : "",
    m.session ? `Session ${m.session}` : ""
  ].filter(Boolean).join(" • ");
  document.getElementById("batchRow").classList.toggle("hidden", !batchSession);
  document.getElementById("sheetBatchSession").textContent = batchSession;

  const dialPhone = normalizeBdPhone(m.phone);
  document.getElementById("phoneRow").classList.toggle("hidden", !dialPhone);
  document.getElementById("sheetPhone").textContent = dialPhone;

  document.getElementById("emailRow").classList.toggle("hidden", !m.email);
  document.getElementById("sheetEmail").textContent = m.email || "";

  const telHref = dialPhone ? `tel:${dialPhone}` : "";
  const waNum = normalizeBdPhone(m.whatsapp || m.phone).replace(/\D/g, "");
  const fbUrl = (m.facebook || "").trim();

  const callBtn = document.getElementById("callBtn");
  callBtn.removeAttribute("target");
  setActionLink(callBtn, telHref, Boolean(telHref), "Phone unavailable");
  callBtn.onclick = (e) => {
    e.preventDefault();
    if (telHref) window.location.href = telHref;
  };

  setActionLink(document.getElementById("waBtn"), waNum ? `https://wa.me/${waNum}` : "", Boolean(waNum), "WhatsApp unavailable");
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
  const q = (searchInput?.value || "").trim().toLowerCase();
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

document.getElementById("copyPhoneBtn")?.addEventListener("click", (e) => {
  const phoneToCopy = normalizeBdPhone(activeMember?.phone);
  copyVal(phoneToCopy, e.currentTarget);
});
document.getElementById("copyEmailBtn")?.addEventListener("click", (e) => copyVal(activeMember?.email, e.currentTarget));
searchInput?.addEventListener("input", applyFilter);
clearSearchBtn?.addEventListener("click", () => { searchInput.value = ""; applyFilter(); searchInput.focus(); });
document.getElementById("closeSheetBtn")?.addEventListener("click", closeSheet);
document.getElementById("closeSheetIcon")?.addEventListener("click", closeSheet);
backdrop?.addEventListener("click", (e) => { if (e.target === backdrop) closeSheet(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeSheet(); });
window.addEventListener("resize", fitAllCards);

(async function init() {
  setStatus("Loading Live Sheet...", "0 advisors");
  showBox("Fetching live CSV from Google Sheets...");
  try {
    const url = `${SHEET_CSV_URL}${SHEET_CSV_URL.includes("?") ? "&" : "?"}_t=${Date.now()}`;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    const parsed = csvToMembers(text);
    if (parsed.error) {
      setStatus("CSV Error", "0 advisors");
      return showBox(`<strong>CSV Problem:</strong> ${escapeHtml(parsed.error)}`);
    }
    members = parsed.rows;
    applyFilter();
  } catch (err) {
    setStatus("Fetch Error", "0 advisors");
    showBox(`<strong>Could not fetch CSV:</strong> ${escapeHtml(err?.message || "Network/CORS error")}`);
  }
})();
