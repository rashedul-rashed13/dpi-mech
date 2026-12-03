
/* ==========================================
   MECHANICAL ALUMNI ASSOCIATION
   ADMIN CORE
========================================== */

const AdminCore = {

    getClient() {
        return window.initializeAdminSupabase
            ? window.initializeAdminSupabase()
            : null;
    },

    async getCurrentUser() {
        const client = this.getClient();

        if (!client) return null;

        const { data, error } = await client.auth.getUser();

        if (error) {
            console.error("User fetch error:", error.message);
            return null;
        }

        return data.user || null;
    },

    async logout() {
        const client = this.getClient();

        if (!client) {
            window.location.href = "../../login/administration/";
            return;
        }

        const { error } = await client.auth.signOut();

        if (error) {
            this.notify("Logout failed. Please try again.", "error");
            console.error(error);
            return;
        }

        window.location.href = "../../login/administration/";
    },

    notify(message, type = "info") {

        let container = document.getElementById("adminNotifications");

        if (!container) {
            container = document.createElement("div");
            container.id = "adminNotifications";
            container.style.cssText = `
                position:fixed;
                top:20px;
                right:20px;
                z-index:99999;
                display:flex;
                flex-direction:column;
                gap:10px;
            `;
            document.body.appendChild(container);
        }

        const notification = document.createElement("div");

        const colors = {
            success: "#16845b",
            error: "#d64545",
            warning: "#d99b27",
            info: "#2878c7"
        };

        notification.textContent = message;

        notification.style.cssText = `
            background:${colors[type] || colors.info};
            color:#fff;
            padding:13px 18px;
            border-radius:8px;
            box-shadow:0 4px 15px rgba(0,0,0,.15);
            max-width:320px;
            font-size:13px;
        `;

        container.appendChild(notification);

        setTimeout(() => notification.remove(), 4000);
    },

    formatDate(date) {
        return new Date(date).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    },

    formatDateTime(date) {
        return new Date(date).toLocaleString("en-GB");
    }
};

window.AdminCore = AdminCore;
