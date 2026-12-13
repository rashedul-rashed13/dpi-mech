/* =========================================
   MECHANICAL ALUMNI ASSOCIATION
   TEACHER REGISTRATION - SCRIPT.JS
========================================= */

(function () {
  const CURRENT_YEAR = 2026;
  const START_YEAR = 1955;

  const CITY_CORPORATIONS = [
    "Dhaka North City Corporation (DNCC)",
    "Dhaka South City Corporation (DSCC)",
    "Chattogram City Corporation (CCC)",
    "Khulna City Corporation (KCC)",
    "Rajshahi City Corporation (RCC)",
    "Sylhet City Corporation (SCC)",
    "Barishal City Corporation (BCC)",
    "Rangpur City Corporation (RpCC)",
    "Narayanganj City Corporation (NCC)",
    "Gazipur City Corporation (GCC)",
    "Cumilla City Corporation (CoCC)",
    "Mymensingh City Corporation (MCC)"
  ];

  const BD_DIVISIONS = {
    "Dhaka": {
      "Dhaka": ["Dhamrai", "Dohar", "Keraniganj", "Nawabganj", "Savar"],
      "Faridpur": ["Alfadanga", "Bhanga", "Boalmari", "Charbhadrasan", "Faridpur Sadar", "Madhukhali", "Nagarkanda", "Sadarpur", "Saltha"],
      "Gazipur": ["Gazipur Sadar", "Kaliakair", "Kaliganj", "Kapasia", "Sreepur"],
      "Gopalganj": ["Gopalganj Sadar", "Kashiani", "Kotalipara", "Muksudpur", "Tungipara"],
      "Kishoreganj": ["Austagram", "Bajitpur", "Bhairab", "Hossainpur", "Itna", "Karimganj", "Katiadi", "Kishoreganj Sadar", "Kuliarchar", "Mithamain", "Nikli", "Pakundia"],
      "Madaripur": ["Kalkini", "Madaripur Sadar", "Rajoir", "Shibchar"],
      "Manikganj": ["Daulatpur", "Ghior", "Harirampur", "Manikganj Sadar", "Saturia", "Shibalaya", "Singair"],
      "Munshiganj": ["Gazaria", "Lohajang", "Munshiganj Sadar", "Serajdikhan", "Sreenagar", "Tongibari"],
      "Narayanganj": ["Araihazar", "Bandar", "Narayanganj Sadar", "Rupganj", "Sonargaon"],
      "Narsingdi": ["Belabo", "Manohardi", "Narsingdi Sadar", "Palash", "Raipura", "Shibpur"],
      "Rajbari": ["Baliakandi", "Goalandaghat", "Kalukhali", "Pangsha", "Rajbari Sadar"],
      "Shariatpur": ["Bhedarganj", "Damudya", "Gosairhat", "Naria", "Shariatpur Sadar", "Zajira"],
      "Tangail": ["Basail", "Bhuapur", "Delduar", "Dhanbari", "Ghatail", "Gopalpur", "Kalihati", "Madhupur", "Mirzapur", "Nagarpur", "Sakhipur", "Tangail Sadar"]
    },
    "Chattogram": {
      "Bandarban": ["Ali Kadam", "Bandarban Sadar", "Lama", "Naikhongchhari", "Rowangchhari", "Ruma", "Thanchi"],
      "Brahmanbaria": ["Akhaura", "Ashuganj", "Banchharampur", "Brahmanbaria Sadar", "Kasba", "Nabinagar", "Nasirnagar", "Sarail", "Bijoynagar"],
      "Chandpur": ["Chandpur Sadar", "Faridganj", "Haimchar", "Hajiganj", "Kachua", "Matlab Dakshin", "Matlab Uttar", "Shahrasti"],
      "Chattogram": ["Anwara", "Banshkhali", "Boalkhali", "Chandanaish", "Fatikchhari", "Hathazari", "Lohagara", "Mirsharai", "Patiya", "Rangunia", "Raozan", "Sandwip", "Satkania", "Sitakunda", "Karnaphuli"],
      "Cox's Bazar": ["Chakaria", "Cox's Bazar Sadar", "Kutubdia", "Maheshkhali", "Pekua", "Ramu", "Teknaf", "Ukhiya"],
      "Cumilla": ["Barura", "Brahmanpara", "Burichang", "Chandina", "Chauddagram", "Cumilla Adarsha Sadar", "Cumilla Sadar Dakshin", "Daudkandi", "Debidwar", "Homna", "Laksam", "Meghna", "Monohorgonj", "Muradnagar", "Nangalkot", "Titas", "Lalmai"],
      "Feni": ["Chhagalnaiya", "Daganbhuiyan", "Feni Sadar", "Fulgazi", "Parshuram", "Sonagazi"],
      "Khagrachhari": ["Dighinala", "Khagrachhari Sadar", "Lakshmichhari", "Mahalchhari", "Manikchhari", "Matiranga", "Panchhari", "Ramgarh"],
      "Lakshmipur": ["Kamalnagar", "Lakshmipur Sadar", "Raipur", "Ramganj", "Ramgati"],
      "Noakhali": ["Begumganj", "Chatkhil", "Companiganj", "Hatiya", "Kabirhat", "Noakhali Sadar", "Senbagh", "Sonaimuri", "Subarnachar"],
      "Rangamati": ["Bagaichhari", "Barkal", "Belaichhari", "Juraichhari", "Kaptai", "Kawkhali", "Langadu", "Naniarchar", "Rangamati Sadar"]
    },
    "Rajshahi": {
      "Bogura": ["Adamdighi", "Bogura Sadar", "Dhunat", "Dhupchanchia", "Gabtali", "Kahaloo", "Nandigram", "Sariakandi", "Shajahanpur", "Sherpur", "Shibganj", "Sonatala"],
      "Joypurhat": ["Akkelpur", "Joypurhat Sadar", "Kalai", "Khetlal", "Panchbibi"],
      "Naogaon": ["Atrai", "Badalgachhi", "Dhamoirhat", "Manda", "Mahadebpur", "Naogaon Sadar", "Niamatpur", "Patnitala", "Porsha", "Raninagar", "Sapahar"],
      "Natore": ["Bagatipara", "Baraigram", "Gurudaspur", "Lalpur", "Natore Sadar", "Singra", "Naldanga"],
      "Chapainawabganj": ["Bholahat", "Chapainawabganj Sadar", "Gomastapur", "Nachole", "Shibganj"],
      "Pabna": ["Atgharia", "Bera", "Bhangura", "Chatmohar", "Faridpur", "Ishwardi", "Pabna Sadar", "Santhia", "Sujanagar"],
      "Rajshahi": ["Bagha", "Baghmara", "Boalia", "Charghat", "Durgapur", "Godagari", "Matihar", "Mohanpur", "Paba", "Puthia", "Rajpara", "Shah Makhdum", "Tanore"],
      "Sirajganj": ["Belkuchi", "Chauhali", "Kamarkhanda", "Kazipur", "Raiganj", "Shahjadpur", "Sirajganj Sadar", "Tarash", "Ullahpara"]
    },
    "Khulna": {
      "Bagerhat": ["Bagerhat Sadar", "Chitalmari", "Fakirhat", "Kachua", "Mollahat", "Mongla", "Morrelganj", "Rampal", "Sharankhola"],
      "Chuadanga": ["Alamdanga", "Chuadanga Sadar", "Damurhuda", "Jibannagar"],
      "Jashore": ["Abhaynagar", "Bagherpara", "Chaugachha", "Jashore Sadar", "Jhikargachha", "Keshabpur", "Manirampur", "Sharsha"],
      "Jhenaidah": ["Harinakundu", "Jhenaidah Sadar", "Kaliganj", "Kotchandpur", "Maheshpur", "Shailkupa"],
      "Khulna": ["Batiaghata", "Dacope", "Dumuria", "Koyra", "Paikgachha", "Phultala", "Rupsha", "Terokhada", "Khulna Sadar"],
      "Kushtia": ["Bheramara", "Daulatpur", "Khoksa", "Kumarkhali", "Kushtia Sadar", "Mirpur"],
      "Magura": ["Magura Sadar", "Mohammadpur", "Shalikha", "Sreepur"],
      "Meherpur": ["Gangni", "Meherpur Sadar", "Mujibnagar"],
      "Narail": ["Kalia", "Lohagara", "Narail Sadar"],
      "Satkhira": ["Assasuni", "Debhata", "Kalaroa", "Kaliganj", "Satkhira Sadar", "Shyamnagar", "Tala"]
    },
    "Sylhet": {
      "Habiganj": ["Ajmiriganj", "Bahubal", "Baniachong", "Chunarughat", "Habiganj Sadar", "Lakhai", "Madhabpur", "Nabiganj", "Shaistaganj"],
      "Moulvibazar": ["Barlekha", "Juri", "Kamalganj", "Kulaura", "Moulvibazar Sadar", "Rajnagar", "Sreemangal"],
      "Sunamganj": ["Bishwamvarpur", "Chhatak", "Derai", "Dharamapasha", "Dowarabazar", "Jagannathpur", "Jamalganj", "Shalla", "Sunamganj Sadar", "Tahirpur", "Madhyanagar"],
      "Sylhet": ["Balaganj", "Beanibazar", "Bishwanath", "Companiganj", "Dakshin Surma", "Fenchuganj", "Golapganj", "Gowainghat", "Jaintiapur", "Kanaighat", "Osmani Nagar", "Sylhet Sadar", "Zakiganj"]
    },
    "Barishal": {
      "Barguna": ["Amtali", "Bamna", "Barguna Sadar", "Betagi", "Patharghata", "Taltali"],
      "Barishal": ["Agailjhara", "Babuganj", "Bakerganj", "Banaripara", "Barishal Sadar", "Gaurnadi", "Hizla", "Mehendiganj", "Muladi", "Wazirpur"],
      "Bhola": ["Bhola Sadar", "Burhanuddin", "Char Fasson", "Daulatkhan", "Lalmohan", "Manpura", "Tazumuddin"],
      "Jhalokathi": ["Jhalokathi Sadar", "Kathalia", "Nalchity", "Rajapur"],
      "Patuakhali": ["Bauphal", "Dashmina", "Dumki", "Galachipa", "Kalapara", "Mirzaganj", "Patuakhali Sadar", "Rangabali"],
      "Pirojpur": ["Bhandaria", "Indurkani", "Kawkhali", "Mathbaria", "Nazirpur", "Nesarabad", "Pirojpur Sadar"]
    },
    "Rangpur": {
      "Dinajpur": ["Birampur", "Birganj", "Biral", "Bochaganj", "Chirirbandar", "Dinajpur Sadar", "Fulbari", "Ghoraghat", "Hakimpur", "Kaharole", "Khansama", "Nawabganj", "Parbatipur"],
      "Gaibandha": ["Fulchhari", "Gaibandha Sadar", "Gobindaganj", "Palashbari", "Sadullapur", "Saghata", "Sundarganj"],
      "Kurigram": ["Bhurungamari", "Char Rajibpur", "Chilmari", "Kurigram Sadar", "Nageshwari", "Phulbari", "Rajarhat", "Raomari", "Ulipur"],
      "Lalmonirhat": ["Aditmari", "Hatibandha", "Kaliganj", "Lalmonirhat Sadar", "Patgram"],
      "Nilphamari": ["Dimla", "Domar", "Jaldhaka", "Kishoreganj", "Nilphamari Sadar", "Saidpur"],
      "Panchagarh": ["Atwari", "Boda", "Debiganj", "Panchagarh Sadar", "Tetulia"],
      "Rangpur": ["Badarganj", "Gangachara", "Kaunia", "Mithapukur", "Pirgachha", "Pirganj", "Rangpur Sadar", "Taraganj"],
      "Thakurgaon": ["Baliadangi", "Haripur", "Pirganj", "Ranisankail", "Thakurgaon Sadar"]
    },
    "Mymensingh": {
      "Jamalpur": ["Bakshiganj", "Dewanganj", "Islampur", "Jamalpur Sadar", "Madarganj", "Melandaha", "Sarishabari"],
      "Mymensingh": ["Bhaluka", "Dhobaura", "Fulbaria", "Gaffargaon", "Gauripur", "Haluaghat", "Ishwarganj", "Mymensingh Sadar", "Muktagachha", "Nandail", "Phulpur", "Tara Khanda", "Trishal"],
      "Netrokona": ["Atpara", "Barhatta", "Durgapur", "Kalmakanda", "Kendua", "Khaliajuri", "Madan", "Mohanganj", "Netrokona Sadar", "Purbadhala"],
      "Sherpur": ["Jhenaigati", "Nakla", "Nalitabari", "Sherpur Sadar", "Sreebardi"]
    }
  };

  const TECHNOLOGIES = [
    "70 - Mechanical Technology",
    "67 - Electrical Technology",
    "64 - Civil Technology",
    "85 - Computer Science & Technology",
    "71 - Power Technology",
    "68 - Electronics Technology",
    "61 - Architecture Technology",
    "69 - Food Technology",
    "63 - Chemical Technology",
    "72 - Refrigeration & Air-Conditioning (RAC) Technology",
    "62 - Automobile Technology",
    "90 - Environmental Technology",
    "Other"
  ];

  let uploadedPhotoDataUrl = "";

  function populateWardSelect(selectEl, maxWard, includeOthers) {
    if (!selectEl) return;
    selectEl.innerHTML = '<option value="">Select Ward</option>';
    for (let i = 1; i <= maxWard; i++) {
      const code = String(i).padStart(2, "0");
      const opt = document.createElement("option");
      opt.value = `Ward - ${code}`;
      opt.textContent = `Ward - ${code}`;
      selectEl.appendChild(opt);
    }
    if (includeOthers) {
      const otherOpt = document.createElement("option");
      otherOpt.value = "Others";
      otherOpt.textContent = "Others";
      selectEl.appendChild(otherOpt);
    }
  }

  function populateCityCorps(selectEl) {
    if (!selectEl) return;
    selectEl.innerHTML = '<option value="">Select City Corporation</option>';
    CITY_CORPORATIONS.forEach((corp) => {
      const opt = document.createElement("option");
      opt.value = corp;
      opt.textContent = corp;
      selectEl.appendChild(opt);
    });
  }

  function populateDivisions(divSelect, distSelect, upzSelect) {
    if (!divSelect) return;
    divSelect.innerHTML = '<option value="">Select Division</option>';
    Object.keys(BD_DIVISIONS).forEach((divName) => {
      const opt = document.createElement("option");
      opt.value = divName;
      opt.textContent = divName;
      divSelect.appendChild(opt);
    });
    if (distSelect) distSelect.innerHTML = '<option value="">Select District</option>';
    if (upzSelect) upzSelect.innerHTML = '<option value="">Select Upazila</option>';
  }

  function populateDistricts(divName, distSelect, upzSelect) {
    if (!distSelect) return;
    distSelect.innerHTML = '<option value="">Select District</option>';
    if (upzSelect) upzSelect.innerHTML = '<option value="">Select Upazila</option>';
    const districts = BD_DIVISIONS[divName];
    if (!districts) return;
    Object.keys(districts).forEach((distName) => {
      const opt = document.createElement("option");
      opt.value = distName;
      opt.textContent = distName;
      distSelect.appendChild(opt);
    });
  }

  function populateUpazilas(divName, distName, upzSelect) {
    if (!upzSelect) return;
    upzSelect.innerHTML = '<option value="">Select Upazila</option>';
    const upazilas = BD_DIVISIONS[divName] && BD_DIVISIONS[divName][distName];
    if (!upazilas) return;
    upazilas.forEach((upzName) => {
      const opt = document.createElement("option");
      opt.value = upzName;
      opt.textContent = upzName;
      upzSelect.appendChild(opt);
    });
  }

  function populateTechnologies(selectEl) {
    if (!selectEl) return;
    selectEl.innerHTML = '<option value="">Please Select</option>';
    TECHNOLOGIES.forEach((tech) => {
      const opt = document.createElement("option");
      opt.value = tech;
      opt.textContent = tech;
      selectEl.appendChild(opt);
    });
  }

  function populateYearSelect(selectEl, placeholderText) {
    if (!selectEl) return;
    selectEl.innerHTML = `<option value="">${placeholderText}</option>`;
    for (let y = CURRENT_YEAR; y >= START_YEAR; y--) {
      const opt = document.createElement("option");
      opt.value = String(y);
      opt.textContent = String(y);
      selectEl.appendChild(opt);
    }
  }

  function setAddressType(prefix, type) {
    const hiddenInput = document.getElementById(`${prefix}AddressType`);
    const cityPanel = document.getElementById(`${prefix}_city_panel`);
    const distPanel = document.getElementById(`${prefix}_district_panel`);
    const buttons = document.querySelectorAll(`.address-type-btn[data-prefix="${prefix}"]`);

    if (hiddenInput) hiddenInput.value = type || "";

    buttons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.type === type);
    });

    if (cityPanel) cityPanel.classList.toggle("active", type === "city");
    if (distPanel) distPanel.classList.toggle("active", type === "district");
  }

  function syncPermanentAddress() {
    const checked = document.getElementById("sameAddress").checked;
    const permFields = document.getElementById("permanentAddressFields");
    permFields.classList.toggle("hidden", checked);

    if (!checked) return;

    const pType = document.getElementById("presentAddressType").value;
    setAddressType("permanent", pType);

    if (pType === "city") {
      document.getElementById("permanent_city_corp").value = document.getElementById("present_city_corp").value;
      document.getElementById("permanent_city_ward").value = document.getElementById("present_city_ward").value;
      document.getElementById("permanent_city_po").value = document.getElementById("present_city_po").value;
      document.getElementById("permanent_city_pc").value = document.getElementById("present_city_pc").value;
      document.getElementById("permanent_city_addr").value = document.getElementById("present_city_addr").value;
    } else if (pType === "district") {
      const divVal = document.getElementById("present_division").value;
      const distVal = document.getElementById("present_district").value;
      const upzVal = document.getElementById("present_upazila").value;

      document.getElementById("permanent_division").value = divVal;
      populateDistricts(divVal, document.getElementById("permanent_district"), document.getElementById("permanent_upazila"));
      document.getElementById("permanent_district").value = distVal;
      populateUpazilas(divVal, distVal, document.getElementById("permanent_upazila"));
      document.getElementById("permanent_upazila").value = upzVal;

      document.getElementById("permanent_union_muni").value = document.getElementById("present_union_muni").value;
      document.getElementById("permanent_dist_ward").value = document.getElementById("present_dist_ward").value;
      document.getElementById("permanent_dist_po").value = document.getElementById("present_dist_po").value;
      document.getElementById("permanent_dist_pc").value = document.getElementById("present_dist_pc").value;
      document.getElementById("permanent_dist_addr").value = document.getElementById("present_dist_addr").value;
    }
  }

  function handleDesignationAndDept(prefix) {
    const desigEl = document.getElementById(`${prefix}_designation`);
    const otherGroup = document.getElementById(`${prefix}_other_designation_group`);
    const techGroup = document.getElementById(`${prefix}_technology_group`);
    const techSelect = document.getElementById(`${prefix}_technology`);
    const warningEl = document.getElementById(`${prefix}_dept_warning`);

    const desigVal = desigEl ? desigEl.value : "";
    const isPrincipalOrVice = desigVal === "Principal" || desigVal === "Vice-Principal";

    if (otherGroup) {
      otherGroup.classList.toggle("hidden", desigVal !== "Others");
    }

    if (isPrincipalOrVice) {
      if (techGroup) techGroup.classList.add("hidden");
      if (techSelect) {
        techSelect.value = "";
        techSelect.disabled = true;
      }
      if (warningEl) warningEl.classList.remove("show");
      return;
    }

    if (techGroup) techGroup.classList.remove("hidden");
    if (techSelect) techSelect.disabled = false;

    const techVal = techSelect ? techSelect.value : "";
    const isInvalidDept = techVal !== "" && techVal !== "70 - Mechanical Technology";
    if (warningEl) {
      warningEl.classList.toggle("show", isInvalidDept);
    }
  }

  function handleDpiStatusChange() {
    const selected = document.querySelector('input[name="dpiStatus"]:checked');
    const val = selected ? selected.value : "";

    document.querySelectorAll("[data-status-card]").forEach((card) => {
      card.classList.toggle("active", card.dataset.statusCard === val);
    });

    document.getElementById("workingSection").classList.toggle("active", val === "working");
    document.getElementById("retiredSection").classList.toggle("active", val === "retired");
    document.getElementById("transferredSection").classList.toggle("active", val === "transferred");
  }

  function handleTransferredStatusChange() {
    const statusVal = document.getElementById("transferred_current_status").value;
    const isInstitute = statusVal === "Working at another Govt./Private Institute";
    const isOther = statusVal === "Others";

    document.getElementById("transferred_institute_name_group").classList.toggle("hidden", !isInstitute);
    document.getElementById("transferred_institute_designation_group").classList.toggle("hidden", !isInstitute);
    document.getElementById("transferred_other_status_group").classList.toggle("hidden", !isOther);
  }

  function handleContactVisibilityChange() {
    const selected = document.querySelector('input[name="showContactDetails"]:checked');
    const val = selected ? selected.value : "";

    document.querySelectorAll("[data-visibility-card]").forEach((card) => {
      card.classList.toggle("active", card.dataset.visibilityCard === val);
    });

    document.getElementById("contactDetailsFields").classList.toggle("active", val === "yes");
  }

  function initAddressPrefix(prefix) {
    populateCityCorps(document.getElementById(`${prefix}_city_corp`));
    populateWardSelect(document.getElementById(`${prefix}_city_ward`), 99, true);
    populateDivisions(
      document.getElementById(`${prefix}_division`),
      document.getElementById(`${prefix}_district`),
      document.getElementById(`${prefix}_upazila`)
    );
    populateWardSelect(document.getElementById(`${prefix}_dist_ward`), 15, true);

    document.getElementById(`${prefix}_division`).addEventListener("change", function () {
      populateDistricts(
        this.value,
        document.getElementById(`${prefix}_district`),
        document.getElementById(`${prefix}_upazila`)
      );
      if (prefix === "present" && document.getElementById("sameAddress").checked) {
        syncPermanentAddress();
      }
    });

    document.getElementById(`${prefix}_district`).addEventListener("change", function () {
      const divVal = document.getElementById(`${prefix}_division`).value;
      populateUpazilas(divVal, this.value, document.getElementById(`${prefix}_upazila`));
      if (prefix === "present" && document.getElementById("sameAddress").checked) {
        syncPermanentAddress();
      }
    });
  }

  function initServiceSection() {
    ["working", "retired", "transferred"].forEach((prefix) => {
      populateTechnologies(document.getElementById(`${prefix}_technology`));
      document.getElementById(`${prefix}_designation`).addEventListener("change", () => handleDesignationAndDept(prefix));
      document.getElementById(`${prefix}_technology`).addEventListener("change", () => handleDesignationAndDept(prefix));
    });

    populateYearSelect(document.getElementById("retired_joining_year"), "Select Joining Year");
    populateYearSelect(document.getElementById("retired_retirement_year"), "Select Retirement Year");
    populateYearSelect(document.getElementById("transferred_from_year"), "Select From Year");
    populateYearSelect(document.getElementById("transferred_to_year"), "Select To Year");

    document.querySelectorAll('input[name="dpiStatus"]').forEach((radio) => {
      radio.addEventListener("change", handleDpiStatusChange);
    });

    document.getElementById("transferred_current_status").addEventListener("change", handleTransferredStatusChange);
  }

  function initPhotoUpload() {
    const fileInput = document.getElementById("photoUpload");
    const imgEl = document.getElementById("photoPreviewImg");
    const placeholderEl = document.getElementById("photoPlaceholderText");

    fileInput.addEventListener("change", function () {
      const file = this.files && this.files[0];
      if (!file) {
        uploadedPhotoDataUrl = "";
        imgEl.removeAttribute("src");
        imgEl.classList.remove("has-photo");
        placeholderEl.style.display = "inline";
        return;
      }

      const reader = new FileReader();
      reader.onload = function (e) {
        uploadedPhotoDataUrl = e.target.result;
        imgEl.src = uploadedPhotoDataUrl;
        imgEl.classList.add("has-photo");
        placeholderEl.style.display = "none";
      };
      reader.readAsDataURL(file);
    });
  }

  function fillDemoData() {
    document.getElementById("fullNameEn").value = "Khondokar Mohammed Rashedul Islam";
    document.getElementById("fullNameBn").value = "খন্দকার মোহাম্মদ রাশেদুল ইসলাম";
    document.getElementById("gender").value = "Male";
    document.getElementById("bloodGroup").value = "O+";
    document.getElementById("contactNumber").value = "01711223344";
    document.getElementById("emailAddress").value = "rashedul.dpi@gmail.com";

    setAddressType("present", "district");
    const pDiv = document.getElementById("present_division");
    pDiv.value = "Dhaka";
    populateDistricts("Dhaka", document.getElementById("present_district"), document.getElementById("present_upazila"));
    document.getElementById("present_district").value = "Dhaka";
    populateUpazilas("Dhaka", "Dhaka", document.getElementById("present_upazila"));
    document.getElementById("present_upazila").value = "Savar";
    document.getElementById("present_union_muni").value = "Savar Municipality";
    document.getElementById("present_dist_ward").value = "Ward - 04";
    document.getElementById("present_dist_po").value = "Savar";
    document.getElementById("present_dist_pc").value = "1340";
    document.getElementById("present_dist_addr").value = "18/B College Road, Savar";

    const workingRadio = document.querySelector('input[name="dpiStatus"][value="working"]');
    workingRadio.checked = true;
    handleDpiStatusChange();
    document.getElementById("working_designation").value = "Chief Instructor";
    document.getElementById("working_technology").value = "70 - Mechanical Technology";
    document.getElementById("working_joining_month").value = "2014-07";
    handleDesignationAndDept("working");

    document.getElementById("associationSuggestions").value = "Regular technical seminars and mentorship for mechanical students.";
    const yesRadio = document.querySelector('input[name="showContactDetails"][value="yes"]');
    yesRadio.checked = true;
    handleContactVisibilityChange();
    document.getElementById("whatsappNumber").value = "01711223344";
    document.getElementById("facebookUrl").value = "https://facebook.com/rashedul.dpi";
    document.getElementById("linkedinUrl").value = "https://linkedin.com/in/rashedul-dpi";
    document.getElementById("publicEmail").value = "rashedul.dpi@gmail.com";
  }

  function formatAddressSummary(prefix) {
    const type = document.getElementById(`${prefix}AddressType`).value;
    if (!type) return "Not selected";
    if (type === "city") {
      const corp = document.getElementById(`${prefix}_city_corp`).value || "—";
      const ward = document.getElementById(`${prefix}_city_ward`).value || "—";
      const po = document.getElementById(`${prefix}_city_po`).value || "—";
      const pc = document.getElementById(`${prefix}_city_pc`).value || "—";
      const addr = document.getElementById(`${prefix}_city_addr`).value || "—";
      return `City Corp: ${corp} | ${ward} | PO: ${po} (${pc}) | ${addr}`;
    } else {
      const div = document.getElementById(`${prefix}_division`).value || "—";
      const dist = document.getElementById(`${prefix}_district`).value || "—";
      const upz = document.getElementById(`${prefix}_upazila`).value || "—";
      const unionMuni = document.getElementById(`${prefix}_union_muni`).value || "—";
      const ward = document.getElementById(`${prefix}_dist_ward`).value || "—";
      const addr = document.getElementById(`${prefix}_dist_addr`).value || "—";
      return `District: ${div} > ${dist} > ${upz} > ${unionMuni} (${ward}) | ${addr}`;
    }
  }

  function handleFormSubmit(e) {
    e.preventDefault();

    const fullNameEn = document.getElementById("fullNameEn").value.trim();
    const fullNameBn = document.getElementById("fullNameBn").value.trim();
    const gender = document.getElementById("gender").value;
    const bloodGroup = document.getElementById("bloodGroup").value;
    const contactNumber = document.getElementById("contactNumber").value.trim();
    const emailAddress = document.getElementById("emailAddress").value.trim();
    const statusRadio = document.querySelector('input[name="dpiStatus"]:checked');
    const statusVal = statusRadio ? statusRadio.value : "Not selected";

    let serviceDetails = "Not selected";
    if (statusVal === "working") {
      const desig = document.getElementById("working_designation").value;
      const otherDesig = document.getElementById("working_other_designation").value.trim();
      const finalDesig = desig === "Others" && otherDesig ? `${desig} (${otherDesig})` : desig || "—";
      const isPV = desig === "Principal" || desig === "Vice-Principal";
      const tech = isPV ? "N/A (Principal/Vice-Principal)" : (document.getElementById("working_technology").value || "—");
      const joinMonth = document.getElementById("working_joining_month").value || "—";
      serviceDetails = `Currently Working | Designation: ${finalDesig} | Tech: ${tech} | Joined: ${joinMonth}`;
    } else if (statusVal === "retired") {
      const desig = document.getElementById("retired_designation").value;
      const otherDesig = document.getElementById("retired_other_designation").value.trim();
      const finalDesig = desig === "Others" && otherDesig ? `${desig} (${otherDesig})` : desig || "—";
      const isPV = desig === "Principal" || desig === "Vice-Principal";
      const tech = isPV ? "N/A (Principal/Vice-Principal)" : (document.getElementById("retired_technology").value || "—");
      const jYear = document.getElementById("retired_joining_year").value || "—";
      const rYear = document.getElementById("retired_retirement_year").value || "—";
      serviceDetails = `Retired | Last Designation: ${finalDesig} | Tech: ${tech} | ${jYear} - ${rYear}`;
    } else if (statusVal === "transferred") {
      const desig = document.getElementById("transferred_designation").value;
      const otherDesig = document.getElementById("transferred_other_designation").value.trim();
      const finalDesig = desig === "Others" && otherDesig ? `${desig} (${otherDesig})` : desig || "—";
      const isPV = desig === "Principal" || desig === "Vice-Principal";
      const tech = isPV ? "N/A (Principal/Vice-Principal)" : (document.getElementById("transferred_technology").value || "—");
      const fYear = document.getElementById("transferred_from_year").value || "—";
      const tYear = document.getElementById("transferred_to_year").value || "—";
      const curStatus = document.getElementById("transferred_current_status").value || "—";
      let extraStatus = "";
      if (curStatus === "Working at another Govt./Private Institute") {
        const instName = document.getElementById("transferred_institute_name").value.trim() || "—";
        const instDesig = document.getElementById("transferred_institute_designation").value.trim() || "—";
        extraStatus = ` (${instName} — ${instDesig})`;
      } else if (curStatus === "Others") {
        const otherStat = document.getElementById("transferred_other_status").value.trim() || "—";
        extraStatus = ` (${otherStat})`;
      }
      serviceDetails = `Transferred | Last Designation: ${finalDesig} | Tech: ${tech} | Period: ${fYear}-${tYear} | Now: ${curStatus}${extraStatus}`;
    }

    const showContactChoice = document.querySelector('input[name="showContactDetails"]:checked');
    let publicContactSummary = "Not selected";
    if (showContactChoice && showContactChoice.value === "no") {
      publicContactSummary = "Private (Hidden)";
    } else if (showContactChoice && showContactChoice.value === "yes") {
      const wa = document.getElementById("whatsappNumber").value.trim();
      const fb = document.getElementById("facebookUrl").value.trim();
      const li = document.getElementById("linkedinUrl").value.trim();
      const em = document.getElementById("publicEmail").value.trim();
      const filled = [];
      if (wa) filled.push(`WhatsApp: ${wa}`);
      if (fb) filled.push(`Facebook: ${fb}`);
      if (li) filled.push(`LinkedIn: ${li}`);
      if (em) filled.push(`Email: ${em}`);
      publicContactSummary = filled.length ? filled.join(" | ") : "Yes (No details entered)";
    }

    const items = [
      ["Full Name (English)", fullNameEn || "—"],
      ["Full Name (বাংলায়)", fullNameBn || "—"],
      ["Gender & Blood Group", `${gender || "—"} | ${bloodGroup || "—"}`],
      ["Contact & Email", `${contactNumber || "—"} | ${emailAddress || "—"}`],
      ["Present Address", formatAddressSummary("present")],
      ["Permanent Address", document.getElementById("sameAddress").checked ? "Same as Present Address" : formatAddressSummary("permanent")],
      ["DPI Service Status", serviceDetails],
      ["Public Contact Details", publicContactSummary],
      ["Suggestions", document.getElementById("associationSuggestions").value.trim() || "—"]
    ];

    const summaryContent = document.getElementById("summaryContent");
    summaryContent.innerHTML = items
      .map(
        ([label, val]) =>
          `<div class="summary-item"><strong>${label}</strong><span>${val}</span></div>`
      )
      .join("");

    document.getElementById("summaryModal").classList.add("open");
  }

  document.addEventListener("DOMContentLoaded", function () {
    initAddressPrefix("present");
    initAddressPrefix("permanent");
    initServiceSection();
    initPhotoUpload();

    document.querySelectorAll(".address-type-btn").forEach((btn) => {
      btn.addEventListener("click", function () {
        setAddressType(this.dataset.prefix, this.dataset.type);
        if (this.dataset.prefix === "present" && document.getElementById("sameAddress").checked) {
          syncPermanentAddress();
        }
      });
    });

    document.getElementById("sameAddress").addEventListener("change", syncPermanentAddress);

    document.getElementById("presentAddressSection").addEventListener("input", function () {
      if (document.getElementById("sameAddress").checked) {
        syncPermanentAddress();
      }
    });

    document.querySelectorAll('input[name="showContactDetails"]').forEach((radio) => {
      radio.addEventListener("change", handleContactVisibilityChange);
    });

    document.getElementById("fillDemoBtn").addEventListener("click", fillDemoData);
    document.getElementById("teacherRegistrationForm").addEventListener("submit", handleFormSubmit);

    document.getElementById("closeModalBtn").addEventListener("click", function () {
      document.getElementById("summaryModal").classList.remove("open");
    });

    document.getElementById("summaryModal").addEventListener("click", function (e) {
      if (e.target === this) {
        this.classList.remove("open");
      }
    });
  });
})();
