const executiveMembers = [
  {
    name: "Engr. Md. Tanvir Hasan",
    alumniId: "DPIANS-ME00012/2018-045",
    session: "2014-15",
    passingYear: "2018",
    designation: "President",
    photo: "https://ui-avatars.com/api/?name=Tanvir+Hasan&background=094c36&color=fff&size=120",
    whatsapp: "https://wa.me/8801700000001",
    gmail: "mailto:tanvir.me.dpi@gmail.com",
    facebook: "https://facebook.com",
    linkedin: "https://linkedin.com"
  },
  {
    name: "Rashedul Islam",
    alumniId: "DPIANS-ME00024/2023-019",
    session: "2019-20",
    passingYear: "2023",
    designation: "General Secretary",
    photo: "https://ui-avatars.com/api/?name=Rashedul+Islam&background=047857&color=fff&size=120",
    whatsapp: "https://wa.me/8801700000002",
    gmail: "mailto:rashedul.me.dpi@gmail.com",
    facebook: "https://facebook.com",
    linkedin: ""
  },
  {
    name: "Nusrat Jahan Mim",
    alumniId: "DPIANS-ME00031/2021-008",
    session: "2017-18",
    passingYear: "2021",
    designation: "Organizing Secretary",
    photo: "https://ui-avatars.com/api/?name=Nusrat+Jahan&background=0f172a&color=fff&size=120",
    whatsapp: "https://wa.me/8801700000003",
    gmail: "mailto:nusrat.me.dpi@gmail.com",
    facebook: "https://facebook.com",
    linkedin: "https://linkedin.com"
  }
];

let currentLang = "en";

function renderExecutiveList() {
  const container = document.getElementById("memberList");
  const titleEl = document.getElementById("pageTitle");
  const descEl = document.getElementById("pageDesc");

  if (currentLang === "bn") {
    titleEl.textContent = "কার্যনির্বাহী কমিটি (Executive Committee)";
    descEl.textContent = "ঢাকা পলিটেকনিক ইনস্টিটিউট মেকানিক্যাল অ্যালামনাই অ্যাসোসিয়েশনের বর্তমান কার্যনির্বাহী কমিটি।";
  } else {
    titleEl.textContent = "Executive Committee";
    descEl.textContent = "Current executive panel of Mechanical Alumni Association, DPI.";
  }

  container.innerHTML = executiveMembers
    .map((m) => {
      const sessionLabel = currentLang === "bn" ? "সেশন" : "Session";
      const passLabel = currentLang === "bn" ? "পাসিং ইয়ার" : "Passing Year";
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
              <div class="member-meta">${sessionLabel}: ${m.session} • ${passLabel}: ${m.passingYear}</div>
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
    renderExecutiveList();
  });

  renderExecutiveList();
});
