
document.addEventListener("DOMContentLoaded", function () {

  // =====================================
  // 1. ELEMENT SELECTORS
  // =====================================

  const loginForm = document.getElementById("adminLoginForm");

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
  // 3. REMEMBER EMAIL
  // =====================================

  const savedEmail = localStorage.getItem("maa_admin_email");

  if (savedEmail && emailInput) {
    emailInput.value = savedEmail;

    if (rememberMe) {
      rememberMe.checked = true;
    }
  }


  // =====================================
  // 4. SHOW / HIDE PASSWORD
  // =====================================

  if (togglePassword && passwordInput) {

    togglePassword.addEventListener("click", function () {

      const isPassword = passwordInput.type === "password";

      passwordInput.type = isPassword ? "text" : "password";

      togglePassword.setAttribute(
        "aria-label",
        isPassword ? "Hide password" : "Show password"
      );

      togglePassword.classList.toggle("active", isPassword);

    });

  }


  // =====================================
  // 5. ALERT FUNCTIONS
  // =====================================

  function hideAlerts() {

    if (loginError) {
      loginError.style.display = "none";
    }

    if (loginSuccess) {
      loginSuccess.style.display = "none";
    }

  }


  function showError(message) {

    hideAlerts();

    if (errorMessage) {
      errorMessage.textContent = message;
    }

    if (loginError) {
      loginError.style.display = "flex";
    }

  }


  function showSuccess(message) {

    hideAlerts();

    if (loginSuccess) {
      loginSuccess.textContent = message;
      loginSuccess.style.display = "block";
    }

  }


  // =====================================
  // 6. CLEAR FIELD ERRORS
  // =====================================

  function clearFieldErrors() {

    if (emailError) {
      emailError.textContent = "";
    }

    if (passwordError) {
      passwordError.textContent = "";
    }

    if (emailInput) {
      emailInput.classList.remove("input-error");
    }

    if (passwordInput) {
      passwordInput.classList.remove("input-error");
    }

  }


  // =====================================
  // 7. EMAIL VALIDATION
  // =====================================

  function validateEmail() {

    const email = emailInput.value.trim();

    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email) {

      emailError.textContent = "Please enter your email address.";

      emailInput.classList.add("input-error");

      return false;

    }

    if (!emailPattern.test(email)) {

      emailError.textContent = "Please enter a valid email address.";

      emailInput.classList.add("input-error");

      return false;

    }

    emailError.textContent = "";

    emailInput.classList.remove("input-error");

    return true;

  }


  // =====================================
  // 8. PASSWORD VALIDATION
  // =====================================

  function validatePassword() {

    const password = passwordInput.value;

    if (!password) {

      passwordError.textContent = "Please enter your password.";

      passwordInput.classList.add("input-error");

      return false;

    }

    passwordError.textContent = "";

    passwordInput.classList.remove("input-error");

    return true;

  }


  // =====================================
  // 9. INPUT EVENTS
  // =====================================

  if (emailInput) {

    emailInput.addEventListener("input", function () {

      hideAlerts();

      if (emailError) {
        emailError.textContent = "";
      }

      emailInput.classList.remove("input-error");

    });

  }


  if (passwordInput) {

    passwordInput.addEventListener("input", function () {

      hideAlerts();

      if (passwordError) {
        passwordError.textContent = "";
      }

      passwordInput.classList.remove("input-error");

    });

  }


  // =====================================
  // 10. ADMIN LOGIN SUBMISSION
  // =====================================

  if (loginForm) {

    loginForm.addEventListener("submit", function (event) {

      event.preventDefault();

      hideAlerts();

      clearFieldErrors();

      const emailValid = validateEmail();
      const passwordValid = validatePassword();

      if (!emailValid || !passwordValid) {
        return;
      }


      // Remember Email

      if (rememberMe && rememberMe.checked) {

        localStorage.setItem(
          "maa_admin_email",
          emailInput.value.trim()
        );

      } else {

        localStorage.removeItem("maa_admin_email");

      }


      // Loading State

      loginButton.disabled = true;

      buttonText.textContent = "Signing In...";


      // FRONTEND DEMO ONLY
      // Supabase Authentication will be connected later.

      setTimeout(function () {

        showError(
          "Incorrect email or password. Please check your credentials and try again."
        );

        loginButton.disabled = false;

        buttonText.textContent = "Secure Sign In";

      }, 800);

    });

  }


  // =====================================
  // 11. FORGOT PASSWORD
  // =====================================

  if (forgotPassword) {

    forgotPassword.addEventListener("click", function (event) {

      event.preventDefault();

      hideAlerts();

      clearFieldErrors();

      if (!validateEmail()) {
        return;
      }

      showSuccess(
        "Password reset will be available after secure account authentication is connected."
      );

    });

  }

});
