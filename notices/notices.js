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
      { id: "att-101", name: "Reunion_Registration_Guidelines_2026.txt", size: "2.4 KB" },
      { id: "att-102", name: "Batch_Coordinator_Checklist.csv", size: "1.1 KB" }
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
      { id: "att-201", name: "Scholarship_Eligibility_and_Form_Info.txt", size: "3.1 KB" }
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
      { id: "att-301", name: "Match_Fixture_Summary.txt", size: "1.8 KB" }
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
      { id: "att-401", name: "Annual_Activity_Summary_2026.txt", size: "2.0 KB" }
    ]
  }
];

const NOTICE_MONTH_FULL = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

function parseNoticeLocalDate(isoStr) {
  const [y, m, d] = isoStr.split("-").map(Number);
  return new Date(y, m - 1, d, 0, 0, 0, 0);
}

function getNoticeSystemToday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
}

function formatNoticeDisplayDate(isoStr) {
  const dt = parseNoticeLocalDate(isoStr);
  return `${NOTICE_MONTH_FULL[dt.getMonth()]} ${dt.getDate()}, ${dt.getFullYear()}`;
}

function escapeNoticeHtml(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

let noticeRefToday = getNoticeSystemToday();
let isNoticeManuallyPaused = false;
let isNoticePointerPaused = false;
let noticeMarqueeScrollPos = 0;
let noticeMarqueeGroupHeight = 0;
let noticeLastFrameTime = null;
const NOTICE_MARQUEE_SPEED = 22;

function enrichHomeNotice(raw) {
  const pubDate = parseNoticeLocalDate(raw.publishDate);
  const hasDeadline = Boolean(raw.deadline && String(raw.deadline).trim());
  const deadlineDate = hasDeadline ? parseNoticeLocalDate(raw.deadline) : null;
  const isPublishedToday = pubDate.getTime() === noticeRefToday.getTime();
  const isDeadlineExpired = deadlineDate ? deadlineDate.getTime() < noticeRefToday.getTime() : false;

  return {
    ...raw,
    pubDateObj: pubDate,
    hasDeadline,
    isPublishedToday,
    isDeadlineExpired,
    fullDeadlineDate: hasDeadline ? formatNoticeDisplayDate(raw.deadline) : null,
    attachments: Array.isArray(raw.attachments) ? raw.attachments : []
  };
}

function buildHomeNoticeCard(raw) {
  const n = enrichHomeNotice(raw);
  const fileCount = n.attachments.length;

  const todayBadge = n.isPublishedToday
    ? `<span class="home-notice-today-tag">Today</span>`
    : "";

  const deadlineHtml = n.hasDeadline
    ? `<div class="home-notice-deadline ${n.isDeadlineExpired ? "expired" : ""}">🕒 Deadline: ${escapeNoticeHtml(n.fullDeadlineDate)}</div>`
    : "";

  const fileHtml = fileCount > 0
    ? `<span class="home-notice-files">📎 ${fileCount} ${fileCount === 1 ? "file" : "files"}</span>`
    : `<span></span>`;

  return `
    <article class="home-notice-card">
      <div class="home-notice-top">
        <div style="min-width:0;">
          <span class="home-notice-cat">${escapeNoticeHtml(n.category)}</span>
          <h3 class="home-notice-title">${escapeNoticeHtml(n.title)}</h3>
        </div>
        ${todayBadge}
      </div>
      ${deadlineHtml}
      <div class="home-notice-footer">
        ${fileHtml}
        <a href="./notices/index.html" class="home-notice-readmore">Read More →</a>
      </div>
    </article>
  `;
}

function setupHomeNoticesMarquee() {
  const mainGroup = document.getElementById("marquee-group-main");
  const dupGroup = document.getElementById("marquee-group-duplicate");
  const track = document.getElementById("notices-marquee-track");
  const viewport = document.getElementById("notices-marquee-viewport");

  if (!mainGroup || !dupGroup || !track) return;

  const ordered = alumniNotices
    .map(enrichHomeNotice)
    .sort((a, b) => {
      if (a.isPublishedToday !== b.isPublishedToday) {
        return a.isPublishedToday ? -1 : 1;
      }
      return b.pubDateObj - a.pubDateObj;
    });

  if (!ordered.length) {
    if (viewport) viewport.style.height = "auto";
    mainGroup.innerHTML = `<p style="text-align:center; padding:18px; color:#6b7280; font-size:14px;">No notices available at the moment.</p>`;
    dupGroup.innerHTML = "";
    noticeMarqueeGroupHeight = 0;
    return;
  }

  const cardsHtml = ordered.map(buildHomeNoticeCard).join("");
  mainGroup.innerHTML = cardsHtml;
  dupGroup.innerHTML = cardsHtml;

  requestAnimationFrame(() => {
    noticeMarqueeGroupHeight = mainGroup.getBoundingClientRect().height;
    noticeMarqueeScrollPos = 0;
    track.style.transform = "translate3d(0, 0, 0)";
  });
}

function refreshNoticeScrollUi() {
  const dot = document.getElementById("notice-status-dot");
  const text = document.getElementById("notice-status-text");
  const icon = document.getElementById("notice-pause-icon");
  const label = document.getElementById("notice-pause-label");

  if (!dot || !text || !icon || !label) return;

  if (isNoticeManuallyPaused) {
    dot.classList.add("paused");
    text.textContent = "Paused";
    icon.textContent = "▶";
    label.textContent = "Play";
  } else if (isNoticePointerPaused) {
    dot.classList.add("paused");
    text.textContent = "Paused on hover / touch";
    icon.textContent = "⏸";
    label.textContent = "Pause";
  } else {
    dot.classList.remove("paused");
    text.textContent = "Latest notices • Scrolling";
    icon.textContent = "⏸";
    label.textContent = "Pause";
  }
}

function toggleNoticeManualScroll() {
  isNoticeManuallyPaused = !isNoticeManuallyPaused;
  refreshNoticeScrollUi();
}

function setNoticePointerPaused(paused) {
  isNoticePointerPaused = paused;
  refreshNoticeScrollUi();
}

function animateHomeNoticeMarquee(timestamp) {
  const track = document.getElementById("notices-marquee-track");
  if (track && noticeLastFrameTime !== null && !isNoticeManuallyPaused && !isNoticePointerPaused && noticeMarqueeGroupHeight > 0) {
    const deltaSec = Math.min((timestamp - noticeLastFrameTime) / 1000, 0.1);
    noticeMarqueeScrollPos += NOTICE_MARQUEE_SPEED * deltaSec;
    if (noticeMarqueeScrollPos >= noticeMarqueeGroupHeight) {
      noticeMarqueeScrollPos -= noticeMarqueeGroupHeight;
    }
    track.style.transform = `translate3d(0, ${-noticeMarqueeScrollPos}px, 0)`;
  }
  noticeLastFrameTime = timestamp;
  requestAnimationFrame(animateHomeNoticeMarquee);
}

window.addEventListener("resize", () => {
  const mainGroup = document.getElementById("marquee-group-main");
  if (mainGroup) {
    const h = mainGroup.getBoundingClientRect().height;
    if (h > 0) {
      noticeMarqueeGroupHeight = h;
      noticeMarqueeScrollPos = noticeMarqueeScrollPos % noticeMarqueeGroupHeight;
    }
  }
});

setupHomeNoticesMarquee();
refreshNoticeScrollUi();
requestAnimationFrame(animateHomeNoticeMarquee);
(function bindNoticeViewButtons() {
  function showAllNoticesView(e) {
    if (e) e.preventDefault();
    const homeSec = document.getElementById("home-notices-section");
    const allSec = document.getElementById("all-notices-page");
    if (!homeSec || !allSec) return;

    homeSec.classList.add("hidden");
    allSec.classList.remove("hidden");
    if (typeof renderFilteredNotices === "function") {
      renderFilteredNotices();
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function showHomeNoticesView(e) {
    if (e) e.preventDefault();
    const homeSec = document.getElementById("home-notices-section");
    const allSec = document.getElementById("all-notices-page");
    if (!homeSec || !allSec) return;

    allSec.classList.add("hidden");
    homeSec.classList.remove("hidden");
    requestAnimationFrame(() => {
      const mainGroup = document.getElementById("marquee-group-main");
      if (mainGroup && typeof marqueeGroupHeight !== "undefined") {
        marqueeGroupHeight = mainGroup.getBoundingClientRect().height;
      }
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function attachListeners() {
    const viewMoreBtn = document.getElementById("view-more-btn");
    const backHomeBtn = document.getElementById("back-home-btn");

    if (viewMoreBtn) {
      viewMoreBtn.onclick = showAllNoticesView;
    }
    if (backHomeBtn) {
      backHomeBtn.onclick = showHomeNoticesView;
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", attachListeners);
  } else {
    attachListeners();
  }
})();
