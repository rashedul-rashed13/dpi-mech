// ১. গুগল শিটের দুটি ট্যাবের Published CSV লিংক
const CSV_URLS = {
  central: "https://docs.google.com/spreadsheets/d/e/2PACX-1vTOpGckSa0h109LeMg19bM3mVvuZnRs9ex7WreHuVb61aBgJ06sm1KJ3AZsi-ih2SCMLpuIFrxXOlxS/pub?gid=0&single=true&output=csv",
  sessionWise: "https://docs.google.com/spreadsheets/d/e/2PACX-1vTOpGckSa0h109LeMg19bM3mVvuZnRs9ex7WreHuVb61aBgJ06sm1KJ3AZsi-ih2SCMLpuIFrxXOlxS/pub?gid=610458629&single=true&output=csv"
};

// ডাইনামিক ডাটা স্টোর করার অবজেক্ট
let representativesData = {
  central: [],
  sessionWise: []
};

// HTML / Attribute নিরাপদ রাখার হেল্পার
function escapeHTML(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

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

// CSV টেক্সট পার্স করার ফাংশন (কমা ও কোটেশন হ্যান্ডেল করার জন্য)
function parseCSV(text) {
  const rows = [];
  let row = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const nextChar = text[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      row.push(current.trim());
      current = '';
    } else if ((char === '\r' || char === '\n') && !inQuotes) {
      if (char === '\r' && nextChar === '\n') i++;
      row.push(current.trim());
      if (row.some(cell => cell !== '')) rows.push(row);
      row = [];
      current = '';
    } else {
      current += char;
    }
  }
  if (current !== '' || row.length > 0) {
    row.push(current.trim());
    if (row.some(cell => cell !== '')) rows.push(row);
  }
  return rows;
}

// ফোন নম্বর ক্লিন করে 880 ফরম্যাটে নেওয়ার ফাংশন
function formatWhatsApp(phone) {
  if (!phone) return '';
  let digits = phone.replace(/\D/g, '');
  if (digits.startsWith('01')) {
    digits = '88' + digits;
  } else if (digits.startsWith('1') && digits.length === 10) {
    digits = '880' + digits;
  }
  return digits;
}

// কমন রো-ম্যাপার (Central ও Session Wise উভয়ের জন্য)
function mapRowsToPeople(rows, isSessionTab = false) {
  if (!rows || rows.length < 2) return [];

  const headers = rows[0].map(h => h.toLowerCase().trim());
  const idx = {
    subCategory: headers.findIndex(h =>
      ['sub category', 'subcategory', 'section', 'session'].includes(h)
    ),
    name: headers.findIndex(h => h === 'name'),
    designation: headers.findIndex(h => ['designation', 'role'].includes(h)),
    phone: headers.findIndex(h => ['phone', 'whatsapp'].includes(h)),
    email: headers.findIndex(h => h === 'email'),
    facebook: headers.findIndex(h => h === 'facebook'),
    linkedin: headers.findIndex(h => h === 'linkedin'),
    photo: headers.findIndex(h => ['photo', 'image', 'avatar'].includes(h))
  };

  const result = [];
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const name = idx.name !== -1 ? (r[idx.name] || '').trim() : '';
    if (!name) continue;

    const subCategory = idx.subCategory !== -1
      ? (r[idx.subCategory] || '').trim()
      : (isSessionTab ? '' : 'General');

    const personObj = {
      name,
      role: idx.designation !== -1 ? (r[idx.designation] || '').trim() : '',
      photo: idx.photo !== -1 ? (r[idx.photo] || '').trim() : '',
      whatsapp: idx.phone !== -1 ? formatWhatsApp(r[idx.phone]) : '',
      email: idx.email !== -1 ? (r[idx.email] || '').trim() : '',
      facebook: idx.facebook !== -1 ? (r[idx.facebook] || '').trim() : '',
      linkedin: idx.linkedin !== -1 ? (r[idx.linkedin] || '').trim() : ''
    };

    if (isSessionTab) {
      personObj.session = subCategory;
    } else {
      personObj.section = subCategory || 'General';
    }

    result.push(personObj);
  }
  return result;
}

async function fetchSingleCSV(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const csvText = await response.text();
  return parseCSV(csvText);
}

// দুই ট্যাব থেকেই একসাথে ডাটা ফেচ ও প্রসেস করা
async function fetchSheetData() {
  const container = document.getElementById('directoryContainer');
  if (container) {
    container.innerHTML = `<div class="empty-state">তথ্য লোড হচ্ছে, অনুগ্রহ করে অপেক্ষা করুন...</div>`;
  }

  try {
    const [centralRes, sessionRes] = await Promise.allSettled([
      fetchSingleCSV(CSV_URLS.central),
      fetchSingleCSV(CSV_URLS.sessionWise)
    ]);

    if (centralRes.status === 'fulfilled') {
      const centralPeople = mapRowsToPeople(centralRes.value, false);
      const centralMap = new Map();

      for (const person of centralPeople) {
        if (!centralMap.has(person.section)) {
          centralMap.set(person.section, []);
        }
        centralMap.get(person.section).push(person);
      }

      representativesData.central = Array.from(centralMap, ([section, members]) => ({
        section,
        members
      }));
    } else {
      console.error('Central tab fetch failed:', centralRes.reason);
      representativesData.central = [];
    }

    if (sessionRes.status === 'fulfilled') {
      representativesData.sessionWise = mapRowsToPeople(sessionRes.value, true);
    } else {
      console.error('Session Wise tab fetch failed:', sessionRes.reason);
      representativesData.sessionWise = [];
    }

    if (centralRes.status === 'rejected' && sessionRes.status === 'rejected') {
      if (container) {
        container.innerHTML = `<div class="empty-state">ডাটা লোড করতে সমস্যা হয়েছে। ইন্টারনেট সংযোগ চেক করে পেজটি রিফ্রেশ করুন।</div>`;
      }
      return;
    }

    renderDirectory();
  } catch (error) {
    console.error('Error fetching sheet data:', error);
    if (container) {
      container.innerHTML = `<div class="empty-state">ডাটা লোড করতে সমস্যা হয়েছে। ইন্টারনেট সংযোগ চেক করে পেজটি রিফ্রেশ করুন।</div>`;
    }
  }
}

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
  const safeName = escapeHTML(person.name);
  const safeRole = escapeHTML(person.role);
  const safePhoto = escapeHTML(person.photo);
  const safeEmail = escapeHTML(person.email);
  const safeFacebook = escapeHTML(person.facebook);
  const safeLinkedin = escapeHTML(person.linkedin);
  const initials = escapeHTML(getInitials(person.name));

  const avatarHTML = person.photo
    ? `<img
         src="${safePhoto}"
         alt="${safeName}"
         class="rep-avatar"
         onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
       >
       <div class="avatar-fallback" style="display:none;">${initials}</div>`
    : `<div class="avatar-fallback" style="display:flex;">${initials}</div>`;

  const whatsappBtn = person.whatsapp
    ? `<a href="https://wa.me/${encodeURIComponent(person.whatsapp)}" target="_blank" rel="noopener" class="icon-circle" title="WhatsApp: +${escapeHTML(person.whatsapp)}" onclick="showToast('Opening WhatsApp for ${safeName}')">
        ${iconsSVG.whatsapp}
      </a>`
    : '';

  const emailBtn = person.email
    ? `<a href="mailto:${safeEmail}" class="icon-circle" title="Email: ${safeEmail}" onclick="showToast('Email: ${safeEmail}')">
        ${iconsSVG.email}
      </a>`
    : '';

  const facebookBtn = person.facebook
    ? `<a href="${safeFacebook}" target="_blank" rel="noopener" class="icon-circle" title="Facebook Profile" onclick="showToast('Opening Facebook Profile')">
        ${iconsSVG.facebook}
      </a>`
    : '';

  const linkedinBtn = person.linkedin
    ? `<a href="${safeLinkedin}" target="_blank" rel="noopener" class="icon-circle" title="LinkedIn Profile" onclick="showToast('Opening LinkedIn Profile')">
        ${iconsSVG.linkedin}
      </a>`
    : '';

  return `
    <article class="rep-card">
      <div class="card-profile-row">
        <div class="avatar-wrap">
          ${avatarHTML}
        </div>
        <div class="card-info">
          <h3 class="rep-name">${safeName}</h3>
          <p class="rep-role">${safeRole}</p>
        </div>
      </div>
      <div class="card-divider"></div>
      <div class="contact-row">
        <span class="contact-label">Contact -</span>
        <div class="contact-icons">
          ${whatsappBtn}
          ${emailBtn}
          ${facebookBtn}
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
    if (representativesData.central.length === 0) {
      container.innerHTML = `<div class="empty-state">কোনো সেন্ট্রাল প্রতিনিধি পাওয়া যায়নি।</div>`;
      return;
    }

    container.innerHTML = representativesData.central.map(group => `
      <section class="section-block">
        <div class="section-header">
          <div class="section-title-wrap">
            <span class="section-bar"></span>
            <h2 class="section-title">${escapeHTML(group.section)}</h2>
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
        (member.session || '').toLowerCase().includes(searchQuery) ||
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

// পেজ লোড হলে ইনিশিয়ালাইজ ও গুগল শিট থেকে ডাটা ফেচ করা
initAutoSessions();
fetchSheetData();
