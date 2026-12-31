const CSV_SOURCES = {
  students: "https://docs.google.com/spreadsheets/d/e/2PACX-1vREKJsovPnWT8LaEjAgD3eqROGW1h1sSL4L_mxm0C9UVp_NrLmrIZp4zpFc_s-7oxRo2_j4e9s2eYOb/pub?gid=0&single=true&output=csv",
  teachers: "https://docs.google.com/spreadsheets/d/e/2PACX-1vREKJsovPnWT8LaEjAgD3eqROGW1h1sSL4L_mxm0C9UVp_NrLmrIZp4zpFc_s-7oxRo2_j4e9s2eYOb/pub?gid=30757340&single=true&output=csv"
};

function hydrateMember(member) {
  const rawId = String(member.id || "").trim();
  const slashIndex = rawId.indexOf("/");
  const alumniId = String(member.alumniId || (slashIndex >= 0 ? rawId.slice(0, slashIndex) : rawId)).trim();
  const batchId = String(member.batchId || (slashIndex >= 0 ? rawId.slice(slashIndex + 1) : "")).trim();
  return {
    ...member,
    alumniId,
    batchId
  };
}

function parseCSV(text) {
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
    } else if (ch === "\r" && next === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
      i++;
    } else if (ch === "\n" || ch === "\r") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

function normalizeHeader(h) {
  return String(h || "").trim().toLowerCase().replace(/[^a-z0-9]/g, "");
}

function pickField(map, keys) {
  for (const k of keys) {
    const val = map[normalizeHeader(k)];
    if (val !== undefined && String(val).trim() !== "") return String(val).trim();
  }
  return "";
}

function mapCSVToMembers(csvText, defaultCategory) {
  const grid = parseCSV(csvText || "");
  if (grid.length < 2) return [];
  const headers = grid[0];

  return grid
    .slice(1)
    .map(cells => {
      const map = {};
      headers.forEach((h, idx) => {
        map[normalizeHeader(h)] = cells[idx] ?? "";
      });

      const alumniIdRaw = pickField(map, ["alumniid", "id"]);
      const batchIdRaw = pickField(map, ["batchid", "batch"]);
      const name = pickField(map, ["name", "fullname"]);
      if (!name && !alumniIdRaw) return null;

      const combinedId = alumniIdRaw.includes("/")
        ? alumniIdRaw
        : [alumniIdRaw, batchIdRaw].filter(Boolean).join("/");

      const publicRaw = pickField(map, ["publichide", "contactpublic", "public"]).toLowerCase();
      const contactPublic = !["no", "false", "0", "hide", "hidden"].includes(publicRaw);

      const profession = pickField(map, ["profession"]);
      const comboRoleOrg = pickField(map, ["designationdepartment", "designation", "department"]);
      const comboOrgUni = pickField(map, ["organizationuniversity", "organization", "university"]);
      const isStudent = /^students?$/i.test(profession);

      return hydrateMember({
        id: combinedId,
        alumniId: alumniIdRaw,
        batchId: batchIdRaw,
        name,
        category: pickField(map, ["category"]) || defaultCategory,
        session: pickField(map, ["session"]),
        passingYear: pickField(map, ["passingyear", "passing year", "year"]),
        bloodGroup: pickField(map, ["bloodgroup", "blood"]),
        status: pickField(map, ["status"]),
        district: pickField(map, ["district"]),
        upazila: pickField(map, ["upazila"]),
        division: pickField(map, ["division"]),
        trade: pickField(map, ["trade", "technology"]) || "Mechanical Technology",
        lastExam: pickField(map, ["lastexam", "last exam"]) || "Diploma in Engineering",
        institute: pickField(map, ["institute"]) || "Dhaka Govt. Polytechnic Institute",
        profession,
        designation: isStudent ? "" : comboRoleOrg,
        department: isStudent ? comboRoleOrg : pickField(map, ["department"]),
        organization: isStudent ? "" : comboOrgUni,
        university: isStudent ? comboOrgUni : pickField(map, ["university"]),
        workLocation: pickField(map, ["location", "worklocation"]),
        role: pickField(map, ["responsible", "role"]),
        memberSince: pickField(map, ["membership", "membersince", "membersincedate"]),
        contactPublic,
        contact: pickField(map, ["contract", "contact", "phone"]),
        email: pickField(map, ["email"]),
        facebook: pickField(map, ["facebook"]),
        linkedin: pickField(map, ["linkedin"]),
        address: pickField(map, ["address"]),
        photo: pickField(map, ["photo", "image", "avatar"]),
        cover: pickField(map, ["cover", "coverphoto", "coverimage", "banner"])
      });
    })
    .filter(Boolean);
}

async function loadCSVWithCache(url, cacheKey, defaultCategory) {
  const cachedText = sessionStorage.getItem(cacheKey);
  if (cachedText) {
    const cachedMembers = mapCSVToMembers(cachedText, defaultCategory);
    if (cachedMembers.length > 0) return cachedMembers;
  }

  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const csvText = await res.text();
  sessionStorage.setItem(cacheKey, csvText);
  return mapCSVToMembers(csvText, defaultCategory);
}

const profileContent = document.getElementById("profileContent");
const toastMsg = document.getElementById("toastMsg");
let currentProfileMember = null;
let activeProfileTab = "all";
let toastTimer = null;

function showToast(msg, variant = "default") {
  if (!toastMsg) return;
  toastMsg.textContent = msg;
  toastMsg.classList.toggle("toast-success", variant === "success");
  toastMsg.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastMsg.classList.add("hidden");
    toastMsg.classList.remove("toast-success");
  }, 2200);
}

function getInitials(name) {
  if (!name) return "";
  const parts = name.replace(/^Engr\.\s*/i, "").trim().split(/\s+/);
  return parts.slice(0, 2).map(p => p[0].toUpperCase()).join("");
}

function hasAlumniId(member) {
  const id = String(member && member.alumniId ? member.alumniId : "").trim();
  return Boolean(id && id !== "-" && id.toLowerCase() !== "verification on process");
}

function isSuspendStatus(member) {
  const s = String(member && member.status ? member.status : "").trim().toLowerCase();
  return s === "suspend" || s === "suspended";
}

function isVerifiedStatus(member) {
  if (isSuspendStatus(member)) return false;
  return hasAlumniId(member);
}

function isPendingStatus(member) {
  if (isSuspendStatus(member)) return false;
  return !hasAlumniId(member);
}

function getStatusTheme(member) {
  if (isSuspendStatus(member)) {
    return {
      key: "suspend",
      tickClass: "suspend",
      tickLabel: "Suspended Account",
      sinceText: "Account Suspended",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`
    };
  }
  if (isPendingStatus(member)) {
    return {
      key: "pending",
      tickClass: "pending",
      tickLabel: "Verification on Process",
      sinceText: "Verification on Process",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>`
    };
  }
  return {
    key: "verified",
    tickClass: "verified",
    tickLabel: "Verified Alumni",
    sinceText: "Verified Alumni",
    icon: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M22.5 12c0-1.36-.69-2.56-1.74-3.27.26-1.6-.29-3.29-1.52-4.38-1.23-1.09-2.95-1.39-4.48-.83C13.99 2.57 12.97 2 11.85 2s-2.14.57-2.91 1.52c-1.53-.56-3.25-.26-4.48.83-1.23 1.09-1.78 2.78-1.52 4.38C1.49 9.44.8 10.64.8 12s.69 2.56 1.74 3.27c-.26 1.6.29 3.29 1.52 4.38 1.23 1.09 2.95 1.39 4.48.83.77.95 1.79 1.52 2.91 1.52s2.14-.57 2.91-1.52c1.53.56 3.25.26 4.48-.83 1.23-1.09 1.78-2.78 1.52-4.38 1.05-.71 1.74-1.91 1.74-3.27z"/><path fill="#ffffff" d="M10.45 16.05l-3.2-3.2 1.45-1.45 1.75 1.75 4.6-4.6 1.45 1.45-6.05 6.05z"/></svg>`
  };
}

function getDisplayAlumniId(member) {
  if (isSuspendStatus(member)) {
    return member.alumniId || member.id || "-";
  }
  if (!hasAlumniId(member)) return "Verification on Process";
  return member.alumniId;
}

function animateTickTooltipLetters(tooltipEl, text) {
  if (!tooltipEl) return;
  tooltipEl.innerHTML = "";
  Array.from(String(text || "")).forEach((ch, idx) => {
    const span = document.createElement("span");
    span.className = "status-letter";
    span.textContent = ch === " " ? "\u00A0" : ch;
    span.style.animationDelay = `${idx * 45}ms`;
    tooltipEl.appendChild(span);
  });
}

function resetTickTooltipReveal(wrapEl, tooltipEl, text) {
  if (wrapEl) wrapEl.classList.remove("revealed", "show-tooltip");
  if (tooltipEl) tooltipEl.textContent = text || "";
}

function normalizeBDPhone(raw) {
  if (!raw) return { display: "-", copyText: "", telHref: "", waHref: "", valid: false };
  let digits = String(raw).replace(/\D/g, "");
  if (digits.startsWith("880") && digits.length === 13) digits = digits.slice(3);
  else if (digits.startsWith("0") && digits.length === 11) digits = digits.slice(1);
  if (/^1[3-9]\d{8}$/.test(digits)) {
    const formatted = `+880 ${digits.slice(0, 4)}-${digits.slice(4, 10)}`;
    const intl = `880${digits}`;
    return { display: formatted, copyText: formatted, telHref: `tel:+${intl}`, waHref: `https://wa.me/${intl}`, valid: true };
  }
  const fallback = String(raw).trim() || "-";
  return { display: fallback, copyText: fallback, telHref: "", waHref: "", valid: false };
}

const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function formatMemberSinceDate(raw) {
  const trimmed = String(raw || "").trim();
  if (!trimmed) return "";
  const iso = trimmed.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if (iso) {
    const day = String(Number(iso[3])).padStart(2, "0");
    const month = MONTH_SHORT[Number(iso[2]) - 1];
    if (month) return `${day}-${month}-${iso[1]}`;
  }
  const dmy = trimmed.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/);
  if (dmy) {
    const day = String(Number(dmy[1])).padStart(2, "0");
    const month = MONTH_SHORT[Number(dmy[2]) - 1];
    if (month) return `${day}-${month}-${dmy[3]}`;
  }
  return trimmed;
}

function copyTextToClipboard(text, label = "Text") {
  if (!text) return;
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand("copy");
    showToast(`${label} copied: ${text}`);
  } catch (e) {
    showToast(`Could not copy ${label.toLowerCase()}`);
  }
  document.body.removeChild(ta);
}

function normalizeSocialUrl(raw, platform) {
  if (!raw) return { fullUrl: "", displayUrl: "" };
  const trimmed = String(raw).trim();
  if (!trimmed || trimmed === "-") return { fullUrl: "", displayUrl: "" };
  let fullUrl = trimmed;
  if (!/^https?:\/\//i.test(fullUrl)) {
    const cleaned = fullUrl.replace(/^\/+/, "");
    fullUrl = platform === "facebook"
      ? (cleaned.toLowerCase().includes("facebook.com") ? `https://${cleaned.replace(/^www\./i, "www.")}` : `https://www.facebook.com/${cleaned}`)
      : (cleaned.toLowerCase().includes("linkedin.com") ? `https://${cleaned.replace(/^www\./i, "www.")}` : `https://www.linkedin.com/in/${cleaned}`);
  }
  try {
    const parsed = new URL(fullUrl);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return { fullUrl: "", displayUrl: "" };
    }
    return { fullUrl: parsed.toString(), displayUrl: parsed.toString().replace(/^https?:\/\//i, "") };
  } catch (e) {
    return { fullUrl: "", displayUrl: "" };
  }
}

const ICONS = {
  copy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
  check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`,
  linkedin: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/></svg>`,
  phone: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02l-2.2 2.2z"/></svg>`,
  mail: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z"/></svg>`,
  whatsapp: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm0 18.18h-.01a8.23 8.23 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.24 8.24 0 0 1-1.26-4.41c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.83 2.42a8.19 8.19 0 0 1 2.41 5.83c0 4.55-3.7 8.26-8.24 8.26zm4.52-6.17c-.25-.12-1.47-.72-1.7-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.38-1.72-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.42h-.48c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07s.89 2.4 1.01 2.57c.12.17 1.75 2.67 4.24 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.08.15-1.18-.06-.1-.23-.17-.48-.29z"/></svg>`,
  facebook: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12z"/></svg>`
};

function renderDesignBSections(m, tab) {
  const phoneInfo = normalizeBDPhone(m.contact);
  const rawPhoneCopy = (m.phone && String(m.phone).trim()) || (phoneInfo.copyText && phoneInfo.copyText !== "-" ? phoneInfo.copyText : "");
  const email = m.email && String(m.email).trim() ? m.email.trim() : "";
  const mailHref = email ? `mailto:${email}` : "";
  const fbInfo = normalizeSocialUrl(m.facebook, "facebook");
  const liInfo = normalizeSocialUrl(m.linkedin, "linkedin");
  const fbCopyValue = fbInfo.fullUrl || (m.facebook && String(m.facebook).trim()) || "";
  const liCopyValue = liInfo.fullUrl || (m.linkedin && String(m.linkedin).trim()) || "";
  const hasWhatsApp = Boolean(phoneInfo.valid && phoneInfo.waHref);
  const hasEmail = Boolean(email);
  const hasFacebook = Boolean(fbInfo.fullUrl);
  const hasLinkedIn = Boolean(liInfo.fullUrl);

  const baseSlots = hasLinkedIn
    ? [
        { key: "whatsapp", available: hasWhatsApp },
        { key: "email", available: hasEmail },
        { key: "facebook", available: hasFacebook },
        { key: "linkedin", available: hasLinkedIn }
      ]
    : [
        { key: "call", available: Boolean(phoneInfo.valid && phoneInfo.telHref) },
        { key: "whatsapp", available: hasWhatsApp },
        { key: "email", available: hasEmail },
        { key: "facebook", available: hasFacebook }
      ];

  const resolvedKeys = [];
  for (const slot of baseSlots) {
    const key = slot.available ? slot.key : "call";
    if (key === "call" && resolvedKeys.includes("call")) continue;
    resolvedKeys.push(key);
  }

  const renderActionBtn = (key) => {
    if (key === "call") {
      const canCall = Boolean(phoneInfo.valid && phoneInfo.telHref);
      return `<a class="b-action-icon-btn call ${canCall ? "" : "disabled"}" href="${phoneInfo.telHref || "#"}" ${canCall ? "" : 'aria-disabled="true" tabindex="-1"'}>${ICONS.phone} Call</a>`;
    }
    if (key === "whatsapp") return `<a class="b-action-icon-btn whatsapp ${hasWhatsApp ? "" : "disabled"}" href="${phoneInfo.waHref || "#"}" ${hasWhatsApp ? 'target="_blank" rel="noopener noreferrer"' : 'aria-disabled="true" tabindex="-1"'}>${ICONS.whatsapp} WhatsApp</a>`;
    if (key === "email") return `<a class="b-action-icon-btn email ${hasEmail ? "" : "disabled"}" href="${mailHref || "#"}" ${hasEmail ? "" : 'aria-disabled="true" tabindex="-1"'}>${ICONS.mail} Email</a>`;
    if (key === "facebook") return `<a class="b-action-icon-btn facebook safe-social-link ${hasFacebook ? "" : "disabled"}" href="${fbInfo.fullUrl || "#"}" data-platform="Facebook" data-url="${fbInfo.fullUrl}" ${hasFacebook ? 'target="_blank" rel="noopener noreferrer"' : 'aria-disabled="true" tabindex="-1"'}>${ICONS.facebook} Facebook</a>`;
    return `<a class="b-action-icon-btn linkedin safe-social-link ${hasLinkedIn ? "" : "disabled"}" href="${liInfo.fullUrl || "#"}" data-platform="LinkedIn" data-url="${liInfo.fullUrl}" ${hasLinkedIn ? 'target="_blank" rel="noopener noreferrer"' : 'aria-disabled="true" tabindex="-1"'}>${ICONS.linkedin} LinkedIn</a>`;
  };

  const isSingleRow = resolvedKeys.length <= 3;
  const actionButtonsHTML = resolvedKeys.map(renderActionBtn).join("");

  const isSuspended = isSuspendStatus(m);
  const isVerified = isVerifiedStatus(m);
  const isPending = isPendingStatus(m);

  const formattedSinceDate = formatMemberSinceDate(m.memberSince);
  const showMemberSince = isVerified || isSuspended;
  const membershipStatusLabel = isSuspended
    ? "Suspended"
    : (isVerified ? "Verified" : "Verification on Process");

  const contactPublic = m.contactPublic !== false;
  const alumniIdDisplay = getDisplayAlumniId(m);
  const show = (key) => tab === "all" || tab === key;

  const lastExamVal = m.lastExam || "Diploma in Engineering";
  const instituteVal = m.institute || "Dhaka Govt. Polytechnic Institute";
  const tradeVal = m.trade || "Mechanical Technology";

  return `
    ${show("personal") ? `
      <section class="b-panel" data-section="personal">
        <h2 class="b-panel-title">Personal Information</h2>
        <div class="profile-grid">
          <div class="profile-grid-item full-width profile-name-blood-row">
            <div><small>Full Name</small><strong>${m.name || "-"}</strong></div>
            <div style="text-align:right;"><small>Blood Group</small><span class="profile-blood-badge">${m.bloodGroup || "-"}</span></div>
          </div>
          <div class="profile-grid-item"><small>Alumni ID</small><strong style="${isPending ? "color:#9e670b;" : isSuspended ? "color:#b91c1c;" : ""}">${alumniIdDisplay}</strong></div>
          <div class="profile-grid-item"><small>Batch ID</small><strong>${m.batchId || "-"}</strong></div>
          <div class="profile-grid-item"><small>Category</small><strong>${m.category || "-"}</strong></div>
          <div class="profile-grid-item"><small>Upazila</small><strong>${m.upazila || "-"}</strong></div>
          <div class="profile-grid-item"><small>District</small><strong>${m.district || "-"}</strong></div>
          <div class="profile-grid-item"><small>Division</small><strong>${m.division || "-"}</strong></div>
        </div>
      </section>
    ` : ""}
    ${show("education") ? `
      <section class="b-panel" data-section="education">
        <h2 class="b-panel-title">Educational Information</h2>
        <div class="profile-grid">
          <div class="profile-grid-item full-width"><small>Institute</small><strong>${instituteVal}</strong></div>
          <div class="profile-grid-item"><small>Last Exam</small><strong>${lastExamVal}</strong></div>
          <div class="profile-grid-item"><small>Trade / Technology</small><strong>${tradeVal}</strong></div>
          <div class="profile-grid-item"><small>Session</small><strong>${m.session || "-"}</strong></div>
          <div class="profile-grid-item"><small>Passing Year</small><strong>${m.passingYear || "-"}</strong></div>
        </div>
      </section>
    ` : ""}
    ${show("career") ? `
      <section class="b-panel" data-section="career">
        <h2 class="b-panel-title">Professional Information</h2>
        ${(() => {
          const isStudent = /^(students?)$/i.test(String(m.profession || "").trim());
          const secondLabel = isStudent ? "Department" : "Designation";
          const secondValue = isStudent ? (m.department || "-") : (m.designation || "-");
          const thirdLabel = isStudent ? "University / Institute" : "Organization";
          const thirdValue = isStudent ? (m.university || "-") : (m.organization || "-");

          return `
            <div class="profile-grid profile-grid-career">
              <div class="profile-grid-item"><small>Profession</small><strong>${m.profession || "-"}</strong></div>
              <div class="profile-grid-item"><small>${secondLabel}</small><strong>${secondValue}</strong></div>
              <div class="profile-grid-item"><small>${thirdLabel}</small><strong>${thirdValue}</strong></div>
              <div class="profile-grid-item"><small>Location</small><strong>${m.workLocation || "-"}</strong></div>
            </div>
          `;
        })()}
      </section>
      <section class="b-panel" data-section="association">
        <h2 class="b-panel-title">Association Information</h2>
        ${m.role ? `<div class="b-assoc-banner">Designation in Association: ${m.role}</div>` : ""}
        <div class="profile-grid">
          <div class="profile-grid-item"><small>Membership Status</small><strong style="${isPending ? "color:#9e670b;" : isSuspended ? "color:#b91c1c;" : ""}">${membershipStatusLabel}</strong></div>
          ${showMemberSince ? `<div class="profile-grid-item"><small>Member Since</small><strong>${formattedSinceDate || "-"}</strong></div>` : ""}
        </div>
      </section>
    ` : ""}
    ${show("contact") ? `
      <section class="b-panel" data-section="contact">
        <h2 class="b-panel-title">Contact Information</h2>
        ${contactPublic ? `
          <div class="b-kv-list">
            <div class="b-kv-row">
              <div class="b-kv-url-stack">
                <div class="b-kv-label-row">
                  <strong>Contact</strong>
                  <span class="b-kv-sep" aria-hidden="true">-</span>
                  ${rawPhoneCopy
                    ? `<button type="button" class="b-copy-btn b-copy-btn-sm" data-copy-value="${rawPhoneCopy}" data-copy-label="Contact" data-copy-icon="phone" data-copy-text="Click to Copy Contact">${ICONS.phone}<span>Click to Copy Contact</span></button>`
                    : `<span style="display:inline-flex;align-items:center;color:#101d39;">${ICONS.phone}</span>`}
                </div>
                ${phoneInfo.telHref ? `<a href="${phoneInfo.telHref}">${phoneInfo.display}</a>` : `<strong>${phoneInfo.display}</strong>`}
              </div>
            </div>
            <div class="b-kv-row">
              <div class="b-kv-url-stack">
                <div class="b-kv-label-row">
                  <strong>Email</strong>
                  <span class="b-kv-sep" aria-hidden="true">-</span>
                  ${email
                    ? `<button type="button" class="b-copy-btn b-copy-btn-sm" data-copy-value="${email}" data-copy-label="Email" data-copy-icon="mail" data-copy-text="Click to Copy Email">${ICONS.mail}<span>Click to Copy Email</span></button>`
                    : `<span style="display:inline-flex;align-items:center;color:#1d5bb8;">${ICONS.mail}</span>`}
                </div>
                ${email ? `<a href="${mailHref}">${email}</a>` : `<strong>-</strong>`}
              </div>
            </div>
            <div class="b-kv-row">
              <div class="b-kv-url-stack">
                <div class="b-kv-label-row">
                  <strong>Facebook</strong>
                  <span class="b-kv-sep" aria-hidden="true">-</span>
                  ${fbCopyValue
                    ? `<button type="button" class="b-copy-btn b-copy-btn-sm" data-copy-value="${fbCopyValue}" data-copy-label="Facebook Url" data-copy-icon="facebook" data-copy-text="Click to Copy Facebook Url">${ICONS.facebook}<span>Click to Copy Facebook Url</span></button>`
                    : `<span style="display:inline-flex;align-items:center;color:#1877f2;">${ICONS.facebook}</span>`}
                </div>
                ${hasFacebook ? `<a href="${fbInfo.fullUrl}" target="_blank" rel="noopener noreferrer">${fbInfo.displayUrl}</a>` : `<strong>-</strong>`}
              </div>
            </div>
            <div class="b-kv-row">
              <div class="b-kv-url-stack">
                <div class="b-kv-label-row">
                  <strong>LinkedIn</strong>
                  <span class="b-kv-sep" aria-hidden="true">-</span>
                  ${liCopyValue
                    ? `<button type="button" class="b-copy-btn b-copy-btn-sm" data-copy-value="${liCopyValue}" data-copy-label="LinkedIn Url" data-copy-icon="linkedin" data-copy-text="Click to Copy LinkedIn Url">${ICONS.linkedin}<span>Click to Copy LinkedIn Url</span></button>`
                    : `<span style="display:inline-flex;align-items:center;color:#0a66c2;">${ICONS.linkedin}</span>`}
                </div>
                ${hasLinkedIn ? `<a href="${liInfo.fullUrl}" target="_blank" rel="noopener noreferrer">${liInfo.displayUrl}</a>` : `<strong>-</strong>`}
              </div>
            </div>
            <div class="b-kv-row b-kv-row-address">
              <span>Address</span>
              <strong>${m.address || "-"}</strong>
            </div>
          </div>
          <div class="b-contact-actions ${isSingleRow ? "single-row" : ""}" aria-label="Quick Contact Actions">
            ${actionButtonsHTML}
          </div>
        ` : `
          <div class="b-privacy-notice" role="status">
            <p class="b-privacy-notice-bn">ব্যবহারকারী তার ব্যক্তিগত তথ্য সর্বজনীনভাবে প্রকাশ না করায়, তার ব্যক্তিগত গোপনীয়তা ও পছন্দের প্রতি সম্মান জানিয়ে তথ্যটি প্রদর্শন করা হচ্ছে না।</p>
            <p class="b-privacy-notice-en">This user has chosen not to make their contact details public. Out of respect for their privacy, this information is hidden.</p>
          </div>
        `}
      </section>
    ` : ""}
  `;
}

function bindProfileSectionEvents(sectionsMount) {
  sectionsMount.querySelectorAll(".b-copy-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const val = btn.dataset.copyValue || "";
      const label = btn.dataset.copyLabel || "Text";
      const defaultText = btn.dataset.copyText || "Copy";
      const fieldIcon = ICONS[btn.dataset.copyIcon] || ICONS.copy;
      copyTextToClipboard(val, label);
      btn.classList.add("copied");
      btn.innerHTML = `${ICONS.check}<span>Copied</span>`;
      clearTimeout(btn._copyResetTimer);
      btn._copyResetTimer = setTimeout(() => {
        btn.classList.remove("copied");
        btn.innerHTML = `${fieldIcon}<span>${defaultText}</span>`;
      }, 1600);
    });
  });

  sectionsMount.querySelectorAll(".safe-social-link").forEach(link => {
    link.addEventListener("click", (e) => {
      const url = (link.dataset.url || link.getAttribute("href") || "").trim();
      if (!url || url === "#" || link.classList.contains("disabled")) {
        e.preventDefault();
        const platform = link.dataset.platform || "Profile";
        showToast(`${platform} link is not available`);
      }
    });
  });
}

function findMemberInList(list, queryId, queryCategory) {
  const members = (list || []).map(hydrateMember);
  const byCat = queryCategory
    ? members.filter(m => String(m.category || "").toLowerCase() === queryCategory.toLowerCase())
    : members;
  const pool = byCat.length ? byCat : members;

  return (
    pool.find(m => m.alumniId.toLowerCase() === queryId.toLowerCase()) ||
    pool.find(m => String(m.id || "").toLowerCase() === queryId.toLowerCase()) ||
    null
  );
}

function renderProfileStateMessage(message, subMessage = "") {
  document.title = "Alumni Profile | Mechanical Alumni Association";
  profileContent.innerHTML = `
    <section class="b-panel" style="text-align:center; padding:28px 20px;">
      <p style="margin:0; font-size:13.5px; font-weight:700; color:#101d39; line-height:1.6;">${message}</p>
      ${subMessage ? `<p style="margin:6px 0 0; font-size:12px; color:#4f5f7b; line-height:1.6;">${subMessage}</p>` : ""}
    </section>
  `;
}

function renderProfilePage(m) {
  currentProfileMember = hydrateMember(m);
  document.title = `${currentProfileMember.name || "Alumni Profile"} | Mechanical Alumni Association`;

  const avatarHTML = currentProfileMember.photo
    ? `<img class="avatar-img" src="${currentProfileMember.photo}" alt="${currentProfileMember.name || ""}" />`
    : getInitials(currentProfileMember.name);

  const rawCover = String(currentProfileMember.cover || "").trim();
  const safeCoverUrl = rawCover ? encodeURI(rawCover).replace(/'/g, "%27") : "";
  const bannerClass = safeCoverUrl ? "b-banner has-cover" : "b-banner";
  const bannerStyle = safeCoverUrl
    ? ` style="background-image: url('${safeCoverUrl}');"`
    : "";

  const statusTheme = getStatusTheme(currentProfileMember);
  const isVerified = isVerifiedStatus(currentProfileMember);
  const isPending = isPendingStatus(currentProfileMember);
  const isSuspended = isSuspendStatus(currentProfileMember);
  const tickLabel = statusTheme.tickLabel;
  const tickClass = statusTheme.tickClass;
  const tickIcon = statusTheme.icon;
  const memberSinceDate = formatMemberSinceDate(currentProfileMember.memberSince);
  const secondaryStatusLine = isVerified
    ? (memberSinceDate ? `Verified Alumni Since - ${memberSinceDate}` : statusTheme.sinceText)
    : (isSuspended
        ? (memberSinceDate ? `Account Suspended (Member Since - ${memberSinceDate})` : statusTheme.sinceText)
        : "");

  const tabs = [
    { id: "all", label: "All Info" },
    { id: "personal", label: "Personal" },
    { id: "education", label: "Education" },
    { id: "career", label: "Career" },
    { id: "contact", label: "Contact" }
  ];
  const alumniIdDisplay = getDisplayAlumniId(currentProfileMember);
  const idParts = [];
  if (alumniIdDisplay) idParts.push(`Alumni ID: ${alumniIdDisplay}`);
  if (currentProfileMember.batchId) idParts.push(`Batch ID: ${currentProfileMember.batchId}`);
  const pipeIdLine = idParts.join(" | ");

  const tickHTML = tickIcon ? `
    <span class="verified-tick-wrap" id="verifiedTickWrap">
      <button
        type="button"
        id="verifiedTickBtn"
        class="verified-tick-btn ${tickClass}"
        title="${tickLabel}"
        aria-label="${tickLabel}"
        aria-describedby="verifiedTickTooltip"
      >${tickIcon}</button>
      <span class="verified-tick-tooltip" id="verifiedTickTooltip" role="tooltip">${tickLabel}</span>
    </span>
  ` : "";

  profileContent.innerHTML = `
    <section class="b-hero">
      <div class="${bannerClass}"${bannerStyle}></div>
      <div class="b-avatar">${avatarHTML}</div>
      <div class="b-hero-body">
        <div class="b-name-row">
          <h1 class="b-name">${currentProfileMember.name || "-"}</h1>
          ${tickHTML}
        </div>
        ${pipeIdLine ? `
          <div class="b-id-pills">
            <span class="b-id-pill ${isPending ? "pending-id" : ""}"><strong>${pipeIdLine}</strong></span>
          </div>
        ` : ""}
        ${secondaryStatusLine ? `<div class="b-since-line ${statusTheme.key}">${secondaryStatusLine}</div>` : ""}
      </div>
    </section>
    <nav class="b-tabs-bar" id="profileTabsBar" aria-label="Profile Sections">
      ${tabs.map(t => `<button type="button" class="b-tab-btn ${t.id === activeProfileTab ? "active" : ""}" data-tab="${t.id}">${t.label}</button>`).join("")}
    </nav>
    <div id="profileSectionsMount">${renderDesignBSections(currentProfileMember, activeProfileTab)}</div>
  `;

  if (safeCoverUrl) {
    const probe = new Image();
    probe.onload = () => {
      const el = profileContent.querySelector(".b-banner");
      if (el) el.classList.add("has-cover");
    };
    probe.onerror = () => {
      const el = profileContent.querySelector(".b-banner");
      if (el) {
        el.classList.remove("has-cover");
        el.style.backgroundImage = "";
      }
    };
    probe.src = safeCoverUrl;
  }

  const tabsBar = document.getElementById("profileTabsBar");
  const sectionsMount = document.getElementById("profileSectionsMount");
  const verifiedTickWrap = document.getElementById("verifiedTickWrap");
  const verifiedTickBtn = document.getElementById("verifiedTickBtn");
  const verifiedTickTooltip = document.getElementById("verifiedTickTooltip");

  resetTickTooltipReveal(verifiedTickWrap, verifiedTickTooltip, tickLabel);

  if (verifiedTickBtn && verifiedTickWrap && verifiedTickTooltip) {
    let tickTimer = null;
    verifiedTickBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      verifiedTickWrap.classList.add("show-tooltip", "revealed");
      animateTickTooltipLetters(verifiedTickTooltip, tickLabel);
      showToast(tickLabel, "success");
      clearTimeout(tickTimer);
      tickTimer = setTimeout(() => {
        resetTickTooltipReveal(verifiedTickWrap, verifiedTickTooltip, tickLabel);
      }, 2200);
    });
  }

  bindProfileSectionEvents(sectionsMount);
  tabsBar.querySelectorAll(".b-tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      activeProfileTab = btn.dataset.tab;
      tabsBar.querySelectorAll(".b-tab-btn").forEach(b => {
        b.classList.toggle("active", b.dataset.tab === activeProfileTab);
      });
      sectionsMount.innerHTML = renderDesignBSections(currentProfileMember, activeProfileTab);
      bindProfileSectionEvents(sectionsMount);
    });
  });
}

async function initProfile() {
  const params = new URLSearchParams(window.location.search);
  const queryId = (params.get("id") || "").trim();
  const queryCategory = (params.get("category") || "").trim();

  renderProfileStateMessage(
    "Dear User,",
    "Please wait, information is being loaded from the Mechanical Alumni Association of DPi Database."
  );

  try {
    const [students, teachers] = await Promise.all([
      loadCSVWithCache(CSV_SOURCES.students, "alumni_csv_Students", "Students"),
      loadCSVWithCache(CSV_SOURCES.teachers, "alumni_csv_Teachers", "Teachers")
    ]);
    const merged = [...students, ...teachers];
    const matched = queryId ? findMemberInList(merged, queryId, queryCategory) : merged[0];

    if (matched) {
      renderProfilePage(matched);
    } else {
      renderProfileStateMessage(
        "Dear User,",
        "Sorry, no matching profile was found in the Mechanical Alumni Association of DPI Database. Please check the link or Alumni ID and try again."
      );
    }
  } catch (err) {
    console.error("Profile CSV load failed:", err);
    renderProfileStateMessage(
      "Dear User,",
      "Sorry, no matching profile was found in the Mechanical Alumni Association of DPI Database. Please check the link or Alumni ID and try again."
    );
  }
}

initProfile();
