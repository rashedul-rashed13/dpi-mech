
/* =========================================
   MECHANICAL ALUMNI ASSOCIATION
   ADMIN NAVIGATION SYSTEM
========================================= */

document.addEventListener("DOMContentLoaded", function () {
    "use strict";

    // ELEMENTS
    const sidebar = document.getElementById("adminSidebar");
    const sidebarToggle = document.getElementById("sidebarToggle");
    const sidebarOverlay = document.getElementById("sidebarOverlay");

    const profileButton = document.getElementById("profileButton");
    const profileDropdown = document.getElementById("profileDropdown");

    const logoutButton = document.getElementById("logoutButton");

    const LOGIN_URL = "../../login/administration/";


    // =====================================
    // 1. SIDEBAR OPEN / CLOSE
    // =====================================

    function openSidebar() {
        sidebar?.classList.add("active");
        sidebarOverlay?.classList.add("active");
    }

    function closeSidebar() {
        sidebar?.classList.remove("active");
        sidebarOverlay?.classList.remove("active");
    }

    if (sidebarToggle) {
        sidebarToggle.addEventListener("click", function () {
            if (sidebar?.classList.contains("active")) {
                closeSidebar();
            } else {
                openSidebar();
            }
        });
    }

    if (sidebarOverlay) {
        sidebarOverlay.addEventListener("click", closeSidebar);
    }


    // =====================================
    // 2. CLOSE SIDEBAR AFTER MENU CLICK
    // =====================================

    document.querySelectorAll(".sidebar-link").forEach(function (link) {
        link.addEventListener("click", function () {
            if (window.innerWidth <= 768) {
                closeSidebar();
            }
        });
    });


    // =====================================
    // 3. PROFILE DROPDOWN
    // =====================================

    if (profileButton && profileDropdown) {

        profileButton.addEventListener("click", function (event) {

            if (event.target.closest("#profileDropdown")) {
                return;
            }

            profileDropdown.classList.toggle("show");

        });

        document.addEventListener("click", function (event) {

            if (!profileButton.contains(event.target)) {
                profileDropdown.classList.remove("show");
            }

        });

    }


    // =====================================
    // 4. LOGOUT
    // =====================================

    if (logoutButton) {

        logoutButton.addEventListener("click", async function () {

            const confirmed = window.confirm(
                "Are you sure you want to logout?"
            );

            if (!confirmed) return;

            logoutButton.disabled = true;
            logoutButton.textContent = "Logging out...";

            try {

                const supabase = window.supabaseClient;

                if (!supabase) {
                    window.location.replace(LOGIN_URL);
                    return;
                }

                const { error } = await supabase.auth.signOut();

                if (error) {
                    throw error;
                }

                window.location.replace(LOGIN_URL);

            } catch (error) {

                console.error("Logout error:", error);

                alert("Logout failed. Please try again.");

                logoutButton.disabled = false;
                logoutButton.innerHTML =
                    '<i class="fas fa-sign-out-alt"></i> Logout';

            }

        });

    }


    // =====================================
    // 5. ACTIVE SIDEBAR MENU
    // =====================================

    const currentPath = window.location.pathname.replace(/\/+$/, "");

    document.querySelectorAll(".sidebar-link").forEach(function (link) {

        const linkPath = new URL(link.href, window.location.origin)
            .pathname.replace(/\/+$/, "");

        if (linkPath === currentPath) {
            link.classList.add("active");
        }

    });


    // =====================================
    // 6. RESIZE HANDLING
    // =====================================

    window.addEventListener("resize", function () {

        if (window.innerWidth > 768) {
            closeSidebar();
        }

    });


    console.log("Admin navigation initialized.");

});
