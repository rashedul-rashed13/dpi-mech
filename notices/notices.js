// Future Google Sheet integration hook
const GOOGLE_SHEET_NOTICE_URL = "";

const ALL_NOTICES = [
  {
    id: "n-101",
    title: "Annual General Meeting & Reunion Schedule",
    publishedDate: "2026-12-10",
    category: "Events",
    summary: "Venue, reporting time, and agenda for the upcoming alumni assembly.",
    fileUrl: "agm-schedule.pdf",
    fileName: "agm-schedule.pdf"
  },
  {
    id: "n-102",
    title: "Semester Exam Routine & Room Allocation",
    publishedDate: "2026-12-05",
    category: "Academic",
    summary: "Updated examination dates and invigilation instructions for all batches.",
    fileUrl: "",
    fileName: ""
  },
  {
    id: "n-103",
    title: "Substation Equipment Maintenance Circular",
    publishedDate: "2026-11-28",
    category: "Admin",
    summary: "Scheduled inspection and safety compliance checklist for technical staff.",
    fileUrl: "substation-circular.pdf",
    fileName: "substation-circular.pdf"
  },
  {
    id: "n-104",
    title: "Scholarship & Merit Grant Application Notice",
    publishedDate: "2026-11-18",
    category: "Academic",
    summary: "Submission deadline and required documents for student grant applicants.",
    fileUrl: "scholarship-form.pdf",
    fileName: "scholarship-form.pdf"
  }
];

function escapeHtml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function createNoticeCard(notice) {
  const downloadBtn = notice.fileUrl
    ? `<a class="notice-btn notice-btn-ghost" href="${escapeHtml(notice.fileUrl)}" download="${escapeHtml(notice.fileName || "notice-file")}">Download</a>`
    : `<span></span>`;

  return `
    <article class="notice-card" data-notice-id="${escapeHtml(notice.id)}">
      <div class="notice-card-main">
        <h3 class="notice-card-title">${escapeHtml(notice.title)}</h3>
        <p class="notice-published-text">Notice Published: ${escapeHtml(notice.publishedDate)}</p>
      </div>
      <div class="notice-card-actions">
        ${downloadBtn}
        <button type="button" class="notice-btn notice-btn-primary" data-read-more="${escapeHtml(notice.id)}">Read More</button>
      </div>
    </article>
  `;
}

function openNoticeModal(noticeId) {
  const modal = document.getElementById("noticeModal");
  if (!modal) return;

  const item = ALL_NOTICES.find((n) => n.id === noticeId);
  if (!item) return;

  document.getElementById("modalNoticeTitle").textContent = item.title;
  document.getElementById("modalNoticePublished").textContent = `Notice Published: ${item.publishedDate}`;
  document.getElementById("modalNoticeBody").textContent = item.summary;

  const actions = document.getElementById("modalNoticeActions");
  actions.innerHTML = item.fileUrl
    ? `<a class="notice-btn notice-btn-primary" href="${escapeHtml(item.fileUrl)}" download="${escapeHtml(item.fileName || "notice-file")}">Download</a>`
    : "";

  modal.hidden = false;
}

function initModalEvents() {
  const modal = document.getElementById("noticeModal");
  const closeBtn = document.getElementById("closeNoticeModalBtn");

  document.addEventListener("click", (event) => {
    const readBtn = event.target.closest("[data-read-more]");
    if (readBtn) {
      openNoticeModal(readBtn.getAttribute("data-read-more"));
    }
  });

  if (closeBtn && modal) {
    closeBtn.addEventListener("click", () => {
      modal.hidden = true;
    });

    modal.addEventListener("click", (event) => {
      if (event.target === modal) {
        modal.hidden = true;
      }
    });
  }
}

function initHomeTicker() {
  const tickerBox = document.getElementById("homeNoticeTicker");
  if (!tickerBox || !ALL_NOTICES.length) return;

  const track = document.createElement("div");
  track.className = "notice-ticker-track";

  // Duplicate list once for seamless bottom-to-top loop
  const looped = [...ALL_NOTICES, ...ALL_NOTICES];
  track.innerHTML = looped.map(createNoticeCard).join("");
  tickerBox.appendChild(track);

  let paused = false;
  let hoverPaused = false;
  let offset = 0;
  const speed = 0.45; // px per frame

  const toggleBtn = document.getElementById("toggleTickerBtn");
  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      paused = !paused;
      toggleBtn.textContent = paused ? "Resume" : "Pause";
    });
  }

  tickerBox.addEventListener("mouseenter", () => {
    hoverPaused = true;
  });

  tickerBox.addEventListener("mouseleave", () => {
    hoverPaused = false;
  });

  function step() {
    if (!paused && !hoverPaused) {
      const halfHeight = track.scrollHeight / 2;
      offset += speed;
      if (halfHeight > 0 && offset >= halfHeight) {
        offset = 0;
      }
      track.style.transform = `translateY(-${offset}px)`;
    }
    requestAnimationFrame(step);
  }

  requestAnimationFrame(step);
}

function initArchivePage() {
  const listEl = document.getElementById("allNoticesList");
  const categoryEl = document.getElementById("categoryFilter");
  const archiveEl = document.getElementById("archiveFilter");
  const searchForm = document.getElementById("noticeSearchForm");
  const searchInput = document.getElementById("noticeSearchInput");
  const resetBtn = document.getElementById("resetNoticeFiltersBtn");

  if (!listEl) return;

  // Populate unique archive dates (YYYY-MM)
  if (archiveEl) {
    const months = [...new Set(ALL_NOTICES.map((n) => n.publishedDate.slice(0, 7)))];
    months.forEach((ym) => {
      const opt = document.createElement("option");
      opt.value = ym;
      opt.textContent = `Archive: ${ym}`;
      archiveEl.appendChild(opt);
    });
  }

  function renderFiltered() {
    const cat = categoryEl ? categoryEl.value : "all";
    const arch = archiveEl ? archiveEl.value : "all";
    const query = (searchInput ? searchInput.value : "").trim().toLowerCase();

    const filtered = ALL_NOTICES.filter((n) => {
      const matchesCat = cat === "all" || n.category === cat;
      const matchesArch = arch === "all" || n.publishedDate.startsWith(arch);
      const haystack = `${n.title} ${n.summary} ${n.category} ${n.publishedDate}`.toLowerCase();
      const matchesQuery = !query || haystack.includes(query);
      return matchesCat && matchesArch && matchesQuery;
    });

    listEl.innerHTML = filtered.length
      ? filtered.map(createNoticeCard).join("")
      : `<p class="notice-published-text">No matching notices found.</p>`;
  }

  if (categoryEl) categoryEl.addEventListener("change", renderFiltered);
  if (archiveEl) archiveEl.addEventListener("change", renderFiltered);
  if (searchInput) searchInput.addEventListener("input", renderFiltered);

  if (searchForm) {
    searchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      renderFiltered();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      if (categoryEl) categoryEl.value = "all";
      if (archiveEl) archiveEl.value = "all";
      if (searchInput) searchInput.value = "";
      renderFiltered();
    });
  }

  renderFiltered();
}

document.addEventListener("DOMContentLoaded", () => {
  initModalEvents();
  initHomeTicker();
  initArchivePage();
});
