
/* =========================================
   MECHANICAL ALUMNI ASSOCIATION
   ADMIN ROLE PERMISSIONS
========================================= */

document.addEventListener("DOMContentLoaded", function () {
    "use strict";

    const admin = window.currentAdmin;

    if (!admin) {
        console.warn("Admin role not loaded yet.");
        return;
    }

    const role = admin.role;

    const menuPermissions = {
        super_admin: ["*"],

        general_admin: [
            "about",
            "committee",
            "alumni-directory",
            "registration",
            "teacher-management",
            "events",
            "notices",
            "gallery",
            "career",
            "reports"
        ],

        division_admin: [
            "alumni-directory",
            "registration",
            "events",
            "notices",
            "gallery",
            "reports"
        ],

        finance_admin: [
            "donation",
            "finance",
            "reports"
        ]
    };

    const allowedMenus = menuPermissions[role] || [];

    document.querySelectorAll(".sidebar-nav a.sidebar-link").forEach(link => {
        if (allowedMenus.includes("*")) return;

        const href = link.getAttribute("href") || "";

        const menuKey = href
            .replace(/^(\.\.\/)+/, "")
            .replace(/\/$/, "")
            .split("/")
            .pop();

        const alwaysAllowed = [
            "index.html",
            "dashboard"
        ];

        if (
            !alwaysAllowed.includes(menuKey) &&
            !allowedMenus.includes(menuKey)
        ) {
            link.style.display = "none";
        }
    });

    console.log("Admin menu permissions applied:", role);
});
