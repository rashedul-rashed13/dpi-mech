const representativesData = {
  central: [
    {
      section: "Administration",
      members: [
        {
          name: "RASHEDUL ISLAM",
          role: "Central Administration — System",
          photo: "assets/sys-admin.jpg",
          whatsapp: "8801896244885",
          email: "rover.rashed13@gmail.com",
          facebook: "https://facebook.com/rashedul.rashed13",
          linkedin: "https://linkedin.com/in/rashedul-rashed13"
        },
        {
          name: "Sadik Hossain Shawom",
          role: "Central Administration",
          photo: "assets/admin-1.jpg",
          whatsapp: "8801988694305",
          email: "nazmul@example.com",
          facebook: "https://www.facebook.com/share/1L8ojqupg6/"
        },
        {
          name: "Engr. Tanvir Mahbub",
          role: "Central Administration — Organizing & IT Lead",
          photo: "representatives/assets/admin-2.jpg",
          whatsapp: "8801711000003",
          email: "tanvir@example.com",
          facebook: "https://facebook.com"
        }
      ]
    },
    {
      section: "Regional Coordinators",
      members: [
        {
          name: "Engr. Mahmudul Hasan",
          role: "Mymensingh & Dhaka Division Coordinator",
          photo: "representatives/assets/mym-dha.jpg",
          whatsapp: "8801711000004",
          email: "mahmudul@example.com",
          facebook: "https://facebook.com"
        },
        {
          name: "Engr. Sazzad Hossain",
          role: "Chattogram & Sylhet Division Coordinator",
          photo: "representatives/assets/ctg-syl.jpg",
          whatsapp: "8801711000005",
          email: "sazzad@example.com",
          facebook: "https://facebook.com"
        },
        {
          name: "Engr. Ashikur Rahman",
          role: "Khulna & Barishal Division Coordinator",
          photo: "representatives/assets/khu-bar.jpg",
          whatsapp: "8801711000006",
          email: "ashikur@example.com",
          facebook: "https://facebook.com"
        },
        {
          name: "Md Roki Islam",
          role: "Rajshahi & Rangpur Division Coordinator",
          photo: "representatives/assets/raj-ran.jpg",
          whatsapp: "8801893978152",
          email: "mdrokii891@gmail.com",
          facebook: "https://www.facebook.com/share/1F9AJCTH6G/"
        }
      ]
    }
  ],
  sessionWise: [
    {
      name: "Tanvirul Islam",
      session: "2026-27",
      role: "Session Representative — Session 2026-27 (Latest Session)",
      photo: "representatives/assets/session2026-27.jpg",
      whatsapp: "8801711000011",
      email: "tanvirul26@example.com",
      facebook: "https://facebook.com"
    },
    {
      name: "Farhan Sadik",
      session: "2025-26",
      role: "Session Representative — Session 2025-26 (75th Batch)",
      photo: "representatives/assets/session2025-26.jpg",
      whatsapp: "8801711000012",
      email: "farhan25@example.com",
      facebook: "https://facebook.com"
    },
    {
      name: "Sabbir Ahmed",
      session: "2024-25",
      role: "Session Representative — Session 2024-25 (74th Batch)",
      photo: "representatives/assets/session2024-25.jpg",
      whatsapp: "8801711000013",
      email: "sabbir24@example.com",
      facebook: "https://facebook.com"
    },
    {
      name: "Nayeem Islam",
      session: "2023-24",
      role: "Session Representative — Session 2023-24 (73rd Batch)",
      photo: "representatives/assets/session2023-24.jpg",
      whatsapp: "8801711000014",
      email: "nayeem23@example.com",
      facebook: "https://facebook.com"
    },
    {
      name: "Shakil Mahmud",
      session: "2022-23",
      role: "Session Representative — Session 2022-23 (72nd Batch)",
      photo: "representatives/assets/session2022-23.jpg",
      whatsapp: "8801711000015",
      email: "shakil22@example.com",
      facebook: "https://facebook.com"
    },
    {
      name: "Ariful Islam",
      session: "2021-22",
      role: "Session Representative — Session 2021-22 (71st Batch)",
      photo: "representatives/assets/session2021-22.jpg",
      whatsapp: "8801711000016",
      email: "ariful21@example.com",
      facebook: "https://facebook.com"
    },
    {
      name: "Mehedi Hasan",
      session: "2020-21",
      role: "Session Representative — Session 2020-21 (70th Batch)",
      photo: "representatives/assets/session2020-21.jpg",
      whatsapp: "8801711000017",
      email: "mehedi20@example.com",
      facebook: "https://facebook.com"
    },
    {
      name: "Md. Rashedul Islam",
      session: "2019-20",
      role: "Session Representative — Session 2019-20 (69th Batch)",
      photo: "representatives/assets/session2019-20.jpg",
      whatsapp: "8801711000018",
      email: "rashedul19@example.com",
      facebook: "https://facebook.com"
    },
    {
      name: "Kamrul Hasan",
      session: "2018-19",
      role: "Session Representative — Session 2018-19 (68th Batch)",
      photo: "representatives/assets/session2018-19.jpg",
      whatsapp: "8801711000019",
      email: "kamrul18@example.com",
      facebook: "https://facebook.com"
    }
  ]
};

// ২. অফিশিয়াল WhatsApp, Email, Facebook ও LinkedIn SVG আইকন
const iconsSVG = {
  whatsapp: `
    <svg viewBox="0 0 24 24" fill="currentColor">
      <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.758.459 3.473 1.331 4.986L2 22l5.188-1.361a9.927 9.927 0 0 0 4.843 1.258h.004c5.515 0 9.968-4.453 9.968-9.969 0-2.663-1.037-5.167-2.92-7.05A9.903 9.903 0 0 0 12.031 2zm5.822 14.274c-.246.693-1.43 1.326-1.984 1.409-.506.076-1.146.108-1.849-.115-.427-.136-.975-.318-1.677-.621-2.951-1.274-4.878-4.246-5.025-4.442-.147-.196-1.199-1.596-1.199-3.044 0-1.448.759-2.16 1.028-2.454.269-.294.588-.368.784-.368.196 0 .392.002.563.01.181.009.423-.069.662.505.246.589.834 2.036.907 2.183.074.147.123.319.025.515-.098.196-.147.319-.294.49-.147.172-.309.383-.441.515-.147.147-.3.306-.129.6.172.294.762 1.258 1.637 2.038 1.125 1.003 2.073 1.314 2.367 1.461.294.147.466.123.638-.074.172-.196.736-.858.932-1.153.196-.294.392-.245.662-.147.27.098 1.717.81 2.011.957.294.147.49.221.563.343.074.123.074.712-.172 1.405z"/>
    </svg>`,
  email: `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <rect x="2" y="4" width="20" height="16" rx="2"></rect>
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path>
    </svg>`,
  facebook: `
    <svg viewBox="0 0 24 24" fill="currentColor">
      <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z"/>
    </svg>`,
  linkedin: `
    <svg viewBox="0 0 24 24" fill="currentColor">
      <path d="M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19M18.5 18.5V13.2A3.26 3.26 0 0 0 15.24 9.94C14.39 9.94 13.4 10.46 12.92 11.24V10.13H10.13V18.5H12.92V13.57C12.92 12.8 13.54 12.17 14.31 12.17A1.4 1.4 0 0 1 15.71 13.57V18.5H18.5M6.88 8.56A1.68 1.68 0 0 0 8.56 6.88C8.56 5.95 7.81 5.19 6.88 5.19A1.69 1.69 0 0 0 5.19 6.88C5.19 7.81 5.95 8.56 6.88 8.56M8.27 18.5V10.13H5.5V18.5H8.27Z"/>
    </svg>`
};

// ৩. সিস্টেম সাল অনুযায়ী অটো-সিঙ্কিং সেশন ড্রপডাউন (Current Year থেকে 1954-55 পর্যন্ত)
function initAutoSessions() {
  const currentYear = new Date().getFullYear();
  const latestSession = `${currentYear}-${String(currentYear + 1).slice(-2)}`;
  const sessionLabel = document.getElementById('currentSessionLabel');
  if (sessionLabel) sessionLabel.textContent = latestSession;

  const dropdown = document.getElementById('sessionDropdown');
  if (!dropdown) return;
  for (let yr = currentYear; yr >= 1954; yr--) {
    const nextYr = String(yr + 1).slice(-2);
    const sessionStr = `${yr}-${nextYr}`;
    const option = document.createElement('option');
    option.value = sessionStr;
    option.textContent = `Session ${sessionStr}`;
    dropdown.appendChild(option);
  }
}

// ৪. নামের আদ্যক্ষর তৈরি (ছবি না থাকলে ব্যাকআপ হিসেবে কাজ করবে)
function getInitials(name) {
  return name
    .replace(/^Engr\.\s*/i, '')
    .replace(/^Md\.\s*/i, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(word => word[0].toUpperCase())
    .join('');
}

// ৫. সিঙ্গেল কার্ড HTML তৈরি
function createCardHTML(person) {
  const initials = getInitials(person.name);
  const linkedinBtn = person.linkedin
    ? `<a href="${person.linkedin}" target="_blank" rel="noopener" class="icon-circle" title="LinkedIn Profile" onclick="showToast('Opening LinkedIn Profile')">
        ${iconsSVG.linkedin}
      </a>`
    : '';

  return `
    <article class="rep-card">
      <div class="card-profile-row">
        <div class="avatar-wrap">
          <img 
            src="${person.photo}" 
            alt="${person.name}" 
            class="rep-avatar"
            onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
          >
          <div class="avatar-fallback" style="display:none;">${initials}</div>
        </div>
        <div class="card-info">
          <h3 class="rep-name">${person.name}</h3>
          <p class="rep-role">${person.role}</p>
        </div>
      </div>
      <div class="card-divider"></div>
      <div class="contact-row">
        <span class="contact-label">Contact -</span>
        <div class="contact-icons">
          <a href="https://wa.me/${person.whatsapp}" target="_blank" rel="noopener" class="icon-circle" title="WhatsApp: +${person.whatsapp}" onclick="showToast('Opening WhatsApp for ${person.name}')">
            ${iconsSVG.whatsapp}
          </a>
          <a href="mailto:${person.email}" class="icon-circle" title="Email: ${person.email}" onclick="showToast('Email: ${person.email}')">
            ${iconsSVG.email}
          </a>
          <a href="${person.facebook}" target="_blank" rel="noopener" class="icon-circle" title="Facebook Profile" onclick="showToast('Opening Facebook Profile')">
            ${iconsSVG.facebook}
          </a>
          ${linkedinBtn}
        </div>
      </div>
    </article>
  `;
}

// ৬. Central ও Session Wise তালিকা রেন্ডার করা
let currentTab = 'central';

function renderDirectory() {
  const container = document.getElementById('directoryContainer');
  if (!container) return;

  if (currentTab === 'central') {
    container.innerHTML = representativesData.central.map(group => `
      <section class="section-block">
        <div class="section-header">
          <div class="section-title-wrap">
            <span class="section-bar"></span>
            <h2 class="section-title">${group.section}</h2>
          </div>
          <span class="count-badge">${group.members.length} Representatives</span>
        </div>
        <div class="cards-list">
          ${group.members.map(createCardHTML).join('')}
        </div>
      </section>
    `).join('');
  } else {
    const searchInput = document.getElementById('sessionSearchInput');
    const sessionDropdown = document.getElementById('sessionDropdown');
    const searchQuery = searchInput ? searchInput.value.trim().toLowerCase() : '';
    const selectedSession = sessionDropdown ? sessionDropdown.value : 'all';

    const filtered = representativesData.sessionWise.filter(member => {
      const matchesDropdown = selectedSession === 'all' || member.session === selectedSession;
      const matchesSearch = !searchQuery || 
        member.session.toLowerCase().includes(searchQuery) || 
        member.name.toLowerCase().includes(searchQuery) ||
        member.role.toLowerCase().includes(searchQuery);
      return matchesDropdown && matchesSearch;
    });

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          কোনো প্রতিনিধি পাওয়া যায়নি। অন্য সেশন (যেমন: <strong>2019-20</strong>) দিয়ে খুঁজুন।
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <section class="section-block">
        <div class="section-header">
          <div class="section-title-wrap">
            <span class="section-bar"></span>
            <h2 class="section-title">Session Wise<br>Representatives</h2>
          </div>
          <span class="count-badge">${filtered.length} Representatives</span>
        </div>
        <div class="cards-list">
          ${filtered.map(createCardHTML).join('')}
        </div>
      </section>
    `;
  }
}

// ৭. ট্যাব পরিবর্তন (Central / Session Wise)
function switchTab(tab) {
  currentTab = tab;
  const tabCentral = document.getElementById('tabCentral');
  const tabSession = document.getElementById('tabSession');
  const filterBox = document.getElementById('sessionFilterBox');

  if (tab === 'central') {
    if (tabCentral) {
      tabCentral.classList.add('active');
      tabCentral.setAttribute('aria-selected', 'true');
    }
    if (tabSession) {
      tabSession.classList.remove('active');
      tabSession.setAttribute('aria-selected', 'false');
    }
    if (filterBox) filterBox.classList.add('hidden');
  } else {
    if (tabSession) {
      tabSession.classList.add('active');
      tabSession.setAttribute('aria-selected', 'true');
    }
    if (tabCentral) {
      tabCentral.classList.remove('active');
      tabCentral.setAttribute('aria-selected', 'false');
    }
    if (filterBox) filterBox.classList.remove('hidden');
  }
  renderDirectory();
}

// ৮. টোস্ট মেসেজ
let toastTimer;
function showToast(message) {
  const toast = document.getElementById('toastMsg');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2500);
}

// সার্চ ইনপুট ও ড্রপডাউন ইভেন্ট লিসেনার
const searchInputEl = document.getElementById('sessionSearchInput');
const dropdownEl = document.getElementById('sessionDropdown');
if (searchInputEl) searchInputEl.addEventListener('input', renderDirectory);
if (dropdownEl) dropdownEl.addEventListener('change', renderDirectory);

// পেজ লোড হলে ইনিশিয়ালাইজ করা
initAutoSessions();
renderDirectory();
