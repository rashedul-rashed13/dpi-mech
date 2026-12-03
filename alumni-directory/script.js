document.addEventListener("DOMContentLoaded", () => {
  /* ==========================================
     0. PRODUCTION AUTH CHECK (Uncomment on live site)
     if (!localStorage.getItem("authToken")) {
       window.location.href = "../login/";
       return;
     }
  ========================================== */

  /* ==========================================
     1. MEMBER DATABASE
  ========================================== */
  const members = [
    {
      name: "Md. Rahim Uddin",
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
  
