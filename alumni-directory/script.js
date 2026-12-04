// ==========================================
// 1. SAMPLE / DEFAULT ALUMNI DATA
// ==========================================
const alumniData = [
  {
    id: "DPIANS-ME00001/2023-001",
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
    memberSince: "2023",
    contact: "01700000001",
    email: "rashedul@example.com",
    address: "Dewanganj, Jamalpur",
    photo: ""
  },
  {
    id: "DPIANS-ME00002/2018-001",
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
    memberSince: "2019",
    contact: "01700000002",
    email: "nusrat@example.com",
    address: "Tejgaon, Dhaka",
    photo: ""
  },
  {
    id: "DPIANS-ME00003/2020-001",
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
    memberSince: "2015",
    contact: "01700000003",
    email: "mahabub@example.com",
    address: "Tejgaon, Dhaka",
    photo: ""
  },
  {
    id: "DPIANS-ME00004/2024-001",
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
    profession: "Trainee Engineer",
    designation: "Junior Engineer",
    organization: "ACI Motors",
    workLocation: "Dhaka",
    role: "",
    memberSince: "2024",
    contact: "01700000004",
    email: "tanvir@example.com",
    address: "Rajshahi",
    photo: ""
  },
  {
    id: "DPIANS-ME00005/1955-001",
    name: "Engr. Abdul Karim",
    category: "Students",
    session: "1954-55",
    passingYear: "1955",
    bloodGroup: "O-",
    status: "Verified",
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
    memberSince: "1990",
    contact: "01700000005",
    email: "karim1955@example.com",
    address: "Bogura",
    photo: ""
  }
];

// ==========================================
// 2. ALL 64 DISTRICTS OF BANGLADESH
// ==========================================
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

// ==========================================
// 3. DOM REFERENCES
// ==========================================
const directoryView = document.getElementById("directoryView");
const profileView = document.getElementById("profileView");

const alumniSearch = document.getElementById("alumniSearch");
const searchBtn = document.getElementById("searchBtn");
const resetBtn = document.getElementById("resetBtn");

const sessionFilter = document.getElementById("sessionFilter");
const yearFilter = document.getElementById("yearFilter");
const categoryFilter = document.getElementById("categoryFilter");
const statusFilter = document.getElementById("statusFilter");
const bloodFilter = document.getElementById("bloodFilter");

// Searchable District elements
const districtSelectBox = document.getElementById("districtSelectBox");
const districtDisplay = document.getElementById("districtDisplay");
const districtSelectedText = document.getElementById("districtSelectedText");
const districtFilter = document.getElementById("districtFilter");
const districtDropdown = document.getElementById("districtDropdown");
const districtSearchInput = document.getElementById("districtSearchInput");
const districtOptionsList = document.getElementById("districtOptionsList");

const memberList = document.getElementById("memberList");
const resultCount = document.getElementById("resultCount");
const backToDirectoryBtn = document.getElementById("backToDirectoryBtn");

// ==========================================
// 4. POPULATE SESSION & PASSING YEAR
// ==========================================
function populateSessionsAndYears() {
  const currentYear = new Date().getFullYear();

  // Session: Current (e.g., 2026-27) down to 1954-55
  for (let y = currentYear; y >= 1954; y--) {
    const nextShort = String(y + 1).slice(-2);
    const sessionStr = `${y}-${nextShort}`;
    const opt = document.createElement("option");
    opt.value = sessionStr;
    opt.textContent = sessionStr;
    sessionFilter.appendChild(opt);
  }

  // Passing Year: Current (e.g., 2026) down to 1955
  for (let y = currentYear; y >= 1955; y--) {
    const opt = document.createElement("option");
    opt.value = String(y);
    opt.textContent = String(y);
    yearFilter.appendChild(opt);
  }
}

// ==========================================
// 5. SEARCHABLE DISTRICT DROPDOWN LOGIC
// ==========================================
function renderDistrictOptions(searchTerm = "") {
  const query = searchTerm.trim().toLowerCase();
  const currentVal = districtFilter.value;
  districtOptionsList.innerHTML = "";

  // "All Districts" default option
  if (!query || "all districts".includes(query)) {
    const allLi = document.createElement("li");
    allLi.textContent = "All Districts";
    if (currentVal === "") allLi.classList.add("active");
    allLi.addEventListener("click", () => selectDistrict(""));
    districtOptionsList.appendChild(allLi);
  }

  const matched = bdDistricts.filter(d => d.toLowerCase().includes(query));

  if (matched.length === 0) {
    const emptyLi = document.createElement("li");
    emptyLi.textContent = "No district found";
    emptyLi.className = "no-district";
    districtOptionsList.appendChild(emptyLi);
    return;
  }

  matched.forEach(district => {
    const li = document.createElement("li");
    li.textContent = district;
    if (currentVal === district) li.classList.add("active");
    li.addEventListener("click", () => selectDistrict(district));
    districtOptionsList.appendChild(li);
  });
}

function selectDistrict(value) {
  districtFilter.value = value;
  districtSelectedText.textContent = value || "All Districts";
  closeDistrictDropdown();
  filterMembers();
}

function openDistrictDropdown() {
  districtSelectBox.classList.add("open");
  districtDropdown.classList.remove("hidden");
  districtSearchInput.value = "";
  renderDistrictOptions("");
  setTimeout(() => districtSearchInput.focus(), 10);
}

function closeDistrictDropdown() {
  districtSelectBox.classList.remove("open");
  districtDropdown.classList.add("hidden");
}

districtDisplay.addEventListener("click", (e) => {
  e.stopPropagation();
  if (districtDropdown.classList.contains("hidden")) {
    openDistrictDropdown();
  } else {
    closeDistrictDropdown();
  }
});

districtSearchInput.addEventListener("input", (e) => {
  renderDistrictOptions(e.target.value);
});

districtDropdown.addEventListener("click", (e) => {
  e.stopPropagation();
});

document.addEventListener("click", () => {
  closeDistrictDropdown();
});

// ==========================================
// 6. FILTER & RENDER MEMBERS
// ==========================================
function getInitials(name) {
  if (!name) return "MA";
  const parts = name.replace(/^Engr\.\s*/i, "").trim().split(/\s+/);
  return parts.slice(0, 2).map(p => p[0].toUpperCase()).join("");
}

function filterMembers() {
  const keyword = alumniSearch.value.trim().toLowerCase();
  const selectedSession = sessionFilter.value;
  const selectedYear = yearFilter.value;
  const selectedCategory = categoryFilter.value;
  const selectedStatus = statusFilter.value;
  const selectedBlood = bloodFilter.value;
  const selectedDistrict = districtFilter.value;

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
      member.district,
      member.upazila,
      member.division,
      member.session,
      member.passingYear,
      member.bloodGroup,
      member.contact,
      member.email,
      member.role,
      member.organization
    ].join(" ").toLowerCase();

    const matchKeyword = !keyword || searchableText.includes(keyword);

    return (
      matchSession &&
      matchYear &&
      matchCategory &&
      matchStatus &&
      matchBlood &&
      matchDistrict &&
      matchKeyword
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

    card.innerHTML = `
      <div class="member-avatar">${avatarHTML}</div>
      <div class="member-details">
        <div class="member-name">${member.name}</div>
        <div class="member-id">Alumni ID: ${member.id}</div>
        ${member.role ? `<div class="member-role">${member.role}</div>` : ""}
      </div>
      <div class="member-right">
        <span class="member-category ${isTeacher ? "teacher" : ""}">${member.category}</span>
        <button type="button" class="view-profile">View Profile &rsaquo;</button>
      </div>
    `;

    card.querySelector(".view-profile").addEventListener("click", () => openProfile(member));
    memberList.appendChild(card);
  });
}

// ==========================================
// 7. PROFILE VIEW LOGIC
// ==========================================
function openProfile(member) {
  directoryView.classList.add("hidden");
  profileView.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });

  const photoBox = document.getElementById("profilePhoto");
  photoBox.innerHTML = member.photo
    ? `<img src="${member.photo}" alt="${member.name}" />`
    : getInitials(member.name);

  document.getElementById("profileName").textContent = member.name || "-";
  document.getElementById("profileID").textContent = `Alumni ID: ${member.id || "-"}`;

  const statusEl = document.getElementById("verificationStatus");
  if (member.status === "Verified") {
    statusEl.innerHTML = `<span class="verified-status">&#10004; Verified Member</span>`;
  } else {
    statusEl.innerHTML = `<span class="pending-status">&#9203; Pending Verification</span>`;
  }

  const tagsEl = document.getElementById("profileTags");
  tagsEl.innerHTML = `
    <span class="profile-tag">${member.category || "-"}</span>
    <span class="profile-tag">Session: ${member.session || "-"}</span>
    <span class="profile-tag">Passing: ${member.passingYear || "-"}</span>
    <span class="profile-tag">Blood: ${member.bloodGroup || "-"}</span>
    <span class="profile-tag">${member.district || "-"}</span>
  `;

  document.getElementById("personalName").textContent = member.name || "-";
  document.getElementById("personalID").textContent = member.id || "-";
  document.getElementById("personalCategory").textContent = member.category || "-";
  document.getElementById("personalBlood").textContent = member.bloodGroup || "-";
  document.getElementById("personalUpazila").textContent = member.upazila || "-";
  document.getElementById("personalDistrict").textContent = member.district || "-";
  document.getElementById("personalDivision").textContent = member.division || "-";

  document.getElementById("educationExam").textContent = member.lastExam || "-";
  document.getElementById("educationTrade").textContent = member.trade || "-";
  document.getElementById("educationSession").textContent = member.session || "-";
  document.getElementById("educationYear").textContent = member.passingYear || "-";
  document.getElementById("educationInstitute").textContent = member.institute || "-";

  document.getElementById("profession").textContent = member.profession || "-";
  document.getElementById("designation").textContent = member.designation || "-";
  document.getElementById("organization").textContent = member.organization || "-";
  document.getElementById("workLocation").textContent = member.workLocation || "-";

  const assocRoleEl = document.getElementById("associationRole");
  if (member.role) {
    assocRoleEl.textContent = `Designation in Association: ${member.role}`;
    assocRoleEl.hidden = false;
  } else {
    assocRoleEl.hidden = true;
  }

  document.getElementById("membershipStatus").textContent = member.status || "-";
  document.getElementById("memberSince").textContent = member.memberSince || "-";

  const contactEl = document.getElementById("contactNumber");
  contactEl.textContent = member.contact || "-";
  contactEl.href = member.contact ? `tel:${member.contact}` : "#";

  const emailEl = document.getElementById("contactEmail");
  emailEl.textContent = member.email || "-";
  emailEl.href = member.email ? `mailto:${member.email}` : "#";

  document.getElementById("contactAddress").textContent = member.address || "-";
}

backToDirectoryBtn.addEventListener("click", () => {
  profileView.classList.add("hidden");
  directoryView.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// ==========================================
// 8. EVENT LISTENERS & INITIALIZATION
// ==========================================
alumniSearch.addEventListener("input", filterMembers);
searchBtn.addEventListener("click", filterMembers);
sessionFilter.addEventListener("change", filterMembers);
yearFilter.addEventListener("change", filterMembers);
categoryFilter.addEventListener("change", filterMembers);
statusFilter.addEventListener("change", filterMembers);
bloodFilter.addEventListener("change", filterMembers);

resetBtn.addEventListener("click", () => {
  alumniSearch.value = "";
  sessionFilter.value = "";
  yearFilter.value = "";
  categoryFilter.value = "";
  statusFilter.value = "";
  bloodFilter.value = "";
  districtFilter.value = "";
  districtSelectedText.textContent = "All Districts";
  closeDistrictDropdown();
  filterMembers();
});

// Initialize on load
populateSessionsAndYears();
renderDistrictOptions("");
filterMembers();
