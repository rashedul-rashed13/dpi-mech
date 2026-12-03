
/* ==========================================
   MECHANICAL ALUMNI ASSOCIATION
   SUPER ADMIN DASHBOARD JS
========================================== */

document.addEventListener("DOMContentLoaded", async function () {

    // ======================================
    // 1. DATE AND YEAR
    // ======================================

    const dateElement = document.getElementById("currentDate");
    const yearElement = document.getElementById("currentYear");

    if (dateElement) {
        dateElement.textContent = new Date().toLocaleDateString("en-GB", {
            weekday: "long",
            day: "2-digit",
            month: "long",
            year: "numeric"
        });
    }

    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }


    // ======================================
    // 2. AUTHENTICATION CHECK
    // ======================================

    if (!window.AdminAuthGuard) {
        document.body.innerHTML = `
            <div style="padding:40px;text-align:center">
                <h2>Authentication module not loaded</h2>
                <p>Please check the Admin script paths.</p>
            </div>
        `;
        return;
    }

    const currentUser = await window.AdminAuthGuard.requireLogin();

    if (!currentUser) {
        return;
    }


    // ======================================
    // 3. LOAD AUTHENTICATED USER INFORMATION
    // ======================================

    const metadata = currentUser.user_metadata || {};

    const adminName =
        metadata.full_name ||
        metadata.name ||
        "Authenticated Admin";

    const nameElement = document.getElementById("adminName");
    const welcomeElement = document.getElementById("welcomeName");

    if (nameElement) {
        nameElement.textContent = adminName;
    }

    if (welcomeElement) {
        welcomeElement.textContent = adminName;
    }

    // Role must be loaded from a verified admin profile
    // table after the database schema is finalized.

    const roleElement = document.getElementById("adminRole");

    if (roleElement) {
        roleElement.textContent = "Role verification pending";
    }


    // ======================================
    // 4. PROFILE DROPDOWN
    // ======================================

    const profileButton = document.getElementById("profileButton");
    const profileDropdown = document.getElementById("profileDropdown");

    if (profileButton && profileDropdown) {

        profileButton.addEventListener("click", function (event) {

            if (event.target.closest(".profile-dropdown")) {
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


    // ======================================
    // 5. LOGOUT
    // ======================================

    const logoutButton = document.getElementById("logoutButton");

    if (logoutButton) {

        logoutButton.addEventListener("click", async function () {

            const confirmLogout = confirm(
                "Are you sure you want to logout?"
            );

            if (!confirmLogout) return;

            logoutButton.disabled = true;

            await window.AdminCore.logout();
        });
    }


    // ======================================
    // 6. NOTIFICATION BUTTON
    // ======================================

    const notificationButton = document.getElementById(
        "notificationButton"
    );

    if (notificationButton) {

        notificationButton.addEventListener("click", function () {

            if (window.AdminCore) {
                window.AdminCore.notify(
                    "No live notifications are connected yet.",
                    "info"
                );
            }

        });
    }


    // ======================================
    // 7. MEMBERSHIP CHART
    // ======================================

    const membershipCanvas = document.getElementById("membershipChart");

    if (membershipCanvas && window.Chart) {

        const membershipChart = new Chart(membershipCanvas, {

            type: "line",

            data: {
                labels: [
                    "July",
                    "August",
                    "September",
                    "October",
                    "November",
                    "December"
                ],

                datasets: [{
                    label: "Sample Membership",
                    data: [120, 145, 170, 190, 215, 240],

                    borderColor: "#203e65",
                    backgroundColor: "rgba(32, 62, 101, 0.10)",

                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,

                    pointRadius: 4,
                    pointBackgroundColor: "#c9a646"
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                plugins: {
                    legend: {
                        display: false
                    }
                },

                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: "#edf0f5"
                        }
                    },

                    x: {
                        grid: {
                            display: false
                        }
                    }
                }
            }
        });

        // Period selector currently changes chart labels and sample values.
        // Real membership data will come from Supabase later.

        const periodSelector = document.getElementById(
            "membershipPeriod"
        );

        if (periodSelector) {

            periodSelector.addEventListener("change", function () {

                if (this.value === "12") {

                    membershipChart.data.labels = [
                        "Jan", "Feb", "Mar", "Apr",
                        "May", "Jun", "Jul", "Aug",
                        "Sep", "Oct", "Nov", "Dec"
                    ];

                    membershipChart.data.datasets[0].data = [
                        80, 95, 110, 105, 130, 145,
                        120, 145, 170, 190, 215, 240
                    ];

                } else {

                    membershipChart.data.labels = [
                        "July",
                        "August",
                        "September",
                        "October",
                        "November",
                        "December"
                    ];

                    membershipChart.data.datasets[0].data = [
                        120, 145, 170, 190, 215, 240
                    ];
                }

                membershipChart.update();
            });
        }
    }


    // ======================================
    // 8. REGISTRATION DOUGHNUT CHART
    // ======================================

    const registrationCanvas = document.getElementById(
        "registrationChart"
    );

    if (registrationCanvas && window.Chart) {

        new Chart(registrationCanvas, {

            type: "doughnut",

            data: {

                labels: [
                    "Approved",
                    "Pending",
                    "Rejected"
                ],

                datasets: [{

                    data: [2180, 120, 150],

                    backgroundColor: [
                        "#16845b",
                        "#e2a73d",
                        "#d64545"
                    ],

                    borderWidth: 0,
                    hoverOffset: 5
                }]
            },

            options: {

                responsive: true,
                maintainAspectRatio: false,

                cutout: "72%",

                plugins: {
                    legend: {
                        display: false
                    }
                }
            }
        });
    }


    // ======================================
    // 9. DEFAULT PROFILE IMAGE
    // ======================================

    const profileImage = document.getElementById(
        "adminProfileImage"
    );

    if (profileImage) {

        profileImage.addEventListener("error", function () {

            this.src = "data:image/svg+xml," + encodeURIComponent(`
                <svg xmlns="http://www.w3.org/2000/svg"
                     width="100" height="100" viewBox="0 0 100 100">
                    <rect width="100" height="100" fill="#e8edf4"/>
                    <circle cx="50" cy="37" r="19" fill="#142b4a"/>
                    <path d="M15 100 C17 68 35 60 50 60
                             C65 60 83 68 85 100"
                          fill="#142b4a"/>
                </svg>
            `);

            this.onerror = null;
        });
    }


    // ======================================
    // 10. DASHBOARD INITIALIZED
    // ======================================

    console.log(
        "Mechanical Alumni Admin Dashboard initialized."
    );

});
