
document.addEventListener("DOMContentLoaded", async () => {
    "use strict";

    const SUPABASE_URL = "https://cszefgpvuwkcbxgirwgc.supabase.co";
    const SUPABASE_KEY = "sb_publishable_qN9-0iHThton1Tc-wohN8A_c3vLubYA";

    const $ = id => document.getElementById(id);
    const form = $("registrationForm");
    const submitButton = $("submitProfile");

    let db = window.supabaseClient || null;
    let currentUser = null;
    let alumni = null;

    // ======================================
    // SUPABASE INITIALIZATION + DIAGNOSTICS
    // ======================================
    if (!db && window.supabase?.createClient) {
        try {
            db = window.supabase.createClient(
                SUPABASE_URL,
                SUPABASE_KEY
            );
            window.supabaseClient = db;
        } catch (error) {
            console.error("Supabase initialization:", error);
        }
    }

    function message(text, type = "info") {
        const box = $("formMessage");
        if (!box) {
            alert(text);
            return;
        }

        box.hidden = false;
        box.className = `form-message ${type}`;
        box.textContent = text;
        box.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    if (!db) {
        console.error("Supabase client unavailable.", {
            supabaseLibraryLoaded: Boolean(window.supabase),
            configLoaded: Boolean(window.supabaseClient)
        });

        message(
            "Supabase কানেকশন তৈরি হয়নি। ইন্টারনেট, Supabase CDN এবং config file-এর path পরীক্ষা করুন।",
            "error"
        );
        return;
    }

    // ======================================
    // HELPERS
    // ======================================
    const val = id => $(id)?.value?.trim() || "";
    const isChecked = id => Boolean($(id)?.checked);

    function setVal(id, value) {
        const el = $(id);
        if (!el || value === null || value === undefined) return;

        const v = String(value);

        if (el.tagName === "SELECT" && v &&
            ![...el.options].some(o => o.value === v)) {
            el.add(new Option(v, v));
        }

        el.value = v;
    }

    function setCheck(id, value) {
        if ($(id)) $(id).checked = Boolean(value);
    }

    function setRadio(name, value) {
        const radio = document.querySelector(
            `input[name="${name}"][value="${value}"]`
        );
        if (radio) radio.checked = true;
    }

    function radioValue(name) {
        return document.querySelector(
            `input[name="${name}"]:checked`
        )?.value || "";
    }

    function toggle(id, visible) {
        if ($(id)) $(id).hidden = !visible;
    }

    function fillSelect(id, placeholder, items) {
        const select = $(id);
        if (!select) return;

        const previous = select.value;
        select.innerHTML = "";
        select.add(new Option(placeholder, ""));

        items.forEach(item => {
            const value = typeof item === "string" ? item : item.value;
            const label = typeof item === "string" ? item : item.label;
            select.add(new Option(label, value));
        });

        if ([...select.options].some(o => o.value === previous)) {
            select.value = previous;
        }
    }

    // ======================================
    // DATE AND YEAR SELECTS
    // ======================================
    function initializeSelects() {
        fillSelect(
            "dobDay",
            "Day",
            Array.from({ length: 31 }, (_, i) =>
                String(i + 1).padStart(2, "0")
            )
        );

        fillSelect("dobMonth", "Month", [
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

        const year = new Date().getFullYear();

        fillSelect(
            "dobYear",
            "Year",
            Array.from({ length: year - 1929 }, (_, i) =>
                String(year - i)
            )
        );

        const passingYears = Array.from(
            { length: year - 1979 },
            (_, i) => String(year - i)
        );

        [
            "diplomaPassingYear",
            "alliedPassingYear",
            "makeupPassingYear"
        ].forEach(id => fillSelect(id, "Passing Year", passingYears));

        const sessions = [];
        for (let y = year; y >= 1980; y--) {
            sessions.push(`${y}-${y + 1}`);
        }
        fillSelect("diplomaSession", "Select Session", sessions);

        if ($("currentYear")) {
            $("currentYear").textContent = year;
        }

        // City Corporation ward list: 01-99 and Others.
        [
            "presentCityWard",
            "permanentCityWard",
            "presentMunicipalityWard",
            "permanentMunicipalityWard"
        ].forEach(id => {
            const options = Array.from({ length: 99 }, (_, i) =>
                String(i + 1).padStart(2, "0")
            );
            options.push("Others");
            fillSelect(id, "Select Ward", options);
        });
    }

    // ======================================
    // ADDRESS SECTION VISIBILITY
    // ======================================
    const addressParts = [
        "AddressType", "City", "CityWard", "CityWardOther",
        "Division", "District", "Upazila", "UnionMunicipality",
        "MunicipalityWard", "MunicipalityWardOther",
        "PostOffice", "PostCode", "Address"
    ];

    function updateAddress(prefix) {
        const type = val(`${prefix}AddressType`).toLowerCase();
        const city = type.includes("city");
        const selectedCityWard = val(`${prefix}CityWard`).toLowerCase();
        const selectedMunicipalityWard =
            val(`${prefix}MunicipalityWard`).toLowerCase();

        toggle(`${prefix}CityGroup`, city);
        toggle(`${prefix}CityWardGroup`, city);
        toggle(
            `${prefix}CityWardOtherGroup`,
            city && selectedCityWard === "others"
        );

        toggle(`${prefix}DivisionGroup`, !city);
        toggle(`${prefix}DistrictGroup`, !city);
        toggle(`${prefix}UpazilaGroup`, !city);
        toggle(`${prefix}UnionMunicipalityGroup`, !city);
        toggle(`${prefix}MunicipalityWardGroup`, !city);
        toggle(
            `${prefix}MunicipalityWardOtherGroup`,
            !city && selectedMunicipalityWard === "others"
        );
    }

    ["present", "permanent"].forEach(prefix => {
        [
            `${prefix}AddressType`,
            `${prefix}CityWard`,
            `${prefix}MunicipalityWard`
        ].forEach(id => {
            $(id)?.addEventListener("change", () => updateAddress(prefix));
        });
    });

    // ======================================
    // BANGLADESH DIVISION / DISTRICT / UPAZILA
    // ======================================
    const divisions = [
        "Barishal", "Chattogram", "Dhaka", "Khulna",
        "Mymensingh", "Rajshahi", "Rangpur", "Sylhet"
    ];

    const districtMap = {
        Barishal: ["Barguna", "Barishal", "Bhola", "Jhalokati", "Patuakhali", "Pirojpur"],
        Chattogram: ["Bandarban", "Brahmanbaria", "Chandpur", "Chattogram", "Cumilla", "Cox's Bazar", "Feni", "Khagrachhari", "Lakshmipur", "Noakhali", "Rangamati"],
        Dhaka: ["Dhaka", "Faridpur", "Gazipur", "Gopalganj", "Kishoreganj", "Madaripur", "Manikganj", "Munshiganj", "Narayanganj", "Narsingdi", "Rajbari", "Shariatpur", "Tangail"],
        Khulna: ["Bagerhat", "Chuadanga", "Jashore", "Jhenaidah", "Khulna", "Kushtia", "Magura", "Meherpur", "Narail", "Satkhira"],
        Mymensingh: ["Jamalpur", "Mymensingh", "Netrokona", "Sherpur"],
        Rajshahi: ["Bogura", "Chapainawabganj", "Joypurhat", "Naogaon", "Natore", "Pabna", "Rajshahi", "Sirajganj"],
        Rangpur: ["Dinajpur", "Gaibandha", "Kurigram", "Lalmonirhat", "Nilphamari", "Panchagarh", "Rangpur", "Thakurgaon"],
        Sylhet: ["Habiganj", "Moulvibazar", "Sunamganj", "Sylhet"]
    };

    const upazilaCache = {};

    divisions.forEach(division => {
        ["presentDivision", "permanentDivision"].forEach(id => {
            if ($(id) && ![...$(id).options].some(o => o.value === division)) {
                $(id).add(new Option(division, division));
            }
        });
    });

    async function loadUpazilas(prefix, district) {
        const target = $(`${prefix}Upazila`);
        if (!target) return;

        fillSelect(`${prefix}Upazila`, "Loading Upazilas...", []);

        if (!district) {
            fillSelect(`${prefix}Upazila`, "Select Upazila", []);
            return;
        }

        try {
            if (!upazilaCache[district]) {
                const url = `https://bdapis.com/api/v1.2/district/${encodeURIComponent(district.toLowerCase())}`;
                const response = await fetch(url);

                if (!response.ok) throw new Error("Location service unavailable");

                const json = await response.json();
                const data = Array.isArray(json.data) ? json.data : [];
                const first = data[0] || {};

                let list = first.upazilla || first.upazila || [];

                if (!Array.isArray(list)) list = [];

                upazilaCache[district] = list.map(item =>
                    typeof item === "string" ? item :
                    item.upazilla || item.upazila || item.name
                ).filter(Boolean);
            }

            fillSelect(
                `${prefix}Upazila`,
                "Select Upazila",
                upazilaCache[district]
            );
        } catch (error) {
            console.warn("Upazila API:", error);
            fillSelect(`${prefix}Upazila`, "Enter Upazila below if needed", []);
        }
    }

    ["present", "permanent"].forEach(prefix => {
        $(`${prefix}Division`)?.addEventListener("change", () => {
            const division = val(`${prefix}Division`);
            const districts = districtMap[division] || [];

            fillSelect(`${prefix}District`, "Select District", districts);
            fillSelect(`${prefix}Upazila`, "Select Upazila", []);
        });

        $(`${prefix}District`)?.addEventListener("change", () => {
            loadUpazilas(prefix, val(`${prefix}District`));
        });
    });

    // ======================================
    // CONDITIONAL FORM SECTIONS
    // ======================================
    function updateConditionalSections() {
        toggle("diplomaFields", isChecked("diplomaCheck"));
        toggle("alliedFields", isChecked("alliedCheck"));

        toggle(
            "alliedPolytechnicOtherGroup",
            val("alliedPolytechnic").toLowerCase() === "other"
        );

        const higher = isChecked("higherStudiesCheck");
        const job = isChecked("jobCheck");
        const business = isChecked("businessCheck");
        const other = isChecked("otherStatusCheck");

        toggle("higherStudiesFields", higher);
        toggle("higherStudiesDepartmentGroup", higher);

        toggle("jobFields", job);
        toggle("organizationNameGroup", job);
        toggle("designationGroup", job);
        toggle("jobDepartmentGroup", job);
        toggle("jobLocationGroup", job);

        toggle("businessFields", business);
        toggle("businessTypeGroup", business);
        toggle("otherStatusFields", other);

        toggle("contactFields", radioValue("contactVisibility") === "yes");
    }

    [
        "diplomaCheck", "alliedCheck", "alliedPolytechnic",
        "higherStudiesCheck", "jobCheck", "businessCheck",
        "otherStatusCheck"
    ].forEach(id => {
        $(id)?.addEventListener("change", updateConditionalSections);
    });

    document.querySelectorAll('input[name="contactVisibility"]').forEach(el => {
        el.addEventListener("change", updateConditionalSections);
    });

    // ======================================
    // SAME ADDRESS
    // ======================================
    function copyPresentToPermanent() {
        addressParts.forEach(part => {
            const from = $(`present${part}`);
            const to = $(`permanent${part}`);
            if (!from || !to) return;

            if (to.tagName === "SELECT" && from.value &&
                ![...to.options].some(o => o.value === from.value)) {
                to.add(new Option(from.value, from.value));
            }

            to.value = from.value;
        });

        updateAddress("permanent");
    }

    $("sameAddress")?.addEventListener("change", () => {
        if (isChecked("sameAddress")) copyPresentToPermanent();
    });

    addressParts.forEach(part => {
        [`present${part}`].forEach(id => {
            $(id)?.addEventListener("input", () => {
                if (isChecked("sameAddress")) copyPresentToPermanent();
            });
            $(id)?.addEventListener("change", () => {
                if (isChecked("sameAddress")) copyPresentToPermanent();
            });
        });
    });

    // ======================================
    // PHOTO PREVIEW
    // ======================================
    $("photo")?.addEventListener("change", event => {
        const file = event.target.files?.[0];
        if (!file) return;

        const allowed = ["image/jpeg", "image/png", "image/webp"];

        if (!allowed.includes(file.type)) {
            message("শুধু JPG, PNG অথবা WebP ছবি ব্যবহার করুন।", "error");
            event.target.value = "";
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            message("ছবির সাইজ 2 MB-এর বেশি হতে পারবে না।", "error");
            event.target.value = "";
            return;
        }

        const preview = $("photoPreview");
        if (preview) {
            preview.src = URL.createObjectURL(file);
        }
    });

    // ======================================
    // DATE OF BIRTH
    // ======================================
    function dateOfBirth() {
        const day = val("dobDay");
        const month = val("dobMonth");
        const year = val("dobYear");

        if (!day || !month || !year) return "";

        const date = new Date(+year, +month - 1, +day);

        if (
            date.getFullYear() !== +year ||
            date.getMonth() !== +month - 1 ||
            date.getDate() !== +day
        ) return null;

        return `${year}-${month}-${day}`;
    }

    // ======================================
    // LOAD USER + ALUMNI RECORD
    // ======================================
    async function loadProfile() {
        const { data: sessionResult, error: sessionError } =
            await db.auth.getSession();

        if (sessionError) throw sessionError;

        const session = sessionResult?.session;

        if (!session) {
            message("আগে Student Login করুন।", "error");
            setTimeout(() => {
                window.location.href = "/login/student/";
            }, 1600);
            return;
        }

        currentUser = session.user;

        const { data, error } = await db
            .from("alumni")
            .select("*")
            .eq("user_id", currentUser.id)
            .maybeSingle();

        if (error) throw error;

        if (!data) {
            message(
                "এই Login Account-এর সঙ্গে Alumni Profile যুক্ত নেই। Admin-এর সঙ্গে যোগাযোগ করুন।",
                "error"
            );
            if (submitButton) submitButton.disabled = true;
            return;
        }

        alumni = data;

        // Restore saved data.
        const columns = {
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

        Object.entries(columns).forEach(([column, id]) => {
            setVal(id, data[column]);
        });

        setCheck("sameAddress", data.same_address);
        setCheck("diplomaCheck", data.diploma_completed);
        setCheck("alliedCheck", data.allied_completed);
        setCheck("higherStudiesCheck", data.status_higher_studies);
        setCheck("jobCheck", data.status_job);
        setCheck("businessCheck", data.status_business);
        setCheck("otherStatusCheck", data.status_other);

        setRadio(
            "contactVisibility",
            data.contact_visibility ? "yes" : "no"
        );

        if (data.date_of_birth) {
            const [year, month, day] = data.date_of_birth.split("-");
            setVal("dobDay", day);
            setVal("dobMonth", month);
            setVal("dobYear", year);
        }

        if (data.profile_image_url && $("photoPreview")) {
            $("photoPreview").src = data.profile_image_url;
        }

        updateAddress("present");
        updateAddress("permanent");
        updateConditionalSections();

        if (isChecked("sameAddress")) copyPresentToPermanent();

        message(
            data.profile_completed
                ? "আগের Profile লোড হয়েছে। তথ্য আপডেট করতে পারবেন।"
                : "আপনার Account পাওয়া গেছে। Profile সম্পূর্ণ করুন।",
            "success"
        );
    }

    // ======================================
    // ADDRESS DATA COLLECTION
    // ======================================
    function addressData(prefix) {
        return {
            [`${prefix}_address_type`]: val(`${prefix}AddressType`),
            [`${prefix}_city`]: val(`${prefix}City`),
            [`${prefix}_city_ward`]: val(`${prefix}CityWard`),
            [`${prefix}_city_ward_other`]: val(`${prefix}CityWardOther`),
            [`${prefix}_division`]: val(`${prefix}Division`),
            [`${prefix}_district`]: val(`${prefix}District`),
            [`${prefix}_upazila`]: val(`${prefix}Upazila`),
            [`${prefix}_union_municipality`]: val(`${prefix}UnionMunicipality`),
            [`${prefix}_municipality_ward`]: val(`${prefix}MunicipalityWard`),
            [`${prefix}_municipality_ward_other`]: val(`${prefix}MunicipalityWardOther`),
            [`${prefix}_post_office`]: val(`${prefix}PostOffice`),
            [`${prefix}_post_code`]: val(`${prefix}PostCode`),
            [`${prefix}_address`]: val(`${prefix}Address`)
        };
    }

    // ======================================
    // CLOUDINARY PHOTO UPLOAD
    // ======================================
    async function uploadPhoto() {
        const file = $("photo")?.files?.[0];

        if (!file) return alumni?.profile_image_url || null;

        const body = new FormData();
        body.append("photo", file);

        const { data, error } = await db.functions.invoke(
            "upload-alumni-photo",
            { body }
        );

        if (error) throw new Error(error.message);
        if (!data?.success || !data?.image_url) {
            throw new Error("Photo upload response is invalid.");
        }

        return data.image_url;
    }

    // ======================================
    // BUILD DATABASE UPDATE
    // ======================================
    function collectData(imageUrl) {
        const dob = dateOfBirth();

        const data = {
            full_name: val("fullName"),
            father_name: val("fatherName"),
            mother_name: val("motherName"),
            date_of_birth: dob,
            blood_group: val("bloodGroup"),
            phone: val("phone"),
            email: val("email"),

            ...addressData("present"),
            ...addressData("permanent"),

            same_address: isChecked("sameAddress"),

            diploma_completed: isChecked("diplomaCheck"),
            diploma_department: val("diplomaDepartment") || null,
            diploma_session: val("diplomaSession") || null,
            diploma_roll: val("diplomaRoll"),
            diploma_registration: val("diplomaReg"),
            diploma_cgpa: val("diplomaCGPA") ? Number(val("diplomaCGPA")) : null,
            diploma_passing_year: val("diplomaPassingYear") ? Number(val("diplomaPassingYear")) : null,

            allied_completed: isChecked("alliedCheck"),
            allied_polytechnic: val("alliedPolytechnic"),
            allied_polytechnic_other: val("alliedPolytechnicOther"),
            allied_department: val("alliedDepartment") || null,
            allied_board_roll: val("boardRoll"),
            allied_board_registration: val("boardReg"),
            allied_cgpa: val("alliedCGPA") ? Number(val("alliedCGPA")) : null,
            allied_passing_year: val("alliedPassingYear") ? Number(val("alliedPassingYear")) : null,
            makeup_roll: val("makeupRoll"),
            makeup_registration: val("makeupReg"),
            makeup_passing_year: val("makeupPassingYear") ? Number(val("makeupPassingYear")) : null,

            status_higher_studies: isChecked("higherStudiesCheck"),
            status_job: isChecked("jobCheck"),
            status_business: isChecked("businessCheck"),
            status_other: isChecked("otherStatusCheck"),

            institute_name: val("instituteName"),
            higher_studies_department: val("higherStudiesDepartment"),
            service_type: val("serviceType"),
            organization_name: val("organizationName"),
            designation: val("designation"),
            job_department: val("jobDepartment"),
            job_location: val("jobLocation"),
            business_name: val("businessName"),
            business_type: val("businessType"),
            other_status: val("otherStatus"),

            suggestions: val("suggestions"),

            contact_visibility: radioValue("contactVisibility") === "yes",
            whatsapp: val("whatsapp"),
            public_email: val("publicEmail"),
            facebook: val("facebook"),
            linkedin: val("linkedin"),
            instagram: val("instagram"),

            profile_completed: true
        };

        if (imageUrl) data.profile_image_url = imageUrl;

        return data;
    }

    // ======================================
    // VALIDATION
    // ======================================
    function validate(data) {
        if (!data.full_name) return "আপনার পূর্ণ নাম লিখুন।";
        if (!data.phone) return "Contact Number লিখুন।";
        if (!data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
            return "সঠিক Email Address লিখুন।";
        }
        if (!data.date_of_birth) return "সঠিক Date of Birth নির্বাচন করুন।";
        if (!data.blood_group) return "Blood Group নির্বাচন করুন।";

        if (!data.present_address_type || !data.present_address) {
            return "Present Address-এর প্রয়োজনীয় তথ্য পূরণ করুন।";
        }
        if (!data.permanent_address_type || !data.permanent_address) {
            return "Permanent Address-এর প্রয়োজনীয় তথ্য পূরণ করুন।";
        }

        if (!data.diploma_completed && !data.allied_completed) {
            return "Diploma অথবা Allied Group-এর অন্তত একটি নির্বাচন করুন।";
        }

        if (data.diploma_completed) {
            if (data.diploma_department !== "70") {
                return "Diploma Department হিসেবে Mechanical Technology নির্বাচন করুন।";
            }
            if (!data.diploma_passing_year) return "Diploma Passing Year নির্বাচন করুন।";
            if (data.diploma_cgpa !== null &&
                (data.diploma_cgpa < 0 || data.diploma_cgpa > 4)) {
                return "Diploma CGPA 0 থেকে 4-এর মধ্যে দিন।";
            }
        }

        if (data.allied_completed) {
            if (!data.allied_department) return "Allied Department নির্বাচন করুন।";
            if (!data.allied_passing_year) return "Allied Passing Year নির্বাচন করুন。";
            if (data.allied_cgpa !== null &&
                (data.allied_cgpa < 0 || data.allied_cgpa > 4)) {
                return "Allied CGPA 0 থেকে 4-এর মধ্যে দিন।";
            }
        }

        if (data.status_higher_studies && !data.institute_name) {
            return "Higher Studies-এর Institute Name লিখুন।";
        }
        if (data.status_job && !data.organization_name) {
            return "Organization Name লিখুন।";
        }
        if (data.status_business && !data.business_name) {
            return "Business Name লিখুন।";
        }
        if (data.status_other && !data.other_status) {
            return "Other Status-এর বিবরণ লিখুন।";
        }

        return "";
    }

    // ======================================
    // SUBMIT PROFILE
    // ======================================
    form?.addEventListener("submit", async event => {
        event.preventDefault();

        if (!currentUser || !alumni) {
            message("আপনার Alumni Account পাওয়া যায়নি।", "error");
            return;
        }

        if (isChecked("sameAddress")) copyPresentToPermanent();

        const dob = dateOfBirth();
        if (dob === null) {
            message("সঠিক Date of Birth নির্বাচন করুন।", "error");
            return;
        }

        submitButton.disabled = true;
        submitButton.textContent = "Saving Profile...";

        try {
            const imageUrl = await uploadPhoto();
            const data = collectData(imageUrl);
            const errorText = validate(data);

            if (errorText) {
                message(errorText, "error");
                return;
            }

            const { error } = await db
                .from("alumni")
                .update(data)
                .eq("user_id", currentUser.id);

            if (error) throw error;

            alumni = { ...alumni, ...data };
            sessionStorage.setItem("maa_profile_completed", "true");

            message("আপনার Profile সফলভাবে সংরক্ষণ হয়েছে।", "success");

        } catch (error) {
            console.error("Profile save failed:", error);
            message(
                error.message || "Profile সংরক্ষণ করা যায়নি।",
                "error"
            );
        } finally {
            submitButton.disabled = false;
            submitButton.textContent = "Save Profile";
        }
    });

    // ======================================
    // START PAGE
    // ======================================
    initializeSelects();

    ["present", "permanent"].forEach(prefix => {
        updateAddress(prefix);
    });

    updateConditionalSections();

    try {
        await loadProfile();
    } catch (error) {
        console.error("Registration page initialization:", error);

        message(
            "Supabase সংযোগ হয়েছে, কিন্তু Profile লোড করা যায়নি: " +
            (error.message || "Unknown error"),
            "error"
        );
    }
});
