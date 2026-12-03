
/* ==========================================
   MECHANICAL ALUMNI ASSOCIATION
   ADMIN NAVIGATION
========================================== */

const AdminNavigation = {

    init() {
        this.bindSidebar();
        this.setActiveMenu();
        this.bindDropdowns();
    },

    bindSidebar() {

        const toggle = document.getElementById("sidebarToggle");
        const sidebar = document.getElementById("adminSidebar");
        const overlay = document.getElementById("sidebarOverlay");

        if (!sidebar) return;

        if (toggle) {
            toggle.addEventListener("click", () => {
                sidebar.classList.toggle("active");

                if (overlay) {
                    overlay.classList.toggle("active");
                }
            });
        }

        if (overlay) {
            overlay.addEventListener("click", () => {
                sidebar.classList.remove("active");
                overlay.classList.remove("active");
            });
        }

        document.querySelectorAll(".sidebar-link").forEach(link => {
            link.addEventListener("click", () => {

                if (window.innerWidth <= 768) {
                    sidebar.classList.remove("active");

                    if (overlay) {
                        overlay.classList.remove("active");
                    }
                }
            });
        });
    },

    setActiveMenu() {

        const currentPath = window.location.pathname.replace(/\/+$/, "");

        document.querySelectorAll(".sidebar-link").forEach(link => {

            const href = link.getAttribute("href");

            if (!href) return;

            const linkUrl = new URL(href, window.location.href);
            const linkPath = linkUrl.pathname.replace(/\/+$/, "");

            if (currentPath === linkPath) {
                link.classList.add("active");

                const parent = link.closest(".sidebar-dropdown");

                if (parent) {
                    parent.classList.add("open");
                }
            }
        });
    },

    bindDropdowns() {

        document.querySelectorAll("[data-sidebar-dropdown]").forEach(button => {

            button.addEventListener("click", () => {

                const parent = button.closest(".sidebar-dropdown");

                if (!parent) return;

                parent.classList.toggle("open");
            });
        });
    }
};

document.addEventListener("DOMContentLoaded", () => {
    AdminNavigation.init();
});

window.AdminNavigation = AdminNavigation;
