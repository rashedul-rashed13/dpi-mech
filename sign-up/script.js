
document.addEventListener("DOMContentLoaded", async function () {
  "use strict";

  // =========================================
  // 1. SUPABASE CONFIGURATION
  // =========================================

  const SUPABASE_URL =
    "https://cszefgpvuwkcbxgirwgc.supabase.co";

  const SUPABASE_PUBLISHABLE_KEY =
    "sb_publishable_qN9-0iHThton1Tc-wohN8A_c3vLubYA";

  const supabaseClient = window.supabase?.createClient
    ? window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_PUBLISHABLE_KEY
      )
    : null;

  const $ = id => document.getElementById(id);

  const MECHANICAL_DEPT = "70 - Mechanical Technology";
  const MIN_YEAR = 1955;
  const currentYear = new Date().getFullYear();
  const PENDING_SOCIAL_KEY = "maa_pending_social_signup";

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

  // =========================================
  // 2. HELPERS
  // =========================================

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

  function setButtonLoading(loading) {
    if (!submitBtn) return;
    submitBtn.disabled = loading;
    submitBtn.textContent = loading ? "Please wait..." : "Sign Up";
  }

  function isValidEmail(email) {
    return /^[a-z0-9._%+-]+@(gmail\.com|yahoo\.com)$/i.test(
      String(email || "").trim()
    );
  }

  if (!supabaseClient) {
    showStatus(
      "Supabase SDK or configuration is missing. Please check the Supabase settings.",
      "error"
    );
    return;
  }

  // =========================================
  // 3. PASSING YEAR & SESSION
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

    const nextTwoDigits = String((year + 1) % 100).padStart(2, "0");
    sessions.push(`${year}-${nextTwoDigits}`);
  }

  populateSelect(passingYearSelect, passingYears);
  populateSelect(sessionSelect, sessions);

  // =========================================
  // 4. ROLE SWITCHER
  // =========================================

  document.querySelectorAll(".role-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".role-btn").forEach(button => {
        button.classList.remove("active");
      });

      btn.classList.add("active");

      const role = btn.dataset.role;

      if (roleInput) roleInput.value = role;

      clearStatus();

      if (role === "student") {
        studentFields?.classList.remove("hidden");
        teacherFields?.classList.add("hidden");
      } else if (role === "teacher") {
        studentFields?.classList.add("hidden");
        teacherFields?.classList.remove("hidden");
      }
    });
  });

  // =========================================
  // 5. EMAIL VALIDATION
  // =========================================

  function validateEmailField() {
    if (!emailInput || !emailWarning) return false;

    const email = emailInput.value.trim();

    if (!email || !isValidEmail(email)) {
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
  // 6. STUDENT DEPARTMENT VALIDATION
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
  // 7. TEACHER DESIGNATION
  // =========================================

  designationSelect?.addEventListener("change", () => {
    const designation = designationSelect.value;

    if (
      designation === "Principal" ||
      designation === "Vice-Principal"
    ) {
      teacherTechGroup?.classList.add("hidden");

      if (teacherDept) teacherDept.value = MECHANICAL_DEPT;

      teacherDeptWarning?.classList.remove("show");
    } else {
      teacherTechGroup?.classList.remove("hidden");
    }
  });

  teacherDept?.addEventListener("change", () => {
    const value = teacherDept.value;

    if (!value || value === MECHANICAL_DEPT) {
      teacherDeptWarning?.classList.remove("show");
    } else {
      teacherDeptWarning?.classList.add("show");
    }
  });

  // =========================================
  // 8. BUILD USER METADATA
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
        throw new Error(
          "Only Mechanical Technology students are allowed."
        );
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
        throw new Error(
          "Only Mechanical Technology teachers are allowed."
        );
      }

      metadata.designation = designation;
    }

    return metadata;
  }

  // =========================================
  // 9. SOCIAL LOGIN CALLBACK
  // =========================================

  async function handleOAuthCallback() {
    try {
      const { data, error } =
        await supabaseClient.auth.getSession();

      if (error) throw error;

      const pendingData =
        localStorage.getItem(PENDING_SOCIAL_KEY);

      if (!data.session || !pendingData) return false;

      const metadata = JSON.parse(pendingData);

      const { error: updateError } =
        await supabaseClient.auth.updateUser({
          data: metadata
        });

      if (updateError) throw updateError;

      localStorage.removeItem(PENDING_SOCIAL_KEY);

      showStatus(
        "Social account registration successful! Redirecting to Login...",
        "success"
      );

      setTimeout(() => {
        window.location.href = "../login/index.html";
      }, 1800);

      return true;

    } catch (error) {
      showStatus(
        "Social registration error: " + error.message,
        "error"
      );
      return true;
    }
  }

  const callbackHandled = await handleOAuthCallback();
  if (callbackHandled) return;

  // =========================================
  // 10. EMAIL & PASSWORD SIGN UP
  // =========================================

  signupForm?.addEventListener("submit", async event => {
    event.preventDefault();
    clearStatus();

    const email = emailInput?.value.trim().toLowerCase();
    const password = $("password")?.value;

    let metadata;

    try {
      metadata = buildMetadata();

      if (!email || !isValidEmail(email)) {
        emailWarning?.classList.add("show");
        emailInput?.focus();

        throw new Error(
          "Only valid Gmail and Yahoo email addresses are accepted."
        );
      }

      emailWarning?.classList.remove("show");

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
          "Registration received. Email confirmation is enabled in Supabase. Please turn it OFF to allow direct login.",
          "error"
        );
      }

    } catch (error) {
      showStatus(error.message, "error");

    } finally {
      setButtonLoading(false);
    }
  });

  // =========================================
  // 11. SOCIAL PROVIDERS
  // =========================================

  const socialProviders = {
    google: {
      provider: "google"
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
        localStorage.setItem(
          PENDING_SOCIAL_KEY,
          JSON.stringify(metadata)
        );

        const redirectTo =
          window.location.origin + window.location.pathname;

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

});
