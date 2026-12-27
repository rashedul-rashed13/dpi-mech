(function () {
  const CURRENT_YEAR = new Date().getFullYear();

  const ALL_CITY_CORPS = {
    "Dhaka North City Corporation": ["Adabor", "Badda", "Banani", "Bhashantek", "Bhatara", "Cantonment", "Dakshinkhan", "Darus Salam", "Gulshan", "Hatirjheel", "Kafrul", "Khilkhet", "Mirpur", "Mohammadpur", "Pallabi", "Rampura", "Rupnagar", "Shah Ali", "Sher-e-Bangla Nagar", "Tejgaon", "Tejgaon Industrial Area", "Turag", "Uttara East", "Uttara West", "Uttarkhan"],
    "Dhaka South City Corporation": ["Bangshal", "Chawkbazar", "Demra", "Dhanmondi", "Gendaria", "Hazaribagh", "Jatrabari", "Kadamtali", "Kalabagan", "Kamrangirchar", "Khilgaon", "Kotwali", "Lalbagh", "Motijheel", "Mugda", "New Market", "Paltan", "Ramna", "Sabujbagh", "Shahbagh", "Shahjahanpur", "Shyampur", "Sutrapur", "Wari"],
    "Chattogram City Corporation": ["Akbar Shah", "Bakalia", "Bandar", "Bayezid Bostami", "Chandgaon", "Chawkbazar", "Double Mooring", "EPZ", "Halishahar", "Karnaphuli", "Khulshi", "Kotwali", "Pahartali", "Panchlaish", "Patenga", "Sadarghat"],
    "Rajshahi City Corporation": ["Boalia", "Chandrima", "Damkura", "Kashiadanga", "Katakhali", "Mahishbathan", "Motihar", "Rajpara", "Shah Makhdum", "Sopura"],
    "Khulna City Corporation": ["Aranghata", "Daulatpur", "Harintana", "Khalishpur", "Khan Jahan Ali", "Khulna Sadar", "Labanchora", "Sonadanga"],
    "Sylhet City Corporation": ["Airport", "Jalalabad", "Kotwali", "Moglabazar", "Shah Paran", "South Surma"],
    "Barishal City Corporation": ["Airport", "Bandar", "Kawnia", "Kotwali"],
    "Rangpur City Corporation": ["Haragachh", "Hazirhat", "Kotwali", "Mahiganj", "Parshuram", "Tajhat"],
    "Narayanganj City Corporation": ["Bandar", "Fatullah", "Narayanganj Sadar", "Siddhirganj"],
    "Cumilla City Corporation": ["Cumilla Kotwali", "Cumilla Sadar South"],
    "Gazipur City Corporation": ["Basan", "Gachha", "Gazipur Sadar", "Kashimpur", "Konabari", "Pubail", "Tongi East", "Tongi West"],
    "Mymensingh City Corporation": ["Kotwali", "Mymensingh Sadar"],
    "Bogura City Corporation": ["Bogura Sadar", "Shahjahanpur", "Shibganj"]
  };

  const CITY_CORP_WARD_MAX = Object.fromEntries(Object.keys(ALL_CITY_CORPS).map((k) => [k, 99]));

  const BD_DIVISIONS_DISTRICTS = {
    Dhaka: ["Dhaka", "Faridpur", "Gazipur", "Gopalganj", "Kishoreganj", "Madaripur", "Manikganj", "Munshiganj", "Narayanganj", "Narsingdi", "Rajbari", "Shariatpur", "Tangail"],
    Chattogram: ["Bandarban", "Brahmanbaria", "Chandpur", "Chattogram", "Cumilla", "Cox's Bazar", "Feni", "Khagrachhari", "Lakshmipur", "Noakhali", "Rangamati"],
    Rajshahi: ["Bogura", "Chapainawabganj", "Joypurhat", "Naogaon", "Natore", "Pabna", "Rajshahi", "Sirajganj"],
    Khulna: ["Bagerhat", "Chuadanga", "Jashore", "Jhenaidah", "Khulna", "Kushtia", "Magura", "Meherpur", "Narail", "Satkhira"],
    Sylhet: ["Habiganj", "Moulvibazar", "Sunamganj", "Sylhet"],
    Barishal: ["Barguna", "Barishal", "Bhola", "Jhalokathi", "Patuakhali", "Pirojpur"],
    Rangpur: ["Dinajpur", "Gaibandha", "Kurigram", "Lalmonirhat", "Nilphamari", "Panchagarh", "Rangpur", "Thakurgaon"],
    Mymensingh: ["Jamalpur", "Mymensingh", "Netrokona", "Sherpur"]
  };

  const BD_UPAZILAS = {
    Dhaka: ["Dhamrai", "Dohar", "Keraniganj", "Nawabganj", "Savar"],
    Gazipur: ["Gazipur Sadar", "Kaliakair", "Kaliganj", "Kapasia", "Sreepur"],
    Rajshahi: ["Bagha", "Bagmara", "Charghat", "Durgapur", "Godagari", "Mohanpur", "Paba", "Puthia", "Tanore"],
    Chattogram: ["Anwara", "Banshkhali", "Boalkhali", "Chandanaish", "Fatikchhari", "Hathazari", "Karnaphuli", "Lohagara", "Mirsharai", "Patiya", "Rangunia", "Raozan", "Sandwip", "Satkania", "Sitakunda"],
    Sylhet: ["Balaganj", "Beanibazar", "Bishwanath", "Companiganj", "Dakshin Surma", "Fenchuganj", "Golapganj", "Gowainghat", "Jaintiapur", "Kanaighat", "Osmani Nagar", "Sylhet Sadar", "Zakiganj"]
  };

  const BD_UNIONS = {
    "Rajshahi|Bagmara": ["Abhayashwar", "Auliapara", "Basupara", "Bhawaniganj", "Jogipara", "Madhnagar"],
    "Rajshahi|Paba": ["Baragachhi", "Damkura", "Harian", "Naohata", "Parila"],
    "Dhaka|Savar": ["Aminbazar", "Ashulia", "Birulia", "Dhamsona", "Pathalia", "Shimulia"],
    "Chattogram|Hathazari": ["Burishchar", "Fatehpur", "Madarsha", "Mirzapur"],
    "Sylhet|Sylhet Sadar": ["Jalalabad", "Khadimnagar", "Moglabazar", "Tukerbazar"]
  };

  const BD_MUNICIPALITIES = {
    Dhaka: ["Dohar", "Dhamrai", "Savar"],
    Gazipur: ["Kaliakair", "Sreepur", "Kaliganj"],
    Rajshahi: ["Godagari", "Bagha", "Charghat", "Puthia", "Tanore"],
    Chattogram: ["Patiya", "Mirsharai", "Rangunia", "Banshkhali", "Sitakunda"],
    Sylhet: ["Golapganj", "Beanibazar", "Kanaighat", "Zakiganj"]
  };

  const DHAKA_POLY_DEPTS = ["71 - Power Technology", "72 - Refrigeration & Air-Conditioning (RAC) Technology", "62 - Automobile Technology"];
  const ALLIED_EXTRA_DEPTS = [...DHAKA_POLY_DEPTS, "92 - Mechatronics Technology"];
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  const addressState = { present: { mode: null }, permanent: { mode: null } };
  const searchableInstances = [];
  let latestEntries = [];
  let latestPhotoDataUrl = "";
  let toastTimer = null;

  function escapeHtml(str) {
    return String(str ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function showToast(message) {
    const toastBanner = document.getElementById("toastBanner");
    if (!toastBanner) return;
    toastBanner.textContent = message;
    toastBanner.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastBanner.hidden = true; }, 3200);
  }

  function getPrefixKey(prefix) { return prefix === "permanent" ? "perm" : "present"; }
  function buildWardOptions(maxWard) {
    let html = "";
    for (let i = 1; i <= maxWard; i += 1) html += `<option value="Ward ${i}">Ward ${i}</option>`;
    return html;
  }

  function populateSelectOptions(selectEl, items, placeholderText) {
    if (!selectEl) return;
    const list = Array.isArray(items) ? items : [];
    selectEl.innerHTML = `<option value="">${placeholderText || "Select..."}</option>`;
    list.forEach((item) => selectEl.add(new Option(item, item)));
    selectEl.value = "";
    if (selectEl._ssInstance) {
      selectEl._ssInstance.setDisabled(list.length === 0);
      selectEl._ssInstance.reset();
    } else {
      selectEl.disabled = list.length === 0;
    }
  }

  function createSearchableSelect(selectEl, customPlaceholder) {
    if (!selectEl) return null;
    if (selectEl._ssInstance) { selectEl._ssInstance.refresh(); return selectEl._ssInstance; }
    const placeholder = customPlaceholder || selectEl.dataset.placeholder || "Select...";
    selectEl.style.display = "none";

    const wrapper = document.createElement("div");
    wrapper.className = "ss-wrapper";
    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "ss-trigger";
    trigger.disabled = Boolean(selectEl.disabled);
    trigger.innerHTML = `<span class="ss-value is-placeholder">${escapeHtml(placeholder)}</span><svg class="ss-chevron" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 7.5L10 12.5L15 7.5"></path></svg>`;

    const panel = document.createElement("div");
    panel.className = "ss-panel";
    panel.innerHTML = `<div class="ss-search-wrap"><div class="ss-hint" hidden>If not in the list, select <strong>Others</strong> to enter manually.</div><input type="text" class="ss-search-input" placeholder="Search..." /></div><div class="ss-options"></div>`;

    wrapper.appendChild(trigger);
    wrapper.appendChild(panel);
    selectEl.parentNode.insertBefore(wrapper, selectEl.nextSibling);

    const valueEl = trigger.querySelector(".ss-value");
    const searchInput = panel.querySelector(".ss-search-input");
    const optionsContainer = panel.querySelector(".ss-options");
    const hintEl = panel.querySelector(".ss-hint");

    function updateTriggerText() {
      const val = selectEl.value;
      const opt = selectEl.options[selectEl.selectedIndex];
      if (val && val !== "__OTHERS_MANUAL__" && opt) {
        valueEl.textContent = opt.text;
        valueEl.classList.remove("is-placeholder");
      } else {
        valueEl.textContent = placeholder;
        valueEl.classList.add("is-placeholder");
      }
      hintEl.hidden = !((selectEl.id || "") === "universitySelect" || (selectEl.id || "").endsWith("Municipality"));
    }

    function renderOptions(q = "") {
      optionsContainer.innerHTML = "";
      const query = q.trim().toLowerCase();
      let matched = 0;
      Array.from(selectEl.options).forEach((opt) => {
        if (!opt.value || opt.value === "__OTHERS_MANUAL__") return;
        if (query && !opt.text.toLowerCase().includes(query)) return;
        matched += 1;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "ss-option" + (opt.value === selectEl.value ? " is-selected" : "");
        btn.textContent = opt.text;
        btn.addEventListener("click", (ev) => {
          ev.stopPropagation();
          if (selectEl._manualController) selectEl._manualController.setManualMode(false, false);
          selectEl.value = opt.value;
          selectEl.dispatchEvent(new Event("change", { bubbles: true }));
          updateTriggerText();
          wrapper.classList.remove("open");
        });
        optionsContainer.appendChild(btn);
      });
      if (matched === 0) optionsContainer.innerHTML = `<div class="ss-empty">No match found</div>`;
      if (selectEl.dataset.allowOthers === "true") {
        const othersBtn = document.createElement("button");
        othersBtn.type = "button";
        othersBtn.className = "ss-option ss-option-others";
        othersBtn.textContent = "Others (Manual Entry)";
        othersBtn.addEventListener("click", (ev) => {
          ev.stopPropagation();
          selectEl.value = "__OTHERS_MANUAL__";
          wrapper.classList.remove("open");
          selectEl.dispatchEvent(new Event("change", { bubbles: true }));
          updateTriggerText();
        });
        optionsContainer.appendChild(othersBtn);
      }
    }

    panel.addEventListener("click", (e) => e.stopPropagation());
    trigger.addEventListener("click", (e) => {
      e.stopPropagation();
      if (trigger.disabled) return;
      const willOpen = !wrapper.classList.contains("open");
      document.querySelectorAll(".ss-wrapper.open").forEach((w) => w.classList.remove("open"));
      if (willOpen) { wrapper.classList.add("open"); searchInput.value = ""; renderOptions(""); setTimeout(() => searchInput.focus(), 0); }
    });
    searchInput.addEventListener("input", () => renderOptions(searchInput.value));
    selectEl.addEventListener("change", updateTriggerText);

    const inst = {
      wrapper,
      trigger,
      setDisabled: (d) => { selectEl.disabled = Boolean(d); trigger.disabled = Boolean(d); if (d) wrapper.classList.remove("open"); },
      setValue: (v) => { selectEl.value = v || ""; updateTriggerText(); },
      refresh: () => { updateTriggerText(); renderOptions(searchInput.value); },
      reset: () => {
        selectEl.value = "";
        wrapper.hidden = false;
        wrapper.style.display = "";
        wrapper.classList.remove("open");
        if (selectEl._manualController) selectEl._manualController.setManualMode(false, false);
        updateTriggerText();
      }
    };
    selectEl._ssInstance = inst;
    searchableInstances.push(inst);
    updateTriggerText();
    return inst;
  }

  document.addEventListener("click", () => document.querySelectorAll(".ss-wrapper.open").forEach((w) => w.classList.remove("open")));

  function bindManualEntryToggle(selectEl, manualInputEl, placeholderText) {
    if (!selectEl || !manualInputEl) return null;
    const ssWrapper = selectEl._ssInstance ? selectEl._ssInstance.wrapper : null;
    const rowEl = document.createElement("div");
    rowEl.className = "manual-row";
    manualInputEl.parentNode.insertBefore(rowEl, manualInputEl);
    rowEl.appendChild(manualInputEl);
    const backBtn = document.createElement("button");
    backBtn.type = "button";
    backBtn.className = "manual-back-btn";
    backBtn.textContent = "← Back to List";
    rowEl.appendChild(backBtn);

    let active = false;
    function setManualMode(isManual, preserveValue) {
      active = Boolean(isManual);
      rowEl.hidden = !active;
      manualInputEl.hidden = !active;
      manualInputEl.disabled = !active;
      manualInputEl.style.display = active ? "block" : "none";
      if (ssWrapper) { ssWrapper.hidden = active; ssWrapper.style.display = active ? "none" : ""; }
      if (active) { manualInputEl.placeholder = placeholderText || "Enter manually"; if (!preserveValue) setTimeout(() => manualInputEl.focus(), 0); }
      else if (!preserveValue) manualInputEl.value = "";
    }
    setManualMode(false, false);
    backBtn.addEventListener("click", () => { if (selectEl._ssInstance) selectEl._ssInstance.reset(); else setManualMode(false, false); });
    selectEl.addEventListener("change", () => { if (selectEl.value === "__OTHERS_MANUAL__") setManualMode(true, false); });
    const ctrl = { inputEl: manualInputEl, setManualMode, isActive: () => active };
    selectEl._manualController = ctrl;
    return ctrl;
  }

  function resolveSelectOrManual(selectId, manualId) {
    const sel = document.getElementById(selectId);
    if (sel && sel._manualController && sel._manualController.isActive()) return (sel._manualController.inputEl.value || "").trim();
    const val = (sel?.value || "").trim();
    return val === "__OTHERS_MANUAL__" ? "" : val;
  }

  function initForm() {
    const dobDay = document.getElementById("dobDay");
    const dobMonth = document.getElementById("dobMonth");
    const dobYear = document.getElementById("dobYear");
    for (let d = 1; d <= 31; d += 1) dobDay.add(new Option(String(d), String(d)));
    MONTHS.forEach((m, i) => dobMonth.add(new Option(m, String(i + 1))));
    for (let y = CURRENT_YEAR - 14; y >= 1955; y -= 1) dobYear.add(new Option(String(y), String(y)));

    const diplomaSession = document.getElementById("diplomaSession");
    for (let y = CURRENT_YEAR; y >= 1954; y -= 1) {
      const label = `${y}-${String((y + 1) % 100).padStart(2, "0")}`;
      diplomaSession.add(new Option(label, label));
    }
    diplomaSession.add(new Option("Other", "Other"));

    ["diplomaPassingYear", "alliedPassingYear", "makeupPassingYear"].forEach((id) => {
      const sel = document.getElementById(id);
      for (let y = CURRENT_YEAR + 1; y >= 1955; y -= 1) sel.add(new Option(String(y), String(y)));
    });
    const higherStudyPassingYear = document.getElementById("higherStudyPassingYear");
    for (let y = CURRENT_YEAR; y >= 1960; y -= 1) higherStudyPassingYear.add(new Option(String(y), String(y)));

    document.querySelectorAll("select.searchable-target").forEach((sel) => createSearchableSelect(sel));
    bindManualEntryToggle(document.getElementById("universitySelect"), document.getElementById("universitySelectManual"), "Enter university manually");

    const photoInput = document.getElementById("photoInput");
    const photoPreviewImg = document.getElementById("photoPreviewImg");
    const photoPlaceholder = document.getElementById("photoPlaceholder");
    const fileNameLabel = document.getElementById("fileNameLabel");
    const removePhotoBtn = document.getElementById("removePhotoBtn");
    photoInput.addEventListener("change", () => {
      const file = photoInput.files && photoInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        photoPreviewImg.src = ev.target.result;
        photoPreviewImg.hidden = false;
        photoPlaceholder.hidden = true;
        fileNameLabel.textContent = file.name;
        removePhotoBtn.hidden = false;
      };
      reader.readAsDataURL(file);
    });
    removePhotoBtn.addEventListener("click", () => {
      photoInput.value = ""; photoPreviewImg.src = ""; photoPreviewImg.hidden = true; photoPlaceholder.hidden = false; fileNameLabel.textContent = "No file chosen"; removePhotoBtn.hidden = true;
    });

    function renderAddressForm(prefix, mode) {
      const key = getPrefixKey(prefix);
      const box = document.getElementById(`${prefix}AddressDynamic`);
      addressState[prefix].mode = mode;
      box.hidden = false;
      if (mode === "city") {
        box.innerHTML = `<div class="city-stack"><div class="field"><label for="${key}CityCorp">City Corporation <span class="req">*</span></label><select id="${key}CityCorp" class="searchable-target" data-placeholder="Select City Corporation" data-allow-others="true"><option value="">Select City Corporation</option>${Object.keys(ALL_CITY_CORPS).map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("")}</select></div><div class="field"><label for="${key}CityCorpThana">Thana <span class="req">*</span></label><select id="${key}CityCorpThana" class="searchable-target" data-placeholder="Select Thana" data-allow-others="true" disabled><option value="">Select Thana</option></select></div><div class="field"><label for="${key}Ward">Ward <span class="req">*</span></label><select id="${key}Ward" class="searchable-target" data-placeholder="Select Ward" data-allow-others="true"><option value="">Select Ward</option>${buildWardOptions(99)}</select></div><div class="field"><label for="${key}PostOffice">Post Office <span class="req">*</span></label><input type="text" id="${key}PostOffice" /></div><div class="field"><label for="${key}PostCode">Post Code <span class="req">*</span></label><input type="text" id="${key}PostCode" /></div><div class="field"><label for="${key}Details">Address <span class="req">*</span></label><input type="text" id="${key}Details" /></div></div>`;
        const c = document.getElementById(`${key}CityCorp`), t = document.getElementById(`${key}CityCorpThana`), w = document.getElementById(`${key}Ward`);
        createSearchableSelect(c); createSearchableSelect(t); createSearchableSelect(w);
        c.addEventListener("change", () => {
          populateSelectOptions(t, ALL_CITY_CORPS[c.value] || [], "Select Thana");
          populateSelectOptions(w, Array.from({ length: CITY_CORP_WARD_MAX[c.value] || 99 }, (_, i) => `Ward ${i + 1}`), "Select Ward");
        });
      } else {
        box.innerHTML = `<div class="grid-2"><div class="field"><label for="${key}Division">Division <span class="req">*</span></label><select id="${key}Division" class="searchable-target" data-placeholder="Select Division"><option value="">Select Division</option>${Object.keys(BD_DIVISIONS_DISTRICTS).map((d) => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join("")}</select></div><div class="field"><label for="${key}District">District <span class="req">*</span></label><select id="${key}District" class="searchable-target" data-placeholder="Select District" disabled><option value="">Select District</option></select></div></div><div class="field"><label for="${key}Details">Address <span class="req">*</span></label><input type="text" id="${key}Details" /></div>`;
        const divSel = document.getElementById(`${key}Division`), distSel = document.getElementById(`${key}District`);
        createSearchableSelect(divSel); createSearchableSelect(distSel);
        divSel.addEventListener("change", () => populateSelectOptions(distSel, BD_DIVISIONS_DISTRICTS[divSel.value] || [], "Select District"));
      }
    }

    document.querySelectorAll(".pill-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.target;
        document.querySelectorAll(`#${target}Pills .pill-btn`).forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderAddressForm(target, btn.dataset.type);
      });
    });

    const examDiploma = document.getElementById("examDiploma"), examAllied = document.getElementById("examAllied");
    examDiploma.addEventListener("change", () => { document.getElementById("diplomaSection").hidden = !examDiploma.checked; });
    examAllied.addEventListener("change", () => { document.getElementById("alliedSection").hidden = !examAllied.checked; });

    const statusChecks = document.querySelectorAll(".status-check");
    function syncCurrentStatus() {
      const s = Array.from(statusChecks).filter((c) => c.checked).map((c) => c.value);
      document.getElementById("employmentBox").hidden = !s.includes("Employment / Job");
      document.getElementById("higherStudyBox").hidden = !s.includes("Higher Study");
      document.getElementById("businessBox").hidden = !s.includes("Business / Entrepreneurship");
      document.getElementById("seekingBox").hidden = !s.includes("Seeking Opportunity");
    }
    statusChecks.forEach((c) => c.addEventListener("change", syncCurrentStatus));

    document.getElementById("higherStudyGraduate").addEventListener("change", (e) => {
      document.getElementById("higherStudyPassingYearWrap").hidden = !e.target.checked;
    });
    document.getElementById("jobSector").addEventListener("change", (e) => {
      document.getElementById("govJobFields").hidden = e.target.value !== "Government Service";
      document.getElementById("privateJobFields").hidden = e.target.value !== "Private";
    });
    document.querySelectorAll('input[name="showContact"]').forEach((r) => {
      r.addEventListener("change", () => { document.getElementById("contactDisplayFields").hidden = r.value !== "yes"; });
    });

    function collectEntries() {
      const out = [];
      const add = (label, value) => { const v = String(value ?? "").trim(); if (v) out.push({ label, value: v }); };
      add("Name (as per Certificate)", document.getElementById("fullName").value);
      add("Father Name", document.getElementById("fatherName").value);
      add("Mother Name", document.getElementById("motherName").value);
      add("NID/BRC Number", document.getElementById("nidBrcNumber").value);
      add("Date of Birth", [dobDay.value, dobMonth.options[dobMonth.selectedIndex]?.text, dobYear.value].filter(Boolean).join(" - "));
      add("Gender", document.getElementById("gender").value);
      add("Blood Group", document.getElementById("bloodGroup").value);
      add("Contact Number", document.getElementById("contactNumber").value);
      add("Email", document.getElementById("emailAddress").value);
      add("Emergency Contact", document.getElementById("emergencyContact").value);
      add("Emergency Relationship", document.getElementById("emergencyRelationship").value);
      add("Suggestions", document.getElementById("suggestions").value);
      return out;
    }

    function renderRows(entries, photoUrl) {
      const photoRow = photoUrl ? `<div class="preview-item"><strong>Photo</strong><span><img src="${escapeHtml(photoUrl)}" alt="Applicant Photo" class="preview-photo-thumb" /></span></div>` : "";
      return photoRow + entries.map((e) => `<div class="preview-item"><strong>${escapeHtml(e.label)}</strong><span>${escapeHtml(e.value)}</span></div>`).join("");
    }

    const previewModal = document.getElementById("previewModal");
    document.getElementById("membershipForm").addEventListener("submit", (e) => {
      e.preventDefault();
      if (!document.getElementById("fullName").value.trim() || !document.getElementById("suggestions").value.trim()) {
        showToast("Please complete required fields.");
        return;
      }
      latestEntries = collectEntries();
      latestPhotoDataUrl = !photoPreviewImg.hidden && photoPreviewImg.src ? photoPreviewImg.src : "";
      document.getElementById("previewContent").innerHTML = renderRows(latestEntries, latestPhotoDataUrl);
      previewModal.hidden = false;
    });

    document.getElementById("closeModalBtn").onclick = () => { previewModal.hidden = true; };
    document.getElementById("backToEditBtn").onclick = () => { previewModal.hidden = true; };
    document.getElementById("confirmBtn").onclick = () => {
      previewModal.hidden = true;
      document.getElementById("submittedSummaryBody").innerHTML = renderRows(latestEntries, latestPhotoDataUrl);
      document.getElementById("formWorkspace").hidden = true;
      document.getElementById("submittedSummaryView").hidden = false;
      showToast("Registration confirmed successfully.");
    };
    document.getElementById("registerAnotherBtn").onclick = () => {
      document.getElementById("membershipForm").reset();
      searchableInstances.forEach((s) => s.reset());
      document.getElementById("submittedSummaryView").hidden = true;
      document.getElementById("formWorkspace").hidden = false;
    };
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initForm);
  else initForm();
})();
