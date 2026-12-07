const executiveMembers = [
  {
    name: "Engr. Tanvir Ahmed",
    alumniId: "DPIANS-ME00001/2019-001",
    session: "2018-19",
    passingYear: "2022",
    designation: "President",
    committeeType: "Executive Committee",
    photo: "",
    whatsapp: "+8801711000001",
    email: "president.dpi.me@example.com",
    facebook: "https://facebook.com",
    linkedin: "https://linkedin.com"
  },
  {
    name: "Engr. Nabila Rahman",
    alumniId: "DPIANS-ME00002/2020-002",
    session: "2019-20",
    passingYear: "2023",
    designation: "General Secretary",
    committeeType: "Executive Committee",
    photo: "",
    whatsapp: "+8801711000002",
    email: "gs.dpi.me@example.com",
    facebook: "https://facebook.com",
    linkedin: ""
  }
];

const ICONS = {
  whatsapp: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>`,
  email: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
  facebook: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>`,
  linkedin: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg>`
};

let toastTimer = null;

function showToast(message) {
  const toastEl = document.getElementById("toast");
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove("show");
  }, 2400);
}

function getInitials(name) {
  return name
    .replace(/^(Engr\.|Md\.|Mr\.|Ms\.)\s*/i, "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildSocialButtons(member) {
  const buttons = [];

  if (member.whatsapp) {
    buttons.push(`
      <button type="button" class="social-btn" data-action="whatsapp" data-value="${escapeHtml(member.whatsapp)}" data-name="${escapeHtml(member.name)}">
        ${ICONS.whatsapp}
        <span>WhatsApp</span>
      </button>
    `);
  }

  if (member.email) {
    buttons.push(`
      <button type="button" class="social-btn" data-action="email" data-value="${escapeHtml(member.email)}" data-name="${escapeHtml(member.name)}">
        ${ICONS.email}
        <span>Email</span>
      </button>
    `);
  }

  if (member.facebook) {
    buttons.push(`
      <button type="button" class="social-btn" data-action="facebook" data-value="${escapeHtml(member.facebook)}" data-name="${escapeHtml(member.name)}">
        ${ICONS.facebook}
        <span>Facebook</span>
      </button>
    `);
  }

  if (member.linkedin) {
    buttons.push(`
      <button type="button" class="social-btn" data-action="linkedin" data-value="${escapeHtml(member.linkedin)}" data-name="${escapeHtml(member.name)}">
        ${ICONS.linkedin}
        <span>LinkedIn</span>
      </button>
    `);
  }

  return buttons.join("");
}

function renderExecutiveCommittee(members) {
  const listEl = document.getElementById("committeeList");
  const countEl = document.getElementById("memberCount");

  if (countEl) {
    countEl.textContent = `${members.length} ${members.length === 1 ? "Member" : "Members"}`;
  }

  if (!listEl) return;

  listEl.innerHTML = members
    .map((member) => {
      const initials = getInitials(member.name);
      const portraitContent = member.photo
        ? `<img class="portrait-img" src="${escapeHtml(member.photo)}" alt="${escapeHtml(member.name)}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';" />
           <span class="portrait-fallback" style="display:none;">${escapeHtml(initials)}</span>`
        : `<span class="portrait-fallback">${escapeHtml(initials)}</span>`;

      return `
        <article class="member-card" role="listitem">
          <div class="card-top">
            <div class="card-left">
              <div class="portrait-wrap">
                ${portraitContent}
              </div>
              <div class="identity-col">
                <h2 class="member-name">${escapeHtml(member.name)}</h2>
                <div class="alumni-id">${escapeHtml(member.alumniId)}</div>
                <div class="academic-meta">Session - ${escapeHtml(member.session)}, Passing Year - ${escapeHtml(member.passingYear)}</div>
              </div>
            </div>

            <div class="role-col">
              <span class="designation">${escapeHtml(member.designation)}</span>
              <span class="committee-type-text">${escapeHtml(member.committeeType)}</span>
            </div>
          </div>

          <div class="social-bar" aria-label="Contact links for ${escapeHtml(member.name)}">
            ${buildSocialButtons(member)}
          </div>
        </article>
      `;
    })
    .join("");
}

document.addEventListener("click", (event) => {
  const btn = event.target.closest(".social-btn");
  if (!btn) return;

  const action = btn.dataset.action;
  const value = btn.dataset.value || "";
  const name = btn.dataset.name || "Member";

  if (action === "whatsapp") {
    const cleanPhone = value.replace(/[^\d]/g, "");
    showToast(`Opening WhatsApp for ${name} (${value})`);
    window.open(`https://wa.me/${cleanPhone}`, "_blank", "noopener,noreferrer");
  } else if (action === "email") {
    showToast(`Opening mail client for ${value}`);
    window.location.href = `mailto:${value}`;
  } else if (action === "facebook") {
    showToast(`Opening Facebook profile for ${name}`);
    window.open(value, "_blank", "noopener,noreferrer");
  } else if (action === "linkedin") {
    showToast(`Opening LinkedIn profile for ${name}`);
    window.open(value, "_blank", "noopener,noreferrer");
  }
});

renderExecutiveCommittee(executiveMembers);
