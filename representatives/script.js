(function () {
  const MIN_START_YEAR = 1954; // Covers down to 1954-55 session

  const centralAdministration = [
    {
      name: "RASHEDUL ISLAM",
      role: "President — Central Administration",
      whatsapp: "https://wa.me/8801896244885",
      email: "rashedul.rashed13@gmail.com",
      facebook: "https://facebook.com/rashedul.rashed13",
      linkedin: "https://linkedin.com/in/rashedul-rashed13"
    },
    {
      name: "Engr. Mahmudur Rahman",
      role: "General Secretary — Central Administration",
      whatsapp: "https://wa.me/8801700000002",
      email: "secretary@dpi-mech-alumni.org",
      facebook: "https://facebook.com",
      linkedin: ""
    },
    {
      name: "Engr. Farhana Yasmin",
      role: "Organizing Secretary — Central Administration",
      whatsapp: "https://wa.me/8801700000003",
      email: "organizing@dpi-mech-alumni.org",
      facebook: "https://facebook.com",
      linkedin: ""
    }
  ];

  const divisionalAdministration = [
    {
      name: "Engr. Kamrul Hasan",
      role: "Dhaka & Mymensingh - Divisional Administration",
      whatsapp: "https://wa.me/8801700000004",
      email: "dhaka@dpi-mech-alumni.org",
      facebook: "https://facebook.com",
      linkedin: ""
    },
    {
      name: "Engr. Shafiqul Alam",
      role: "Chattogram & Sylhet - Divisional Administration",
      whatsapp: "https://wa.me/8801700000005",
      email: "ctg@dpi-mech-alumni.org",
      facebook: "https://facebook.com",
      linkedin: ""
    },
    {
      name: "Engr. Tanvir Ahmed",
      role: "Rajshahi & Rangpur - Divisional Administration",
      whatsapp: "https://wa.me/8801700000006",
      email: "rajshahi@dpi-mech-alumni.org",
      facebook: "https://facebook.com",
      linkedin: ""
    },
    {
      name: "Engr. Nusrat Jahan",
      role: "Khulna & Barishal — Divisional Administration",
      whatsapp: "https://wa.me/8801700000007",
      email: "regional@dpi-mech-alumni.org",
      facebook: "https://facebook.com",
      linkedin: ""
    }
  ];

  const sessionRepresentatives = [
    {
      session: "2026-27",
      name: "RASHEDUL ISLAM",
      role: "Session Representative (2026-27)",
      whatsapp: "https://wa.me/8801896244885",
      email: "rashedul.rashed13@gmail.com",
      facebook: "https://facebook.com/rashedul.rashed13",
      linkedin: "https://linkedin.com/in/rashedul-rashed13"
    },
    {
      session: "2019-20",
      name: "RASHEDUL ISLAM",
      role: "Session Representative (2019-20)",
      whatsapp: "https://wa.me/8801896244885",
      email: "rashedul.rashed13@gmail.com",
      facebook: "https://facebook.com/rashedul.rashed13",
      linkedin: "https://linkedin.com/in/rashedul-rashed13"
    },
    {
      session: "2010-11",
      name: "Engr. Zahidul Karim",
      role: "Session Representative (2010-11)",
      whatsapp: "https://wa.me/8801700000012",
      email: "session1011@dpi-mech-alumni.org",
      facebook: "https://facebook.com",
      linkedin: ""
    },
    {
      session: "1954-55",
      name: "Engr. Abdur Rashid",
      role: "Senior Session Representative (1954-55)",
      whatsapp: "https://wa.me/8801700000013",
      email: "session5455@dpi-mech-alumni.org",
      facebook: "https://facebook.com",
      linkedin: ""
    }
  ];

  // Automatically computes current academic session from system clock (Dec 2026 -> 2026-27)
  function getCurrentSessionStartYear(dateObj = new Date()) {
    const year = dateObj.getFullYear();
    const month = dateObj.getMonth(); // 0-indexed (11 = December)
    return month >= 6 ? year : year - 1;
  }

  function formatSession(startYear) {
    const endTwoDigits = String((startYear + 1) % 100).padStart(2, "0");
    return `${startYear}-${endTwoDigits}`;
  }

  function buildSessionsDescending() {
    const currentStart = Math.max(MIN_START_YEAR, getCurrentSessionStartYear());
    const sessions = [];
    for (let y = currentStart; y >= MIN_START_YEAR; y--) {
      sessions.push(formatSession(y));
    }
    return { currentStart, sessions };
  }

  function formatMailHref(email) {
    if (!email) return "";
    return email.startsWith("mailto:") ? email : `mailto:${email}`;
  }

  function renderCard(item) {
    const mailHref = formatMailHref(item.email);
    const linkedinBtn = item.linkedin
      ? `<a class="rep-icon-btn" href="${item.linkedin}" target="_blank" rel="noopener noreferrer" title="LinkedIn">in</a>`
      : "";

    return `
      <article class="rep-card">
        <h4 class="rep-row-name">${item.name}</h4>
        <p class="rep-row-role">${item.role}</p>
        <div class="rep-row-contacts" aria-label="Contact links for ${item.name}">
          ${item.whatsapp ? `<a class="rep-icon-btn" href="${item.whatsapp}" target="_blank" rel="noopener noreferrer" title="WhatsApp">WA</a>` : ""}
          ${mailHref ? `<a class="rep-icon-btn" href="${mailHref}" title="Email">✉</a>` : ""}
          ${item.facebook ? `<a class="rep-icon-btn" href="${item.facebook}" target="_blank" rel="noopener noreferrer" title="Facebook">f</a>` : ""}
          ${linkedinBtn}
        </div>
      </article>
    `;
  }

  const tabCentralBtn = document.getElementById("tabCentralBtn");
  const tabSessionBtn = document.getElementById("tabSessionBtn");
  const panelCentral = document.getElementById("panelCentral");
  const panelSession = document.getElementById("panelSession");
  const centralAdminGrid = document.getElementById("centralAdminGrid");
  const centralDivisionalGrid = document.getElementById("centralDivisionalGrid");
  const sessionSearchInput = document.getElementById("sessionSearchInput");
  const sessionSelect = document.getElementById("sessionSelect");
  const sessionSyncNote = document.getElementById("sessionSyncNote");
  const sessionCardsGrid = document.getElementById("sessionCardsGrid");

  function switchTab(mode) {
    const isCentral = mode === "central";
    tabCentralBtn.classList.toggle("active", isCentral);
    tabSessionBtn.classList.toggle("active", !isCentral);
    tabCentralBtn.setAttribute("aria-selected", String(isCentral));
    tabSessionBtn.setAttribute("aria-selected", String(!isCentral));
    panelCentral.classList.toggle("active", isCentral);
    panelSession.classList.toggle("active", !isCentral);
  }

  function populateSessionDropdown() {
    const { currentStart, sessions } = buildSessionsDescending();
    const currentSessionLabel = formatSession(currentStart);

    sessionSelect.innerHTML = `<option value="">Or Select Session</option>`;
    sessions.forEach((sess) => {
      const opt = document.createElement("option");
      opt.value = sess;
      opt.textContent = sess;
      sessionSelect.appendChild(opt);
    });

    sessionSyncNote.textContent = `Current Session: ${currentSessionLabel} (Auto-updates yearly down to 1954-55)`;
  }

  function renderSessionCards() {
    const query = sessionSearchInput.value.trim().toLowerCase();
    const selected = sessionSelect.value.trim().toLowerCase();

    const filtered = sessionRepresentatives.filter((item) => {
      const matchesSelect = !selected || item.session.toLowerCase() === selected;
      const matchesSearch =
        !query ||
        item.session.toLowerCase().includes(query) ||
        item.name.toLowerCase().includes(query) ||
        item.role.toLowerCase().includes(query);
      return matchesSelect && matchesSearch;
    });

    if (!filtered.length) {
      sessionCardsGrid.innerHTML = `<div class="rep-empty">No representative found for the selected or searched session.</div>`;
      return;
    }

    sessionCardsGrid.innerHTML = filtered.map(renderCard).join("");
  }

  centralAdminGrid.innerHTML = centralAdministration.map(renderCard).join("");
  centralDivisionalGrid.innerHTML = divisionalAdministration.map(renderCard).join("");

  populateSessionDropdown();
  renderSessionCards();

  tabCentralBtn.addEventListener("click", () => switchTab("central"));
  tabSessionBtn.addEventListener("click", () => switchTab("session"));

  sessionSearchInput.addEventListener("input", () => {
    if (sessionSearchInput.value.trim() !== "") {
      sessionSelect.value = "";
    }
    renderSessionCards();
  });

  sessionSelect.addEventListener("change", () => {
    if (sessionSelect.value !== "") {
      sessionSearchInput.value = "";
    }
    renderSessionCards();
  });
})();
