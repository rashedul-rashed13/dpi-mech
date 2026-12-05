document.addEventListener("DOMContentLoaded", function () {
  // =====================================
  // 0. SUPABASE AUTH HELPER & PENDING ACTION
  // =====================================
  const sb = window.supabaseClient || window.supabase || null;

  let currentSessionUser = null;
  let pendingAction = null; // { type: "register" | "directory", destination: null | string }

  function isUserLoggedIn() {
    if (currentSessionUser) return true;
    return (
      localStorage.getItem("isLoggedIn") === "true" ||
      Boolean(window.currentUser)
    );
  }

  async function syncSupabaseSession() {
    try {
      if (sb && sb.auth && typeof sb.auth.getSession === "function") {
        const { data } = await sb.auth.getSession();
        const session = data && data.session ? data.session : null;
        currentSessionUser = session ? session.user : null;
        window.currentUser = currentSessionUser;
        localStorage.setItem("isLoggedIn", session ? "true" : "false");
      }
    } catch (err) {
      console.warn("Session sync skipped:", err);
    }
  }

  if (sb && sb.auth && typeof sb.auth.onAuthStateChange === "function") {
    sb.auth.onAuthStateChange(function (_event, session) {
      currentSessionUser = session ? session.user : null;
      window.currentUser = currentSessionUser;
      localStorage.setItem("isLoggedIn", session ? "true" : "false");

      if (session && pendingAction) {
        window.onSupabaseAuthSuccess();
      }
    });
  }

  syncSupabaseSession();

  // =====================================
  // 1. MOBILE NAVIGATION
  // =====================================
  function closeMobileMenu() {
    const navMenu = document.getElementById("navMenu");
    const menuToggle = document.getElementById("menuToggle");

    if (!navMenu || !menuToggle) return;

    navMenu.classList.remove("active");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open Menu");
    menuToggle.innerHTML = "☰";
  }

  document.addEventListener("click", function (event) {
    const menuToggle = event.target.closest("#menuToggle");
    const navMenu = document.getElementById("navMenu");

    if (menuToggle && navMenu) {
      const isOpen = navMenu.classList.toggle("active");

      menuToggle.setAttribute("aria-expanded", isOpen);
      menuToggle.setAttribute(
        "aria-label",
        isOpen ? "Close Menu" : "Open Menu"
      );
      menuToggle.innerHTML = isOpen ? "&times;" : "☰";
      return;
    }

    if (navMenu && event.target.closest("#navMenu a")) {
      closeMobileMenu();
      return;
    }

    if (navMenu && !navMenu.contains(event.target)) {
      closeMobileMenu();
    }
  });

  // =====================================
  // 2. LANGUAGE TOGGLE
  // =====================================
  document.addEventListener("click", function (event) {
    const languageToggle = event.target.closest("#languageToggle");
    if (!languageToggle) return;

    const currentLanguage = document.documentElement.lang;

    if (currentLanguage === "en") {
      document.documentElement.lang = "bn";
      languageToggle.textContent = "(EN)";
    } else {
      document.documentElement.lang = "en";
      languageToggle.textContent = "(BN)";
    }
  });

  // =====================================
  // 3. MODAL ELEMENTS
  // =====================================
  const registerModal = document.getElementById("registerModal");
  const loginModal = document.getElementById("loginModal");
  const authModal = document.getElementById("authModal") || loginModal;

  const closeRegisterBtn = document.getElementById("closeRegisterModal");
  const closeLoginBtn = document.getElementById("closeLoginModal");

  // =====================================
  // 4. CLOSE ALL MODALS
  // =====================================
  function closeAllModals() {
    [registerModal, loginModal, authModal].forEach(function (modal) {
      if (!modal) return;
      modal.classList.remove("active");
      modal.setAttribute("aria-hidden", "true");
    });

    document.body.classList.remove("modal-open");
  }

  // =====================================
  // 5. OPEN MODAL
  // =====================================
  function openModal(modal) {
    if (!modal) return;

    closeAllModals();
    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
  }

  window.onSupabaseAuthSuccess = function () {
    localStorage.setItem("isLoggedIn", "true");
    closeAllModals();

    if (!pendingAction) return;

    if (pendingAction.type === "register") {
      openModal(registerModal);
    } else if (
      pendingAction.type === "directory" &&
      pendingAction.destination
    ) {
      window.location.href = pendingAction.destination;
    }

    pendingAction = null;
  };

  window.completeAuthAndRedirect = window.onSupabaseAuthSuccess;

  // =====================================
  // 6. GLOBAL LOGIN, REGISTER & DIRECTORY TRIGGERS
  // =====================================
  document.addEventListener("click", async function (event) {
    const registerTrigger = event.target.closest(".register-trigger");
    const loginTrigger = event.target.closest(".login-trigger");
    const directoryLink = event.target.closest(
      'a[href*="alumni-directory"], .alumni-directory-btn, .directory-trigger'
    );

    if (registerTrigger) {
      event.preventDefault();
      await syncSupabaseSession();

      if (!isUserLoggedIn()) {
        pendingAction = { type: "register", destination: null };
        openModal(authModal);
        return;
      }

      openModal(registerModal);
      return;
    }

    if (loginTrigger) {
      event.preventDefault();
      openModal(authModal);
      return;
    }

    if (directoryLink) {
      event.preventDefault();
      const destination = directoryLink.getAttribute("href");

      if (!destination || destination === "#") {
        alert("Alumni directory link is missing.");
        return;
      }

      await syncSupabaseSession();

      if (!isUserLoggedIn()) {
        pendingAction = { type: "directory", destination: destination };
        openModal(authModal);
        return;
      }

      window.location.href = destination;
    }
  });

  // =====================================
  // 7. STUDENT & TEACHER REGISTRATION
  // =====================================
  async function navigateToForm(link) {
    if (!link) return;

    const destination = link.getAttribute("href");
    if (!destination || destination === "#") {
      alert("Registration page link is missing.");
      return;
    }

    await syncSupabaseSession();

    if (!isUserLoggedIn()) {
      pendingAction = { type: "directory", destination: destination };
      openModal(authModal);
      return;
    }

    closeAllModals();
    window.location.href = destination;
  }

  document.addEventListener("click", function (event) {
    const studentLink = event.target.closest("#registerModal .student-option");
    const teacherLink = event.target.closest("#registerModal .teacher-option");

    if (studentLink) {
      event.preventDefault();
      navigateToForm(studentLink);
      return;
    }

    if (teacherLink) {
      event.preventDefault();
      navigateToForm(teacherLink);
      return;
    }
  });

  // =====================================
  // 8. CLOSE BUTTONS
  // =====================================
  if (closeRegisterBtn) {
    closeRegisterBtn.addEventListener("click", closeAllModals);
  }

  if (closeLoginBtn) {
    closeLoginBtn.addEventListener("click", closeAllModals);
  }

  // =====================================
  // 9. CLICK OUTSIDE MODAL
  // =====================================
  document.addEventListener("click", function (event) {
    if (
      event.target.classList.contains("register-modal-overlay") ||
      event.target.classList.contains("login-modal-overlay") ||
      event.target.classList.contains("auth-modal-overlay")
    ) {
      closeAllModals();
    }
  });

  // =====================================
  // 10. ESC KEY
  // =====================================
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      closeAllModals();
      closeMobileMenu();
    }
  });

  // =====================================
  // 11. OPEN LOGIN FROM REGISTRATION PAGE
  // =====================================
  function openLoginPopupFromLink() {
    const params = new URLSearchParams(window.location.search);
    const openLogin = params.get("openLogin");

    if (openLogin !== "1" && openLogin !== "true") {
      return;
    }

    if (authModal) {
      openModal(authModal);
    } else {
      console.warn("Login/Auth Modal not found.");
    }

    window.history.replaceState(
      {},
      document.title,
      window.location.pathname + window.location.hash
    );
  }

  openLoginPopupFromLink();

  // =====================================
  // 12. INITIAL MODAL STATE
  // =====================================
  [registerModal, loginModal, authModal].forEach(function (modal) {
    if (!modal) return;
    if (!modal.classList.contains("active")) {
      modal.setAttribute("aria-hidden", "true");
    }
  });

  // =====================================
  // 13. CONSOLE MESSAGE
  // =====================================
  console.log(
    "Mechanical Alumni Association Main Script Loaded Successfully!"
  );
});
