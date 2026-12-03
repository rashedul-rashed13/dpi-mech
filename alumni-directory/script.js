document.addEventListener("DOMContentLoaded", () => {
  /* ==========================================
     1. DEMO MEMBER DATABASE (WITH PHOTO URLS)
  ========================================== */
  const members = [
    {
      name: "Rashedul Islam",
      photo: "",
      category: "Students",
      blood: "O+",
      status: "Verified",
      upazila: "Dewanganj",
      district: "Jamalpur",
      division: "Mymensingh",
      exam: "Diploma in Engineering",
      trade: "70 - Mechanical Technology",
      session: "2019-20",
      year: "2023",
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
      photo: "",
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
      photo: "",
      category: "Students",
      blood: "B+",
      status: "Pending",
      upazila: "Islampur",
      district: "Jamalpur",
      division: "Mymensingh",
      exam: "Diploma in Engineering",
      trade: "30 - Machine Tools Operation and Maintenance",
      session: "2019-20",
      year: "2023",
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
      photo: "",
      category: "Students",
      blood: "AB+",
      status: "Verified",
      upazila: "Melandaha",
      district: "Jamalpur",
      division: "Mymensingh",
      exam: "Diploma in Engineering",
      trade: "32 - Refrigeration and Air-conditioning",
      session: "2017-18",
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
      photo: "",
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
      photo: "",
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

  /* ==========================================
     1B. AUTO ALUMNI ID GENERATOR
     Format: DPIANS-ME00001/2023-001
  ========================================== */
  function getDeptCode(member) {
    const raw = `${member.deptCode || ""} ${member.trade || ""} ${member.institute || ""}`.toLowerCase();
    if (raw.includes("computer")) return "CT";
    if (raw.includes("electrical")) return "EE";
    if (raw.includes("electronics")) return "ET";
    if (raw.includes("civil")) return "CV";
    return "ME";
  }

  function assignAutoAlumniIds(list) {
    const yearCounts = {};
    let overallCount = 0;

    return list.map((member) => {
      if (member.alumniId && member.alumniId.trim()) {
        return { ...member, id: member.alumniId.trim() };
      }

      overallCount += 1;
      const dept = getDeptCode(member);
      const overallSerial = String(overallCount).padStart(5, "0");

      const passYear = String(member.year || "0000").trim();
      yearCounts[passYear] = (yearCounts[passYear] || 0) + 1;
      const yearSerial = String(yearCounts[passYear]).padStart(3, "0");

      const generatedId = `DPIANS-${dept}${overallSerial}/${passYear}-${yearSerial}`;
      return {
        ...member,
        alumniId: generatedId,
        id: generatedId
      };
    });
  }

  const processedMembers = assignAutoAlumniIds(members);

  /* ==========================================
     2. POPULATE DYNAMIC FILTERS
  ========================================== */
  const currentYear = 2026;
  const sessionFilter = document.getElementById("sessionFilter");
  for (let y = currentYear; y >= 1955; y--) {
    const nextShort = String((y + 1) % 100).padStart(2, "0");
    const val = `${y}-${nextShort}`;
    const opt = document.createElement("option");
    opt.value = val;
    opt.textContent = val;
    sessionFilter.appendChild(opt);
  }

  const yearFilter = document.getElementById("yearFilter");
  for (let y = currentYear; y >= 1955; y--) {
    const opt = document.createElement("option");
    opt.value = String(y);
    opt.textContent = String(y);
    yearFilter.appendChild(opt);
  }

  function populateUniqueSelect(selectEl, keyName) {
    if (!selectEl) return;
    const values = [...new Set(processedMembers.map((m) => (m[keyName] || "").trim()).filter(Boolean))].sort();
    values.forEach((val) => {
      const opt = document.createElement("option");
      opt.value = val;
      opt.textContent = val;
      selectEl.appendChild(opt);
    });
  }

  const tradeFilter = document.getElementById("tradeFilter");
  const statusFilter = document.getElementById("statusFilter");
  const divisionFilter = document.getElementById("divisionFilter");
  const districtFilter = document.getElementById("districtFilter");
  const upazilaFilter = document.getElementById("upazilaFilter");
  const professionFilter = document.getElementById("professionFilter");

  populateUniqueSelect(tradeFilter, "trade");
  populateUniqueSelect(divisionFilter, "division");
  populateUniqueSelect(districtFilter, "district");
  populateUniqueSelect(upazilaFilter, "upazila");
  populateUniqueSelect(professionFilter, "profession");

  /* ==========================================
     3. VIEW & HELPERS
  ========================================== */
  const directoryView = document.getElementById("directoryView");
  const profileView = document.getElementById("profileView");
  const toastMsg = document.getElementById("toastMsg");

  function showToast(text) {
    toastMsg.textContent = text;
    toastMsg.classList.remove("hidden");
    clearTimeout(window.__toastTimer);
    window.__toastTimer = setTimeout(() => toastMsg.classList.add("hidden"), 2500);
  }

  function getInitials(name) {
    return name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join("");
  }

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[char]);
  }

  function renderAvatarContent(member) {
    const initials = escapeHTML(getInitials(member.name));
    if (member.photo && member.photo.trim()) {
      const safePhoto = escapeHTML(member.photo.trim());
      const safeName = escapeHTML(member.name);
      return `<img src="${safePhoto}" alt="${safeName}" onerror="this.remove(); this.parentElement.textContent='${initials}';" />`;
    }
    return initials;
  }

  function updateView(activeProfileId = null) {
    if (activeProfileId) {
      directoryView.classList.add("hidden");
      profileView.classList.remove("hidden");
      renderProfile(activeProfileId);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      profileView.classList.add("hidden");
      directoryView.classList.remove("hidden");
    }
  }

  /* ==========================================
     4. DIRECTORY SEARCH & FILTER
  ========================================== */
  const searchInput = document.getElementById("alumniSearch");
  const searchBtn = document.getElementById("searchBtn");
  const categoryFilter = document.getElementById("categoryFilter");
  const bloodFilter = document.getElementById("bloodFilter");
  const resetBtn = document.getElementById("resetBtn");
  const memberList = document.getElementById("memberList");
  const resultCount = document.getElementById("resultCount");

  function renderMembers() {
    const searchText = searchInput.value.trim().toLowerCase();
    const selectedCategory = categoryFilter.value;
    const selectedSession = sessionFilter.value;
    const selectedYear = yearFilter.value;
    const selectedBlood = bloodFilter.value;
    const selectedTrade = tradeFilter.value;
    const selectedStatus = statusFilter.value;
    const selectedDivision = divisionFilter.value;
    const selectedDistrict = districtFilter.value;
    const selectedUpazila = upazilaFilter.value;
    const selectedProfession = professionFilter.value;

    const filteredMembers = processedMembers.filter((member) => {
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
        (!selectedBlood || member.blood === selectedBlood) &&
        (!selectedTrade || member.trade === selectedTrade) &&
        (!selectedStatus || member.status === selectedStatus) &&
        (!selectedDivision || member.division === selectedDivision) &&
        (!selectedDistrict || member.district === selectedDistrict) &&
        (!selectedUpazila || member.upazila === selectedUpazila) &&
        (!selectedProfession || member.profession === selectedProfession)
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
        const avatarContent = renderAvatarContent(member);

        return `
          <article class="member-card">
            <div class="member-avatar" aria-hidden="true">${avatarContent}</div>
            <div class="member-details">
              <div class="member-name">${name}</div>
              <div class="member-id">Alumni ID: ${id}</div>
              ${role ? `<div class="member-role">${role}</div>` : ""}
            </div>
            <div class="member-right">
              <span class="member-category ${member.category === "Teachers" ? "teacher" : ""}">
                ${categoryLabel}
              </span>
              <button type="button" class="view-profile" data-profile-id="${id}">
                View Profile &#8599;
              </button>
            </div>
          </article>
        `;
      })
      .join("");
  }

  /* ==========================================
     5. PROFILE RENDERER
  ========================================== */
  function setText(elementID, value) {
    const element = document.getElementById(elementID);
    if (!element) return;
    element.textContent = value && String(value).trim() ? value : "N/A";
  }

  function renderProfile(memberID) {
    const member = processedMembers.find((item) => item.id === memberID);
    if (!member) return;

    const profilePhoto = document.getElementById("profilePhoto");
    profilePhoto.innerHTML = renderAvatarContent(member);

    setText("profileName", member.name);
    setText("profileID", `Alumni ID: ${member.id}`);

    const verificationStatus = document.getElementById("verificationStatus");
    if (member.status === "Verified") {
      verificationStatus.textContent = "✓ Verified Alumni";
      verificationStatus.className = "verified-status";
    } else {
      verificationStatus.textContent = "● Pending Verification";
      verificationStatus.className = "pending-status";
    }

    const categoryLabel = member.category === "Teachers" ? "Teacher" : "Student";
    const tags = [categoryLabel, member.blood, member.upazila + ", " + member.district];
    document.getElementById("profileTags").innerHTML = tags
      .map((t) => `<span class="profile-tag">${escapeHTML(t)}</span>`)
      .join("");

    setText("personalName", member.name);
    setText("personalID", member.id);
    setText("personalCategory", categoryLabel);
    setText("personalBlood", member.blood);
    setText("personalUpazila", member.upazila);
    setText("personalDistrict", member.district);
    setText("personalDivision", member.division);

    setText("educationExam", member.exam);
    setText("educationTrade", member.trade);
    setText("educationSession", member.session);
    setText("educationYear", member.year);
    setText("educationInstitute", member.institute);

    setText("profession", member.profession);
    setText("designation", member.designation);
    setText("organization", member.organization);
    setText("workLocation", member.workLocation);

    const roleBox = document.getElementById("associationRole");
    if (member.role && member.role.trim()) {
      roleBox.textContent = member.role + " · Mechanical Alumni Association";
      roleBox.hidden = false;
    } else {
      roleBox.hidden = true;
    }
    setText("membershipStatus", member.status);
    setText("memberSince", member.memberSince);

    const contactNumber = document.getElementById("contactNumber");
    if (member.contact) {
      contactNumber.textContent = member.contact;
      contactNumber.href = "tel:" + member.contact.replace(/[^\d+]/g, "");
    } else {
      contactNumber.textContent = "N/A";
      contactNumber.removeAttribute("href");
    }

    const contactEmail = document.getElementById("contactEmail");
    if (member.email) {
      contactEmail.textContent = member.email;
      contactEmail.href = "mailto:" + member.email;
    } else {
      contactEmail.textContent = "N/A";
      contactEmail.removeAttribute("href");
    }

    setText("contactAddress", member.address);
  }

  /* ==========================================
     6. EVENT LISTENERS
  ========================================== */
  document.getElementById("backHomeBtn").addEventListener("click", () => {
    showToast("In production, this navigates to ../index.html");
  });

  document.getElementById("backToDirectoryBtn").addEventListener("click", () => {
    updateView(null);
  });

  memberList.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-profile-id]");
    if (btn) {
      updateView(btn.dataset.profileId);
    }
  });

  searchBtn.addEventListener("click", renderMembers);
  searchInput.addEventListener("input", renderMembers);

  const filters = [
    categoryFilter,
    sessionFilter,
    yearFilter,
    bloodFilter,
    tradeFilter,
    statusFilter,
    divisionFilter,
    districtFilter,
    upazilaFilter,
    professionFilter
  ];
  filters.forEach((filter) => filter.addEventListener("change", renderMembers));

  resetBtn.addEventListener("click", () => {
    searchInput.value = "";
    filters.forEach((f) => (f.value = ""));
    renderMembers();
  });

  /* Initial Load */
  renderMembers();
  updateView();
});
