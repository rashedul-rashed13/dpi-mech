const formerLeaders = [
  {
    name: "Engr. Mahmudul Karim",
    alumniId: "DPIANS-ME00005/2010-004",
    session: "2006-07",
    passingYear: "2010",
    term: "2022–2024",
    designation: "Former President",
    photo: "https://ui-avatars.com/api/?name=Mahmudul+Karim&background=094c36&color=fff&size=120",
    whatsapp: "https://wa.me/8801700000021",
    gmail: "mailto:mahmudul.former.dpi@gmail.com",
    facebook: "https://facebook.com",
    linkedin: "https://linkedin.com"
  },
  {
    name: "Engr. Tariqul Islam",
    alumniId: "DPIANS-ME00009/2013-027",
    session: "2009-10",
    passingYear: "2013",
    term: "2022–2024",
    designation: "Former General Secretary",
    photo: "https://ui-avatars.com/api/?name=Tariqul+Islam&background=047857&color=fff&size=120",
    whatsapp: "https://wa.me/8801700000022",
    gmail: "mailto:tariqul.former.dpi@gmail.com",
    facebook: "https://facebook.com",
    linkedin: ""
  }
];

let currentLang = "en";

function renderFormerLeaders() {
  const container = document.getElementById("memberList");
  const titleEl = document.getElementById("pageTitle");
  const descEl = document.getElementById("pageDesc");

  if (currentLang === "bn") {
    titleEl.textContent = "সাবেক নেতৃবৃন্দ (Former Leaders)";
    descEl.textContent = "মেকানিক্যাল অ্যালামনাই অ্যাসোসিয়েশনের সাবেক দায়িত্বশীল নেতৃবৃন্দ।";
  } else {
    titleEl.textContent = "Former Leaders";
    descEl.textContent = "Past leaders who served Mechanical Alumni Association, DPI.";
  }

  container.innerHTML = formerLeaders
    .map((m) => {
      const sessionLabel = currentLang === "bn" ? "সেশন" : "Session";
      const passLabel = currentLang === "bn" ? "পাসিং ইয়ার" : "Passing Year";
      const termLabel = currentLang === "bn" ? "মেয়াদ" : "Term";
      const linkedinBtn =
        m.linkedin && m.linkedin.trim() !== ""
          ? `<a href="${m.linkedin}" target="_blank" rel="noopener noreferrer" class="social-btn" title="LinkedIn">
               <span class="social-badge badge-li">in</span>
               <span class="social-label">LinkedIn</span>
             </a>`
          : "";

      return `
        <article class="member-card">
          <div class="card-top">
            <img src="${m.photo}" alt="${m.name}" class="avatar" />
            <div class="member-info">
              <div class="member-name">${m.name}</div>
              <div class="member-id">ID: ${m.alumniId}</div>
              <div class="member-meta">${sessionLabel}: ${m.session} • ${passLabel}: ${m.passingYear} • ${termLabel}: ${m.term}</div>
              <div class="member-role">${m.designation}</div>
            </div>
          </div>
          <div class="social-strip">
            <a href="${m.whatsapp}" target="_blank" rel="noopener noreferrer" class="social-btn" title="WhatsApp">
              <span class="social-badge badge-wa">WA</span>
              <span class="social-label">WhatsApp</span>
            </a>
            <a href="${m.gmail}" class="social-btn" title="Gmail">
              <span class="social-badge badge-gm">@</span>
              <span class="social-label">Gmail</span>
            </a>
            <a href="${m.facebook}" target="_blank" rel="noopener noreferrer" class="social-btn" title="Facebook">
              <span class="social-badge badge-fb">f</span>
              <span class="social-label">Facebook</span>
            </a>
            ${linkedinBtn}
          </div>
        </article>
      `;
    })
    .join("");
}

document.addEventListener("DOMContentLoaded", () => {
  const dropdown = document.querySelector(".dropdown");
  const toggleBtn = document.querySelector(".dropdown-toggle");
  const langBtn = document.getElementById("langToggle");

  toggleBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const isOpen = dropdown.classList.toggle("open");
    toggleBtn.setAttribute("aria-expanded", String(isOpen));
  });

  document.addEventListener("click", () => {
    dropdown.classList.remove("open");
    toggleBtn.setAttribute("aria-expanded", "false");
  });

  langBtn.addEventListener("click", () => {
    currentLang = currentLang === "en" ? "bn" : "en";
    renderFormerLeaders();
  });

  renderFormerLeaders();
});
