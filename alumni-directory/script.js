
// লগইন চেক: লগইন না থাকলে ../login/ এ পাঠাবে
(function checkAuth() {
  const isLoggedIn =
    localStorage.getItem("isLoggedIn") === "true" ||
    localStorage.getItem("userLoggedIn") === "true" ||
    sessionStorage.getItem("isLoggedIn") === "true" ||
    Boolean(localStorage.getItem("loggedInUser"));

  if (!isLoggedIn) {
    window.location.replace("../login/");
  }
})();

// ডেমো সদস্য তালিকা (পরে আপনার রিয়েল/Supabase ডাটা দিয়ে বসাতে পারবেন)
const alumniMembers = [
  {
    name: "Md. Rahat Islam",
    id: "DPI-MECH-001",
    category: "Student",
    session: "2019-20",
    blood: "O+",
    role: "Senior Executive",
    location: "Dhaka"
  },
  {
    name: "Nusrat Jahan",
    id: "DPI-MECH-002",
    category: "Student",
    session: "2018-19",
    blood: "A+",
    role: "Alumni Member",
    location: "Gazipur"
  },
  {
    name: "Engr. Tanvir Ahmed",
    id: "DPI-MECH-T01",
    category: "Teacher",
    session: "2017-18",
    blood: "B+",
    role: "Instructor",
    location: "Tejgaon, Dhaka"
  }
];

const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const sessionFilter = document.getElementById("sessionFilter");
const bloodFilter = document.getElementById("bloodFilter");
const resetBtn = document.getElementById("resetBtn");
const directoryList = document.getElementById("directoryList");
const resultCount = document.getElementById("resultCount");

function getInitials(name) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function renderMembers() {
  const query = searchInput.value.trim().toLowerCase();
  const category = categoryFilter.value;
  const session = sessionFilter.value;
  const blood = bloodFilter.value;

  const filtered = alumniMembers.filter((m) => {
    const matchesQuery =
      !query ||
      m.name.toLowerCase().includes(query) ||
      m.id.toLowerCase().includes(query) ||
      m.location.toLowerCase().includes(query) ||
      m.session.toLowerCase().includes(query);

    const matchesCategory = category === "all" || m.category === category;
    const matchesSession = session === "all" || m.session === session;
    const matchesBlood = blood === "all" || m.blood === blood;

    return matchesQuery && matchesCategory && matchesSession && matchesBlood;
  });

  resultCount.textContent = `Showing ${filtered.length} of ${alumniMembers.length} members`;

  if (filtered.length === 0) {
    directoryList.innerHTML = `<p>No matching alumni found.</p>`;
    return;
  }

  directoryList.innerHTML = filtered
    .map(
      (m) => `
      <div class="member-card">
        <div class="avatar">${getInitials(m.name)}</div>
        <div class="member-info">
          <h3>${m.name}</h3>
          <p>ID: ${m.id} &bull; Session: ${m.session}</p>
          <p>${m.role} &bull; ${m.location}</p>
          <span class="badge">Blood: ${m.blood}</span>
        </div>
      </div>
    `
    )
    .join("");
}

[searchInput, categoryFilter, sessionFilter, bloodFilter].forEach((el) => {
  el.addEventListener("input", renderMembers);
  el.addEventListener("change", renderMembers);
});

resetBtn.addEventListener("click", () => {
  searchInput.value = "";
  categoryFilter.value = "all";
  sessionFilter.value = "all";
  bloodFilter.value = "all";
  renderMembers();
});

renderMembers();
