
document.addEventListener("DOMContentLoaded", function () {

  "use strict";

  // =========================================
  // 1. BASIC HELPERS
  // =========================================

  const $ = id => document.getElementById(id);

  const currentYear = new Date().getFullYear();

  const form = $("teacherRegistrationForm");

  if (!form) return;

  $("currentYear").textContent = currentYear;


  function showSection(id, show) {
    const element = $(id);

    if (!element) return;

    element.classList.toggle("active", show);
  }


  function showElement(id, show) {
    const element = $(id);

    if (!element) return;

    element.style.display = show ? "" : "none";
  }


  function setRequired(id, required) {
    const element = $(id);

    if (!element) return;

    element.required = required;
  }


  function fillSelect(id, items, placeholder) {

    const select = $(id);

    if (!select) return;

    select.innerHTML = "";

    const first = document.createElement("option");

    first.value = "";
    first.textContent = placeholder;

    select.appendChild(first);

    items.forEach(item => {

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


  function getSelected(name) {

    const selected = document.querySelector(
      `input[name="${name}"]:checked`
    );

    return selected ? selected.value : "";

  }


  // =========================================
  // 2. STATIC DROPDOWNS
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
    "Cumilla City Corporation",
    "Gazipur City Corporation",
    "Narayanganj City Corporation",
    "Mymensingh City Corporation"

  ];


  const divisions = [

    "Barishal",
    "Chattogram",
    "Dhaka",
    "Khulna",
    "Mymensingh",
    "Rajshahi",
    "Rangpur",
    "Sylhet"

  ];


  const months = [

    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December"

  ];


  const designations = [

    "Principal",
    "Vice-Principal",
    "Chief Instructor",
    "Instructor",
    "Junior Instructor",
    "Workshop Super",
    {
      value: "Others",
      label: "Others"
    }

  ];


  const technologies = [

    { value: "67", label: "67 - Electrical" },
    { value: "64", label: "64 - Civil" },
    { value: "70", label: "70 - Mechanical" },
    { value: "85", label: "85 - Computer Science & Technology" },
    { value: "71", label: "71 - Power" },
    { value: "68", label: "68 - Electronics" },
    { value: "61", label: "61 - Architecture" },
    { value: "69", label: "69 - Food" },
    { value: "63", label: "63 - Chemical" },
    { value: "72", label: "72 - RAC" },
    { value: "62", label: "62 - Automobile" },
    { value: "90", label: "90 - Environmental" },
    { value: "Other", label: "Other" }

  ];


  // City Corporation Dropdown

  [
    "presentCityCorporation",
    "permanentCityCorporation"

  ].forEach(id => {

    fillSelect(
      id,
      cityCorporations,
      "Select City Corporation"
    );

  });


  // Division Dropdown

  [
    "presentDivision",
    "permanentDivision"

  ].forEach(id => {

    fillSelect(
      id,
      divisions,
      "Select Division"
    );

  });


  // Designation Dropdown

  [
    "workingDesignation",
    "retiredDesignation",
    "formerDesignation"

  ].forEach(id => {

    fillSelect(
      id,
      designations,
      "Select Designation"
    );

  });


  // Technology Dropdown

  [
    "workingTechnology",
    "retiredTechnology",
    "formerTechnology"

  ].forEach(id => {

    fillSelect(
      id,
      technologies,
      "Select Technology"
    );

  });


  // Joining Month

  fillSelect(
    "joiningMonth",
    months,
    "Select Month"
  );


  // =========================================
  // 3. YEAR DROPDOWNS
  // =========================================

  function populateYears(id, startYear = 1955) {

    const years = [];

    for (
      let year = currentYear;
      year >= startYear;
      year--
    ) {

      years.push(String(year));

    }

    fillSelect(
      id,
      years,
      "Select Year"
    );

  }


  [
    "joiningYear",
    "retiredJoiningYear",
    "retirementYear",
    "serviceFromYear",
    "serviceToYear"

  ].forEach(id => {

    populateYears(id);

  });


  // =========================================
  // 4. WARD DROPDOWNS
  // =========================================

  function createWards(max, includeOthers = false) {

    const wards = [];

    for (let i = 1; i <= max; i++) {

      wards.push(
        String(i).padStart(2, "0")
      );

    }

    if (includeOthers) {

      wards.push({
        value: "Others",
        label: "Others"
      });

    }

    return wards;

  }


  [
    "presentCityWard",
    "permanentCityWard"

  ].forEach(id => {

    fillSelect(
      id,
      createWards(99, true),
      "Select Ward"
    );

  });


  [
    "presentMunicipalityWard",
    "permanentMunicipalityWard"

  ].forEach(id => {

    fillSelect(
      id,
      createWards(15, true),
      "Select Ward"
    );

  });


  // =========================================
  // 5. ADDRESS FIELD REQUIREMENTS
  // =========================================

  const addressConfig = {

    present: {

      type: "presentAddressType",

      city: [
        "presentCityCorporation",
        "presentCityWard",
        "presentCityPostOffice",
        "presentCityPostCode",
        "presentCityAddress"
      ],

      district: [
        "presentDivision",
        "presentDistrict",
        "presentAreaType",
        "presentArea",
        "presentDistrictPostOffice",
        "presentDistrictPostCode",
        "presentDistrictAddress"
      ]

    },

    permanent: {

      type: "permanentAddressType",

      city: [
        "permanentCityCorporation",
        "permanentCityWard",
        "permanentCityPostOffice",
        "permanentCityPostCode",
        "permanentCityAddress"
      ],

      district: [
        "permanentDivision",
        "permanentDistrict",
        "permanentAreaType",
        "permanentArea",
        "permanentDistrictPostOffice",
        "permanentDistrictPostCode",
        "permanentDistrictAddress"
      ]

    }

  };


  function clearAddressFields(prefix) {

    const ids = [

      "CityCorporation",
      "CityWard",
      "CityPostOffice",
      "CityPostCode",
      "CityAddress",

      "Division",
      "District",
      "AreaType",
      "Area",
      "Union",
      "MunicipalityWard",

      "DistrictPostOffice",
      "DistrictPostCode",
      "DistrictAddress"

    ];

    ids.forEach(suffix => {

      const element = $(prefix + suffix);

      if (!element) return;

      element.value = "";

    });

  }


  function updateAddressType(prefix) {

    const config = addressConfig[prefix];

    const type = $(config.type).value;

    const citySection = $(prefix + "CityFields");
    const districtSection = $(prefix + "DistrictFields");

    if (citySection) {

      citySection.classList.toggle(
        "active",
        type === "city"
      );

    }

    if (districtSection) {

      districtSection.classList.toggle(
        "active",
        type === "district"
      );

    }

    config.city.forEach(id => {

      setRequired(
        id,
        type === "city"
      );

    });

    config.district.forEach(id => {

      setRequired(
        id,
        type === "district"
      );

    });

    const union = $(prefix + "Union");

    const municipalityWard = $(
      prefix + "MunicipalityWard"
    );

    if (union) {

      setRequired(
        prefix + "Union",
        false
      );

    }

    if (municipalityWard) {

      setRequired(
        prefix + "MunicipalityWard",
        false
      );

    }

    if (type === "district") {

      updateAreaType(prefix);

    }

  }


  // =========================================
  // 6. AREA TYPE: UPAZILA / MUNICIPALITY
  // =========================================

  function updateAreaType(prefix) {

    const areaType = $(prefix + "AreaType").value;

    const unionGroup = $(prefix + "UnionGroup");

    const wardGroup = $(
      prefix + "MunicipalityWardGroup"
    );

    const union = $(prefix + "Union");

    const municipalityWard = $(
      prefix + "MunicipalityWard"
    );

    const isMunicipality = areaType === "municipality";

    if (unionGroup) {

      unionGroup.style.display =
        isMunicipality ? "none" : "";

    }

    if (wardGroup) {

      wardGroup.style.display =
        isMunicipality ? "" : "none";

    }

    if (union) {

      union.required =
        areaType === "upazila";

      if (isMunicipality) {

        union.value = "";

      }

    }

    if (municipalityWard) {

      municipalityWard.required =
        isMunicipality;

      if (!isMunicipality) {

        municipalityWard.value = "";

      }

    }

  }


  Object.keys(addressConfig).forEach(prefix => {

    const config = addressConfig[prefix];

    $(config.type).addEventListener(
      "change",
      function () {

        clearAddressFields(prefix);

        updateAddressType(prefix);

        updateSameAddressState();

      }
    );


    $(prefix + "AreaType").addEventListener(
      "change",
      function () {

        updateAreaType(prefix);

      }
    );

  });


  // =========================================
  // 7. BANGLADESH GEO DATA
  // =========================================

  const geoUrl =
    "https://iqbalhasandev.github.io/bangladesh-geo-json/bangladesh-geo.json";

  let geoData = null;


  function getName(item) {

    if (typeof item === "string") {

      return item;

    }

    return (
      item?.name ||
      item?.bn_name ||
      item?.division ||
      item?.district ||
      item?.upazila ||
      item?.municipality ||
      ""
    );

  }


  function getArray(data) {

    if (Array.isArray(data)) {

      return data;

    }

    if (Array.isArray(data?.data)) {

      return data.data;

    }

    if (Array.isArray(data?.divisions)) {

      return data.divisions;

    }

    if (Array.isArray(data?.data?.divisions)) {

      return data.data.divisions;

    }

    return [];

  }


  function findChildArray(item, keys) {

    for (const key of keys) {

      if (Array.isArray(item?.[key])) {

        return item[key];

      }

    }

    return [];

  }


  function populateGeoDivisions() {

    if (!geoData) return;

    const list = getArray(geoData);

    if (!list.length) return;

    ["present", "permanent"].forEach(prefix => {

      const divisionSelect = $(prefix + "Division");

      fillSelect(
        divisionSelect.id,
        list.map(item => ({
          value: String(item.id || getName(item)),
          label: getName(item)
        })),
        "Select Division"
      );

      divisionSelect.addEventListener(
        "change",
        function () {

          const selected = list.find(item =>

            String(item.id || getName(item)) ===
            divisionSelect.value

          );

          const districts = findChildArray(
            selected,
            ["districts", "children"]
          );

          const districtSelect = $(
            prefix + "District"
          );

          fillSelect(
            districtSelect.id,
            districts.map(item => ({
              value: String(item.id || getName(item)),
              label: getName(item)
            })),
            "Select District"
          );

          resetGeoArea(prefix);

        }
      );

      divisionSelect.addEventListener(
        "change",
        updateSameAddressState
      );


      const districtSelect = $(prefix + "District");

      districtSelect.addEventListener(
        "change",
        function () {

          populateAreaOptions(prefix);

        }
      );

    });

  }


  function resetGeoArea(prefix) {

    fillSelect(
      prefix + "Area",
      [],
      "Select Area"
    );

    fillSelect(
      prefix + "Union",
      [],
      "Select Union"
    );

  }


  function populateAreaOptions(prefix) {

    if (!geoData) return;

    const divisionsList = getArray(geoData);

    const divisionValue = $(
      prefix + "Division"
    ).value;

    const districtValue = $(
      prefix + "District"
    ).value;

    const division = divisionsList.find(item =>

      String(item.id || getName(item)) === divisionValue

    );

    if (!division) return;

    const districts = findChildArray(
      division,
      ["districts", "children"]
    );

    const district = districts.find(item =>

      String(item.id || getName(item)) === districtValue

    );

    if (!district) return;

    const areaType = $(prefix + "AreaType").value;

    const areaSelect = $(prefix + "Area");

    let areas = [];

    if (areaType === "upazila") {

      areas = findChildArray(
        district,
        ["upazilas", "upazilla", "children"]
      );

    } else if (areaType === "municipality") {

      areas = findChildArray(
        district,
        ["municipalities", "pourashavas", "children"]
      );

    }

    fillSelect(
      areaSelect.id,
      areas.map(item => ({
        value: String(item.id || getName(item)),
        label: getName(item)
      })),
      "Select Area"
    );

    fillSelect(
      prefix + "Union",
      [],
      "Select Union"
    );

  }


  // When area type changes, reload area list.

  ["present", "permanent"].forEach(prefix => {

    $(prefix + "AreaType").addEventListener(
      "change",
      function () {

        populateAreaOptions(prefix);

      }
    );


    $(prefix + "Area").addEventListener(
      "change",
      function () {

        populateUnionOptions(prefix);

      }
    );

  });


  function populateUnionOptions(prefix) {

    if (!geoData) return;

    const divisionsList = getArray(geoData);

    const divisionValue = $(
      prefix + "Division"
    ).value;

    const districtValue = $(
      prefix + "District"
    ).value;

    const areaValue = $(
      prefix + "Area"
    ).value;

    const division = divisionsList.find(item =>

      String(item.id || getName(item)) === divisionValue

    );

    if (!division) return;

    const districts = findChildArray(
      division,
      ["districts", "children"]
    );

    const district = districts.find(item =>

      String(item.id || getName(item)) === districtValue

    );

    if (!district) return;

    const areas = findChildArray(
      district,
      ["upazilas", "upazilla", "municipalities", "pourashavas", "children"]
    );

    const area = areas.find(item =>

      String(item.id || getName(item)) === areaValue

    );

    if (!area) return;

    const unions = findChildArray(
      area,
      ["unions", "children"]
    );

    fillSelect(
      prefix + "Union",
      unions.map(item => ({
        value: String(item.id || getName(item)),
        label: getName(item)
      })),
      "Select Union"
    );

  }


  fetch(geoUrl)

    .then(response => {

      if (!response.ok) {

        throw new Error("Unable to load Bangladesh location data.");

      }

      return response.json();

    })

    .then(data => {

      geoData = data;

      populateGeoDivisions();

    })

    .catch(error => {

      console.warn(
        "Bangladesh geo data could not be loaded:",
        error
      );

    });


  // =========================================
  // 8. SAME PRESENT & PERMANENT ADDRESS
  // =========================================

  const sameAddressCheckbox = $("sameAddress");


  const addressPairs = [

    ["presentAddressType", "permanentAddressType"],

    ["presentCityCorporation", "permanentCityCorporation"],
    ["presentCityWard", "permanentCityWard"],
    ["presentCityPostOffice", "permanentCityPostOffice"],
    ["presentCityPostCode", "permanentCityPostCode"],
    ["presentCityAddress", "permanentCityAddress"],

    ["presentDivision", "permanentDivision"],
    ["presentDistrict", "permanentDistrict"],
    ["presentAreaType", "permanentAreaType"],
    ["presentArea", "permanentArea"],
    ["presentUnion", "permanentUnion"],
    ["presentMunicipalityWard", "permanentMunicipalityWard"],

    ["presentDistrictPostOffice", "permanentDistrictPostOffice"],
    ["presentDistrictPostCode", "permanentDistrictPostCode"],
    ["presentDistrictAddress", "permanentDistrictAddress"]

  ];


  function copyPresentAddress() {

    addressPairs.forEach(([sourceId, targetId]) => {

      const source = $(sourceId);

      const target = $(targetId);

      if (!source || !target) return;

      target.value = source.value;

      target.dispatchEvent(
        new Event("change", { bubbles: true })
      );

    });

  }


  function updateSameAddressState() {

    if (!sameAddressCheckbox.checked) return;

    copyPresentAddress();

    updateAddressType("permanent");

    updateAreaType("permanent");

  }


  sameAddressCheckbox.addEventListener(
    "change",
    function () {

      const same = this.checked;

      const permanentFields = $(
        "permanentAddressFields"
      );

      if (same) {

        copyPresentAddress();

        permanentFields.classList.add("hidden");

      } else {

        permanentFields.classList.remove("hidden");

        addressPairs.forEach(([, targetId]) => {

          const target = $(targetId);

          if (target) {

            target.value = "";

          }

        });

        $("permanentAddressType").value = "";

        showSection("permanentCityFields", false);

        showSection("permanentDistrictFields", false);

      }

    }
  );


  // Present address changes should update permanent address
  // whenever Same Address is selected.

  addressPairs.forEach(([sourceId]) => {

    const source = $(sourceId);

    if (!source) return;

    source.addEventListener(
      "change",
      updateSameAddressState
    );

    source.addEventListener(
      "input",
      updateSameAddressState
    );

  });


  // =========================================
  // 9. SERVICE STATUS SECTIONS
  // =========================================

  function updateServiceStatus() {

    const status = getSelected("serviceStatus");

    const working = status === "working";

    const retired = status === "retired";

    const former =
      status === "transferred" ||
      status === "exTeacher";


    showSection("workingSection", working);

    showSection("retiredSection", retired);

    showSection("formerTeacherSection", former);


    // Currently working

    setRequired("workingDesignation", working);

    setRequired("joiningMonth", working);

    setRequired("joiningYear", working);


    // Retired

    setRequired("retiredDesignation", retired);

    setRequired("retiredTechnology", retired);

    setRequired("retiredJoiningYear", retired);

    setRequired("retirementYear", retired);


    // Transferred / Ex-Teacher

    setRequired("formerDesignation", former);

    setRequired("formerTechnology", former);

    setRequired("serviceFromYear", former);

    setRequired("serviceToYear", former);


    updateDesignation("working");

    updateDesignation("retired");

    updateDesignation("former");

    updateTechnology("working");

    updateTechnology("retired");

    updateTechnology("former");

    updateCurrentStatus();

  }


  document.querySelectorAll(
    'input[name="serviceStatus"]'
  ).forEach(radio => {

    radio.addEventListener(
      "change",
      updateServiceStatus
    );

  });


  // =========================================
  // 10. DESIGNATION CONTROL
  // =========================================

  function updateDesignation(prefix) {

    let selectId = "";

    let otherGroupId = "";

    let otherInputId = "";


    if (prefix === "working") {

      selectId = "workingDesignation";

      otherGroupId = "workingOtherDesignationGroup";

      otherInputId = "workingOtherDesignation";

    }

    if (prefix === "retired") {

      selectId = "retiredDesignation";

      otherGroupId = "retiredOtherDesignationGroup";

      otherInputId = "retiredOtherDesignation";

    }

    if (prefix === "former") {

      selectId = "formerDesignation";

      otherGroupId = "formerOtherDesignationGroup";

      otherInputId = "formerOtherDesignation";

    }


    const designation = $(selectId).value;

    const isOther = designation === "Others";

    showElement(otherGroupId, isOther);

    setRequired(
      otherInputId,
      isOther
    );


    if (!isOther) {

      $(otherInputId).value = "";

    }


    if (prefix === "working") {

      const hideTechnology = [

        "Principal",
        "Vice-Principal"

      ].includes(designation);

      showElement(
        "workingTechnologyGroup",
        !hideTechnology
      );

      setRequired(
        "workingTechnology",
        getSelected("serviceStatus") === "working" &&
        !hideTechnology
      );

      if (hideTechnology) {

        $("workingTechnology").value = "";

        showElement("workingTechnologyWarning", false);

      }

    }

  }


  [
    "workingDesignation",
    "retiredDesignation",
    "formerDesignation"

  ].forEach(id => {

    $(id).addEventListener(
      "change",
      function () {

        const prefix = id.replace("Designation", "");

        updateDesignation(prefix);

      }
    );

  });


  // =========================================
  // 11. TECHNOLOGY WARNING
  // =========================================

  function updateTechnology(prefix) {

    const map = {

      working: {
        select: "workingTechnology",
        warning: "workingTechnologyWarning"
      },

      retired: {
        select: "retiredTechnology",
        warning: "retiredTechnologyWarning"
      },

      former: {
        select: "formerTechnology",
        warning: "formerTechnologyWarning"
      }

    };

    const config = map[prefix];

    const value = $(config.select).value;

    const invalidTechnology =
      value !== "" && value !== "70";

    showElement(
      config.warning,
      invalidTechnology
    );

  }


  [
    ["workingTechnology", "working"],
    ["retiredTechnology", "retired"],
    ["formerTechnology", "former"]

  ].forEach(([id, prefix]) => {

    $(id).addEventListener(
      "change",
      function () {

        updateTechnology(prefix);

      }
    );

  });


  // =========================================
  // 12. CURRENT STATUS
  // =========================================

  function updateCurrentStatus() {

    const status = getSelected("currentStatus");

    const formerActive = [
      "transferred",
      "exTeacher"
    ].includes(getSelected("serviceStatus"));

    const anotherInstitute =
      status === "anotherInstitute";

    const others =
      status === "others";


    showSection(
      "anotherInstituteFields",
      formerActive && anotherInstitute
    );

    showSection(
      "otherCurrentStatusFields",
      formerActive && others
    );


    setRequired(
      "currentInstitution",
      formerActive && anotherInstitute
    );

    setRequired(
      "currentDesignation",
      formerActive && anotherInstitute
    );

    setRequired(
      "otherCurrentStatus",
      formerActive && others
    );

  }


  document.querySelectorAll(
    'input[name="currentStatus"]'
  ).forEach(radio => {

    radio.addEventListener(
      "change",
      updateCurrentStatus
    );

  });


  // =========================================
  // 13. CONTACT VISIBILITY
  // =========================================

  function updateContactVisibility() {

    const visibility = getSelected("contactVisibility");

    showSection(
      "socialContactFields",
      visibility === "yes"
    );

  }


  document.querySelectorAll(
    'input[name="contactVisibility"]'
  ).forEach(radio => {

    radio.addEventListener(
      "change",
      updateContactVisibility
    );

  });


  // =========================================
  // 14. ACCOUNT REGISTRATION
  // =========================================

  function updateAccountMethod() {

    const method = getSelected("accountMethod");

    const emailMethod = method === "email";

    const googleMethod = method === "google";


    showSection(
      "emailAccountFields",
      emailMethod
    );

    showSection(
      "googleAccountInfo",
      googleMethod
    );


    setRequired(
      "accountEmailMobile",
      emailMethod
    );

    setRequired(
      "accountPassword",
      emailMethod
    );

    setRequired(
      "confirmPassword",
      emailMethod
    );

  }


  document.querySelectorAll(
    'input[name="accountMethod"]'
  ).forEach(radio => {

    radio.addEventListener(
      "change",
      updateAccountMethod
    );

  });


  // =========================================
  // 15. PASSWORD MATCH VALIDATION
  // =========================================

  function validatePassword() {

    const method = getSelected("accountMethod");

    if (method !== "email") return true;

    const password = $("accountPassword").value;

    const confirmPassword = $("confirmPassword").value;


    if (password.length < 8) {

      alert(
        "Password must contain at least 8 characters."
      );

      $("accountPassword").focus();

      return false;

    }


    if (password !== confirmPassword) {

      alert(
        "Password and Confirm Password do not match."
      );

      $("confirmPassword").focus();

      return false;

    }

    return true;

  }


  // =========================================
  // 16. SERVICE YEAR VALIDATION
  // =========================================

  function validateServiceYears() {

    const status = getSelected("serviceStatus");

    if (status === "transferred" || status === "exTeacher") {

      const from = Number($("serviceFromYear").value);

      const to = Number($("serviceToYear").value);

      if (from && to && to < from) {

        alert(
          "Service To Year cannot be earlier than Service From Year."
        );

        $("serviceToYear").focus();

        return false;

      }

    }


    if (status === "retired") {

      const joining = Number(
        $("retiredJoiningYear").value
      );

      const retirement = Number(
        $("retirementYear").value
      );

      if (
        joining &&
        retirement &&
        retirement < joining
      ) {

        alert(
          "Retirement Year cannot be earlier than Joining Year."
        );

        $("retirementYear").focus();

        return false;

      }

    }

    return true;

  }


  // =========================================
  // 17. TECHNOLOGY VALIDATION
  // =========================================

  function validateTechnology() {

    const status = getSelected("serviceStatus");

    let technology = "";

    if (status === "working") {

      const designation = $("workingDesignation").value;

      if (
        designation === "Principal" ||
        designation === "Vice-Principal"
      ) {

        return true;

      }

      technology = $("workingTechnology").value;

    }

    if (status === "retired") {

      technology = $("retiredTechnology").value;

    }

    if (
      status === "transferred" ||
      status === "exTeacher"
    ) {

      technology = $("formerTechnology").value;

    }


    if (technology && technology !== "70") {

      alert(
        "Other Departments are not allowed. Only Mechanical Technology (70) is accepted."
      );

      return false;

    }

    return true;

  }


  // =========================================
  // 18. PHOTO VALIDATION
  // =========================================

  $("teacherPhoto").addEventListener(
    "change",
    function () {

      const file = this.files[0];

      if (!file) return;

      if (!file.type.startsWith("image/")) {

        alert("Please select a valid image file.");

        this.value = "";

        return;

      }

      const maxSize = 5 * 1024 * 1024;

      if (file.size > maxSize) {

        alert("Photo size must be less than 5 MB.");

        this.value = "";

        return;

      }

    }
  );


  // =========================================
  // 19. FORM SUBMISSION
  // =========================================

  form.addEventListener(
    "submit",
    function (event) {

      event.preventDefault();


      // Refresh conditional states before validation.

      updateServiceStatus();

      updateContactVisibility();

      updateAccountMethod();


      if (!form.checkValidity()) {

        form.reportValidity();

        return;

      }


      if (!validatePassword()) {

        return;

      }


      if (!validateServiceYears()) {

        return;

      }


      if (!validateTechnology()) {

        return;

      }


      // No backend is connected yet.

      alert(
        "Your form has passed the local validation.\n\n" +
        "Registration data has NOT been saved because a backend/database is not connected yet."
      );

      console.log(
        "Teacher registration form validated. No data submitted to a server."
      );

    }
  );


  // =========================================
  // 20. INITIAL STATE
  // =========================================

  showSection("presentCityFields", false);

  showSection("presentDistrictFields", false);

  showSection("permanentCityFields", false);

  showSection("permanentDistrictFields", false);

  showSection("workingSection", false);

  showSection("retiredSection", false);

  showSection("formerTeacherSection", false);

  showSection("socialContactFields", false);

  showSection("emailAccountFields", false);

  showSection("googleAccountInfo", false);

  showSection("anotherInstituteFields", false);

  showSection("otherCurrentStatusFields", false);


  updateServiceStatus();

  updateContactVisibility();

  updateAccountMethod();


  console.log(
    "Teacher Registration JavaScript Loaded Successfully."
  );

});
