document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  // =========================================
  // 1. CONFIGURATION & HELPERS
  // =========================================

  const db = window.supabaseClient;
  const $ = id => document.getElementById(id);
  const form = $("registrationForm");

  if (!form) {
    console.error("registrationForm পাওয়া যায়নি।");
    return;
  }

  if (!db) {
    showMessage("Supabase সংযোগ পাওয়া যায়নি। পেজের script load order পরীক্ষা করো।", "error");
    return;
  }

  let currentUser = null;
  let geoData = [];

  function showMessage(message, type = "info") {
    let box = $("formMessage");

    if (!box) {
      box = document.createElement("div");
      box.id = "formMessage";
      box.setAttribute("role", "alert");
      form.prepend(box);
    }

    box.textContent = message;
    box.style.cssText = `
      display:block;
      padding:13px 15px;
      margin:12px 0;
      border-radius:8px;
      font-size:14px;
      line-height:1.6;
      background:${type === "error" ? "#fde8e8" : type === "success" ? "#e5f6eb" : "#e8f1ff"};
      color:${type === "error" ? "#a11" : type === "success" ? "#176b35" : "#174b83"};
      border:1px solid ${type === "error" ? "#e9b5b5" : type === "success" ? "#a9d9b8" : "#b7cfee"};
    `;

    box.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function value(name) {
    const el = form.elements.namedItem(name);
    return el ? String(el.value || "").trim() : "";
  }

  function selectedText(id) {
    const el = $(id);
    if (!el || el.selectedIndex < 0) return "";
    return el.options[el.selectedIndex].text.trim();
  }

  function setOptions(select, items, placeholder = "Select") {
    if (!select) return;

    const previous = select.value;
    select.innerHTML = "";

    const first = document.createElement("option");
    first.value = "";
    first.textContent = placeholder;
    select.appendChild(first);

    items.forEach(item => {
      const option = document.createElement("option");
      option.value = item.value;
      option.textContent = item.label;
      select.appendChild(option);
    });

    if (previous && [...select.options].some(o => o.value === previous)) {
      select.value = previous;
    }
  }

  function toggle(id, visible) {
    const el = $(id);
    if (el) el.style.display = visible ? "" : "none";
  }

  function setRequired(container, required) {
    const el = $(container);
    if (!el) return;

    el.querySelectorAll("input, select, textarea").forEach(input => {
      input.required = required;
      input.disabled = !required;
    });
  }

  function getName(item) {
    if (typeof item === "string") return item;

    return item?.name ||
      item?.en_name ||
      item?.division ||
      item?.district ||
      item?.upazila ||
      item?.union ||
      item?.pourashava ||
      item?.municipality ||
      item?.city ||
      item?.title ||
      "";
  }

  function getArray(obj, keys) {
    if (!obj || typeof obj !== "object") return [];

    for (const key of keys) {
      if (Array.isArray(obj[key])) return obj[key];
    }

    return [];
  }

  // =========================================
  // 2. DATE DROPDOWNS
  // =========================================

  function initializeDates() {
    const day = $("dobDay");
    const month = $("dobMonth");
    const year = $("dobYear");

    if (day) {
      setOptions(day, Array.from({ length: 31 }, (_, i) => ({
        value: String(i + 1).padStart(2, "0"),
        label: String(i + 1).padStart(2, "0")
      })), "Day");
    }

    if (month) {
      const months = [
        "January", "February", "March", "April",
        "May", "June", "July", "August",
        "September", "October", "November", "December"
      ];

      setOptions(month, months.map((m, i) => ({
        value: String(i + 1).padStart(2, "0"),
        label: m
      })), "Month");
    }

    if (year) {
      const currentYear = new Date().getFullYear();

      setOptions(year, Array.from(
        { length: currentYear - 1929 },
        (_, i) => ({
          value: String(currentYear - i),
          label: String(currentYear - i)
        })
      ), "Year");
    }
  }

  // =========================================
  // 3. BANGLADESH LOCATION DROPDOWNS
  // =========================================

  const geoUrl =
    "https://iqbalhasandev.github.io/bangladesh-geo-json/bangladesh-geo.json";

  function normalizeItems(items) {
    return items
      .map(item => ({
        value: getName(item),
        label: getName(item),
        original: item
      }))
      .filter(item => item.value);
  }

  function initializeGeoDropdowns() {
    const divisionSelects = [
      $("presentDivision"),
      $("permanentDivision")
    ];

    const cityNames = [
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

    ["presentCity", "permanentCity"].forEach(id => {
      const select = $(id);
      if (select) {
        setOptions(select, cityNames.map(name => ({
          value: name,
          label: name
        })), "Select City Corporation");
      }
    });

    ["presentCityWard", "permanentCityWard"].forEach(id => {
      const select = $(id);
      if (select) {
        setOptions(select, Array.from({ length: 99 }, (_, i) => {
          const ward = String(i + 1).padStart(2, "0");
          return { value: ward, label: `Ward ${ward}` };
        }).concat([{ value: "Others", label: "Others" }]), "Select Ward");
      }
    });

    ["presentMunicipalityWard", "permanentMunicipalityWard"].forEach(id => {
      const select = $(id);
      if (select) {
        setOptions(select, Array.from({ length: 15 }, (_, i) => {
          const ward = String(i + 1).padStart(2, "0");
          return { value: ward, label: `Ward ${ward}` };
        }).concat([{ value: "Others", label: "Others" }]), "Select Ward");
      }
    });

    fetch(geoUrl)
      .then(response => {
        if (!response.ok) throw new Error("Location data load failed");
        return response.json();
      })
      .then(json => {
        const root = json?.data || json;
        geoData = Array.isArray(root)
          ? root
          : getArray(root, ["divisions", "division", "data"]);

        if (!geoData.length && Array.isArray(json?.divisions)) {
          geoData = json.divisions;
        }

        const divisions = normalizeItems(geoData);

        divisionSelects.forEach(select => {
          if (select) setOptions(select, divisions, "Select Division");
        });

        bindGeoEvents("present");
        bindGeoEvents("permanent");
      })
      .catch(error => {
        console.error("Geo data error:", error);
        showMessage(
          "জেলা-উপজেলার তালিকা লোড করা যায়নি। ইন্টারনেট সংযোগ পরীক্ষা করে পেজ রিফ্রেশ করো।",
          "error"
        );
      });
  }

  function findDivision(name) {
    return geoData.find(item => getName(item) === name);
  }

  function findDistrict(division, name) {
    const districts = getArray(division, ["districts", "zillas", "district"]);
    return districts.find(item => getName(item) === name);
  }

  function bindGeoEvents(prefix) {
    const division = $(`${prefix}Division`);
    const district = $(`${prefix}District`);
    const upazila = $(`${prefix}Upazila`);
    const union = $(`${prefix}UnionMunicipality`);

    if (division) {
      division.addEventListener("change", () => {
        const selected = findDivision(division.value);
        const districts = normalizeItems(
          getArray(selected, ["districts", "zillas", "district"])
        );

        setOptions(district, districts, "Select District");
        setOptions(upazila, [], "Select Upazila");
        setOptions(union, [], "Select Union / Municipality");
      });
    }

    if (district) {
      district.addEventListener("change", () => {
        const selectedDivision = findDivision(division?.value);
        const selectedDistrict = findDistrict(selectedDivision, district.value);

        const upazilas = normalizeItems(
          getArray(selectedDistrict, ["upazilas", "upazilla", "thanas"])
        );

        setOptions(upazila, upazilas, "Select Upazila");
        setOptions(union, [], "Select Union / Municipality");
      });
    }

    if (upazila) {
      upazila.addEventListener("change", () => {
        const selectedDivision = findDivision(division?.value);
        const selectedDistrict = findDistrict(selectedDivision, district?.value);

        const upazilaItems = getArray(
          selectedDistrict,
          ["upazilas", "upazilla", "thanas"]
        );

        const selectedUpazila = upazilaItems.find(
          item => getName(item) === upazila.value
        );

        const unions = getArray(
          selectedUpazila,
          ["unions", "union", "pourashavas", "municipalities"]
        );

        setOptions(union, normalizeItems(unions), "Select Union / Municipality");
      });
    }
  }

  // =========================================
  // 4. ADDRESS TYPE & SAME ADDRESS
  // =========================================

  function updateAddressType(prefix) {
    const type = $(`${prefix}AddressType`)?.value;

    toggle(`${prefix}CityFields`, type === "city");
    toggle(`${prefix}DistrictFields`, type === "district");

    // Support the class wrappers used in the supplied HTML.
    const root = form.querySelector(
      `[name="${prefix}AddressType"]`
    )?.closest(".form-section") || form;

    root.querySelectorAll(".city-field").forEach(el => {
      el.style.display = type === "city" ? "" : "none";
    });

    root.querySelectorAll(".district-field").forEach(el => {
      el.style.display = type === "district" ? "" : "none";
    });
  }

  ["present", "permanent"].forEach(prefix => {
    const type = $(`${prefix}AddressType`);
    if (type) {
      type.addEventListener("change", () => updateAddressType(prefix));
      updateAddressType(prefix);
    }
  });

  function copyPresentToPermanent() {
    const names = [
      "AddressType", "City", "CityWard", "CityWardOther",
      "Division", "District", "Upazila", "UnionMunicipality",
      "MunicipalityWard", "MunicipalityWardOther",
      "PostOffice", "PostCode", "Address"
    ];

    names.forEach(suffix => {
      const source = $(`present${suffix}`);
      const target = $(`permanent${suffix}`);

      if (source && target) {
        target.value = source.value;
        target.dispatchEvent(new Event("change", { bubbles: true }));
      }
    });

    updateAddressType("permanent");
  }

  const sameAddress = $("sameAddress");
  if (sameAddress) {
    sameAddress.addEventListener("change", () => {
      const checked = sameAddress.checked;
      toggle("permanentAddressFields", !checked);

      if (checked) copyPresentToPermanent();
    });
  }

  // =========================================
  // 5. CONDITIONAL FORM SECTIONS
  // =========================================

  function bindCheckbox(checkId, sectionId) {
    const checkbox = $(checkId);
    if (!checkbox) return;

    const update = () => {
      const visible = checkbox.checked;
      toggle(sectionId, visible);
      setRequired(sectionId, visible);
    };

    checkbox.addEventListener("change", update);
    update();
  }

  bindCheckbox("diplomaCheck", "diplomaFields");
  bindCheckbox("alliedCheck", "alliedFields");
  bindCheckbox("higherStudiesCheck", "higherStudiesFields");
  bindCheckbox("jobCheck", "jobFields");
  bindCheckbox("businessCheck", "businessFields");
  bindCheckbox("otherStatusCheck", "otherStatusFields");

  const diplomaDepartment = $("diplomaDepartment");
  if (diplomaDepartment) {
    diplomaDepartment.addEventListener("change", () => {
      const warning = $("departmentWarning");
      const allowed = diplomaDepartment.value === "70";

      if (warning) warning.style.display =
        diplomaDepartment.value && !allowed ? "block" : "none";
    });
  }

  // =========================================
  // 6. OTHER / WARD FIELDS
  // =========================================

  [
    ["presentCityWard", "presentCityWardOther"],
    ["permanentCityWard", "permanentCityWardOther"],
    ["presentMunicipalityWard", "presentMunicipalityWardOther"],
    ["permanentMunicipalityWard", "permanentMunicipalityWardOther"]
  ].forEach(([selectId, otherId]) => {
    const select = $(selectId);
    const other = $(otherId);

    if (!select || !other) return;

    const update = () => {
      const visible = select.value === "Others";
      toggle(otherId, visible);
      other.required = visible;
    };

    select.addEventListener("change", update);
    update();
  });

  // =========================================
  // 7. CONTACT VISIBILITY
  // =========================================

  function updateSocialFields() {
    const selected = form.querySelector(
      'input[name="contactVisibility"]:checked'
    );

    const visible = selected?.value === "yes";
    toggle("socialFields", visible);
  }

  form.querySelectorAll('input[name="contactVisibility"]').forEach(radio => {
    radio.addEventListener("change", updateSocialFields);
  });

  updateSocialFields();

  // =========================================
  // 8. ADDRESS TEXT
  // =========================================

  function addressText(prefix) {
    const type = value(`${prefix}AddressType`);
    const parts = [];

    if (type === "city") {
      parts.push(value(`${prefix}City`));
      parts.push(value(`${prefix}CityWard`));
      parts.push(value(`${prefix}CityWardOther`));
    } else {
      parts.push(value(`${prefix}Division`));
      parts.push(value(`${prefix}District`));
      parts.push(value(`${prefix}Upazila`));
      parts.push(value(`${prefix}UnionMunicipality`));
      parts.push(value(`${prefix}MunicipalityWard`));
      parts.push(value(`${prefix}MunicipalityWardOther`));
    }

    parts.push(value(`${prefix}PostOffice`));
    parts.push(value(`${prefix}PostCode`));
    parts.push(value(`${prefix}Address`));

    return parts.filter(Boolean).join(", ");
  }

  // =========================================
  // 9. COLLECT ALL FORM DATA
  // =========================================

  function collectProfileData() {
    const data = {};
    const fd = new FormData(form);

    for (const [key, raw] of fd.entries()) {
      if (raw instanceof File) continue;

      // Never store passwords in the alumni table.
      if (/password/i.test(key)) continue;

      if (Object.prototype.hasOwnProperty.call(data, key)) {
        if (!Array.isArray(data[key])) data[key] = [data[key]];
        data[key].push(String(raw).trim());
      } else {
        data[key] = String(raw).trim();
      }
    }

    data.date_of_birth = [
      value("dobYear"),
      value("dobMonth"),
      value("dobDay")
    ].every(Boolean)
      ? `${value("dobYear")}-${value("dobMonth")}-${value("dobDay")}`
      : null;

    data.present_address_text = addressText("present");

    data.permanent_address_text = sameAddress?.checked
      ? addressText("present")
      : addressText("permanent");

    data.contact_visibility =
      form.querySelector('input[name="contactVisibility"]:checked')?.value || "no";

    return data;
  }

  // =========================================
  // 10. PHOTO UPLOAD THROUGH EDGE FUNCTION
  // =========================================

  async function uploadPhoto(file) {
    const body = new FormData();
    body.append("file", file);

    const { data, error } = await db.functions.invoke(
      "upload-alumni-photo",
      { body }
    );

    if (error) throw error;

    if (!data?.success || !data?.image_url) {
      throw new Error(data?.message || "ছবি আপলোড করা যায়নি।");
    }

    return data.image_url;
  }

  // =========================================
  // 11. SUBMIT PROFILE TO SUPABASE
  // =========================================

  async function saveProfile(event) {
    event.preventDefault();

    const submitButton = form.querySelector(
      'button[type="submit"], input[type="submit"], .submit-btn'
    );

    if (!form.reportValidity()) return;

    if (diplomaDepartment &&
        $("diplomaCheck")?.checked &&
        diplomaDepartment.value !== "70") {
      showMessage("Diploma Department হিসেবে শুধু 70 - Mechanical Technology গ্রহণযোগ্য।", "error");
      diplomaDepartment.focus();
      return;
    }

    const photoInput = form.querySelector('input[name="photo"]');
    const photo = photoInput?.files?.[0];

    if (!photo) {
      showMessage("প্রোফাইল ছবি নির্বাচন করো।", "error");
      photoInput?.focus();
      return;
    }

    if (!["image/jpeg", "image/png", "image/webp"].includes(photo.type)) {
      showMessage("শুধু JPG, PNG অথবা WEBP ছবি আপলোড করা যাবে।", "error");
      return;
    }

    if (photo.size > 2 * 1024 * 1024) {
      showMessage("ছবির সাইজ সর্বোচ্চ 2MB হতে পারবে।", "error");
      return;
    }

    if (!$("diplomaCheck")?.checked && !$("alliedCheck")?.checked) {
      showMessage("Diploma অথবা Allied Group-এর অন্তত একটি নির্বাচন করো।", "error");
      return;
    }

    try {
      if (submitButton) {
        submitButton.disabled = true;
        submitButton.dataset.oldText =
          submitButton.textContent || submitButton.value || "";
        if (submitButton.tagName === "INPUT") {
          submitButton.value = "Submitting...";
        } else {
          submitButton.textContent = "Submitting...";
        }
      }

      showMessage("তোমার তথ্য Supabase-এ সংরক্ষণ করা হচ্ছে...", "info");

      // Confirm active login.
      const { data: authData, error: authError } = await db.auth.getUser();

      if (authError || !authData?.user) {
        throw new Error("প্রথমে তোমার Alumni Login দিয়ে লগইন করো।");
      }

      currentUser = authData.user;

      // Find the alumni row created by the administrator.
      const { data: alumniRow, error: rowError } = await db
        .from("alumni")
        .select("id,user_id")
        .eq("user_id", currentUser.id)
        .maybeSingle();

      if (rowError) throw rowError;

      if (!alumniRow) {
        throw new Error(
          "তোমার Alumni record পাওয়া যায়নি। Admin-কে তোমার Auth account-এর সঙ্গে Alumni record link করতে বলো।"
        );
      }

      const profileData = collectProfileData();

      const updateData = {
        full_name: value("fullName"),
        email: currentUser.email || value("email"),
        phone: value("phone"),
        father_name: value("fatherName") || null,
        mother_name: value("motherName") || null,
        date_of_birth: profileData.date_of_birth,
        blood_group: value("bloodGroup") || null,
        present_address: profileData.present_address_text,
        permanent_address: profileData.permanent_address_text,
        profile_data: profileData
      };

      // Save profile information first.
      const { error: saveError } = await db
        .from("alumni")
        .update(updateData)
        .eq("user_id", currentUser.id);

      if (saveError) throw saveError;

      showMessage("তথ্য সংরক্ষিত হয়েছে। এখন ছবি আপলোড হচ্ছে...", "info");

      // Upload image securely through the deployed Edge Function.
      const imageUrl = await uploadPhoto(photo);

      // Mark profile complete only after successful photo upload.
      const { error: finishError } = await db
        .from("alumni")
        .update({
          profile_image_url: imageUrl,
          profile_completed: true
        })
        .eq("user_id", currentUser.id);

      if (finishError) throw finishError;

      showMessage(
        "অভিনন্দন! তোমার Alumni Profile সফলভাবে Submit হয়েছে।",
        "success"
      );

      form.querySelectorAll("input, select, textarea, button").forEach(el => {
        el.disabled = true;
      });

    } catch (error) {
      console.error("Profile submission error:", error);

      showMessage(
        error.message ||
        "Submit করা যায়নি। Supabase configuration ও database policy পরীক্ষা করো।",
        "error"
      );

      if (submitButton) submitButton.disabled = false;

    } finally {
      if (submitButton && !submitButton.disabled) {
        const oldText = submitButton.dataset.oldText || "Submit";
        if (submitButton.tagName === "INPUT") {
          submitButton.value = oldText;
        } else {
          submitButton.textContent = oldText;
        }
      }
    }
  }

  // =========================================
  // 12. INITIALIZE
  // =========================================

  initializeDates();
  initializeGeoDropdowns();

  form.addEventListener("submit", saveProfile);

  // Restore permanent address fields when page loads.
  if (sameAddress?.checked) {
    toggle("permanentAddressFields", false);
  }

  // Check whether the user is logged in.
  db.auth.getUser().then(({ data, error }) => {
    if (error || !data?.user) {
      showMessage(
        "প্রোফাইল Submit করার আগে Alumni Login করতে হবে।",
        "error"
      );
      return;
    }

    currentUser = data.user;

    const emailInput = $("email");
    if (emailInput && !emailInput.value) {
      emailInput.value = currentUser.email || "";
    }
  });
});
