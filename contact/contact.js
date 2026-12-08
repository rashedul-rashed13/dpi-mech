document.addEventListener("DOMContentLoaded", () => {
  const brandLogo = document.getElementById("brandLogo");
  const logoFallback = document.getElementById("logoFallback");
  const contactUsBtn = document.getElementById("contactUsBtn");
  const contactContent = document.getElementById("contactContent");
  const emailWrap = document.getElementById("emailWrap");
  const emailLink = document.getElementById("emailLink");
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  // Logo fallback if assets/alumni.png is missing
  function showFallbackLogo() {
    if (brandLogo) brandLogo.style.display = "none";
    if (logoFallback) logoFallback.style.display = "block";
  }

  if (brandLogo) {
    brandLogo.addEventListener("error", showFallbackLogo);
    if (brandLogo.complete && brandLogo.naturalWidth === 0) {
      showFallbackLogo();
    }
  }

  // Auto-fit email font size onto a single line beside Copy button
  function autoFitEmailText() {
    if (!emailWrap || !emailLink) return;
    const maxPx = 15;
    const minPx = 10.5;
    let size = maxPx;

    emailLink.style.fontSize = `${size}px`;
    const availableWidth = emailWrap.clientWidth;

    while (emailLink.scrollWidth > availableWidth && size > minPx) {
      size = Math.max(minPx, size - 0.35);
      emailLink.style.fontSize = `${size}px`;
    }
  }

  autoFitEmailText();
  window.addEventListener("resize", autoFitEmailText);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(autoFitEmailText);
  }
  if (typeof ResizeObserver !== "undefined" && emailWrap) {
    new ResizeObserver(autoFitEmailText).observe(emailWrap);
  }

  // Toast feedback
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 2200);
  }

  // Clipboard helper with fallback
  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) {
        // Fallback below
      }
    }

    const tempInput = document.createElement("textarea");
    tempInput.value = text;
    tempInput.setAttribute("readonly", "");
    tempInput.style.position = "fixed";
    tempInput.style.opacity = "0";
    document.body.appendChild(tempInput);
    tempInput.select();

    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (_) {
      ok = false;
    }
    document.body.removeChild(tempInput);
    return ok;
  }

  // Contact Us tab behavior
  if (contactUsBtn && contactContent) {
    contactUsBtn.addEventListener("click", () => {
      contactContent.hidden = false;
      contactUsBtn.classList.add("is-active");
      contactUsBtn.setAttribute("aria-pressed", "true");
      autoFitEmailText();
    });
  }

  // Copy buttons
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.getAttribute("data-copy") || "";
      const label = btn.getAttribute("data-label") || "Link";
      const copied = await copyText(value);
      showToast(copied ? `${label} copied` : `Failed to copy ${label}`);
    });
  });
});
