
document.addEventListener("DOMContentLoaded", async function () {

    // =========================================
    // 1. CONFIGURATION & HELPERS
    // =========================================

    const supabase = window.supabaseClient;
    const form = document.getElementById("registrationForm");

    const $ = id => document.getElementById(id);

    const field = name =>
        document.querySelector(`[name="${name}"]`);

    const value = name => {
        const el = field(name);
        return el ? el.value.trim() : "";
    };

    const checked = id => {
        const el = $(id);
        return !!el && el.checked;
    };

    const setValue = (name, val) => {
        const el = field(name);
        if (el && val !== null && val !== undefined) {
            el.value = val;
        }
    };

    const setChecked = (id, val) => {
        const el = $(id);
        if (el) el.checked = !!val;
    };

    let currentUser = null;
    let alumniRecord = null;

    if (!supabase) {
        alert("Supabase connection not found. Please check supabase-config.js");
        return;
    }

    if (!form) {
        console.error("registrationForm not found.");
        return;
    }

    // =========================================
    // 2. REMOVE NEW ACCOUNT REGISTRATION FIELDS
    // =========================================

    ["accountFields", "googleInfo"].forEach(id => {
        const element = $(id);
        if (element) element.remove();
    });

    document.querySelectorAll(
        '[name="registrationType"], [name="accountIdentity"], [name="password"], [name="confirmPassword"]'
    ).forEach(el => {
        el.disabled = true;
        el.required = false;
    });

    // =========================================
    // 3. DATE DROPDOWNS
    // =========================================

    function populateDateSelects() {
        const day = $("dobDay");
        const month = $("dobMonth");
        const year = $("dobYear");

        if (day && day.options.length <= 1) {
            day.innerHTML = '<option value="">Day</option>';
            for (let i = 1; i <= 31; i++) {
                day.add(new Option(String(i).padStart(2, "0"), i));
            }
        }

        if (month && month.options.length <= 1) {
            month.innerHTML = '<option value="">Month</option>';
            const months = [
                "January", "February", "March", "April",
                "May", "June", "July", "August",
                "September", "October", "November", "December"
            ];

            months.forEach((m, i) => {
                month.add(new Option(m, i + 1));
            });
        }

        if (year && year.options.length <= 1) {
            year.innerHTML = '<option value="">Year</option>';
            const currentYear = new Date().getFullYear();

            for (let y = currentYear; y >= 1930; y--) {
                year.add(new Option(y, y));
            }
        }
    }

    populateDateSelects();

    function getDOB() {
        const day = value("dobDay");
        const month = value("dobMonth");
        const year = value("dobYear");

        if (!day || !month || !year) return null;

        const d = new Date(
            Number(year),
            Number(month) - 1,
            Number(day)
        );

        if (
            d.getFullYear() !== Number(year) ||
            d.getMonth() !== Number(month) - 1 ||
            d.getDate() !== Number(day)
        ) {
            return null;
        }

        return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    }

    // =========================================
    // 4. CURRENT USER & ALUMNI PROFILE
    // =========================================

    async function initializeProfile() {
        const { data: sessionData, error: sessionError } =
            await supabase.auth.getSession();

        if (sessionError || !sessionData.session) {
            alert("Please login first using your Student Login account.");
            window.location.href = "../../login/student/index.html";
            return false;
        }

        currentUser = sessionData.session.user;

        const { data, error } = await supabase
            .from("alumni")
            .select("*")
            .eq("user_id", currentUser.id)
            .maybeSingle();

        if (error) {
            console.error("Alumni profile error:", error);
            alert("Unable to load your Alumni profile: " + error.message);
            return false;
        }

        if (!data) {
            alert("No Alumni profile is linked to this account. Please contact Administration.");
            return false;
        }

        alumniRecord = data;

        loadExistingProfile(data);

        return true;
    }

    // =========================================
    // 5. LOAD EXISTING PROFILE
    // =========================================

    function loadExistingProfile(data) {

        // Personal
        setValue("fullName", data.full_name);
        setValue("fatherName", data.father_name);
        setValue("motherName", data.mother_name);
        setValue("bloodGroup", data.blood_group);
        setValue("phone", data.phone);
        setValue("email", data.email);

        // DOB
        if (data.date_of_birth) {
            const parts = data.date_of_birth.split("-");
            setValue("dobYear", Number(parts[0]));
            setValue("dobMonth", Number(parts[1]));
            setValue("dobDay", Number(parts[2]));
        }

        // Present Address
        const presentMap = {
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
            presentAddress: "present_address"
        };

        Object.entries(presentMap).forEach(([formName, dbName]) => {
            setValue(formName, data[dbName]);
        });

        // Permanent Address
        const permanentMap = {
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

        Object.entries(permanentMap).forEach(([formName, dbName]) => {
            setValue(formName, data[dbName]);
        });

        setChecked("sameAddress", data.same_address);

        // Diploma
        setChecked("diplomaCheck", data.diploma_completed);
        setValue("diplomaDepartment", data.diploma_department);
        setValue("diplomaSession", data.diploma_session);
        setValue("diplomaRoll", data.diploma_roll);
        setValue("diplomaReg", data.diploma_registration);
        setValue("diplomaCGPA", data.diploma_cgpa);
        setValue("diplomaPassingYear", data.diploma_passing_year);

        // Allied
        setChecked("alliedCheck", data.allied_completed);
        setValue("alliedPolytechnic", data.allied_polytechnic);
        setValue("alliedPolytechnicOther", data.allied_polytechnic_other);
        setValue("alliedDepartment", data.allied_department);
        setValue("boardRoll", data.allied_board_roll);
        setValue("boardReg", data.allied_board_registration);
        setValue("alliedCGPA", data.allied_cgpa);
        setValue("alliedPassingYear", data.allied_passing_year);
        setValue("makeupRoll", data.makeup_roll);
        setValue("makeupReg", data.makeup_registration);
        setValue("makeupPassingYear", data.makeup_passing_year);

        // Current Status
        setChecked("higherStudiesCheck", data.status_higher_studies);
        setChecked("jobCheck", data.status_job);
        setChecked("businessCheck", data.status_business);
        setChecked("otherStatusCheck", data.status_other);

        setValue("instituteName", data.institute_name);
        setValue("higherStudiesDepartment", data.higher_studies_department);
        setValue("serviceType", data.service_type);
        setValue("organizationName", data.organization_name);
        setValue("designation", data.designation);
        setValue("jobDepartment", data.job_department);
        setValue("jobLocation", data.job_location);
        setValue("businessName", data.business_name);
        setValue("businessType", data.business_type);
        setValue("otherStatus", data.other_status);

        // Association
        setValue("suggestions", data.suggestions);

        // Contact Visibility
        const visibility = document.querySelectorAll(
            '[name="contactVisibility"]'
        );

        visibility.forEach(radio => {
            radio.checked =
                String(radio.value).toLowerCase() ===
                (data.contact_visibility ? "yes" : "no");
        });

        setValue("whatsapp", data.whatsapp);
        setValue("publicEmail", data.public_email);
        setValue("facebook", data.facebook);
        setValue("linkedin", data.linkedin);
        setValue("instagram", data.instagram);

        // Existing photo preview
        if (data.profile_image_url) {
            const preview = $("photoPreview");
            if (preview) {
                preview.src = data.profile_image_url;
                preview.style.display = "block";
            }
        }

        // Keep protected account identity fields disabled
        setValue("email", data.email || currentUser.email);
    }

    // =========================================
    // 6. CLOUDINARY PHOTO UPLOAD
    // =========================================

    async function uploadAlumniPhoto(file) {

        if (!file) return alumniRecord.profile_image_url || null;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {
            throw new Error("Only JPG, PNG and WEBP photos are allowed.");
        }

        if (file.size > 2 * 1024 * 1024) {
            throw new Error("Photo size must not exceed 2 MB.");
        }

        const uploadData = new FormData();
        uploadData.append("photo", file);

        const { data, error } = await supabase.functions.invoke(
            "upload-alumni-photo",
            { body: uploadData }
        );

        if (error) {
            throw new Error(error.message || "Photo upload failed.");
        }

        if (!data || !data.success || !data.image_url) {
            throw new Error(
                data?.error || "Cloudinary did not return an image URL."
            );
        }

        return data.image_url;
    }

    // =========================================
    // 7. COLLECT FORM DATA
    // =========================================

    function collectProfileData() {

        const fd = new FormData(form);
        const raw = {};

        for (const [key, val] of fd.entries()) {
            if (key === "photo") continue;
            if (
                key.toLowerCase().includes("password") ||
                key === "accountIdentity" ||
                key === "registrationType"
            ) continue;

            raw[key] = val instanceof File ? "" : String(val);
        }

        const contactRadio = document.querySelector(
            '[name="contactVisibility"]:checked'
        );

        const department = value("diplomaDepartment") || "";
        const passingYear = value("diplomaPassingYear");

        const profile = {

            // Personal
            full_name: value("fullName"),
            father_name: value("fatherName") || null,
            mother_name: value("motherName") || null,
            date_of_birth: getDOB(),
            blood_group: value("bloodGroup") || null,
            phone: value("phone") || null,

            // Present Address
            present_address_type: value("presentAddressType") || null,
            present_city: value("presentCity") || null,
            present_city_ward: value("presentCityWard") || null,
            present_city_ward_other: value("presentCityWardOther") || null,
            present_division: value("presentDivision") || null,
            present_district: value("presentDistrict") || null,
            present_upazila: value("presentUpazila") || null,
            present_union_municipality: value("presentUnionMunicipality") || null,
            present_municipality_ward: value("presentMunicipalityWard") || null,
            present_municipality_ward_other: value("presentMunicipalityWardOther") || null,
            present_post_office: value("presentPostOffice") || null,
            present_post_code: value("presentPostCode") || null,
            present_address: value("presentAddress") || null,

            // Permanent Address
            permanent_address_type: value("permanentAddressType") || null,
            permanent_city: value("permanentCity") || null,
            permanent_city_ward: value("permanentCityWard") || null,
            permanent_city_ward_other: value("permanentCityWardOther") || null,
            permanent_division: value("permanentDivision") || null,
            permanent_district: value("permanentDistrict") || null,
            permanent_upazila: value("permanentUpazila") || null,
            permanent_union_municipality: value("permanentUnionMunicipality") || null,
            permanent_municipality_ward: value("permanentMunicipalityWard") || null,
            permanent_municipality_ward_other: value("permanentMunicipalityWardOther") || null,
            permanent_post_office: value("permanentPostOffice") || null,
            permanent_post_code: value("permanentPostCode") || null,
            permanent_address: value("permanentAddress") || null,
            same_address: checked("sameAddress"),

            // Diploma
            diploma_completed: checked("diplomaCheck"),
            diploma_department: department || null,
            diploma_session: value("diplomaSession") || null,
            diploma_roll: value("diplomaRoll") || null,
            diploma_registration: value("diplomaReg") || null,
            diploma_cgpa: value("diplomaCGPA") || null,
            diploma_passing_year: passingYear ? Number(passingYear) : null,

            // Allied
            allied_completed: checked("alliedCheck"),
            allied_polytechnic: value("alliedPolytechnic") || null,
            allied_polytechnic_other: value("alliedPolytechnicOther") || null,
            allied_department: value("alliedDepartment") || null,
            allied_board_roll: value("boardRoll") || null,
            allied_board_registration: value("boardReg") || null,
            allied_cgpa: value("alliedCGPA") || null,
            allied_passing_year: value("alliedPassingYear")
                ? Number(value("alliedPassingYear")) : null,
            makeup_roll: value("makeupRoll") || null,
            makeup_registration: value("makeupReg") || null,
            makeup_passing_year: value("makeupPassingYear")
                ? Number(value("makeupPassingYear")) : null,

            // Current Status
            status_higher_studies: checked("higherStudiesCheck"),
            status_job: checked("jobCheck"),
            status_business: checked("businessCheck"),
            status_other: checked("otherStatusCheck"),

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

            // Association
            suggestions: value("suggestions") || null,

            // Contact Visibility
            contact_visibility: contactRadio
                ? contactRadio.value.toLowerCase() === "yes"
                : false,

            whatsapp: value("whatsapp") || null,
            public_email: value("publicEmail") || null,
            facebook: value("facebook") || null,
            linkedin: value("linkedin") || null,
            instagram: value("instagram") || null,

            // Keep full submitted values for future fields
            profile_data: raw
        };

        return profile;
    }

    // =========================================
    // 8. FORM VALIDATION
    // =========================================

    function validateProfile(profile) {

        if (!profile.full_name) {
            throw new Error("Please enter your full name.");
        }

        if (!profile.diploma_completed && !profile.allied_completed) {
            throw new Error(
                "Please select Diploma or Allied Group Make-up Course."
            );
        }

        if (
            profile.diploma_completed &&
            profile.diploma_department !== "70"
        ) {
            throw new Error(
                "Only Mechanical Technology (70) is allowed for Diploma."
            );
        }

        if (
            profile.diploma_completed &&
            !profile.diploma_passing_year
        ) {
            throw new Error("Please select your Diploma passing year.");
        }

        if (
            profile.allied_completed &&
            !profile.allied_department
        ) {
            throw new Error("Please select your Allied Department.");
        }

        if (!profile.suggestions) {
            throw new Error("Please enter your suggestions.");
        }

        if (!profile.date_of_birth) {
            throw new Error("Please select a valid date of birth.");
        }

        if (
            !profile.present_address &&
            !profile.present_district &&
            !profile.present_city
        ) {
            throw new Error("Please complete your Present Address.");
        }

        if (
            !profile.same_address &&
            !profile.permanent_address &&
            !profile.permanent_district &&
            !profile.permanent_city
        ) {
            throw new Error("Please complete your Permanent Address.");
        }

        if (
            profile.diploma_cgpa &&
            (Number(profile.diploma_cgpa) < 0 ||
             Number(profile.diploma_cgpa) > 4)
        ) {
            throw new Error("Diploma CGPA must be between 0 and 4.");
        }

        if (
            profile.allied_cgpa &&
            (Number(profile.allied_cgpa) < 0 ||
             Number(profile.allied_cgpa) > 4)
        ) {
            throw new Error("Allied CGPA must be between 0 and 4.");
        }
    }

    // =========================================
    // 9. SAME ADDRESS
    // =========================================

    const sameAddressCheckbox = $("sameAddress");

    function copyPresentToPermanent() {
        const pairs = [
            ["presentAddressType", "permanentAddressType"],
            ["presentCity", "permanentCity"],
            ["presentCityWard", "permanentCityWard"],
            ["presentCityWardOther", "permanentCityWardOther"],
            ["presentDivision", "permanentDivision"],
            ["presentDistrict", "permanentDistrict"],
            ["presentUpazila", "permanentUpazila"],
            ["presentUnionMunicipality", "permanentUnionMunicipality"],
            ["presentMunicipalityWard", "permanentMunicipalityWard"],
            ["presentMunicipalityWardOther", "permanentMunicipalityWardOther"],
            ["presentPostOffice", "permanentPostOffice"],
            ["presentPostCode", "permanentPostCode"],
            ["presentAddress", "permanentAddress"]
        ];

        pairs.forEach(([source, target]) => {
            const sourceEl = field(source);
            const targetEl = field(target);

            if (sourceEl && targetEl) {
                targetEl.value = sourceEl.value;

                targetEl.dispatchEvent(
                    new Event("change", { bubbles: true })
                );
            }
        });
    }

    if (sameAddressCheckbox) {
        sameAddressCheckbox.addEventListener("change", function () {
            if (this.checked) {
                copyPresentToPermanent();
            }
        });
    }

    [
        "presentAddressType", "presentCity", "presentCityWard",
        "presentCityWardOther", "presentDivision", "presentDistrict",
        "presentUpazila", "presentUnionMunicipality",
        "presentMunicipalityWard", "presentMunicipalityWardOther",
        "presentPostOffice", "presentPostCode", "presentAddress"
    ].forEach(name => {
        const el = field(name);

        if (el) {
            el.addEventListener("change", () => {
                if (sameAddressCheckbox?.checked) {
                    copyPresentToPermanent();
                }
            });
        }
    });

    // =========================================
    // 10. PHOTO PREVIEW
    // =========================================

    const photoInput = field("photo");

    if (photoInput) {
        photoInput.addEventListener("change", function () {
            const file = this.files?.[0];
            if (!file) return;

            if (file.size > 2 * 1024 * 1024) {
                alert("Photo size must not exceed 2 MB.");
                this.value = "";
                return;
            }

            const preview = $("photoPreview");

            if (preview) {
                preview.src = URL.createObjectURL(file);
                preview.style.display = "block";
            }
        });
    }

    // =========================================
    // 11. SUBMIT PROFILE
    // =========================================

    form.addEventListener("submit", async function (event) {

        event.preventDefault();

        const submitButton = form.querySelector(
            'button[type="submit"], input[type="submit"]'
        );

        const originalText = submitButton
            ? submitButton.textContent
            : "";

        try {

            if (!currentUser || !alumniRecord) {
                throw new Error("Your Alumni account is not initialized. Please login again.");
            }

            if (sameAddressCheckbox?.checked) {
                copyPresentToPermanent();
            }

            const profile = collectProfileData();

            validateProfile(profile);

            if (submitButton) {
                submitButton.disabled = true;
                submitButton.textContent = "Saving Profile...";
            }

            const photoFile = photoInput?.files?.[0] || null;

            const photoUrl = await uploadAlumniPhoto(photoFile);

            const updateData = {
                ...profile,

                email: alumniRecord.email || currentUser.email,
                profile_image_url: photoUrl,
                department: profile.diploma_department || profile.allied_department,
                passing_year:
                    profile.diploma_passing_year ||
                    profile.allied_passing_year ||
                    null,

                profile_completed: true
            };

            const { data, error } = await supabase
                .from("alumni")
                .update(updateData)
                .eq("user_id", currentUser.id)
                .select("id, profile_completed")
                .single();

            if (error) {
                throw new Error(error.message);
            }

            alumniRecord = {
                ...alumniRecord,
                ...updateData
            };

            sessionStorage.setItem("maa_profile_completed", "true");
            sessionStorage.setItem("maa_portal_role", "alumni");

            alert(
                "Congratulations! Your Alumni profile has been saved successfully."
            );

            // No guessed dashboard URL.
            // User can return to Student Login or Home.

        } catch (error) {

            console.error("Profile save error:", error);

            alert(
                "Unable to save your profile.\n\n" +
                (error.message || "Please try again.")
            );

        } finally {

            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = originalText || "Submit";
            }
        }
    });

    // =========================================
    // 12. START
    // =========================================

    const initialized = await initializeProfile();

    if (initialized) {
        console.log("Alumni registration profile initialized.");
    }

});
