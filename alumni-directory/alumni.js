const rawAlumniData = [
  {
    id: "DPIANS-ME00001/DPIANS-ME2023/001",
    name: "Rashedul Islam",
    category: "Students",
    session: "2019-20",
    passingYear: "2023",
    bloodGroup: "O+",
    status: "Verified",
    district: "Jamalpur",
    upazila: "Dewanganj",
    division: "Mymensingh",
    trade: "Mechanical Technology",
    lastExam: "Diploma in Engineering",
    institute: "Dhaka Polytechnic Institute",
    profession: "Engineer",
    designation: "Sub-Assistant Engineer",
    organization: "Banga Building Materials Ltd",
    workLocation: "Dhaka",
    role: "General Secretary",
    memberSince: "2023-01-01",
    contactPublic: true,
    contact: "01700000001",
    email: "rashedul@example.com",
    facebook: "https://www.facebook.com/rashwd",
    linkedin: "https://www.linkedin.com/in/rashedul-islam",
    address: "Dewanganj, Jamalpur",
    photo: ""
  },
  {
    id: "DPIANS-ME00002/DPIANS-ME2018/001",
    name: "Nusrat Jahan",
    category: "Students",
    session: "2014-15",
    passingYear: "2018",
    bloodGroup: "A+",
    status: "Verified",
    district: "Dhaka",
    upazila: "Tejgaon",
    division: "Dhaka",
    trade: "Mechanical Technology",
    lastExam: "Diploma in Engineering",
    institute: "Dhaka Polytechnic Institute",
    profession: "Mechanical Engineer",
    designation: "Assistant Manager",
    organization: "Walton Hi-Tech Industries",
    workLocation: "Gazipur",
    role: "Organizing Secretary",
    memberSince: "2019-06-15",
    contactPublic: true,
    contact: "01700000002",
    email: "nusrat@example.com",
    facebook: "fb-profile-nusrat",
    linkedin: "",
    address: "Tejgaon, Dhaka",
    photo: ""
  },
  {
    id: "DPIANS-ME00003/DPIANS-ME2020/001",
    name: "Engr. Mahabubur Rahman",
    category: "Teachers",
    session: "2005-06",
    passingYear: "2009",
    bloodGroup: "B+",
    status: "Verified",
    district: "Cumilla",
    upazila: "Sadar",
    division: "Chattogram",
    trade: "Mechanical Technology",
    lastExam: "B.Sc in Mechanical Engineering",
    institute: "Dhaka Polytechnic Institute",
    profession: "Teaching",
    designation: "Instructor (Mechanical)",
    organization: "Dhaka Polytechnic Institute",
    workLocation: "Tejgaon, Dhaka",
    role: "Chief Advisor",
    memberSince: "2015-03-10",
    contactPublic: true,
    contact: "01700000003",
    email: "mahabub@example.com",
    facebook: "",
    linkedin: "in-profile-mahabub",
    address: "Tejgaon, Dhaka",
    photo: ""
  },
  {
    id: "DPIANS-ME00004/DPIANS-ME2024/001",
    name: "Tanvir Ahmed",
    category: "Students",
    session: "2020-21",
    passingYear: "2024",
    bloodGroup: "AB+",
    status: "Pending",
    district: "Rajshahi",
    upazila: "Paba",
    division: "Rajshahi",
    trade: "Mechanical Technology",
    lastExam: "Diploma in Engineering",
    institute: "Dhaka Polytechnic Institute",
    profession: "Student",
    designation: "Junior Engineer",
    organization: "ACI Motors",
    workLocation: "Gazipur",
    department: "Mechanical Engineering",
    university: "Dhaka University of Engineering & Technology (DUET)",
    role: "",
    memberSince: "2024-02-20",
    contactPublic: false,
    contact: "01700000004",
    email: "tanvir@example.com",
    facebook: "",
    linkedin: "",
    address: "Rajshahi",
    photo: ""
  },
  {
    id: "DPIANS-ME00005/DPIANS-ME1955/001",
    name: "Engr. Abdul Karim",
    category: "Students",
    session: "1954-55",
    passingYear: "1955",
    bloodGroup: "O-",
    status: "Suspend",
    district: "Bogura",
    upazila: "Sadar",
    division: "Rajshahi",
    trade: "Mechanical Technology",
    lastExam: "Diploma in Engineering",
    institute: "Dhaka Polytechnic Institute",
    profession: "Retired Chief Engineer",
    designation: "Chief Engineer (Retd.)",
    organization: "Bangladesh Power Development Board",
    workLocation: "Dhaka",
    role: "Founding Batch Patron",
    memberSince: "1990-01-01",
    contactPublic: true,
    contact: "01700000005",
    email: "karim1955@example.com",
    facebook: "",
    linkedin: "",
    address: "Bogura",
    photo: ""
  }
];

const alumniData = rawAlumniData.map(member => {
  const rawId = String(member.id || "");
  const slashIndex = rawId.indexOf("/");
  const alumniId = slashIndex >= 0 ? rawId.slice(0, slashIndex) : rawId;
  const batchId = slashIndex >= 0 ? rawId.slice(slashIndex + 1) : "-";
  return {
    ...member,
    alumniId: alumniId.trim() || "-",
    batchId: batchId.trim() || "-"
  };
});

window.ALUMNI_DIRECTORY_DATA = alumniData;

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
  if (!name) return "MA";
  const parts = name.replace(/^Engr\.\s*/i, "").trim().split(/\s+/);
  return parts.slice(0, 2).map(p => p[0].toUpperCase()).join("");
}

function isPendingStatus(member) {
  return String(member && member.status ? member.status : "").trim().toLowerCase() === "pending";
}

function getDisplayAlumniId(member) {
  return isPendingStatus(member) ? "Verification on Process" : (member.alumniId || "-");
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

function renderMembers(list) {
  resultCount.textContent = list.length;
  memberList.innerHTML = "";

  if (list.length === 0) {
    memberList.innerHTML = `
      <div class="no-results">
        No Alumni Found.<br />
        Try changing your search or filters.
      </div>
    `;
    return;
  }

  list.forEach(member => {
    const card = document.createElement("article");
    card.className = "member-card";

    const avatarHTML = member.photo
      ? `<img src="${member.photo}" alt="${member.name}" />`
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
          <div class="member-name">${member.name}</div>
          ${roleBadgeHTML}
        </div>
        <div class="member-id"><span class="member-identity-label">Alumni ID:</span><span class="member-identity-value ${isPending ? "pending-id" : ""}">${alumniIdLabel}</span><span class="member-id-sep" aria-hidden="true">|</span><span class="member-identity-label">Batch:</span><span class="member-identity-value">${batchIdLabel}</span></div>
      </div>
      <div class="member-right">
        <span class="member-category ${isTeacher ? "teacher" : ""}">${member.category}</span>
        <a class="view-profile" href="./profile.html?id=${encodeURIComponent(member.alumniId)}">View Profile &rsaquo;</a>
      </div>
    `;

    memberList.appendChild(card);
  });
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

dropdownControllers.forEach(ctrl => ctrl.render());
filterMembers();
