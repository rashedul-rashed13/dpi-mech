
/* =========================================
   MECHANICAL ALUMNI ASSOCIATION
   STUDENT & ALUMNI LOGIN
   SUPABASE AUTHENTICATION
========================================= */

document.addEventListener("DOMContentLoaded", function () {
    "use strict";

    const supabase = window.supabaseClient;

    const loginForm = document.getElementById("studentLoginForm");
    const emailInput = document.getElementById("email");
    const passwordInput = document.getElementById("password");

    const loginButton = document.getElementById("loginButton");
    const buttonText = document.getElementById("buttonText");
    const togglePassword = document.getElementById("togglePassword");

    const loginError = document.getElementById("loginError");
    const errorMessage = document.getElementById("errorMessage");
    const loginSuccess = document.getElementById("loginSuccess");

    const emailError = document.getElementById("emailError");
    const passwordError = document.getElementById("passwordError");

    const rememberMe = document.getElementById("rememberMe");
    const forgotPassword = document.getElementById("forgotPassword");
    const currentYear = document.getElementById("currentYear");

    // Current year
    if (currentYear) {
        currentYear.textContent = new Date().getFullYear();
    }

    // Supabase connection check
    if (!supabase) {
        showError("Supabase connection not found. Please try again later.");
        return;
    }

    // Show / Hide Password
    if (togglePassword && passwordInput) {
        togglePassword.addEventListener("click", function () {
            const show = passwordInput.type === "password";

            passwordInput.type = show ? "text" : "password";
            togglePassword.textContent = show ? "Hide" : "Show";

            togglePassword.setAttribute(
                "aria-label",
                show ? "Hide password" : "Show password"
            );
        });
    }

    // Alert functions
    function hideAlerts() {
        if (loginError) loginError.hidden = true;
        if (loginSuccess) loginSuccess.hidden = true;
    }

    function showError(message) {
        hideAlerts();

        if (errorMessage) {
            errorMessage.textContent = message;
        }

        if (loginError) {
            loginError.hidden = false;
        }
    }

    function showSuccess(message) {
        hideAlerts();

        if (loginSuccess) {
            loginSuccess.textContent = message;
            loginSuccess.hidden = false;
        }
    }

    // Clear field errors
    function clearFieldErrors() {
        if (emailError) emailError.textContent = "";
        if (passwordError) passwordError.textContent = "";

        if (emailInput) emailInput.classList.remove("invalid");
        if (passwordInput) passwordInput.classList.remove("invalid");
    }

    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
    }

    // Form validation
    function validateForm() {
        clearFieldErrors();
        hideAlerts();

        let valid = true;

        const email = emailInput.value.trim();
        const password = passwordInput.value;

        if (!email) {
            emailError.textContent = "Please enter your email address.";
            emailInput.classList.add("invalid");
            valid = false;
        } else if (!isValidEmail(email)) {
            emailError.textContent = "Please enter a valid email address.";
            emailInput.classList.add("invalid");
            valid = false;
        }

        if (!password.trim()) {
            passwordError.textContent = "Please enter your password.";
            passwordInput.classList.add("invalid");
            valid = false;
        }

        if (!valid) {
            showError("Please complete the required fields correctly.");
        }

        return valid;
    }

    // Remember email only
    const savedEmail = localStorage.getItem("maa_student_email");

    if (savedEmail && emailInput) {
        emailInput.value = savedEmail;
        if (rememberMe) rememberMe.checked = true;
    }

    // Check whether user is an Alumni
    async function findAlumni(user) {
        const { data, error } = await supabase
            .from("alumni")
            .select("id, user_id, profile_completed")
            .eq("user_id", user.id)
            .maybeSingle();

        if (error) {
            throw new Error(
                "Could not verify Alumni profile. Check Alumni table permissions."
            );
        }

        return data;
    }

    // Check whether user is a Student
    async function findStudent(user, email) {
        // First try linking through Auth user ID
        const result = await supabase
            .from("students")
            .select("id")
            .eq("user_id", user.id)
            .maybeSingle();

        if (!result.error && result.data) {
            return result.data;
        }

        // Compatibility fallback for older student records
        const fallback = await supabase
            .from("students")
            .select("id")
            .eq("email", email)
            .maybeSingle();

        if (fallback.error) {
            throw new Error(
                "Could not verify Student profile. Check the students table and its permissions."
            );
        }

        return fallback.data;
    }

    // Login
    if (loginForm) {
        loginForm.addEventListener("submit", async function (event) {
            event.preventDefault();

            if (!validateForm()) return;

            const email = emailInput.value.trim().toLowerCase();
            const password = passwordInput.value;

            if (rememberMe && rememberMe.checked) {
                localStorage.setItem("maa_student_email", email);
            } else {
                localStorage.removeItem("maa_student_email");
            }

            loginButton.disabled = true;

            if (buttonText) {
                buttonText.textContent = "Signing In...";
            }

            hideAlerts();

            try {
                // Authenticate through Supabase Auth
                const { data, error } = await supabase.auth.signInWithPassword({
                    email: email,
                    password: password
                });

                if (error) {
                    throw new Error("Incorrect email or password.");
                }

                const user = data.user;

                if (!user) {
                    throw new Error("Unable to verify your account.");
                }

                // Identify account type
                const alumni = await findAlumni(user);

                let accountType = null;

                if (alumni) {
                    accountType = "alumni";
                } else {
                    const student = await findStudent(user, email);

                    if (student) {
                        accountType = "student";
                    }
                }

                if (!accountType) {
                    await supabase.auth.signOut();

                    throw new Error(
                        "Your account is not registered as a Student or Alumni."
                    );
                }

                // Save non-sensitive portal information
                sessionStorage.setItem(
                    "maa_portal_role",
                    accountType
                );

                sessionStorage.setItem(
                    "maa_profile_completed",
                    accountType === "alumni"
                        ? String(alumni.profile_completed === true)
                        : "true"
                );

                // Successful authentication
                showSuccess(
                    accountType === "alumni"
                        ? "Alumni login successful!"
                        : "Student login successful!"
                );

                if (buttonText) {
                    buttonText.textContent = "Login Successful";
                }

                /*
                 * Dashboard redirect will be connected
                 * after the Student/Alumni dashboard paths
                 * are finalized.
                 */

            } catch (error) {
                console.error("Login error:", error);
                showError(error.message || "Login failed. Please try again.");
            } finally {
                loginButton.disabled = false;

                if (buttonText &&
                    buttonText.textContent !== "Login Successful") {
                    buttonText.textContent = "Sign In";
                }
            }
        });
    }

    // Forgot Password
    if (forgotPassword) {
        forgotPassword.addEventListener("click", async function (event) {
            event.preventDefault();

            hideAlerts();
            clearFieldErrors();

            const email = emailInput.value.trim().toLowerCase();

            if (!email || !isValidEmail(email)) {
                emailError.textContent =
                    "Please enter your registered email address.";

                emailInput.classList.add("invalid");
                emailInput.focus();
                return;
            }

            try {
                const { error } = await supabase.auth.resetPasswordForEmail(email);

                if (error) throw error;

                showSuccess(
                    "If an account exists for this email, a password reset link will be sent."
                );

            } catch (error) {
                showError(error.message || "Password reset request failed.");
            }
        });
    }

    // Clear errors while typing
    if (emailInput) {
        emailInput.addEventListener("input", function () {
            if (emailError) emailError.textContent = "";
            emailInput.classList.remove("invalid");
            hideAlerts();
        });
    }

    if (passwordInput) {
        passwordInput.addEventListener("input", function () {
            if (passwordError) passwordError.textContent = "";
            passwordInput.classList.remove("invalid");
            hideAlerts();
        });
    }
});
