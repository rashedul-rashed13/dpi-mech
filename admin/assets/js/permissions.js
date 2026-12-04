
/* =========================================
   MECHANICAL ALUMNI ASSOCIATION
   ADMIN ROLE PERMISSION SYSTEM
========================================= */

document.addEventListener("DOMContentLoaded", async function () {
    "use strict";

    const supabase = window.supabaseClient;
    const LOGIN_URL = "../../login/administration/";

    // =====================================
    // 1. CHECK SUPABASE
    // =====================================

    if (!supabase) {
        console.error("Supabase connection not found.");
        return;
    }

    // =====================================
    // 2. ROLE PERMISSIONS
    // =====================================

    const permissions = {

        super_admin: ["*"],

        general_admin: [
            "about",
            "committee",
            "alumni",
            "alumni-directory",
            "registration",
            "teachers",
            "teacher-management",
            "events",
            "notices",
            "gallery",
            "career",
            "reports"
        ],

        division_admin: [
            "alumni",
            "alumni-directory",
            "registration",
            "events",
            "notices",
            "gallery",
            "reports"
        ],

        finance_admin: [
            "finance",
            "donation",
            "reports"
        ]
    };

    // =====================================
    // 3. GET AUTHENTICATED ADMIN
    // =====================================

    let admin;

    try {

        const { data: { user }, error: userError } =
            await supabase.auth.getUser();

        if (userError || !user) {
            window.location.replace(LOGIN_URL);
            return;
        }

        const { data, error } = await supabase
            .from("admin_users")
            .select("user_id, full_name, email, role, is_active")
            .eq("user_id", user.id)
            .maybeSingle();

        if (error) {
            console.error("Admin permission error:", error.message);
            alert("Unable to verify admin permissions. Please try again.");
            return;
        }

        if (!data || data.is_active !== true) {
            await supabase.auth.signOut();
            window.location.replace(LOGIN_URL);
            return;
        }

        admin = data;

    } catch (error) {

        console.error("Permission verification failed:", error);
        return;
    }

    // =====================================
    // 4. CHECK ADMIN ROLE
    // =====================================

    const role = admin.role;
    const allowedMenus = permissions[role];

    if (!allowedMenus) {
        console.error("Invalid admin role:", role);
        await supabase.auth.signOut();
        window.location.replace(LOGIN_URL);
        return;
    }

    // =====================================
    // 5. MENU NAME DETECTION
    // =====================================

    const menuAliases = {
        "overview": "about",
        "leader-message": "about",
        "mentors": "about",
        "teachers": "teachers",
        "executive": "committee",
        "advisory": "committee",
        "former-leaders": "committee",
        "alumni-directory": "alumni-directory",
        "students": "alumni",
        "student-management": "alumni",
        "teacher-management": "teachers",
        "registration": "registration",
        "events": "events",
        "notices": "notices",
        "gallery": "gallery",
        "career": "career",
        "jobs": "career",
        "donation": "donation",
        "finance": "finance",
        "reports": "reports"
    };

    function getMenuKey(link) {

        const customPermission = link.dataset.permission;

        if (customPermission) {
            return customPermission.toLowerCase();
        }

        const path = new URL(link.href, window.location.origin).pathname;

        const segments = path
            .split("/")
            .filter(Boolean);

        const ignored = [
            "admin",
            "dashboard",
            "index.html"
        ];

        const menuSegment = segments.find(segment =>
            !ignored.includes(segment.toLowerCase())
        );

        if (!menuSegment) return "dashboard";

        const key = menuSegment.toLowerCase();

        return menuAliases[key] || key;
    }

    // =====================================
    // 6. APPLY SIDEBAR PERMISSIONS
    // =====================================

    const sidebarLinks = document.querySelectorAll(
        ".sidebar-nav a.sidebar-link"
    );

    sidebarLinks.forEach(function (link) {

        const menuKey = getMenuKey(link);

        const isAllowed =
            allowedMenus.includes("*") ||
            allowedMenus.includes(menuKey) ||
            menuKey === "dashboard";

        if (!isAllowed) {
            link.style.display = "none";
            link.setAttribute("aria-hidden", "true");
        } else {
            link.style.display = "";
            link.removeAttribute("aria-hidden");
        }

    });

    // =====================================
    // 7. HIDE EMPTY MENU GROUPS
    // =====================================

    document.querySelectorAll(
        ".sidebar-nav li, .sidebar-nav .sidebar-dropdown"
    ).forEach(function (group) {

        const visibleLinks = group.querySelectorAll(
            "a.sidebar-link:not([style*='display: none'])"
        );

        const allLinks = group.querySelectorAll("a.sidebar-link");

        if (allLinks.length > 0 && visibleLinks.length === 0) {
            group.style.display = "none";
        }

    });

    // =====================================
    // 8. SAVE VERIFIED ADMIN PROFILE
    // =====================================

    window.currentAdmin = admin;

    document.dispatchEvent(
        new CustomEvent("admin:permissions-ready", {
            detail: {
                role: admin.role,
                admin: admin
            }
        })
    );

    console.log("Admin permissions applied:", role);

});
