document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  const db = window.supabaseClient;
  const form = document.getElementById("registrationForm");
  const $ = id => document.getElementById(id);

  if (!form) {
    console.error("registrationForm not found.");
    return;
  }

  if (!db) {
    alert("Supabase connection failed. Check script loading order.");
    return;
  }

  let currentUser = null;
  let submitting = false;

  // -----------------------------------------
  // MESSAGE
  // -----------------------------------------

  function message(text, type = "info") {
    let box = $("formMessage");

    if (!box) {
      box = document.createElement("div");
      box.id = "formMessage";
      box.setAttribute("role", "alert");
      form.prepend(box);
    }

    const colors = {
      error: ["#fde8e8", "#a11"],
      success: ["#e5f6eb", "#176b35"],
      info: ["#e8f1ff", "#174b83"]
    };

    const color = colors[type] || colors.info;

    box.textContent = text;
    box.style.cssText =
      `display:block;padding:13px;margin:12px 0;border-radius:8px;` +
      `background:${color[0]};color:${color[1]};line-height:1.6;`;

    box.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function val(name) {
    const element = form.elements.namedItem(name);
    return element ? String(element.value || "").trim() : "";
  }

  function checked(name) {
    const element = form.querySelector(
      `[name="${name}"]:checked`
    );
    return element ? element.value : "";
  }

  function selectedText(id) {
    const element = $(id);
    if (!element || element.selectedIndex < 0) return "";

    return element.options[element.selectedIndex].text.trim();
  }

  // -----------------------------------------
  // DATE DROPDOWNS
  // -----------------------------------------

  function setOptions(select, items, placeholder) {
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

    if ([...select.options].some(o => o.value === previous)) {
      select.value = previous;
    }
  }

  function initializeDates() {
    setOptions(
      $("dobDay"),
      Array.from({ length: 31 }, (_, i) => {
        const n = String(i + 1).padStart(2, "0");
        return { value: n, label: n };
      }),
      "Day"
    );

    const months = [
      "January", "February", "March", "April",
      "May", "June", "July", "August",
      "September", "October", "November", "December"
    ];

    setOptions(
      $("dobMonth"),
      months.map((name, i) => ({
        value: String(i + 1).padStart(2, "0"),
        label: name
      })),
      "Month"
    );

    const year = new Date().getFullYear();

    setOptions(
      $("dobYear"),
      Array.from({ length: year - 1929 }, (_, i) => ({
        value: String(year - i),
        label: String(year - i)
      })),
      "Year"
    );
  }

  // -----------------------------------------
  // CONDITIONAL SECTIONS
  // -----------------------------------------

  function showSection(id, visible) {
    const element = $(id);
    if (!element) return;

    element.style.display = visible ? "" : "none";

    element.querySelectorAll("input,select,textarea").forEach(input => {
      input.disabled = !visible;
    });
  }

  function bindSection(checkId, sectionId) {
    const checkbox = $(checkId);
    if (!checkbox) return;

    const update = () => {
      showSection(sectionId, checkbox.checked);
    };

    checkbox.addEventListener("change", update);
    update();
  }

  bindSection("diplomaCheck", "diplomaFields");
  bindSection("alliedCheck", "alliedFields");
  bindSection("higherStudiesCheck", "higherStudiesFields");
  bindSection("jobCheck", "jobFields");
  bindSection("businessCheck", "businessFields");
  bindSection("otherStatusCheck", "otherStatusFields");

  // -----------------------------------------
  // CONTACT VISIBILITY
  // -----------------------------------------

  function updateSocialFields() {
    const visible = checked("contactVisibility") === "yes";
    showSection("socialFields", visible);
  }

  form.querySelectorAll('[name="contactVisibility"]').forEach(el => {
    el.addEventListener("change", updateSocialFields);
  });

  updateSocialFields();

  // -----------------------------------------
  // ADDRESS TYPE
  // -----------------------------------------

  function updateAddress(prefix) {
    const type = val(`${prefix}AddressType`);

    const section = form.querySelector(
      `[name="${prefix}AddressType"]`
    )?.closest(".form-section");

    if (!section) return;

    section.querySelectorAll(".city-field").forEach(el => {
      el.style.display = type === "city" ? "" : "none";
    });

    section.querySelectorAll(".district-field").forEach(el => {
      el.style.display = type === "district" ? "" : "none";
    });
  }

  ["present", "permanent"].forEach(prefix => {
    const select = $(`${prefix}AddressType`);

    if (select) {
      select.addEventListener("change", () => updateAddress(prefix));
      updateAddress(prefix);
    }
  });

  // -----------------------------------------
  // SAME ADDRESS
  // -----------------------------------------

  const sameAddress = $("sameAddress");

  function copyAddress() {
    const fields = [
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

    fields.forEach(suffix => {
      const source = $(`present${suffix}`);
      const target = $(`permanent${suffix}`);

      if (source && target) {
        target.value = source.value;
        target.dispatchEvent(new Event("change", { bubbles: true }));
      }
    });

    updateAddress("permanent");
  }

  if (sameAddress) {
    sameAddress.addEventListener("change", () => {
      const wrapper = $("permanentAddressFields");

      if (wrapper) {
        wrapper.style.display = sameAddress.checked ? "none" : "";
      }

      if (sameAddress.checked) copyAddress();
    });

    if (sameAddress.checked) {
      const wrapper = $("permanentAddressFields");
      if (wrapper) wrapper.style.display = "none";
    }
  }

  // Keep copied address synchronized if the user edits present address.
  [
    "presentAddressType", "presentCity", "presentCityWard",
    "presentCityWardOther", "presentDivision", "presentDistrict",
    "presentUpazila", "presentUnionMunicipality",
    "presentMunicipalityWard", "presentMunicipalityWardOther",
    "presentPostOffice", "presentPostCode", "presentAddress"
  ].forEach(id => {
    $(id)?.addEventListener("change", () => {
      if (sameAddress?.checked) copyAddress();
    });
  });

  // -----------------------------------------
  // WARD OTHER FIELDS
  // -----------------------------------------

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
      other.style.display = visible ? "" : "none";
      other.disabled = !visible;
    };

    select.addEventListener("change", update);
    update();
  });

  // -----------------------------------------
  // DIPLOMA DEPARTMENT VALIDATION
  // -----------------------------------------

  $("diplomaDepartment")?.addEventListener("change", event => {
    const warning = $("departmentWarning");
    const invalid = event.target.value && event.target.value !== "70";

    if (warning) warning.style.display = invalid ? "block" : "none";
  });

  // -----------------------------------------
  // ADDRESS TEXT
  // -----------------------------------------

  function makeAddress(prefix) {
    const type = val(`${prefix}AddressType`);
    let parts = [];

    if (type === "city") {
      parts = [
        val(`${prefix}City`),
        val(`${prefix}CityWard`),
        val(`${prefix}CityWardOther`)
      ];
    } else {
      parts = [
        val(`${prefix}Division`),
        val(`${prefix}District`),
        val(`${prefix}Upazila`),
        val(`${prefix}UnionMunicipality`),
        val(`${prefix}MunicipalityWard`),
        val(`${prefix}MunicipalityWardOther`)
      ];
    }

    parts.push(
      val(`${prefix}PostOffice`),
      val(`${prefix}PostCode`),
      val(`${prefix}Address`)
    );

    return parts.filter(Boolean).join(", ");
  }

  // -----------------------------------------
  // COLLECT ALL PROFILE FIELDS
  // -----------------------------------------

  function collectProfile() {
    const profile = {};

    for (const [key, raw] of new FormData(form).entries()) {
      if (raw instanceof File) continue;
      if (/password/i.test(key)) continue;

      if (Object.prototype.hasOwnProperty.call(profile, key)) {
        if (!Array.isArray(profile[key])) {
          profile[key] = [profile[key]];
        }
        profile[key].push(String(raw).trim());
      } else {
        profile[key] = String(raw).trim();
      }
    }

    profile.date_of_birth =
      val("dobYear") && val("dobMonth") && val("dobDay")
        ? `${val("dobYear")}-${val("dobMonth")}-${val("dobDay")}`
        : null;

    profile.present_address_text = makeAddress("present");

    profile.permanent_address_text = sameAddress?.checked
      ? makeAddress("present")
      : makeAddress("permanent");

    profile.contact_visibility = checked("contactVisibility") || "no";

    return profile;
  }

  // -----------------------------------------
  // PHOTO UPLOAD
  // -----------------------------------------

  async function uploadPhoto(file) {
    const body = new FormData();
    body.append("file", file);

    const { data, error } = await db.functions.invoke(
      "upload-alumni-photo",
      { body }
    );

    if (error) throw error;

    if (!data?.success || !data?.image_url) {
      throw new Error(data?.message || "Photo upload failed.");
    }

    return data.image_url;
  }

  // -----------------------------------------
  // AUTHENTICATION
  // -----------------------------------------

  async function getLoggedInUser() {
    const { data, error } = await db.auth.getUser();

    if (error) throw error;
    if (!data?.user) {
      throw new Error("Please login with your Alumni account first.");
    }

    return data.user;
  }

  // -----------------------------------------
  // SUBMIT
  // -----------------------------------------

  async function submitForm(event) {
    event.preventDefault();

    if (submitting) return;

    if (!form.reportValidity()) return;

    const photo = form.querySelector('[name="photo"]')?.files?.[0];

    if (!photo) {
      message("Please select your profile photo.", "error");
      return;
    }

    if (!["image/jpeg", "image/png", "image/webp"].includes(photo.type)) {
      message("Only JPG, PNG and WEBP images are allowed.", "error");
      return;
    }

    if (photo.size > 2 * 1024 * 1024) {
      message("Photo size must not exceed 2MB.", "error");
      return;
    }

    if ($("diplomaCheck")?.checked &&
        val("diplomaDepartment") !== "70") {
      message("Only 70 - Mechanical Technology is allowed.", "error");
      return;
    }

    if (!$("diplomaCheck")?.checked && !$("alliedCheck")?.checked) {
      message("Select Diploma or Allied Group.", "error");
      return;
    }

    submitting = true;

    const button = form.querySelector(
      'button[type="submit"],input[type="submit"],.submit-btn'
    );

    const oldText = button
      ? (button.tagName === "INPUT" ? button.value : button.textContent)
      : "";

    if (button) {
      button.disabled = true;
      if (button.tagName === "INPUT") button.value = "Submitting...";
      else button.textContent = "Submitting...";
    }

    try {
      message("Checking your Alumni account...", "info");

      currentUser = await getLoggedInUser();

      const { data: alumni, error: findError } = await db
        .from("alumni")
        .select("id,user_id")
        .eq("user_id", currentUser.id)
        .maybeSingle();

      if (findError) throw findError;

      if (!alumni) {
        throw new Error(
          "Alumni record not found. Ask the administrator to link your account."
        );
      }

      const profile = collectProfile();

      const update = {
        full_name: val("fullName"),
        email: currentUser.email || val("email"),
        phone: val("phone"),
        father_name: val("fatherName") || null,
        mother_name: val("motherName") || null,
        date_of_birth: profile.date_of_birth,
        blood_group: val("bloodGroup") || null,
        present_address: profile.present_address_text,
        permanent_address: profile.permanent_address_text,
        profile_data: profile
      };

      message("Saving profile information...", "info");

      const { error: saveError } = await db
        .from("alumni")
        .update(update)
        .eq("user_id", currentUser.id);

      if (saveError) throw saveError;

      message("Uploading profile photo...", "info");

      const imageUrl = await uploadPhoto(photo);

      const { error: photoError } = await db
        .from("alumni")
        .update({
          profile_image_url: imageUrl,
          profile_completed: true
        })
        .eq("user_id", currentUser.id);

      if (photoError) throw photoError;

      message(
        "Your Alumni profile has been submitted successfully!",
        "success"
      );

      form.querySelectorAll("input,select,textarea,button").forEach(el => {
        el.disabled = true;
      });

    } catch (error) {
      console.error("Registration error:", error);

      message(
        error.message || "Submission failed. Please try again.",
        "error"
      );

      if (button) {
        button.disabled = false;
        if (button.tagName === "INPUT") button.value = oldText;
        else button.textContent = oldText;
      }
    } finally {
      submitting = false;
    }
  }

  // -----------------------------------------
  // INITIALIZE
  // -----------------------------------------

  initializeDates();

  form.addEventListener("submit", submitForm);

  db.auth.getUser().then(({ data, error }) => {
    if (error || !data?.user) {
      message("Please login before completing your Alumni profile.", "error");
      return;
    }

    currentUser = data.user;

    const emailInput = $("email");
    if (emailInput && !emailInput.value) {
      emailInput.value = currentUser.email || "";
    }
  });
});
