
document.addEventListener("DOMContentLoaded", function () {
  "use strict";

  /* =========================================
     1. SUPABASE CLIENT
  ========================================= */

  const sb = window.supabaseClient || null;

  if (!sb) {
    console.error("Supabase client not found. Check supabase-config.js");
  }

  /* =========================================
     2. ELEMENTS
  ========================================= */

  const menuToggle = document.getElementById("menuToggle");
  const navMenu = document.getElementById("navMenu");

  const loginModal = document.getElementById("loginModal");
  const registerModal = document.getElementById("registerModal");

  const profileNavItem = document.getElementById("profileNavItem");
  const profileToggle = document.getElementById("profileToggle");
  const profilePanel = document.getElementById("profilePanel");
  const closeProfilePanel = document.getElementById("closeProfilePanel");

  const signupNavItem = document.getElementById("signupNavItem");
  const loginNavItem = document.getElementById("loginNavItem");

  const passwordForm = document.getElementById("changePasswordForm");
  const passwordMessage = document.getElementById("passwordMessage");
  const showPasswordForm = document.getElementById("showPasswordForm");

  let currentSession = null;
  let authReady = Promise.resolve();

  /* =========================================
     3. SESSION HELPERS
  ========================================= */

  function getSessionUser() {
    return currentSession?.user || null;
  }

  function isUserLoggedIn() {
    return !!getSessionUser();
  }

  async function waitForAuth() {
    await authReady;
    return isUserLoggedIn();
  }

  /* =========================================
     4. NOTICE
  ========================================= */

  function showNotice(message) {
    const toast = document.getElementById("authNoticeToast");

    if (!toast) {
      alert(message);
      return;
    }

    toast.textContent = message;
    toast.classList.add("visible");

    clearTimeout(showNotice.timer);

    showNotice.timer = setTimeout(function () {
      toast.classList.remove("visible");
    }, 3500);
  }

  /* =========================================
     5. PENDING ACTION
  ========================================= */

  const PENDING_ACTION_KEY = "maa_home_pending_action";

  function savePendingAction(action) {
    try {
      sessionStorage.setItem(PENDING_ACTION_KEY, action);
    } catch (error) {
      console.warn("Could not save pending action:", error);
    }
  }

  function getPendingAction() {
    try {
      return sessionStorage.getItem(PENDING_ACTION_KEY);
    } catch (error) {
      return null;
    }
  }

  function clearPendingAction() {
    try {
      sessionStorage.removeItem(PENDING_ACTION_KEY);
    } catch (error) {
      console.warn("Could not clear pending action:", error);
    }
  }

  function executePendingAction() {
    const action = getPendingAction();

    if (!action || !isUserLoggedIn()) return;

    clearPendingAction();

    if (action === "register") {
      openRegisterModal();
    }

    if (action === "directory") {
      window.location.href = "./alumni-directory/index.html";
    }
  }

  /* =========================================
     6. MODAL FUNCTIONS
  ========================================= */

  function closeModals() {
    [loginModal, registerModal].forEach(function (modal) {
      if (modal) {
        modal.classList.remove("active");
        modal.setAttribute("aria-hidden", "true");
      }
    });

    document.body.classList.remove("modal-open");
  }

  function openLoginModal() {
    closeModals();

    if (!loginModal) {
      showNotice("Login option is unavailable.");
      return;
    }

    loginModal.classList.add("active");
    loginModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
  }

  function openRegisterModal() {
    closeModals();

    if (!registerModal) {
      showNotice("Registration option is unavailable.");
      return;
    }

    registerModal.classList.add("active");
    registerModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
  }

  /* =========================================
     7. PROFILE HELPERS
  ========================================= */

  function closeProfile() {
    if (profilePanel) {
      profilePanel.hidden = true;
    }

    if (profileToggle) {
      profileToggle.setAttribute("aria-expanded", "false");
    }
  }

  function getDisplayName(user) {
    return (
      user?.user_metadata?.full_name ||
      user?.user_metadata?.name ||
      user?.user_metadata?.display_name ||
      user?.email ||
      "Alumni Member"
    );
  }

  /* =========================================
     8. AUTH UI
  ========================================= */

  function renderAuthUI(user) {
    const loggedIn = !!user;

    if (signupNavItem) {
      signupNavItem.style.display = loggedIn ? "none" : "";
    }

    if (loginNavItem) {
      loginNavItem.style.display = loggedIn ? "none" : "";
    }

    if (profileNavItem) {
      profileNavItem.style.display = loggedIn ? "list-item" : "none";
    }

    if (loggedIn) {
      const nameElement = document.getElementById("profileName");
      const emailElement = document.getElementById("profileEmail");

      if (nameElement) {
        nameElement.textContent = getDisplayName(user);
      }

      if (emailElement) {
        emailElement.textContent = user.email || "";
      }
    } else {
      closeProfile();
    }
  }

  /* =========================================
     9. AUTH INITIALIZATION
  ========================================= */

  async function initializeAuth() {
    if (!sb) {
      currentSession = null;
      renderAuthUI(null);
      return;
    }

    try {
      const { data, error } = await sb.auth.getSession();

      if (error) throw error;

      currentSession = data.session;

      renderAuthUI(getSessionUser());

      if (currentSession) {
        executePendingAction();
      }
    } catch (error) {
      console.error("Session error:", error.message);

      currentSession = null;
      renderAuthUI(null);
    }
  }

  if (sb) {
    sb.auth.onAuthStateChange(function (event, session) {
      currentSession = session;

      renderAuthUI(getSessionUser());

      if (session) {
        setTimeout(executePendingAction, 0);
      }

      if (event === "SIGNED_OUT") {
        clearPendingAction();
        closeProfile();
        closeModals();
        showNotice("You have been logged out.");
      }
    });
  }

  authReady = initializeAuth();

  /* =========================================
     10. LOGIN BUTTONS
  ========================================= */

  document.querySelectorAll(".login-trigger").forEach(function (button) {
    button.addEventListener("click", async function (event) {
      event.preventDefault();

      if (await waitForAuth()) {
        showNotice("You are already logged in.");
        return;
      }

      openLoginModal();
    });
  });

  /* =========================================
     11. REGISTER BUTTONS
  ========================================= */

  document.querySelectorAll(".register-trigger").forEach(function (button) {
    button.addEventListener("click", async function (event) {
      event.preventDefault();

      if (await waitForAuth()) {
        openRegisterModal();
      } else {
        savePendingAction("register");
        openLoginModal();
      }
    });
  });

  /* =========================================
     12. JOIN COMMUNITY
  ========================================= */

  const joinCommunityBtn = document.getElementById("joinCommunityBtn");

  if (joinCommunityBtn) {
    joinCommunityBtn.addEventListener("click", async function (event) {
      event.preventDefault();

      if (await waitForAuth()) {
        openRegisterModal();
      } else {
        savePendingAction("register");
        openLoginModal();
      }
    });
  }

  document.querySelectorAll(
    "#joinCommunity, .join-community, [data-action='join-community']"
  ).forEach(function (button) {
    if (button === joinCommunityBtn) return;

    button.addEventListener("click", async function (event) {
      event.preventDefault();

      if (await waitForAuth()) {
        openRegisterModal();
      } else {
        savePendingAction("register");
        openLoginModal();
      }
    });
  });

  /* =========================================
     13. ALUMNI DIRECTORY
  ========================================= */

  document.querySelectorAll(
    "a[href*='alumni-directory'], a[href*='membership/index.html']"
  ).forEach(function (link) {
    link.addEventListener("click", async function (event) {
      if (await waitForAuth()) {
        return;
      }

      event.preventDefault();

      savePendingAction("directory");
      openLoginModal();
    });
  });

  /* =========================================
     14. REGISTRATION OPTIONS
  ========================================= */

  document.querySelectorAll(
    ".register-option, [data-register-type]"
  ).forEach(function (option) {
    option.addEventListener("click", async function (event) {
      if (await waitForAuth()) {
        return;
      }

      event.preventDefault();

      savePendingAction("register");
      openLoginModal();
    });
  });

  /* =========================================
     15. PROFILE MENU
  ========================================= */

  if (profileToggle && profilePanel) {
    profileToggle.addEventListener("click", async function (event) {
      event.preventDefault();

      if (!(await waitForAuth())) {
        openLoginModal();
        return;
      }

      const willOpen = profilePanel.hidden;

      profilePanel.hidden = !willOpen;

      profileToggle.setAttribute(
        "aria-expanded",
        String(willOpen)
      );
    });
  }

  if (closeProfilePanel) {
    closeProfilePanel.addEventListener("click", closeProfile);
  }

  document.addEventListener("click", function (event) {
    if (
      profilePanel &&
      profileToggle &&
      !profilePanel.hidden &&
      !profilePanel.contains(event.target) &&
      !profileToggle.contains(event.target)
    ) {
      closeProfile();
    }
  });

  /* =========================================
     16. CHANGE PASSWORD FORM TOGGLE
  ========================================= */

  if (showPasswordForm && passwordForm) {
    showPasswordForm.addEventListener("click", function () {
      passwordForm.hidden = !passwordForm.hidden;

      if (!passwordForm.hidden) {
        document.getElementById("newPassword")?.focus();
      }
    });
  }

  /* =========================================
     17. CHANGE PASSWORD
  ========================================= */

  if (passwordForm) {
    passwordForm.addEventListener("submit", async function (event) {
      event.preventDefault();

      if (!sb || !(await waitForAuth())) {
        showNotice("Please login first.");
        return;
      }

      const passwordInput = document.getElementById("newPassword");
      const confirmInput = document.getElementById("confirmNewPassword");

      const password = passwordInput?.value || "";
      const confirmPassword = confirmInput?.value || "";

      if (password.length < 6) {
        if (passwordMessage) {
          passwordMessage.textContent =
            "Password must be at least 6 characters.";
          passwordMessage.style.color = "#a52b28";
        }
        return;
      }

      if (password !== confirmPassword) {
        if (passwordMessage) {
          passwordMessage.textContent = "Passwords do not match.";
          passwordMessage.style.color = "#a52b28";
        }
        return;
      }

      const submitButton = document.getElementById("updatePasswordBtn");

      if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = "Updating...";
      }

      if (passwordMessage) {
        passwordMessage.textContent = "";
      }

      try {
        const { error } = await sb.auth.updateUser({
          password: password
        });

        if (error) throw error;

        passwordForm.reset();

        if (passwordMessage) {
          passwordMessage.textContent =
            "Password updated successfully.";
          passwordMessage.style.color = "#176052";
        }
      } catch (error) {
        if (passwordMessage) {
          passwordMessage.textContent =
            error.message || "Could not update password.";
          passwordMessage.style.color = "#a52b28";
        }
      } finally {
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.textContent = "Update Password";
        }
      }
    });
  }

  /* =========================================
     18. LOGOUT
  ========================================= */

  const logoutButton = document.getElementById("logoutButton");

  if (logoutButton) {
    logoutButton.addEventListener("click", async function () {
      if (!sb) return;

      logoutButton.disabled = true;

      try {
        const { error } = await sb.auth.signOut();

        if (error) throw error;

        currentSession = null;
        clearPendingAction();

        renderAuthUI(null);
        closeProfile();
        closeModals();

      } catch (error) {
        showNotice(error.message || "Logout failed.");
      } finally {
        logoutButton.disabled = false;
      }
    });
  }

  /* =========================================
     19. MOBILE NAVIGATION
  ========================================= */

  if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", function () {
      const isOpen = navMenu.classList.toggle("active");

      menuToggle.setAttribute(
        "aria-expanded",
        String(isOpen)
      );
    });
  }

  document.querySelectorAll(".has-dropdown > a").forEach(function (link) {
    link.addEventListener("click", function (event) {
      if (window.innerWidth <= 950) {
        event.preventDefault();

        link.parentElement.classList.toggle("open");
      }
    });
  });

  document.querySelectorAll(".nav-menu a").forEach(function (link) {
    link.addEventListener("click", function () {
      if (window.innerWidth <= 950) {
        navMenu?.classList.remove("active");
        menuToggle?.setAttribute("aria-expanded", "false");
      }
    });
  });

  /* =========================================
     20. MODAL CLOSE BUTTONS
  ========================================= */

  document.querySelectorAll(
    ".register-close, .login-close"
  ).forEach(function (button) {
    button.addEventListener("click", closeModals);
  });

  document.querySelectorAll(
    ".register-modal-overlay, .login-modal-overlay"
  ).forEach(function (overlay) {
    overlay.addEventListener("click", closeModals);
  });

  /* =========================================
     21. ESCAPE KEY
  ========================================= */

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      closeModals();
      closeProfile();

      navMenu?.classList.remove("active");
      menuToggle?.setAttribute("aria-expanded", "false");
    }
  });

  /* =========================================
     22. OPEN LOGIN FROM URL
  ========================================= */

  const urlParams = new URLSearchParams(window.location.search);

  if (urlParams.get("openLogin") === "true") {
    openLoginModal();

    urlParams.delete("openLogin");

    const newUrl =
      window.location.pathname +
      (urlParams.toString() ? "?" + urlParams.toString() : "") +
      window.location.hash;

    window.history.replaceState({}, document.title, newUrl);
  }

  /* =========================================
     23. LANGUAGE BUTTON
  ========================================= */

  const languageToggle = document.getElementById("languageToggle");

  if (languageToggle) {
    languageToggle.addEventListener("click", function () {
      showNotice("Language option will be available soon.");
    });
  }

});
/* =========================================
   MECHANICAL ALUMNI ASSOCIATION FOOTER JS
   Add this block at the END of script.js
   Existing authentication code remains unchanged.
========================================= */

(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {

    const repModal = document.getElementById("maaRepresentativesModal");

    if (!repModal) return;

    const openButtons = document.querySelectorAll("[data-maa-open-reps]");
    const closeButtons = repModal.querySelectorAll("[data-maa-close-reps]");
    const tabs = repModal.querySelectorAll("[data-maa-rep-tab]");
    const panels = repModal.querySelectorAll("[data-maa-rep-panel]");
    const batchSearch = document.getElementById("maaBatchSearch");
    const batchResults = document.getElementById("maaBatchResults");

    /* =====================================
       OPEN REPRESENTATIVES MODAL
    ===================================== */

    function openRepresentatives() {
      repModal.classList.add("active");
      repModal.setAttribute("aria-hidden", "false");
      document.body.classList.add("maa-rep-open");

      const firstTab = repModal.querySelector(
        '[data-maa-rep-tab="central"]'
      );

      if (firstTab) firstTab.focus();
    }

    /* =====================================
       CLOSE REPRESENTATIVES MODAL
    ===================================== */

    function closeRepresentatives() {
      repModal.classList.remove("active");
      repModal.setAttribute("aria-hidden", "true");
      document.body.classList.remove("maa-rep-open");
    }

    openButtons.forEach(function (button) {
      button.addEventListener("click", openRepresentatives);
    });

    closeButtons.forEach(function (button) {
      button.addEventListener("click", closeRepresentatives);
    });

    /* =====================================
       MODAL BACKDROP CLICK
    ===================================== */

    repModal.addEventListener("click", function (event) {
      if (event.target.classList.contains("maa-rep-overlay")) {
        closeRepresentatives();
      }
    });

    /* =====================================
       ESCAPE KEY
    ===================================== */

    document.addEventListener("keydown", function (event) {
      if (
        event.key === "Escape" &&
        repModal.classList.contains("active")
      ) {
        closeRepresentatives();
      }
    });

    /* =====================================
       REPRESENTATIVE TABS
    ===================================== */

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {

        const selectedTab = tab.dataset.maaRepTab;

        tabs.forEach(function (item) {
          const isActive = item === tab;

          item.classList.toggle("active", isActive);
          item.setAttribute(
            "aria-selected",
            isActive ? "true" : "false"
          );
        });

        panels.forEach(function (panel) {
          const isActive =
            panel.dataset.maaRepPanel === selectedTab;

          panel.classList.toggle("active", isActive);
          panel.hidden = !isActive;
        });

      });
    });

    /* =====================================
       BATCH REPRESENTATIVE SEARCH
    ===================================== */

    if (batchSearch && batchResults) {

      batchSearch.addEventListener("input", function () {

        const searchValue = batchSearch.value.trim();

        if (!searchValue) {
          batchResults.innerHTML = `
            <div class="maa-rep-empty">
              Batch representative information will be published soon.
            </div>
          `;
          return;
        }

        batchResults.innerHTML = `
          <div class="maa-rep-empty">
            No representative information is currently available
            for "${escapeHTML(searchValue)}".
          </div>
        `;

      });

    }

    /* =====================================
       COPY EMAIL ADDRESS
    ===================================== */

    document.addEventListener("click", async function (event) {

      const button = event.target.closest(
        "[data-maa-copy-email]"
      );

      if (!button) return;

      const email = button.dataset.maaCopyEmail;

      if (!email) return;

      try {
        await navigator.clipboard.writeText(email);

        const originalText = button.textContent;

        button.textContent = "Copied!";

        setTimeout(function () {
          button.textContent = originalText;
        }, 1800);

      } catch (error) {

        const temporaryInput = document.createElement("textarea");

        temporaryInput.value = email;
        temporaryInput.style.position = "fixed";
        temporaryInput.style.opacity = "0";

        document.body.appendChild(temporaryInput);

        temporaryInput.select();

        try {
          document.execCommand("copy");
          button.textContent = "Copied!";
        } catch (copyError) {
          button.textContent = "Copy failed";
        }

        temporaryInput.remove();

        setTimeout(function () {
          button.textContent = "Copy Email";
        }, 1800);

      }

    });

    /* =====================================
       FOOTER COPYRIGHT YEAR
    ===================================== */

    const footerYear = document.getElementById("maaFooterYear");

    if (footerYear) {
      footerYear.textContent = new Date().getFullYear();
    }

    /* =====================================
       HTML ESCAPE HELPER
    ===================================== */

    function escapeHTML(value) {
      return String(value).replace(/[&<>"']/g, function (char) {
        return {
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#039;"
        }[char];
      });
    }

  });

})();
