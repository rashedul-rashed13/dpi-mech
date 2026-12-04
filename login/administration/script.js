
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// ==========================================
// 1. SUPABASE CONFIGURATION
// ==========================================

const SUPABASE_URL =
  "https://cszefgpvuwkcbxgirwgc.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_qN9-0iHThton1Tc-wohN8A_c3vLubYA";

const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

// ==========================================
// 2. DASHBOARD URL
// ==========================================

// তোমার Admin Dashboard-এর প্রকৃত URL অনুযায়ী
// প্রয়োজন হলে এই ঠিকানাটি পরিবর্তন করবে।
const DASHBOARD_URL = "../../admin/";


// ==========================================
// 3. ELEMENT SELECTORS
// ==========================================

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


// ==========================================
// 4. CURRENT YEAR
// ==========================================

if (currentYear) {
  currentYear.textContent = new Date().getFullYear();
}


// ==========================================
// 5. REMEMBER EMAIL
// ==========================================

const savedEmail = localStorage.getItem("maa_admin_email");

if (savedEmail && emailInput) {
  emailInput.value = savedEmail;

  if (rememberMe) {
    rememberMe.checked = true;
  }
}


// ==========================================
// 6. SHOW / HIDE PASSWORD
// ==========================================

if (togglePassword && passwordInput) {

  togglePassword.addEventListener("click", function () {

    const isPassword = passwordInput.type === "password";

    passwordInput.type = isPassword ? "text" : "password";

    togglePassword.textContent = isPassword ? "Hide" : "Show";

    togglePassword.setAttribute(
      "aria-label",
      isPassword ? "Hide password" : "Show password"
    );

    togglePassword.classList.toggle("active", isPassword);

  });

}


// ==========================================
// 7. ALERT FUNCTIONS
// ==========================================

function hideAlerts() {

  if (loginError) {
    loginError.hidden = true;
    loginError.style.display = "none";
  }

  if (loginSuccess) {
    loginSuccess.hidden = true;
    loginSuccess.style.display = "none";
  }

}


function showError(message) {

  hideAlerts();

  if (errorMessage) {
    errorMessage.textContent = message;
  }

  if (loginError) {
    loginError.hidden = false;
    loginError.style.display = "flex";
  }

}


function showSuccess(message) {

  hideAlerts();

  if (loginSuccess) {
    loginSuccess.textContent = message;
    loginSuccess.hidden = false;
    loginSuccess.style.display = "block";
  }

}


// ==========================================
// 8. FIELD ERROR FUNCTIONS
// ==========================================

function clearFieldErrors() {

  if (emailError) emailError.textContent = "";

  if (passwordError) passwordError.textContent = "";

  if (emailInput) {
    emailInput.classList.remove("input-error");
  }

  if (passwordInput) {
    passwordInput.classList.remove("input-error");
  }

}


function validateEmail() {

  const email = emailInput.value.trim();

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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


// ==========================================
// 9. INPUT EVENTS
// ==========================================

if (emailInput) {

  emailInput.addEventListener("input", function () {

    hideAlerts();

    emailError.textContent = "";

    emailInput.classList.remove("input-error");

  });

}


if (passwordInput) {

  passwordInput.addEventListener("input", function () {

    hideAlerts();

    passwordError.textContent = "";

    passwordInput.classList.remove("input-error");

  });

}


// ==========================================
// 10. LOADING STATE
// ==========================================

function setLoading(isLoading) {

  if (loginButton) {
    loginButton.disabled = isLoading;
  }

  if (buttonText) {
    buttonText.textContent = isLoading
      ? "Signing In..."
      : "Secure Sign In";
  }

}


// ==========================================
// 11. SUPABASE ADMIN LOGIN
// ==========================================

if (loginForm) {

  loginForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    hideAlerts();

    clearFieldErrors();

    const emailValid = validateEmail();
    const passwordValid = validatePassword();

    if (!emailValid || !passwordValid) {
      return;
    }

    const email = emailInput.value.trim().toLowerCase();
    const password = passwordInput.value;

    setLoading(true);

    try {

      // STEP 1: SUPABASE AUTHENTICATION

      const { data: authData, error: authError } =
        await supabase.auth.signInWithPassword({
          email: email,
          password: password
        });

      if (authError) {
        throw new Error(
          "Incorrect email or password. Please check your credentials and try again."
        );
      }

      const user = authData.user;

      if (!user) {
        throw new Error("Authentication failed. Please try again.");
      }


      // STEP 2: CHECK ADMIN DATABASE RECORD

      const { data: admin, error: adminError } =
        await supabase
          .from("admin_users")
          .select("user_id, full_name, email, role, is_active")
          .eq("user_id", user.id)
          .maybeSingle();

      if (adminError) {

        await supabase.auth.signOut();

        throw new Error(
          "Unable to verify administrator permissions. Please contact support."
        );

      }


      // STEP 3: CHECK ADMIN EXISTS

      if (!admin) {

        await supabase.auth.signOut();

        throw new Error(
          "Access Denied! This account is not registered as an administrator."
        );

      }


      // STEP 4: CHECK ACTIVE STATUS

      if (admin.is_active !== true) {

        await supabase.auth.signOut();

        throw new Error(
          "Your administrator account is inactive. Please contact the Super Admin."
        );

      }


      // STEP 5: CHECK ADMIN ROLE

      const allowedRoles = [
        "super_admin",
        "general_admin",
        "division_admin",
        "finance_admin"
      ];

      if (!allowedRoles.includes(admin.role)) {

        await supabase.auth.signOut();

        throw new Error(
          "Access Denied! Your account does not have an authorized admin role."
        );

      }


      // STEP 6: REMEMBER EMAIL

      if (rememberMe && rememberMe.checked) {

        localStorage.setItem("maa_admin_email", email);

      } else {

        localStorage.removeItem("maa_admin_email");

      }


      // STEP 7: SAVE BASIC ADMIN INFORMATION

      sessionStorage.setItem(
        "maa_admin_role",
        admin.role
      );

      sessionStorage.setItem(
        "maa_admin_name",
        admin.full_name || ""
      );


      // STEP 8: SUCCESS

      showSuccess("Login successful! Redirecting to dashboard...");

      setLoading(true);

      setTimeout(function () {

        window.location.href = DASHBOARD_URL;

      }, 1000);

    } catch (error) {

      console.error("Admin Login Error:", error);

      showError(
        error.message || "Something went wrong. Please try again."
      );

      setLoading(false);

    }

  });

}


// ==========================================
// 12. FORGOT PASSWORD
// ==========================================

if (forgotPassword) {

  forgotPassword.addEventListener("click", async function (event) {

    event.preventDefault();

    hideAlerts();

    clearFieldErrors();

    if (!validateEmail()) {
      return;
    }

    const email = emailInput.value.trim();

    forgotPassword.style.pointerEvents = "none";

    try {

      const { error } =
        await supabase.auth.resetPasswordForEmail(email);

      if (error) {
        throw error;
      }

      showSuccess(
        "Password reset email sent. Please check your inbox."
      );

    } catch (error) {

      console.error("Password Reset Error:", error);

      showError(
        error.message || "Unable to send password reset email."
      );

    } finally {

      forgotPassword.style.pointerEvents = "";

    }

  });

}


// ==========================================
// 13. INITIAL SESSION CHECK
// ==========================================

async function checkExistingSession() {

  try {

    const { data, error } =
      await supabase.auth.getSession();

    if (error) {
      console.error("Session Check Error:", error);
      return;
    }

    if (data.session) {

      const { data: admin, error: adminError } =
        await supabase
          .from("admin_users")
          .select("user_id, role, is_active")
          .eq("user_id", data.session.user.id)
          .maybeSingle();

      const allowedRoles = [
        "super_admin",
        "general_admin",
        "division_admin",
        "finance_admin"
      ];

      if (
        !adminError &&
        admin &&
        admin.is_active === true &&
        allowedRoles.includes(admin.role)
      ) {

        window.location.replace(DASHBOARD_URL);

      } else {

        await supabase.auth.signOut();

      }

    }

  } catch (error) {

    console.error("Existing Session Error:", error);

  }

}

checkExistingSession();


// ==========================================
// 14. AUTH STATE LISTENER
// ==========================================

supabase.auth.onAuthStateChange((event) => {

  console.log("Authentication Event:", event);

});
