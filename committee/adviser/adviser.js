const SHEET_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vTOpGckSa0h109LeMg19bM3mVvuZnRs9ex7WreHuVb61aBgJ06sm1KJ3AZsi-ih2SCMLpuIFrxXOlxS/pub?gid=814030651&single=true&output=csv";

const listEl = document.getElementById("list");
const searchInput = document.getElementById("searchInput");
const statusSource = document.getElementById("statusSource");
const statusCount = document.getElementById("statusCount");
const backdrop = document.getElementById("sheetBackdrop");

let members = [];

function parseCSV(text) {
  const rows = [];
  let row = [];
  let val = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (ch === '"' && inQuotes && next === '"') {
      val += '"';
      i++;
    } else if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === "," && !inQuotes) {
      row.push(val.trim());
      val = "";
    } else if ((ch === "\n" || ch === "\r") && !inQuotes) {
      if (ch === "\r" && next === "\n") i++;
      row.push(val.trim());
      if (row.some(Boolean)) rows.push(row);
      row = [];
      val = "";
    } else {
      val += ch;
    }
  }
  if (val.length || row.length) {
    row.push(val.trim());
    if (row.some(Boolean)) rows.push(row);
  }

  if (!rows.length) return [];
  const headers = rows[0].map((h) => h.toLowerCase().trim());

  return rows.slice(1).map((cells, idx) => {
    const obj = {};
    headers.forEach((h, i) => {
      obj[h] = (cells[i] || "").trim();
    });
    return {
      id: obj.id || String(idx + 1),
      name: obj.name || "",
      role: obj.role || "Advisor",
      work_designation: obj.work_designation || "",
      company: obj.company || "",
      location: obj.location || "",
      batch: obj.batch || "",
      session: obj.session || "",
      phone: obj.phone || "",
      email: obj.email || "",
      whatsapp: obj.whatsapp || "",
      facebook: obj.facebook || "",
      photo_url: obj.photo_url || ""
    };
  }).filter((m) => m.name);
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}

function avatarFallbackSvg(name) {
  const initial = encodeURIComponent((name || "A").trim().charAt(0).toUpperCase() || "A");
  return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="%23e2f1ec"/><circle cx="32" cy="24" r="11" fill="%230f6b56"/><path d="M12 58c2-12 11-18 20-18s18 6 20 18" fill="%230f6b56"/><text x="53" y="17" font-size="11" font-family="sans-serif" fill="%236b4b16" text-anchor="middle">${initial}</text></svg>`;
}

function renderList(items) {
  listEl.innerHTML = "";
  statusCount.textContent = `${items.length} advisor${items.length === 1 ? "" : "s"}`;

  if (!items.length) {
    listEl.innerHTML = `<div class="card"><div class="card-body"><div class="card-name">No advisor records found.</div></div></div>`;
    return;
  }

  const frag = document.createDocumentFragment();
  items.forEach((m) => {
    const companyLocation = [m.company, m.location].filter(Boolean).join(", ");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "card";
    btn.innerHTML = `
      <div class="avatar">
        <img src="${m.photo_url ? escapeHtml(m.photo_url) : avatarFallbackSvg(m.name)}" alt="${escapeHtml(m.name)}" />
      </div>
      <div class="card-body">
        <div class="card-top">
          <span class="card-name">${escapeHtml(m.name)}</span>
          ${m.role ? `<span class="role-badge">${escapeHtml(m.role)}</span>` : ""}
        </div>
        ${m.work_designation ? `<div class="card-line">${escapeHtml(m.work_designation)}</div>` : ""}
        ${companyLocation ? `<div class="card-sub">${escapeHtml(companyLocation)}</div>` : ""}
      </div>
      <span class="card-chevron" aria-hidden="true">&rsaquo;</span>
    `;
    btn.addEventListener("click", () => openSheet(m));
    frag.appendChild(btn);
  });
  listEl.appendChild(frag);
}

function setActionLink(el, href, enabled) {
  if (!el) return;
  if (enabled && href) {
    el.href = href;
    el.style.opacity = "1";
    el.style.pointerEvents = "auto";
    el.removeAttribute("aria-disabled");
  } else {
    el.href = "#";
    el.style.opacity = "0.4";
    el.style.pointerEvents = "none";
    el.setAttribute("aria-disabled", "true");
  }
}

function cleanPhoneForWa(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  if (!digits) return "";
  return digits.startsWith("0") ? `88${digits}` : digits;
}

function openSheet(m) {
  const avatar = document.getElementById("sheetAvatar");
  avatar.innerHTML = `<img src="${m.photo_url ? escapeHtml(m.photo_url) : avatarFallbackSvg(m.name)}" alt="${escapeHtml(m.name)}" />`;

  document.getElementById("sheetName").textContent = m.name;
  document.getElementById("sheetRole").textContent = m.role || "";

  const workText = [m.work_designation, [m.company, m.location].filter(Boolean).join(", ")]
    .filter(Boolean)
    .join(" • ");
  document.getElementById("workRow").style.display = workText ? "" : "none";
  document.getElementById("sheetWork").textContent = workText;

  const batchSessionText = [
    m.batch && `Batch ${m.batch}`,
    m.session && `Session ${m.session}`
  ].filter(Boolean).join(" • ");
  document.getElementById("batchRow").style.display = batchSessionText ? "" : "none";
  document.getElementById("sheetBatchSession").textContent = batchSessionText;

  document.getElementById("phoneRow").style.display = m.phone ? "" : "none";
  document.getElementById("sheetPhone").textContent = m.phone;

  document.getElementById("emailRow").style.display = m.email ? "" : "none";
  document.getElementById("sheetEmail").textContent = m.email;

  const waNumber = cleanPhoneForWa(m.whatsapp || m.phone);
  setActionLink(document.getElementById("callBtn"), m.phone ? `tel:${m.phone}` : "", Boolean(m.phone));
  setActionLink(document.getElementById("waBtn"), waNumber ? `https://wa.me/${waNumber}` : "", Boolean(waNumber));
  setActionLink(document.getElementById("mailBtn"), m.email ? `mailto:${m.email}` : "", Boolean(m.email));
  setActionLink(document.getElementById("fbBtn"), m.facebook ? m.facebook.trim() : "", Boolean(m.facebook));

  backdrop.hidden = false;
}

function closeSheet() {
  backdrop.hidden = true;
}

async function init() {
  statusSource.textContent = "Loading Sheet...";
  renderList([]);

  try {
    const cacheBustUrl = `${SHEET_CSV_URL}${SHEET_CSV_URL.includes("?") ? "&" : "?"}_t=${Date.now()}`;
    const res = await fetch(cacheBustUrl, { cache: "no-store" });
    if (!res.ok) throw new Error("CSV fetch failed");
    const csv = await res.text();
    members = parseCSV(csv);
    statusSource.textContent = "Live Sheet";
    renderList(members);
  } catch {
    members = [];
    statusSource.textContent = "Sheet Error";
    renderList(members);
  }
}

searchInput.addEventListener("input", () => {
  const q = searchInput.value.trim().toLowerCase();
  if (!q) return renderList(members);
  const filtered = members.filter((m) =>
    [m.name, m.role, m.work_designation, m.company, m.location, m.batch, m.session]
      .join(" ")
      .toLowerCase()
      .includes(q)
  );
  renderList(filtered);
});

document.getElementById("closeSheetBtn").addEventListener("click", closeSheet);
backdrop.addEventListener("click", (e) => {
  if (e.target === backdrop) closeSheet();
});

init();
