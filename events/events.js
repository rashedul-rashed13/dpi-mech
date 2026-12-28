// events.js (Matched to your events.html)
const EVENTS_CSV_URL =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vQLxfk0gJfkptN09LWb-IV88BWccSByDiyuFRNMh2wCFowVY3jb5xLBvYLztuBHzCHXL0ZId4GlJNtJ/pub?gid=0&single=true&output=csv";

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
  if (ev.status === "upcoming" || ev.status === "past") return ev.status;
  return ev.eventDate >= today ? "upcoming" : "past";
}

function buildCardHTML(ev, index, today, compact = false) {
  const status = getEventStatus(ev, today);
  const badgeText = status === "upcoming" ? "Upcoming" : "Previous";
  const badgeClass = status === "upcoming" ? "badge-upcoming" : "badge-previous";
  const safeLink = /^https?:\/\//i.test(ev.link) ? ev.link : "";

  return `
    <article class="event-card ${compact ? "marquee-card" : ""}" data-event-index="${index}">
      <div class="event-meta">
        <span class="event-date">${escapeHTML(ev.eventDate)}</span>
        <span class="event-badge ${badgeClass}">${badgeText}</span>
        ${ev.category ? `<span class="event-category">${escapeHTML(ev.category)}</span>` : ""}
      </div>
      <h3 class="event-title">${escapeHTML(ev.title)}</h3>
      ${ev.location ? `<p class="event-location">📍 ${escapeHTML(ev.location)}</p>` : ""}
      ${!compact && ev.description ? `<p class="event-desc">${escapeHTML(ev.description)}</p>` : ""}
      <div class="event-actions">
        <button type="button" class="btn-secondary btn-details" data-action="details" data-index="${index}">Details</button>
        ${status === "upcoming" ? `<button type="button" class="btn-primary btn-join" data-action="join" data-index="${index}">Join Event</button>` : ""}
        ${safeLink ? `<a class="event-link" href="${escapeHTML(safeLink)}" target="_blank" rel="noopener noreferrer">Link</a>` : ""}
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
    track.innerHTML = `<p class="empty-state">No upcoming events right now.</p>`;
    return;
  }

  const cards = upcoming.map((ev) => {
    const idx = allEvents.indexOf(ev);
    return buildCardHTML(ev, idx, today, true);
  });

  // Loop-এর জন্য ডাবল কার্ড
  track.innerHTML = cards.join("") + cards.join("");
  startMarqueeLoop();
}

function startMarqueeLoop() {
  const viewport = document.getElementById("home-marquee-viewport");
  const track = document.getElementById("home-events-track");
  if (!viewport || !track) return;

  if (scrollAnimationId) cancelAnimationFrame(scrollAnimationId);

  const step = () => {
    if (!isScrollPaused && track.scrollWidth > viewport.clientWidth) {
      viewport.scrollLeft += 0.5;
      if (viewport.scrollLeft >= track.scrollWidth / 2) {
        viewport.scrollLeft = 0;
      }
    }
    scrollAnimationId = requestAnimationFrame(step);
  };

  scrollAnimationId = requestAnimationFrame(step);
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

    const matchesCategory =
      category === "all" || ev.category.toLowerCase() === category;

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
    listEl.innerHTML = `<p class="empty-state">No matching events found.</p>`;
    return;
  }

  listEl.innerHTML = filtered
    .map((ev) => buildCardHTML(ev, allEvents.indexOf(ev), today, false))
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
    document.getElementById("details-title").textContent = ev.title;
    document.getElementById("details-body").innerHTML = `
      <p><strong>Date:</strong> ${escapeHTML(ev.eventDate)}</p>
      ${ev.category ? `<p><strong>Category:</strong> ${escapeHTML(ev.category)}</p>` : ""}
      ${ev.location ? `<p><strong>Location:</strong> ${escapeHTML(ev.location)}</p>` : ""}
      ${ev.description ? `<p>${escapeHTML(ev.description)}</p>` : "<p>No additional details.</p>"}
    `;
    openModal("details-modal");
  } else if (btn.dataset.action === "join") {
    currentSelectedEvent = ev;
    document.getElementById("join-title").textContent = `Join: ${ev.title}`;
    document.getElementById("join-event-subtitle").textContent =
      `${ev.eventDate}${ev.location ? ` • ${ev.location}` : ""}`;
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
    const msg = `<p class="error-state">ইভেন্ট ডেটা লোড করতে সমস্যা হয়েছে।</p>`;
    if (track) track.innerHTML = msg;
    if (listEl) listEl.innerHTML = msg;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  loadEvents();

  // View More / Back
  document.getElementById("view-more-btn")?.addEventListener("click", () => {
    document.getElementById("home-events-section")?.classList.add("hidden");
    document.getElementById("all-events-page")?.classList.remove("hidden");
    renderAllEventsList();
  });

  document.getElementById("back-home-btn")?.addEventListener("click", () => {
    document.getElementById("all-events-page")?.classList.add("hidden");
    document.getElementById("home-events-section")?.classList.remove("hidden");
  });

  // Pause / Resume marquee
  document.getElementById("toggle-scroll-btn")?.addEventListener("click", (e) => {
    isScrollPaused = !isScrollPaused;
    e.currentTarget.textContent = isScrollPaused ? "▶ Resume" : "⏸ Pause";
  });

  // Tabs
  document.querySelectorAll(".tab-btn[data-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn[data-filter]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeFilter = btn.dataset.filter;
      renderAllEventsList();
    });
  });

  // Search & Category
  document.getElementById("event-search-input")?.addEventListener("input", renderAllEventsList);
  document.getElementById("category-filter")?.addEventListener("change", renderAllEventsList);
  document.getElementById("clear-search-btn")?.addEventListener("click", () => {
    const input = document.getElementById("event-search-input");
    if (input) input.value = "";
    renderAllEventsList();
  });

  // Card actions (Details / Join)
  document.getElementById("home-events-track")?.addEventListener("click", handleEventActionClick);
  document.getElementById("all-events-list")?.addEventListener("click", handleEventActionClick);

  // Close modals
  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
  });

  // Join form submit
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
