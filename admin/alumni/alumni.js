
/* =========================================
   MECHANICAL ALUMNI ASSOCIATION
   ALUMNI MANAGEMENT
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

    function showMessage(text) {
        if (message) message.textContent = text;
    }

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);
    }

    function setText(id, value) {
        const element = document.getElementById(id);
        if (element) element.textContent = value ?? "—";
    }

    // =====================================
    // LOAD STATISTICS
    // =====================================

    async function loadStatistics() {

        const statuses = ["approved", "pending", "rejected"];

        const results = await Promise.all(
            statuses.map(async status => {

                const { count, error } = await supabase
                    .from("alumni")
                    .select("*", { count: "exact", head: true })
                    .eq("status", status);

                if (error) {
                    console.error(status, error.message);
                    return null;
                }

                return count ?? 0;
            })
        );

        const [approved, pending, rejected] = results;

        setText(
            "totalAlumni",
            results.every(value => value !== null)
                ? approved + pending + rejected
                : "—"
        );

        setText("approvedAlumni", approved);
        setText("pendingAlumni", pending);
        setText("rejectedAlumni", rejected);
    }

    // =====================================
    // LOAD ALUMNI
    // =====================================

    async function loadAlumni() {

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
                .select(`
                    id,
                    full_name,
                    email,
                    phone,
                    department,
                    passing_year,
                    profile_image_url,
                    present_address,
                    permanent_address,
                    status,
                    created_at
                `)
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

            showMessage("Database error: " + error.message);
        }
    }

    // =====================================
    // RENDER ALUMNI
    // =====================================

    function renderAlumni() {

        const search = searchInput
            ? searchInput.value.trim().toLowerCase()
            : "";

        const selectedStatus = statusFilter
            ? statusFilter.value
            : "";

        const filtered = alumniRecords.filter(alumni => {

            const searchable = [
                alumni.full_name,
                alumni.email,
                alumni.phone,
                alumni.department,
                alumni.passing_year
            ].join(" ").toLowerCase();

            const status = alumni.status || "pending";

            return searchable.includes(search) &&
                (!selectedStatus || status === selectedStatus);
        });

        setText("alumniRecordCount", filtered.length + " Records");

        if (!filtered.length) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="7" class="admin-empty">
                        No alumni records found.
                    </td>
                </tr>
            `;
            return;
        }

        tableBody.innerHTML = filtered.map((alumni, index) => {

            const name = alumni.full_name || "Unnamed Alumni";
            const status = alumni.status || "pending";
            const initial = name.trim().charAt(0).toUpperCase() || "?";

            const actionButtons = status === "pending"
                ? `
                    <button type="button"
                        class="approve-alumni"
                        data-id="${escapeHTML(alumni.id)}"
                        title="Approve">
                        <i class="fas fa-check"></i>
                    </button>

                    <button type="button"
                        class="reject-alumni delete"
                        data-id="${escapeHTML(alumni.id)}"
                        title="Reject">
                        <i class="fas fa-times"></i>
                    </button>
                  `
                : "";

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
                                <small>${escapeHTML(alumni.email || "No email")}</small>
                            </div>
                        </div>
                    </td>

                    <td>${escapeHTML(alumni.phone || "—")}</td>

                    <td>${escapeHTML(alumni.department || "—")}</td>

                    <td>${escapeHTML(alumni.passing_year || "—")}</td>

                    <td>
                        <span class="alumni-status ${escapeHTML(status)}">
                            ${escapeHTML(status)}
                        </span>
                    </td>

                    <td>
                        <div class="alumni-actions">

                            <button type="button"
                                class="view-alumni"
                                data-id="${escapeHTML(alumni.id)}"
                                title="View">
                                <i class="fas fa-eye"></i>
                            </button>

                            ${actionButtons}

                        </div>
                    </td>
                </tr>
            `;

        }).join("");

        // APPROVE BUTTONS
        tableBody.querySelectorAll(".approve-alumni").forEach(button => {

            button.addEventListener("click", async function () {

                if (typeof window.approveAlumni !== "function") {
                    alert("Approval module is not loaded.");
                    return;
                }

                this.disabled = true;

                await window.approveAlumni(this.dataset.id);
            });
        });

        // REJECT BUTTONS
        tableBody.querySelectorAll(".reject-alumni").forEach(button => {

            button.addEventListener("click", async function () {

                if (typeof window.rejectAlumni !== "function") {
                    alert("Rejection module is not loaded.");
                    return;
                }

                this.disabled = true;

                await window.rejectAlumni(this.dataset.id);
            });
        });

        // VIEW BUTTON
        tableBody.querySelectorAll(".view-alumni").forEach(button => {

            button.addEventListener("click", function () {

                const alumni = alumniRecords.find(
                    item => String(item.id) === String(this.dataset.id)
                );

                if (!alumni) return;

                showMessage(
                    "Name: " + alumni.full_name +
                    " | Email: " + (alumni.email || "N/A") +
                    " | Phone: " + (alumni.phone || "N/A") +
                    " | Address: " + (alumni.present_address || "N/A")
                );
            });
        });
    }

    // =====================================
    // SEARCH & FILTER
    // =====================================

    searchInput?.addEventListener("input", renderAlumni);
    statusFilter?.addEventListener("change", renderAlumni);

    // =====================================
    // REFRESH
    // =====================================

    refreshButton?.addEventListener("click", async function () {

        this.disabled = true;

        await loadAlumni();

        this.disabled = false;
    });

    // =====================================
    // INITIAL LOAD
    // =====================================

    await loadAlumni();

    console.log("Alumni Management initialized.");

});
