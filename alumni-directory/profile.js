/* ==========================================
   MECHANICAL ALUMNI PROFILE
   Dynamic Profile Loader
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

  const params = new URLSearchParams(window.location.search);
  const memberID = params.get("id");
  const member = members.find((item) => item.id === memberID);

  function setText(elementID, value) {
    const element = document.getElementById(elementID);
    if (!element) return;
    element.textContent = value && String(value).trim() ? value : "N/A";
  }

  function getInitials(name) {
    return name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join("");
  }

  if (!member) {
    document.querySelectorAll(".profile-hero, .profile-section").forEach((section) => {
      section.hidden = true;
    });
    document.getElementById("profileNotFound").hidden = false;
    document.title = "Profile Not Found | Mechanical Alumni";
    return;
  }

  document.getElementById("profilePhoto").textContent = getInitials(member.name);
  setText("profileName", member.name);
  setText("profileID", "ID: " + member.id);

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
    .map((tag) => {
      const span = document.createElement("span");
      span.className = "profile-tag";
      span.textContent = tag;
      return span.outerHTML;
    })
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
  document.title = member.name + " | Mechanical Alumni Profile";
});
