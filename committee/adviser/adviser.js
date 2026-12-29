const SHEET_CSV_URL = ""; // Publish to web -> CSV লিংক এখানে বসান
const USE_DEMO_PREVIEW_FALLBACK = true;

const DEMO_MEMBERS = [
  { id: "1", name: "Engr. Md. Rafiqul Islam", role: "Chief Advisor", work_designation: "Principal", company: "Dhaka Polytechnic Institute", location: "Dhaka", batch: "", session: "", phone: "+8801711000001", email: "rafiqul@example.org", whatsapp: "8801711000001", facebook: "https://facebook.com", photo_url: "" },
  { id: "2", name: "Prof. Dr. ABM Kamrul Hasan", role: "Senior Advisor", work_designation: "Dean, Faculty of Mechanical Systems", company: "National Institute of Industrial Research", location: "Dhaka", batch: "1992", session: "1991-92", phone: "+8801711000002", email: "kamrul@example.org", whatsapp: "8801711000002", facebook: "", photo_url: "" },
  { id: "3", name: "Engr. Tariq Mahmud", role: "Advisor", work_designation: "Chief Engineer (Grid Maintenance)", company: "Power Grid Company of Bangladesh", location: "Dhaka", batch: "1995", session: "1994-95", phone: "+8801711000003", email: "tariq@example.org", whatsapp: "", facebook: "https://facebook.com", photo_url: "" },
  { id: "4", name: "Engr. Farhana Yasmin", role: "Advisor", work_designation: "Executive Director", company: "Apex Industrial Engineering", location: "Gazipur", batch: "1998", session: "1997-98", phone: "+8801711000004", email: "farhana@example.org", whatsapp: "8801711000004", facebook: "https://facebook.com", photo_url: "" },
  { id: "5", name: "Engr. Mahbubur Rahman", role: "Advisor", work_designation: "Superintending Engineer", company: "Bangladesh Railway Workshop", location: "Saidpur", batch: "1994", session: "1993-94", phone: "+8801711000005", email: "mahbub@example.org", whatsapp: "8801711000005", facebook: "", photo_url: "" },
  { id: "6", name: "Engr. Nusrat Jahan", role: "Advisor", work_designation: "Head of Quality & Safety", company: "Karnaphuli Shipyard Ltd.", location: "Chattogram", batch: "2001", session: "2000-01", phone: "+8801711000006", email: "nusrat@example.org", whatsapp: "", facebook: "", photo_url: "" },
  { id: "7", name: "Engr. Shamsul Haque", role: "Advisor", work_designation: "General Manager (Plant Ops)", company: "Jamuna Fertilizer Co. Ltd.", location: "Jamalpur", batch: "1991", session: "1990-91", phone: "+8801711000007", email: "shamsul@example.org", whatsapp: "8801711000007", facebook: "https://facebook.com", photo_url: "" },
  { id: "8", name: "Engr. Tanvir Ahmed", role: "Advisor", work_designation: "Director, HVAC & MEP", company: "Delta Building Systems", location: "Dhaka", batch: "2003", session: "2002-03", phone: "+8801711000008", email: "tanvir@example.org", whatsapp: "8801711000008", facebook: "", photo_url: "" },
  { id: "9", name: "Engr. Kazi Moniruzzaman", role: "Advisor", work_designation: "Former Chief Inspector", company: "Dept. of Inspection for Factories", location: "Dhaka", batch: "", session: "", phone: "+8801711000009", email: "monir@example.org", whatsapp: "", facebook: "https://facebook.com", photo_url: "" },
  { id: "10", name: "Engr. Sabrina Akter", role: "Advisor", work_designation: "Lead Automation Specialist", company: "Square Pharmaceuticals", location: "Pabna", batch: "2005", session: "2004-05", phone: "+8801711000010", email: "sabrina@example.org", whatsapp: "8801711000010", facebook: "", photo_url: "" },
  { id: "11", name: "Engr. Rezaul Karim", role: "Advisor", work_designation: "Deputy General Manager", company: "Beximco Textiles", location: "Dhaka", batch: "1997", session: "1996-97", phone: "+8801711000011", email: "rezaul@example.org", whatsapp: "8801711000011", facebook: "https://facebook.com", photo_url: "" },
  { id: "12", name: "Engr. Ashraful Alam", role: "Advisor", work_designation: "Principal Consultant", company: "Padma Infrastructure Advisory", location: "Khulna", batch: "1996", session: "1995-96", phone: "+8801711000012", email: "ashraful@example.org", whatsapp: "", facebook: "", photo_url: "" },
  { id: "13", name: "Engr. Salma Begum", role: "Advisor", work_designation: "Senior Trainer", company: "BTEB Technical Resource Cell", location: "Dhaka", batch: "2000", session: "1999-00", phone: "+8801711000013", email: "salma@example.org", whatsapp: "8801711000013", facebook: "https://facebook.com", photo_url: "" },
  { id: "14", name: "Engr. Zahidul Islam", role: "Advisor", work_designation: "Head of Turbine Maintenance", company: "Ashuganj Power Station", location: "Brahmanbaria", batch: "1999", session: "1998-99", phone: "+8801711000014", email: "zahid@example.org", whatsapp: "8801711000014", facebook: "", photo_url: "" },
  { id: "15", name: "Engr. Nazmul Hossain", role: "Advisor", work_designation: "Managing Partner", company: "Rajshahi Precision Works", location: "Rajshahi", batch: "2002", session: "2001-02", phone: "+8801711000015", email: "nazmul@example.org", whatsapp: "", facebook: "https://facebook.com", photo_url: "" }
];

const listEl = document.getElementById("list");
const searchInput = document.getElementById("searchInput");
const statusText = document.getElementById("statusText");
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
  });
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

function renderList(items) {
  listEl.innerHTML = "";
  if (!items.length) {
    listEl.innerHTML = `<div class="card">No matching advisor found.</div>`;
    return;
  }

  const frag = document.createDocumentFragment();
  items.forEach((m) => {
    const companyLocation = [m.company, m.location].filter(Boolean).join(", ");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "card";
    btn.innerHTML = `
      <div class="card-line-1">${escapeHtml(m.name)}${m.role ? ` - ${escapeHtml(m.role)}` : ""}</div>
      ${m.work_designation ? `<div class="card-line-2">${escapeHtml(m.work_designation)}</div>` : ""}
      ${companyLocation ? `<div class="card-line-3">${escapeHtml(companyLocation)}</div>` : ""}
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
  if (m.photo_url) {
    avatar.innerHTML = `<img src="${escapeHtml(m.photo_url)}" alt="${escapeHtml(m.name)}" />`;
  } else {
    avatar.textContent = (m.name || "A").trim().charAt(0).toUpperCase();
  }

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
  members = USE_DEMO_PREVIEW_FALLBACK ? DEMO_MEMBERS : [];
  statusText.textContent = `Demo Preview • ${members.length} advisors`;
  renderList(members);

  if (!SHEET_CSV_URL) return;

  try {
    const res = await fetch(SHEET_CSV_URL);
    const csv = await res.text();
    const parsed = parseCSV(csv);
    if (parsed.length) {
      members = parsed;
      statusText.textContent = `Live Sheet • ${members.length} advisors`;
      renderList(members);
    }
  } catch {
    statusText.textContent = `Fallback Preview • ${members.length} advisors`;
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
