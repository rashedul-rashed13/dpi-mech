
/* ==========================================
   MECHANICAL ALUMNI ASSOCIATION
   ROLE PERMISSIONS
========================================== */

const AdminPermissions = {

    roles: {
        SUPER_ADMIN: "super_admin",
        GENERAL_ADMIN: "general_admin",
        DIVISION_ADMIN: "division_admin",
        FINANCE_ADMIN: "finance_admin"
    },

    currentRole: null,

    permissions: {

        super_admin: ["*"],

        general_admin: [
            "dashboard.view",
            "about.manage",
            "committee.manage",
            "alumni.view",
            "alumni.manage",
            "registration.manage",
            "teachers.manage",
            "events.manage",
            "notices.manage",
            "gallery.manage",
            "career.manage",
            "contact.manage",
            "reports.view"
        ],

        division_admin: [
            "dashboard.view",
            "division.assigned.view",
            "division.assigned.manage",
            "division.other.view",
            "alumni.assigned.view",
            "registration.assigned.manage",
            "events.assigned.manage",
            "notices.assigned.manage",
            "gallery.assigned.manage",
            "finance.view"
        ],

        finance_admin: [
            "dashboard.view",
            "finance.view",
            "finance.manage",
            "donation.view",
            "donation.manage",
            "reports.finance"
        ]
    },

    setRole(role) {

        if (!Object.values(this.roles).includes(role)) {
            console.error("Invalid admin role.");
            this.currentRole = null;
            return false;
        }

        this.currentRole = role;
        this.applyUI();
        return true;
    },

    can(permission) {

        if (!this.currentRole) return false;

        const allowed = this.permissions[this.currentRole] || [];

        return allowed.includes("*") || allowed.includes(permission);
    },

    applyUI() {

        document.querySelectorAll("[data-permission]").forEach(element => {

            const permission = element.dataset.permission;

            element.hidden = !this.can(permission);
        });

        document.querySelectorAll("[data-role]").forEach(element => {

            const allowedRoles = element.dataset.role
                .split(",")
                .map(role => role.trim());

            element.hidden = !allowedRoles.includes(this.currentRole);
        });
    }
};

window.AdminPermissions = AdminPermissions;
