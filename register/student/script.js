(function () {
  const CURRENT_YEAR = new Date().getFullYear();

  const CITY_CORPORATIONS = [
    "Dhaka North City Corporation",
    "Dhaka South City Corporation",
    "Chattogram City Corporation",
    "Rajshahi City Corporation",
    "Khulna City Corporation",
    "Sylhet City Corporation",
    "Barishal City Corporation",
    "Rangpur City Corporation",
    "Narayanganj City Corporation",
    "Cumilla City Corporation",
    "Gazipur City Corporation",
    "Mymensingh City Corporation"
  ];

  const BANGLADESH_GEO = {
    Dhaka: {
      Dhaka: ["Dhamrai", "Dohar", "Keraniganj", "Nawabganj", "Savar"],
      Gazipur: ["Gazipur Sadar", "Kaliakair", "Kaliganj", "Kapasia", "Sreepur"],
      Narayanganj: ["Araihazar", "Bandar", "Narayanganj Sadar", "Rupganj", "Sonargaon"]
    },
    Chattogram: {
      Chattogram: ["Anwara", "Banshkhali", "Boalkhali", "Fatikchhari", "Hathazari", "Rangunia", "Sitakunda"],
      "Cox's Bazar": ["Chakaria", "Cox's Bazar Sadar", "Kutubdia", "Maheshkhali", "Teknaf", "Ukhia"],
      Cumilla: ["Barura", "Brahmanpara", "Burichang", "Chandina", "Chauddagram", "Daudkandi", "Laksam", "Muradnagar"]
    },
    Rajshahi: {
      Rajshahi: ["Bagha", "Bagmara", "Charghat", "Durgapur", "Godagari", "Mohanpur", "Paba", "Puthia", "Tanore"],
      Bogura: ["Adamdighi", "Bogura Sadar", "Dhunat", "Gabtali", "Kahaloo", "Nandigram", "Sariakandi", "Sherpur", "Shibganj"],
      Pabna: ["Atgharia", "Bera", "Bhangura", "Chatmohar", "Faridpur", "Ishwardi", "Pabna Sadar", "Sujanagar"]
    },
    Khulna: {
      Khulna: ["Batiaghata", "Dacope", "Dumuria", "Koyra", "Paikgachha", "Phultala", "Rupsha", "Terokhada"],
      Jashore: ["Abhaynagar", "Bagherpara", "Chaugachha", "Jhikargachha", "Keshabpur", "Manirampur", "Sharsha"],
      Kushtia: ["Bheramara", "Daulatpur", "Khoksa", "Kumarkhali", "Kushtia Sadar", "Mirpur"]
    },
    Sylhet: {
      Sylhet: ["Beanibazar", "Bishwanath", "Companiganj", "Dakshin Surma", "Fenchuganj", "Golapganj", "Gowainghat", "Jaintiapur", "Kanaighat"],
      Moulvibazar: ["Barlekha", "Juri", "Kamalganj", "Kulaura", "Moulvibazar Sadar", "Rajnagar", "Sreemangal"],
      Habiganj: ["Ajmiriganj", "Bahubal", "Baniachong", "Chunarughat", "Habiganj Sadar", "Madhabpur", "Nabiganj"]
    },
    Barishal: {
      Barishal: ["Agailjhara", "Babuganj", "Bakerganj", "Banaripara", "Gaurnadi", "Hizla", "Mehendiganj", "Muladi", "Wazirpur"],
      Bhola: ["Bhola Sadar", "Burhanuddin", "Char Fasson", "Daulatkhan", "Lalmohan", "Manpura", "Tazumuddin"],
      Patuakhali: ["Bauphal", "Dashmina", "Dumki", "Galachipa", "Kalapara", "Mirzaganj", "Patuakhali Sadar"]
    },
    Rangpur: {
      Rangpur: ["Badarganj", "Gangachara", "Kaunia", "Mithapukur", "Pirgachha", "Pirganj", "Rangpur Sadar", "Taraganj"],
      Dinajpur: ["Birampur", "Birganj", "Biral", "Bochaganj", "Chirirbandar", "Dinajpur Sadar", "Fulbari", "Ghoraghat", "Hakimpur", "Kaharole", "Khansama", "Nawabganj", "Parbatipur"],
      Kurigram: ["Bhurungamari", "Char Rajibpur", "Chilmari", "Fulbari", "Kurigram Sadar", "Nageshwari", "Rajarhat", "Raomari", "Ulipur"]
    },
    Mymensingh: {
      Mymensingh: ["Bhaluka", "Dhobaura", "Fulbaria", "Gaffargaon", "Gauripur", "Haluaghat", "Ishwarganj", "Muktagachha", "Mymensingh Sadar", "Nandail", "Phulpur", "Trishal"],
      Jamalpur: ["Bakshiganj", "Dewanganj", "Islampur", "Jamalpur Sadar", "Madarganj", "Melandaha", "Sarishabari"],
      Netrokona: ["Atpara", "Barhatta", "Durgapur", "Kalmakanda", "Kendua", "Khaliajuri", "Madan", "Mohanganj", "Netrokona Sadar", "Purbadhala"]
    }
  };

  const DHAKA_POLY_DEPTS = [
    "71 - Power Technology",
    "72 - Refrigeration & Air-Conditioning (RAC) Technology",
    "62 - Automobile Technology"
  ];

  const ALLIED_EXTRA_DEPTS = [
    ...DHAKA_POLY_DEPTS,
    "92 - Mechatronics Technology"
  ];

  const MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const addressState = {
    present: { mode: null },
    permanent: { mode: null }
  };

  // Populate DOB dropdowns
  const dobDay = document.getElementById("dobDay");
  const dobMonth = document.getElementById("dobMonth");
  const dobYear = document.getElementById("dobYear");

  for (let d = 1; d <= 31; d++) {
    const opt = document.createElement("option");
    const val = String(d).padStart(2, "0");
    opt.value = val;
    opt.textContent = val;
    dobDay.appendChild(opt);
  }

  MONTHS.forEach((m, idx) => {
    const opt = document.createElement("option");
    opt.value = String(idx + 1).padStart(2, "0");
    opt.textContent = m;
    dobMonth.appendChild(opt);
  });

  for (let y = CURRENT_YEAR; y >= 1930; y--) {
    const opt = document.createElement("option");
    opt.value = String(y);
    opt.textContent = String(y);
    dobYear.appendChild(opt);
  }

  // Populate Session (CURRENT_YEAR-next down to 1955-56 + Other)
  const diplomaSession = document.getElementById("diplomaSession");
  for (let y = CURRENT_YEAR; y >= 1955; y--) {
    const nextTwo = String(y + 1).slice(-2);
    const label = `${y}-${nextTwo}`;
    const opt = document.createElement("option");
    opt.value = label;
    opt.textContent = label;
    diplomaSession.appendChild(opt);
  }
  const otherSessionOpt = document.createElement("option");
  otherSessionOpt.value = "Other";
  otherSessionOpt.textContent = "Other";
  diplomaSession.appendChild(otherSessionOpt);

  // Populate Passing Years (CURRENT_YEAR down to 1955)
  ["diplomaPassingYear", "alliedPassingYear", "makeupPassingYear"].forEach((id) => {
    const sel = document.getElementById(id);
    for (let y = CURRENT_YEAR; y >= 1955; y--) {
      const opt = document.createElement("option");
      opt.value = String(y);
      opt.textContent = String(y);
      sel.appendChild(opt);
    }
  });

  // Photo Upload Preview
  const photoInput = document.getElementById("photoInput");
  const photoPreviewImg = document.getElementById("photoPreviewImg");
  const photoPlaceholder = document.getElementById("photoPlaceholder");
  const fileNameLabel = document.getElementById("fileNameLabel");

  photoInput.addEventListener("change", () => {
    const file = photoInput.files && photoInput.files[0];
    if (!file) {
      photoPreviewImg.hidden = true;
      photoPlaceholder.hidden = false;
      fileNameLabel.textContent = "No file chosen";
      return;
    }
    fileNameLabel.textContent = file.name;
    const reader = new FileReader();
    reader.onload = (e) => {
      photoPreviewImg.src = e.target.result;
      photoPreviewImg.hidden = false;
      photoPlaceholder.hidden = true;
    };
    reader.readAsDataURL(file);
  });

  // Build Address Markup
  function renderAddressFields(prefix, mode) {
    const container = document.getElementById(`${prefix}AddressDynamic`);
    addressState[prefix].mode = mode;
    container.hidden = false;

    if (mode === "city") {
      const cityOptions = CITY_CORPORATIONS.map(
        (c) => `<option value="${c}">${c}</option>`
      ).join("");

      const wordOptions = Array.from({ length: 99 }, (_, i) => {
        const w = `Word - ${String(i + 1).padStart(2, "0")}`;
        return `<option value="${w}">${w}</option>`;
      }).join("");

      container.innerHTML = `
        <div class="grid-2">
          <div class="field">
            <label for="${prefix}CityCorp">City Corporation</label>
            <select id="${prefix}CityCorp">
              <option value="">Select City Corporation</option>
              ${cityOptions}
            </select>
          </div>
          <div class="field">
            <label for="${prefix}CityWord">Ward</label>
            <select id="${prefix}CityWord">
              <option value="">Select Ward</option>
              ${wordOptions}
              <option value="Others">Others</option>
            </select>
            <div id="${prefix}CityWordOtherWrap" class="nested-input" hidden>
              <input type="text" id="${prefix}CityWordOther" placeholder="Enter Ward" />
            </div>
          </div>
        </div>
        <div class="grid-2">
          <div class="field">
            <label for="${prefix}PostOffice">Post Office</label>
            <input type="text" id="${prefix}PostOffice" />
          </div>
          <div class="field">
            <label for="${prefix}PostCode">Post Code</label>
            <input type="text" id="${prefix}PostCode" />
          </div>
        </div>
        <div class="grid-2">
          <div class="field">
            <label for="${prefix}StreetAddress">Address (House, Area, City)</label>
            <input type="text" id="${prefix}StreetAddress" />
          </div>
          <div class="field empty-slot"></div>
        </div>
      `;

      const cityWord = document.getElementById(`${prefix}CityWord`);
      const cityWordOtherWrap = document.getElementById(`${prefix}CityWordOtherWrap`);
      cityWord.addEventListener("change", () => {
        cityWordOtherWrap.hidden = cityWord.value !== "Others";
      });
    } else if (mode === "district") {
      const divOptions = Object.keys(BANGLADESH_GEO)
        .map((d) => `<option value="${d}">${d}</option>`)
        .join("");

      const ward15Options = Array.from({ length: 15 }, (_, i) => {
        const w = `Word - ${String(i + 1).padStart(2, "0")}`;
        return `<option value="${w}">${w}</option>`;
      }).join("");

      container.innerHTML = `
        <div class="grid-2">
          <div class="field">
            <label for="${prefix}Division">Division</label>
            <select id="${prefix}Division">
              <option value="">Select Division</option>
              ${divOptions}
            </select>
          </div>
          <div class="field">
            <label for="${prefix}District">District</label>
            <select id="${prefix}District">
              <option value="">Select District</option>
            </select>
          </div>
        </div>
        <div class="grid-2">
          <div class="field">
            <label for="${prefix}Upazila">Upazila</label>
            <select id="${prefix}Upazila">
              <option value="">Select Upazila</option>
            </select>
          </div>
          <div class="field">
            <label for="${prefix}Union">Union / Municipality</label>
            <input type="text" id="${prefix}Union" placeholder="Enter Union / Municipality" />
          </div>
        </div>
        <div class="grid-2">
          <div class="field">
            <label for="${prefix}DistWard">Ward</label>
            <select id="${prefix}DistWard">
              <option value="">Select Ward</option>
              ${ward15Options}
            </select>
          </div>
          <div class="field">
            <label for="${prefix}PostCode">Post Code</label>
            <input type="text" id="${prefix}PostCode" />
          </div>
        </div>
        <div class="grid-2">
          <div class="field">
            <label for="${prefix}StreetAddress">Address (House, Area, City)</label>
            <input type="text" id="${prefix}StreetAddress" />
          </div>
          <div class="field">
            <label for="${prefix}PostOffice">Post Office</label>
            <input type="text" id="${prefix}PostOffice" />
          </div>
        </div>
      `;

      const divSel = document.getElementById(`${prefix}Division`);
      const distSel = document.getElementById(`${prefix}District`);
      const upzSel = document.getElementById(`${prefix}Upazila`);

      divSel.addEventListener("change", () => {
        distSel.innerHTML = `<option value="">Select District</option>`;
        upzSel.innerHTML = `<option value="">Select Upazila</option>`;
        const districts = BANGLADESH_GEO[divSel.value];
        if (districts) {
          Object.keys(districts).forEach((dist) => {
            const opt = document.createElement("option");
            opt.value = dist;
            opt.textContent = dist;
            distSel.appendChild(opt);
          });
        }
      });

      distSel.addEventListener("change", () => {
        upzSel.innerHTML = `<option value="">Select Upazila</option>`;
        const upazilas = (BANGLADESH_GEO[divSel.value] || {})[distSel.value];
        if (upazilas) {
          upazilas.forEach((upz) => {
            const opt = document.createElement("option");
            opt.value = upz;
            opt.textContent = upz;
            upzSel.appendChild(opt);
          });
        }
      });
    }
  }

  // Address With Pill Buttons
  document.querySelectorAll(".pill-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.target;
      const type = btn.dataset.type;

      document
        .querySelectorAll(`.pill-btn[data-target="${target}"]`)
        .forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      if (target === "permanent") {
        document.getElementById("sameAsPresent").checked = false;
      }

      renderAddressFields(target, type);
    });
  });

  // Same as Present Address
  const sameAsPresent = document.getElementById("sameAsPresent");
  sameAsPresent.addEventListener("change", () => {
    const permBox = document.getElementById("permanentAddressDynamic");
    if (sameAsPresent.checked) {
      document
        .querySelectorAll(`.pill-btn[data-target="permanent"]`)
        .forEach((b) => b.classList.remove("active"));
      permBox.hidden = true;
      permBox.innerHTML = "";
      addressState.permanent.mode = null;
    }
  });

  // Academic Information Conditional Logic
  const examDiploma = document.getElementById("examDiploma");
  const examAllied = document.getElementById("examAllied");
  const diplomaSection = document.getElementById("diplomaSection");
  const alliedSection = document.getElementById("alliedSection");

  examDiploma.addEventListener("change", () => {
    diplomaSection.hidden = !examDiploma.checked;
  });

  examAllied.addEventListener("change", () => {
    alliedSection.hidden = !examAllied.checked;
  });

  const diplomaDept = document.getElementById("diplomaDept");
  const diplomaDeptWarning = document.getElementById("diplomaDeptWarning");
  const diplomaDeptOtherWrap = document.getElementById("diplomaDeptOtherWrap");

  diplomaDept.addEventListener("change", () => {
    const val = diplomaDept.value;
    diplomaDeptOtherWrap.hidden = val !== "Other";
    diplomaDeptWarning.hidden =
      val === "" || val === "70 - Mechanical Technology";
  });

  diplomaSession.addEventListener("change", () => {
    document.getElementById("diplomaSessionOtherWrap").hidden =
      diplomaSession.value !== "Other";
  });

  // Allied Polytechnic & Department Conditional Logic
  const alliedPolytechnic = document.getElementById("alliedPolytechnic");
  const alliedPolytechnicOtherWrap = document.getElementById("alliedPolytechnicOtherWrap");
  const alliedDepartment = document.getElementById("alliedDepartment");

  function populateAlliedDepartments(polyVal) {
    alliedDepartment.innerHTML = `<option value="">Select Department</option>`;
    const list =
      polyVal === "Dhaka Polytechnic Institute"
        ? DHAKA_POLY_DEPTS
        : polyVal === "Others"
        ? ALLIED_EXTRA_DEPTS
        : [];

    list.forEach((dept) => {
      const opt = document.createElement("option");
      opt.value = dept;
      opt.textContent = dept;
      alliedDepartment.appendChild(opt);
    });
  }

  alliedPolytechnic.addEventListener("change", () => {
    const val = alliedPolytechnic.value;
    alliedPolytechnicOtherWrap.hidden = val !== "Others";
    populateAlliedDepartments(val);
  });

  // Current Status Conditional Logic
  const statusChecks = document.querySelectorAll(".status-check");
  const higherStudiesBox = document.getElementById("higherStudiesBox");
  const jobHolderBox = document.getElementById("jobHolderBox");
  const entrepreneurBox = document.getElementById("entrepreneurBox");
  const otherStatusBox = document.getElementById("otherStatusBox");

  function syncCurrentStatus() {
    const selected = Array.from(statusChecks)
      .filter((c) => c.checked)
      .map((c) => c.value);

    higherStudiesBox.hidden = !selected.includes("Higher Studies");
    jobHolderBox.hidden = !selected.includes("Job Holder");
    entrepreneurBox.hidden = !selected.includes("Entrepreneur / Business");
    otherStatusBox.hidden = !selected.includes("Others");
  }

  statusChecks.forEach((chk) => chk.addEventListener("change", syncCurrentStatus));

  const jobSector = document.getElementById("jobSector");
  const govJobFields = document.getElementById("govJobFields");
  const privateJobFields = document.getElementById("privateJobFields");

  jobSector.addEventListener("change", () => {
    govJobFields.hidden = jobSector.value !== "Government Service";
    privateJobFields.hidden = jobSector.value !== "Private";
  });

  // Contact Display Conditional Logic
  const contactDisplayFields = document.getElementById("contactDisplayFields");
  document.querySelectorAll('input[name="showContact"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      contactDisplayFields.hidden = radio.value !== "yes";
    });
  });

  // Collect Summary for Modal
  function collectSummaryEntries() {
    const entries = [];
    const add = (label, value) => {
      if (value && String(value).trim() !== "") {
        entries.push({ label, value: String(value).trim() });
      }
    };

    add("Name (as per Certificate)", document.getElementById("fullName").value);
    add("Father Name", document.getElementById("fatherName").value);
    add("Mother Name", document.getElementById("motherName").value);

    const d = dobDay.value;
    const m = dobMonth.options[dobMonth.selectedIndex]?.text || "";
    const y = dobYear.value;
    if (d && dobMonth.value && y) {
      add("Date of Birth", `${d} - ${m} - ${y}`);
    }

    add("Blood Group", document.getElementById("bloodGroup").value);
    add("Contact Number", document.getElementById("contactNumber").value);
    add("Email", document.getElementById("emailAddress").value);

    if (sameAsPresent.checked) {
      add("Permanent Address", "Same as Present Address");
    }

    const exams = [];
    if (examDiploma.checked) exams.push("Diploma in Engineering");
    if (examAllied.checked) exams.push("Allied Group Make-up Course");
    if (exams.length) add("Selected Examination", exams.join(", "));

    if (examDiploma.checked) {
      const deptVal =
        diplomaDept.value === "Other"
          ? `Other (${document.getElementById("diplomaDeptOther").value})`
          : diplomaDept.value;
      const sessVal =
        diplomaSession.value === "Other"
          ? document.getElementById("diplomaSessionOther").value
          : diplomaSession.value;
      add("Diploma Department", deptVal);
      add("Diploma Session", sessVal);
      add("Diploma Roll", document.getElementById("diplomaRoll").value);
      add("Diploma Reg", document.getElementById("diplomaReg").value);
      add("Diploma CGPA", document.getElementById("diplomaCgpa").value);
      add("Diploma Passing Year", document.getElementById("diplomaPassingYear").value);
    }

    if (examAllied.checked) {
      const polyVal =
        alliedPolytechnic.value === "Others"
          ? `Others (${document.getElementById("alliedPolytechnicOther").value})`
          : alliedPolytechnic.value;
      add("Allied Polytechnic", polyVal);
      add("Allied Department", alliedDepartment.value);
      add("Diploma Board Roll", document.getElementById("alliedBoardRoll").value);
      add("Diploma Board Reg", document.getElementById("alliedBoardReg").value);
      add("Allied CGPA", document.getElementById("alliedCgpa").value);
      add("Allied Passing Year", document.getElementById("alliedPassingYear").value);
      add("Make-up Roll No", document.getElementById("makeupRoll").value);
      add("Make-up Registration No", document.getElementById("makeupReg").value);
      add("Make-up Passing Year", document.getElementById("makeupPassingYear").value);
    }

    const statuses = Array.from(statusChecks)
      .filter((c) => c.checked)
      .map((c) => c.value);
    if (statuses.length) add("Current Status", statuses.join(", "));

    add("Suggestions", document.getElementById("suggestions").value);

    const showContactVal =
      document.querySelector('input[name="showContact"]:checked')?.value || "no";
    add(
      "Display Contact Details",
      showContactVal === "yes" ? "Yes, show my contact details" : "No, keep them private"
    );

    if (showContactVal === "yes") {
      add("WhatsApp", document.getElementById("whatsappNumber").value);
      add("Public Email", document.getElementById("publicEmail").value);
      add("Facebook", document.getElementById("facebookUrl").value);
      add("LinkedIn", document.getElementById("linkedinUrl").value);
    }

    return entries;
  }

  // Modal Controls
  const previewModal = document.getElementById("previewModal");
  const previewContent = document.getElementById("previewContent");
  const previewBtn = document.getElementById("previewBtn");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const editBtn = document.getElementById("editBtn");
  const confirmBtn = document.getElementById("confirmBtn");
  const toastBanner = document.getElementById("toastBanner");

  function openPreviewModal() {
    const entries = collectSummaryEntries();
    if (!entries.length) {
      previewContent.innerHTML = `<p class="help-text">No information entered yet.</p>`;
    } else {
      previewContent.innerHTML = entries
        .map(
          (item) =>
            `<div class="preview-item"><strong>${item.label}</strong><span>${item.value}</span></div>`
        )
        .join("");
    }
    previewModal.hidden = false;
  }

  function closePreviewModal() {
    previewModal.hidden = true;
  }

  function showToast(message) {
    toastBanner.textContent = message;
    toastBanner.hidden = false;
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      toastBanner.hidden = true;
    }, 3200);
  }

  previewBtn.addEventListener("click", openPreviewModal);
  closeModalBtn.addEventListener("click", closePreviewModal);
  editBtn.addEventListener("click", closePreviewModal);

  previewModal.addEventListener("click", (e) => {
    if (e.target === previewModal) closePreviewModal();
  });

  confirmBtn.addEventListener("click", () => {
    closePreviewModal();
    showToast("Registration confirmed successfully.");
  });

  document.getElementById("membershipForm").addEventListener("submit", (e) => {
    e.preventDefault();
    openPreviewModal();
  });
})();
