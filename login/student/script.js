
/* =========================================
   MECHANICAL ALUMNI ASSOCIATION
   STUDENT LOGIN
   SUPABASE AUTHENTICATION
========================================= */

document.addEventListener("DOMContentLoaded", function () {
    "use strict";

    const supabase = window.supabaseClient;

    const $ = id => document.getElementById(id);

    const loginForm = $("studentLoginForm");
    const emailInput = $("email");
    const passwordInput = $("password");

    const loginButton = $("loginButton");
    const buttonText = $("buttonText");
    const togglePassword = $("togglePassword");

    const loginError = $("loginError");
    const errorMessage = $("errorMessage");
    const loginSuccess = $("loginSuccess");

    const emailError = $("emailError");
    const passwordError = $("passwordError");

    const rememberMe = $("rememberMe");
    const forgotPassword = $("forgotPassword");

    // =========================================
    // 1. INITIALIZATION
    // =========================================

    if ($("currentYear")) {
        $("currentYear").textContent =
            new Date().getFullYear();
    }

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

    function clearErrors() {
        if (emailError) emailError.textContent = "";
        if (passwordError) passwordError.textContent = "";

        emailInput?.classList.remove("invalid");
        passwordInput?.classList.remove("invalid");
    }

    if (!supabase || !supabase.auth) {
        showError(
            "Supabase connection failed. Please check supabase-config.js."
        );
        return;
    }

    // =========================================
    // 2. REMEMBER EMAIL
    // =========================================

    try {
        const savedEmail =
            localStorage.getItem("maa_student_email");

        if (savedEmail && emailInput) {
            emailInput.value = savedEmail;

            if (rememberMe) {
                rememberMe.checked = true;
            }
        }
    } catch (error) {
        console.warn("Remember email unavailable:", error);
    }

    // =========================================
    // 3. PASSWORD VISIBILITY
    // =========================================

    togglePassword?.addEventListener("click", function () {

        const visible =
            passwordInput.type === "password";

        passwordInput.type =
            visible ? "text" : "password";

        togglePassword.textContent =
            visible ? "Hide" : "Show";

        togglePassword.setAttribute(
            "aria-label",
            visible ? "Hide password" : "Show password"
        );
    });

    // =========================================
    // 4. VALIDATION
    // =========================================

    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
    }

    function validateForm() {

        clearErrors();
        hideAlerts();

        let valid = true;

        const email = emailInput.value.trim();
        const password = passwordInput.value;

        if (!email) {
            emailError.textContent =
                "Please enter your email address.";

            emailInput.classList.add("invalid");
            valid = false;

        } else if (!isValidEmail(email)) {

            emailError.textContent =
                "Please enter a valid email address.";

            emailInput.classList.add("invalid");
            valid = false;
        }

        if (!password.trim()) {

            passwordError.textContent =
                "Please enter your password.";

            passwordInput.classList.add("invalid");
            valid = false;
        }

        if (!valid) {
            showError(
                "Please complete the required fields correctly."
            );
        }

        return valid;
    }

    // =========================================
    // 5. LOGIN
    // =========================================

    loginForm?.addEventListener("submit", async function (event) {

        event.preventDefault();

        if (!validateForm()) return;

        const email =
            emailInput.value.trim().toLowerCase();

        const password =
            passwordInput.value;

        hideAlerts();
        clearErrors();

        loginButton.disabled = true;

        if (buttonText) {
            buttonText.textContent = "Signing In...";
        }

        // Remember email only
        try {
            if (rememberMe?.checked) {
                localStorage.setItem(
                    "maa_student_email",
                    email
                );
            } else {
                localStorage.removeItem(
                    "maa_student_email"
                );
            }
        } catch (error) {
            console.warn("Remember email unavailable:", error);
        }

        try {

            // Supabase Email / Password Authentication

            const { data, error } =
                await supabase.auth.signInWithPassword({
                    email: email,
                    password: password
                });

            if (error) {
                console.error("Supabase login error:", error);

                if (
                    error.message.toLowerCase().includes("email not confirmed")
                ) {
                    throw new Error(
                        "Your email is not verified. Please check your inbox and confirm your email first."
                    );
                }

                if (
                    error.message.toLowerCase().includes("invalid login credentials")
                ) {
                    throw new Error(
                        "Incorrect email or password. Please check your credentials."
                    );
                }

                throw error;
            }

            const user = data.user;

            if (!user) {
                throw new Error(
                    "Authentication failed. Please try again."
                );
            }

            // =================================
            // 6. READ SIGNUP METADATA
            // =================================

            const metadata =
                user.user_metadata || {};

            const accountRole =
                metadata.role || "student";

            if (accountRole === "teacher") {

                await supabase.auth.signOut();

                throw new Error(
                    "This account belongs to a teacher. Please use the Teacher Login Portal."
                );
            }

            // =================================
            // 7. STORE PORTAL INFORMATION
            // =================================

            sessionStorage.setItem(
                "maa_portal_role",
                accountRole
            );

            sessionStorage.setItem(
                "maa_profile_completed",
                "false"
            );

            sessionStorage.setItem(
                "maa_user_name",
                metadata.full_name || ""
            );

            sessionStorage.setItem(
                "maa_user_email",
                user.email || email
            );

            // =================================
            // 8. LOGIN SUCCESS
            // =================================

            showSuccess(
                "Login successful! Welcome to Mechanical Alumni Association."
            );

            if (buttonText) {
                buttonText.textContent = "Login Successful";
            }

            console.log("Login successful:", {
                userId: user.id,
                email: user.email,
                role: accountRole
            });

            /*
             * Dashboard redirect will be added
             * after the Student Dashboard URL is confirmed.
             *
             * Supabase session remains active.
             */

        } catch (error) {

            console.error("Login failed:", error);

            showError(
                error.message || "Login failed. Please try again."
            );

        } finally {

            loginButton.disabled = false;

            if (buttonText &&
                buttonText.textContent !== "Login Successful") {
                buttonText.textContent = "Sign In";
            }
        }
    });

    // =========================================
    // 9. FORGOT PASSWORD
    // =========================================

    forgotPassword?.addEventListener("click", async function (event) {

        event.preventDefault();

        hideAlerts();
        clearErrors();

        const email =
            emailInput.value.trim().toLowerCase();

        if (!email || !isValidEmail(email)) {

            emailError.textContent =
                "Please enter your registered email address.";

            emailInput.classList.add("invalid");
            emailInput.focus();

            return;
        }

        try {

            const { error } =
                await supabase.auth.resetPasswordForEmail(
                    email,
                    {
                        redirectTo:
                            window.location.origin +
                            "/login/student/reset-password.html"
                    }
                );

            if (error) throw error;

            showSuccess(
                "If an account exists for this email, a password reset link will be sent."
            );

        } catch (error) {

            console.error("Password reset error:", error);

            showError(
                error.message ||
                "Password reset request failed."
            );
        }
    });

    // =========================================
    // 10. CLEAR ERRORS WHILE TYPING
    // =========================================

    emailInput?.addEventListener("input", function () {
        emailError.textContent = "";
        emailInput.classList.remove("invalid");
        hideAlerts();
    });

    passwordInput?.addEventListener("input", function () {
        passwordError.textContent = "";
        passwordInput.classList.remove("invalid");
        hideAlerts();
    });

    console.log(
        "Mechanical Alumni Student Login initialized."
    );

});
