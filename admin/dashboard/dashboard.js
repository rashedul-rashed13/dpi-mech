
/* =========================================
   MECHANICAL ALUMNI ASSOCIATION
   DASHBOARD - SUPABASE DATA
========================================= */

document.addEventListener("DOMContentLoaded", async function () {
    "use strict";

    const supabase = window.supabaseClient;

    // =====================================
    // 1. CHECK SUPABASE CONNECTION
    // =====================================

    if (!supabase) {
        console.error("Supabase connection not found.");
        return;
    }

    console.log("Dashboard Supabase connection ready.");


    // =====================================
    // 2. DASHBOARD DATE
    // =====================================

    const currentDate = document.getElementById("currentDate");
    const currentYear = document.getElementById("currentYear");

    if (currentDate) {
        currentDate.textContent = new Date().toLocaleDateString("en-BD", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    }

    if (currentYear) {
        currentYear.textContent = new Date().getFullYear();
    }


    // =====================================
    // 3. UPDATE DASHBOARD COUNTS
    // =====================================

    function updateNumber(elementId, value) {
        const element = document.getElementById(elementId);

        if (element) {
            element.textContent = value === null ? "—" : value;
        }
    }

    async function countRows(table, status = null) {

        try {
            let query = supabase
                .from(table)
                .select("*", { count: "exact", head: true });

            if (status !== null) {
                query = query.eq("status", status);
            }

            const { count, error } = await query;

            if (error) {
                console.error(table + " count error:", error.message);
                return null;
            }

            return count ?? 0;

        } catch (error) {
            console.error(table + " error:", error);
            return null;
        }
    }

    async function loadDashboardStats() {

        const [totalAlumni, approvedMembers, pendingApplications, totalEvents] =
            await Promise.all([
                countRows("alumni"),
                countRows("alumni", "approved"),
                countRows("alumni", "pending"),
                countRows("events")
            ]);

        updateNumber("totalAlumni", totalAlumni);
        updateNumber("approvedMembers", approvedMembers);
        updateNumber("pendingApplications", pendingApplications);
        updateNumber("totalEvents", totalEvents);

        console.log("Dashboard statistics loaded.");
    }

    await loadDashboardStats();


    // =====================================
    // 4. MEMBERSHIP CHART
    // SAMPLE DATA - NOT LIVE DATA
    // =====================================

    if (typeof Chart === "undefined") {
        console.error("Chart.js not loaded.");
    } else {

        const membershipCanvas =
            document.getElementById("membershipChart");

        let membershipChart = null;

        const membershipData = {
            6: {
                labels: [
                    "July", "August", "September",
                    "October", "November", "December"
                ],
                values: [120, 145, 135, 180, 165, 210]
            },

            12: {
                labels: [
                    "January", "February", "March",
                    "April", "May", "June",
                    "July", "August", "September",
                    "October", "November", "December"
                ],
                values: [
                    80, 95, 110, 105, 130, 140,
                    120, 145, 135, 180, 165, 210
                ]
            }
        };

        function createMembershipChart(period = "6") {

            if (!membershipCanvas) return;

            const data = membershipData[period];

            if (!data) return;

            if (membershipChart) {
                membershipChart.destroy();
            }

            membershipChart = new Chart(membershipCanvas, {
                type: "line",

                data: {
                    labels: data.labels,

                    datasets: [{
                        label: "New Members",
                        data: data.values,
                        borderColor: "#176052",
                        backgroundColor: "rgba(23, 96, 82, 0.10)",
                        fill: true,
                        tension: 0.4,
                        borderWidth: 3,
                        pointRadius: 4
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
                            beginAtZero: true
                        }
                    }
                }
            });
        }

        createMembershipChart("6");

        const membershipPeriod =
            document.getElementById("membershipPeriod");

        if (membershipPeriod) {
            membershipPeriod.addEventListener("change", function () {
                createMembershipChart(this.value);
            });
        }


        // =================================
        // 5. REGISTRATION CHART
        // SAMPLE DATA - NOT LIVE DATA
        // =================================

        const registrationCanvas =
            document.getElementById("registrationChart");

        if (registrationCanvas) {

            new Chart(registrationCanvas, {
                type: "doughnut",

                data: {
                    labels: ["Approved", "Pending", "Rejected"],

                    datasets: [{
                        data: [2180, 120, 50],
                        backgroundColor: [
                            "#198754",
                            "#f0ad4e",
                            "#dc3545"
                        ],
                        borderWidth: 0
                    }]
                },

                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: "70%",

                    plugins: {
                        legend: {
                            display: false
                        }
                    }
                }
            });
        }
    }


    // =====================================
    // 6. NOTIFICATIONS
    // =====================================

    const notificationButton =
        document.getElementById("notificationButton");

    if (notificationButton) {
        notificationButton.addEventListener("click", function () {
            alert("No new notifications.");
        });
    }


    console.log("Dashboard initialized successfully.");

});
