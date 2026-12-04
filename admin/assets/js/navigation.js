
/* =========================================
   MECHANICAL ALUMNI ASSOCIATION
   ADMIN NAVIGATION
========================================= */

document.addEventListener("DOMContentLoaded", function () {
    "use strict";

    const sidebar = document.getElementById("adminSidebar");
    const sidebarToggle = document.getElementById("sidebarToggle");
    const overlay = document.getElementById("sidebarOverlay");

    const profileButton = document.getElementById("profileButton");
    const profileDropdown = document.getElementById("profileDropdown");

    const logoutButton = document.getElementById("logoutButton");

    // Sidebar Toggle
    function toggleSidebar() {
        if (sidebar) sidebar.classList.toggle("active");
        if (overlay) overlay.classList.toggle("active");
    }

    if (sidebarToggle) {
        sidebarToggle.addEventListener("click", toggleSidebar);
    }

    if (overlay) {
        overlay.addEventListener("click", function () {
            sidebar?.classList.remove("active");
            overlay.classList.remove("active");
        });
    }

    // Profile Dropdown
    if (profileButton && profileDropdown) {
        profileButton.addEventListener("click", function (event) {
            if (event.target.closest("#profileDropdown")) return;

            profileDropdown.classList.toggle("active");
        });

        document.addEventListener("click", function (event) {
            if (!profileButton.contains(event.target)) {
                profileDropdown.classList.remove("active");
            }
        });
    }

    // Logout
    if (logoutButton) {
        logoutButton.addEventListener("click", async function () {
            const confirmed = confirm("Are you sure you want to logout?");

            if (!confirmed) return;

            const supabase = window.supabaseClient;

            if (!supabase) {
                window.location.replace("../../login/administration/");
                return;
            }

            const { error } = await supabase.auth.signOut();

            if (error) {
                alert("Logout failed. Please try again.");
                console.error(error);
                return;
            }

            window.location.replace("../../login/administration/");
        });
    }

});
