
document.addEventListener("DOMContentLoaded", function () {
  "use strict";

  /* =========================================
     1. SUPABASE CLIENT
  ========================================= */

  const supabaseClient = window.supabaseClient || null;

  if (!supabaseClient) {
    console.error(
      "Supabase client not found. Check supabase-config.js loading."
    );
  }

  /* =========================================
     2. ELEMENTS
  ========================================= */

  const menuToggle = document.getElementById("menuToggle");
  const navMenu = document.getElementById("navMenu");

  const signupNavItem = document.getElementById("signupNavItem");
  const loginNavItem = document.getElementById("loginNavItem");
  const profileNavItem = document.getElementById("profileNavItem");

  const profileOpen = document.getElementById("profileOpen");

  const registerModal = document.getElementById("registerModal");
  const loginModal = document.getElementById("loginModal");
  const profileModal = document.getElementById("profileModal");

  const profileEmail = document.getElementById("profileEmail");

  const changePasswordForm = document.getElementById("changePasswordForm");
  const newPasswordInput = document.getElementById("newPassword");
  const confirmPasswordInput = document.getElementById("confirmPassword");
  const passwordMessage = document.getElementById("passwordMessage");
  const changePasswordButton = document.getElementById("changePasswordButton");

  const logoutButton = document.getElementById("logoutButton");
  const authToast = document.getElementById("authToast");

  /* =========================================
     3. CURRENT USER STATE
  ========================================= */

  let currentUser = null;
  let toastTimeout = null;

  /* =========================================
     4. TOAST MESSAGE
  ========================================= */

  function showToast(message, type = "success") {
    if (!authToast) {
      console.log(message);
      return;
    }

    authToast.textContent = message;
    authToast.classList.add("show");

    authToast.style.background =
      type === "error" ? "#a93226" : "#092c26";

    clearTimeout(toastTimeout);

    toastTimeout = setTimeout(function () {
      authToast.classList.remove("show");
    }, 3500);
  }

  /* =========================================
     5. MODAL FUNCTIONS
  ========================================= */

  function getActiveModals() {
    return document.querySelectorAll(
      ".modal.active, .register-modal.active, .login-modal.active"
    );
  }

  function closeAllModals() {
    getActiveModals().forEach(function (modal) {
      modal.classList.remove("active");
      modal.setAttribute("aria-hidden", "true");
    });

    document.body.classList.remove("modal-open");
    document.body.style.overflow = "";
  }

  function openModal(modal) {
    if (!modal) return;

    closeAllModals();

    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");

    document.body.classList.add("modal-open");
    document.body.style.overflow = "hidden";
  }

  function closeModal(modal) {
    if (!modal) return;

    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");

    if (getActiveModals().length === 0) {
      document.body.classList.remove("modal-open");
      document.body.style.overflow = "";
    }
  }

  function openLoginPopup() {
    openModal(loginModal);
  }

  function openRegisterPopup() {
    openModal(registerModal);
  }

  function openProfilePopup() {
    if (!currentUser) {
      openLoginPopup();
      return;
    }

    if (profileEmail) {
      profileEmail.textContent = currentUser.email || "Logged-in User";
    }

    if (passwordMessage) {
      passwordMessage.textContent = "";
      passwordMessage.className = "";
    }

    if (changePasswordForm) {
      changePasswordForm.reset();
    }

    openModal(profileModal);
  }

  /* =========================================
     6. MODAL CLOSE BUTTONS
  ========================================= */

  document.querySelectorAll("[data-close-modal]").forEach(function (button) {
    button.addEventListener("click", function () {
      closeModal(button.closest(".modal, .register-modal, .login-modal"));
    });
  });

  document.querySelectorAll(
    ".modal-overlay, .register-modal-overlay, .login-modal-overlay"
  ).forEach(function (overlay) {
    overlay.addEventListener("click", function () {
      closeModal(overlay.closest(".modal, .register-modal, .login-modal"));
    });
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      closeAllModals();
    }
  });

  /* =========================================
     7. LOGIN / REGISTER TRIGGERS
  ========================================= */

  document.querySelectorAll(".login-trigger").forEach(function (button) {
    button.addEventListener("click", function (event) {
      event.preventDefault();
      openLoginPopup();
    });
  });

  document.querySelectorAll(".register-trigger").forEach(function (button) {
    button.addEventListener("click", function (event) {
      event.preventDefault();
      openRegisterPopup();
    });
  });

  /* =========================================
     8. PROFILE BUTTON
  ========================================= */

  if (profileOpen) {
    profileOpen.addEventListener("click", function (event) {
      event.preventDefault();
      openProfilePopup();
    });
  }

  /* =========================================
     9. AUTH NAVIGATION UPDATE
  ========================================= */

  function updateNavigation(user) {
    currentUser = user || null;

    const loggedIn = Boolean(currentUser);

    if (signupNavItem) {
      signupNavItem.hidden = loggedIn;
    }

    if (loginNavItem) {
      loginNavItem.hidden = loggedIn;
    }

    if (profileNavItem) {
      profileNavItem.hidden = !loggedIn;
    }

    if (profileEmail && loggedIn) {
      profileEmail.textContent = currentUser.email || "Logged-in User";
    }
  }

  /* =========================================
     10. GET CURRENT SESSION
  ========================================= */

  async function checkAuthSession() {
    if (!supabaseClient) {
      updateNavigation(null);
      return;
    }

    try {
      const { data, error } = await supabaseClient.auth.getSession();

      if (error) throw error;

      updateNavigation(data?.session?.user || null);

    } catch (error) {
      console.error("Session check error:", error);
      updateNavigation(null);
    }
  }

  /* =========================================
     11. AUTH STATE LISTENER
  ========================================= */

  if (supabaseClient) {
    supabaseClient.auth.onAuthStateChange(function (event, session) {
      const user = session?.user || null;

      updateNavigation(user);

      if (event === "SIGNED_IN") {
        closeAllModals();
        showToast("Login successful!");
      }

      if (event === "SIGNED_OUT") {
        closeAllModals();
        showToast("You have been logged out.");
      }

      if (event === "PASSWORD_RECOVERY") {
        openProfilePopup();
      }
    });
  }

  /* =========================================
     12. CHANGE PASSWORD
  ========================================= */

  function showPasswordMessage(message, type) {
    if (!passwordMessage) return;

    passwordMessage.textContent = message;
    passwordMessage.className = type;
  }

  if (changePasswordForm) {
    changePasswordForm.addEventListener("submit", async function (event) {
      event.preventDefault();

      if (!supabaseClient) {
        showPasswordMessage(
          "Supabase connection is unavailable.",
          "error"
        );
        return;
      }

      const newPassword = newPasswordInput?.value || "";
      const confirmPassword = confirmPasswordInput?.value || "";

      if (!newPassword || !confirmPassword) {
        showPasswordMessage(
          "Please fill in both password fields.",
          "error"
        );
        return;
      }

      if (newPassword.length < 6) {
        showPasswordMessage(
          "Password must contain at least 6 characters.",
          "error"
        );
        return;
      }

      if (newPassword !== confirmPassword) {
        showPasswordMessage("Passwords do not match.", "error");
        return;
      }

      if (!currentUser) {
        showPasswordMessage(
          "Please login again to change your password.",
          "error"
        );
        return;
      }

      try {
        if (changePasswordButton) {
          changePasswordButton.disabled = true;
          changePasswordButton.textContent = "Updating...";
        }

        const { error } = await supabaseClient.auth.updateUser({
          password: newPassword
        });

        if (error) throw error;

        changePasswordForm.reset();

        showPasswordMessage(
          "Password updated successfully.",
          "success"
        );

        showToast("Your password has been changed.");

      } catch (error) {
        console.error("Password update error:", error);

        showPasswordMessage(
          error.message || "Unable to update password.",
          "error"
        );

      } finally {
        if (changePasswordButton) {
          changePasswordButton.disabled = false;
          changePasswordButton.textContent = "Update Password";
        }
      }
    });
  }

  /* =========================================
     13. LOGOUT
  ========================================= */

  if (logoutButton) {
    logoutButton.addEventListener("click", async function () {
      if (!supabaseClient) {
        showToast("Supabase connection is unavailable.", "error");
        return;
      }

      try {
        logoutButton.disabled = true;
        logoutButton.textContent = "Logging out...";

        const { error } = await supabaseClient.auth.signOut();

        if (error) throw error;

        updateNavigation(null);
        closeAllModals();
        showToast("Logout successful.");

      } catch (error) {
        console.error("Logout error:", error);

        showToast(
          error.message || "Logout failed.",
          "error"
        );

      } finally {
        logoutButton.disabled = false;
        logoutButton.textContent = "Logout";
      }
    });
  }

  /* =========================================
     14. MOBILE MENU
  ========================================= */

  if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", function () {
      navMenu.classList.toggle("active");
      menuToggle.classList.toggle("active");

      const expanded = navMenu.classList.contains("active");
      menuToggle.setAttribute("aria-expanded", String(expanded));
    });
  }

  /* =========================================
     15. MOBILE DROPDOWN
  ========================================= */

  document.querySelectorAll(".has-dropdown > a").forEach(function (link) {
    link.addEventListener("click", function (event) {
      if (window.innerWidth <= 950) {
        event.preventDefault();

        const parent = link.parentElement;
        parent.classList.toggle("open");
      }
    });
  });

  /* =========================================
     16. CLOSE MOBILE MENU AFTER NAVIGATION
  ========================================= */

  document.querySelectorAll(".nav-menu a").forEach(function (link) {
    link.addEventListener("click", function () {
      if (
        window.innerWidth <= 950 &&
        navMenu &&
        !link.closest(".has-dropdown")
      ) {
        navMenu.classList.remove("active");
        menuToggle?.classList.remove("active");
        menuToggle?.setAttribute("aria-expanded", "false");
      }
    });
  });

  /* =========================================
     17. LANGUAGE BUTTON
  ========================================= */

  const languageToggle = document.getElementById("languageToggle");

  if (languageToggle) {
    languageToggle.addEventListener("click", function () {
      showToast("Bangla / English language support will be added.");
    });
  }

  /* =========================================
     18. CURRENT YEAR
  ========================================= */

  const currentYear = document.getElementById("currentYear");

  if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
  }

  /* =========================================
     19. OPEN LOGIN FROM URL
  ========================================= */

  const urlParams = new URLSearchParams(window.location.search);

  if (
    urlParams.get("openLogin") === "true" ||
    urlParams.get("openLogin") === "1"
  ) {
    openLoginPopup();

    const cleanUrl = new URL(window.location.href);
    cleanUrl.searchParams.delete("openLogin");

    window.history.replaceState(
      {},
      document.title,
      cleanUrl.toString()
    );
  }

  /* =========================================
     20. INITIALIZE AUTH
  ========================================= */

  checkAuthSession();

});
