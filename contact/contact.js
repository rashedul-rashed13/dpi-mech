document.addEventListener("DOMContentLoaded", () => {
  const contactUsBtn = document.getElementById("contactUsBtn");
  const contactContent = document.getElementById("contactContent");
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 2200);
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) {
        // Fallback below
      }
    }

    const tempArea = document.createElement("textarea");
    tempArea.value = text;
    tempArea.setAttribute("readonly", "");
    tempArea.style.position = "fixed";
    tempArea.style.opacity = "0";
    document.body.appendChild(tempArea);
    tempArea.select();

    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch (_) {
      copied = false;
    }
    document.body.removeChild(tempArea);
    return copied;
  }

  if (contactUsBtn && contactContent) {
    contactUsBtn.addEventListener("click", () => {
      contactContent.hidden = false;
      contactUsBtn.classList.add("is-active");
      contactUsBtn.setAttribute("aria-pressed", "true");
      contactContent.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.getAttribute("data-copy") || "";
      const label = btn.getAttribute("data-label") || "Link";
      const ok = await copyText(value);
      showToast(ok ? `${label} copied` : `Could not copy ${label}`);
    });
  });
});
