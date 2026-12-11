const STORAGE_KEY = "alumni_notices_data_v1";

const INITIAL_NOTICES = [
  {
    id: "n-1",
    title: "Annual Alumni Reunion Registration Open",
    publishDate: "2026-12-05",
    category: "Registration",
    archived: false,
    body: "Registration is now open for the Annual Alumni Reunion. Please complete your profile details and confirm your attendance.",
    file: {
      name: "reunion-registration-form.txt",
      type: "Text Document (.txt)",
      size: "1.2 KB",
      content: "Annual Alumni Reunion Registration\nFull Name:\nBatch / Graduation Year:\nContact Number:\nAttendance Status: Confirmed"
    }
  },
  {
    id: "n-2",
    title: "Alumni Scholarship Fund Application Notice",
    publishDate: "2026-12-01",
    category: "Scholarship",
    archived: false,
    body: "Eligible students may apply for the Alumni Scholarship Fund with supporting academic records and a brief statement of need.",
    file: {
      name: "scholarship-checklist.txt",
      type: "Text Document (.txt)",
      size: "860 B",
      content: "Scholarship Application Checklist\n1. Latest academic transcript copy\n2. Student ID summary\n3. Short financial statement"
    }
  },
  {
    id: "n-3",
    title: "Inter-Batch Football & Cricket Friendly Match",
    publishDate: "2026-11-26",
    category: "Sports & Match",
    archived: false,
    body: "Friendly football and cricket matches between alumni batches will be held on the campus field. Team lists should be submitted to the sports coordinator.",
    file: null
  },
  {
    id: "n-4",
    title: "Executive Committee General Notice",
    publishDate: "2026-11-18",
    category: "General",
    archived: false,
    body: "General announcements regarding member directory updates and upcoming association activities are available for all registered alumni.",
    file: null
  },
  {
    id: "n-5",
    title: "Previous Year Get-Together & Cultural Program",
    publishDate: "2025-12-20",
    category: "General",
    archived: true,
    body: "This notice has been moved to the archive.",
    file: {
      name: "previous-program-summary.txt",
      type: "Text Document (.txt)",
      size: "640 B",
      content: "Previous Year Get-Together Summary\nVenue: Main Auditorium\nStatus: Completed & Archived"
    }
  }
];

function getNotices() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_NOTICES));
      return [...INITIAL_NOTICES];
    }
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [...INITIAL_NOTICES];
  } catch {
    return [...INITIAL_NOTICES];
  }
}

const state = {
  notices: getNotices(),
  tab: "ALL", // "ALL" | "CATEGORY" | "ARCHIVE"
  category: "ALL",
  search: ""
};

let activeBlobUrl = null;

const tabAll = document.getElementById("tabAll");
const categoryBox = document.getElementById("categoryBox");
const categorySelect = document.getElementById("categorySelect");
const tabArchive = document.getElementById("tabArchive");
const searchInput = document.getElementById("searchInput");
const noticeList = document.getElementById("noticeList");

const modal = document.getElementById("noticeModal");
const closeModalBtn = document.getElementById("closeModalBtn");
const modalCategory = document.getElementById("modalCategory");
const modalTitle = document.getElementById("modalTitle");
const modalDate = document.getElementById("modalDate");
const modalBody = document.getElementById("modalBody");
const modalFileBox = document.getElementById("modalFileBox");

function updateTabs() {
  tabAll.classList.toggle("is-active", state.tab === "ALL");
  categoryBox.classList.toggle("is-active", state.tab === "CATEGORY");
  tabArchive.classList.toggle("is-active", state.tab === "ARCHIVE");
}

function getFiltered() {
  const query = state.search.trim().toLowerCase();

  return state.notices.filter((item) => {
    const isArchived = Boolean(item.archived);

    if (state.tab === "ARCHIVE") {
      if (!isArchived) return false;
    } else {
      if (isArchived) return false;
      if (
        state.tab === "CATEGORY" &&
        state.category !== "ALL" &&
        item.category !== state.category
      ) {
        return false;
      }
    }

    if (!query) return true;
    const text = `${item.title} ${item.category} ${item.publishDate} ${item.body}`.toLowerCase();
    return text.includes(query);
  });
}

function renderList() {
  updateTabs();
  const list = getFiltered();
  noticeList.innerHTML = "";

  if (!list.length) {
    const empty = document.createElement("div");
    empty.className = "empty-box";
    empty.textContent = "No notices found.";
    noticeList.appendChild(empty);
    return;
  }

  for (const notice of list) {
    const card = document.createElement("article");
    card.className = `notice-card${notice.archived ? " is-archived" : ""}`;

    const title = document.createElement("h2");
    title.className = "notice-title";
    title.textContent = notice.title;

    const footer = document.createElement("div");
    footer.className = "notice-footer";

    const dateEl = document.createElement("span");
    dateEl.className = "notice-date";
    dateEl.textContent = `Publish Date: ${notice.publishDate}`;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "read-more-btn";
    btn.textContent = "Read More ->";
    btn.addEventListener("click", () => openDetailModal(notice));

    footer.append(dateEl, btn);
    card.append(title, footer);
    noticeList.appendChild(card);
  }
}

function renderFileSection(file) {
  if (activeBlobUrl) {
    URL.revokeObjectURL(activeBlobUrl);
    activeBlobUrl = null;
  }

  modalFileBox.innerHTML = "";

  const metaWrap = document.createElement("div");
  metaWrap.className = "file-meta";

  if (!file || !file.name) {
    const label = document.createElement("span");
    label.className = "file-name";
    label.textContent = "Attached File: None";

    const info = document.createElement("span");
    info.className = "file-info";
    info.textContent = "No file is attached to this notice.";

    metaWrap.append(label, info);
    modalFileBox.appendChild(metaWrap);
    return;
  }

  const label = document.createElement("span");
  label.className = "file-name";
  label.textContent = `Attached File: ${file.name}`;

  const info = document.createElement("span");
  info.className = "file-info";
  info.textContent = `${file.type || "File"} · ${file.size || ""}`.trim();

  const blob = new Blob([file.content || ""], { type: "text/plain;charset=utf-8" });
  activeBlobUrl = URL.createObjectURL(blob);

  const downloadLink = document.createElement("a");
  downloadLink.className = "download-btn";
  downloadLink.href = activeBlobUrl;
  downloadLink.download = file.name;
  downloadLink.textContent = "Download File";

  metaWrap.append(label, info);
  modalFileBox.append(metaWrap, downloadLink);
}

function openDetailModal(notice) {
  modalCategory.textContent = notice.archived
    ? `${notice.category} · Archived`
    : notice.category;
  modalTitle.textContent = notice.title;
  modalDate.textContent = `Publish Date: ${notice.publishDate}`;
  modalBody.textContent = notice.body;

  renderFileSection(notice.file);
  modal.hidden = false;
}

function closeDetailModal() {
  modal.hidden = true;
  if (activeBlobUrl) {
    URL.revokeObjectURL(activeBlobUrl);
    activeBlobUrl = null;
  }
}

tabAll.addEventListener("click", () => {
  state.tab = "ALL";
  renderList();
});

categoryBox.addEventListener("click", (e) => {
  if (e.target !== categorySelect) {
    state.tab = "CATEGORY";
    renderList();
  }
});

categorySelect.addEventListener("change", (e) => {
  state.category = e.target.value;
  state.tab = "CATEGORY";
  renderList();
});

tabArchive.addEventListener("click", () => {
  state.tab = "ARCHIVE";
  renderList();
});

searchInput.addEventListener("input", (e) => {
  state.search = e.target.value;
  renderList();
});

closeModalBtn.addEventListener("click", closeDetailModal);

modal.addEventListener("click", (e) => {
  if (e.target === modal) closeDetailModal();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !modal.hidden) closeDetailModal();
});

renderList();
