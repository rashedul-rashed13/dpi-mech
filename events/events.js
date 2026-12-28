// events.js (Complete Updated Version: Third-Party URL Fix + AM/PM Time + YES/NO Join + Fallback)
const EVENTS_CSV_URL =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vQLxfk0gJfkptN09LWb-IV88BWccSByDiyuFRNMh2wCFowVY3jb5xLBvYLztuBHzCHXL0ZId4GlJNtJ/pub?gid=0&single=true&output=csv";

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

let allEvents = [];
let activeFilter = "all"; // "all" | "upcoming" | "previous"
let isScrollPaused = false;
let scrollAnimationId = null;
let currentSelectedEvent = null;

function normalizeKey(key) {
  return String(key || "")
    .replace(/^\uFEFF/, "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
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

function normalizeJoinUrl(raw) {
  const s = String(raw || "").trim();
  if (!s) return "";

  if (/^(javascript|data|vbscript|file):/i.test(s)) return "";

  if (/^(https?:\/\/|\/\/|mailto:|tel:)/i.test(s)) {
    return s.startsWith("//") ? `https:${s}` : s;
  }

  if (/^[.\/]/.test(s)) return s;

  return `https://${s}`;
}

function getVenueLabel(eventType) {
  const t = String(eventType || "").trim().toLowerCase();
  if (t === "online") return "Platform";
  if (t === "offline") return "Venue";
  return "Location";
}

function formatTime12Hour(rawTime) {
  const s = String(rawTime || "").trim();
  if (!s) return "";

  const match = s.match(/^(\d{1,2})\s*:\s*(\d{2})(?:\s*:\s*\d{2})?(?:\s*(AM|PM))?$/i);
  if (!match) return s;

  let hour = Number(match[1]);
  const minute = match[2];
  const explicitPeriod = match[3]?.toUpperCase();

  if (explicitPeriod) {
    return `${hour}:${minute} ${explicitPeriod}`;
  }

  if (hour < 0 || hour > 23) return s;

  const period = hour >= 12 ? "PM" : "AM";
  hour = hour % 12;
  if (hour === 0) hour = 12;

  return `${hour}:${minute} ${period}`;
}

function normalizeDateISO(raw) {
  const s = String(raw || "").trim();
  if (!s) return "";

  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;

  // 26 - Dec - 2026 / 26 Dec 2026 / 26-Dec-2026
  const named = s.match(/^(\d{1,2})\s*[-\/\s]\s*([A-Za-z]+)\s*[-\/\s]\s*(\d{4})$/);
  if (named) {
    const day = named[1].padStart(2, "0");
    const month = MONTH_MAP[named[2].toLowerCase()];
    if (month) return `${named[3]}-${month}-${day}`;
  }

  // DD/MM/YYYY or DD-MM-YYYY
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
  const normalized = normalizeDateISO(isoDate);
  const match = normalized.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return { day: "--", month: "---" };
  const monthIndex = Math.max(0, Math.min(11, Number(match[2]) - 1));
  return {
    day: match[3],
    month: MONTH_NAMES[monthIndex],
  };
}

function formatDisplayDate(isoDate) {
  const normalized = normalizeDateISO(isoDate);
  const match = normalized.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return isoDate || "";
  const monthIndex = Math.max(0, Math.min(11, Number(match[2]) - 1));
  const monthTitle =
    MONTH_NAMES[monthIndex][0] + MONTH_NAMES[monthIndex].slice(1).toLowerCase();
  return `${match[3]} - ${monthTitle} - ${match[1]}`;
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

function getTodayISO() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function buildFetchUrl(url) {
  return `${url}${url.includes("?") ? "&" : "?"}_t=${Date.now()}`;
}

function escapeHTML(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getEventStatus(ev, today) {
  if (ev.status === "upcoming" || ev.status === "past" || ev.status === "previous") {
    return ev.status === "previous" ? "past" : ev.status;
  }
  return ev.eventDate >= today ? "upcoming" : "past";
}

function buildEventCardHTML(ev, index, today, isListView = false) {
  const { day, month } = parseDateParts(ev.eventDate);
  const status = getEventStatus(ev, today);
  const displayDate = formatDisplayDate(ev.eventDate);
  const formattedTime = formatTime12Hour(ev.time);
  const venueLabel = getVenueLabel(ev.eventType);
  const metaText = [
    displayDate,
    formattedTime ? `🕒 ${formattedTime}` : "",
    ev.location ? `${venueLabel}: ${ev.location}` : "",
  ]
    .filter(Boolean)
    .join(" • ");

  const showJoinButton = status === "upcoming" && ev.joinEnabled && Boolean(ev.joinUrl);

  return `
    <article class="event-card" data-event-index="${index}">
      <div class="date-box">
        <span class="date-day">${escapeHTML(day)}</span>
        <span class="date-month">${escapeHTML(month)}</span>
      </div>
      <div class="event-content">
        <div class="event-title-row">
          <h3 class="event-title">${escapeHTML(ev.title)}</h3>
          ${ev.category ? `<span class="category-tag">${escapeHTML(ev.category)}</span>` : ""}
        </div>
        <div class="event-meta">
          <span>${escapeHTML(metaText)}</span>
          ${isListView && ev.description ? `<span>${escapeHTML(ev.description)}</span>` : ""}
        </div>
        <div class="event-actions">
          <div class="event-actions-left">
            ${
              showJoinButton
                ? `<a href="${escapeHTML(ev.joinUrl)}" target="_blank" rel="noopener noreferrer" class="join-btn" style="text-decoration:none;display:inline-flex;align-items:center;">Join Event</a>`
                : ""
            }
          </div>
          <button type="button" class="details-link-btn" data-action="details" data-index="${index}">Details →</button>
        </div>
      </div>
    </article>
  `;
}

function renderHomeMarquee() {
  const track = document.getElementById("home-events-track");
  const countLabel = document.getElementById("upcoming-count-label");
  if (!track) return;

  const today = getTodayISO();
  const upcoming = allEvents.filter((ev) => getEventStatus(ev, today) === "upcoming");
  const isFallbackToAll = upcoming.length === 0 && allEvents.length > 0;
  const itemsToScroll = isFallbackToAll ? allEvents : upcoming;

  if (countLabel) {
    countLabel.textContent = isFallbackToAll
      ? `All Events (${itemsToScroll.length})`
      : `Upcoming Events (${itemsToScroll.length})`;
  }

  if (itemsToScroll.length === 0) {
    track.dataset.loop = "false";
    track.style.transform = "translate3d(0, 0, 0)";
    track.innerHTML = `<div class="empty-state">No upcoming events right now.</div>`;
    return;
  }

  const cardsHTML = itemsToScroll
    .map((ev) => buildEventCardHTML(ev, allEvents.indexOf(ev), today, false))
    .join("");

  track.dataset.loop = itemsToScroll.length > 1 ? "true" : "false";
  track.innerHTML = itemsToScroll.length > 1 ? cardsHTML + cardsHTML : cardsHTML;
  startVerticalMarquee();
}

function startVerticalMarquee() {
  const viewport = document.getElementById("home-marquee-viewport");
  const track = document.getElementById("home-events-track");
  if (!viewport || !track) return;

  if (scrollAnimationId) cancelAnimationFrame(scrollAnimationId);

  const shouldLoop = track.dataset.loop === "true";
  if (!shouldLoop) {
    track.style.transform = "translate3d(0, 0, 0)";
    return;
  }

  let offset = 0;
  const speed = 0.45;
  let isHoverPaused = false;

  viewport.onmouseenter = () => { isHoverPaused = true; };
  viewport.onmouseleave = () => { isHoverPaused = false; };
  viewport.ontouchstart = () => { isHoverPaused = true; };
  viewport.ontouchend = () => { isHoverPaused = false; };

  const tick = () => {
    const halfHeight = track.scrollHeight / 2;
    if (!isScrollPaused && !isHoverPaused && halfHeight > 0) {
      offset += speed;
      if (offset >= halfHeight) {
        offset = 0;
      }
      track.style.transform = `translate3d(0, -${offset}px, 0)`;
    }
    scrollAnimationId = requestAnimationFrame(tick);
  };

  track.style.transform = "translate3d(0, 0, 0)";
  scrollAnimationId = requestAnimationFrame(tick);
}

function renderAllEventsList() {
  const listEl = document.getElementById("all-events-list");
  const searchInput = document.getElementById("event-search-input");
  const clearBtn = document.getElementById("clear-search-btn");
  const categorySelect = document.getElementById("category-filter");
  if (!listEl) return;

  const query = (searchInput?.value || "").toLowerCase().trim();
  const category = (categorySelect?.value || "all").toLowerCase();
  const today = getTodayISO();

  if (clearBtn) {
    clearBtn.classList.toggle("hidden", query.length === 0);
  }

  const filtered = allEvents.filter((ev) => {
    const status = getEventStatus(ev, today);
    const matchesTab =
      activeFilter === "all" ||
      (activeFilter === "upcoming" && status === "upcoming") ||
      (activeFilter === "previous" && status === "past");

    const matchesCategory = category === "all" || ev.category.toLowerCase() === category;

    const matchesSearch =
      !query ||
      ev.title.toLowerCase().includes(query) ||
      ev.category.toLowerCase().includes(query) ||
      ev.eventType.toLowerCase().includes(query) ||
      ev.location.toLowerCase().includes(query) ||
      ev.description.toLowerCase().includes(query) ||
      ev.eventDate.toLowerCase().includes(query) ||
      formatDisplayDate(ev.eventDate).toLowerCase().includes(query);

    return matchesTab && matchesCategory && matchesSearch;
  });

  if (filtered.length === 0) {
    listEl.innerHTML = `<div class="empty-state">No matching events found.</div>`;
    return;
  }

  listEl.innerHTML = filtered
    .map((ev) => buildEventCardHTML(ev, allEvents.indexOf(ev), today, true))
    .join("");
}

function openModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  modal.classList.remove("hidden");
  modal.setAttribute("aria-hidden", "false");
}

function closeModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  modal.classList.add("hidden");
  modal.setAttribute("aria-hidden", "true");
}

function openDetailsModal(ev) {
  currentSelectedEvent = ev;
  const titleEl = document.getElementById("details-title");
  const bodyEl = document.getElementById("details-body");
  if (titleEl) titleEl.textContent = ev.title;
  if (bodyEl) {
    const venueLabel = getVenueLabel(ev.eventType);
    const formattedTime = formatTime12Hour(ev.time);
    const showLinkInModal = ev.joinEnabled && Boolean(ev.joinUrl);
    bodyEl.innerHTML = `
      <div class="detail-meta-box">
        <div><strong>Date:</strong> ${escapeHTML(formatDisplayDate(ev.eventDate))}</div>
        ${formattedTime ? `<div><strong>Time:</strong> ${escapeHTML(formattedTime)}</div>` : ""}
        ${ev.category ? `<div><strong>Category:</strong> ${escapeHTML(ev.category)}</div>` : ""}
        ${ev.eventType ? `<div><strong>Event Type:</strong> ${escapeHTML(ev.eventType)}</div>` : ""}
        ${ev.location ? `<div><strong>${escapeHTML(venueLabel)}:</strong> ${escapeHTML(ev.location)}</div>` : ""}
      </div>
      <div class="detail-description">
        <p>${escapeHTML(ev.description || "No additional details available.")}</p>
        ${showLinkInModal ? `<p><a href="${escapeHTML(ev.joinUrl)}" target="_blank" rel="noopener noreferrer" class="join-btn" style="text-decoration:none;display:inline-block;margin-top:8px;">Join Event →</a></p>` : ""}
      </div>
    `;
  }
  openModal("details-modal");
}

async function loadEvents() {
  try {
    const res = await fetch(buildFetchUrl(EVENTS_CSV_URL), { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const csvText = await res.text();
    const rows = parseCSV(csvText);

    allEvents = rows
      .map((row) => {
        const rawJoin = getField(row, [
          "join event",
          "join_event",
          "registration",
          "registration_open",
        ]);
        const joinEnabled = /^(yes|true|1)$/i.test(rawJoin);
        const joinUrl = normalizeJoinUrl(
          getField(row, ["url", "join url", "join_url", "registration_url", "link"])
        );
        const eventType = getField(row, ["event type", "event_type", "type"]);
        const location = getField(row, [
          "location / platform",
          "location/platform",
          "location",
          "platform",
          "venue",
        ]);

        return {
          title: getField(row, ["title", "event title", "name"]),
          eventDate: normalizeDateISO(getField(row, ["event date", "date", "event_date"])),
          time: getField(row, ["time"]),
          category: getField(row, ["category"]),
          eventType,
          location,
          description: getField(row, ["description", "details"]),
          status: getField(row, ["status"]).toLowerCase(),
          joinEnabled,
          joinUrl,
        };
      })
      .filter((ev) => ev.title && ev.eventDate)
      .sort((a, b) => a.eventDate.localeCompare(b.eventDate));

    renderHomeMarquee();
    renderAllEventsList();
  } catch (err) {
    console.error("Events load error:", err);
    const track = document.getElementById("home-events-track");
    const listEl = document.getElementById("all-events-list");
    const msg = `<div class="empty-state">ইভেন্ট ডেটা লোড করতে সমস্যা হয়েছে।</div>`;
    if (track) track.innerHTML = msg;
    if (listEl) listEl.innerHTML = msg;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  loadEvents();

  document.getElementById("view-more-btn")?.addEventListener("click", () => {
    document.getElementById("home-events-section")?.classList.add("hidden");
    document.getElementById("all-events-page")?.classList.remove("hidden");
    renderAllEventsList();
  });

  document.getElementById("back-home-btn")?.addEventListener("click", () => {
    document.getElementById("all-events-page")?.classList.add("hidden");
    document.getElementById("home-events-section")?.classList.remove("hidden");
  });

  document.getElementById("toggle-scroll-btn")?.addEventListener("click", (e) => {
    isScrollPaused = !isScrollPaused;
    e.currentTarget.textContent = isScrollPaused ? "▶ Resume" : "⏸ Pause";
  });

  document.querySelectorAll(".tab-btn[data-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn[data-filter]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeFilter = btn.dataset.filter;
      renderAllEventsList();
    });
  });

  document.getElementById("event-search-input")?.addEventListener("input", renderAllEventsList);
  document.getElementById("category-filter")?.addEventListener("change", renderAllEventsList);
  document.getElementById("clear-search-btn")?.addEventListener("click", () => {
    const input = document.getElementById("event-search-input");
    if (input) input.value = "";
    renderAllEventsList();
  });

  document.addEventListener("click", (e) => {
    const closeBtn = e.target.closest("[data-close-modal]");
    if (closeBtn) {
      closeModal(closeBtn.dataset.closeModal);
      return;
    }

    const backdrop = e.target.classList?.contains("modal-backdrop") ? e.target : null;
    if (backdrop?.id) {
      closeModal(backdrop.id);
      return;
    }

    const detailsBtn = e.target.closest("[data-action='details'], .details-link-btn");
    if (!detailsBtn) return;

    const card = detailsBtn.closest("[data-event-index]");
    const idx = Number(detailsBtn.dataset.index ?? card?.dataset.eventIndex);
    const ev = allEvents[idx];
    if (!ev) return;

    openDetailsModal(ev);
  });
});
