
/* ==========================================
   MECHANICAL ALUMNI ASSOCIATION
   ALUMNI DETAILS & EDIT SYSTEM
========================================== */

(function () {
    "use strict";

    const supabase = window.supabaseClient;

    const $ = (id) => document.getElementById(id);

    const loading = $("detailsLoading");
    const errorBox = $("detailsError");
    const errorMessage = $("errorMessage");
    const content = $("detailsContent");

    const editButton = $("editButton");
    const cancelButton = $("cancelEditButton");
    const saveButton = $("saveButton");
    const footerSaveButton = $("footerSaveButton");
    const saveFooter = $("saveFooter");

    const editableFields = [
        "full_name",
        "email",
        "phone",
        "department",
        "passing_year",
        "present_address",
        "permanent_address",
        "status"
    ];

    let originalData = null;
    let alumniId = null;
    let isSaving = false;

    /* GET ALUMNI ID FROM URL */

    function getAlumniId() {
        const params = new URLSearchParams(window.location.search);
        return params.get("id");
    }

    /* SHOW ERROR */

    function showError(message) {
        loading.hidden = true;
        content.hidden = true;
        errorBox.hidden = false;
        errorMessage.textContent = message;
    }

    /* FORMAT DATE */

    function formatDate(value) {
        if (!value) return "Not available";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return "Not available";
        }

        return date.toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "long",
            year: "numeric"
        });
    }

    /* SET FIELD VALUE */

    function setValue(id, value) {
        const field = $(id);
        if (!field) return;

        field.value = value ?? "";
    }

    /* GET FIELD VALUE */

    function getValue(id) {
        const field = $(id);
        return field ? field.value.trim() : "";
    }

    /* DISPLAY STATUS */

    function displayStatus(status) {
        const badge = $("alumniStatus");

        badge.textContent = status || "Pending";

        badge.className = "admin-status";

        const normalized = String(status || "pending").toLowerCase();

        if (normalized === "approved") {
            badge.classList.add("status-approved");
        } else if (normalized === "rejected") {
            badge.classList.add("status-rejected");
        } else {
            badge.classList.add("status-pending");
        }
    }

    /* LOAD ALUMNI DATA */

    async function loadAlumniDetails() {
        try {
            if (!supabase) {
                throw new Error("Supabase connection is unavailable.");
            }

            alumniId = getAlumniId();

            if (!alumniId) {
                throw new Error("Alumni ID is missing from the URL.");
            }

            const { data, error } = await supabase
                .from("alumni")
                .select("*")
                .eq("id", alumniId)
                .single();

            if (error) throw error;

            if (!data) {
                throw new Error("Alumni record was not found.");
            }

            originalData = { ...data };

            renderDetails(data);

            loading.hidden = true;
            errorBox.hidden = true;
            content.hidden = false;

        } catch (error) {
            console.error("Alumni details error:", error);
            showError(error.message || "Unable to load alumni information.");
        }
    }

    /* RENDER DATA */

    function renderDetails(data) {
        setValue("full_name", data.full_name);
        setValue("email", data.email);
        setValue("phone", data.phone);
        setValue("department", data.department);
        setValue("passing_year", data.passing_year);
        setValue("present_address", data.present_address);
        setValue("permanent_address", data.permanent_address);
        setValue("alumni_id", data.id);
        setValue("status", data.status || "pending");
        setValue("created_at", formatDate(data.created_at));

        $("alumniName").textContent = data.full_name || "Alumni Name";
        $("alumniEmail").textContent = data.email || "No email available";

        $("profileImage").src =
            data.profile_image_url || "../assets/images/default-avatar.png";

        $("profileImage").onerror = function () {
            this.onerror = null;
            this.src = "../assets/images/default-avatar.png";
        };

        displayStatus(data.status || "pending");
    }

    /* ENABLE EDIT MODE */

    function enableEditMode() {
        editableFields.forEach((id) => {
            const field = $(id);
            if (field) field.disabled = false;
        });

        editButton.hidden = true;
        cancelButton.hidden = false;
        saveButton.hidden = false;
        saveFooter.hidden = false;
    }

    /* DISABLE EDIT MODE */

    function disableEditMode() {
        editableFields.forEach((id) => {
            const field = $(id);
            if (field) field.disabled = true;
        });

        editButton.hidden = false;
        cancelButton.hidden = true;
        saveButton.hidden = true;
        saveFooter.hidden = true;
    }

    /* CANCEL EDIT */

    function cancelEdit() {
        if (!originalData) return;

        renderDetails(originalData);
        disableEditMode();
    }

    /* VALIDATE DATA */

    function validateData(data) {
        if (!data.full_name) {
            alert("Please enter the full name.");
            return false;
        }

        if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
            alert("Please enter a valid email address.");
            return false;
        }

        if (
            data.passing_year &&
            (!Number.isInteger(data.passing_year) ||
             data.passing_year < 1900 ||
             data.passing_year > new Date().getFullYear())
        ) {
            alert("Please enter a valid passing year.");
            return false;
        }

        if (!["pending", "approved", "rejected"].includes(data.status)) {
            alert("Invalid alumni status.");
            return false;
        }

        return true;
    }

    /* SAVE CHANGES */

    async function saveChanges() {
        if (isSaving || !originalData) return;

        const updateData = {
            full_name: getValue("full_name"),
            email: getValue("email") || null,
            phone: getValue("phone") || null,
            department: getValue("department") || null,
            passing_year: getValue("passing_year")
                ? Number(getValue("passing_year"))
                : null,
            present_address: getValue("present_address") || null,
            permanent_address: getValue("permanent_address") || null,
            status: getValue("status")
        };

        if (!validateData(updateData)) return;

        const confirmed = confirm(
            "Are you sure you want to save these changes?"
        );

        if (!confirmed) return;

        try {
            isSaving = true;

            saveButton.disabled = true;
            footerSaveButton.disabled = true;

            saveButton.innerHTML =
                '<i class="fas fa-spinner fa-spin"></i> Saving...';

            const { data, error } = await supabase
                .from("alumni")
                .update(updateData)
                .eq("id", alumniId)
                .select("*")
                .single();

            if (error) throw error;

            if (!data) {
                throw new Error("No updated record was returned.");
            }

            originalData = { ...data };

            renderDetails(data);
            disableEditMode();

            alert("Alumni information updated successfully.");

        } catch (error) {
            console.error("Alumni update error:", error);

            alert(
                "Unable to update alumni information.\n\n" +
                (error.message || "Please check your permissions.")
            );

        } finally {
            isSaving = false;

            saveButton.disabled = false;
            footerSaveButton.disabled = false;

            saveButton.innerHTML =
                '<i class="fas fa-save"></i> Save Changes';
        }
    }

    /* EVENT LISTENERS */

    editButton.addEventListener("click", enableEditMode);

    cancelButton.addEventListener("click", cancelEdit);

    saveButton.addEventListener("click", saveChanges);

    footerSaveButton.addEventListener("click", saveChanges);

    /* INITIALIZE */

    document.addEventListener("DOMContentLoaded", loadAlumniDetails);

})();
