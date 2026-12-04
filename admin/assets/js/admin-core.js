
/* =========================================
   MECHANICAL ALUMNI ASSOCIATION
   ADMIN CORE
========================================= */

document.addEventListener("DOMContentLoaded", function () {
    "use strict";

    const supabase = window.supabaseClient;

    if (!supabase) {
        console.error("Supabase is not configured.");
        return;
    }

    // Current Date
    const currentDate = document.getElementById("currentDate");

    if (currentDate) {
        currentDate.textContent = new Date().toLocaleDateString(
            "en-BD",
            {
                day: "numeric",
                month: "long",
                year: "numeric"
            }
        );
    }

    // Current Year
    const currentYear = document.getElementById("currentYear");

    if (currentYear) {
        currentYear.textContent = new Date().getFullYear();
    }

    // Load Admin Profile
    async function loadAdminProfile() {
        try {
            const { data: { user }, error } =
                await supabase.auth.getUser();

            if (error || !user) {
                console.warn("No authenticated admin found.");
                return;
            }

            const { data: admin, error: adminError } = await supabase
                .from("admin_users")
                .select("full_name, email, role, is_active")
                .eq("user_id", user.id)
                .maybeSingle();

            if (adminError) {
                console.error("Admin profile error:", adminError.message);
                return;
            }

            if (!admin || !admin.is_active) {
                console.warn("Admin account is inactive or not registered.");
                return;
            }

            const adminName = document.getElementById("adminName");
            const welcomeName = document.getElementById("welcomeName");
            const adminRole = document.getElementById("adminRole");

            const name = admin.full_name || user.email;

            if (adminName) adminName.textContent = name;
            if (welcomeName) welcomeName.textContent = name;

            if (adminRole) {
                adminRole.textContent = admin.role
                    .replaceAll("_", " ")
                    .replace(/\b\w/g, char => char.toUpperCase());
            }

        } catch (error) {
            console.error("Dashboard initialization error:", error);
        }
    }

    loadAdminProfile();

});
