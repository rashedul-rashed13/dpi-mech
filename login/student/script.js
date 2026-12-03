
/* =========================================
   MECHANICAL ALUMNI ASSOCIATION
   STUDENT LOGIN - JAVASCRIPT
========================================= */

document.addEventListener("DOMContentLoaded", function () {

  // =====================================
  // 1. ELEMENT SELECTORS
  // =====================================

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


  // =====================================
  // 2. CURRENT YEAR
  // =====================================

  if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
  }


  // =====================================
  // 3. SHOW / HIDE PASSWORD
  // =====================================

  if (togglePassword && passwordInput) {

    togglePassword.addEventListener("click", function () {

      const isPassword = passwordInput.type === "password";

      passwordInput.type = isPassword ? "text" : "password";

      togglePassword.textContent = isPassword ? "Hide" : "Show";

      togglePassword.setAttribute(
        "aria-label",
        isPassword ? "Hide password" : "Show password"
      );

    });

  }


  // =====================================
  // 4. ALERT FUNCTIONS
  // =====================================

  function hideAlerts() {

    if (loginError) {
      loginError.hidden = true;
    }

    if (loginSuccess) {
      loginSuccess.hidden = true;
    }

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


  // =====================================
  // 5. CLEAR FIELD ERRORS
  // =====================================

  function clearFieldErrors() {

    if (emailError) {
      emailError.textContent = "";
    }

    if (passwordError) {
      passwordError.textContent = "";
    }

    if (emailInput) {
      emailInput.classList.remove("invalid");
    }

    if (passwordInput) {
      passwordInput.classList.remove("invalid");
    }

  }


  // =====================================
  // 6. EMAIL VALIDATION
  // =====================================

  function isValidEmail(email) {

    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    return emailPattern.test(email);

  }


  // =====================================
  // 7. FORM VALIDATION
  // =====================================

  function validateForm() {

    clearFieldErrors();
    hideAlerts();

    let isValid = true;

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!email) {

      emailError.textContent = "Please enter your email address.";

      emailInput.classList.add("invalid");

      isValid = false;

    } else if (!isValidEmail(email)) {

      emailError.textContent = "Please enter a valid email address.";

      emailInput.classList.add("invalid");

      isValid = false;

    }

    if (!password.trim()) {

      passwordError.textContent = "Please enter your password.";

      passwordInput.classList.add("invalid");

      isValid = false;

    }

    if (!isValid) {

      showError("Please complete the required fields correctly.");

    }

    return isValid;

  }


  // =====================================
  // 8. REMEMBER ME
  // =====================================

  const savedEmail = localStorage.getItem("maa_student_email");

  if (savedEmail) {

    emailInput.value = savedEmail;

    rememberMe.checked = true;

  }


  // =====================================
  // 9. LOGIN FORM SUBMISSION
  // =====================================

  if (loginForm) {

    loginForm.addEventListener("submit", function (event) {

      event.preventDefault();

      if (!validateForm()) {
        return;
      }

      const email = emailInput.value.trim();
      const password = passwordInput.value;

      // Remember email only.
      // Never save the password in localStorage.

      if (rememberMe.checked) {

        localStorage.setItem("maa_student_email", email);

      } else {

        localStorage.removeItem("maa_student_email");

      }


      // FRONTEND DEMO ONLY
      // Real authentication will be connected with Supabase later.

      loginButton.disabled = true;

      buttonText.textContent = "Signing In...";

      hideAlerts();

      setTimeout(function () {

        loginButton.disabled = false;

        buttonText.textContent = "Sign In";

        showError(
          "Incorrect email or password. Please check your credentials and try again."
        );

      }, 800);

    });

  }


  // =====================================
  // 10. FORGOT PASSWORD
  // =====================================

  if (forgotPassword) {

    forgotPassword.addEventListener("click", function (event) {

      event.preventDefault();

      hideAlerts();
      clearFieldErrors();

      const email = emailInput.value.trim();

      if (!email) {

        emailError.textContent =
          "Please enter your registered email first.";

        emailInput.classList.add("invalid");

        emailInput.focus();

        return;

      }

      if (!isValidEmail(email)) {

        emailError.textContent =
          "Please enter a valid email address.";

        emailInput.classList.add("invalid");

        emailInput.focus();

        return;

      }

      showSuccess(
        "Password reset will be available after account authentication is connected."
      );

    });

  }


  // =====================================
  // 11. CLEAR ERRORS WHILE TYPING
  // =====================================

  if (emailInput) {

    emailInput.addEventListener("input", function () {

      emailError.textContent = "";

      emailInput.classList.remove("invalid");

      hideAlerts();

    });

  }


  if (passwordInput) {

    passwordInput.addEventListener("input", function () {

      passwordError.textContent = "";

      passwordInput.classList.remove("invalid");

      hideAlerts();

    });

  }

});
