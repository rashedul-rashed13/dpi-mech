
/* =========================================
   MECHANICAL ALUMNI ASSOCIATION
   ADMIN AUTH GUARD
========================================= */

document.addEventListener("DOMContentLoaded", async function () {
    "use strict";

    const supabase = window.supabaseClient;

    const LOGIN_URL = "../../login/administration/";

    if (!supabase) {
        document.body.innerHTML =
            "<h2>Admin System Not Configured</h2><p>Supabase configuration is required.</p>";
        return;
    }

    try {
        const { data: { session }, error } =
            await supabase.auth.getSession();

        if (error || !session) {
            window.location.replace(LOGIN_URL);
            return;
        }

        const { data: admin, error: adminError } = await supabase
            .from("admin_users")
            .select("user_id, role, is_active")
            .eq("user_id", session.user.id)
            .maybeSingle();

        if (adminError || !admin || admin.is_active !== true) {
            await supabase.auth.signOut();
            window.location.replace(LOGIN_URL);
            return;
        }

        const allowedRoles = [
            "super_admin",
            "general_admin",
            "division_admin",
            "finance_admin"
        ];

        if (!allowedRoles.includes(admin.role)) {
            await supabase.auth.signOut();
            window.location.replace(LOGIN_URL);
            return;
        }

        window.currentAdmin = admin;

        console.log("Admin authentication verified.");

    } catch (error) {
        console.error("Authentication error:", error);
        window.location.replace(LOGIN_URL);
    }
});
