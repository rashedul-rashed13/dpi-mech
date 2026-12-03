
/* ==========================================
   MECHANICAL ALUMNI ASSOCIATION
   ADMIN MANAGEMENT JS
========================================== */

document.addEventListener("DOMContentLoaded", async function () {

    // ======================================
    // 1. AUTHENTICATION CHECK
    // ======================================

    const currentUser = await window.AdminAuthGuard?.requireLogin();

    if (!currentUser) return;


    // ======================================
    // 2. CURRENT YEAR
    // ======================================

    const yearElement = document.getElementById("currentYear");

    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }


    // ======================================
    // 3. SAMPLE ADMIN DATA
    // ======================================

    const adminData = [

        {
            id: 1,
            name: "Super Admin",
            email: "superadmin@example.com",
            role: "super_admin",
            divisions: ["All Divisions"],
            status: "active"
        },

        {
            id: 2,
            name: "General Admin 01",
            email: "general1@example.com",
            role: "general_admin",
            divisions: ["All Divisions"],
            status: "active"
        },

        {
            id: 3,
            name: "General Admin 02",
            email: "general2@example.com",
            role: "general_admin",
            divisions: ["All Divisions"],
            status: "active"
        },

        {
            id: 4,
            name: "Division Admin 01",
            email: "division1@example.com",
            role: "division_admin",
            divisions: ["Dhaka", "Mymensingh"],
            status: "active"
        },

        {
            id: 5,
            name: "Division Admin 02",
            email: "division2@example.com",
            role: "division_admin",
            divisions: ["Chattogram", "Sylhet"],
            status: "active"
        },

        {
            id: 6,
            name: "Division Admin 03",
            email: "division3@example.com",
            role: "division_admin",
            divisions: ["Rajshahi", "Rangpur"],
            status: "active"
        },

        {
            id: 7,
            name: "Division Admin 04",
            email: "division4@example.com",
            role: "division_admin",
            divisions: ["Khulna", "Barishal"],
            status: "active"
        },

        {
            id: 8,
            name: "Finance Admin",
            email: "finance@example.com",
            role: "finance_admin",
            divisions: ["All Divisions"],
            status: "active"
        }

    ];


    // ======================================
    // 4. ROLE LABELS
    // ======================================

    const roleLabels = {

        super_admin: "Super Admin",
        general_admin: "General Admin",
        division_admin: "Division Admin",
        finance_admin: "Finance Admin"

    };


    // ======================================
    // 5. ELEMENTS
    // ======================================

    const tableBody = document.getElementById("adminTableBody");

    const searchInput = document.getElementById("adminSearch");

    const roleFilter = document.getElementById("roleFilter");

    const countText = document.getElementById("adminCountText");

    const modal = document.getElementById("adminModal");

    const openModalButton = document.getElementById("openAddAdmin");

    const closeModalButton = document.getElementById("closeAdminModal");

    const cancelButton = document.getElementById("cancelAdminForm");

    const adminForm = document.getElementById("adminForm");

    const roleSelect = document.getElementById("adminRoleSelect");

    const divisionGroup = document.getElementById("divisionAssignmentGroup");


    // ======================================
    // 6. UPDATE SUMMARY
    // ======================================

    function updateSummary(data) {

        const total = data.length;

        const active = data.filter(
            admin => admin.status === "active"
        ).length;

        document.getElementById("totalAdmins").textContent = total;

        document.getElementById("activeAdmins").textContent = active;
    }


    // ======================================
    // 7. RENDER ADMIN TABLE
    // ======================================

    function renderAdmins(data) {

        if (!tableBody) return;

        tableBody.innerHTML = "";

        if (data.length === 0) {

            tableBody.innerHTML = `
                <tr>
                    <td colspan="5" class="admin-empty">
                        No administrator found.
                    </td>
                </tr>
            `;

            countText.textContent = "Showing 0 administrators";

            return;
        }


        data.forEach(admin => {

            const initials = admin.name
                .split(" ")
                .map(word => word.charAt(0))
                .slice(0, 2)
                .join("")
                .toUpperCase();

            const divisions = admin.divisions.join(", ");

            const row = document.createElement("tr");

            row.innerHTML = `

                <td>
                    <div class="admin-user">

                        <div class="admin-avatar">
                            ${initials}
                        </div>

                        <div>
                            <strong>${admin.name}</strong>
                            <small>${admin.email}</small>
                        </div>

                    </div>
                </td>

                <td>
                    <span class="role-badge ${admin.role.replace("_admin", "")}">
                        ${roleLabels[admin.role]}
                    </span>
                </td>

                <td>${divisions}</td>

                <td>
                    <span class="account-status ${admin.status}">
                        ${admin.status.toUpperCase()}
                    </span>
                </td>

                <td>
                    <div class="action-buttons">

                        <button class="action-btn"
                                type="button"
                                data-action="view"
                                data-id="${admin.id}"
                                title="View">
                            <i class="fas fa-eye"></i>
                        </button>

                        <button class="action-btn"
                                type="button"
                                data-action="edit"
                                data-id="${admin.id}"
                                title="Edit">
                            <i class="fas fa-pen"></i>
                        </button>

                        <button class="action-btn danger"
                                type="button"
                                data-action="status"
                                data-id="${admin.id}"
                                title="Change Status">
                            <i class="fas fa-user-slash"></i>
                        </button>

                    </div>
                </td>

            `;

            tableBody.appendChild(row);

        });

        countText.textContent = `Showing ${data.length} administrators`;
    }


    // ======================================
    // 8. SEARCH AND FILTER
    // ======================================

    function filterAdmins() {

        const search = searchInput.value
            .trim()
            .toLowerCase();

        const selectedRole = roleFilter.value;

        const filtered = adminData.filter(admin => {

            const matchesSearch =
                admin.name.toLowerCase().includes(search) ||
                admin.email.toLowerCase().includes(search) ||
                admin.divisions.join(" ").toLowerCase().includes(search);

            const matchesRole =
                !selectedRole || admin.role === selectedRole;

            return matchesSearch && matchesRole;
        });

        renderAdmins(filtered);
    }

    searchInput.addEventListener("input", filterAdmins);

    roleFilter.addEventListener("change", filterAdmins);


    // ======================================
    // 9. OPEN AND CLOSE MODAL
    // ======================================

    function openModal() {
        modal.classList.add("show");
    }

    function closeModal() {
        modal.classList.remove("show");
        adminForm.reset();
        divisionGroup.hidden = true;
    }

    openModalButton.addEventListener("click", openModal);

    closeModalButton.addEventListener("click", closeModal);

    cancelButton.addEventListener("click", closeModal);

    modal.addEventListener("click", function (event) {

        if (event.target === modal) {
            closeModal();
        }

    });


    // ======================================
    // 10. ROLE-BASED DIVISION SELECTION
    // ======================================

    roleSelect.addEventListener("change", function () {

        const isDivisionAdmin =
            this.value === "division_admin";

        divisionGroup.hidden = !isDivisionAdmin;

        if (!isDivisionAdmin) {

            document.querySelectorAll(
                'input[name="division"]'
            ).forEach(input => {
                input.checked = false;
            });
        }
    });


    // ======================================
    // 11. FORM SUBMISSION
    // ======================================

    adminForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const name = document.getElementById(
            "adminFullName"
        ).value.trim();

        const email = document.getElementById(
            "adminEmail"
        ).value.trim();

        const role = roleSelect.value;

        const selectedDivisions = Array.from(
            document.querySelectorAll(
                'input[name="division"]:checked'
            )
        ).map(input => input.value);


        if (!name || !email || !role) {

            AdminCore.notify(
                "Please complete all required fields.",
                "warning"
            );

            return;
        }


        if (
            role === "division_admin" &&
            selectedDivisions.length !== 2
        ) {

            AdminCore.notify(
                "Select exactly two divisions.",
                "warning"
            );

            return;
        }


        // No account is created here.
        // Secure Supabase Edge Function integration is required.

        AdminCore.notify(
            "Preview only: Admin creation is not connected to Supabase yet.",
            "info"
        );

    });


    // ======================================
    // 12. TABLE ACTIONS
    // ======================================

    tableBody.addEventListener("click", function (event) {

        const button = event.target.closest("[data-action]");

        if (!button) return;

        const id = Number(button.dataset.id);

        const action = button.dataset.action;

        const admin = adminData.find(item => item.id === id);

        if (!admin) return;


        if (action === "view") {

            AdminCore.notify(
                `${admin.name} — ${roleLabels[admin.role]}`,
                "info"
            );

            return;
        }


        if (action === "edit") {

            AdminCore.notify(
                "Admin editing will be enabled after database integration.",
                "info"
            );

            return;
        }


        if (action === "status") {

            AdminCore.notify(
                "Account status changes require secure backend integration.",
                "warning"
            );

            return;
        }

    });


    // ======================================
    // 13. PROFILE DROPDOWN
    // ======================================

    const profileButton = document.getElementById("profileButton");

    const profileDropdown = document.getElementById("profileDropdown");

    if (profileButton && profileDropdown) {

        profileButton.addEventListener("click", function (event) {

            if (event.target.closest(".profile-dropdown")) return;

            profileDropdown.classList.toggle("show");
        });

        document.addEventListener("click", function (event) {

            if (!profileButton.contains(event.target)) {
                profileDropdown.classList.remove("show");
            }

        });
    }


    // ======================================
    // 14. LOGOUT
    // ======================================

    const logoutButton = document.getElementById("logoutButton");

    if (logoutButton) {

        logoutButton.addEventListener("click", async function () {

            if (!confirm("Are you sure you want to logout?")) {
                return;
            }

            await AdminCore.logout();

        });
    }


    // ======================================
    // 15. INITIALIZE
    // ======================================

    renderAdmins(adminData);

    updateSummary(adminData);

    console.log("Admin Management Preview Initialized.");

});
