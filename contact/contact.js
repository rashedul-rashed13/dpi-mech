(() => {
  const EMAIL_ADDRESS = "mechalumnidpi@gmail.com";

  // Replace with your deployed Google Apps Script Web App URL (/exec)
  const GOOGLE_SHEET_WEBHOOK_URL = "";

  // Logo SVG fallbacks if alumni.png or dpi.png is missing
  const FALLBACK_SVGS = {
    alumni:
      "data:image/svg+xml;utf8," +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
          <rect width="64" height="64" rx="12" fill="#0F233C"/>
          <circle cx="32" cy="24" r="10" fill="#F59E0B"/>
          <path d="M14 50c2-9 10-14 18-14s16 5 18 14" fill="#FFFFFF"/>
        </svg>`
      ),
    dpi:
      "data:image/svg+xml;utf8," +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
          <rect width="64" height="64" rx="12" fill="#1E3A5F"/>
          <path d="M14 46V20l18-8 18 8v26H14z" fill="none" stroke="#F59E0B" stroke-width="3.5"/>
          <text x="32" y="38" text-anchor="middle" fill="#FFFFFF" font-family="Arial, sans-serif" font-size="14" font-weight="bold">DPI</text>
        </svg>`
      ),
  };

  document.querySelectorAll(".logo-img[data-fallback]").forEach((img) => {
    const key = img.getAttribute("data-fallback");
    img.addEventListener(
      "error",
      () => {
        if (FALLBACK_SVGS[key] && img.src !== FALLBACK_SVGS[key]) {
          img.src = FALLBACK_SVGS[key];
        }
      },
      { once: true }
    );
  });

  // Prevent accidental copy/context menu on non-copyable address
  const addressLines = document.querySelector(".address-lines");
  if (addressLines) {
    addressLines.addEventListener("copy", (e) => e.preventDefault());
    addressLines.addEventListener("contextmenu", (e) => e.preventDefault());
  }

  // Toast helper
  const toastEl = document.getElementById("toastBanner");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 2400);
  }

  // Copy Email button
  const copyEmailBtn = document.getElementById("copyEmailBtn");
  const copyBtnText = document.getElementById("copyBtnText");

  async function copyTextToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const tempInput = document.createElement("textarea");
    tempInput.value = text;
    tempInput.setAttribute("readonly", "");
    tempInput.style.position = "fixed";
    tempInput.style.opacity = "0";
    document.body.appendChild(tempInput);
    tempInput.select();
    document.execCommand("copy");
    document.body.removeChild(tempInput);
  }

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", async () => {
      try {
        await copyTextToClipboard(EMAIL_ADDRESS);
        copyEmailBtn.classList.add("is-copied");
        if (copyBtnText) copyBtnText.textContent = "Copied";
        showToast("Email address copied");

        setTimeout(() => {
          copyEmailBtn.classList.remove("is-copied");
          if (copyBtnText) copyBtnText.textContent = "Copy";
        }, 1800);
      } catch {
        showToast("Unable to copy email");
      }
    });
  }

  // Complaint or Suggestion Modal
  const modal = document.getElementById("feedbackModal");
  const openBtn = document.getElementById("openFeedbackModalBtn");
  const closeBtn = document.getElementById("closeFeedbackModalBtn");
  const cancelBtn = document.getElementById("cancelFeedbackBtn");
  const form = document.getElementById("feedbackForm");
  const submitBtn = document.getElementById("submitFeedbackBtn");
  const statusMsg = document.getElementById("formStatusMsg");

  function setStatus(text, variant = "") {
    if (!statusMsg) return;
    statusMsg.textContent = text;
    statusMsg.className = "form-status";
    if (variant) statusMsg.classList.add(variant);
  }

  function openModal() {
    if (!modal) return;
    setStatus("");
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    const nameInput = document.getElementById("senderName");
    if (nameInput) nameInput.focus();
  }

  function closeModal() {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    if (openBtn) openBtn.focus();
  }

  if (openBtn) openBtn.addEventListener("click", openModal);
  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  if (cancelBtn) cancelBtn.addEventListener("click", closeModal);

  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal && !modal.hidden) {
      closeModal();
    }
  });

  // Form validation & Google Sheet webhook submission
  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      setStatus("");

      const hpValue = document.getElementById("honeypotField")?.value.trim();
      if (hpValue) {
        setStatus("Submitted successfully.", "is-success");
        form.reset();
        return;
      }

      const payload = {
        type: document.getElementById("submissionType")?.value || "Suggestion",
        name: document.getElementById("senderName")?.value.trim() || "",
        batch: document.getElementById("senderBatch")?.value.trim() || "",
        contact: document.getElementById("senderContact")?.value.trim() || "",
        message: document.getElementById("senderMessage")?.value.trim() || "",
        submittedAt: new Date().toISOString(),
      };

      if (!payload.name || !payload.contact || !payload.message) {
        setStatus("Please fill in your name, contact, and message.", "is-error");
        return;
      }

      if (!GOOGLE_SHEET_WEBHOOK_URL) {
        setStatus("Add your Google Apps Script Web App URL in contact.js to save to Google Sheets.", "is-error");
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Submitting...";
      }

      try {
        await fetch(GOOGLE_SHEET_WEBHOOK_URL, {
          method: "POST",
          mode: "no-cors",
          headers: {
            "Content-Type": "text/plain;charset=utf-8",
          },
          body: JSON.stringify(payload),
        });

        setStatus("Your submission has been recorded.", "is-success");
        showToast("Submitted to Google Sheet");
        form.reset();

        setTimeout(() => {
          closeModal();
        }, 900);
      } catch {
        setStatus("Network error while submitting. Please try again.", "is-error");
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Submit";
        }
      }
    });
  }
})();
