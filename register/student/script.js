document.addEventListener("DOMContentLoaded", function () {

  // =========================================
  // 1. HELPER FUNCTIONS
  // =========================================

  const $ = id => document.getElementById(id);

  const field = name =>
    document.querySelector(`[name="${name}"]`);

  const currentYear = new Date().getFullYear();

  function populateSelect(select, placeholder, values = []) {
    if (!select) return;

    select.innerHTML = "";

    const first = document.createElement("option");
    first.value = "";
    first.textContent = placeholder;
    select.appendChild(first);

    values.forEach(item => {
      const option = document.createElement("option");

      if (typeof item === "object") {
        option.value = item.value;
        option.textContent = item.label;
      } else {
        option.value = item;
        option.textContent = item;
      }

      select.appendChild(option);
    });
  }


  // Preserve original required state.
  function setRequired(container, required) {
    if (!container) return;

    container.querySelectorAll("input, select, textarea")
      .forEach(input => {

        if (input.dataset.originalRequired === undefined) {
          input.dataset.originalRequired =
            input.required ? "true" : "false";
        }

        input.required =
          required &&
          input.dataset.originalRequired === "true";
      });
  }


  // Show / hide conditional sections.
  function toggleSection(id, show) {
    const element = $(id);

    if (!element) return;

    element.classList.toggle("active", show);

    setRequired(element, show);
  }


  // Safely read names from different JSON structures.
  function getName(item) {

    if (typeof item === "string") return item;

    if (!item || typeof item !== "object") return "";

    const name =
      item.name ||
      item.en_name ||
      item.english_name ||
      item.name_en ||
      "";

    if (typeof name === "string") return name;

    if (typeof name === "object") {
      return (
        name.en ||
        name.english ||
        name.name ||
        Object.values(name)[0] ||
        ""
      );
    }

    return "";
  }


  function setSelectValue(select, value) {
    if (!select) return;

    const exists = Array.from(select.options).some(
      option => option.value === value
    );

    select.value = exists ? value : "";
  }


  // =========================================
  // 2. DATE OF BIRTH
  // =========================================

  populateSelect(
    $("dobDay"),
    "Day",
    Array.from({ length: 31 }, (_, i) =>
      String(i + 1).padStart(2, "0")
    )
  );


  populateSelect($("dobMonth"), "Month", [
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
  ]);


  const dobYears = [];

  for (let year = currentYear; year >= 1930; year--) {
    dobYears.push(year);
  }

  populateSelect($("dobYear"), "Year", dobYears);


  // =========================================
  // 3. DIPLOMA SESSION
  // =========================================

  const sessions = [];

  for (let year = currentYear; year >= 1955; year--) {

    const nextYear = String((year + 1) % 100)
      .padStart(2, "0");

    sessions.push({
      value: `${year}-${nextYear}`,
      label: `${year}-${nextYear}`
    });
  }

  sessions.push({
    value: "other",
    label: "Other"
  });

  populateSelect(
    $("diplomaSession"),
    "Select Session",
    sessions
  );


  // =========================================
  // 4. PASSING YEARS
  // =========================================

  [
    "diplomaPassingYear",
    "alliedPassingYear",
    "makeupPassingYear"
  ].forEach(id => {

    const years = [];

    for (let year = currentYear; year >= 1955; year--) {
      years.push(year);
    }

    populateSelect($(id), "Select Year", years);

  });


  // =========================================
  // 5. CITY CORPORATION LIST
  // =========================================

  const cityCorporations = [
    "Dhaka North City Corporation",
    "Dhaka South City Corporation",
    "Chattogram City Corporation",
    "Khulna City Corporation",
    "Rajshahi City Corporation",
    "Barishal City Corporation",
    "Sylhet City Corporation",
    "Rangpur City Corporation",
    "Gazipur City Corporation",
    "Narayanganj City Corporation",
    "Cumilla City Corporation",
    "Mymensingh City Corporation"
  ];


  // =========================================
  // 6. BANGLADESH GEO DATA
  // =========================================

  let bangladeshData = [];

  let locationDataLoaded = false;

  const GEO_DATA_URL =
    "https://iqbalhasandev.github.io/bangladesh-geo-json/bangladesh-geo.json";


  async function loadBangladeshData() {

    try {

      const response = await fetch(GEO_DATA_URL);

      if (!response.ok) {
        throw new Error("Location data could not be loaded.");
      }

      const data = await response.json();

      bangladeshData = Array.isArray(data)
        ? data
        : data.divisions || data.data || [];

      if (!bangladeshData.length) {
        throw new Error("Invalid location data.");
      }

      locationDataLoaded = true;

      // Populate both division dropdowns.
      ["present", "permanent"].forEach(prefix => {

        const division = field(prefix + "Division");

        populateSelect(
          division,
          "Select Division",
          getDivisionNames()
        );

      });


      // Copy address if checkbox was selected
      // before location data finished loading.
      if (sameAddress?.checked) {
        copyPresentToPermanent();
      }

      console.log("Bangladesh location data loaded successfully.");

    } catch (error) {

      console.error("Bangladesh location data error:", error);

      ["present", "permanent"].forEach(prefix => {

        populateSelect(
          field(prefix + "Division"),
          "Location data unavailable - reload page",
          []
        );

      });

    }
  }


  function findDivision(name) {

    return bangladeshData.find(
      item => getName(item) === name
    );

  }


  function findDistrict(name) {

    for (const division of bangladeshData) {

      const districts = division.districts || [];

      const found = districts.find(
        item => getName(item) === name
      );

      if (found) return found;
    }

    return null;
  }


  function getDivisionNames() {

    return bangladeshData
      .map(item => getName(item))
      .filter(Boolean);

  }


  function getDistrictNames(divisionName) {

    const division = findDivision(divisionName);

    if (!division) return [];

    return (division.districts || [])
      .map(item => getName(item))
      .filter(Boolean);

  }


  function getUpazilas(districtName) {

    const district = findDistrict(districtName);

    if (!district) return [];

    return (district.upazilas || [])
      .map(item => getName(item))
      .filter(Boolean);

  }


  function getUpazilaObject(districtName, upazilaName) {
    const district = findDistrict(districtName);
    if (!district) return null;
    return (district.upazilas || []).find(item => getName(item) === upazilaName) || null;
  }


  // Populate Union / Municipality combined dropdown
  function populateUnionMunicipality(select, districtName, upazilaName) {
    if (!select) return;
    select.innerHTML = "";

    const first = document.createElement("option");
    first.value = "";
    first.textContent = "Select Union / Municipality";
    select.appendChild(first);

    if (!districtName || !upazilaName) return;

    const district = findDistrict(districtName);
    const upazila = getUpazilaObject(districtName, upazilaName);

    const municipalities = [];
    const unions = [];

    if (upazila) {
      (upazila.pourashavas || []).forEach(p => {
        const n = getName(p);
        if (n && !municipalities.includes(n)) municipalities.push(n);
      });
      (upazila.unions || []).forEach(u => {
        const n = getName(u);
        if (n && !unions.includes(n)) unions.push(n);
      });
    }

    if (district && Array.isArray(district.pourashavas)) {
      district.pourashavas.forEach(p => {
        const n = getName(p);
        if (n && n.toLowerCase().includes(upazilaName.toLowerCase()) && !municipalities.includes(n)) {
          municipalities.push(n);
        }
      });
    }

    // Municipality Optgroup
    const muniGroup = document.createElement("optgroup");
    muniGroup.label = "Municipality (পৌরসভা)";

    if (municipalities.length > 0) {
      municipalities.forEach(m => {
        const opt = document.createElement("option");
        opt.value = "municipality:" + m;
        opt.textContent = m + " Municipality";
        muniGroup.appendChild(opt);
      });
    } else {
      const opt = document.createElement("option");
      opt.value = "municipality:" + upazilaName + " Pourashava";
      opt.textContent = upazilaName + " Municipality (পৌরসভা)";
      muniGroup.appendChild(opt);
    }

    const otherMuniOpt = document.createElement("option");
    otherMuniOpt.value = "municipality:other";
    otherMuniOpt.textContent = "Other Municipality (অন্যান্য পৌরসভা)";
    muniGroup.appendChild(otherMuniOpt);

    select.appendChild(muniGroup);

    // Union Optgroup
    const unionGroup = document.createElement("optgroup");
    unionGroup.label = "Union (ইউনিয়ন)";

    if (unions.length > 0) {
      unions.forEach(u => {
        const opt = document.createElement("option");
        opt.value = "union:" + u;
        opt.textContent = u + " Union";
        unionGroup.appendChild(opt);
      });
    }

    const otherUnionOpt = document.createElement("option");
    otherUnionOpt.value = "union:other";
    otherUnionOpt.textContent = "Other Union (অন্যান্য ইউনিয়ন)";
    unionGroup.appendChild(otherUnionOpt);

    select.appendChild(unionGroup);
  }


  // =========================================
  // 7. WARD DROPDOWN HELPER
  // =========================================

  function fillWard(select, max = 99) {
    if (!select) return;

    const values = [];

    for (let i = 1; i <= max; i++) {
      const number = String(i).padStart(2, "0");
      values.push({
        value: number,
        label: "Ward - " + number
      });
    }

    values.push({
      value: "other",
      label: "Others"
    });

    populateSelect(select, "Select Ward", values);
  }


  // =========================================
  // 8. ADDRESS DROPDOWNS
  // =========================================

  function setupAddress(prefix) {

    const addressType = field(prefix + "AddressType");
    const city = field(prefix + "City");
    const cityWard = field(prefix + "CityWard");
    const cityWardOther = field(prefix + "CityWardOther");

    const division = field(prefix + "Division");
    const district = field(prefix + "District");
    const upazila = field(prefix + "Upazila");
    const unionMunicipality = field(prefix + "UnionMunicipality");

    const municipalityWardField = field(prefix + "MunicipalityWard")?.closest(".municipality-ward-field");
    const municipalityWard = field(prefix + "MunicipalityWard");
    const municipalityWardOther = field(prefix + "MunicipalityWardOther");

    if (!addressType) return;

    // Populate City Corporations & Wards
    populateSelect(city, "Select City Corporation", cityCorporations);
    fillWard(cityWard, 99);
    fillWard(municipalityWard, 15);

    populateSelect(
      division,
      "Select Division",
      locationDataLoaded ? getDivisionNames() : []
    );
    populateSelect(district, "Select District", []);
    populateSelect(upazila, "Select Upazila", []);
    populateSelect(unionMunicipality, "Select Union / Municipality", []);

    // City Ward "Others" input toggle
    function updateCityWardOther() {
      if (!cityWard || !cityWardOther) return;
      const isOther = cityWard.value === "other" && addressType.value === "city";
      cityWardOther.style.display = isOther ? "block" : "none";
      cityWardOther.required = isOther;
      if (!isOther) cityWardOther.value = "";
    }
    cityWard?.addEventListener("change", updateCityWardOther);

    // Municipality Ward "Others" input toggle
    function updateMunicipalityWardOther() {
      if (!municipalityWard || !municipalityWardOther) return;
      const isMuni = unionMunicipality?.value.startsWith("municipality:") && addressType.value === "district";
      const isOther = municipalityWard.value === "other" && isMuni;
      municipalityWardOther.style.display = isOther ? "block" : "none";
      municipalityWardOther.required = isOther;
      if (!isOther) municipalityWardOther.value = "";
    }
    municipalityWard?.addEventListener("change", updateMunicipalityWardOther);

    // Division -> District
    division?.addEventListener("change", function () {
      populateSelect(district, "Select District", getDistrictNames(this.value));
      populateSelect(upazila, "Select Upazila", []);
      populateSelect(unionMunicipality, "Select Union / Municipality", []);
      updateMunicipalityVisibility();
    });

    // District -> Upazila
    district?.addEventListener("change", function () {
      populateSelect(upazila, "Select Upazila", getUpazilas(this.value));
      populateSelect(unionMunicipality, "Select Union / Municipality", []);
      updateMunicipalityVisibility();
    });

    // Upazila -> Union / Municipality
    upazila?.addEventListener("change", function () {
      populateUnionMunicipality(unionMunicipality, district.value, this.value);
      updateMunicipalityVisibility();
    });

    // Union / Municipality -> Show Ward-01 to 15 if Municipality
    function updateMunicipalityVisibility() {
      if (!municipalityWardField || !unionMunicipality) return;
      const isDistrict = addressType.value === "district";
      const isMunicipality = unionMunicipality.value.startsWith("municipality:");
      const showMuniWard = isDistrict && isMunicipality;

      municipalityWardField.style.display = showMuniWard ? "" : "none";
      if (municipalityWard) {
        municipalityWard.required = showMuniWard;
        if (!showMuniWard) municipalityWard.value = "";
      }
      updateMunicipalityWardOther();
    }
    unionMunicipality?.addEventListener("change", updateMunicipalityVisibility);

    // Address Type visibility (City Corporation vs District)
    function updateAddressFields() {
      const selected = addressType.value;
      const showCity = selected === "city";
      const showDistrict = selected === "district";

      const cityGroups = [city, cityWard]
        .map(el => el?.closest(".form-group"))
        .filter(Boolean);

      const districtGroups = [division, district, upazila, unionMunicipality]
        .map(el => el?.closest(".form-group"))
        .filter(Boolean);

      cityGroups.forEach(group => {
        group.style.display = showCity ? "" : "none";
      });
      if (city) city.required = showCity;
      if (cityWard) cityWard.required = showCity;

      districtGroups.forEach(group => {
        group.style.display = showDistrict ? "" : "none";
      });
      if (division) division.required = showDistrict;
      if (district) district.required = showDistrict;
      if (upazila) upazila.required = showDistrict;
      if (unionMunicipality) unionMunicipality.required = showDistrict;

      updateCityWardOther();
      updateMunicipalityVisibility();
    }

    addressType.addEventListener("change", updateAddressFields);
    updateAddressFields();
  }


  // Initialize address forms once.
  setupAddress("present");
  setupAddress("permanent");


  // =========================================
  // 9. SAME PRESENT AND PERMANENT ADDRESS
  // =========================================

  const sameAddress = $("sameAddress");
  const permanentAddressFields = $("permanentAddressFields");

  const addressSuffixes = [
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

    addressSuffixes.forEach(suffix => {

      const present = field("present" + suffix);
      const permanent = field("permanent" + suffix);

      if (!present || !permanent) return;

      if (permanent.tagName === "SELECT") {
        setSelectValue(permanent, present.value);
        permanent.dispatchEvent(
          new Event("change", { bubbles: true })
        );
      } else {
        permanent.value = present.value;
        permanent.dispatchEvent(
          new Event("input", { bubbles: true })
        );
      }

    });

  }


  if (sameAddress && permanentAddressFields) {

    sameAddress.addEventListener("change", function () {

      if (this.checked) {

        permanentAddressFields.classList.add("hidden");

        // Disable required validation on hidden permanent fields
        permanentAddressFields.querySelectorAll("input, select, textarea").forEach(el => {
          el.required = false;
        });

        copyPresentToPermanent();

      } else {

        permanentAddressFields.classList.remove("hidden");

        const permType = field("permanentAddressType");
        const permAddr = field("permanentAddress");
        if (permType) {
          permType.required = true;
          permType.dispatchEvent(new Event("change", { bubbles: true }));
        }
        if (permAddr) permAddr.required = true;

      }

    });


    // Keep permanent address synchronized whenever present address changes.
    document.querySelectorAll('[name^="present"]')
      .forEach(input => {

        input.addEventListener("change", function () {
          if (sameAddress.checked) {
            copyPresentToPermanent();
          }
        });

        input.addEventListener("input", function () {
          if (sameAddress.checked) {
            copyPresentToPermanent();
          }
        });

      });

  }


  // =========================================
  // 10. DIPLOMA SECTION
  // =========================================

  $("diplomaCheck")?.addEventListener("change", function () {
    toggleSection("diplomaFields", this.checked);
  });


  // =========================================
  // 11. ALLIED SECTION
  // =========================================

  $("alliedCheck")?.addEventListener("change", function () {
    toggleSection("alliedFields", this.checked);
    updateAlliedPolytechnic();
  });


  // =========================================
  // 12. ALLIED POLYTECHNIC OTHER OPTION
  // =========================================

  const alliedPolytechnic = $("alliedPolytechnic");
  const alliedPolytechnicOther = $("alliedPolytechnicOther");


  function updateAlliedPolytechnic() {

    if (!alliedPolytechnic || !alliedPolytechnicOther) {
      return;
    }

    const alliedEnabled = $("alliedCheck")?.checked === true;
    const isOther = alliedPolytechnic.value === "other";
    const showOther = alliedEnabled && isOther;

    alliedPolytechnicOther.style.display = showOther ? "block" : "none";
    alliedPolytechnicOther.required = showOther;

    if (!showOther) {
      alliedPolytechnicOther.value = "";
    }

  }


  alliedPolytechnic?.addEventListener("change", updateAlliedPolytechnic);


  // =========================================
  // 13. DIPLOMA DEPARTMENT VALIDATION
  // =========================================

  const diplomaDepartment = $("diplomaDepartment");
  const departmentWarning = $("departmentWarning");

  const diplomaRestrictedFields = [
    "diplomaSession",
    "diplomaRoll",
    "diplomaReg",
    "diplomaCGPA",
    "diplomaPassingYear"
  ];


  function checkDiplomaDepartment() {

    if (!diplomaDepartment) return;

    const selected = diplomaDepartment.value;
    const shouldDisable = selected !== "" && selected !== "70";

    diplomaRestrictedFields.forEach(name => {
      const input = field(name);
      if (!input) return;
      input.disabled = shouldDisable;
      if (shouldDisable) {
        input.value = "";
      }
    });

    if (departmentWarning) {
      departmentWarning.classList.toggle("show", shouldDisable);
      departmentWarning.textContent =
        "Only Mechanical Technology is allowed for Diploma registration.";
    }

  }


  diplomaDepartment?.addEventListener("change", checkDiplomaDepartment);


  // =========================================
  // 14. CURRENT STATUS SECTIONS
  // =========================================

  const statusControls = [
    ["higherStudiesCheck", "higherStudiesFields"],
    ["jobCheck", "jobFields"],
    ["businessCheck", "businessFields"],
    ["otherStatusCheck", "otherStatusFields"]
  ];


  statusControls.forEach(([checkboxId, sectionId]) => {
    $(checkboxId)?.addEventListener("change", function () {
      toggleSection(sectionId, this.checked);
    });
  });


  // =========================================
  // 15. CONTACT VISIBILITY
  // =========================================

  const visibilityYes = $("visibilityYes");
  const visibilityNo = $("visibilityNo");


  function updateContactVisibility() {
    toggleSection("socialFields", Boolean(visibilityYes?.checked));
  }


  visibilityYes?.addEventListener("change", updateContactVisibility);
  visibilityNo?.addEventListener("change", updateContactVisibility);


  // =========================================
  // 16. ACCOUNT REGISTRATION
  // =========================================

  const registrationType = $("registrationType");
  const accountFields = $("accountFields");
  const googleInfo = $("googleInfo");


  function updateRegistrationType() {

    const selected = registrationType?.value;
    const emailSelected = selected === "email";

    toggleSection("accountFields", emailSelected);

    googleInfo?.classList.toggle("show", selected === "google");

    if (accountFields) {
      setRequired(accountFields, emailSelected);
    }

  }


  registrationType?.addEventListener("change", updateRegistrationType);


  // =========================================
  // 17. PASSWORD MATCH VALIDATION
  // =========================================

  const password = $("password");
  const confirmPassword = $("confirmPassword");
  const passwordWarning = $("passwordWarning");


  function checkPasswordMatch() {

    if (!password || !confirmPassword) return true;

    const hasValues =
      password.value !== "" &&
      confirmPassword.value !== "";

    const matched = password.value === confirmPassword.value;

    passwordWarning?.classList.toggle("show", hasValues && !matched);

    confirmPassword.setCustomValidity(
      hasValues && !matched ? "Passwords do not match." : ""
    );

    return !hasValues || matched;

  }


  password?.addEventListener("input", checkPasswordMatch);
  confirmPassword?.addEventListener("input", checkPasswordMatch);


  // =========================================
  // 18. REGISTRATION FORM SUBMISSION
  // =========================================

  const registrationForm = $("registrationForm");


  registrationForm?.addEventListener("submit", function (event) {

    event.preventDefault();

    checkPasswordMatch();

    if (!registrationForm.checkValidity()) {
      registrationForm.reportValidity();
      return;
    }

    // Diploma Department validation.
    if (
      $("diplomaCheck")?.checked &&
      diplomaDepartment?.value !== "70"
    ) {
      alert("Only Mechanical Technology is allowed for Diploma registration.");
      diplomaDepartment?.focus();
      return;
    }

    // Allied Polytechnic validation.
    if (
      $("alliedCheck")?.checked &&
      alliedPolytechnic?.value === "other" &&
      !alliedPolytechnicOther?.value.trim()
    ) {
      alert("Please enter your Polytechnic Name.");
      alliedPolytechnicOther?.focus();
      return;
    }

    // Permanent address validation.
    if (
      !sameAddress?.checked &&
      !field("permanentAddressType")?.value
    ) {
      alert("Please select your permanent address type.");
      field("permanentAddressType")?.focus();
      return;
    }

    // Password validation.
    if (
      registrationType?.value === "email" &&
      password?.value !== confirmPassword?.value
    ) {
      alert("Passwords do not match.");
      confirmPassword?.focus();
      return;
    }

    alert("Your form is validated. Registration backend is not connected yet.");

  });


  // =========================================
  // 19. INITIAL PAGE STATE
  // =========================================

  const initialSections = [
    "diplomaFields",
    "alliedFields",
    "higherStudiesFields",
    "jobFields",
    "businessFields",
    "otherStatusFields",
    "socialFields",
    "accountFields"
  ];


  initialSections.forEach(id => {
    toggleSection(id, false);
  });

  googleInfo?.classList.remove("show");

  // Same address starts unchecked.
  if (sameAddress) {
    sameAddress.checked = false;
  }

  permanentAddressFields?.classList.remove("hidden");

  const permType = field("permanentAddressType");
  const permAddr = field("permanentAddress");
  if (permType) permType.required = true;
  if (permAddr) permAddr.required = true;

  // Initial state updates.
  updateContactVisibility();
  updateRegistrationType();
  updateAlliedPolytechnic();
  checkDiplomaDepartment();


  // =========================================
  // 20. LOAD BANGLADESH LOCATION DATA
  // =========================================

  loadBangladeshData();

});
