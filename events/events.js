// events.js (Exact match to your events.css & events.html)
const EVENTS_CSV_URL =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vQLxfk0gJfkptN09LWb-IV88BWccSByDiyuFRNMh2wCFowVY3jb5xLBvYLztuBHzCHXL0ZId4GlJNtJ/pub?gid=0&single=true&output=csv";

const MONTH_NAMES = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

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

function normalizeDateISO(raw) {
  const s = String(raw || "").trim();
  if (!s) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;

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
  const match = String(isoDate || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return { day: "--", month: "---" };
  const monthIndex = Math.max(0, Math.min(11, Number(match[2]) - 1));
  return {
    day: match[3],
    month: MONTH_NAMES[monthIndex],
  };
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
  const metaText = [ev.eventDate, ev.location ? `📍 ${ev.location}` : ""].filter(Boolean).join(" • ");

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
            ${status === "upcoming" ? `<button type="button" class="join-btn" data-action="join" data-index="${index}">Join Event</button>` : ""}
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

  if (countLabel) {
    countLabel.textContent = `Upcoming Events (${upcoming.length})`;
  }

  if (upcoming.length === 0) {
    track.style.transform = "translateY(0px)";
    track.innerHTML = `<div class="empty-state">No upcoming events right now.</div>`;
    return;
  }

  const cardsHTML = upcoming
    .map((ev) => buildEventCardHTML(ev, allEvents.indexOf(ev), today, false))
    .join("");

  // Vertical smooth loop
  track.innerHTML = upcoming.length > 1 ? cardsHTML + cardsHTML : cardsHTML;
  startVerticalMarquee();
}

function startVerticalMarquee() {
  const viewport = document.getElementById("home-marquee-viewport");
  const track = document.getElementById("home-events-track");
  if (!viewport || !track) return;

  if (scrollAnimationId) cancelAnimationFrame(scrollAnimationId);

  let offset = 0;
  const speed = 0.35;

  const tick = () => {
    const halfHeight = track.scrollHeight / 2;
    if (!isScrollPaused && halfHeight > viewport.clientHeight - 10) {
      offset += speed;
      if (offset >= halfHeight) {
        offset = 0;
      }
      track.style.transform = `translateY(-${offset}px)`;
    }
    scrollAnimationId = requestAnimationFrame(tick);
  };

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
      ev.location.toLowerCase().includes(query) ||
      ev.description.toLowerCase().includes(query) ||
      ev.eventDate.toLowerCase().includes(query);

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

function handleEventActionClick(e) {
  const btn = e.target.closest("[data-action]");
  if (!btn) return;

  const idx = Number(btn.dataset.index);
  const ev = allEvents[idx];
  if (!ev) return;

  if (btn.dataset.action === "details") {
    currentSelectedEvent = ev;
    const titleEl = document.getElementById("details-title");
    const bodyEl = document.getElementById("details-body");
    if (titleEl) titleEl.textContent = ev.title;
    if (bodyEl) {
      const safeLink = /^https?:\/\//i.test(ev.link) ? ev.link : "";
      bodyEl.innerHTML = `
        <div class="detail-meta-box">
          <div><strong>Date:</strong> ${escapeHTML(ev.eventDate)}</div>
          ${ev.category ? `<div><strong>Category:</strong> ${escapeHTML(ev.category)}</div>` : ""}
          ${ev.location ? `<div><strong>Location:</strong> ${escapeHTML(ev.location)}</div>` : ""}
        </div>
        <div class="detail-description">
          <p>${escapeHTML(ev.description || "No additional details available.")}</p>
          ${safeLink ? `<p><a href="${escapeHTML(safeLink)}" target="_blank" rel="noopener noreferrer">Open Event Link →</a></p>` : ""}
        </div>
      `;
    }
    openModal("details-modal");
  } else if (btn.dataset.action === "join") {
    currentSelectedEvent = ev;
    const titleEl = document.getElementById("join-title");
    const subEl = document.getElementById("join-event-subtitle");
    if (titleEl) titleEl.textContent = `Join: ${ev.title}`;
    if (subEl) subEl.textContent = `${ev.eventDate}${ev.location ? ` • ${ev.location}` : ""}`;
    document.getElementById("join-event-form")?.classList.remove("hidden");
    document.getElementById("join-success-box")?.classList.add("hidden");
    openModal("join-modal");
  }
}

async function loadEvents() {
  try {
    const res = await fetch(buildFetchUrl(EVENTS_CSV_URL), { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const csvText = await res.text();
    const rows = parseCSV(csvText);

    allEvents = rows
      .map((row) => ({
        title: getField(row, ["title", "event title", "name"]),
        eventDate: normalizeDateISO(getField(row, ["event date", "date", "event_date"])),
        category: getField(row, ["category", "type"]),
        location: getField(row, ["location", "venue"]),
        description: getField(row, ["description", "details"]),
        status: getField(row, ["status"]).toLowerCase(),
        link: getField(row, ["link", "url"]),
      }))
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

  document.getElementById("home-events-track")?.addEventListener("click", handleEventActionClick);
  document.getElementById("all-events-list")?.addEventListener("click", handleEventActionClick);

  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
  });

  document.getElementById("join-event-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("join-name")?.value.trim() || "";
    const batch = document.getElementById("join-batch")?.value.trim() || "";
    const guests = document.getElementById("join-guests")?.value || "0";

    document.getElementById("join-event-form")?.classList.add("hidden");
    const confirmText = document.getElementById("join-confirmation-text");
    if (confirmText) {
      confirmText.textContent = `${name} (${batch}), your request for "${currentSelectedEvent?.title || "Event"}" with ${guests} guest(s) has been recorded.`;
    }
    document.getElementById("join-success-box")?.classList.remove("hidden");
    e.target.reset();
  });
});
