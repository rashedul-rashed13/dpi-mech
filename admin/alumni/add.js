
document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    const supabase = window.supabaseClient;
    const form = document.getElementById("addAlumniForm");
    const submitButton = form?.querySelector('button[type="submit"]');

    if (!supabase || !form || !submitButton) {
        console.error("Supabase or form not found.");
        return;
    }

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const fullName = document
            .getElementById("fullName").value.trim();

        const passingYear = Number(
            document.getElementById("passingYear").value
        );

        const contact = document
            .getElementById("contact").value.trim();

        const password = document
            .getElementById("temporaryPassword").value;

        if (!fullName || !passingYear || !contact || !password) {
            alert("Please complete all required fields.");
            return;
        }

        if (password.length < 8) {
            alert("Password must be at least 8 characters.");
            return;
        }

        submitButton.disabled = true;
        submitButton.innerHTML =
            '<i class="fas fa-spinner fa-spin"></i> Creating Account...';

        try {
            // Confirm that an admin session exists
            const { data: sessionData, error: sessionError } =
                await supabase.auth.getSession();

            if (sessionError || !sessionData.session) {
                throw new Error("Your session has expired. Please log in again.");
            }

            // Call the secure Supabase Edge Function
            const { data, error } = await supabase.functions.invoke(
                "create-alumni-account",
                {
                    body: {
                        full_name: fullName,
                        passing_year: passingYear,
                        contact: contact,
                        password: password
                    }
                }
            );

            if (error) {
                let message = error.message;

                if (error.context) {
                    try {
                        const response = await error.context.json();
                        if (response.error) {
                            message = response.error;
                        }
                    } catch (_) {
                        // Keep the original error message
                    }
                }

                throw new Error(message);
            }

            if (!data || !data.success) {
                throw new Error(
                    data?.error || "Account creation failed."
                );
            }

            alert(
                "Alumni account created successfully!\n\n" +
                "The alumni can now log in using the provided credentials."
            );

            form.reset();

            // Return to Alumni Management
            window.location.href = "index.html";

        } catch (error) {
            console.error("Create Alumni Error:", error);

            alert(
                "Account Creation Failed!\n\n" +
                (error.message || "Please try again.")
            );

        } finally {
            submitButton.disabled = false;
            submitButton.innerHTML =
                '<i class="fas fa-user-plus"></i> Create Alumni Account';
        }
    });
});
