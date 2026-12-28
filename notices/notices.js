// notices/notices.js
const GOOGLE_SHEET_NOTICE_URL =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vQLxfk0gJfkptN09LWb-IV88BWccSByDiyuFRNMh2wCFowVY3jb5xLBvYLztuBHzCHXL0ZId4GlJNtJ/pub?gid=2130790439&single=true&output=csv";

const MONTH_NAMES = [
  "JAN", "FEB", "MAR", "APR", "MAY", "JUN",
  "JUL", "AUG", "SEP", "OCT", "NOV", "DEC",
];

const MONTH_MAP = {
  jan: "01", january: "01",
  feb: "02", february: "02",
  mar: "03", march: "03",
  apr: "04", april: "04",
  may: "05",
  jun: "06", june: "06",
  jul: "07", july: "07",
  aug: "08", august: "08",
  sep: "09", sept: "09", september: "09",
  oct: "10", october: "10",
  nov: "11", november: "11",
  dec: "12", december: "12",
};

let activeNotices = [];
let modalEventsInitialized = false;
let noticeScrollRafId = null;
let noticeScrollIntervalId = null;
let noticeTickerPaused = false;
let noticeTickerHoverPaused = false;

function normalizeKey(key) {
  return String(key || "")
    .replace(/^\uFEFF/, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function getField(item, candidates) {
  for (const cand of candidates) {
    const target = normalizeKey(cand);
    if (Object.prototype.hasOwnProperty.call(item, target)) {
      const val = String(item[target] ?? "").trim();
      if (val !== "") return val;
    }
  }
  return "";
}

function normalizeStatus(raw) {
  const s = String(raw || "").trim().toLowerCase();
  if (["archive", "archived", "আর্কাইভ"].includes(s)) return "archive";
  if (["unpublished", "draft", "hidden", "আনপাবলিশড"].includes(s)) return "unpublished";
  if (["published", "publish", "active", "পাবলিশড"].includes(s)) return "published";
  return s || "published";
}

function isNoneButtonLabel(label) {
  const clean = String(label || "").trim().toLowerCase();
  return !clean || ["none", "n/a", "na", "null", "blank", "নান"].includes(clean);
}

function normalizeNoticeDate(raw) {
  const s = String(raw || "").trim();
  if (!s) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;

  const named = s.match(/^(\d{1,2})[-\/\s]([A-Za-z]+)[-\/\s](\d{2,4})$/);
  if (named) {
    const day = named[1].padStart(2, "0");
    const month = MONTH_MAP[named[2].toLowerCase()];
    const year = named[3].length === 2 ? `20${named[3]}` : named[3];
    if (month) return `${year}-${month}-${day}`;
  }

  const dmy = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (dmy) {
    return `${dmy[3]}-${dmy[2].padStart(2, "0")}-${dmy[1].padStart(2, "0")}`;
  }

  const parsed = new Date(s);
  if (!Number.isNaN(parsed.getTime())) {
    const y = parsed.getFullYear();
    const m = String(parsed.getMonth() + 1).padStart(2, "0");
    const d = String(parsed.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  return s;
}

function parseDateParts(isoDate) {
  const normalized = normalizeNoticeDate(isoDate);
  const match = normalized.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return { day: "--", month: "---" };
  const monthIdx = Math.max(0, Math.min(11, Number(match[2]) - 1));
  return { day: match[3], month: MONTH_NAMES[monthIdx] };
}

function compareNoticesLatestFirst(a, b) {
  const dateA = normalizeNoticeDate(a.publishedDate);
  const dateB = normalizeNoticeDate(b.publishedDate);
  const validA = /^\d{4}-\d{2}-\d{2}$/.test(dateA);
  const validB = /^\d{4}-\d{2}-\d{2}$/.test(dateB);

  if (validA && validB && dateA !== dateB) {
    return dateB.localeCompare(dateA);
  }
  if (validA !== validB) return validB ? 1 : -1;

  const numA = Number(String(a.id || "").replace(/\D+/g, "")) || 0;
  const numB = Number(String(b.id || "").replace(/\D+/g, "")) || 0;
  return numB - numA;
}

function escapeHtml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function normalizeNoticeUrl(raw) {
  const s = String(raw || "").trim();
  if (!s) return "";
  if (/^(javascript|data|vbscript|file):/i.test(s)) return "";
  if (/^(https?:\/\/|\/\/|mailto:|tel:)/i.test(s)) {
    return s.startsWith("//") ? `https:${s}` : s;
  }
  if (/^[.\/]/.test(s)) return s;
  return `https://${s}`;
}

function isExternalUrl(url) {
  return /^(https?:\/\/|\/\/)/i.test(url);
}

function isDownloadButtonLabel(label) {
  const clean = String(label || "").trim().toLowerCase();
  return clean === "download" || clean === "ডাউনলোড";
}

function isChoiceButtonLabel(label) {
  const clean = String(label || "").trim().toLowerCase();
  return ["apply", "register", "application", "এপ্লাই", "রেজিস্টার", "অ্যাপ্লিকেশন"].includes(clean);
}

function isNoticeImageUrl(url) {
  const clean = String(url || "").split("?")[0].split("#")[0].trim();
  if (/\.(jpe?g|png|gif|webp|avif)$/i.test(clean)) return true;
  return /res\.cloudinary\.com\/.+\/image\/upload\//i.test(clean);
}

function parseMultiRoleLinks(rawFileUrl) {
  return String(rawFileUrl || "")
    .split(/\r?\n|\|/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, idx) => {
      const match = line.match(
        /^([^:\r\n]+?)\s*(?:-|:|–|—)\s*((?:https?:\/\/|www\.)?\S+)$/i
      );
      if (match) {
        const url = normalizeNoticeUrl(match[2].trim());
        return url ? { label: match[1].trim(), url } : null;
      }
      const url = normalizeNoticeUrl(line);
      return url ? { label: `Option ${idx + 1}`, url } : null;
    })
    .filter(Boolean);
}

function parseCSV(text) {
  const cleanText = String(text || "").replace(/^\uFEFF/, "");
  const rows = [];
  let currentRow = [];
  let currentCell = "";
  let insideQuotes = false;

  for (let i = 0; i < cleanText.length; i++) {
    const char = cleanText[i];
    const nextChar = cleanText[i + 1];

    if (char === '"') {
      if (insideQuotes && nextChar === '"') {
        currentCell += '"';
        i++;
      } else {
        insideQuotes = !insideQuotes;
      }
    } else if (char === "," && !insideQuotes) {
      currentRow.push(currentCell.trim());
      currentCell = "";
    } else if ((char === "\n" || char === "\r") && !insideQuotes) {
      if (char === "\r" && nextChar === "\n") i++;
      currentRow.push(currentCell.trim());
      if (currentRow.some((cell) => cell !== "")) rows.push(currentRow);
      currentRow = [];
      currentCell = "";
    } else {
      currentCell += char;
    }
  }

  if (currentCell || currentRow.length > 0) {
    currentRow.push(currentCell.trim());
    if (currentRow.some((cell) => cell !== "")) rows.push(currentRow);
  }

  if (rows.length < 2) return [];
  const headers = rows[0].map(normalizeKey);

  return rows.slice(1).map((row) => {
    const obj = {};
    headers.forEach((h, idx) => {
      if (h) obj[h] = (row[idx] ?? "").trim();
    });
    return obj;
  });
}

function buildFetchUrl(url) {
  return `${url}${url.includes("?") ? "&" : "?"}_t=${Date.now()}`;
}

function buildActionButtonHTML(notice, primary = false) {
  const label = String(notice.buttonLabel || "").trim();
  if (isNoneButtonLabel(label)) {
    return primary ? "" : `<span></span>`;
  }

  const links = parseMultiRoleLinks(notice.fileUrl);
  const cls = primary ? "notice-btn notice-btn-primary" : "notice-btn notice-btn-ghost";

  if (!links.length) {
    return primary ? "" : `<span></span>`;
  }

  if (links.length > 1 || isChoiceButtonLabel(label)) {
    return `<button type="button" class="${cls}" data-open-choices="${escapeHtml(notice.id)}">${escapeHtml(label)}</button>`;
  }

  const safeUrl = links[0].url;
  const isDownload = isDownloadButtonLabel(label);
  const external = isExternalUrl(safeUrl);
  const attrs = isDownload && !external
    ? `download="${escapeHtml(notice.fileName || "notice-file")}"`
    : `target="_blank" rel="noopener noreferrer"`;

  return `<a class="${cls}" href="${escapeHtml(safeUrl)}" ${attrs}>${escapeHtml(label)}</a>`;
}

function buildModalImagePreviewHTML(notice) {
  const links = parseMultiRoleLinks(notice.fileUrl);
  const imageLinks = links.filter((item) => isNoticeImageUrl(item.url));
  if (!imageLinks.length) return "";

  return `
    <div class="notice-modal-preview">
      ${imageLinks
        .map(
          (img) => `
            <img
              src="${escapeHtml(img.url)}"
              alt="${escapeHtml(notice.title || img.label || "Notice image")}"
              class="notice-modal-image"
              loading="lazy"
            />
          `
        )
        .join("")}
    </div>
  `;
}

function buildModalActionsHTML(notice, forceChoices = false) {
  const label = String(notice.buttonLabel || "").trim();
  if (isNoneButtonLabel(label)) return "";

  const links = parseMultiRoleLinks(notice.fileUrl);
  if (links.length > 1 || (forceChoices && links.length > 0)) {
    return `
      <div class="notice-role-choices" role="group" aria-label="Registration links">
        ${links
          .map(
            (item) => `
              <a
                class="notice-btn notice-btn-primary"
                href="${escapeHtml(item.url)}"
                target="_blank"
                rel="noopener noreferrer"
              >${escapeHtml(item.label)}</a>
            `
          )
          .join("")}
      </div>
    `;
  }

  return buildActionButtonHTML(notice, true);
}

function createNoticeCard(notice, isHome = false) {
  const actionBtn = buildActionButtonHTML(notice, false);
  const { day, month } = parseDateParts(notice.publishedDate);

  return `
    <article class="notice-card ${isHome ? "event-card notice-home-card" : ""}" data-notice-id="${escapeHtml(notice.id)}">
      ${
        isHome
          ? `<div class="date-box">
               <span class="date-day">${escapeHtml(day)}</span>
               <span class="date-month">${escapeHtml(month)}</span>
             </div>`
          : ""
      }
      <div class="notice-card-content">
        <h3 class="notice-card-title">${escapeHtml(notice.title)}</h3>
        <p class="notice-published-text">Notice Published: ${escapeHtml(notice.publishedDate || "—")}</p>
        <div class="notice-card-actions">
          ${actionBtn}
          <button type="button" class="notice-btn notice-btn-primary" data-read-more="${escapeHtml(notice.id)}">Read More</button>
        </div>
      </div>
    </article>
  `;
}

function setModalVisibility(modal, visible) {
  if (!modal) return;
  modal.hidden = !visible;
  modal.classList.toggle("hidden", !visible);
  modal.classList.toggle("open", visible);
  modal.setAttribute("aria-hidden", String(!visible));
}

function openNoticeModal(noticeId, forceChoices = false) {
  const modal = document.getElementById("noticeModal");
  if (!modal) return;

  const item = activeNotices.find((n) => String(n.id) === String(noticeId));
  if (!item) return;

  const titleEl = document.getElementById("modalNoticeTitle");
  const pubEl = document.getElementById("modalNoticePublished");
  const bodyEl = document.getElementById("modalNoticeBody");
  const actionsEl = document.getElementById("modalNoticeActions");

  if (titleEl) titleEl.textContent = item.title;
  if (pubEl) pubEl.textContent = `Notice Published: ${item.publishedDate || "—"}`;
  if (bodyEl) {
    const summaryText = item.summary || "No additional details available.";
    bodyEl.innerHTML = `
      <p class="notice-modal-summary">${escapeHtml(summaryText)}</p>
      ${buildModalImagePreviewHTML(item)}
    `;
  }
  if (actionsEl) {
    actionsEl.innerHTML = buildModalActionsHTML(item, forceChoices);
  }

  setModalVisibility(modal, true);
}

function initModalEvents() {
  if (modalEventsInitialized) return;
  modalEventsInitialized = true;

  const modal = document.getElementById("noticeModal");
  const closeBtn = document.getElementById("closeNoticeModalBtn");

  document.addEventListener("click", (event) => {
    const choiceBtn = event.target.closest("[data-open-choices]");
    if (choiceBtn) {
      openNoticeModal(choiceBtn.getAttribute("data-open-choices"), true);
      return;
    }

    const readBtn = event.target.closest("[data-read-more]");
    if (readBtn) {
      openNoticeModal(readBtn.getAttribute("data-read-more"), false);
    }
  });

  if (closeBtn && modal) {
    closeBtn.addEventListener("click", () => setModalVisibility(modal, false));

    modal.addEventListener("click", (event) => {
      if (event.target === modal) {
        setModalVisibility(modal, false);
      }
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal && !modal.hidden) {
      setModalVisibility(modal, false);
    }
  });
}

function resolveHomeNoticeTarget() {
  if (document.getElementById("allNoticesList")) return null;

  const trackEl =
    document.getElementById("home-notices-track") ||
    document.getElementById("homeNoticeTrack") ||
    document.querySelector("[data-notices-track]");
  if (trackEl) {
    const viewportEl =
      trackEl.closest(".notice-ticker-viewport, .marquee-viewport") || trackEl.parentElement;
    return { viewportEl, trackEl };
  }

  const boxEl =
    document.getElementById("homeNoticeTicker") ||
    document.getElementById("home-notices-list") ||
    document.querySelector("[data-notices-home], .home-notices-list, .notices-ticker, .notice-board-list");
  if (boxEl) {
    return { viewportEl: boxEl, trackEl: null };
  }

  const noticeSection = [...document.querySelectorAll("section, div")].find((el) => {
    if (el.id === "allNoticesList" || el.querySelector("#allNoticesList")) return false;
    const text = (el.querySelector("h1, h2, h3")?.textContent || "").toLowerCase();
    return text.includes("notice") || text.includes("নোটিশ");
  });

  if (noticeSection) {
    const host =
      noticeSection.querySelector(".notice-board-body, .notices-body, .ticker-viewport, .marquee-viewport") ||
      noticeSection;
    return { viewportEl: host, trackEl: null };
  }

  return null;
}

function startNoticeScrollLoop(track, shouldLoop) {
  if (noticeScrollRafId) {
    cancelAnimationFrame(noticeScrollRafId);
    noticeScrollRafId = null;
  }
  if (noticeScrollIntervalId) {
    clearInterval(noticeScrollIntervalId);
    noticeScrollIntervalId = null;
  }

  track.style.transform = "translate3d(0, 0, 0)";
  if (!shouldLoop) return;

  let offset = 0;
  let lastTick = performance.now();
  const speedPxPerSec = 32;

  function applyStep(now) {
    const dt = Math.min(0.1, (now - lastTick) / 1000);
    lastTick = now;
    const cycleHeight = track.scrollHeight / 3;
    if (!noticeTickerPaused && !noticeTickerHoverPaused && cycleHeight > 10) {
      offset += speedPxPerSec * dt;
      if (offset >= cycleHeight) offset -= cycleHeight;
      track.style.transform = `translate3d(0, -${offset.toFixed(2)}px, 0)`;
    }
  }

  function rafLoop(now) {
    applyStep(now);
    noticeScrollRafId = requestAnimationFrame(rafLoop);
  }

  noticeScrollRafId = requestAnimationFrame(rafLoop);

  noticeScrollIntervalId = setInterval(() => {
    const now = performance.now();
    if (now - lastTick > 120) {
      applyStep(now);
    }
  }, 50);
}

function initHomeTicker() {
  const target = resolveHomeNoticeTarget();
  if (!target) return;

  const homeNotices = activeNotices.filter((n) => n.status === "published");

  const countLabel =
    document.getElementById("notices-count-label") ||
    document.getElementById("noticeCountLabel");
  if (countLabel) {
    countLabel.textContent = `Notices (${homeNotices.length})`;
  }

  const viewport = target.viewportEl;
  viewport.style.overflow = "hidden";
  viewport.style.height = "270px";
  viewport.style.maxHeight = "270px";

  if (!homeNotices.length) {
    const emptyHTML = `<p class="notice-published-text" style="padding:12px;">No notices available.</p>`;
    if (target.trackEl) {
      target.trackEl.style.transform = "translate3d(0, 0, 0)";
      target.trackEl.innerHTML = emptyHTML;
    } else {
      viewport.innerHTML = emptyHTML;
    }
    startNoticeScrollLoop(viewport, false);
    return;
  }

  const cardsHTML = homeNotices.map((n) => createNoticeCard(n, true)).join("");
  let track = target.trackEl;

  if (track) {
    track.innerHTML = cardsHTML;
  } else {
    viewport.innerHTML = `<div class="notice-ticker-track">${cardsHTML}</div>`;
    track = viewport.querySelector(".notice-ticker-track");
  }

  const shouldLoop = homeNotices.length > 1 || track.scrollHeight > viewport.clientHeight;
  if (shouldLoop) {
    track.innerHTML = cardsHTML + cardsHTML + cardsHTML;
  }

  const toggleBtn =
    document.getElementById("toggleTickerBtn") ||
    document.getElementById("toggle-notice-scroll-btn");
  if (toggleBtn && !toggleBtn.dataset.bound) {
    toggleBtn.dataset.bound = "true";
    toggleBtn.addEventListener("click", () => {
      noticeTickerPaused = !noticeTickerPaused;
      toggleBtn.textContent = noticeTickerPaused ? "▶ Resume" : "⏸ Pause";
    });
  }

  if (!viewport.dataset.hoverBound) {
    viewport.dataset.hoverBound = "true";
    viewport.addEventListener("mouseenter", () => (noticeTickerHoverPaused = true));
    viewport.addEventListener("mouseleave", () => (noticeTickerHoverPaused = false));
    viewport.addEventListener("touchstart", () => (noticeTickerHoverPaused = true), { passive: true });
    viewport.addEventListener("touchend", () => (noticeTickerHoverPaused = false));
  }

  startNoticeScrollLoop(track, shouldLoop);
}

function populateArchiveFilters(categoryEl, archiveEl, archivePool) {
  if (categoryEl) {
    const existing = new Set(
      [...categoryEl.options].map((opt) => opt.value.toLowerCase())
    );
    archivePool.forEach((n) => {
      if (n.category && !existing.has(n.category.toLowerCase())) {
        const opt = document.createElement("option");
        opt.value = n.category;
        opt.textContent = n.category;
        categoryEl.appendChild(opt);
        existing.add(n.category.toLowerCase());
      }
    });
  }

  if (archiveEl) {
    const currentVal = archiveEl.value || "all";
    archiveEl.innerHTML = `<option value="all">Archive: All Dates</option>`;
    const months = [
      ...new Set(
        archivePool
          .map((n) => String(n.publishedDate || "").slice(0, 7))
          .filter((ym) => /^\d{4}-\d{2}$/.test(ym))
      )
    ].sort((a, b) => b.localeCompare(a));

    months.forEach((ym) => {
      const opt = document.createElement("option");
      opt.value = ym;
      opt.textContent = `Archive: ${ym}`;
      archiveEl.appendChild(opt);
    });
    archiveEl.value = months.includes(currentVal) ? currentVal : "all";
  }
}

function initArchivePage() {
  const listEl = document.getElementById("allNoticesList");
  const categoryEl = document.getElementById("categoryFilter");
  const archiveEl = document.getElementById("archiveFilter");
  const searchForm = document.getElementById("noticeSearchForm");
  const searchInput = document.getElementById("noticeSearchInput");
  const resetBtn = document.getElementById("resetNoticeFiltersBtn");
  const countBadge = document.getElementById("noticeCountBadge");

  if (!listEl) return;

  const archivePool = activeNotices.filter(
    (n) => n.status === "published" || n.status === "archive"
  );

  populateArchiveFilters(categoryEl, archiveEl, archivePool);

  function renderFiltered() {
    const cat = categoryEl ? categoryEl.value.toLowerCase() : "all";
    const arch = archiveEl ? archiveEl.value : "all";
    const query = (searchInput ? searchInput.value : "").trim().toLowerCase();

    const filtered = archivePool.filter((n) => {
      const matchesCat = cat === "all" || String(n.category || "").toLowerCase() === cat;
      const matchesArch = arch === "all" || String(n.publishedDate || "").startsWith(arch);
      const haystack = `${n.title} ${n.summary} ${n.category} ${n.publishedDate}`.toLowerCase();
      const matchesQuery = !query || haystack.includes(query);
      return matchesCat && matchesArch && matchesQuery;
    });

    if (countBadge) {
      countBadge.textContent = `${filtered.length} ${filtered.length === 1 ? "Notice" : "Notices"}`;
    }

    listEl.innerHTML = filtered.length
      ? filtered.map((n) => createNoticeCard(n, false)).join("")
      : `<p class="notice-published-text">No matching notices found.</p>`;
  }

  if (categoryEl && !categoryEl.dataset.bound) {
    categoryEl.dataset.bound = "true";
    categoryEl.addEventListener("change", renderFiltered);
  }
  if (archiveEl && !archiveEl.dataset.bound) {
    archiveEl.dataset.bound = "true";
    archiveEl.addEventListener("change", renderFiltered);
  }
  if (searchInput && !searchInput.dataset.bound) {
    searchInput.dataset.bound = "true";
    searchInput.addEventListener("input", renderFiltered);
  }

  if (searchForm && !searchForm.dataset.bound) {
    searchForm.dataset.bound = "true";
    searchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      renderFiltered();
    });
  }

  if (resetBtn && !resetBtn.dataset.bound) {
    resetBtn.dataset.bound = "true";
    resetBtn.addEventListener("click", () => {
      if (categoryEl) categoryEl.value = "all";
      if (archiveEl) archiveEl.value = "all";
      if (searchInput) searchInput.value = "";
      renderFiltered();
    });
  }

  renderFiltered();
}

async function loadNotices() {
  activeNotices = [];
  if (!GOOGLE_SHEET_NOTICE_URL) return;

  try {
    const res = await fetch(buildFetchUrl(GOOGLE_SHEET_NOTICE_URL), { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const csvText = await res.text();
    const rows = parseCSV(csvText);

    activeNotices = rows
      .map((row, idx) => ({
        id: getField(row, ["id", "notice id"]) || `n-${idx + 1}`,
        title: getField(row, ["title", "notice title", "subject"]),
        publishedDate: normalizeNoticeDate(
          getField(row, ["date", "published date", "published_date", "event date", "event_date"])
        ),
        category: getField(row, ["category", "type"]) || "General",
        buttonLabel: getField(row, ["button", "button label", "button text", "action", "cta"]),
        fileUrl: getField(row, ["file url", "file_url", "url", "attachment", "link"]),
        fileName: getField(row, ["file name", "file_name", "filename"]) || "notice-file",
        summary: getField(row, ["summary", "description", "details"]),
        status: normalizeStatus(getField(row, ["status"])),
      }))
      .filter((n) => n.title && n.status !== "unpublished")
      .sort(compareNoticesLatestFirst);

    console.info("[notices.js] Loaded notices:", activeNotices.length);
  } catch (err) {
    console.error("[notices.js] Load error:", err);
    activeNotices = [];
  }
}

async function bootNotices() {
  initModalEvents();
  await loadNotices();
  initHomeTicker();

  const box = document.getElementById("homeNoticeTicker");
  if (box && !box.querySelector(".notice-card")) {
    setTimeout(() => {
      initHomeTicker();
      if (!box.querySelector(".notice-card")) {
        const rows = activeNotices.filter((n) => n.status !== "unpublished");
        if (rows.length) {
          const cards = rows.map((n) => createNoticeCard(n, true)).join("");
          box.style.overflow = "hidden";
          box.style.height = "270px";
          box.innerHTML = `<div class="notice-ticker-track">${rows.length > 1 ? cards + cards + cards : cards}</div>`;
          const track = box.querySelector(".notice-ticker-track");
          if (track) startNoticeScrollLoop(track, rows.length > 1);
        } else {
          box.innerHTML = `<p class="notice-published-text" style="padding:12px;">No notices found (check Sheet status/headers).</p>`;
        }
      }
    }, 300);
  }

  initArchivePage();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootNotices);
} else {
  bootNotices();
}
