
document.addEventListener("DOMContentLoaded", async function () {

  // =========================================
  // 1. SUPABASE CONFIGURATION
  // =========================================

  const SUPABASE_URL =
    "https://cszefgpvuwkcbxgirwgc.supabase.co";

  // Correct lowercase prefix. Use the complete Dashboard key.
  const SUPABASE_ANON_KEY =
    "sb_publishable_qN9-0iHThton1Tc-wohN8A_c3vLubYA";

  const supabaseClient =
    window.supabase?.createClient
      ? window.supabase.createClient(
          SUPABASE_URL,
          SUPABASE_ANON_KEY
        )
      : null;

  // =========================================
  // 2. HELPERS
  // =========================================

  const $ = id => document.getElementById(id);

  const MECHANICAL_DEPT = "70 - Mechanical Technology";
  const MIN_YEAR = 1955;
  const currentYear = new Date().getFullYear();

  const formStatus = $("formStatus");
  const signupForm = $("signupForm");
  const submitBtn = $("submitBtn");

  const emailInput = $("email");
  const emailWarning = $("emailWarning");

  const roleInput = $("roleInput");
  const studentFields = $("studentFields");
  const teacherFields = $("teacherFields");

  const studentDept = $("studentDept");
  const studentDeptWarning = $("studentDeptWarning");

  const designationSelect = $("designationSelect");
  const teacherTechGroup = $("teacherTechGroup");
  const teacherDept = $("teacherDept");
  const teacherDeptWarning = $("teacherDeptWarning");

  const passingYearSelect = $("passingYear");
  const sessionSelect = $("sessionSelect");

  const PENDING_SOCIAL_KEY = "maa_pending_social_signup";

  function showStatus(message, type = "error") {
    if (!formStatus) return;

    formStatus.textContent = message;
    formStatus.className = `status-box ${type}`;
  }

  function clearStatus() {
    if (!formStatus) return;

    formStatus.textContent = "";
    formStatus.className = "status-box";
  }

  function setButtonLoading(loading, text = "Sign Up") {
    if (!submitBtn) return;

    submitBtn.disabled = loading;
    submitBtn.textContent = loading ? "Please wait..." : text;
  }

  // =========================================
  // 3. CHECK SUPABASE
  // =========================================

  if (!supabaseClient) {
    showStatus(
      "Supabase SDK or configuration is missing. Please check the API URL and Publishable Key.",
      "error"
    );
  }

  // =========================================
  // 4. PASSING YEAR & SESSION
  // =========================================

  function populateSelect(select, values) {
    if (!select || select.options.length > 1) return;

    values.forEach(value => {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = value;
      select.appendChild(option);
    });
  }

  const passingYears = [];
  const sessions = [];

  for (let year = currentYear; year >= MIN_YEAR; year--) {
    passingYears.push(String(year));

    const nextTwoDigits = String((year + 1) % 100)
      .padStart(2, "0");

    sessions.push(`${year}-${nextTwoDigits}`);
  }

  populateSelect(passingYearSelect, passingYears);
  populateSelect(sessionSelect, sessions);

  // =========================================
  // 5. ROLE SWITCHER
  // =========================================

  document.querySelectorAll(".role-btn").forEach(btn => {

    btn.addEventListener("click", () => {

      document.querySelectorAll(".role-btn")
        .forEach(button => button.classList.remove("active"));

      btn.classList.add("active");

      const role = btn.dataset.role;

      if (roleInput) roleInput.value = role;

      clearStatus();

      if (role === "student") {
        studentFields?.classList.remove("hidden");
        teacherFields?.classList.add("hidden");
      } else {
        studentFields?.classList.add("hidden");
        teacherFields?.classList.remove("hidden");
      }

    });

  });

  // =========================================
  // 6. EMAIL VALIDATION
  // =========================================

  function isValidGmailOrYahoo(value) {

    const cleaned = value.trim().toLowerCase();

    return /^[a-z0-9._%+-]+@(gmail\.com|yahoo\.com)$/
      .test(cleaned);
  }

  function validateEmailField() {

    if (!emailInput || !emailWarning) return false;

    const email = emailInput.value.trim();

    if (!email) {
      emailWarning.classList.remove("show");
      return false;
    }

    if (!isValidGmailOrYahoo(email)) {
      emailWarning.classList.add("show");
      return false;
    }

    emailWarning.classList.remove("show");
    return true;
  }

  emailInput?.addEventListener("blur", validateEmailField);

  emailInput?.addEventListener("input", () => {
    if (emailWarning?.classList.contains("show")) {
      validateEmailField();
    }
  });

  // =========================================
  // 7. STUDENT DEPARTMENT VALIDATION
  // =========================================

  studentDept?.addEventListener("change", () => {

    const value = studentDept.value;

    if (!value) {
      studentDeptWarning?.classList.remove("show");
      return;
    }

    if (value !== MECHANICAL_DEPT) {

      studentDeptWarning?.classList.add("show");
      studentDept.value = "";

    } else {
      studentDeptWarning?.classList.remove("show");
    }

  });

  // =========================================
  // 8. TEACHER DESIGNATION
  // =========================================

  designationSelect?.addEventListener("change", () => {

    const designation = designationSelect.value;

    if (
      designation === "Principal" ||
      designation === "Vice-Principal"
    ) {

      teacherTechGroup?.classList.add("hidden");

      if (teacherDept) {
        teacherDept.value = MECHANICAL_DEPT;
      }

      teacherDeptWarning?.classList.remove("show");

    } else {

      teacherTechGroup?.classList.remove("hidden");

    }

  });

  teacherDept?.addEventListener("change", () => {

    const value = teacherDept.value;

    if (!value) {
      teacherDeptWarning?.classList.remove("show");
      return;
    }

    if (value !== MECHANICAL_DEPT) {
      teacherDeptWarning?.classList.add("show");
    } else {
      teacherDeptWarning?.classList.remove("show");
    }

  });

  // =========================================
  // 9. BUILD USER METADATA
  // =========================================

  function buildMetadata() {

    const fullName = $("fullName")?.value.trim();
    const role = roleInput?.value;

    if (!fullName) {
      throw new Error("Please enter your full name.");
    }

    if (role !== "student" && role !== "teacher") {
      throw new Error("Please select Student or Teacher.");
    }

    const metadata = {
      full_name: fullName,
      role: role,
      department: MECHANICAL_DEPT
    };

    if (role === "student") {

      const dept = studentDept?.value;
      const passingYear = passingYearSelect?.value;
      const session = sessionSelect?.value;

      if (dept !== MECHANICAL_DEPT) {
        studentDeptWarning?.classList.add("show");
        throw new Error("Only Mechanical Technology students are allowed.");
      }

      if (!passingYear || !session) {
        throw new Error("Please select Passing Year and Session.");
      }

      metadata.passing_year = passingYear;
      metadata.session = session;

    } else {

      const designation = designationSelect?.value;

      const teacherDepartment =
        designation === "Principal" ||
        designation === "Vice-Principal"
          ? MECHANICAL_DEPT
          : teacherDept?.value;

      if (!designation) {
        throw new Error("Please select your designation.");
      }

      if (teacherDepartment !== MECHANICAL_DEPT) {
        teacherDeptWarning?.classList.add("show");
        throw new Error("Only Mechanical Technology teachers are allowed.");
      }

      metadata.designation = designation;
    }

    return metadata;
  }

  // =========================================
  // 10. OAUTH CALLBACK
  // =========================================

  async function handleOAuthCallback() {

    if (!supabaseClient) return;

    try {

      const { data, error } =
        await supabaseClient.auth.getSession();

      if (error) throw error;

      const pendingData =
        localStorage.getItem(PENDING_SOCIAL_KEY);

      if (!data.session) {

        if (pendingData) {
          localStorage.removeItem(PENDING_SOCIAL_KEY);
        }

        return;
      }

      if (pendingData) {

        const metadata = JSON.parse(pendingData);

        const { error: updateError } =
          await supabaseClient.auth.updateUser({
            data: metadata
          });

        if (updateError) throw updateError;

        localStorage.removeItem(PENDING_SOCIAL_KEY);

        showStatus(
          "Social account connected successfully! Your registration is complete.",
          "success"
        );

      }

      // Successful authentication
      // Go to the login page after OAuth callback.

      setTimeout(() => {
        window.location.href = "../login/index.html";
      }, 1800);

    } catch (error) {

      showStatus(
        "Social registration error: " + error.message,
        "error"
      );

    }

  }

  await handleOAuthCallback();

  // =========================================
  // 11. EMAIL & PASSWORD SIGN UP
  // =========================================

  signupForm?.addEventListener("submit", async event => {

    event.preventDefault();
    clearStatus();

    if (!supabaseClient) {
      showStatus("Supabase is not configured correctly.", "error");
      return;
    }

    const fullName = $("fullName")?.value.trim();
    const email = emailInput?.value.trim();
    const password = $("password")?.value;
    let metadata;

    try {

      metadata = buildMetadata();

      if (!email || !isValidGmailOrYahoo(email)) {
        emailWarning?.classList.add("show");
        emailInput?.focus();

        throw new Error(
          "Only Gmail and Yahoo email addresses are accepted."
        );
      }

      if (!password || password.length < 6) {
        throw new Error(
          "Password must be at least 6 characters."
        );
      }

    } catch (error) {

      showStatus(error.message, "error");
      return;

    }

    setButtonLoading(true);

    try {

      const { data, error } =
        await supabaseClient.auth.signUp({

          email: email,
          password: password,

          options: {
            data: metadata,
            emailRedirectTo:
              window.location.origin + "/login/index.html"
          }

        });

      if (error) throw error;

      if (data.session) {

        showStatus(
          "Account created successfully! Redirecting to Login...",
          "success"
        );

        setTimeout(() => {
          window.location.href = "../login/index.html";
        }, 1500);

      } else {

        showStatus(
          "Registration received! Please check your email and confirm your account before logging in.",
          "success"
        );

      }

    } catch (error) {

      showStatus(error.message, "error");

    } finally {

      setButtonLoading(false);

    }

  });

  // =========================================
  // 12. GOOGLE, FACEBOOK, MICROSOFT & APPLE
  // =========================================

  const socialProviders = {
    google: {
      provider: "google",
      scopes: undefined
    },

    facebook: {
      provider: "facebook",
      scopes: "email"
    },

    microsoft: {
      provider: "azure",
      scopes: "email"
    },

    azure: {
      provider: "azure",
      scopes: "email"
    },

    apple: {
      provider: "apple",
      scopes: "name email"
    }
  };

  document.querySelectorAll(".social-btn").forEach(button => {

    button.addEventListener("click", async () => {

      clearStatus();

      if (!supabaseClient) {
        showStatus("Supabase configuration is missing.", "error");
        return;
      }

      let metadata;

      try {

        metadata = buildMetadata();

      } catch (error) {

        showStatus(error.message, "error");
        return;

      }

      const selectedProvider =
        (button.dataset.provider || "").toLowerCase();

      const config = socialProviders[selectedProvider];

      if (!config) {

        showStatus(
          "Unsupported social login provider: " + selectedProvider,
          "error"
        );

        return;
      }

      const originalText = button.textContent;

      button.disabled = true;
      button.textContent = "Connecting...";

      try {

        // Save selected role and registration data
        // before redirecting to the OAuth provider.

        localStorage.setItem(
          PENDING_SOCIAL_KEY,
          JSON.stringify(metadata)
        );

        const redirectTo =
          window.location.origin +
          window.location.pathname;

        const options = {
          redirectTo: redirectTo
        };

        if (config.scopes) {
          options.scopes = config.scopes;
        }

        const { error } =
          await supabaseClient.auth.signInWithOAuth({

            provider: config.provider,
            options: options

          });

        if (error) throw error;

      } catch (error) {

        localStorage.removeItem(PENDING_SOCIAL_KEY);

        showStatus(
          config.provider + " login failed: " + error.message,
          "error"
        );

        button.disabled = false;
        button.textContent = originalText;

      }

    });

  });

  // =========================================
  // 13. INITIALIZATION COMPLETE
  // =========================================

});
