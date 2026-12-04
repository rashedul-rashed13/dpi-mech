
/* =========================================
   MECHANICAL ALUMNI ASSOCIATION
   ALUMNI APPROVAL SYSTEM
========================================= */

(function () {
    "use strict";

    const supabase = window.supabaseClient;

    if (!supabase) {
        console.error("Supabase connection not found.");
        return;
    }

    // =====================================
    // 1. UPDATE ALUMNI STATUS
    // =====================================

    async function updateAlumniStatus(id, newStatus) {

        if (!id) {
            alert("Alumni ID is missing.");
            return false;
        }

        if (!["approved", "rejected"].includes(newStatus)) {
            alert("Invalid status.");
            return false;
        }

        const actionText = newStatus === "approved"
            ? "approve"
            : "reject";

        const confirmed = confirm(
            "Are you sure you want to " + actionText + " this alumni?"
        );

        if (!confirmed) return false;

        try {

            const { data: { user }, error: userError } =
                await supabase.auth.getUser();

            if (userError || !user) {
                alert("Your session has expired. Please login again.");
                return false;
            }

            const { data, error } = await supabase
                .from("alumni")
                .update({ status: newStatus })
                .eq("id", id)
                .eq("status", "pending")
                .select("id, full_name, status")
                .maybeSingle();

            if (error) {
                console.error("Alumni status update error:", error);
                alert("Update failed: " + error.message);
                return false;
            }

            if (!data) {
                alert(
                    "No record updated. This alumni may not be pending, " +
                    "or your account does not have permission."
                );
                return false;
            }

            alert(
                data.full_name + " has been " +
                newStatus + " successfully."
            );

            // Refresh the alumni list if available
            if (typeof window.loadAlumniRecords === "function") {
                await window.loadAlumniRecords();
            } else {
                window.location.reload();
            }

            return true;

        } catch (error) {

            console.error("Approval system error:", error);
            alert("Something went wrong. Please try again.");

            return false;
        }
    }

    // =====================================
    // 2. PUBLIC FUNCTIONS
    // =====================================

    window.approveAlumni = function (id) {
        return updateAlumniStatus(id, "approved");
    };

    window.rejectAlumni = function (id) {
        return updateAlumniStatus(id, "rejected");
    };

    console.log("Alumni approval system initialized.");

})();
