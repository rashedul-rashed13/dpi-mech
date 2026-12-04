
/* =========================================
   MECHANICAL ALUMNI ASSOCIATION
   ALUMNI MANAGEMENT - SUPABASE
========================================= */

document.addEventListener("DOMContentLoaded", async function () {
    "use strict";

    const supabase = window.supabaseClient;

    const tableBody = document.getElementById("alumniTableBody");
    const searchInput = document.getElementById("alumniSearch");
    const statusFilter = document.getElementById("statusFilter");
    const refreshButton = document.getElementById("refreshAlumni");
    const message = document.getElementById("alumniMessage");

    if (!supabase) {
        showMessage("Supabase connection not found.");
        return;
    }

    let alumniRecords = [];

    // =====================================
    // 1. MESSAGE
    // =====================================

    function showMessage(text) {
        if (message) message.textContent = text;
    }

    // =====================================
    // 2. SAFE TEXT
    // =====================================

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

    // =====================================
    // 3. LOAD ALUMNI STATISTICS
    // =====================================

    async function loadStatistics() {

        const statuses = ["approved", "pending", "rejected"];

        const results = await Promise.all(
            statuses.map(async function (status) {

                const { count, error } = await supabase
                    .from("alumni")
                    .select("*", { count: "exact", head: true })
                    .eq("status", status);

                if (error) {
                    console.error(status + " count error:", error.message);
                    return null;
                }

                return count ?? 0;
            })
        );

        const [approved, pending, rejected] = results;

        const total = results.every(value => value !== null)
            ? approved + pending + rejected
            : null;

        setText("totalAlumni", total);
        setText("approvedAlumni", approved);
        setText("pendingAlumni", pending);
        setText("rejectedAlumni", rejected);
    }

    function setText(id, value) {
        const element = document.getElementById(id);

        if (element) {
            element.textContent = value === null ? "—" : value;
        }
    }

    // =====================================
    // 4. LOAD ALUMNI RECORDS
    // =====================================

    async function loadAlumni() {

        if (!tableBody) return;

        tableBody.innerHTML = `
            <tr>
                <td colspan="7" class="admin-empty">
                    Loading alumni records...
                </td>
            </tr>
        `;

        showMessage("");

        try {

            const { data, error } = await supabase
                .from("alumni")
                .select("*")
                .order("created_at", { ascending: false })
                .limit(500);

            if (error) throw error;

            alumniRecords = data || [];

            renderAlumni();
            await loadStatistics();

        } catch (error) {

            console.error("Alumni loading error:", error);

            tableBody.innerHTML = `
                <tr>
                    <td colspan="7" class="admin-empty">
                        Unable to load alumni records.
                    </td>
                </tr>
            `;

            showMessage(
                "Database error: " + error.message
            );
        }
    }

    // =====================================
    // 5. RENDER ALUMNI
    // =====================================

    function renderAlumni() {

        if (!tableBody) return;

        const search = searchInput
            ? searchInput.value.trim().toLowerCase()
            : "";

        const selectedStatus = statusFilter
            ? statusFilter.value
            : "";

        const filtered = alumniRecords.filter(function (alumni) {

            const name = alumni.full_name || alumni.name || "";
            const email = alumni.email || "";
            const phone = alumni.phone || alumni.contact_number || "";
            const status = alumni.status || "pending";

            const searchable = [
                name,
                email,
                phone,
                alumni.technology,
                alumni.department
            ].join(" ").toLowerCase();

            const matchesSearch = searchable.includes(search);

            const matchesStatus =
                !selectedStatus || status === selectedStatus;

            return matchesSearch && matchesStatus;
        });

        setText(
            "alumniRecordCount",
            filtered.length + " Records"
        );

        if (filtered.length === 0) {

            tableBody.innerHTML = `
                <tr>
                    <td colspan="7" class="admin-empty">
                        No alumni records found.
                    </td>
                </tr>
            `;

            return;
        }

        tableBody.innerHTML = filtered.map(function (alumni, index) {

            const name = alumni.full_name || alumni.name || "Unnamed Alumni";
            const email = alumni.email || "No email";
            const phone = alumni.phone || alumni.contact_number || "No phone";
            const technology = alumni.technology || alumni.department || "—";
            const passingYear = alumni.passing_year || alumni.exam_year || "—";
            const status = alumni.status || "pending";

            const initial = name.trim().charAt(0).toUpperCase() || "?";

            return `
                <tr>

                    <td>${index + 1}</td>

                    <td>
                        <div class="alumni-person">
                            <div class="alumni-avatar">
                                ${escapeHTML(initial)}
                            </div>

                            <div>
                                <strong>${escapeHTML(name)}</strong>
                                <small>${escapeHTML(email)}</small>
                            </div>
                        </div>
                    </td>

                    <td>${escapeHTML(phone)}</td>

                    <td>${escapeHTML(technology)}</td>

                    <td>${escapeHTML(passingYear)}</td>

                    <td>
                        <span class="alumni-status ${escapeHTML(status)}">
                            ${escapeHTML(status)}
                        </span>
                    </td>

                    <td>
                        <div class="alumni-actions">

                            <button
                                type="button"
                                class="view-alumni"
                                data-id="${escapeHTML(alumni.id)}"
                                title="View Details"
                            >
                                <i class="fas fa-eye"></i>
                            </button>

                        </div>
                    </td>

                </tr>
            `;

        }).join("");

        // View button
        tableBody.querySelectorAll(".view-alumni").forEach(function (button) {

            button.addEventListener("click", function () {

                const id = this.dataset.id;

                const selected = alumniRecords.find(
                    item => String(item.id) === String(id)
                );

                if (selected) {
                    showMessage(
                        "Selected Alumni: " +
                        (selected.full_name || selected.name || "Unnamed Alumni") +
                        " | Record ID: " + id
                    );
                }

            });

        });
    }

    // =====================================
    // 6. SEARCH
    // =====================================

    if (searchInput) {
        searchInput.addEventListener("input", renderAlumni);
    }

    // =====================================
    // 7. STATUS FILTER
    // =====================================

    if (statusFilter) {
        statusFilter.addEventListener("change", renderAlumni);
    }

    // =====================================
    // 8. REFRESH
    // =====================================

    if (refreshButton) {

        refreshButton.addEventListener("click", async function () {

            refreshButton.disabled = true;

            await loadAlumni();

            refreshButton.disabled = false;
        });
    }

    // =====================================
    // 9. INITIAL LOAD
    // =====================================

    await loadAlumni();

    console.log("Alumni Management initialized.");

});
