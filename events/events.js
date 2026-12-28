// events.js (Updated)
const EVENTS_CSV_URL =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vQLxfk0gJfkptN09LWb-IV88BWccSByDiyuFRNMh2wCFowVY3jb5xLBvYLztuBHzCHXL0ZId4GlJNtJ/pub?gid=0&single=true&output=csv";

let allEvents = [];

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
    const day = dmy[1].padStart(2, "0");
    const month = dmy[2].padStart(2, "0");
    return `${dmy[3]}-${month}-${day}`;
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
      if (currentRow.some((cell) => cell !== "")) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentCell = "";
    } else {
      currentCell += char;
    }
  }

  if (currentCell || currentRow.length > 0) {
    currentRow.push(currentCell.trim());
    if (currentRow.some((cell) => cell !== "")) {
      rows.push(currentRow);
    }
  }

  if (rows.length < 2) return [];
  const headers = rows[0].map(normalizeKey);

  return rows.slice(1).map((row) => {
    const obj = {};
    headers.forEach((header, index) => {
      if (!header) return;
      obj[header] = (row[index] ?? "").trim();
    });
    return obj;
  });
}

function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function buildFetchUrl(baseUrl) {
  const sep = baseUrl.includes("?") ? "&" : "?";
  return `${baseUrl}${sep}_t=${Date.now()}`;
}

function escapeHTML(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getContainer() {
  return (
    document.getElementById("eventsContainer") ||
    document.getElementById("events-list") ||
    document.querySelector("[data-events-container]")
  );
}

async function loadEvents() {
  const container = getContainer();

  try {
    const response = await fetch(buildFetchUrl(EVENTS_CSV_URL), {
      cache: "no-store",
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const csvText = await response.text();
    const rawData = parseCSV(csvText);

    allEvents = rawData
      .map((row) => {
        const title = getField(row, ["title", "event title", "name"]);
        const rawDate = getField(row, ["event date", "date", "event_date"]);
        const eventDate = normalizeDateISO(rawDate);
        const category = getField(row, ["category", "type", "tag"]);
        const location = getField(row, ["location", "venue", "place"]);
        const description = getField(row, ["description", "details", "summary"]);
        const status = getField(row, ["status"]).toLowerCase();
        const link = getField(row, ["link", "url", "registration"]);

        return {
          title,
          eventDate,
          category,
          location,
          description,
          status,
          link,
        };
      })
      .filter((ev) => ev.title && ev.eventDate)
      .sort((a, b) => a.eventDate.localeCompare(b.eventDate));

    populateCategoryFilter(allEvents);
    applyFilters();
  } catch (error) {
    console.error("Events load error:", error);
    if (container) {
      container.innerHTML =
        `<p style="color:#b91c1c; text-align:center; padding:1rem;">ইভেন্ট ডেটা লোড করতে সমস্যা হয়েছে।</p>`;
    }
  }
}

function populateCategoryFilter(events) {
  const categorySelect =
    document.getElementById("categoryFilter") ||
    document.getElementById("eventCategory");
  if (!categorySelect) return;

  const previousValue = categorySelect.value || "all";
  const categories = [
    ...new Set(events.map((e) => e.category).filter(Boolean)),
  ].sort((a, b) => a.localeCompare(b));

  categorySelect.innerHTML = `<option value="all">All Categories</option>`;
  categories.forEach((cat) => {
    const opt = document.createElement("option");
    opt.value = cat;
    opt.textContent = cat;
    categorySelect.appendChild(opt);
  });

  if ([...categorySelect.options].some((o) => o.value === previousValue)) {
    categorySelect.value = previousValue;
  }
}

function applyFilters() {
  const searchInput =
    document.getElementById("searchInput") ||
    document.getElementById("eventSearch");
  const categorySelect =
    document.getElementById("categoryFilter") ||
    document.getElementById("eventCategory");
  const statusSelect =
    document.getElementById("statusFilter") ||
    document.getElementById("eventStatus");

  const query = searchInput ? searchInput.value.toLowerCase().trim() : "";
  const category = categorySelect ? categorySelect.value : "all";
  const status = statusSelect ? statusSelect.value.toLowerCase() : "all";
  const today = getTodayISO();

  const filtered = allEvents.filter((event) => {
    const matchesSearch =
      !query ||
      event.title.toLowerCase().includes(query) ||
      event.description.toLowerCase().includes(query) ||
      event.location.toLowerCase().includes(query) ||
      event.category.toLowerCase().includes(query);

    const matchesCategory = category === "all" || event.category === category;

    const isUpcoming = event.eventDate >= today;
    const effectiveStatus =
      event.status === "upcoming" || event.status === "past"
        ? event.status
        : isUpcoming
          ? "upcoming"
          : "past";

    const matchesStatus = status === "all" || effectiveStatus === status;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  renderEvents(filtered);
}

function renderEvents(events) {
  const container = getContainer();
  if (!container) return;

  if (events.length === 0) {
    container.innerHTML =
      `<p style="text-align:center; padding:1.5rem;">কোনো ইভেন্ট পাওয়া যায়নি।</p>`;
    return;
  }

  const today = getTodayISO();

  container.innerHTML = events
    .map((event) => {
      const isUpcoming =
        event.status === "upcoming"
          ? true
          : event.status === "past"
            ? false
            : event.eventDate >= today;

      const badgeText = isUpcoming ? "Upcoming" : "Past";
      const badgeClass = isUpcoming ? "badge-upcoming" : "badge-past";
      const safeLink = /^https?:\/\//i.test(event.link) ? event.link : "";

      return `
        <article class="event-card">
          <div class="event-meta">
            <span class="event-date">${escapeHTML(event.eventDate)}</span>
            <span class="event-badge ${badgeClass}">${badgeText}</span>
            ${event.category ? `<span class="event-category">${escapeHTML(event.category)}</span>` : ""}
          </div>
          <h3 class="event-title">${escapeHTML(event.title)}</h3>
          ${event.location ? `<p class="event-location">📍 ${escapeHTML(event.location)}</p>` : ""}
          ${event.description ? `<p class="event-desc">${escapeHTML(event.description)}</p>` : ""}
          ${safeLink ? `<a class="event-link" href="${escapeHTML(safeLink)}" target="_blank" rel="noopener noreferrer">Details</a>` : ""}
        </article>
      `;
    })
    .join("");
}

document.addEventListener("DOMContentLoaded", () => {
  loadEvents();

  const searchInput =
    document.getElementById("searchInput") ||
    document.getElementById("eventSearch");
  const categorySelect =
    document.getElementById("categoryFilter") ||
    document.getElementById("eventCategory");
  const statusSelect =
    document.getElementById("statusFilter") ||
    document.getElementById("eventStatus");

  if (searchInput) searchInput.addEventListener("input", applyFilters);
  if (categorySelect) categorySelect.addEventListener("change", applyFilters);
  if (statusSelect) statusSelect.addEventListener("change", applyFilters);
});
