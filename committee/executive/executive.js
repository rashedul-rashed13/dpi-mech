// Live Google Sheet CSV URL for Executive Committee:
const SHEET_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vTOpGckSa0h109LeMg19bM3mVvuZnRs9ex7WreHuVb61aBgJ06sm1KJ3AZsi-ih2SCMLpuIFrxXOlxS/pub?gid=1725243208&single=true&output=csv";

let members = [];
let isLoading = false;
let loadError = "";

const memberListEl = document.getElementById("memberList");
const memberCountEl = document.getElementById("memberCount");
const searchInputEl = document.getElementById("searchInput");

const sheetBackdropEl = document.getElementById("sheetBackdrop");
const sheetCloseEl = document.getElementById("sheetClose");
const sheetAvatarEl = document.getElementById("sheetAvatar");
const sheetStarEl = document.getElementById("sheetStar");
const sheetNameEl = document.getElementById("sheetName");
const sheetRoleEl = document.getElementById("sheetRole");
const sheetBatchEl = document.getElementById("sheetBatch");
const sheetSessionEl = document.getElementById("sheetSession");
const sheetCompanyEl = document.getElementById("sheetCompany");
const sheetLocationEl = document.getElementById("sheetLocation");
const sheetPhoneEl = document.getElementById("sheetPhone");
const sheetEmailEl = document.getElementById("sheetEmail");

const btnCallEl = document.getElementById("btnCall");
const btnWhatsappEl = document.getElementById("btnWhatsapp");
const btnEmailEl = document.getElementById("btnEmail");
const btnFacebookEl = document.getElementById("btnFacebook");

function getInitials(name = "") {
  const clean = name.replace(/^(engr\.?|md\.?|mr\.?|ms\.?|dr\.?)\s+/i, "").trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "EC";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function isLeader(designation = "") {
  const d = designation.toLowerCase();
  return d.includes("president") || d.includes("general secretary");
}

function setActionLink(el, href, active) {
  if (active && href) {
    el.href = href;
    el.classList.remove("is-disabled");
    el.removeAttribute("aria-disabled");
  } else {
    el.href = "#";
    el.classList.add("is-disabled");
    el.setAttribute("aria-disabled", "true");
  }
}

function openSheet(member) {
  const leader = isLeader(member.designation);
  const initials = getInitials(member.name);

  sheetAvatarEl.innerHTML = member.photo
    ? `<img src="${member.photo}" alt="${member.name}" />`
    : initials;
  sheetStarEl.hidden = !leader;

  sheetNameEl.textContent = member.name || "Unnamed Member";
  sheetRoleEl.textContent = member.designation || "Member";
  sheetBatchEl.textContent = member.batch ? `Batch ${member.batch}` : "Batch N/A";
  sheetSessionEl.textContent = member.session ? `Session ${member.session}` : "Session N/A";

  sheetCompanyEl.textContent = member.company || "—";
  sheetLocationEl.textContent = member.location || "—";
  sheetPhoneEl.textContent = member.phone || "—";
  sheetEmailEl.textContent = member.email || "—";

  const cleanPhone = (member.phone || "").replace(/[^\d+]/g, "");
  const cleanWa = (member.whatsapp || member.phone || "").replace(/[^\d]/g, "");

  setActionLink(btnCallEl, cleanPhone ? `tel:${cleanPhone}` : "", Boolean(cleanPhone));
  setActionLink(btnWhatsappEl, cleanWa ? `https://wa.me/${cleanWa}` : "", Boolean(cleanWa));
  setActionLink(btnEmailEl, member.email ? `mailto:${member.email}` : "", Boolean(member.email));
  setActionLink(btnFacebookEl, member.facebook || "", Boolean(member.facebook));

  sheetBackdropEl.classList.add("open");
  sheetBackdropEl.setAttribute("aria-hidden", "false");
}

function closeSheet() {
  sheetBackdropEl.classList.remove("open");
  sheetBackdropEl.setAttribute("aria-hidden", "true");
}

function renderList(query = "") {
  const q = query.trim().toLowerCase();
  const filtered = members.filter((m) => {
    if (!q) return true;
    const hay = [
      m.name,
      m.designation,
      m.batch,
      m.session,
      m.company,
      m.location
    ]
      .join(" ")
      .toLowerCase();
    return hay.includes(q);
  });

  memberCountEl.textContent = `${filtered.length} ${filtered.length === 1 ? "Member" : "Members"}`;
  memberListEl.innerHTML = "";

  if (isLoading) {
    memberListEl.innerHTML = `<div class="empty-state">Loading live committee data...</div>`;
    return;
  }

  if (loadError) {
    memberListEl.innerHTML = `<div class="empty-state">${loadError}</div>`;
    return;
  }

  if (!SHEET_CSV_URL) {
    memberListEl.innerHTML = `<div class="empty-state">Configure SHEET_CSV_URL to load live committee data.</div>`;
    return;
  }

  if (filtered.length === 0) {
    memberListEl.innerHTML = `<div class="empty-state">No matching committee members found.</div>`;
    return;
  }

  filtered.forEach((member) => {
    const leader = isLeader(member.designation);
    const card = document.createElement("button");
    card.type = "button";
    card.className = `member-card${leader ? " is-leader" : ""}`;

    const avatarContent = member.photo
      ? `<img src="${member.photo}" alt="${member.name}" />`
      : getInitials(member.name);

    const starHtml = leader ? `<span class="star-badge">&#9733;</span>` : "";
    const metaParts = [
      member.batch ? `Batch ${member.batch}` : "",
      member.company || "",
      member.location || ""
    ].filter(Boolean);

    card.innerHTML = `
      <div class="avatar-wrap">
        <div class="avatar">${avatarContent}</div>
        ${starHtml}
      </div>
      <div class="card-body">
        <div class="card-top">
          <span class="member-name">${member.name}</span>
          <span class="role-chip">${member.designation || "Member"}</span>
        </div>
        <div class="card-sub">${metaParts.join(" &bull; ")}</div>
      </div>
      <span class="card-chevron" aria-hidden="true">&rsaquo;</span>
    `;

    card.addEventListener("click", () => openSheet(member));
    memberListEl.appendChild(card);
  });
}

function parseCSV(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (ch === '"' && inQuotes && next === '"') {
      cell += '"';
      i++;
    } else if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === "," && !inQuotes) {
      row.push(cell.trim());
      cell = "";
    } else if ((ch === "\n" || ch === "\r") && !inQuotes) {
      if (ch === "\r" && next === "\n") i++;
      row.push(cell.trim());
      if (row.some((c) => c !== "")) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }
  if (cell.length || row.length) {
    row.push(cell.trim());
    if (row.some((c) => c !== "")) rows.push(row);
  }

  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.toLowerCase().trim());

  return rows.slice(1).map((cols) => {
    const item = {};
    headers.forEach((h, idx) => {
      item[h] = cols[idx] || "";
    });
    return {
      name: item.name || "",
      designation: item.designation || item.role || "",
      batch: item.batch || "",
      session: item.session || "",
      company: item.company || item.organization || "",
      location: item.location || "",
      phone: item.phone || "",
      whatsapp: item.whatsapp || "",
      email: item.email || "",
      facebook: item.facebook || item.fb || "",
      photo: item.photo || ""
    };
  }).filter((m) => m.name);
}

async function loadSheetData() {
  if (!SHEET_CSV_URL) {
    renderList(searchInputEl.value);
    return;
  }

  isLoading = true;
  loadError = "";
  renderList(searchInputEl.value);

  try {
    const res = await fetch(SHEET_CSV_URL, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const csvText = await res.text();
    members = parseCSV(csvText);
  } catch (err) {
    members = [];
    loadError = "Failed to load live Google Sheet data.";
    console.error("Google Sheet sync error:", err);
  } finally {
    isLoading = false;
    renderList(searchInputEl.value);
  }
}

searchInputEl.addEventListener("input", (e) => renderList(e.target.value));
sheetCloseEl.addEventListener("click", closeSheet);
sheetBackdropEl.addEventListener("click", (e) => {
  if (e.target === sheetBackdropEl) closeSheet();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeSheet();
});

loadSheetData();
