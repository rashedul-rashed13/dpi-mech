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

let alumniData = [];
window.ALUMNI_DIRECTORY_DATA = alumniData;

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

function mapRowToDirectoryItem(map, defaultCategory) {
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
    memberSince: pickField(map, ["membership", "membersince"]),
    contactPublic,
    contact: pickField(map, ["contract", "contact", "phone"]),
    email: pickField(map, ["email"]),
    facebook: pickField(map, ["facebook"]),
    linkedin: pickField(map, ["linkedin"]),
    address: pickField(map, ["address"]),
    photo: pickField(map, ["photo", "image", "avatar"]),
    cover: pickField(map, ["cover", "coverphoto", "coverimage", "banner"])
  });
}

async function fetchSheetRows(url, defaultCategory) {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const csvText = await res.text();
  sessionStorage.setItem(`alumni_csv_${defaultCategory}`, csvText);

  const grid = parseCSV(csvText);
  if (grid.length < 2) return [];
  const headers = grid[0];

  return grid
    .slice(1)
    .map(cells => {
      const map = {};
      headers.forEach((h, idx) => {
        map[normalizeHeader(h)] = cells[idx] ?? "";
      });
      return mapRowToDirectoryItem(map, defaultCategory);
    })
    .filter(Boolean);
}

const bdDistricts = [
  "Bagerhat", "Bandarban", "Barguna", "Barishal", "Bhola", "Bogura",
  "Brahmanbaria", "Chandpur", "Chapainawabganj", "Chattogram", "Chuadanga",
  "Cox's Bazar", "Cumilla", "Dhaka", "Dinajpur", "Faridpur", "Feni",
  "Gaibandha", "Gazipur", "Gopalganj", "Habiganj", "Jamalpur", "Jashore",
  "Jhalokati", "Jhenaidah", "Joypurhat", "Khagrachhari", "Khulna",
  "Kishoreganj", "Kurigram", "Kushtia", "Lakshmipur", "Lalmonirhat",
  "Madaripur", "Magura", "Manikganj", "Meherpur", "Moulvibazar",
  "Munshiganj", "Mymensingh", "Naogaon", "Narail", "Narayanganj",
  "Narsingdi", "Natore", "Netrokona", "Nilphamari", "Noakhali", "Pabna",
  "Panchagarh", "Patuakhali", "Pirojpur", "Rajbari", "Rajshahi",
  "Rangamati", "Rangpur", "Satkhira", "Shariatpur", "Sherpur",
  "Sirajganj", "Sunamganj", "Sylhet", "Tangail", "Thakurgaon"
];

const bdSessions = [];
const bdYears = [];
const bdCategories = ["Students", "Teachers"];
const bdStatuses = ["Verified", "Pending", "Suspend"];
const bdBloodGroups = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];

function populateSessionsAndYears() {
  const startYear = 2026;
  bdSessions.length = 0;
  bdYears.length = 0;

  for (let y = startYear; y >= 1954; y--) {
    const nextShort = String(y + 1).slice(-2);
    bdSessions.push(`${y}-${nextShort}`);
  }

  for (let y = startYear; y >= 1955; y--) {
    bdYears.push(String(y));
  }
}

const alumniSearch = document.getElementById("alumniSearch");
const searchBtn = document.getElementById("searchBtn");
const resetBtn = document.getElementById("resetBtn");
const memberList = document.getElementById("memberList");
const resultCount = document.getElementById("resultCount");
const backHomeBtn = document.getElementById("backHomeBtn");
const toastMsg = document.getElementById("toastMsg");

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

if (backHomeBtn) {
  backHomeBtn.addEventListener("click", (e) => {
    e.preventDefault();
    showToast("Live Preview: Back to Home clicked");
  });
}

const dropdownControllers = [];

function createCustomDropdown({
  boxEl,
  displayBtn,
  selectedTextEl,
  hiddenInput,
  dropdownEl,
  optionsListEl,
  items,
  allLabel,
  searchable = false,
  searchPlaceholder = "Type to filter...",
  onSelect
}) {
  let searchInput = null;

  if (searchable) {
    const wrap = document.createElement("div");
    wrap.className = "dropdown-search-wrap";
    searchInput = document.createElement("input");
    searchInput.type = "search";
    searchInput.className = "dropdown-search-input";
    searchInput.placeholder = searchPlaceholder;
    searchInput.autocomplete = "off";
    wrap.appendChild(searchInput);
    dropdownEl.insertBefore(wrap, optionsListEl);

    searchInput.addEventListener("input", () => {
      renderOptions(searchInput.value);
    });
  }

  function renderOptions(query = "") {
    const currentVal = hiddenInput.value;
    const normalizedQuery = String(query || "").trim().toLowerCase();
    optionsListEl.innerHTML = "";

    const allLi = document.createElement("li");
    allLi.textContent = allLabel;
    if (currentVal === "") allLi.classList.add("active");
    allLi.addEventListener("click", () => selectValue(""));
    optionsListEl.appendChild(allLi);

    const matchedItems = items.filter(item =>
      String(item).toLowerCase().includes(normalizedQuery)
    );

    matchedItems.forEach(item => {
      const li = document.createElement("li");
      li.textContent = item;
      if (currentVal === item) li.classList.add("active");
      li.addEventListener("click", () => selectValue(item));
      optionsListEl.appendChild(li);
    });

    if (matchedItems.length === 0) {
      const emptyLi = document.createElement("li");
      emptyLi.textContent = "No matching option";
      emptyLi.style.color = "#7a8497";
      emptyLi.style.cursor = "default";
      optionsListEl.appendChild(emptyLi);
    }
  }

  function closeDropdown() {
    boxEl.classList.remove("open");
    dropdownEl.classList.add("hidden");
  }

  function openDropdown() {
    dropdownControllers.forEach(ctrl => {
      if (ctrl.close !== closeDropdown) ctrl.close();
    });
    if (searchInput) searchInput.value = "";
    renderOptions("");
    boxEl.classList.add("open");
    dropdownEl.classList.remove("hidden");
    if (searchInput) {
      setTimeout(() => searchInput.focus(), 0);
    }
  }

  function selectValue(value) {
    hiddenInput.value = value;
    selectedTextEl.textContent = value || allLabel;
    if (searchInput) searchInput.value = "";
    renderOptions("");
    closeDropdown();
    if (typeof onSelect === "function") onSelect(value);
  }

  function resetValue() {
    hiddenInput.value = "";
    selectedTextEl.textContent = allLabel;
    if (searchInput) searchInput.value = "";
    renderOptions("");
    closeDropdown();
  }

  displayBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (dropdownEl.classList.contains("hidden")) {
      openDropdown();
    } else {
      closeDropdown();
    }
  });

  dropdownEl.addEventListener("click", (e) => {
    e.stopPropagation();
  });

  const controller = {
    close: closeDropdown,
    reset: resetValue,
    render: () => renderOptions(searchInput ? searchInput.value : "")
  };
  dropdownControllers.push(controller);
  return controller;
}

populateSessionsAndYears();

const sessionDropdownCtrl = createCustomDropdown({
  boxEl: document.getElementById("sessionSelectBox"),
  displayBtn: document.getElementById("sessionDisplay"),
  selectedTextEl: document.getElementById("sessionSelectedText"),
  hiddenInput: document.getElementById("sessionFilter"),
  dropdownEl: document.getElementById("sessionDropdown"),
  optionsListEl: document.getElementById("sessionOptionsList"),
  items: bdSessions,
  allLabel: "All Sessions",
  searchable: true,
  searchPlaceholder: "Search session (e.g. 2019-20)...",
  onSelect: filterMembers
});

const yearDropdownCtrl = createCustomDropdown({
  boxEl: document.getElementById("yearSelectBox"),
  displayBtn: document.getElementById("yearDisplay"),
  selectedTextEl: document.getElementById("yearSelectedText"),
  hiddenInput: document.getElementById("yearFilter"),
  dropdownEl: document.getElementById("yearDropdown"),
  optionsListEl: document.getElementById("yearOptionsList"),
  items: bdYears,
  allLabel: "All Years",
  searchable: true,
  searchPlaceholder: "Search year (e.g. 2023)...",
  onSelect: filterMembers
});

const categoryDropdownCtrl = createCustomDropdown({
  boxEl: document.getElementById("categorySelectBox"),
  displayBtn: document.getElementById("categoryDisplay"),
  selectedTextEl: document.getElementById("categorySelectedText"),
  hiddenInput: document.getElementById("categoryFilter"),
  dropdownEl: document.getElementById("categoryDropdown"),
  optionsListEl: document.getElementById("categoryOptionsList"),
  items: bdCategories,
  allLabel: "All Categories",
  onSelect: filterMembers
});

const statusDropdownCtrl = createCustomDropdown({
  boxEl: document.getElementById("statusSelectBox"),
  displayBtn: document.getElementById("statusDisplay"),
  selectedTextEl: document.getElementById("statusSelectedText"),
  hiddenInput: document.getElementById("statusFilter"),
  dropdownEl: document.getElementById("statusDropdown"),
  optionsListEl: document.getElementById("statusOptionsList"),
  items: bdStatuses,
  allLabel: "All Status",
  onSelect: filterMembers
});

const bloodDropdownCtrl = createCustomDropdown({
  boxEl: document.getElementById("bloodSelectBox"),
  displayBtn: document.getElementById("bloodDisplay"),
  selectedTextEl: document.getElementById("bloodSelectedText"),
  hiddenInput: document.getElementById("bloodFilter"),
  dropdownEl: document.getElementById("bloodDropdown"),
  optionsListEl: document.getElementById("bloodOptionsList"),
  items: bdBloodGroups,
  allLabel: "All Groups",
  onSelect: filterMembers
});

const districtDropdownCtrl = createCustomDropdown({
  boxEl: document.getElementById("districtSelectBox"),
  displayBtn: document.getElementById("districtDisplay"),
  selectedTextEl: document.getElementById("districtSelectedText"),
  hiddenInput: document.getElementById("districtFilter"),
  dropdownEl: document.getElementById("districtDropdown"),
  optionsListEl: document.getElementById("districtOptionsList"),
  items: bdDistricts,
  allLabel: "All Districts",
  searchable: true,
  searchPlaceholder: "Search district (e.g. Dhaka)...",
  onSelect: filterMembers
});

document.addEventListener("click", () => {
  dropdownControllers.forEach(ctrl => ctrl.close());
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    dropdownControllers.forEach(ctrl => ctrl.close());
  }
});

function getInitials(name) {
  if (!name) return "";
  const parts = name.replace(/^Engr\.\s*/i, "").trim().split(/\s+/);
  return parts.slice(0, 2).map(p => p[0].toUpperCase()).join("");
}

function isPendingStatus(member) {
  return String(member && member.status ? member.status : "").trim().toLowerCase() === "pending";
}

function getDisplayAlumniId(member) {
  if (isPendingStatus(member)) return "Verification on Process";
  return member.alumniId || "-";
}

function filterMembers() {
  const keyword = alumniSearch.value.trim().toLowerCase();
  const selectedSession = document.getElementById("sessionFilter").value;
  const selectedYear = document.getElementById("yearFilter").value;
  const selectedCategory = document.getElementById("categoryFilter").value;
  const selectedStatus = document.getElementById("statusFilter").value;
  const selectedBlood = document.getElementById("bloodFilter").value;
  const selectedDistrict = document.getElementById("districtFilter").value;

  const filtered = alumniData.filter(member => {
    const matchSession = !selectedSession || member.session === selectedSession;
    const matchYear = !selectedYear || member.passingYear === selectedYear;
    const matchCategory = !selectedCategory || member.category === selectedCategory;
    const matchStatus = !selectedStatus || member.status === selectedStatus;
    const matchBlood = !selectedBlood || member.bloodGroup === selectedBlood;
    const matchDistrict = !selectedDistrict || member.district.toLowerCase() === selectedDistrict.toLowerCase();

    const searchableText = [
      member.name,
      member.id,
      member.alumniId,
      member.batchId,
      member.district,
      member.upazila,
      member.division,
      member.session,
      member.passingYear,
      member.bloodGroup,
      member.contact,
      member.facebook,
      member.linkedin,
      member.email,
      member.role,
      member.organization
    ].join(" ").toLowerCase();

    return (
      matchSession &&
      matchYear &&
      matchCategory &&
      matchStatus &&
      matchBlood &&
      matchDistrict &&
      (!keyword || searchableText.includes(keyword))
    );
  });

  renderMembers(filtered);
}

function renderMembers(list, options = {}) {
  const { isLoading = false, errorMessage = "" } = options;
  resultCount.textContent = list.length;
  memberList.innerHTML = "";

  if (isLoading) {
    memberList.innerHTML = `
      <div class="no-results">
        Dear User,<br />Please wait, information is being loaded from the Mechanical Alumni Association of DPi Database.
      </div>
    `;
    return;
  }

  if (list.length === 0) {
    const isSheetEmpty = alumniData.length === 0 && !errorMessage;
    memberList.innerHTML = `
      <div class="no-results">
        ${
          errorMessage ||
          (isSheetEmpty
            ? "Verification on process"
            : "Dear User,<br />Sorry, no matching profile was found in the Mechanical Alumni Association of DPI Database. Please check the link or Alumni ID and try again.")
        }
      </div>
    `;
    return;
  }

  list.forEach(member => {
    const card = document.createElement("article");
    card.className = "member-card";

    const avatarHTML = member.photo
      ? `<img src="${member.photo}" alt="${member.name || ""}" />`
      : getInitials(member.name);

    const isTeacher = member.category === "Teachers";
    const isPending = isPendingStatus(member);
    const alumniIdLabel = getDisplayAlumniId(member);
    const batchIdLabel = member.batchId || "-";
    const roleBadgeHTML = member.role
      ? `<span class="member-role-badge">${member.role}</span>`
      : "";

    card.innerHTML = `
      <div class="member-avatar">${avatarHTML}</div>
      <div class="member-details">
        <div class="member-name-row">
          <div class="member-name">${member.name || "-"}</div>
          ${roleBadgeHTML}
        </div>
        <div class="member-id"><span class="member-identity-label">Alumni ID:</span><span class="member-identity-value ${isPending ? "pending-id" : ""}">${alumniIdLabel}</span><span class="member-id-sep" aria-hidden="true">|</span><span class="member-identity-label">Batch:</span><span class="member-identity-value">${batchIdLabel}</span></div>
      </div>
      <div class="member-right">
        <span class="member-category ${isTeacher ? "teacher" : ""}">${member.category}</span>
        <a class="view-profile" href="./profile.html?id=${encodeURIComponent(member.alumniId)}&category=${encodeURIComponent(member.category)}">View Profile &rsaquo;</a>
      </div>
    `;

    memberList.appendChild(card);
  });
}

async function initDirectory() {
  dropdownControllers.forEach(ctrl => ctrl.render());
  renderMembers([], { isLoading: true });

  try {
    const [students, teachers] = await Promise.all([
      fetchSheetRows(CSV_SOURCES.students, "Students"),
      fetchSheetRows(CSV_SOURCES.teachers, "Teachers")
    ]);
    const merged = [...students, ...teachers];
    alumniData = merged;
    window.ALUMNI_DIRECTORY_DATA = alumniData;
    filterMembers();
  } catch (err) {
    console.error("CSV fetch failed:", err);
    alumniData = [];
    window.ALUMNI_DIRECTORY_DATA = alumniData;
    renderMembers([], {
      errorMessage: "Dear User,<br />Sorry, no matching profile was found in the Mechanical Alumni Association of DPI Database. Please check the link or Alumni ID and try again."
    });
  }
}

alumniSearch.addEventListener("input", filterMembers);
searchBtn.addEventListener("click", filterMembers);

resetBtn.addEventListener("click", () => {
  alumniSearch.value = "";
  sessionDropdownCtrl.reset();
  yearDropdownCtrl.reset();
  categoryDropdownCtrl.reset();
  statusDropdownCtrl.reset();
  bloodDropdownCtrl.reset();
  districtDropdownCtrl.reset();
  filterMembers();
});

initDirectory();
