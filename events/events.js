const EVENTS_CSV_URL = "YOUR_PUBLISHED_EVENTS_CSV_URL_HERE";

let eventsData = [];

const MONTHS_SHORT = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

function getTodayStart() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function parseEventDate(isoDateStr) {
  const clean = String(isoDateStr || "").trim();
  const parts = clean.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    const fallback = new Date(0);
    return { dateObj: fallback, dayStr: "00", monthStr: "EVT", yearStr: "0000" };
  }
  const [year, month, day] = parts;
  return {
    dateObj: new Date(year, month - 1, day),
    dayStr: String(day).padStart(2, "0"),
    monthStr: MONTHS_SHORT[month - 1] || "EVT",
    yearStr: String(year)
  };
}

function parseCsvRows(csvText) {
  const rows = [];
  let row = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const ch = csvText[i];
    const next = csvText[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || (ch === "\r" && next === "\n")) {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
      if (ch === "\r") i++;
    } else if (ch !== "\r") {
      cell += ch;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

function mapCsvToEvents(csvText) {
  const rows = parseCsvRows(csvText).filter((r) => r.some((c) => c.trim() !== ""));
  if (rows.length < 2) return [];

  const headers = rows[0].map((h) => h.trim().toLowerCase());
  const idx = (name) => headers.indexOf(name);

  return rows
    .slice(1)
    .map((cols, i) => {
      const get = (name) => {
        const pos = idx(name);
        return pos >= 0 ? (cols[pos] || "").trim() : "";
      };

      const rawCanJoin = get("canjoin").toLowerCase();
      const canJoin = rawCanJoin === "true" || rawCanJoin === "1" || rawCanJoin === "yes";

      const rawDetails = get("details");
      const details = rawDetails
        ? rawDetails.split("||").map((s) => s.trim()).filter(Boolean)
        : [];

      const rawId = Number(get("id"));
      const id = Number.isFinite(rawId) && rawId > 0 ? rawId : i + 1;

      return {
        id,
        eventDate: get("eventdate"),
        title: get("title"),
        category: get("category") || "Seminar",
        time: get("time"),
        location: get("location"),
        canJoin,
        details
      };
    })
    .filter((item) => item.title && item.eventDate);
}

function getEnrichedEvents() {
  const today = getTodayStart();
  return eventsData.map((item) => {
    const parsed = parseEventDate(item.eventDate);
    const isUpcoming = parsed.dateObj >= today;
    return {
      ...item,
      day: parsed.dayStr,
      month: parsed.monthStr,
      year: parsed.yearStr,
      dateObj: parsed.dateObj,
      status: isUpcoming ? "upcoming" : "previous"
    };
  });
}

const homeSection = document.getElementById("home-events-section");
const allEventsPage = document.getElementById("all-events-page");
const marqueeViewport = document.getElementById("home-marquee-viewport");
const marqueeTrack = document.getElementById("home-events-track");
const upcomingCountLabel = document.getElementById("upcoming-count-label");
const toggleScrollBtn = document.getElementById("toggle-scroll-btn");

const allEventsList = document.getElementById("all-events-list");
const viewMoreBtn = document.getElementById("view-more-btn");
const backHomeBtn = document.getElementById("back-home-btn");
const tabBtns = document.querySelectorAll(".tab-btn");
const categorySelect = document.getElementById("category-filter");
const searchInput = document.getElementById("event-search-input");
const clearSearchBtn = document.getElementById("clear-search-btn");

const detailsModal = document.getElementById("details-modal");
const detailsTitle = document.getElementById("details-title");
const detailsBody = document.getElementById("details-body");

const joinModal = document.getElementById("join-modal");
const joinTitle = document.getElementById("join-title");
const joinEventSubtitle = document.getElementById("join-event-subtitle");
const joinForm = document.getElementById("join-event-form");
const joinSuccessBox = document.getElementById("join-success-box");
const joinConfirmationText = document.getElementById("join-confirmation-text");

let currentFilter = "all";
let currentCategory = "all";
let selectedJoinEvent = null;

// স্লো আপওয়ার্ড মুভিং ভেরিয়েবল
let scrollOffset = 0;
let singleLoopHeight = 0;
let isManuallyPaused = false;
let isHoverPaused = false;
let animationFrameId = null;
const SCROLL_SPEED_PX_PER_FRAME = 0.42;

function escapeHtml(text = "") {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function createEventCard(event) {
  const joinButtonHtml = event.canJoin
    ? `<button type="button" class="join-btn" data-action="join" data-id="${event.id}">Join Event</button>`
    : "";

  return `
    <article class="event-card">
      <div class="date-box">
        <span class="date-day">${escapeHtml(event.day)}</span>
        <span class="date-month">${escapeHtml(event.month)}</span>
      </div>
      <div class="event-content">
        <div class="event-title-row">
          <h3 class="event-title">${escapeHtml(event.title)}</h3>
          <span class="category-tag">${escapeHtml(event.category)}</span>
        </div>
        <div class="event-meta">
          <span>🕒 ${escapeHtml(event.time)}</span>
          <span>📍 ${escapeHtml(event.location)}</span>
        </div>
        <div class="event-actions">
          <div class="event-actions-left">${joinButtonHtml}</div>
          <button type="button" class="details-link-btn" data-action="details" data-id="${event.id}">Details →</button>
        </div>
      </div>
    </article>
  `;
}

function startMarqueeLoop() {
  if (animationFrameId) cancelAnimationFrame(animationFrameId);

  function step() {
    const isHomeVisible = !homeSection || !homeSection.classList.contains("hidden");
    if (!isManuallyPaused && !isHoverPaused && singleLoopHeight > 0 && isHomeVisible) {
      scrollOffset += SCROLL_SPEED_PX_PER_FRAME;
      if (scrollOffset >= singleLoopHeight) {
        scrollOffset = 0;
      }
      marqueeTrack.style.transform = `translateY(-${scrollOffset}px)`;
    }
    animationFrameId = requestAnimationFrame(step);
  }

  animationFrameId = requestAnimationFrame(step);
}

function renderHomeUpcomingMarquee() {
  if (!marqueeViewport || !marqueeTrack) return;

  const upcomingEvents = getEnrichedEvents()
    .filter((item) => item.status === "upcoming")
    .sort((a, b) => a.dateObj - b.dateObj);

  if (upcomingCountLabel) {
    upcomingCountLabel.textContent = `Upcoming (${upcomingEvents.length})`;
  }

  if (!upcomingEvents.length) {
    marqueeViewport.style.height = "auto";
    marqueeTrack.innerHTML = `<div class="empty-state">No upcoming events scheduled from today.</div>`;
    if (toggleScrollBtn) toggleScrollBtn.classList.add("hidden");
    return;
  }

  const singleSetHtml = upcomingEvents.map(createEventCard).join("");

  if (upcomingEvents.length <= 2) {
    marqueeViewport.style.height = "auto";
    marqueeTrack.innerHTML = singleSetHtml;
    if (toggleScrollBtn) toggleScrollBtn.classList.add("hidden");
    return;
  }

  marqueeTrack.innerHTML = singleSetHtml + singleSetHtml;
  scrollOffset = 0;
  requestAnimationFrame(() => {
    singleLoopHeight = marqueeTrack.scrollHeight / 2;
    startMarqueeLoop();
  });
}

function renderAllEvents() {
  if (!allEventsList || !searchInput) return;

  const query = searchInput.value.trim().toLowerCase();
  if (clearSearchBtn) {
    clearSearchBtn.classList.toggle("hidden", !query);
  }

  const enriched = getEnrichedEvents().sort((a, b) => b.dateObj - a.dateObj);

  const filtered = enriched.filter((item) => {
    const matchesStatus = currentFilter === "all" || item.status === currentFilter;
    const matchesCategory = currentCategory === "all" || item.category === currentCategory;
    const matchesQuery =
      !query ||
      item.title.toLowerCase().includes(query) ||
      item.location.toLowerCase().includes(query) ||
      item.month.toLowerCase().includes(query) ||
      item.day.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query);

    return matchesStatus && matchesCategory && matchesQuery;
  });

  if (!filtered.length) {
    allEventsList.innerHTML = `<div class="empty-state">No matching events found.</div>`;
    return;
  }

  allEventsList.innerHTML = filtered.map(createEventCard).join("");
}

function openDetailsModal(eventId) {
  if (!detailsModal || !detailsTitle || !detailsBody) {
    window.location.href = "./events/";
    return;
  }

  const event = getEnrichedEvents().find((item) => item.id === eventId);
  if (!event) return;

  detailsTitle.textContent = event.title;
  const paragraphs = (event.details || [])
    .map((para) => `<p>${escapeHtml(para)}</p>`)
    .join("");

  detailsBody.innerHTML = `
    <div class="detail-meta-box">
      <div><strong>Date:</strong> ${escapeHtml(event.day)} ${escapeHtml(event.month)} ${escapeHtml(event.year)}</div>
      <div><strong>Category:</strong> ${escapeHtml(event.category)}</div>
      <div><strong>Time:</strong> ${escapeHtml(event.time)}</div>
      <div><strong>Location:</strong> ${escapeHtml(event.location)}</div>
    </div>
    <div class="detail-description">
      ${paragraphs || "<p>Details will be updated soon.</p>"}
    </div>
  `;

  detailsModal.classList.remove("hidden");
  detailsModal.setAttribute("aria-hidden", "false");
}

function openJoinModal(eventId) {
  if (!joinModal || !joinTitle || !joinEventSubtitle || !joinForm || !joinSuccessBox) {
    window.location.href = "./events/";
    return;
  }

  const event = getEnrichedEvents().find((item) => item.id === eventId);
  if (!event || !event.canJoin) return;

  selectedJoinEvent = event;
  joinTitle.textContent = `Join: ${event.title}`;
  joinEventSubtitle.textContent = `${event.day} ${event.month} ${event.year} • ${event.time} • ${event.location}`;

  joinForm.reset();
  joinForm.classList.remove("hidden");
  joinSuccessBox.classList.add("hidden");

  joinModal.classList.remove("hidden");
  joinModal.setAttribute("aria-hidden", "false");
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (!modal) return;
  modal.classList.add("hidden");
  modal.setAttribute("aria-hidden", "true");
}

function handleCardAction(e) {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;

  const action = btn.getAttribute("data-action");
  const eventId = Number(btn.getAttribute("data-id"));

  if (action === "details") {
    openDetailsModal(eventId);
  } else if (action === "join") {
    openJoinModal(eventId);
  }
}

if (marqueeTrack) marqueeTrack.addEventListener("click", handleCardAction);
if (allEventsList) allEventsList.addEventListener("click", handleCardAction);

if (marqueeViewport) {
  marqueeViewport.addEventListener("mouseenter", () => { isHoverPaused = true; });
  marqueeViewport.addEventListener("mouseleave", () => { isHoverPaused = false; });
  marqueeViewport.addEventListener("touchstart", () => { isHoverPaused = true; }, { passive: true });
  marqueeViewport.addEventListener("touchend", () => {
    setTimeout(() => { isHoverPaused = false; }, 1200);
  });
}

if (toggleScrollBtn) {
  toggleScrollBtn.addEventListener("click", () => {
    isManuallyPaused = !isManuallyPaused;
    toggleScrollBtn.textContent = isManuallyPaused ? "▶ Play" : "⏸ Pause";
  });
}

if (viewMoreBtn && homeSection && allEventsPage) {
  viewMoreBtn.addEventListener("click", (e) => {
    if (viewMoreBtn.tagName === "A") return;
    e.preventDefault();
    homeSection.classList.add("hidden");
    allEventsPage.classList.remove("hidden");
    renderAllEvents();
  });
}

if (backHomeBtn && allEventsPage && homeSection) {
  backHomeBtn.addEventListener("click", () => {
    allEventsPage.classList.add("hidden");
    homeSection.classList.remove("hidden");
  });
}

if (tabBtns.length) {
  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      tabBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentFilter = btn.getAttribute("data-filter");
      renderAllEvents();
    });
  });
}

if (categorySelect) {
  categorySelect.addEventListener("change", () => {
    currentCategory = categorySelect.value;
    renderAllEvents();
  });
}

if (searchInput) {
  searchInput.addEventListener("input", renderAllEvents);
}

if (clearSearchBtn && searchInput) {
  clearSearchBtn.addEventListener("click", () => {
    searchInput.value = "";
    renderAllEvents();
    searchInput.focus();
  });
}

if (joinForm && joinSuccessBox && joinConfirmationText) {
  joinForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!selectedJoinEvent) return;

    const name = document.getElementById("join-name").value.trim();
    const batch = document.getElementById("join-batch").value.trim();
    const guests = document.getElementById("join-guests").value || "0";

    joinForm.classList.add("hidden");
    joinSuccessBox.classList.remove("hidden");
    joinConfirmationText.innerHTML = `
      Thank you, <strong>${escapeHtml(name)}</strong> (${escapeHtml(batch)}).<br />
      Your application for <strong>${escapeHtml(selectedJoinEvent.title)}</strong> with <strong>${escapeHtml(guests)}</strong> guest(s) has been recorded.
    `;
  });
}

document.addEventListener("click", (e) => {
  const closeTrigger = e.target.closest("[data-close-modal]");
  if (closeTrigger) {
    closeModal(closeTrigger.getAttribute("data-close-modal"));
    return;
  }
  if (e.target.classList.contains("modal-backdrop")) {
    closeModal(e.target.id);
  }
});

async function loadEventsFromCsv() {
  renderHomeUpcomingMarquee();

  if (!EVENTS_CSV_URL || EVENTS_CSV_URL.includes("YOUR_PUBLISHED_EVENTS_CSV_URL_HERE")) {
    return;
  }

  try {
    const cacheBustUrl = `${EVENTS_CSV_URL}${EVENTS_CSV_URL.includes("?") ? "&" : "?"}t=${Date.now()}`;
    const res = await fetch(cacheBustUrl, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const csvText = await res.text();
    eventsData = mapCsvToEvents(csvText);
    renderHomeUpcomingMarquee();
    if (allEventsPage && !allEventsPage.classList.contains("hidden")) {
      renderAllEvents();
    }
  } catch (err) {
    console.warn("Events CSV fetch failed:", err);
  }
}

loadEventsFromCsv();
