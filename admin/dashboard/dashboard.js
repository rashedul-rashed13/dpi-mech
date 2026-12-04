
/* ==========================================
   MECHANICAL ALUMNI ASSOCIATION
   SUPER ADMIN DASHBOARD JS
========================================== */

document.addEventListener("DOMContentLoaded", async function () {


/* =========================================
   MECHANICAL ALUMNI ASSOCIATION
   DASHBOARD JAVASCRIPT
========================================= */

document.addEventListener("DOMContentLoaded", function () {
    "use strict";

    // Check Chart.js
    if (typeof Chart === "undefined") {
        console.error("Chart.js not loaded.");
        return;
    }

    // Membership Chart
    const membershipCanvas = document.getElementById("membershipChart");

    let membershipChart = null;

    const membershipData = {
        6: {
            labels: ["July", "August", "September", "October", "November", "December"],
            values: [120, 145, 135, 180, 165, 210]
        },
        12: {
            labels: [
                "January", "February", "March", "April",
                "May", "June", "July", "August",
                "September", "October", "November", "December"
            ],
            values: [80, 95, 110, 105, 130, 140, 120, 145, 135, 180, 165, 210]
        }
    };

    function createMembershipChart(period = "6") {
        if (!membershipCanvas) return;

        const data = membershipData[period];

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

    // Membership Period
    const membershipPeriod = document.getElementById("membershipPeriod");

    if (membershipPeriod) {
        membershipPeriod.addEventListener("change", function () {
            createMembershipChart(this.value);
        });
    }

    // Registration Status Chart
    const registrationCanvas = document.getElementById("registrationChart");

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

    // Notification Button
    const notificationButton =
        document.getElementById("notificationButton");

    if (notificationButton) {
        notificationButton.addEventListener("click", function () {
            alert("No new notifications.");
        });
    }

    console.log("Dashboard initialized successfully.");

});
