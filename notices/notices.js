/**
 * Optional `deadline` ("YYYY-MM-DD"):
 * - Only notices with `deadline` set show a deadline on the card & inside Details.
 * - Notices without `deadline` (null/omitted) have no deadline line or badge.
 *
 * `archiveAfter` ("YYYY-MM-DD", optional):
 * - Notices whose `archiveAfter` date has passed (or that are expired/concluded)
 *   appear under the `Archive` tab.
 * - Notices with a passed `deadline` (or `concluded: true`) appear under the `Expired` tab.
 * - `All Notices` always includes every notice (active, archive, and expired).
 */
const alumniNotices = [
  {
    id: 1,
    publishDate: "2026-12-11",
    title: "Annual Alumni Reunion 2026 Registration Open",
    category: "Registration",
    deadline: "2026-12-22",
    archiveAfter: "2027-01-05",
    details: [
      "Registration is now open for all former students and graduating batches for the Annual Alumni Reunion 2026.",
      "Please complete your registration form along with guest details before the deadline so seat and meal arrangements can be finalized."
    ],
    attachments: [
      {
        id: "att-101",
        name: "Reunion_Registration_Guidelines_2026.txt",
        size: "2.4 KB",
        type: "text/plain",
        previewText:
          "STUDENTS ALUMNI ASSOCIATION\nANNUAL REUNION 2026 — REGISTRATION GUIDELINES\n\n1. Deadline: December 22, 2026\n2. Bring your batch details and valid alumni/student ID.\n3. Guest registration must be submitted in the same entry.\n4. Helpdesk contact: alumni-desk@example.org"
      },
      {
        id: "att-102",
        name: "Batch_Coordinator_Checklist.csv",
        size: "1.1 KB",
        type: "text/csv",
        previewText:
          "Item,Owner,Status\nBatch Attendance Sheet,Batch Reps,Open\nGroup Photo Slot,Media Team,Scheduled\nWelcome Desk Check-in,Volunteers,Pending"
      }
    ]
  },
  {
    id: 2,
    publishDate: "2026-12-11",
    title: "General Office Hours & Directory Update Notice",
    category: "General",
    details: [
      "The Alumni Association secretariat office remains open Sunday through Thursday from 10:00 AM to 4:00 PM for member queries and record verification.",
      "Members who recently changed their phone number, email address, or workplace are requested to update their profile information."
    ],
    attachments: []
  },
  {
    id: 3,
    publishDate: "2026-12-08",
    title: "Alumni Merit & Need-Based Scholarship Application",
    category: "Scholarship",
    deadline: "2027-01-10",
    archiveAfter: "2027-02-15",
    details: [
      "Applications are invited from eligible students for the Alumni Merit & Need-Based Scholarship support cycle.",
      "Attached guidelines list required academic documents and submission instructions."
    ],
    attachments: [
      {
        id: "att-201",
        name: "Scholarship_Eligibility_and_Form_Info.txt",
        size: "3.1 KB",
        type: "text/plain",
        previewText:
          "ALUMNI SCHOLARSHIP COMMITTEE\nELIGIBILITY & APPLICATION SUMMARY\n\n- Application Deadline: January 10, 2027\n- Required: Latest semester result sheet, ID copy, and brief statement of need.\n- Submit copies to the Alumni Welfare Desk."
      }
    ]
  },
  {
    id: 4,
    publishDate: "2026-12-04",
    title: "Inter-Batch Football & Cricket Friendly Match Registration",
    category: "Sports & Match",
    deadline: "2026-12-09",
    archiveAfter: "2026-12-20",
    details: [
      "Team rosters and player registrations were collected for the friendly exhibition football and cricket matches.",
      "Match fixtures and reporting times have been shared with registered team captains."
    ],
    attachments: [
      {
        id: "att-301",
        name: "Match_Fixture_Summary.txt",
        size: "1.8 KB",
        type: "text/plain",
        previewText:
          "FRIENDLY SPORTS FIXTURE SUMMARY\n\n- Registration closed: December 9, 2026\n- Report 30 minutes prior to kick-off/toss in sports attire.\n- Fair play and team captain sign-in required."
      }
    ]
  },
  {
    id: 5,
    publishDate: "2026-10-12",
    title: "Executive Committee Annual Report & Circular",
    category: "General",
    archiveAfter: "2026-11-15",
    details: [
      "Annual activity summary and financial overview circulated to members following the general review meeting.",
      "Archived here for future reference by alumni members."
    ],
    attachments: [
      {
        id: "att-401",
        name: "Annual_Activity_Summary_2026.txt",
        size: "2.0 KB",
        type: "text/plain",
        previewText:
          "EXECUTIVE COMMITTEE CIRCULAR (ARCHIVED)\n\nSummary of alumni mentorship drives, campus outreach, and member support initiatives for 2026."
      }
    ]
  }
];

const MONTH_SHORT = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const MONTH_FULL = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

function parseLocalDate(isoStr) {
  const [y, m, d] = isoStr.split("-").map(Number);
  return new Date(y, m - 1, d, 0, 0, 0, 0);
}

function toLocalIsoDate(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, "0");
  const d = String(dateObj.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getSystemToday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
}

let referenceToday = getSystemToday();
let activeFilter = "all";
let activeCategory = "All Categories";
let searchQuery = "";
let isManuallyPaused = false;
let isPointerPaused = false;
let marqueeScrollPos = 0;
let marqueeGroupHeight = 0;
let lastFrameTime = null;
let previewedAttachment = null;

const MARQUEE_SPEED_PX_PER_SEC = 22;

function escapeHtml(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function formatDisplayDate(isoStr) {
  const dt = parseLocalDate(isoStr);
  return `${MONTH_FULL[dt.getMonth()]} ${dt.getDate()}, ${dt.getFullYear()}`;
}

function enrichNotice(rawNotice) {
  const pubDate = parseLocalDate(rawNotice.publishDate);
  const hasDeadline = Boolean(rawNotice.deadline && String(rawNotice.deadline).trim());
  const deadlineDate = hasDeadline ? parseLocalDate(rawNotice.deadline) : null;
  const archiveDate = rawNotice.archiveAfter ? parseLocalDate(rawNotice.archiveAfter) : null;

  const isPublishedToday = pubDate.getTime() === referenceToday.getTime();
  const isDeadlineExpired = deadlineDate
    ? deadlineDate.getTime() < referenceToday.getTime()
    : false;
  const isExpired = Boolean(rawNotice.concluded) || isDeadlineExpired;
  const isArchived = Boolean(rawNotice.archived) || (
    archiveDate ? archiveDate.getTime() < referenceToday.getTime() : false
  );

  return {
    ...rawNotice,
    pubDateObj: pubDate,
    hasDeadline,
    deadlineDate,
    isPublishedToday,
    isDeadlineExpired,
    isExpired,
    isArchived,
    fullPublishDate: formatDisplayDate(rawNotice.publishDate),
    fullDeadlineDate: hasDeadline ? formatDisplayDate(rawNotice.deadline) : null,
    attachments: Array.isArray(rawNotice.attachments) ? rawNotice.attachments : []
  };
}

function buildNoticeCardHtml(rawNotice, showStatusBadge = false) {
  const n = enrichNotice(rawNotice);
  const attachmentsCount = n.attachments.length;

  // Deadline is rendered ONLY when `n.hasDeadline` is true
  const deadlineRowHtml = n.hasDeadline
    ? `
      <div class="mt-1.5 flex items-center gap-1.5 text-xs ${
        n.isDeadlineExpired ? "text-rose-600 font-semibold" : "text-[#133827] font-semibold"
      }">
        <i class="fa-regular fa-clock text-[#D4AF37] w-3.5 text-center shrink-0"></i>
        <span>Deadline: ${escapeHtml(n.fullDeadlineDate)}</span>
      </div>
    `
    : "";

  let statusTagHtml = "";
  if (showStatusBadge) {
    if (n.isExpired) {
      statusTagHtml = `<span class="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider shrink-0 bg-rose-50 text-rose-700 border border-rose-200">Expired</span>`;
    } else if (n.isArchived) {
      statusTagHtml = `<span class="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider shrink-0 bg-slate-100 text-slate-600 border border-slate-200">Archive</span>`;
    } else if (n.isPublishedToday) {
      statusTagHtml = `<span class="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider shrink-0 bg-[#133827] text-[#D4AF37]">Today</span>`;
    }
  }

  const fileCountLabel = attachmentsCount > 0
    ? `<span class="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
         <i class="fa-solid fa-paperclip text-[#D4AF37] text-[10px]"></i>
         <span>${attachmentsCount} ${attachmentsCount === 1 ? "file" : "files"}</span>
       </span>`
    : `<span></span>`;

  return `
    <article class="bg-white rounded-xl p-3.5 sm:p-4 border border-slate-200/90 hover:border-[#D4AF37]/75 transition-colors">
      <div class="flex items-start justify-between gap-2">
        <div class="min-w-0">
          <span class="inline-block text-[10px] font-bold uppercase tracking-wider text-[#a68419] mb-0.5">
            ${escapeHtml(n.category)}
          </span>
          <h3 class="text-sm sm:text-base font-bold text-[#133827] leading-snug">
            ${escapeHtml(n.title)}
          </h3>
        </div>
        ${statusTagHtml}
      </div>

      ${deadlineRowHtml}

      <div class="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
        ${fileCountLabel}
        <button
          type="button"
          onclick="openDetailsModal(${n.id})"
          class="group/det ml-auto inline-flex items-center gap-1 text-xs sm:text-[13px] font-bold text-[#133827] hover:text-[#a68419] transition-colors cursor-pointer"
        >
          <span>Read More</span>
          <span class="transition-transform duration-150 group-hover/det:translate-x-1">→</span>
        </button>
      </div>
    </article>
  `;
}

// Continuous upward scroll for all notices; notices published on `referenceToday` appear first
function setupNoticesMarquee() {
  const orderedNotices = alumniNotices
    .map(enrichNotice)
    .sort((a, b) => {
      if (a.isPublishedToday !== b.isPublishedToday) {
        return a.isPublishedToday ? -1 : 1;
      }
      return b.pubDateObj - a.pubDateObj;
    });

  const mainGroup = document.getElementById("marquee-group-main");
  const dupGroup = document.getElementById("marquee-group-duplicate");
  const track = document.getElementById("notices-marquee-track");

  if (!orderedNotices.length) {
    mainGroup.innerHTML = `
      <div class="py-16 px-6 text-center">
        <div class="w-11 h-11 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
          <i class="fa-regular fa-file-lines text-lg"></i>
        </div>
        <p class="text-sm font-bold text-[#133827]">No notices available</p>
      </div>
    `;
    dupGroup.innerHTML = "";
    marqueeGroupHeight = 0;
    marqueeScrollPos = 0;
    track.style.transform = "translate3d(0, 0, 0)";
    return;
  }

  const cardsMarkup = orderedNotices.map((n) => buildNoticeCardHtml(n, false)).join("");
  mainGroup.innerHTML = cardsMarkup;
  dupGroup.innerHTML = cardsMarkup;

  requestAnimationFrame(() => {
    marqueeGroupHeight = mainGroup.getBoundingClientRect().height;
    marqueeScrollPos = 0;
    track.style.transform = "translate3d(0, 0, 0)";
  });
}

function isMarqueePaused() {
  return isManuallyPaused || isPointerPaused || marqueeGroupHeight <= 0;
}

function refreshScrollControlUi() {
  const dot = document.getElementById("scroll-status-dot");
  const statusText = document.getElementById("scroll-status-text");
  const icon = document.getElementById("pause-play-icon");
  const label = document.getElementById("pause-play-label");

  if (marqueeGroupHeight <= 0) {
    dot.className = "w-2 h-2 rounded-full bg-slate-400";
    statusText.textContent = "No notices to scroll";
    return;
  }

  if (isManuallyPaused) {
    dot.className = "w-2 h-2 rounded-full bg-amber-500";
    statusText.textContent = "Paused";
    icon.className = "fa-solid fa-play text-[#D4AF37] text-[11px]";
    label.textContent = "Play";
  } else if (isPointerPaused) {
    dot.className = "w-2 h-2 rounded-full bg-[#D4AF37]";
    statusText.textContent = "Paused on hover / touch";
    icon.className = "fa-solid fa-pause text-[#D4AF37] text-[11px]";
    label.textContent = "Pause";
  } else {
    dot.className = "w-2 h-2 rounded-full bg-emerald-600 animate-pulse";
    statusText.textContent = "Today's notices on top • Scrolling continuously";
    icon.className = "fa-solid fa-pause text-[#D4AF37] text-[11px]";
    label.textContent = "Pause";
  }
}

function toggleManualScroll() {
  isManuallyPaused = !isManuallyPaused;
  refreshScrollControlUi();
}

function setPointerPaused(paused) {
  isPointerPaused = paused;
  refreshScrollControlUi();
}

function animateMarquee(timestamp) {
  if (lastFrameTime !== null && !isMarqueePaused()) {
    const deltaSec = Math.min((timestamp - lastFrameTime) / 1000, 0.1);
    marqueeScrollPos += MARQUEE_SPEED_PX_PER_SEC * deltaSec;
    if (marqueeScrollPos >= marqueeGroupHeight) {
      marqueeScrollPos -= marqueeGroupHeight;
    }
    document.getElementById("notices-marquee-track").style.transform =
      `translate3d(0, ${-marqueeScrollPos}px, 0)`;
  }
  lastFrameTime = timestamp;
  requestAnimationFrame(animateMarquee);
}

function syncReferenceDateUI() {
  const picker = document.getElementById("reference-date-picker");
  const resetBtn = document.getElementById("reset-today-btn");
  const sysTodayIso = toLocalIsoDate(getSystemToday());
  const refIso = toLocalIsoDate(referenceToday);

  picker.value = refIso;
  resetBtn.classList.toggle("hidden", refIso === sysTodayIso);
}

function handleReferenceDateChange() {
  const val = document.getElementById("reference-date-picker").value;
  if (!val) return;
  referenceToday = parseLocalDate(val);
  syncReferenceDateUI();
  setupNoticesMarquee();
  refreshScrollControlUi();
  if (!document.getElementById("all-notices-page").classList.contains("hidden")) {
    renderFilteredNotices();
  }
}

function resetToRealToday() {
  referenceToday = getSystemToday();
  syncReferenceDateUI();
  setupNoticesMarquee();
  refreshScrollControlUi();
  if (!document.getElementById("all-notices-page").classList.contains("hidden")) {
    renderFilteredNotices();
  }
}

function openFullNoticesView() {
  document.getElementById("home-notices-section").classList.add("hidden");
  document.getElementById("all-notices-page").classList.remove("hidden");
  renderFilteredNotices();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function returnToHomeSection() {
  document.getElementById("all-notices-page").classList.add("hidden");
  document.getElementById("home-notices-section").classList.remove("hidden");
  requestAnimationFrame(() => {
    const mainGroup = document.getElementById("marquee-group-main");
    if (mainGroup) {
      marqueeGroupHeight = mainGroup.getBoundingClientRect().height;
    }
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function setActiveFilter(filterName) {
  activeFilter = filterName;
  ["all", "archive", "expired"].forEach((name) => {
    const tabEl = document.getElementById(`filter-tab-${name}`);
    const isRightGroup = name === "archive";
    const rightClass = isRightGroup ? "control-right-group " : "";

    if (name === filterName) {
      tabEl.className = `control-tab-btn ${rightClass}px-2.5 sm:px-3.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition-all cursor-pointer bg-[#133827] text-white shadow-2xs`;
    } else {
      tabEl.className = `control-tab-btn ${rightClass}px-2.5 sm:px-3.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition-all cursor-pointer text-slate-600 hover:text-[#133827] hover:bg-white border border-transparent hover:border-slate-200`;
    }
  });
  renderFilteredNotices();
}

function handleCategoryChange() {
  activeCategory = document.getElementById("notice-category-select").value;
  renderFilteredNotices();
}

function handleSearchInput() {
  const input = document.getElementById("notices-search-input");
  const clearBtn = document.getElementById("search-clear-btn");
  searchQuery = input.value;
  clearBtn.classList.toggle("hidden", searchQuery.length === 0);
  renderFilteredNotices();
}

function clearSearchQuery() {
  const input = document.getElementById("notices-search-input");
  input.value = "";
  searchQuery = "";
  document.getElementById("search-clear-btn").classList.add("hidden");
  renderFilteredNotices();
}

function resetSearchAndFilter() {
  clearSearchQuery();
  activeCategory = "All Categories";
  document.getElementById("notice-category-select").value = "All Categories";
  setActiveFilter("all");
}

function renderFilteredNotices() {
  const listEl = document.getElementById("full-notices-list");
  const emptyEl = document.getElementById("empty-notices-box");
  const countEl = document.getElementById("filtered-count-text");
  const badgeEl = document.getElementById("current-filter-badge");
  const catBadgeEl = document.getElementById("current-category-badge");

  const q = searchQuery.trim().toLowerCase();
  const enriched = alumniNotices.map(enrichNotice);

  // "All Notices" always includes every notice; "Archive" and "Expired" filter by state
  const matches = enriched
    .filter((n) => {
      const matchesTab =
        activeFilter === "all" ||
        (activeFilter === "archive" && n.isArchived) ||
        (activeFilter === "expired" && n.isExpired);
      const matchesCategory =
        activeCategory === "All Categories" || n.category === activeCategory;
      const matchesQuery =
        !q ||
        n.title.toLowerCase().includes(q) ||
        n.category.toLowerCase().includes(q) ||
        (n.fullDeadlineDate && n.fullDeadlineDate.toLowerCase().includes(q)) ||
        (n.deadline && n.deadline.toLowerCase().includes(q));
      return matchesTab && matchesCategory && matchesQuery;
    })
    .sort((a, b) => {
      if (a.isPublishedToday !== b.isPublishedToday) {
        return a.isPublishedToday ? -1 : 1;
      }
      return b.pubDateObj - a.pubDateObj;
    });

  const labelMap = {
    all: "All Notices",
    archive: "Archive",
    expired: "Expired"
  };

  badgeEl.textContent = labelMap[activeFilter];
  catBadgeEl.textContent = activeCategory;
  countEl.textContent = `Showing ${matches.length} ${matches.length === 1 ? "notice" : "notices"}`;

  if (!matches.length) {
    listEl.innerHTML = "";
    emptyEl.classList.remove("hidden");
    return;
  }

  emptyEl.classList.add("hidden");
  listEl.innerHTML = matches
    .map((n) => buildNoticeCardHtml(n, activeFilter === "all"))
    .join("");
}

function openDetailsModal(noticeId) {
  const rawNotice = alumniNotices.find((item) => item.id === noticeId);
  if (!rawNotice) return;

  const n = enrichNotice(rawNotice);

  document.getElementById("modal-detail-category").textContent = n.category;
  document.getElementById("modal-detail-title").textContent = n.title;
  document.getElementById("modal-detail-published").textContent = `Published on ${n.fullPublishDate}`;

  const statePill = document.getElementById("modal-detail-state-pill");
  if (n.isExpired) {
    statePill.textContent = "Expired";
    statePill.className = "inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700";
    statePill.classList.remove("hidden");
  } else if (n.isArchived) {
    statePill.textContent = "Archive";
    statePill.className = "inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-700";
    statePill.classList.remove("hidden");
  } else {
    statePill.classList.add("hidden");
  }

  // Deadline row inside Details modal is shown ONLY when `n.hasDeadline` is true
  const deadlineBox = document.getElementById("modal-detail-deadline-box");
  const deadlineStatus = document.getElementById("modal-detail-deadline-status");
  if (n.hasDeadline) {
    deadlineBox.classList.remove("hidden");
    document.getElementById("modal-detail-deadline").textContent = `Deadline: ${n.fullDeadlineDate}`;
    if (n.isDeadlineExpired) {
      deadlineStatus.textContent = "Expired";
      deadlineStatus.className = "text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-rose-100 text-rose-700";
    } else {
      deadlineStatus.textContent = "Open";
      deadlineStatus.className = "text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800";
    }
  } else {
    deadlineBox.classList.add("hidden");
  }

  document.getElementById("modal-detail-paragraphs").innerHTML = (n.details || [])
    .map((para) => `<p>${escapeHtml(para)}</p>`)
    .join("");

  // Attached files list
  const attachSection = document.getElementById("modal-attachments-section");
  const attachList = document.getElementById("modal-attachments-list");

  if (n.attachments.length > 0) {
    attachSection.classList.remove("hidden");
    attachList.innerHTML = n.attachments
      .map(
        (file) => `
        <div class="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#F8FAFC] border border-slate-200/90">
          <div class="flex items-center gap-2.5 min-w-0">
            <div class="w-8 h-8 rounded-lg bg-[#133827] text-[#D4AF37] flex items-center justify-center shrink-0 text-xs">
              <i class="fa-regular fa-file-lines"></i>
            </div>
            <div class="min-w-0">
              <p class="text-xs sm:text-sm font-bold text-[#133827] truncate">${escapeHtml(file.name)}</p>
              <p class="text-[11px] text-slate-500">${escapeHtml(file.size || "Attachment")}</p>
            </div>
          </div>

          <div class="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onclick="openFilePreview(${n.id}, '${escapeHtml(file.id)}')"
              class="px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-100 text-[#133827] border border-slate-200 text-xs font-bold cursor-pointer"
            >
              Preview
            </button>
            <button
              type="button"
              onclick="downloadAttachment(${n.id}, '${escapeHtml(file.id)}')"
              aria-label="Download ${escapeHtml(file.name)}"
              class="px-2.5 py-1.5 rounded-lg bg-[#133827] hover:bg-[#0d271b] text-white text-xs font-bold cursor-pointer"
            >
              <i class="fa-solid fa-download text-[#D4AF37] text-[11px]"></i>
            </button>
          </div>
        </div>
      `
      )
      .join("");
  } else {
    attachSection.classList.add("hidden");
    attachList.innerHTML = "";
  }

  document.getElementById("details-modal").classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

function closeDetailsModal() {
  document.getElementById("details-modal").classList.add("hidden");
  if (document.getElementById("file-preview-modal").classList.contains("hidden")) {
    document.body.style.overflow = "";
  }
}

function findAttachment(noticeId, attachmentId) {
  const notice = alumniNotices.find((item) => item.id === noticeId);
  if (!notice || !Array.isArray(notice.attachments)) return null;
  return notice.attachments.find((att) => att.id === attachmentId) || null;
}

function openFilePreview(noticeId, attachmentId) {
  const file = findAttachment(noticeId, attachmentId);
  if (!file) return;

  previewedAttachment = file;
  document.getElementById("file-preview-name").textContent = file.name;

  const previewBody = document.getElementById("file-preview-body");
  if (file.url) {
    previewBody.innerHTML = `
      <iframe
        src="${escapeHtml(file.url)}"
        title="${escapeHtml(file.name)}"
        class="w-full h-72 rounded-lg border border-slate-200 bg-white"
      ></iframe>
    `;
  } else {
    previewBody.innerHTML = `
      <pre class="whitespace-pre-wrap font-sans leading-relaxed text-slate-700 bg-white p-4 rounded-xl border border-slate-200">${escapeHtml(
        file.previewText || "No inline preview available for this file."
      )}</pre>
    `;
  }

  const dlBtn = document.getElementById("file-preview-download-btn");
  dlBtn.onclick = () => downloadAttachment(noticeId, attachmentId);

  document.getElementById("file-preview-modal").classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

function closeFilePreviewModal() {
  document.getElementById("file-preview-modal").classList.add("hidden");
  previewedAttachment = null;
  if (document.getElementById("details-modal").classList.contains("hidden")) {
    document.body.style.overflow = "";
  }
}

function downloadAttachment(noticeId, attachmentId) {
  const file = findAttachment(noticeId, attachmentId);
  if (!file) return;

  if (file.url) {
    const link = document.createElement("a");
    link.href = file.url;
    link.download = file.name;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    document.body.appendChild(link);
    link.click();
    link.remove();
    return;
  }

  const content = file.previewText || file.name;
  const blob = new Blob([content], { type: file.type || "text/plain;charset=utf-8" });
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = file.name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}

window.addEventListener("click", (e) => {
  if (e.target.id === "details-modal") closeDetailsModal();
  if (e.target.id === "file-preview-modal") closeFilePreviewModal();
});

window.addEventListener("resize", () => {
  const mainGroup = document.getElementById("marquee-group-main");
  if (mainGroup) {
    const updatedHeight = mainGroup.getBoundingClientRect().height;
    if (updatedHeight > 0) {
      marqueeGroupHeight = updatedHeight;
      marqueeScrollPos = marqueeScrollPos % marqueeGroupHeight;
    }
  }
});

syncReferenceDateUI();
setupNoticesMarquee();
refreshScrollControlUi();
requestAnimationFrame(animateMarquee);
