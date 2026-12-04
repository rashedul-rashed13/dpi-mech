
document.addEventListener("DOMContentLoaded", async () => {
    "use strict";

    // ==========================================
    // CONFIGURATION
    // ==========================================
    const supabase = window.supabaseClient;
    const GEO_API = "https://bdapis.com/api/v1.2";

    const $ = (id) => document.getElementById(id);
    const form = $("registrationForm");
    const submitButton = $("submitProfile");

    let currentUser = null;
    let alumniProfile = null;
    let geoCache = {
        divisions: null,
        districtsByDivision: {},
        upazilasByDistrict: {}
    };

    if (!supabase) {
        showMessage(
            "Supabase সংযোগ পাওয়া যায়নি। পেজ রিফ্রেশ করে আবার চেষ্টা করুন।",
            "error"
        );
        return;
    }

    // ==========================================
    // MESSAGE / HELPERS
    // ==========================================
    function showMessage(message, type = "info") {
        let box = $("formMessage");

        if (!box) {
            box = document.createElement("div");
            box.id = "formMessage";
            box.setAttribute("role", "status");

            if (form) {
                form.prepend(box);
            } else {
                document.body.prepend(box);
            }
        }

        box.textContent = message;
        box.className = `form-message ${type}`;
        box.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    function value(id) {
        return $(id)?.value?.trim() || "";
    }

    function checked(id) {
        return Boolean($(id)?.checked);
    }

    function setValue(id, val) {
        const element = $(id);
        if (!element || val === null || val === undefined) return;

        const stringValue = String(val);

        if (element.tagName === "SELECT") {
            const exists = [...element.options].some(
                option => option.value === stringValue
            );

            if (!exists && stringValue) {
                const option = new Option(stringValue, stringValue);
                element.add(option);
            }
        }

        element.value = stringValue;
    }

    function setChecked(id, val) {
        const element = $(id);
        if (element) element.checked = Boolean(val);
    }

    function setRadio(name, val) {
        if (!val) return;

        const radio = document.querySelector(
            `input[name="${name}"][value="${val}"]`
        );

        if (radio) radio.checked = true;
    }

    function getRadio(name) {
        return document.querySelector(
            `input[name="${name}"]:checked`
        )?.value || "";
    }

    function setOptions(id, placeholder, items) {
        const select = $(id);
        if (!select) return;

        const previousValue = select.value;

        select.innerHTML = "";
        select.add(new Option(placeholder, ""));

        items.forEach(item => {
            const label = typeof item === "string"
                ? item
                : item.label;

            const optionValue = typeof item === "string"
                ? item
                : item.value;

            select.add(new Option(label, optionValue));
        });

        if (
            previousValue &&
            [...select.options].some(o => o.value === previousValue)
        ) {
            select.value = previousValue;
        }
    }

    function show(id, visible) {
        const element = $(id);
        if (element) element.hidden = !visible;
    }

    function setBusy(busy) {
        if (!submitButton) return;

        submitButton.disabled = busy;
        submitButton.textContent = busy
            ? "Please wait..."
            : "Submit Profile";
    }

    function normalizeAddressType(id) {
        return value(id).toLowerCase();
    }

    // ==========================================
    // DOB / YEAR / SESSION DROPDOWNS
    // ==========================================
    function initializeDateDropdowns() {
        setOptions(
            "dobDay",
            "Day",
            Array.from({ length: 31 }, (_, i) =>
                String(i + 1).padStart(2, "0")
            )
        );

        setOptions("dobMonth", "Month", [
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

        const currentYear = new Date().getFullYear();

        setOptions(
            "dobYear",
            "Year",
            Array.from(
                { length: currentYear - 1929 },
                (_, i) => String(currentYear - i)
            )
        );

        const years = Array.from(
            { length: currentYear - 1979 },
            (_, i) => String(currentYear - i)
        );

        [
            "diplomaPassingYear",
            "alliedPassingYear",
            "makeupPassingYear"
        ].forEach(id => {
            setOptions(id, "Passing Year", years);
        });

        const sessions = [];
        for (let year = currentYear; year >= 1980; year--) {
            sessions.push(`${year}-${year + 1}`);
        }

        setOptions("diplomaSession", "Select Session", sessions);
    }

    // ==========================================
    // BANGLADESH GEO DATA
    // ==========================================
    async function fetchGeo(endpoint) {
        const response = await fetch(`${GEO_API}${endpoint}`);

        if (!response.ok) {
            throw new Error("Location API request failed");
        }

        const json = await response.json();

        if (!json.data || !Array.isArray(json.data)) {
            throw new Error("Invalid location data");
        }

        return json.data;
    }

    async function loadDivisions() {
        if (geoCache.divisions) return geoCache.divisions;

        const data = await fetchGeo("/divisions");
        geoCache.divisions = data;

        const options = data.map(item => ({
            value: item.division,
            label: item.division
        }));

        ["presentDivision", "permanentDivision"].forEach(id => {
            setOptions(id, "Select Division", options);
        });

        return data;
    }

    async function loadDistricts(division, targetId) {
        if (!division) {
            setOptions(targetId, "Select District", []);
            return [];
        }

        if (!geoCache.districtsByDivision[division]) {
            const data = await fetchGeo(
                `/division/${encodeURIComponent(division.toLowerCase())}`
            );

            geoCache.districtsByDivision[division] = data;
        }

        const districts = geoCache.districtsByDivision[division];

        setOptions(
            targetId,
            "Select District",
            districts.map(item => item.district)
        );

        return districts;
    }

    async function loadUpazilas(district, targetId) {
        if (!district) {
            setOptions(targetId, "Select Upazila", []);
            return [];
        }

        if (!geoCache.upazilasByDistrict[district]) {
            const data = await fetchGeo(
                `/district/${encodeURIComponent(district.toLowerCase())}`
            );

            geoCache.upazilasByDistrict[district] = data;
        }

        const districtData = geoCache.upazilasByDistrict[district];
        const first = districtData[0];

        const upazilas = first?.upazilla || [];

        setOptions(targetId, "Select Upazila", upazilas);

        return upazilas;
    }

    async function initializeGeo() {
        try {
            await loadDivisions();
        } catch (error) {
            console.error("Bangladesh location data:", error);
            showMessage(
                "ঠিকানার Division তালিকা লোড হয়নি। ইন্টারনেট সংযোগ পরীক্ষা করুন।",
                "warning"
            );
        }
    }

    function connectAddress(prefix) {
        const divisionId = `${prefix}Division`;
        const districtId = `${prefix}District`;
        const upazilaId = `${prefix}Upazila`;

        $(divisionId)?.addEventListener("change", async () => {
            setOptions(districtId, "Loading...", []);
            setOptions(upazilaId, "Select Upazila", []);

            try {
                await loadDistricts(value(divisionId), districtId);
            } catch (error) {
                console.error(error);
                showMessage("District তালিকা লোড করা যায়নি।", "error");
            }
        });

        $(districtId)?.addEventListener("change", async () => {
            setOptions(upazilaId, "Loading...", []);

            try {
                await loadUpazilas(value(districtId), upazilaId);
            } catch (error) {
                console.error(error);
                showMessage("Upazila তালিকা লোড করা যায়নি।", "error");
            }
        });
    }

    // ==========================================
    // ADDRESS SECTION VISIBILITY
    // ==========================================
    function updateAddressVisibility(prefix) {
        const type = normalizeAddressType(`${prefix}AddressType`);
        const isCity = type.includes("city");

        show(`${prefix}CityGroup`, isCity);
        show(`${prefix}CityWardGroup`, isCity);

        show(`${prefix}DivisionGroup`, !isCity);
        show(`${prefix}DistrictGroup`, !isCity);
        show(`${prefix}UpazilaGroup`, !isCity);
        show(`${prefix}UnionMunicipalityGroup`, !isCity);

        const cityWard = value(`${prefix}CityWard`).toLowerCase();
        const municipalityWard = value(
            `${prefix}MunicipalityWard`
        ).toLowerCase();

        show(
            `${prefix}CityWardOtherGroup`,
            isCity && cityWard.includes("other")
        );

        show(
            `${prefix}MunicipalityWardGroup`,
            !isCity
        );

        show(
            `${prefix}MunicipalityWardOtherGroup`,
            !isCity && municipalityWard.includes("other")
        );
    }

    function connectAddressVisibility(prefix) {
        [
            `${prefix}AddressType`,
            `${prefix}CityWard`,
            `${prefix}MunicipalityWard`
        ].forEach(id => {
            $(id)?.addEventListener("change", () => {
                updateAddressVisibility(prefix);
            });
        });

        updateAddressVisibility(prefix);
    }

    // ==========================================
    // ACADEMIC / STATUS VISIBILITY
    // ==========================================
    function updateConditionalSections() {
        show("diplomaFields", checked("diplomaCheck"));
        show("alliedFields", checked("alliedCheck"));

        show(
            "alliedPolytechnicOtherGroup",
            value("alliedPolytechnic").toLowerCase().includes("other")
        );

        const higher = checked("higherStudiesCheck");
        const job = checked("jobCheck");
        const business = checked("businessCheck");
        const other = checked("otherStatusCheck");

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

        show("contactFields", getRadio("contactVisibility") === "yes");
    }

    function connectConditionalSections() {
        [
            "diplomaCheck",
            "alliedCheck",
            "higherStudiesCheck",
            "jobCheck",
            "businessCheck",
            "otherStatusCheck",
            "alliedPolytechnic"
        ].forEach(id => {
            $(id)?.addEventListener("change", updateConditionalSections);
        });

        document.querySelectorAll(
            'input[name="contactVisibility"]'
        ).forEach(radio => {
            radio.addEventListener("change", updateConditionalSections);
        });

        updateConditionalSections();
    }

    // ==========================================
    // SAME ADDRESS
    // ==========================================
    const ADDRESS_FIELDS = [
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
        ADDRESS_FIELDS.forEach(field => {
            const source = $(`present${field}`);
            const target = $(`permanent${field}`);

            if (!source || !target) return;

            if (
                source.tagName === "SELECT" &&
                source.value &&
                ![...target.options].some(o => o.value === source.value)
            ) {
                target.add(new Option(source.value, source.value));
            }

            target.value = source.value;
        });

        updateAddressVisibility("permanent");
    }

    function connectSameAddress() {
        const checkbox = $("sameAddress");
        if (!checkbox) return;

        checkbox.addEventListener("change", () => {
            if (checkbox.checked) {
                copyPresentToPermanent();
            }
        });

        ADDRESS_FIELDS.forEach(field => {
            $(`present${field}`)?.addEventListener("change", () => {
                if (checkbox.checked) copyPresentToPermanent();
            });

            $(`present${field}`)?.addEventListener("input", () => {
                if (checkbox.checked) copyPresentToPermanent();
            });
        });
    }

    // ==========================================
    // PROFILE IMAGE PREVIEW
    // ==========================================
    $("photo")?.addEventListener("change", event => {
        const file = event.target.files?.[0];
        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {
            showMessage("শুধু JPG, PNG অথবা WebP ছবি নির্বাচন করুন।", "error");
            event.target.value = "";
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            showMessage("ছবির সাইজ সর্বোচ্চ 2 MB হতে পারবে।", "error");
            event.target.value = "";
            return;
        }

        const preview = $("photoPreview");
        if (preview) {
            preview.src = URL.createObjectURL(file);
            preview.hidden = false;
        }
    });

    // ==========================================
    // DATE OF BIRTH
    // ==========================================
    function getDateOfBirth() {
        const day = value("dobDay");
        const month = value("dobMonth");
        const year = value("dobYear");

        if (!day || !month || !year) return "";

        const date = new Date(
            Number(year),
            Number(month) - 1,
            Number(day)
        );

        if (
            date.getFullYear() !== Number(year) ||
            date.getMonth() !== Number(month) - 1 ||
            date.getDate() !== Number(day)
        ) {
            return null;
        }

        return `${year}-${month}-${day}`;
    }

    // ==========================================
    // PHOTO UPLOAD TO EDGE FUNCTION
    // ==========================================
    async function uploadPhoto() {
        const file = $("photo")?.files?.[0];

        if (!file) return alumniProfile?.profile_image_url || null;

        const formData = new FormData();
        formData.append("photo", file);

        const { data, error } = await supabase.functions.invoke(
            "upload-alumni-photo",
            { body: formData }
        );

        if (error) {
            throw new Error(
                error.message || "ছবি আপলোড করা যায়নি।"
            );
        }

        if (!data?.success || !data?.image_url) {
            throw new Error("ছবি আপলোডের সঠিক response পাওয়া যায়নি।");
        }

        return data.image_url;
    }

    // ==========================================
    // COLLECT ADDRESS DATA
    // ==========================================
    function collectAddress(prefix) {
        return {
            [`${prefix}_address_type`]: value(`${prefix}AddressType`),
            [`${prefix}_city`]: value(`${prefix}City`),
            [`${prefix}_city_ward`]: value(`${prefix}CityWard`),
            [`${prefix}_city_ward_other`]: value(`${prefix}CityWardOther`),
            [`${prefix}_division`]: value(`${prefix}Division`),
            [`${prefix}_district`]: value(`${prefix}District`),
            [`${prefix}_upazila`]: value(`${prefix}Upazila`),
            [`${prefix}_union_municipality`]: value(`${prefix}UnionMunicipality`),
            [`${prefix}_municipality_ward`]: value(`${prefix}MunicipalityWard`),
            [`${prefix}_municipality_ward_other`]: value(`${prefix}MunicipalityWardOther`),
            [`${prefix}_post_office`]: value(`${prefix}PostOffice`),
            [`${prefix}_post_code`]: value(`${prefix}PostCode`),
            [`${prefix}_address`]: value(`${prefix}Address`)
        };
    }

    // ==========================================
    // COLLECT PROFILE DATA
    // ==========================================
    function collectProfileData(imageUrl) {
        const dob = getDateOfBirth();

        const data = {
            full_name: value("fullName"),
            father_name: value("fatherName"),
            mother_name: value("motherName"),
            date_of_birth: dob,
            blood_group: value("bloodGroup"),
            phone: value("phone"),
            email: value("email"),

            ...collectAddress("present"),
            ...collectAddress("permanent"),

            same_address: checked("sameAddress"),

            diploma_completed: checked("diplomaCheck"),
            diploma_department: value("diplomaDepartment"),
            diploma_session: value("diplomaSession"),
            diploma_roll: value("diplomaRoll"),
            diploma_registration: value("diplomaReg"),
            diploma_cgpa: value("diplomaCGPA")
                ? Number(value("diplomaCGPA"))
                : null,
            diploma_passing_year: value("diplomaPassingYear")
                ? Number(value("diplomaPassingYear"))
                : null,

            allied_completed: checked("alliedCheck"),
            allied_polytechnic: value("alliedPolytechnic"),
            allied_polytechnic_other: value("alliedPolytechnicOther"),
            allied_department: value("alliedDepartment"),
            allied_board_roll: value("boardRoll"),
            allied_board_registration: value("boardReg"),
            allied_cgpa: value("alliedCGPA")
                ? Number(value("alliedCGPA"))
                : null,
            allied_passing_year: value("alliedPassingYear")
                ? Number(value("alliedPassingYear"))
                : null,
            makeup_roll: value("makeupRoll"),
            makeup_registration: value("makeupReg"),
            makeup_passing_year: value("makeupPassingYear")
                ? Number(value("makeupPassingYear"))
                : null,

            status_higher_studies: checked("higherStudiesCheck"),
            status_job: checked("jobCheck"),
            status_business: checked("businessCheck"),
            status_other: checked("otherStatusCheck"),

            institute_name: value("instituteName"),
            higher_studies_department: value("higherStudiesDepartment"),

            service_type: value("serviceType"),
            organization_name: value("organizationName"),
            designation: value("designation"),
            job_department: value("jobDepartment"),
            job_location: value("jobLocation"),

            business_name: value("businessName"),
            business_type: value("businessType"),
            other_status: value("otherStatus"),

            suggestions: value("suggestions"),

            contact_visibility: getRadio("contactVisibility") === "yes",
            whatsapp: value("whatsapp"),
            public_email: value("publicEmail"),
            facebook: value("facebook"),
            linkedin: value("linkedin"),
            instagram: value("instagram"),

            profile_completed: true
        };

        if (imageUrl) {
            data.profile_image_url = imageUrl;
        }

        return data;
    }

    // ==========================================
    // VALIDATION
    // ==========================================
    function validateProfile(data) {
        if (!data.full_name) {
            return "Certificate অনুযায়ী আপনার পূর্ণ নাম লিখুন।";
        }

        if (!data.phone) {
            return "Contact Number লিখুন।";
        }

        if (!data.email) {
            return "Email লিখুন।";
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
            return "সঠিক Email Address লিখুন।";
        }

        if (!data.date_of_birth) {
            return "সঠিক Date of Birth নির্বাচন করুন।";
        }

        if (!data.blood_group) {
            return "Blood Group নির্বাচন করুন।";
        }

        if (!data.present_address_type) {
            return "Present Address Type নির্বাচন করুন।";
        }

        if (!data.present_address) {
            return "Present Address লিখুন।";
        }

        if (!data.permanent_address) {
            return "Permanent Address লিখুন।";
        }

        if (!data.diploma_completed && !data.allied_completed) {
            return "Diploma অথবা Allied Group-এর অন্তত একটি নির্বাচন করুন।";
        }

        if (data.diploma_completed) {
            if (data.diploma_department !== "70") {
                return "Diploma Department হিসেবে Mechanical Technology নির্বাচন করুন।";
            }

            if (!data.diploma_passing_year) {
                return "Diploma Passing Year নির্বাচন করুন।";
            }

            if (
                data.diploma_cgpa !== null &&
                (data.diploma_cgpa < 0 || data.diploma_cgpa > 4)
            ) {
                return "Diploma CGPA 0 থেকে 4-এর মধ্যে হতে হবে।";
            }
        }

        if (data.allied_completed) {
            if (!data.allied_department) {
                return "Allied Department নির্বাচন করুন।";
            }

            if (!data.allied_passing_year) {
                return "Allied Passing Year নির্বাচন করুন।";
            }

            if (
                data.allied_cgpa !== null &&
                (data.allied_cgpa < 0 || data.allied_cgpa > 4)
            ) {
                return "Allied CGPA 0 থেকে 4-এর মধ্যে হতে হবে।";
            }
        }

        if (data.status_higher_studies && !data.institute_name) {
            return "Higher Studies-এর Institute Name লিখুন।";
        }

        if (data.status_job && !data.organization_name) {
            return "Job Holder হলে Organization Name লিখুন।";
        }

        if (data.status_business && !data.business_name) {
            return "Business Name লিখুন।";
        }

        if (data.status_other && !data.other_status) {
            return "Other Status-এর বিবরণ লিখুন।";
        }

        return "";
    }

    // ==========================================
    // LOAD EXISTING ALUMNI PROFILE
    // ==========================================
    const FIELD_MAP = {
        full_name: "fullName",
        father_name: "fatherName",
        mother_name: "motherName",
        blood_group: "bloodGroup",
        phone: "phone",
        email: "email",

        present_address_type: "presentAddressType",
        present_city: "presentCity",
        present_city_ward: "presentCityWard",
        present_city_ward_other: "presentCityWardOther",
        present_division: "presentDivision",
        present_district: "presentDistrict",
        present_upazila: "presentUpazila",
        present_union_municipality: "presentUnionMunicipality",
        present_municipality_ward: "presentMunicipalityWard",
        present_municipality_ward_other: "presentMunicipalityWardOther",
        present_post_office: "presentPostOffice",
        present_post_code: "presentPostCode",
        present_address: "presentAddress",

        permanent_address_type: "permanentAddressType",
        permanent_city: "permanentCity",
        permanent_city_ward: "permanentCityWard",
        permanent_city_ward_other: "permanentCityWardOther",
        permanent_division: "permanentDivision",
        permanent_district: "permanentDistrict",
        permanent_upazila: "permanentUpazila",
        permanent_union_municipality: "permanentUnionMunicipality",
        permanent_municipality_ward: "permanentMunicipalityWard",
        permanent_municipality_ward_other: "permanentMunicipalityWardOther",
        permanent_post_office: "permanentPostOffice",
        permanent_post_code: "permanentPostCode",
        permanent_address: "permanentAddress",

        diploma_department: "diplomaDepartment",
        diploma_session: "diplomaSession",
        diploma_roll: "diplomaRoll",
        diploma_registration: "diplomaReg",
        diploma_cgpa: "diplomaCGPA",
        diploma_passing_year: "diplomaPassingYear",

        allied_polytechnic: "alliedPolytechnic",
        allied_polytechnic_other: "alliedPolytechnicOther",
        allied_department: "alliedDepartment",
        allied_board_roll: "boardRoll",
        allied_board_registration: "boardReg",
        allied_cgpa: "alliedCGPA",
        allied_passing_year: "alliedPassingYear",
        makeup_roll: "makeupRoll",
        makeup_registration: "makeupReg",
        makeup_passing_year: "makeupPassingYear",

        institute_name: "instituteName",
        higher_studies_department: "higherStudiesDepartment",
        service_type: "serviceType",
        organization_name: "organizationName",
        designation: "designation",
        job_department: "jobDepartment",
        job_location: "jobLocation",
        business_name: "businessName",
        business_type: "businessType",
        other_status: "otherStatus",
        suggestions: "suggestions",

        whatsapp: "whatsapp",
        public_email: "publicEmail",
        facebook: "facebook",
        linkedin: "linkedin",
        instagram: "instagram"
    };

    async function prepareAddressDropdowns(prefix, profile) {
        const division = profile[`${prefix}_division`];
        const district = profile[`${prefix}_district`];
        const upazila = profile[`${prefix}_upazila`];

        if (!division) return;

        try {
            await loadDistricts(
                division,
                `${prefix}District`
            );

            if (district) {
                await loadUpazilas(
                    district,
                    `${prefix}Upazila`
                );
            }
        } catch (error) {
            console.warn("Could not prepare saved address options:", error);
        }
    }

    async function loadExistingProfile() {
        const { data: sessionData, error: sessionError } =
            await supabase.auth.getSession();

        if (sessionError) throw sessionError;

        const session = sessionData?.session;

        if (!session) {
            showMessage(
                "প্রোফাইল পূরণ করতে আগে Student Login করুন।",
                "error"
            );

            setTimeout(() => {
                window.location.href = "/login/student/";
            }, 1800);

            return;
        }

        currentUser = session.user;

        const { data, error } = await supabase
            .from("alumni")
            .select("*")
            .eq("user_id", currentUser.id)
            .maybeSingle();

        if (error) throw error;

        if (!data) {
            showMessage(
                "এই Login Account-এর সঙ্গে Alumni Profile যুক্ত নেই। Admin-এর সঙ্গে যোগাযোগ করুন।",
                "error"
            );

            if (submitButton) submitButton.disabled = true;
            return;
        }

        alumniProfile = data;

        // Populate saved address options before assigning saved values.
        await prepareAddressDropdowns("present", data);
        await prepareAddressDropdowns("permanent", data);

        Object.entries(FIELD_MAP).forEach(([column, id]) => {
            setValue(id, data[column]);
        });

        setChecked("sameAddress", data.same_address);

        setChecked("diplomaCheck", data.diploma_completed);
        setChecked("alliedCheck", data.allied_completed);

        setChecked("higherStudiesCheck", data.status_higher_studies);
        setChecked("jobCheck", data.status_job);
        setChecked("businessCheck", data.status_business);
        setChecked("otherStatusCheck", data.status_other);

        setRadio(
            "contactVisibility",
            data.contact_visibility ? "yes" : "no"
        );

        if (data.date_of_birth) {
            const [year, month, day] = data.date_of_birth.split("-");
            setValue("dobDay", day);
            setValue("dobMonth", month);
            setValue("dobYear", year);
        }

        if (data.profile_image_url && $("photoPreview")) {
            $("photoPreview").src = data.profile_image_url;
            $("photoPreview").hidden = false;
        }

        connectConditionalSections();
        updateAddressVisibility("present");
        updateAddressVisibility("permanent");

        if (checked("sameAddress")) {
            copyPresentToPermanent();
        }

        showMessage(
            data.profile_completed
                ? "আপনার আগের Profile লোড হয়েছে। প্রয়োজনীয় তথ্য আপডেট করতে পারবেন।"
                : "আপনার Account পাওয়া গেছে। Profile সম্পূর্ণ করুন।",
            "success"
        );
    }

    // ==========================================
    // FORM SUBMISSION
    // ==========================================
    form?.addEventListener("submit", async event => {
        event.preventDefault();

        if (!currentUser || !alumniProfile) {
            showMessage("আপনার Alumni Account পাওয়া যায়নি।", "error");
            return;
        }

        if (checked("sameAddress")) {
            copyPresentToPermanent();
        }

        const dob = getDateOfBirth();

        if (dob === null) {
            showMessage("সঠিক Date of Birth নির্বাচন করুন।", "error");
            return;
        }

        setBusy(true);

        try {
            const imageUrl = await uploadPhoto();
            const profileData = collectProfileData(imageUrl);

            const validationMessage = validateProfile(profileData);

            if (validationMessage) {
                showMessage(validationMessage, "error");
                return;
            }

            // Do not update account role, status, user_id or password here.
            const { profile_completed, ...updateData } = profileData;

            updateData.profile_completed = true;

            const { data, error } = await supabase
                .from("alumni")
                .update(updateData)
                .eq("user_id", currentUser.id)
                .select("id, profile_completed, profile_image_url")
                .single();

            if (error) throw error;

            alumniProfile = {
                ...alumniProfile,
                ...updateData,
                ...data
            };

            sessionStorage.setItem("maa_profile_completed", "true");

            showMessage(
                "আপনার Alumni Profile সফলভাবে সংরক্ষণ হয়েছে।",
                "success"
            );

        } catch (error) {
            console.error("Profile save error:", error);

            showMessage(
                error.message ||
                "Profile সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।",
                "error"
            );
        } finally {
            setBusy(false);
        }
    });

    // ==========================================
    // INITIALIZE PAGE
    // ==========================================
    initializeDateDropdowns();

    connectAddress("present");
    connectAddress("permanent");

    connectAddressVisibility("present");
    connectAddressVisibility("permanent");

    connectConditionalSections();
    connectSameAddress();

    await initializeGeo();

    try {
        await loadExistingProfile();
    } catch (error) {
        console.error("Profile load error:", error);

        showMessage(
            error.message ||
            "Profile লোড করা যায়নি। Login করে আবার চেষ্টা করুন।",
            "error"
        );
    }
});
