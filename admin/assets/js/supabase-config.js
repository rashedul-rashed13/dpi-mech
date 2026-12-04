
/* =========================================
   MECHANICAL ALUMNI ASSOCIATION
   SUPABASE CONFIGURATION
========================================= */

(function () {
    "use strict";

    const SUPABASE_URL =
        "https://cszefgpvuwkcbxgirwgc.supabase.co";

    const SUPABASE_PUBLISHABLE_KEY =
        "sb_publishable_qN9-0iHThton1Tc-wohN8A_c3vLubYA";

    if (!window.supabase || !window.supabase.createClient) {
        console.error("Supabase library not loaded.");
        return;
    }

    window.supabaseClient = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_PUBLISHABLE_KEY
    );

    console.log("Supabase connected successfully.");

})();
