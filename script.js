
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

  const menuToggle = document.querySelector(".menu-toggle");
  const navMenu = document.querySelector(".nav-menu");

  const loginModal = document.querySelector(".login-modal");
  const registerModal = document.querySelector(".register-modal");

  const profileNavItem = document.getElementById("profileNavItem");
  const profileToggle = document.getElementById("profileToggle");
  const profilePanel = document.getElementById("profilePanel");
  const closeProfilePanel = document.getElementById("closeProfilePanel");

  const signupNavItem = document.getElementById("signupNavItem");
  const loginNavItem = document.getElementById("loginNavItem");

  const passwordForm = document.getElementById("changePasswordForm");
  const passwordMessage = document.getElementById("passwordMessage");

  let currentSession = null;
  let pendingAction = null;

  /* =========================================
     3. HELPER FUNCTIONS
  ========================================= */

  function getSessionUser() {
    return currentSession?.user || null;
  }

  function isUserLoggedIn() {
    return !!getSessionUser();
  }

  function showNotice(message) {
    let toast = document.getElementById("authNoticeToast");

    if (!toast) {
      toast = document.createElement("div");
      toast.id = "authNoticeToast";
      document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.classList.add("visible");

    clearTimeout(showNotice.timer);

    showNotice.timer = setTimeout(function () {
      toast.classList.remove("visible");
    }, 3500);
  }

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
      showNotice("Please login to continue.");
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
     4. PROFILE UI
  ========================================= */

  function renderAuthUI(user) {
    const loggedIn = !!user;

    if (signupNavItem) {
      signupNavItem.hidden = loggedIn;
    }

    if (loginNavItem) {
      loginNavItem.hidden = loggedIn;
    }

    if (profileNavItem) {
      profileNavItem.hidden = !loggedIn;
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
     5. AUTH SESSION
  ========================================= */

  async function initializeAuth() {
    if (!sb) return;

    try {
      const { data, error } = await sb.auth.getSession();

      if (error) throw error;

      currentSession = data.session;
      renderAuthUI(getSessionUser());

      if (currentSession && pendingAction) {
        executePendingAction();
      }
    } catch (error) {
      console.error("Session error:", error.message);
      currentSession = null;
      renderAuthUI(null);
    }
  }

  function executePendingAction() {
    const action = pendingAction;
    pendingAction = null;

    if (!action) return;

    if (action.type === "register") {
      openRegisterModal();
    } else if (action.type === "navigate" && action.url) {
      window.location.href = action.url;
    }
  }

  if (sb) {
    sb.auth.onAuthStateChange(function (event, session) {
      currentSession = session;
      renderAuthUI(getSessionUser());

      if (session && pendingAction) {
        setTimeout(executePendingAction, 0);
      }

      if (event === "SIGNED_OUT") {
        closeProfile();
        closeModals();
        showNotice("You have been logged out.");
      }
    });
  }

  initializeAuth();

  /* =========================================
     6. LOGIN / REGISTER BUTTONS
  ========================================= */

  document.querySelectorAll(".login-trigger").forEach(function (button) {
    button.addEventListener("click", function (event) {
      event.preventDefault();

      if (isUserLoggedIn()) {
        showNotice("You are already logged in.");
        return;
      }

      openLoginModal();
    });
  });

  document.querySelectorAll(".register-trigger").forEach(function (button) {
    button.addEventListener("click", function (event) {
      event.preventDefault();

      if (isUserLoggedIn()) {
        openRegisterModal();
      } else {
        pendingAction = { type: "register" };
        openLoginModal();
      }
    });
  });

  /* =========================================
     7. JOIN COMMUNITY
  ========================================= */

  document.querySelectorAll(
    "#joinCommunity, .join-community, [data-action='join-community']"
  ).forEach(function (button) {
    button.addEventListener("click", function (event) {
      event.preventDefault();

      if (isUserLoggedIn()) {
        openRegisterModal();
      } else {
        pendingAction = { type: "register" };
        openLoginModal();
      }
    });
  });

  /* =========================================
     8. ALUMNI DIRECTORY
  ========================================= */

  document.querySelectorAll(
    "a[href*='alumni-directory'], a[href*='membership/index.html']"
  ).forEach(function (link) {
    link.addEventListener("click", function (event) {
      if (isUserLoggedIn()) {
        return;
      }

      event.preventDefault();

      pendingAction = {
        type: "navigate",
        url: link.href
      };

      openLoginModal();
    });
  });

  /* =========================================
     9. REGISTRATION OPTIONS
  ========================================= */

  document.querySelectorAll(
    ".register-option, [data-register-type]"
  ).forEach(function (option) {
    option.addEventListener("click", function (event) {
      if (!isUserLoggedIn()) {
        event.preventDefault();
        pendingAction = { type: "register" };
        openLoginModal();
      }
    });
  });

  /* =========================================
     10. PROFILE MENU
  ========================================= */

  if (profileToggle && profilePanel) {
    profileToggle.addEventListener("click", function (event) {
      event.preventDefault();

      if (!isUserLoggedIn()) {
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
     11. CHANGE PASSWORD
  ========================================= */

  if (passwordForm) {
    passwordForm.addEventListener("submit", async function (event) {
      event.preventDefault();

      if (!sb || !isUserLoggedIn()) {
        showNotice("Please login first.");
        return;
      }

      const passwordInput = passwordForm.querySelector(
        "input[name='newPassword'], #newPassword"
      );

      const confirmInput = passwordForm.querySelector(
        "input[name='confirmPassword'], #confirmPassword"
      );

      const password = passwordInput?.value || "";
      const confirmPassword = confirmInput?.value || "";

      if (password.length < 6) {
        if (passwordMessage) {
          passwordMessage.textContent =
            "Password must be at least 6 characters.";
        }
        return;
      }

      if (password !== confirmPassword) {
        if (passwordMessage) {
          passwordMessage.textContent =
            "Passwords do not match.";
        }
        return;
      }

      const submitButton = passwordForm.querySelector(
        "button[type='submit']"
      );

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
     12. LOGOUT
  ========================================= */

  document.querySelectorAll(
    "#profileLogout, .profile-logout"
  ).forEach(function (button) {
    button.addEventListener("click", async function () {
      if (!sb) return;

      button.disabled = true;

      try {
        const { error } = await sb.auth.signOut();

        if (error) throw error;

        currentSession = null;
        renderAuthUI(null);
        closeProfile();
        closeModals();
      } catch (error) {
        showNotice(error.message || "Logout failed.");
      } finally {
        button.disabled = false;
      }
    });
  });

  /* =========================================
     13. MOBILE NAVIGATION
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

        const parent = link.parentElement;
        parent.classList.toggle("open");
      }
    });
  });

  document.querySelectorAll(".nav-menu a").forEach(function (link) {
    link.addEventListener("click", function () {
      if (
        window.innerWidth <= 950 &&
        !link.parentElement.classList.contains("has-dropdown")
      ) {
        navMenu?.classList.remove("active");
        menuToggle?.setAttribute("aria-expanded", "false");
      }
    });
  });

  /* =========================================
     14. MODAL CLOSE BUTTONS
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
     15. ESCAPE KEY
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
     16. OPEN LOGIN FROM URL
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
     17. LANGUAGE BUTTON
  ========================================= */

  const languageToggle = document.getElementById("languageToggle");

  if (languageToggle) {
    languageToggle.addEventListener("click", function () {
      showNotice("Language option will be available soon.");
    });
  }

});
