
document.addEventListener("DOMContentLoaded", function () {
  "use strict";

  // =========================================
  // 1. SUPABASE & ELEMENTS
  // =========================================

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

  if ($("currentYear")) {
    $("currentYear").textContent = new Date().getFullYear();
  }

  function hideAlerts() {
    if (loginError) loginError.hidden = true;
    if (loginSuccess) loginSuccess.hidden = true;
  }

  function showError(message) {
    hideAlerts();

    if (errorMessage) errorMessage.textContent = message;
    if (loginError) loginError.hidden = false;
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

  function isValidEmail(email) {
    return /^[a-z0-9._%+-]+@(gmail\.com|yahoo\.com)$/i.test(email);
  }

  if (!supabase?.auth) {
    showError(
      "Supabase connection failed. Please check the Supabase configuration."
    );
    return;
  }

  // =========================================
  // 2. REMEMBER EMAIL
  // =========================================

  try {
    const savedEmail = localStorage.getItem("maa_student_email");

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
  // 3. SHOW / HIDE PASSWORD
  // =========================================

  togglePassword?.addEventListener("click", function () {
    const visible = passwordInput.type === "password";

    passwordInput.type = visible ? "text" : "password";
    togglePassword.textContent = visible ? "Hide" : "Show";

    togglePassword.setAttribute(
      "aria-label",
      visible ? "Hide password" : "Show password"
    );
  });

  // =========================================
  // 4. VALIDATION
  // =========================================

  function validateForm() {
    clearErrors();
    hideAlerts();

    let valid = true;

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!email) {
      emailError.textContent = "Please enter your email address.";
      emailInput.classList.add("invalid");
      valid = false;
    } else if (!isValidEmail(email)) {
      emailError.textContent =
        "Only Gmail and Yahoo email addresses are accepted.";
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

  // =========================================
  // 5. LOGIN
  // =========================================

  loginForm?.addEventListener("submit", async function (event) {
    event.preventDefault();

    if (!validateForm()) return;

    const email = emailInput.value.trim().toLowerCase();
    const password = passwordInput.value;

    loginButton.disabled = true;

    if (buttonText) {
      buttonText.textContent = "Signing In...";
    }

    try {
      if (rememberMe?.checked) {
        localStorage.setItem("maa_student_email", email);
      } else {
        localStorage.removeItem("maa_student_email");
      }
    } catch (error) {
      console.warn("Remember email unavailable:", error);
    }

    try {
      const { data, error } =
        await supabase.auth.signInWithPassword({
          email,
          password
        });

      if (error) {
        const message = error.message.toLowerCase();

        if (message.includes("email not confirmed")) {
          throw new Error(
            "Your email is not confirmed. Please contact the administrator."
          );
        }

        if (message.includes("invalid login credentials")) {
          throw new Error(
            "Incorrect email or password. Please check your credentials."
          );
        }

        throw error;
      }

      const user = data.user;

      if (!user) {
        throw new Error("Authentication failed. Please try again.");
      }

      // =====================================
      // 6. VERIFY STUDENT ROLE
      // =====================================

      const metadata = user.user_metadata || {};
      const accountRole = String(metadata.role || "").toLowerCase();

      if (accountRole !== "student") {
        await supabase.auth.signOut();

        if (accountRole === "teacher") {
          throw new Error(
            "This is a Teacher account. Please use the Teacher Login Portal."
          );
        }

        throw new Error(
          "This account is not registered as a Student account."
        );
      }

      // =====================================
      // 7. VERIFY ACTIVE SESSION
      // =====================================

      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();

      if (sessionError) throw sessionError;

      if (!sessionData.session) {
        throw new Error(
          "Login session could not be established. Please try again."
        );
      }

      // No localStorage login flag is created.
      // Supabase manages the real authentication session.

      showSuccess(
        "Login successful! Redirecting to homepage..."
      );

      if (buttonText) {
        buttonText.textContent = "Login Successful";
      }

      // =====================================
      // 8. REDIRECT TO HOMEPAGE
      // =====================================

      setTimeout(function () {
        window.location.replace("../../index.html");
      }, 900);

    } catch (error) {
      console.error("Student login failed:", error);

      showError(
        error.message || "Login failed. Please try again."
      );

      loginButton.disabled = false;

      if (buttonText) {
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

    const email = emailInput.value.trim().toLowerCase();

    if (!email || !isValidEmail(email)) {
      emailError.textContent =
        "Please enter your registered Gmail or Yahoo address.";

      emailInput.classList.add("invalid");
      emailInput.focus();

      return;
    }

    try {
      const { error } =
        await supabase.auth.resetPasswordForEmail(email, {
          redirectTo:
            window.location.origin +
            "/dpi-mech/login/student/reset-password.html"
        });

      if (error) throw error;

      showSuccess(
        "If an account exists for this email, a password reset link will be sent."
      );

    } catch (error) {
      console.error("Student password reset error:", error);

      showError(
        error.message || "Password reset request failed."
      );
    }
  });

  // =========================================
  // 10. CLEAR ERRORS WHILE TYPING
  // =========================================

  emailInput?.addEventListener("input", function () {
    if (emailError) emailError.textContent = "";

    emailInput.classList.remove("invalid");
    hideAlerts();
  });

  passwordInput?.addEventListener("input", function () {
    if (passwordError) passwordError.textContent = "";

    passwordInput.classList.remove("invalid");
    hideAlerts();
  });

  console.log("Mechanical Alumni Student Login initialized.");
});
