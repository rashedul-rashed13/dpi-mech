
/* ==========================================
   MECHANICAL ALUMNI ASSOCIATION
   SUPABASE CONFIGURATION
========================================== */

const ADMIN_SUPABASE_URL = "YOUR_SUPABASE_PROJECT_URL";

const ADMIN_SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_KEY";

let adminSupabase = null;

function initializeAdminSupabase() {

    if (!window.supabase || !window.supabase.createClient) {
        console.error("Supabase library is not loaded.");
        return null;
    }

    if (
        ADMIN_SUPABASE_URL === "YOUR_SUPABASE_PROJECT_URL" ||
        ADMIN_SUPABASE_ANON_KEY === "YOUR_SUPABASE_ANON_KEY"
    ) {
        console.warn("Please configure your Supabase URL and Anon Key.");
        return null;
    }

    if (!adminSupabase) {
        adminSupabase = window.supabase.createClient(
            ADMIN_SUPABASE_URL,
            ADMIN_SUPABASE_ANON_KEY
        );
    }

    return adminSupabase;
}

window.initializeAdminSupabase = initializeAdminSupabase;
