(function () {
  const SAMPLE_NOTICES = [
    {
      id: "n-1",
      title: "Annual Alumni Reunion Registration Open",
      category: "Registration",
      publishedDate: "2026-12-01",
      expiryDate: "2026-12-31",
      archived: false,
      summary: "Registration is open for all batches of Mechanical Engineering, DPI. Submit details before the deadline."
    },
    {
      id: "n-2",
      title: "Merit & Need-Based Alumni Scholarship Circular",
      category: "Scholarship",
      publishedDate: "2026-11-28",
      expiryDate: "2026-12-25",
      archived: false,
      summary: "Applications are invited from deserving current students of the Mechanical Department."
    },
    {
      id: "n-3",
      title: "General Office & Association Desk Schedule",
      category: "General",
      publishedDate: "2026-11-15",
      expiryDate: "2027-06-30",
      archived: false,
      summary: "Association desk remains open on scheduled working days for member verification and queries."
    },
    {
      id: "n-4",
      title: "Inter-Batch Football & Indoor Tournament Notice",
      category: "Sports & Match",
      publishedDate: "2026-11-10",
      expiryDate: "2026-12-20",
      archived: false,
      summary: "Team captains can collect fixture details and reporting schedules from the sports desk."
    },
    {
      id: "n-5",
      title: "Autumn Meet Souvenir Submission Guidelines",
      category: "Archive",
      publishedDate: "2026-08-10",
      expiryDate: "2026-09-15",
      archived: true,
      summary: "Archived notice regarding previous souvenir articles and batch photo submissions."
    },
    {
      id: "n-6",
      title: "Early Bird Pass Window (Closed)",
      category: "Registration",
      publishedDate: "2026-09-01",
      expiryDate: "2026-10-01",
      archived: false,
      summary: "Early bird registration window has ended. Please check current active notices."
    }
  ];

  const noticesData = Array.isArray(window.MAA_NOTICES) && window.MAA_NOTICES.length
    ? window.MAA_NOTICES
    : SAMPLE_NOTICES;

  let manualPaused = false;
  let pointerPaused = false;
  let scrollOffset = 0;
  let groupHeight = 0;
  let rafId = null;
  let lastTimestamp = null;

  let activeTab = "all"; // "all" | "archive" | "expired"
  let activeCategory = "all";
  let searchQuery = "";

  function isNoticeExpired(notice) {
    if (!notice.expiryDate) return false;
    const todayStr = new Date().toISOString().slice(0, 10);
    return notice.expiryDate < todayStr;
  }

  function isNoticeArchived(notice) {
    return Boolean(notice.archived);
  }

  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text || "";
    return div.innerHTML;
  }

  function buildHomeCardHtml(notice) {
    return `
      <article class="notice-item-card">
        <div class="notice-item-top">
          <span class="notice-cat-pill">${escapeHtml(notice.category)}</span>
          <span class="notice-date-label">${escapeHtml(notice.publishedDate)}</span>
        </div>
        <h3 class="notice-item-title">${escapeHtml(notice.title)}</h3>
        <p class="notice-item-summary">${escapeHtml(notice.summary)}</p>
      </article>
    `;
  }

  function updateScrollStatusUi() {
    const dot = document.getElementById("notice-status-dot");
    const text = document.getElementById("notice-status-text");
    const icon = document.getElementById("notice-pause-icon");
    const label = document.getElementById("notice-pause-label");

    const isPaused = manualPaused || pointerPaused;
    if (dot) dot.classList.toggle("is-paused", isPaused);
    if (text) text.textContent = isPaused ? "Paused" : "Latest notices • Scrolling";
    if (icon) icon.textContent = isPaused ? "▶" : "⏸";
    if (label) label.textContent = isPaused ? "Resume" : "Pause";
  }

  function measureMarquee() {
    const mainGroup = document.getElementById("marquee-group-main");
    if (mainGroup) {
      groupHeight = mainGroup.getBoundingClientRect().height;
    }
  }

  function stepMarquee(timestamp) {
    if (lastTimestamp === null) lastTimestamp = timestamp;
    const deltaSec = (timestamp - lastTimestamp) / 1000;
    lastTimestamp = timestamp;

    const track = document.getElementById("notices-marquee-track");
    if (track && groupHeight > 0 && !manualPaused && !pointerPaused) {
      const speedPxPerSec = 28;
      scrollOffset += speedPxPerSec * deltaSec;
      if (scrollOffset >= groupHeight) {
        scrollOffset = scrollOffset % groupHeight;
      }
      track.style.transform = `translate3d(0, -${scrollOffset}px, 0)`;
    }

    rafId = requestAnimationFrame(stepMarquee);
  }

  function initHomeMarquee() {
    const mainGroup = document.getElementById("marquee-group-main");
    const dupGroup = document.getElementById("marquee-group-duplicate");
    if (!mainGroup || !dupGroup) return;

    const activeNotices = noticesData.filter((n) => !isNoticeArchived(n) && !isNoticeExpired(n));
    const listForMarquee = activeNotices.length ? activeNotices : noticesData;
    const html = listForMarquee.map(buildHomeCardHtml).join("");

    mainGroup.innerHTML = html;
    dupGroup.innerHTML = html;

    requestAnimationFrame(() => {
      measureMarquee();
      updateScrollStatusUi();
      if (!rafId) {
        rafId = requestAnimationFrame(stepMarquee);
      }
    });

    window.addEventListener("resize", measureMarquee);
  }

  window.toggleNoticeManualScroll = function () {
    manualPaused = !manualPaused;
    updateScrollStatusUi();
  };

  window.setNoticePointerPaused = function (paused) {
    pointerPaused = Boolean(paused);
    updateScrollStatusUi();
  };

  /* =======================================================================
     FULL NOTICES VIEW FILTERING (All Notices | Category | Archive | Expired)
     ======================================================================= */

  function getFilteredNotices() {
    return noticesData.filter((notice) => {
      const expired = isNoticeExpired(notice);
      const archived = isNoticeArchived(notice);

      if (activeTab === "archive" && !archived) return false;
      if (activeTab === "expired" && !expired) return false;
      if (activeTab === "all" && (archived || expired)) return false;

      if (activeCategory !== "all" && notice.category !== activeCategory) {
        return false;
      }

      if (searchQuery.trim() !== "") {
        const q = searchQuery.trim().toLowerCase();
        const hay = `${notice.title} ${notice.category} ${notice.summary} ${notice.publishedDate}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });
  }

  function renderFullNoticesList() {
    const container = document.getElementById("full-notices-list");
    const emptyBox = document.getElementById("empty-notices-box");
    if (!container) return;

    const items = getFilteredNotices();

    if (!items.length) {
      container.innerHTML = "";
      if (emptyBox) emptyBox.style.display = "block";
      return;
    }

    if (emptyBox) emptyBox.style.display = "none";

    container.innerHTML = items.map((notice) => {
      const expired = isNoticeExpired(notice);
      const archived = isNoticeArchived(notice);
      let badgeHtml = `<span class="notice-status-tag">Active</span>`;
      if (archived) {
        badgeHtml = `<span class="notice-status-tag is-archive">Archive</span>`;
      } else if (expired) {
        badgeHtml = `<span class="notice-status-tag is-expired">Expired</span>`;
      }

      return `
        <article class="notice-full-card">
          <div class="notice-item-top">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <span class="notice-cat-pill">${escapeHtml(notice.category)}</span>
              ${badgeHtml}
            </div>
            <span class="notice-date-label">Published: ${escapeHtml(notice.publishedDate)}</span>
          </div>
          <h3 class="notice-item-title">${escapeHtml(notice.title)}</h3>
          <p class="notice-item-summary">${escapeHtml(notice.summary)}</p>
        </article>
      `;
    }).join("");
  }

  function syncFilterButtonsUi() {
    document.querySelectorAll("[data-notice-tab]").forEach((btn) => {
      const tabVal = btn.getAttribute("data-notice-tab");
      btn.classList.toggle("is-active", tabVal === activeTab);
    });
  }

  function initFullNoticesControls() {
    const listEl = document.getElementById("full-notices-list");
    if (!listEl) return;

    document.querySelectorAll("[data-notice-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeTab = btn.getAttribute("data-notice-tab") || "all";
        syncFilterButtonsUi();
        renderFullNoticesList();
      });
    });

    const catSelect = document.getElementById("notice-category-filter");
    if (catSelect) {
      catSelect.addEventListener("change", (e) => {
        activeCategory = e.target.value || "all";
        renderFullNoticesList();
      });
    }

    const searchInput = document.getElementById("notice-search-input");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        searchQuery = e.target.value || "";
        renderFullNoticesList();
      });
    }

    syncFilterButtonsUi();
    renderFullNoticesList();
  }

  document.addEventListener("DOMContentLoaded", () => {
    initHomeMarquee();
    initFullNoticesControls();
  });
})();
