/**
 * Optional `deadline` ("YYYY-MM-DD"):
 * - Only notices with `deadline` set show a deadline on the card & inside Details.
 * - Notices without `deadline` (null/omitted) have no deadline line or badge.
 *
 * `archiveAfter` ("YYYY-MM-DD", optional):
 * - Notices whose `archiveAfter` date has passed (or `archived: true`)
 *   appear under the `Archive` tab.
 * - Notices with a passed `deadline` (or `concluded: true`) appear under the `Expired` tab.
 * - `All Notices` always includes every notice (active, archive, and expired).
 */
const noticesData = [
  {
    id: 1,
    publishDate: "2026-12-11",
    title: "Annual Reunion Registration Open",
    category: "Registration",
    deadline: "2026-12-22",
    archiveAfter: "2027-01-05",
    details: [
      "Registration is now open for the upcoming annual reunion.",
      "Submit member and guest details before the deadline to confirm seat and meal allocation."
    ],
    attachments: [
      {
        id: "att-101",
        name: "Registration_Guidelines.txt",
        size: "2.1 KB",
        type: "text/plain",
        previewText:
          "REGISTRATION GUIDELINES\n\n1. Deadline: December 22, 2026\n2. Provide accurate batch and contact details.\n3. Guest entries must be included at registration."
      }
    ]
  },
  {
    id: 2,
    publishDate: "2026-12-11",
    title: "Office Hours & Member Directory Update",
    category: "General",
    details: [
      "The secretariat desk is open Sunday to Thursday from 10:00 AM to 4:00 PM.",
      "Please update your phone number or email if there has been any recent change."
    ],
    attachments: []
  },
  {
    id: 3,
    publishDate: "2026-12-08",
    title: "Merit & Need-Based Scholarship Notice",
    category: "Scholarship",
    deadline: "2027-01-10",
    archiveAfter: "2027-02-15",
    details: [
      "Applications are invited from eligible students for scholarship support.",
      "Attach academic records and complete the application form before the due date."
    ],
    attachments: [
      {
        id: "att-201",
        name: "Scholarship_Checklist.txt",
        size: "1.6 KB",
        type: "text/plain",
        previewText:
          "SCHOLARSHIP CHECKLIST\n\n- Deadline: January 10, 2027\n- Required: Recent academic transcript and ID copy."
      }
    ]
  },
  {
    id: 4,
    publishDate: "2026-12-04",
    title: "Friendly Football & Cricket Match Registration",
    category: "Sports & Match",
    deadline: "2026-12-09",
    archiveAfter: "2026-12-20",
    details: [
      "Player entries for the friendly exhibition matches have closed.",
      "Team captains have been notified of fixture timings and reporting rules."
    ],
    attachments: []
  },
  {
    id: 5,
    publishDate: "2026-10-12",
    title: "Annual Committee Summary Circular",
    category: "General",
    archiveAfter: "2026-11-15",
    details: [
      "Summary report circulated following the annual review session.",
      "Kept in Archive for future reference."
    ],
    attachments: []
  }
];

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

const MARQUEE_SPEED_PX_PER_SEC = 20;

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

function buildWidgetRowHtml(rawNotice) {
  const n = enrichNotice(rawNotice);
  const deadlineHtml = n.hasDeadline
    ? `<span class="text-[10px] font-semibold ${
        n.isDeadlineExpired ? "text-rose-600" : "text-[#9C741E]"
      } shrink-0">Due ${escapeHtml(n.fullDeadlineDate)}</span>`
    : "";

  return `
    <article class="bg-[#F8FAFC] hover:bg-[#FDF6E3]/45 rounded-lg px-3 py-2 border border-slate-200/80 hover:border-[#C89D3C]/60 transition-colors">
      <div class="flex items-center justify-between gap-2">
        <span class="text-[10px] font-bold uppercase tracking-wider text-[#9C741E] truncate">
          ${escapeHtml(n.category)}
        </span>
        ${deadlineHtml}
      </div>
      <div class="mt-0.5 flex items-center justify-between gap-2">
        <h3 class="text-xs sm:text-[13px] font-bold text-[#0F3D2E] truncate">
          ${escapeHtml(n.title)}
        </h3>
        <button
          type="button"
          onclick="openDetailsModal(${n.id})"
          class="text-[11px] font-bold text-[#0F3D2E] hover:text-[#9C741E] shrink-0 cursor-pointer"
        >
          Read →
        </button>
      </div>
    </article>
  `;
}

function buildFullNoticeCardHtml(rawNotice, showStatusBadge = false) {
  const n = enrichNotice(rawNotice);
  const attachmentsCount = n.attachments.length;

  const deadlineRowHtml = n.hasDeadline
    ? `
      <div class="mt-1 flex items-center gap-1.5 text-[11px] ${
        n.isDeadlineExpired ? "text-rose-600 font-semibold" : "text-[#0F3D2E] font-semibold"
      }">
        <i class="fa-regular fa-clock text-[#C89D3C] w-3 text-center shrink-0"></i>
        <span>Deadline: ${escapeHtml(n.fullDeadlineDate)}</span>
      </div>
    `
    : "";

  let statusTagHtml = "";
  if (showStatusBadge) {
    if (n.isExpired) {
      statusTagHtml = `<span class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider shrink-0 bg-rose-50 text-rose-700 border border-rose-200">Expired</span>`;
    } else if (n.isArchived) {
      statusTagHtml = `<span class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider shrink-0 bg-slate-100 text-slate-600 border border-slate-200">Archive</span>`;
    } else if (n.isPublishedToday) {
      statusTagHtml = `<span class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider shrink-0 bg-[#FDF6E3] text-[#0F3D2E] border border-[#E7D49B]">Today</span>`;
    }
  }

  const fileCountLabel = attachmentsCount > 0
    ? `<span class="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
         <i class="fa-solid fa-paperclip text-[#C89D3C] text-[10px]"></i>
         <span>${attachmentsCount} ${attachmentsCount === 1 ? "file" : "files"}</span>
       </span>`
    : `<span></span>`;

  return `
    <article class="bg-white rounded-xl p-3.5 border border-slate-200/90 hover:border-[#C89D3C]/70 transition-colors">
      <div class="flex items-start justify-between gap-2">
        <div class="min-w-0">
          <span class="inline-block text-[10px] font-bold uppercase tracking-wider text-[#9C741E] mb-0.5">
            ${escapeHtml(n.category)}
          </span>
          <h3 class="text-sm font-bold text-[#0F3D2E] leading-snug">
            ${escapeHtml(n.title)}
          </h3>
        </div>
        ${statusTagHtml}
      </div>

      ${deadlineRowHtml}

      <div class="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
        ${fileCountLabel}
        <button
          type="button"
          onclick="openDetailsModal(${n.id})"
          class="group/det ml-auto inline-flex items-center gap-1 text-xs font-bold text-[#0F3D2E] hover:text-[#9C741E] transition-colors cursor-pointer"
        >
          <span>Read More</span>
          <span class="transition-transform duration-150 group-hover/det:translate-x-1">→</span>
        </button>
      </div>
    </article>
  `;
}

function setupNoticesMarquee() {
  const orderedNotices = noticesData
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
    mainGroup.innerHTML = `<p class="py-12 text-center text-xs font-semibold text-slate-500">No notices available</p>`;
    dupGroup.innerHTML = "";
    marqueeGroupHeight = 0;
    marqueeScrollPos = 0;
    track.style.transform = "translate3d(0, 0, 0)";
    return;
  }

  const rowsMarkup = orderedNotices.map((n) => buildWidgetRowHtml(n)).join("");
  mainGroup.innerHTML = rowsMarkup;
  dupGroup.innerHTML = rowsMarkup;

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
    dot.className = "w-1.5 h-1.5 rounded-full bg-slate-400";
    statusText.textContent = "No notices";
    return;
  }

  if (isManuallyPaused) {
    dot.className = "w-1.5 h-1.5 rounded-full bg-amber-500";
    statusText.textContent = "Paused";
    icon.className = "fa-solid fa-play text-[#C89D3C] text-[10px]";
    label.textContent = "Play";
  } else if (isPointerPaused) {
    dot.className = "w-1.5 h-1.5 rounded-full bg-[#C89D3C]";
    statusText.textContent = "Paused";
    icon.className = "fa-solid fa-pause text-[#C89D3C] text-[10px]";
    label.textContent = "Pause";
  } else {
    dot.className = "w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse";
    statusText.textContent = "Today first • Auto scroll";
    icon.className = "fa-solid fa-pause text-[#C89D3C] text-[10px]";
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
    const rightClass = name === "archive" ? "control-right-group " : "";

    if (name === filterName) {
      tabEl.className = `control-tab-btn ${rightClass}px-2.5 py-1.5 rounded-md text-[11px] font-bold transition-all cursor-pointer bg-[#0F3D2E] text-white`;
    } else {
      tabEl.className = `control-tab-btn ${rightClass}px-2.5 py-1.5 rounded-md text-[11px] font-bold transition-all cursor-pointer text-slate-600 hover:text-[#0F3D2E] hover:bg-white`;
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
  const enriched = noticesData.map(enrichNotice);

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
    .map((n) => buildFullNoticeCardHtml(n, activeFilter === "all"))
    .join("");
}

function openDetailsModal(noticeId) {
  const rawNotice = noticesData.find((item) => item.id === noticeId);
  if (!rawNotice) return;

  const n = enrichNotice(rawNotice);

  document.getElementById("modal-detail-category").textContent = n.category;
  document.getElementById("modal-detail-title").textContent = n.title;
  document.getElementById("modal-detail-published").textContent = `Published ${n.fullPublishDate}`;

  const statePill = document.getElementById("modal-detail-state-pill");
  if (n.isExpired) {
    statePill.textContent = "Expired";
    statePill.className = "inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-rose-100 text-rose-700";
    statePill.classList.remove("hidden");
  } else if (n.isArchived) {
    statePill.textContent = "Archive";
    statePill.className = "inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-200 text-slate-700";
    statePill.classList.remove("hidden");
  } else {
    statePill.classList.add("hidden");
  }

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

  const attachSection = document.getElementById("modal-attachments-section");
  const attachList = document.getElementById("modal-attachments-list");

  if (n.attachments.length > 0) {
    attachSection.classList.remove("hidden");
    attachList.innerHTML = n.attachments
      .map(
        (file) => `
        <div class="flex items-center justify-between gap-2.5 p-2.5 rounded-lg bg-slate-50 border border-slate-200/90">
          <div class="flex items-center gap-2 min-w-0">
            <div class="w-7 h-7 rounded-md bg-[#0F3D2E] text-[#E6C36A] flex items-center justify-center shrink-0 text-xs">
              <i class="fa-regular fa-file-lines"></i>
            </div>
            <div class="min-w-0">
              <p class="text-xs font-bold text-[#0F3D2E] truncate">${escapeHtml(file.name)}</p>
              <p class="text-[10px] text-slate-500">${escapeHtml(file.size || "Attachment")}</p>
            </div>
          </div>

          <div class="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onclick="openFilePreview(${n.id}, '${escapeHtml(file.id)}')"
              class="px-2 py-1 rounded bg-white hover:bg-slate-100 text-[#0F3D2E] border border-slate-200 text-[11px] font-bold cursor-pointer"
            >
              Preview
            </button>
            <button
              type="button"
              onclick="downloadAttachment(${n.id}, '${escapeHtml(file.id)}')"
              aria-label="Download ${escapeHtml(file.name)}"
              class="px-2 py-1 rounded bg-[#0F3D2E] hover:bg-[#09291E] text-white text-[11px] font-bold cursor-pointer"
            >
              <i class="fa-solid fa-download text-[#E6C36A] text-[10px]"></i>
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
  const notice = noticesData.find((item) => item.id === noticeId);
  if (!notice || !Array.isArray(notice.attachments)) return null;
  return notice.attachments.find((att) => att.id === attachmentId) || null;
}

function openFilePreview(noticeId, attachmentId) {
  const file = findAttachment(noticeId, attachmentId);
  if (!file) return;

  document.getElementById("file-preview-name").textContent = file.name;

  const previewBody = document.getElementById("file-preview-body");
  if (file.url) {
    previewBody.innerHTML = `
      <iframe
        src="${escapeHtml(file.url)}"
        title="${escapeHtml(file.name)}"
        class="w-full h-64 rounded-lg border border-slate-200 bg-white"
      ></iframe>
    `;
  } else {
    previewBody.innerHTML = `
      <pre class="whitespace-pre-wrap font-sans leading-relaxed text-slate-700 bg-white p-3.5 rounded-lg border border-slate-200">${escapeHtml(
        file.previewText || "No preview available."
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
