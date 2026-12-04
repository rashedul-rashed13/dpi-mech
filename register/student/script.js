
document.addEventListener("DOMContentLoaded", async function () {
  "use strict";

  // =========================================
  // 1. CONFIGURATION
  // =========================================

  const supabase = window.supabaseClient;
  const form = document.getElementById("registrationForm");

  const GEO_URL =
    "https://iqbalhasandev.github.io/bangladesh-geo-json/bangladesh-geo.json";

  const currentYear = new Date().getFullYear();

  let currentUser = null;
  let alumniProfile = null;
  let geoData = null;
  let uploadedPhotoUrl = null;

  const $ = id => document.getElementById(id);

  const field = name =>
    document.querySelector(`[name="${name}"]`);

  const value = name =>
    field(name)?.value?.trim() || "";

  const checked = name =>
    document.querySelector(`[name="${name}"]:checked`)?.value || "";

  const show = (id, condition) => {
    const element = $(id);
    if (element) element.hidden = !condition;
  };

  function setValue(name, val) {
    const element = field(name);
    if (!element || val === null || val === undefined) return;

    element.value = String(val);
  }

  function setChecked(name, val) {
    const element = field(name);
    if (element) element.checked = Boolean(val);
  }

  function setOptions(element, items, placeholder) {
    if (!element) return;

    const previous = element.value;

    element.innerHTML = "";

    const first = document.createElement("option");
    first.value = "";
    first.textContent = placeholder || "Select";
    element.appendChild(first);

    items.forEach(item => {
      const option = document.createElement("option");

      if (typeof item === "string") {
        option.value = item;
        option.textContent = item;
      } else {
        option.value = item.value;
        option.textContent = item.label;
      }

      element.appendChild(option);
    });

    if (previous && [...element.options].some(o => o.value === previous)) {
      element.value = previous;
    }
  }

  function populateSelect(name, items, placeholder) {
    setOptions(field(name), items, placeholder);
  }

  function notify(message, type = "info") {
    alert(message);
  }

  // =========================================
  // 2. AUTHENTICATION
  // =========================================

  if (!supabase) {
    notify("Supabase connection পাওয়া যায়নি। পেজটি Refresh করুন।");
    return;
  }

  const { data: sessionData, error: sessionError } =
    await supabase.auth.getSession();

  if (sessionError || !sessionData?.session) {
    window.location.href = "../../login/student/";
    return;
  }

  currentUser = sessionData.session.user;

  // =========================================
  // 3. DOB DROPDOWNS
  // =========================================

  function initializeDOB() {
    const day = field("dobDay");
    const month = field("dobMonth");
    const year = field("dobYear");

    if (day) {
      populateSelect(
        "dobDay",
        Array.from({ length: 31 }, (_, i) =>
          String(i + 1).padStart(2, "0")
        ),
        "Day"
      );
    }

    if (month) {
      populateSelect(
        "dobMonth",
        [
          { value: "01", label: "January" },
          { value: "02", label: "February" },
          { value: "03", label: "March" },
          { value: "04", label: "April" },
          { value: "05", label: "May" },
          { value: "06", label: "June" },
          { value: "07", label: "July" },
          { value: "08", label: "August" },
          { value: "09", label: "September" },
          { value: "10", label: "October" },
          { value: "11", label: "November" },
          { value: "12", label: "December" }
        ],
        "Month"
      );
    }

    if (year) {
      populateSelect(
        "dobYear",
        Array.from(
          { length: currentYear - 1929 },
          (_, i) => String(currentYear - i)
        ),
        "Year"
      );
    }
  }

  // =========================================
  // 4. SESSION / PASSING YEAR
  // =========================================

  function initializeAcademicYears() {
    const years = Array.from(
      { length: currentYear - 1979 },
      (_, i) => String(currentYear - i)
    );

    const sessions = [];

    for (let y = currentYear; y >= 1980; y--) {
      sessions.push(`${y}-${y + 1}`);
    }

    [
      "diplomaSession"
    ].forEach(name => {
      populateSelect(name, sessions, "Select Session");
    });

    [
      "diplomaPassingYear",
      "alliedPassingYear",
      "makeupPassingYear"
    ].forEach(name => {
      populateSelect(name, years, "Passing Year");
    });
  }

  // =========================================
  // 5. CITY CORPORATIONS
  // =========================================

  const cityCorporations = [
    "Dhaka North City Corporation",
    "Dhaka South City Corporation",
    "Chattogram City Corporation",
    "Khulna City Corporation",
    "Rajshahi City Corporation",
    "Sylhet City Corporation",
    "Barishal City Corporation",
    "Rangpur City Corporation",
    "Gazipur City Corporation",
    "Narayanganj City Corporation",
    "Cumilla City Corporation",
    "Mymensingh City Corporation"
  ];

  function initializeCities() {
    [
      "presentCity",
      "permanentCity"
    ].forEach(name => {
      populateSelect(
        name,
        cityCorporations,
        "Select City Corporation"
      );
    });
  }

  function initializeWards() {
    const wards = Array.from(
      { length: 99 },
      (_, i) => String(i + 1).padStart(2, "0")
    );

    const municipalityWards = Array.from(
      { length: 15 },
      (_, i) => String(i + 1).padStart(2, "0")
    );

    [
      "presentCityWard",
      "permanentCityWard"
    ].forEach(name => {
      populateSelect(name, wards, "Select Ward");
    });

    [
      "presentMunicipalityWard",
      "permanentMunicipalityWard"
    ].forEach(name => {
      populateSelect(name, municipalityWards, "Select Ward");
    });
  }

  // =========================================
  // 6. BANGLADESH GEO DATA
  // =========================================

  function getArray(obj, possibleKeys) {
    if (Array.isArray(obj)) return obj;

    if (!obj || typeof obj !== "object") return [];

    for (const key of possibleKeys) {
      if (Array.isArray(obj[key])) return obj[key];
    }

    return [];
  }

  function getName(item) {
    if (typeof item === "string") return item;

    return (
      item?.name ||
      item?.division ||
      item?.district ||
      item?.upazila ||
      item?.union ||
      item?.name_en ||
      item?.bn_name ||
      ""
    );
  }

  function getParent(item, keys) {
    for (const key of keys) {
      const val = item?.[key];

      if (val !== undefined && val !== null) {
        return String(val);
      }
    }

    return "";
  }

  async function loadGeoData() {
    try {
      const response = await fetch(GEO_URL);

      if (!response.ok) {
        throw new Error("Geo data request failed");
      }

      const data = await response.json();

      geoData = {
        divisions: getArray(data, ["divisions"]),
        districts: getArray(data, ["districts"]),
        upazilas: getArray(data, ["upazilas", "sub_districts"]),
        unions: getArray(data, ["unions", "union_parishads"])
      };

      populateSelect(
        "presentDivision",
        geoData.divisions.map(getName).filter(Boolean),
        "Select Division"
      );

      populateSelect(
        "permanentDivision",
        geoData.divisions.map(getName).filter(Boolean),
        "Select Division"
      );

    } catch (error) {
      console.error("Geo data loading error:", error);

      notify(
        "বাংলাদেশের Address Data লোড করা যায়নি। Address dropdown ঠিকভাবে কাজ নাও করতে পারে।"
      );
    }
  }

  function findByName(items, name) {
    return items.find(
      item => getName(item).toLowerCase() === String(name).toLowerCase()
    );
  }

  function loadDistricts(prefix, divisionName) {
    if (!geoData) return;

    const division = findByName(
      geoData.divisions,
      divisionName
    );

    const divisionId = getParent(
      division,
      ["id", "division_id", "divisionId"]
    );

    const districts = geoData.districts.filter(item => {
      const parent = getParent(
        item,
        ["division_id", "divisionId", "division"]
      );

      return parent === divisionId ||
        parent.toLowerCase() === String(divisionName).toLowerCase();
    });

    populateSelect(
      `${prefix}District`,
      districts.map(getName).filter(Boolean),
      "Select District"
    );
  }

  function loadUpazilas(prefix, districtName) {
    if (!geoData) return;

    const district = findByName(
      geoData.districts,
      districtName
    );

    const districtId = getParent(
      district,
      ["id", "district_id", "districtId"]
    );

    const upazilas = geoData.upazilas.filter(item => {
      const parent = getParent(
        item,
        ["district_id", "districtId", "district"]
      );

      return parent === districtId ||
        parent.toLowerCase() === String(districtName).toLowerCase();
    });

    populateSelect(
      `${prefix}Upazila`,
      upazilas.map(getName).filter(Boolean),
      "Select Upazila"
    );
  }

  function loadUnions(prefix, upazilaName) {
    if (!geoData) return;

    const upazila = findByName(
      geoData.upazilas,
      upazilaName
    );

    const upazilaId = getParent(
      upazila,
      ["id", "upazila_id", "upazilaId"]
    );

    const unions = geoData.unions.filter(item => {
      const parent = getParent(
        item,
        ["upazila_id", "upazilaId", "upazila"]
      );

      return parent === upazilaId ||
        parent.toLowerCase() === String(upazilaName).toLowerCase();
    });

    populateSelect(
      `${prefix}UnionMunicipality`,
      unions.map(getName).filter(Boolean),
      "Select Union / Municipality"
    );
  }

  // =========================================
  // 7. ADDRESS TYPE VISIBILITY
  // =========================================

  function updateAddressVisibility(prefix) {
    const type = value(`${prefix}AddressType`);

    const isCity = type === "city_corporation";
    const isDistrict = type === "district";

    show(`${prefix}CityGroup`, isCity);
    show(`${prefix}CityWardGroup`, isCity);
    show(`${prefix}DivisionGroup`, isDistrict);
    show(`${prefix}DistrictGroup`, isDistrict);
    show(`${prefix}UpazilaGroup`, isDistrict);
    show(`${prefix}UnionMunicipalityGroup`, isDistrict);

    const cityWard = value(`${prefix}CityWard`);
    show(
      `${prefix}CityWardOtherGroup`,
      isCity && cityWard === "Others"
    );

    const municipalityWard = value(
      `${prefix}MunicipalityWard`
    );

    show(
      `${prefix}MunicipalityWardGroup`,
      isDistrict
    );

    show(
      `${prefix}MunicipalityWardOtherGroup`,
      isDistrict && municipalityWard === "Others"
    );
  }

  function bindAddressEvents(prefix) {
    field(`${prefix}AddressType`)?.addEventListener(
      "change",
      () => updateAddressVisibility(prefix)
    );

    field(`${prefix}CityWard`)?.addEventListener(
      "change",
      () => updateAddressVisibility(prefix)
    );

    field(`${prefix}MunicipalityWard`)?.addEventListener(
      "change",
      () => updateAddressVisibility(prefix)
    );

    field(`${prefix}Division`)?.addEventListener(
      "change",
      event => {
        loadDistricts(prefix, event.target.value);

        populateSelect(
          `${prefix}Upazila`,
          [],
          "Select Upazila"
        );

        populateSelect(
          `${prefix}UnionMunicipality`,
          [],
          "Select Union / Municipality"
        );
      }
    );

    field(`${prefix}District`)?.addEventListener(
      "change",
      event => {
        loadUpazilas(prefix, event.target.value);

        populateSelect(
          `${prefix}UnionMunicipality`,
          [],
          "Select Union / Municipality"
        );
      }
    );

    field(`${prefix}Upazila`)?.addEventListener(
      "change",
      event => loadUnions(prefix, event.target.value)
    );
  }

  // =========================================
  // 8. SAME ADDRESS
  // =========================================

  const addressFields = [
    "AddressType",
    "City",
    "CityWard",
    "CityWardOther",
    "Division",
    "District",
    "Upazila",
    "UnionMunicipality",
    "MunicipalityWard",
    "MunicipalityWardOther",
    "PostOffice",
    "PostCode",
    "Address"
  ];

  function copyPresentToPermanent() {
    addressFields.forEach(part => {
      const source = field(`present${part}`);
      const target = field(`permanent${part}`);

      if (!source || !target) return;

      target.value = source.value;
    });

    updateAddressVisibility("permanent");
  }

  function setPermanentAddressMode() {
    const same = $("sameAddress")?.checked;

    if (same) {
      copyPresentToPermanent();
    }

    addressFields.forEach(part => {
      const target = field(`permanent${part}`);

      if (target) {
        target.disabled = Boolean(same);
      }
    });
  }

  $("sameAddress")?.addEventListener(
    "change",
    setPermanentAddressMode
  );

  // =========================================
  // 9. DIPLOMA / ALLIED VISIBILITY
  // =========================================

  function updateAcademicVisibility() {
    const diploma = $("diplomaCheck")?.checked;
    const allied = $("alliedCheck")?.checked;

    show("diplomaFields", diploma);
    show("alliedFields", allied);

    if (!diploma && !allied) {
      // User must select at least one qualification.
    }
  }

  $("diplomaCheck")?.addEventListener(
    "change",
    updateAcademicVisibility
  );

  $("alliedCheck")?.addEventListener(
    "change",
    updateAcademicVisibility
  );

  // =========================================
  // 10. ALLIED POLYTECHNIC OTHER
  // =========================================

  function updateAlliedPolytechnic() {
    const selected = value("alliedPolytechnic");

    show(
      "alliedPolytechnicOtherGroup",
      selected.toLowerCase() === "other"
    );
  }

  field("alliedPolytechnic")?.addEventListener(
    "change",
    updateAlliedPolytechnic
  );

  // =========================================
  // 11. CURRENT STATUS VISIBILITY
  // =========================================

  function updateStatusVisibility() {
    const higher = $("higherStudiesCheck")?.checked;
    const job = $("jobCheck")?.checked;
    const business = $("businessCheck")?.checked;
    const other = $("otherStatusCheck")?.checked;

    show("higherStudiesFields", higher);
    show("higherStudiesDepartmentGroup", higher);

    show("jobFields", job);
    show("organizationNameGroup", job);
    show("designationGroup", job);
    show("jobDepartmentGroup", job);
    show("jobLocationGroup", job);

    show("businessFields", business);
    show("businessTypeGroup", business);

    show("otherStatusFields", other);
  }

  [
    "higherStudiesCheck",
    "jobCheck",
    "businessCheck",
    "otherStatusCheck"
  ].forEach(id => {
    $(id)?.addEventListener(
      "change",
      updateStatusVisibility
    );
  });

  // =========================================
  // 12. CONTACT VISIBILITY
  // =========================================

  function updateContactVisibility() {
    const selected = checked("contactVisibility");

    show("contactFields", selected === "yes");
  }

  document
    .querySelectorAll('[name="contactVisibility"]')
    .forEach(element => {
      element.addEventListener(
        "change",
        updateContactVisibility
      );
    });

  // =========================================
  // 13. PHOTO PREVIEW
  // =========================================

  const photoInput = field("photo");

  photoInput?.addEventListener("change", function () {
    const file = this.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
      notify("শুধুমাত্র JPG, PNG অথবা WebP ছবি ব্যবহার করুন।");
      this.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      notify("ছবির সাইজ সর্বোচ্চ 2 MB হতে পারবে।");
      this.value = "";
      return;
    }

    const preview = $("photoPreview");

    if (preview) {
      preview.src = URL.createObjectURL(file);
      preview.hidden = false;
    }
  });

  // =========================================
  // 14. CLOUDINARY PHOTO UPLOAD
  // =========================================

  async function uploadPhoto() {
    const file = photoInput?.files?.[0];

    if (!file) return uploadedPhotoUrl;

    const formData = new FormData();
    formData.append("photo", file);

    const { data, error } = await supabase.functions.invoke(
      "upload-alumni-photo",
      {
        body: formData
      }
    );

    if (error) {
      throw new Error(
        error.message || "Photo upload failed"
      );
    }

    if (!data?.success || !data?.image_url) {
      throw new Error(
        data?.message || "Photo upload failed"
      );
    }

    uploadedPhotoUrl = data.image_url;

    return uploadedPhotoUrl;
  }

  // =========================================
  // 15. PROFILE LOADING
  // =========================================

  async function loadExistingProfile() {
    const { data, error } = await supabase
      .from("alumni")
      .select("*")
      .eq("user_id", currentUser.id)
      .maybeSingle();

    if (error) {
      console.error(error);
      notify("প্রোফাইল লোড করা যায়নি।");
      return;
    }

    if (!data) {
      notify(
        "আপনার Alumni Account পাওয়া যায়নি। Admin-এর সঙ্গে যোগাযোগ করুন।"
      );

      if (form) form.hidden = true;
      return;
    }

    alumniProfile = data;
    uploadedPhotoUrl = data.profile_image_url || null;

    // Personal
    setValue("fullName", data.full_name);
    setValue("fatherName", data.father_name);
    setValue("motherName", data.mother_name);
    setValue("bloodGroup", data.blood_group);
    setValue("phone", data.phone);
    setValue("email", data.email || currentUser.email);

    if (data.date_of_birth) {
      const dob = data.date_of_birth.split("-");

      setValue("dobYear", dob[0]);
      setValue("dobMonth", dob[1]);
      setValue("dobDay", dob[2]);
    }

    // Address values
    const addressMap = {
      presentAddressType: "present_address_type",
      presentCity: "present_city",
      presentCityWard: "present_city_ward",
      presentCityWardOther: "present_city_ward_other",
      presentDivision: "present_division",
      presentDistrict: "present_district",
      presentUpazila: "present_upazila",
      presentUnionMunicipality: "present_union_municipality",
      presentMunicipalityWard: "present_municipality_ward",
      presentMunicipalityWardOther: "present_municipality_ward_other",
      presentPostOffice: "present_post_office",
      presentPostCode: "present_post_code",
      presentAddress: "present_address",

      permanentAddressType: "permanent_address_type",
      permanentCity: "permanent_city",
      permanentCityWard: "permanent_city_ward",
      permanentCityWardOther: "permanent_city_ward_other",
      permanentDivision: "permanent_division",
      permanentDistrict: "permanent_district",
      permanentUpazila: "permanent_upazila",
      permanentUnionMunicipality: "permanent_union_municipality",
      permanentMunicipalityWard: "permanent_municipality_ward",
      permanentMunicipalityWardOther: "permanent_municipality_ward_other",
      permanentPostOffice: "permanent_post_office",
      permanentPostCode: "permanent_post_code",
      permanentAddress: "permanent_address"
    };

    // Parent dropdowns first
    ["present", "permanent"].forEach(prefix => {
      const division = data[`${prefix}_division`];

      if (division) {
        setValue(`${prefix}Division`, division);
        loadDistricts(prefix, division);
      }

      const district = data[`${prefix}_district`];

      if (district) {
        setValue(`${prefix}District`, district);
        loadUpazilas(prefix, district);
      }

      const upazila = data[`${prefix}_upazila`];

      if (upazila) {
        setValue(`${prefix}Upazila`, upazila);
        loadUnions(prefix, upazila);
      }
    });

    Object.entries(addressMap).forEach(([name, column]) => {
      setValue(name, data[column]);
    });

    setChecked("sameAddress", data.same_address);

    // Academic
    setChecked("diplomaCheck", data.diploma_completed);
    setChecked("alliedCheck", data.allied_completed);

    const academicMap = {
      diplomaDepartment: "diploma_department",
      diplomaSession: "diploma_session",
      diplomaRoll: "diploma_roll",
      diplomaReg: "diploma_registration",
      diplomaCGPA: "diploma_cgpa",
      diplomaPassingYear: "diploma_passing_year",

      alliedPolytechnic: "allied_polytechnic",
      alliedPolytechnicOther: "allied_polytechnic_other",
      alliedDepartment: "allied_department",
      boardRoll: "allied_board_roll",
      boardReg: "allied_board_registration",
      alliedCGPA: "allied_cgpa",
      alliedPassingYear: "allied_passing_year",
      makeupRoll: "makeup_roll",
      makeupReg: "makeup_registration",
      makeupPassingYear: "makeup_passing_year"
    };

    Object.entries(academicMap).forEach(([name, column]) => {
      setValue(name, data[column]);
    });

    // Current status
    setChecked("higherStudiesCheck", data.status_higher_studies);
    setChecked("jobCheck", data.status_job);
    setChecked("businessCheck", data.status_business);
    setChecked("otherStatusCheck", data.status_other);

    const statusMap = {
      instituteName: "institute_name",
      higherStudiesDepartment: "higher_studies_department",
      serviceType: "service_type",
      organizationName: "organization_name",
      designation: "designation",
      jobDepartment: "job_department",
      jobLocation: "job_location",
      businessName: "business_name",
      businessType: "business_type",
      otherStatus: "other_status",
      suggestions: "suggestions"
    };

    Object.entries(statusMap).forEach(([name, column]) => {
      setValue(name, data[column]);
    });

    // Contact
    setValue(
      "contactVisibility",
      data.contact_visibility ? "yes" : "no"
    );

    const contactMap = {
      whatsapp: "whatsapp",
      publicEmail: "public_email",
      facebook: "facebook",
      linkedin: "linkedin",
      instagram: "instagram"
    };

    Object.entries(contactMap).forEach(([name, column]) => {
      setValue(name, data[column]);
    });

    // Photo
    if (data.profile_image_url && $("photoPreview")) {
      $("photoPreview").src = data.profile_image_url;
      $("photoPreview").hidden = false;
    }

    updateAllVisibility();
  }

  // =========================================
  // 16. UPDATE ALL CONDITIONAL SECTIONS
  // =========================================

  function updateAllVisibility() {
    updateAddressVisibility("present");
    updateAddressVisibility("permanent");
    updateAcademicVisibility();
    updateAlliedPolytechnic();
    updateStatusVisibility();
    updateContactVisibility();
    setPermanentAddressMode();
  }

  // =========================================
  // 17. COLLECT ADDRESS DATA
  // =========================================

  function collectAddress(prefix) {
    return {
      [`${prefix}_address_type`]: value(`${prefix}AddressType`) || null,
      [`${prefix}_city`]: value(`${prefix}City`) || null,
      [`${prefix}_city_ward`]: value(`${prefix}CityWard`) || null,
      [`${prefix}_city_ward_other`]: value(`${prefix}CityWardOther`) || null,
      [`${prefix}_division`]: value(`${prefix}Division`) || null,
      [`${prefix}_district`]: value(`${prefix}District`) || null,
      [`${prefix}_upazila`]: value(`${prefix}Upazila`) || null,
      [`${prefix}_union_municipality`]: value(`${prefix}UnionMunicipality`) || null,
      [`${prefix}_municipality_ward`]: value(`${prefix}MunicipalityWard`) || null,
      [`${prefix}_municipality_ward_other`]: value(`${prefix}MunicipalityWardOther`) || null,
      [`${prefix}_post_office`]: value(`${prefix}PostOffice`) || null,
      [`${prefix}_post_code`]: value(`${prefix}PostCode`) || null,
      [`${prefix}_address`]: value(`${prefix}Address`) || null
    };
  }

  // =========================================
  // 18. COLLECT PROFILE DATA
  // =========================================

  function collectProfileData() {
    const dobYear = value("dobYear");
    const dobMonth = value("dobMonth");
    const dobDay = value("dobDay");

    const dateOfBirth =
      dobYear && dobMonth && dobDay
        ? `${dobYear}-${dobMonth}-${dobDay}`
        : null;

    const sameAddress = $("sameAddress")?.checked || false;

    const profile = {
      full_name: value("fullName"),
      father_name: value("fatherName") || null,
      mother_name: value("motherName") || null,
      date_of_birth: dateOfBirth,
      blood_group: value("bloodGroup") || null,
      phone: value("phone") || null,
      email: value("email") || currentUser.email,

      ...collectAddress("present"),

      ...collectAddress(
        sameAddress ? "permanent" : "permanent"
      ),

      same_address: sameAddress,

      diploma_completed: $("diplomaCheck")?.checked || false,
      diploma_department: value("diplomaDepartment") || null,
      diploma_session: value("diplomaSession") || null,
      diploma_roll: value("diplomaRoll") || null,
      diploma_registration: value("diplomaReg") || null,
      diploma_cgpa: value("diplomaCGPA")
        ? Number(value("diplomaCGPA"))
        : null,
      diploma_passing_year: value("diplomaPassingYear")
        ? Number(value("diplomaPassingYear"))
        : null,

      allied_completed: $("alliedCheck")?.checked || false,
      allied_polytechnic: value("alliedPolytechnic") || null,
      allied_polytechnic_other: value("alliedPolytechnicOther") || null,
      allied_department: value("alliedDepartment") || null,
      allied_board_roll: value("boardRoll") || null,
      allied_board_registration: value("boardReg") || null,
      allied_cgpa: value("alliedCGPA")
        ? Number(value("alliedCGPA"))
        : null,
      allied_passing_year: value("alliedPassingYear")
        ? Number(value("alliedPassingYear"))
        : null,
      makeup_roll: value("makeupRoll") || null,
      makeup_registration: value("makeupReg") || null,
      makeup_passing_year: value("makeupPassingYear")
        ? Number(value("makeupPassingYear"))
        : null,

      status_higher_studies: $("higherStudiesCheck")?.checked || false,
      status_job: $("jobCheck")?.checked || false,
      status_business: $("businessCheck")?.checked || false,
      status_other: $("otherStatusCheck")?.checked || false,

      institute_name: value("instituteName") || null,
      higher_studies_department: value("higherStudiesDepartment") || null,
      service_type: value("serviceType") || null,
      organization_name: value("organizationName") || null,
      designation: value("designation") || null,
      job_department: value("jobDepartment") || null,
      job_location: value("jobLocation") || null,
      business_name: value("businessName") || null,
      business_type: value("businessType") || null,
      other_status: value("otherStatus") || null,

      suggestions: value("suggestions") || null,

      contact_visibility: checked("contactVisibility") === "yes",
      whatsapp: value("whatsapp") || null,
      public_email: value("publicEmail") || null,
      facebook: value("facebook") || null,
      linkedin: value("linkedin") || null,
      instagram: value("instagram") || null,

      profile_completed: true
    };

    return profile;
  }

  // =========================================
  // 19. FORM VALIDATION
  // =========================================

  function validateForm() {
    if (!value("fullName")) {
      notify("আপনার Certificate অনুযায়ী পূর্ণ নাম লিখুন।");
      field("fullName")?.focus();
      return false;
    }

    const diploma = $("diplomaCheck")?.checked;
    const allied = $("alliedCheck")?.checked;

    if (!diploma && !allied) {
      notify("Diploma অথবা Allied Group নির্বাচন করুন।");
      return false;
    }

    if (diploma) {
      if (value("diplomaDepartment") !== "70") {
        notify("Diploma Department হিসেবে Mechanical Technology নির্বাচন করতে হবে।");
        field("diplomaDepartment")?.focus();
        return false;
      }

      if (!value("diplomaPassingYear")) {
        notify("Diploma Passing Year নির্বাচন করুন।");
        field("diplomaPassingYear")?.focus();
        return false;
      }

      const cgpa = Number(value("diplomaCGPA"));

      if (
        value("diplomaCGPA") &&
        (Number.isNaN(cgpa) || cgpa < 0 || cgpa > 4)
      ) {
        notify("Diploma CGPA 0 থেকে 4-এর মধ্যে হতে হবে।");
        field("diplomaCGPA")?.focus();
        return false;
      }
    }

    if (allied) {
      if (!value("alliedDepartment")) {
        notify("Allied Department নির্বাচন করুন।");
        field("alliedDepartment")?.focus();
        return false;
      }

      if (!value("alliedPassingYear")) {
        notify("Allied Passing Year নির্বাচন করুন।");
        field("alliedPassingYear")?.focus();
        return false;
      }

      const cgpa = Number(value("alliedCGPA"));

      if (
        value("alliedCGPA") &&
        (Number.isNaN(cgpa) || cgpa < 0 || cgpa > 4)
      ) {
        notify("Allied CGPA 0 থেকে 4-এর মধ্যে হতে হবে।");
        field("alliedCGPA")?.focus();
        return false;
      }
    }

    if (!value("dobYear") || !value("dobMonth") || !value("dobDay")) {
      notify("Date of Birth সম্পূর্ণ নির্বাচন করুন।");
      return false;
    }

    if (!value("presentAddressType")) {
      notify("Present Address Type নির্বাচন করুন।");
      field("presentAddressType")?.focus();
      return false;
    }

    if (!value("presentAddress")) {
      notify("Present Address লিখুন।");
      field("presentAddress")?.focus();
      return false;
    }

    if (!value("suggestions")) {
      notify("Association সম্পর্কে আপনার Suggestions লিখুন।");
      field("suggestions")?.focus();
      return false;
    }

    return true;
  }

  // =========================================
  // 20. FORM SUBMISSION
  // =========================================

  form?.addEventListener("submit", async function (event) {
    event.preventDefault();

    if (!validateForm()) return;

    const submitButton = form.querySelector(
      'button[type="submit"], input[type="submit"]'
    );

    const originalText = submitButton
      ? submitButton.textContent
      : "";

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Saving Profile...";
    }

    try {
      // Upload new photo, if selected
      const photoUrl = await uploadPhoto();

      const updateData = collectProfileData();

      if (photoUrl) {
        updateData.profile_image_url = photoUrl;
      }

      const { data, error } = await supabase
        .from("alumni")
        .update(updateData)
        .eq("user_id", currentUser.id)
        .select("id, profile_completed")
        .single();

      if (error) throw error;

      sessionStorage.setItem(
        "maa_profile_completed",
        "true"
      );

      notify("আপনার Alumni Profile সফলভাবে সংরক্ষণ হয়েছে।");

      window.location.href = "../../dashboard/student/";

    } catch (error) {
      console.error("Profile save error:", error);

      notify(
        error.message ||
        "Profile সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।"
      );

    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent =
          originalText || "Save Profile";
      }
    }
  });

  // =========================================
  // 21. INITIALIZE PAGE
  // =========================================

  initializeDOB();
  initializeAcademicYears();
  initializeCities();
  initializeWards();

  bindAddressEvents("present");
  bindAddressEvents("permanent");

  await loadGeoData();
  await loadExistingProfile();

  updateAllVisibility();

});
