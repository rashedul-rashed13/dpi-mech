
/* ==========================================
   MECHANICAL ALUMNI ASSOCIATION
   ADMIN AUTH GUARD
========================================== */

const AdminAuthGuard = {

    async check() {

        const client = window.initializeAdminSupabase
            ? window.initializeAdminSupabase()
            : null;

        if (!client) {
            console.error("Supabase is not configured.");
            return {
                authenticated: false,
                reason: "configuration_missing"
            };
        }

        const { data, error } = await client.auth.getUser();

        if (error || !data.user) {
            return {
                authenticated: false,
                reason: "not_authenticated"
            };
        }

        return {
            authenticated: true,
            user: data.user
        };
    },

    async requireLogin() {

        const result = await this.check();

        if (!result.authenticated) {

            if (result.reason === "configuration_missing") {
                document.body.innerHTML = `
                    <div style="padding:40px;text-align:center">
                        <h2>Admin System Not Configured</h2>
                        <p>Supabase configuration is required.</p>
                    </div>
                `;
                return null;
            }

            window.location.replace("../../login/administration/");
            return null;
        }

        return result.user;
    }
};

window.AdminAuthGuard = AdminAuthGuard;
