
/* ==========================================
   MECHANICAL ALUMNI ASSOCIATION
   ALUMNI MANAGEMENT SYSTEM
========================================== */

(function () {
    "use strict";

    const supabase = window.supabaseClient;

    const tableBody = document.getElementById("alumniTableBody");
    const searchInput = document.getElementById("alumniSearch");
    const statusFilter = document.getElementById("statusFilter");
    const refreshButton = document.getElementById("refreshAlumni");

    const totalElement = document.getElementById("totalAlumni");
    const approvedElement = document.getElementById("approvedAlumni");
    const pendingElement = document.getElementById("pendingAlumni");
    const rejectedElement = document.getElementById("rejectedAlumni");
    const recordCount = document.getElementById("recordCount");

    let alumniRecords = [];

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, function (char) {
            return {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            }[char];
        });
    }

    function showMessage(message, type = "info") {
        if (!tableBody) return;

        const colors = {
            info: "#718096",
            error: "#dc3545"
        };

        tableBody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align:center;padding:30px;color:${colors[type] || colors.info}">
                    ${escapeHTML(message)}
                </td>
            </tr>
        `;
    }

    function getStatusClass(status) {
        const value = String(status || "pending").toLowerCase();

        if (value === "approved") return "status-approved";
        if (value === "rejected") return "status-rejected";

        return "status-pending";
    }

    function updateStatistics(records) {
        if (totalElement) totalElement.textContent = records.length;

        if (approvedElement) {
            approvedElement.textContent = records.filter(
                item => item.status === "approved"
            ).length;
        }

        if (pendingElement) {
            pendingElement.textContent = records.filter(
                item => item.status === "pending"
            ).length;
        }

        if (rejectedElement) {
            rejectedElement.textContent = records.filter(
                item => item.status === "rejected"
            ).length;
        }
    }

    function renderAlumni(records) {
        if (!tableBody) return;

        if (!records.length) {
            showMessage("No alumni records found.");
            if (recordCount) recordCount.textContent = "0 records";
            return;
        }

        tableBody.innerHTML = records.map((alumni, index) => {
            const status = String(alumni.status || "pending").toLowerCase();

            const name = escapeHTML(alumni.full_name || "Unnamed Alumni");
            const email = escapeHTML(alumni.email || "No email");
            const phone = escapeHTML(alumni.phone || "—");
            const department = escapeHTML(alumni.department || "—");
            const year = escapeHTML(alumni.passing_year || "—");
            const id = encodeURIComponent(alumni.id);

            return `
                <tr>
                    <td>${index + 1}</td>

                    <td>
                        <div class="alumni-person">
                            <div class="alumni-avatar">
                                ${name.charAt(0).toUpperCase()}
                            </div>

                            <div>
                                <strong>${name}</strong>
                                <small>${email}</small>
                            </div>
                        </div>
                    </td>

                    <td>${phone}</td>
                    <td>${department}</td>
                    <td>${year}</td>

                    <td>
                        <span class="admin-status ${getStatusClass(status)}">
                            ${escapeHTML(status)}
                        </span>
                    </td>

                    <td>
                        <div class="alumni-actions">
                            <button class="action-btn view-btn"
                                data-action="view"
                                data-id="${id}"
                                title="View Details">
                                <i class="fas fa-eye"></i>
                            </button>

                            ${status === "pending" ? `
                                <button class="action-btn approve-btn"
                                    data-action="approve"
                                    data-id="${id}"
                                    title="Approve">
                                    <i class="fas fa-check"></i>
                                </button>

                                <button class="action-btn reject-btn"
                                    data-action="reject"
                                    data-id="${id}"
                                    title="Reject">
                                    <i class="fas fa-times"></i>
                                </button>
                            ` : ""}
                        </div>
                    </td>
                </tr>
            `;
        }).join("");

        if (recordCount) {
            recordCount.textContent = `${records.length} records`;
        }
    }

    function applyFilters() {
        const search = (searchInput?.value || "").toLowerCase().trim();
        const selectedStatus = statusFilter?.value || "all";

        const filtered = alumniRecords.filter(item => {
            const matchesSearch = [
                item.full_name,
                item.email,
                item.phone,
                item.department,
                item.passing_year
            ].some(value =>
                String(value || "").toLowerCase().includes(search)
            );

            const status = String(item.status || "pending").toLowerCase();

            const matchesStatus =
                selectedStatus === "all" || status === selectedStatus;

            return matchesSearch && matchesStatus;
        });

        renderAlumni(filtered);
    }

    async function loadAlumniRecords() {
        try {
            if (!supabase) {
                throw new Error("Supabase connection is unavailable.");
            }

            showMessage("Loading alumni records...");

            const { data, error } = await supabase
                .from("alumni")
                .select("*")
                .order("created_at", { ascending: false });

            if (error) throw error;

            alumniRecords = (data || []).map(item => ({
                ...item,
                status: String(item.status || "pending").toLowerCase()
            }));

            updateStatistics(alumniRecords);
            applyFilters();

        } catch (error) {
            console.error("Alumni loading error:", error);
            showMessage(error.message || "Unable to load alumni records.", "error");
        }
    }

    async function updateAlumniStatus(id, status) {
        const actionName = status === "approved" ? "approve" : "reject";

        if (!confirm(`Are you sure you want to ${actionName} this alumni?`)) {
            return;
        }

        try {
            const { error } = await supabase
                .from("alumni")
                .update({ status })
                .eq("id", id)
                .eq("status", "pending");

            if (error) throw error;

            alert(`Alumni ${actionName}d successfully.`);

            await loadAlumniRecords();

        } catch (error) {
            console.error("Status update error:", error);
            alert("Unable to update status: " + error.message);
        }
    }

    /* TABLE ACTIONS */

    if (tableBody) {
        tableBody.addEventListener("click", function (event) {
            const button = event.target.closest("button[data-action]");

            if (!button) return;

            const id = decodeURIComponent(button.dataset.id);
            const action = button.dataset.action;

            if (action === "view") {
                window.location.href =
                    `details.html?id=${encodeURIComponent(id)}`;
            }

            if (action === "approve") {
                updateAlumniStatus(id, "approved");
            }

            if (action === "reject") {
                updateAlumniStatus(id, "rejected");
            }
        });
    }

    if (searchInput) {
        searchInput.addEventListener("input", applyFilters);
    }

    if (statusFilter) {
        statusFilter.addEventListener("change", applyFilters);
    }

    if (refreshButton) {
        refreshButton.addEventListener("click", loadAlumniRecords);
    }

    window.loadAlumniRecords = loadAlumniRecords;

    document.addEventListener("DOMContentLoaded", loadAlumniRecords);

})();
