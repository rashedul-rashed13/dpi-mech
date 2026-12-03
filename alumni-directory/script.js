/* ==========================================
   MECHANICAL ALUMNI DIRECTORY
   Demo Member Data + Search & Filter System
========================================== */

document.addEventListener("DOMContentLoaded", () => {
  const members = [
    {
      name: "Md. Rahim Uddin",
      id: "ME-2020-001",
      category: "Students",
      blood: "O+",
      status: "Verified",
      upazila: "Dewanganj",
      district: "Jamalpur",
      division: "Mymensingh",
      exam: "Diploma in Engineering",
      trade: "70 - Mechanical Technology",
      session: "2016-17",
      year: "2020",
      institute: "Department of Mechanical Engineering",
      profession: "Service Holder",
      designation: "Mechanical Technician",
      organization: "ABC Engineering Ltd.",
      workLocation: "Dhaka, Bangladesh",
      role: "General Secretary",
      memberSince: "2026",
      contact: "01700000001",
      email: "rahim@example.com",
      address: "Dewanganj, Jamalpur, Bangladesh"
    },
    {
      name: "Nusrat Jahan",
      id: "ME-2018-014",
      category: "Teachers",
      blood: "A+",
      status: "Verified",
      upazila: "Jamalpur Sadar",
      district: "Jamalpur",
      division: "Mymensingh",
      exam: "B.Sc. in Mechanical Engineering",
      trade: "CAD / CAM & Robotics",
      session: "2014-15",
      year: "2018",
      institute: "Department of Mechanical Engineering",
      profession: "Teacher",
      designation: "Senior Instructor",
      organization: "Technical Institute",
      workLocation: "Jamalpur, Bangladesh",
      role: "",
      memberSince: "2026",
      contact: "01700000002",
      email: "nusrat@example.com",
      address: "Jamalpur Sadar, Jamalpur, Bangladesh"
    },
    {
      name: "Sabbir Ahmed",
      id: "ME-2022-027",
      category: "Students",
      blood: "B+",
      status: "Pending",
      upazila: "Islampur",
      district: "Jamalpur",
      division: "Mymensingh",
      exam: "Diploma in Engineering",
      trade: "30 - Machine Tools Operation and Maintenance",
      session: "2018-19",
      year: "2022",
      institute: "Department of Mechanical Engineering",
      profession: "Student",
      designation: "Not Provided",
      organization: "Not Provided",
      workLocation: "Not Provided",
      role: "Executive Member",
      memberSince: "2026",
      contact: "01700000003",
      email: "sabbir@example.com",
      address: "Islampur, Jamalpur, Bangladesh"
    },
    {
      name: "Mst. Tania Akter",
      id: "ME-2021-035",
      category: "Students",
      blood: "AB+",
      status: "Verified",
      upazila: "Melandaha",
      district: "Jamalpur",
      division: "Mymensingh",
      exam: "Higher Secondary Certificate",
      trade: "32 - Refrigeration and Air-conditioning",
      session: "2019-20",
      year: "2021",
      institute: "Department of Mechanical Engineering",
      profession: "HVAC Technician",
      designation: "Junior Engineer",
      organization: "CoolTech Solutions",
      workLocation: "Chattogram, Bangladesh",
      role: "",
      memberSince: "2026",
      contact: "01700000004",
      email: "tania@example.com",
      address: "Melandaha, Jamalpur, Bangladesh"
    },
    {
      name: "Abdullah Al Mamun",
      id: "ME-2019-042",
      category: "Teachers",
      blood: "O-",
      status: "Verified",
      upazila: "Sarishabari",
      district: "Jamalpur",
      division: "Mymensingh",
      exam: "Diploma in Engineering",
      trade: "21 - Agro Machinery",
      session: "2015-16",
      year: "2019",
      institute: "Department of Mechanical Engineering",
      profession: "Teacher",
      designation: "Chief Instructor",
      organization: "Technical Institute",
      workLocation: "Jamalpur, Bangladesh",
      role: "President",
      memberSince: "2026",
      contact: "01700000005",
      email: "mamun@example.com",
      address: "Sarishabari, Jamalpur, Bangladesh"
    },
    {
      name: "Rasheed",
      id: "ME-2023-052",
      category: "Students",
      blood: "B-",
      status: "Verified",
      upazila: "Dewanganj",
      district: "Jamalpur",
      division: "Mymensingh",
      exam: "Diploma in Engineering",
      trade: "70 - Mechanical Technology",
      session: "2019-20",
      year: "2023",
      institute: "Department of Mechanical Engineering",
      profession: "Mechanical Engineer",
      designation: "Junior Engineer",
      organization: "Delta Mechanical Works",
      workLocation: "Dhaka, Bangladesh",
      role: "",
      memberSince: "2026",
      contact: "01700000006",
      email: "rasheed23@example.com",
      address: "Dewanganj, Jamalpur, Bangladesh"
    }
  ];

  // Populate Session (Now - 1955) & Passing Year (Now - 1955)
  const currentYear = new Date().getFullYear();
  const sessionFilter = document.getElementById("sessionFilter");
  const yearFilter = document.getElementById("yearFilter");

  for (let y = currentYear; y >= 1955; y--) {
    const nextShort = String((y + 1) % 100).padStart(2, "0");
    const sessionVal = `${y}-${nextShort}`;
    const sOpt = document.createElement("option");
    sOpt.value = sessionVal;
    sOpt.textContent = sessionVal;
    sessionFilter.appendChild(sOpt);

    const yOpt = document.createElement("option");
    yOpt.value = String(y);
    yOpt.textContent = String(y);
    yearFilter.appendChild(yOpt);
  }

  const searchInput = document.getElementById("alumniSearch");
  const searchBtn = document.getElementById("searchBtn");
  const categoryFilter = document.getElementById("categoryFilter");
  const bloodFilter = document.getElementById("bloodFilter");
  const resetBtn = document.getElementById("resetBtn");
  const memberList = document.getElementById("memberList");
  const resultCount = document.getElementById("resultCount");

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[char]);
  }

  function getInitials(name) {
    return name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join("");
  }

  function renderMembers() {
    const searchText = searchInput.value.trim().toLowerCase();
    const selectedCategory = categoryFilter.value;
    const selectedSession = sessionFilter.value;
    const selectedYear = yearFilter.value;
    const selectedBlood = bloodFilter.value;

    const filteredMembers = members.filter((member) => {
      const searchableText = [
        member.name,
        member.id,
        member.category,
        member.blood,
        member.status,
        member.upazila,
        member.district,
        member.division,
        member.exam,
        member.trade,
        member.session,
        member.year,
        member.institute,
        member.profession,
        member.designation,
        member.organization,
        member.workLocation,
        member.role,
        member.memberSince,
        member.contact,
        member.email,
        member.address
      ].join(" ").toLowerCase();

      return (
        (!searchText || searchableText.includes(searchText)) &&
        (!selectedCategory || member.category === selectedCategory) &&
        (!selectedSession || member.session === selectedSession) &&
        (!selectedYear || member.year === selectedYear) &&
        (!selectedBlood || member.blood === selectedBlood)
      );
    });

    resultCount.textContent = filteredMembers.length;

    if (filteredMembers.length === 0) {
      memberList.innerHTML = `
        <div class="no-results">
          No Alumni Found.<br />
          Try changing your search or filters.
        </div>
      `;
      return;
    }

    memberList.innerHTML = filteredMembers
      .map((member) => {
        const name = escapeHTML(member.name);
        const id = escapeHTML(member.id);
        const role = escapeHTML(member.role);
        const categoryLabel = member.category === "Teachers" ? "Teacher" : "Student";
        const initials = escapeHTML(getInitials(member.name));
        const profileURL = "profile.html?id=" + encodeURIComponent(member.id);

        return `
          <article class="member-card">
            <div class="member-avatar" aria-hidden="true">${initials}</div>
            <div class="member-details">
              <div class="member-name">${name}</div>
              <div class="member-id">ID: ${id}</div>
              ${role ? `<div class="member-role">${role}</div>` : ""}
            </div>
            <div class="member-right">
              <span class="member-category ${member.category === "Teachers" ? "teacher" : ""}">
                ${categoryLabel}
              </span>
              <a href="${profileURL}" class="view-profile">
                View Profile &#8599;
              </a>
            </div>
          </article>
        `;
      })
      .join("");
  }

  searchBtn.addEventListener("click", renderMembers);
  searchInput.addEventListener("input", renderMembers);

  const filters = [categoryFilter, sessionFilter, yearFilter, bloodFilter];
  filters.forEach((filter) => filter.addEventListener("change", renderMembers));

  resetBtn.addEventListener("click", () => {
    searchInput.value = "";
    filters.forEach((f) => (f.value = ""));
    renderMembers();
  });

  renderMembers();
});
