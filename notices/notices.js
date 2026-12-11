const STORAGE_KEY = "alumni_notice_board_v1";

const DEFAULT_NOTICES = [
  {
    id: "n-101",
    title: "Annual Alumni Reunion Registration Open",
    publishDate: "2026-11-28",
    category: "Registration",
    archived: false,
    body: "Registration is now open for the Annual Alumni Reunion. Please complete your profile details and confirm your attendance before the seating list is finalized.",
    attachmentName: "reunion-guidelines.txt",
    attachmentText: "Annual Alumni Reunion Guidelines\n1. Bring your alumni ID or registration confirmation.\n2. Reporting time: 9:00 AM."
  },
  {
    id: "n-102",
    title: "Merit & Need-Based Alumni Scholarship Applications",
    publishDate: "2026-11-22",
    category: "Scholarship",
    archived: false,
    body: "Current undergraduate students seeking financial support under the Alumni Scholarship Fund may submit their academic records and application summary.",
    attachmentName: "",
    attachmentText: ""
  },
  {
    id: "n-103",
    title: "Inter-Batch Friendly Football & Cricket Match Schedule",
    publishDate: "2026-11-18",
    category: "Sports & Match",
    archived: false,
    body: "Team captains and alumni participants are requested to review the upcoming weekend match fixtures and report to the campus ground 30 minutes prior.",
    attachmentName: "",
    attachmentText: ""
  },
  {
    id: "n-104",
    title: "General Assembly Minutes & Campus Update",
    publishDate: "2026-11-10",
    category: "General",
    archived: false,
    body: "A summary of recent executive committee decisions and upcoming campus collaboration initiatives has been published for all members.",
    attachmentName: "",
    attachmentText: ""
  },
  {
    id: "n-090",
    title: "Last Year Homecoming & Cultural Evening Notice",
    publishDate: "2025-12-15",
    category: "General",
    archived: true,
    body: "This notice has been moved to the archive for reference purposes.",
    attachmentName: "",
    attachmentText: ""
  }
];

function loadNotices() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_NOTICES));
      return [...DEFAULT_NOTICES];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...DEFAULT_NOTICES];
  } catch {
    return [...DEFAULT_NOTICES];
  }
}

const state = {
  notices: loadNotices(),
  activeTab: "ALL", // "ALL" | "CATEGORY" | "ARCHIVE"
  selectedCategory: "ALL",
  searchQuery: ""
};

const tabAllEl = document.getElementById("tabAll");
const categoryBoxEl = document.getElementById("categoryBox");
const categorySelectEl = document.getElementById("categorySelect");
const tabArchiveEl = document.getElementById("tabArchive");
const searchInputEl = document.getElementById("searchInput");
const noticeListEl = document.getElementById("noticeList");

const modalEl = document.getElementById("noticeModal");
const closeModalBtnEl = document.getElementById("closeModalBtn");
const modalCategoryEl = document.getElementById("modalCategory");
const modalTitleEl = document.getElementById("modalTitle");
const modalDateEl = document.getElementById("modalDate");
const modalBodyEl = document.getElementById("modalBody");
const modalAttachmentEl = document.getElementById("modalAttachment");

function syncTabUI() {
  tabAllEl.classList.toggle("is-active", state.activeTab === "ALL");
  categoryBoxEl.classList.toggle("is-active", state.activeTab === "CATEGORY");
  tabArchiveEl.classList.toggle("is-active", state.activeTab === "ARCHIVE");
}

function getFilteredNotices() {
  const q = state.searchQuery.trim().toLowerCase();

  return state.notices.filter((notice) => {
    const isArchived = Boolean(notice.archived);

    if (state.activeTab === "ARCHIVE") {
      if (!isArchived) return false;
    } else {
      // Active views ("ALL" and "CATEGORY") strictly exclude archived notices
      if (isArchived) return false;
      if (
        state.activeTab === "CATEGORY" &&
        state.selectedCategory !== "ALL" &&
        notice.category !== state.selectedCategory
      ) {
        return false;
      }
    }

    if (!q) return true;

    const haystack = `${notice.title} ${notice.category} ${notice.publishDate} ${notice.body}`.toLowerCase();
    return haystack.includes(q);
  });
}

function renderNotices() {
  syncTabUI();
  const items = getFilteredNotices();
  noticeListEl.innerHTML = "";

  if (items.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "No matching notices found.";
    noticeListEl.appendChild(empty);
    return;
  }

  for (const notice of items) {
    const card = document.createElement("article");
    card.className = `notice-card${notice.archived ? " is-archived" : ""}`;

    const title = document.createElement("h2");
    title.className = "notice-card-title";
    title.textContent = notice.title;

    const meta = document.createElement("div");
    meta.className = "notice-card-meta";

    const dateSpan = document.createElement("span");
    dateSpan.className = "notice-date";
    dateSpan.textContent = `Published: ${notice.publishDate}`;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "read-more-btn";
    btn.textContent = "Read More ->";
    btn.addEventListener("click", () => openModal(notice));

    meta.append(dateSpan, btn);
    card.append(title, meta);
    noticeListEl.appendChild(card);
  }
}

function openModal(notice) {
  modalCategoryEl.textContent = notice.archived ? `${notice.category} · Archived` : notice.category;
  modalTitleEl.textContent = notice.title;
  modalDateEl.textContent = `Publish Date: ${notice.publishDate}`;
  modalBodyEl.textContent = notice.body;

  if (notice.attachmentName && notice.attachmentText) {
    modalAttachmentEl.hidden = false;
    modalAttachmentEl.innerHTML = "";

    const fileLabel = document.createElement("span");
    fileLabel.textContent = `Attachment: ${notice.attachmentName}`;

    const downloadLink = document.createElement("a");
    downloadLink.className = "download-btn";
    downloadLink.textContent = "Download .txt";
    downloadLink.download = notice.attachmentName;
    const blob = new Blob([notice.attachmentText], { type: "text/plain;charset=utf-8" });
    downloadLink.href = URL.createObjectURL(blob);

    modalAttachmentEl.append(fileLabel, downloadLink);
  } else {
    modalAttachmentEl.hidden = true;
    modalAttachmentEl.innerHTML = "";
  }

  modalEl.hidden = false;
}

function closeModal() {
  modalEl.hidden = true;
}

tabAllEl.addEventListener("click", () => {
  state.activeTab = "ALL";
  renderNotices();
});

categoryBoxEl.addEventListener("click", (e) => {
  if (e.target !== categorySelectEl) {
    state.activeTab = "CATEGORY";
    renderNotices();
  }
});

categorySelectEl.addEventListener("change", (e) => {
  state.selectedCategory = e.target.value;
  state.activeTab = "CATEGORY";
  renderNotices();
});

tabArchiveEl.addEventListener("click", () => {
  state.activeTab = "ARCHIVE";
  renderNotices();
});

searchInputEl.addEventListener("input", (e) => {
  state.searchQuery = e.target.value;
  renderNotices();
});

closeModalBtnEl.addEventListener("click", closeModal);

modalEl.addEventListener("click", (e) => {
  if (e.target === modalEl) closeModal();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !modalEl.hidden) closeModal();
});

renderNotices();
