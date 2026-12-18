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

  /* LOGIN REQUIRED POPUP */

  const loginRequiredModal = document.getElementById("loginRequiredModal");
  const loginRequiredOverlay = document.getElementById("loginRequiredOverlay");
  const closeLoginRequiredModal = document.getElementById("closeLoginRequiredModal");
  const loginRequiredLoginBtn = document.getElementById("loginRequiredLoginBtn");
  const loginRequiredContext = document.getElementById("loginRequiredContext");

  const profileNavItem = document.getElementById("profileNavItem");
  const profileToggle = document.getElementById("profileToggle");
  const profileDropdownMenu = document.getElementById("profileDropdownMenu");
  const profilePanel = document.getElementById("profilePanel");
  const closeProfilePanel = document.getElementById("closeProfilePanel");

  /* PROFILE NAME BESIDE ICON */
  const profileNavName = document.getElementById("profileNavName");

  const signupNavItem = document.getElementById("signupNavItem");
  const loginNavItem = document.getElementById("loginNavItem");

  const passwordForm = document.getElementById("changePasswordForm");
  const passwordMessage = document.getElementById("passwordMessage");
  const showPasswordForm = document.getElementById("showPasswordForm");
  const dropdownShowPasswordForm = document.getElementById("dropdownShowPasswordForm");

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
      // Ignore storage errors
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
    closeLoginRequiredPopup();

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
    closeLoginRequiredPopup();

    if (!registerModal) {
      showNotice("Registration option is unavailable.");
      return;
    }

    registerModal.classList.add("active");
    registerModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
  }

  /* =========================================
     6A. LOGIN REQUIRED POPUP
  ========================================= */

  function closeLoginRequiredPopup() {
    if (loginRequiredModal) {
      loginRequiredModal.classList.remove("active");
      loginRequiredModal.setAttribute("aria-hidden", "true");
    }

    document.body.classList.remove("modal-open");
  }

  function openLoginRequiredPopup(context) {
    closeModals();
    closeProfile();

    if (!loginRequiredModal) {
      showNotice("Please login to continue.");
      return;
    }

    if (loginRequiredContext) {
      loginRequiredContext.textContent =
        context || "JOIN OUR COMMUNITY";
    }

    loginRequiredModal.classList.add("active");
    loginRequiredModal.setAttribute("aria-hidden", "false");

    document.body.classList.add("modal-open");
  }

  /* Close button */

  if (closeLoginRequiredModal) {
    closeLoginRequiredModal.addEventListener(
      "click",
      closeLoginRequiredPopup
    );
  }

  /* Overlay click */

  if (loginRequiredOverlay) {
    loginRequiredOverlay.addEventListener(
      "click",
      closeLoginRequiredPopup
    );
  }

  /* Login Now button */

  if (loginRequiredLoginBtn) {
    loginRequiredLoginBtn.addEventListener("click", function (event) {
      event.preventDefault();

      closeLoginRequiredPopup();
      openLoginModal();
    });
  }

  /* =========================================
     7. PROFILE HELPERS
  ========================================= */

  function closeProfileDropdown() {
    if (profileDropdownMenu) {
      profileDropdownMenu.hidden = true;
    }

    if (profileNavItem) {
      profileNavItem.classList.remove("open");
    }

    if (profileToggle) {
      profileToggle.setAttribute("aria-expanded", "false");
    }
  }

  function closeProfile() {
    closeProfileDropdown();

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
      profileNavItem.style.display = loggedIn ? "flex" : "none";
    }

    if (loggedIn) {
      const displayName = getDisplayName(user);
      const email = user.email || "";

      const nameElement = document.getElementById("profileName");
      const emailElement = document.getElementById("profileEmail");
      const dropdownNameElement = document.getElementById("dropdownProfileName");
      const dropdownEmailElement = document.getElementById("dropdownProfileEmail");

      if (nameElement) {
        nameElement.textContent = displayName;
      }

      if (emailElement) {
        emailElement.textContent = email;
      }

      if (dropdownNameElement) {
        dropdownNameElement.textContent = displayName;
      }

      if (dropdownEmailElement) {
        dropdownEmailElement.textContent = email;
      }

      /* SHOW NAME BESIDE PROFILE ICON */

      if (profileNavName) {
        profileNavName.textContent = displayName;
        profileNavName.title = displayName;
      }

    } else {

      /* CLEAR NAME AFTER LOGOUT */

      if (profileNavName) {
        profileNavName.textContent = "";
        profileNavName.removeAttribute("title");
      }

      const dropdownNameElement = document.getElementById("dropdownProfileName");
      const dropdownEmailElement = document.getElementById("dropdownProfileEmail");

      if (dropdownNameElement) {
        dropdownNameElement.textContent = "Member";
      }

      if (dropdownEmailElement) {
        dropdownEmailElement.textContent = "";
      }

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
        closeLoginRequiredPopup();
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
        openLoginRequiredPopup("JOIN OUR COMMUNITY");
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
        openLoginRequiredPopup("JOIN OUR COMMUNITY");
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

      openLoginRequiredPopup("ALUMNI DIRECTORY");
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
     15. PROFILE MENU & DROPDOWN
  ========================================= */

  if (profileToggle && profileDropdownMenu) {
    profileToggle.addEventListener("click", async function (event) {
      event.preventDefault();
      event.stopPropagation();

      if (!(await waitForAuth())) {
        openLoginModal();
        return;
      }

      const willOpen = profileDropdownMenu.hidden;

      profileDropdownMenu.hidden = !willOpen;

      if (profileNavItem) {
        profileNavItem.classList.toggle("open", willOpen);
      }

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
      profileDropdownMenu &&
      profileToggle &&
      !profileDropdownMenu.hidden &&
      !profileDropdownMenu.contains(event.target) &&
      !profileToggle.contains(event.target)
    ) {
      closeProfileDropdown();
    }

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

  function openChangePasswordPanel() {
    closeProfileDropdown();

    if (profilePanel) {
      profilePanel.hidden = false;
    }

    if (passwordForm) {
      passwordForm.hidden = false;
      document.getElementById("newPassword")?.focus();
    }
  }

  if (showPasswordForm && passwordForm) {
    showPasswordForm.addEventListener("click", function () {
      passwordForm.hidden = !passwordForm.hidden;

      if (!passwordForm.hidden) {
        document.getElementById("newPassword")?.focus();
      }
    });
  }

  if (dropdownShowPasswordForm) {
    dropdownShowPasswordForm.addEventListener("click", function (event) {
      event.preventDefault();
      openChangePasswordPanel();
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

  async function handleLogout(buttonEl) {
    if (!sb) return;

    if (buttonEl) {
      buttonEl.disabled = true;
    }

    try {
      const { error } = await sb.auth.signOut();

      if (error) throw error;

      currentSession = null;
      clearPendingAction();

      renderAuthUI(null);
      closeProfile();
      closeModals();
      closeLoginRequiredPopup();

    } catch (error) {
      showNotice(error.message || "Logout failed.");
    } finally {
      if (buttonEl) {
        buttonEl.disabled = false;
      }
    }
  }

  const logoutButton = document.getElementById("logoutButton");
  const dropdownLogoutButton = document.getElementById("dropdownLogoutButton");

  if (logoutButton) {
    logoutButton.addEventListener("click", function () {
      handleLogout(logoutButton);
    });
  }

  if (dropdownLogoutButton) {
    dropdownLogoutButton.addEventListener("click", function (event) {
      event.preventDefault();
      handleLogout(dropdownLogoutButton);
    });
  }

  /* =========================================
     19. MOBILE NAVIGATION
  ========================================= */

  if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", function (event) {
      event.stopPropagation();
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
        event.stopPropagation();

        const currentItem = link.parentElement;

        document.querySelectorAll(".has-dropdown.open").forEach(function (item) {
          if (item !== currentItem) {
            item.classList.remove("open");
          }
        });

        currentItem.classList.toggle("open");
      }
    });
  });

  document.querySelectorAll(".nav-menu a").forEach(function (link) {
    if (link.parentElement?.classList.contains("has-dropdown")) {
      return;
    }

    link.addEventListener("click", function () {
      if (window.innerWidth <= 950) {
        navMenu?.classList.remove("active");
        menuToggle?.setAttribute("aria-expanded", "false");
        document.querySelectorAll(".has-dropdown.open").forEach(function (item) {
          item.classList.remove("open");
        });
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
      closeLoginRequiredPopup();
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
     23. LANGUAGE DROPDOWN (GOOGLE TRANSLATE)
  ========================================= */

  const languageToggle = document.getElementById("languageToggle");
  const languageOptions = document.querySelectorAll(".lang-option");

  function getGoogTransCookie() {
    const match = document.cookie.match(/(?:^|;\s*)googtrans=([^;]+)/);
    return match ? decodeURIComponent(match[1]) : "";
  }

  function isBanglaActive() {
    return getGoogTransCookie().endsWith("/bn");
  }

  function setGoogTransCookie(value) {
    const host = window.location.hostname;
    document.cookie = "googtrans=" + value + ";path=/";
    if (host && host !== "localhost" && !/^\d+\.\d+\.\d+\.\d+$/.test(host)) {
      document.cookie = "googtrans=" + value + ";domain=." + host + ";path=/";
    }
  }

  function clearGoogTransCookie() {
    const host = window.location.hostname;
    const expired = ";expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/";
    document.cookie = "googtrans=" + expired;
    if (host && host !== "localhost" && !/^\d+\.\d+\.\d+\.\d+$/.test(host)) {
      document.cookie = "googtrans=;domain=." + host + expired;
    }
  }

  function ensureGoogleTranslateContainer() {
    let container = document.getElementById("google_translate_element");
    if (!container) {
      container = document.createElement("div");
      container.id = "google_translate_element";
      container.style.display = "none";
      document.body.appendChild(container);
    }

    if (!window.googleTranslateElementInit) {
      window.googleTranslateElementInit = function () {
        if (window.google && window.google.translate && window.google.translate.TranslateElement) {
          new window.google.translate.TranslateElement(
            {
              pageLanguage: "en",
              includedLanguages: "en,bn",
              autoDisplay: false
            },
            "google_translate_element"
          );
        }
      };
    }

    if (!document.getElementById("maaGoogleTranslateScript")) {
      const script = document.createElement("script");
      script.id = "maaGoogleTranslateScript";
      script.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
      script.async = true;
      document.body.appendChild(script);
    }
  }

  function syncLanguageUI() {
    const activeLang = isBanglaActive() ? "bn" : "en";
    languageOptions.forEach(function (btn) {
      btn.classList.toggle("active", btn.dataset.lang === activeLang);
    });
  }

  if (languageToggle || languageOptions.length > 0) {
    ensureGoogleTranslateContainer();
    syncLanguageUI();

    if (languageToggle) {
      languageToggle.addEventListener("click", function (event) {
        event.preventDefault();
        if (window.innerWidth <= 950) {
          event.stopPropagation();
          const parentItem = languageToggle.parentElement;
          const isOpen = parentItem?.classList.toggle("open");
          languageToggle.setAttribute("aria-expanded", String(!!isOpen));
        }
      });
    }

    languageOptions.forEach(function (btn) {
      btn.addEventListener("click", function (event) {
        event.preventDefault();
        event.stopPropagation();

        const targetLang = btn.dataset.lang;
        if (targetLang === "bn") {
          setGoogTransCookie("/en/bn");
        } else {
          clearGoogTransCookie();
        }

        if (window.innerWidth <= 950) {
          navMenu?.classList.remove("active");
          menuToggle?.setAttribute("aria-expanded", "false");
          document.querySelectorAll(".has-dropdown.open").forEach(function (item) {
            item.classList.remove("open");
          });
        }

        window.location.reload();
      });
    });
  }

  /* =========================================
     24. FOOTER REPRESENTATIVES MODAL
  ========================================= */

  const repModal = document.getElementById("maaRepModal");

  if (repModal) {
    const openRepButton = document.getElementById(
      "maaOpenRepresentatives"
    );

    const closeRepButton = document.getElementById(
      "maaCloseRepresentatives"
    );

    const repTabs = repModal.querySelectorAll("[data-maa-tab]");

    const centralPanel = document.getElementById("maaCentralPanel");
    const batchPanel = document.getElementById("maaBatchPanel");

    const batchSearch = document.getElementById("maaBatchSearch");
    const batchResults = document.getElementById("maaBatchResults");
    const batchEmpty = document.getElementById("maaBatchEmpty");

    function openRepresentatives() {
      repModal.classList.add("active");
      repModal.setAttribute("aria-hidden", "false");
      document.body.classList.add("maa-rep-open");
    }

    function closeRepresentatives() {
      repModal.classList.remove("active");
      repModal.setAttribute("aria-hidden", "true");
      document.body.classList.remove("maa-rep-open");
    }

    if (openRepButton) {
      openRepButton.addEventListener("click", function (event) {
        event.preventDefault();
        openRepresentatives();
      });
    }

    if (closeRepButton) {
      closeRepButton.addEventListener("click", closeRepresentatives);
    }

    /* Overlay click */

    repModal.querySelectorAll(
      '.maa-rep-overlay[data-maa-close="true"]'
    ).forEach(function (overlay) {
      overlay.addEventListener("click", closeRepresentatives);
    });

    /* Representatives tabs */

    repTabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        const selectedTab = tab.dataset.maaTab;

        repTabs.forEach(function (item) {
          const active = item === tab;

          item.classList.toggle("active", active);
          item.setAttribute("aria-selected", active ? "true" : "false");
        });

        if (centralPanel) {
          const active = selectedTab === "central";

          centralPanel.classList.toggle("active", active);
          centralPanel.hidden = !active;
        }

        if (batchPanel) {
          const active = selectedTab === "batch";

          batchPanel.classList.toggle("active", active);
          batchPanel.hidden = !active;
        }
      });
    });

    /* Batch representative search */

    if (batchSearch && batchResults) {
      batchSearch.addEventListener("input", function () {
        const searchValue = batchSearch.value.trim();

        if (!searchValue) {
          batchResults.hidden = true;

          if (batchEmpty) {
            batchEmpty.hidden = false;
          }

          return;
        }

        batchResults.hidden = false;

        if (batchEmpty) {
          batchEmpty.hidden = true;
        }

        batchResults.textContent =
          'No representative information is currently available for "' +
          searchValue +
          '".';
      });
    }

    /* Escape key */

    document.addEventListener("keydown", function (event) {
      if (
        event.key === "Escape" &&
        repModal.classList.contains("active")
      ) {
        closeRepresentatives();
      }
    });
  }

  /* =========================================
     25. FOOTER EMAIL COPY
  ========================================= */

  const copyEmailButton = document.getElementById("maaCopyEmail");
  const copyEmailFeedback = document.getElementById("maaCopyFeedback");

  if (copyEmailButton) {
    copyEmailButton.addEventListener("click", async function () {
      const email =
        copyEmailButton.dataset.email ||
        copyEmailButton.dataset.copyEmail ||
        copyEmailButton.getAttribute("data-maa-copy-email");

      if (!email) {
        if (copyEmailFeedback) {
          copyEmailFeedback.textContent =
            "Email address is not configured.";
        }
        return;
      }

      try {
        await navigator.clipboard.writeText(email);

        if (copyEmailFeedback) {
          copyEmailFeedback.textContent = "Email copied!";
        }

      } catch (error) {
        const temporaryInput = document.createElement("textarea");

        temporaryInput.value = email;
        temporaryInput.style.position = "fixed";
        temporaryInput.style.opacity = "0";

        document.body.appendChild(temporaryInput);
        temporaryInput.select();

        let copied = false;

        try {
          copied = document.execCommand("copy");
        } catch (copyError) {
          copied = false;
        }

        temporaryInput.remove();

        if (copyEmailFeedback) {
          copyEmailFeedback.textContent = copied
            ? "Email copied!"
            : "Could not copy email.";
        }
      }

      setTimeout(function () {
        if (copyEmailFeedback) {
          copyEmailFeedback.textContent = "";
        }
      }, 2500);
    });
  }

  /* =========================================
     26. FOOTER COPYRIGHT YEAR
  ========================================= */

  const footerYear = document.getElementById("maaFooterYear");

  if (footerYear) {
    footerYear.textContent = new Date().getFullYear();
  }

});
