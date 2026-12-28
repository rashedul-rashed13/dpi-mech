// events.js
const EVENTS_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vQLxfk0gJfkptN09LWb-IV88BWccSByDiyuFRNMh2wCFowVY3jb5xLBvYLztuBHzCHXL0ZId4GlJNtJ/pub?gid=0&single=true&output=csv";

let allEvents = [];

// কমা ও কোটেশন হ্যান্ডেল করার জন্য সেফ CSV পার্সার
function parseCSV(text) {
  const rows = [];
  let currentRow = [];
  let currentCell = "";
  let insideQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const nextChar = text[i + 1];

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
  const headers = rows[0].map((h) => h.trim());

  return rows.slice(1).map((row) => {
    const obj = {};
    headers.forEach((header, index) => {
      obj[header] = row[index] || "";
    });
    return obj;
  });
}

// আজকের তারিখ YYYY-MM-DD ফরম্যাটে
function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// Google Sheet থেকে ডেটা লোড করা
async function loadEvents() {
  const container =
    document.getElementById("eventsContainer") ||
    document.getElementById("events-list");

  try {
    const response = await fetch(EVENTS_CSV_URL, { cache: "no-store" });
    if (!response.ok) throw new Error("Failed to fetch events CSV");

    const csvText = await response.text();
    const rawData = parseCSV(csvText);

    // তারিখ অনুযায়ী সর্ট (নতুন/আসন্ন তারিখ আগে)
    allEvents = rawData
      .filter((item) => item.title && item.eventDate)
      .sort((a, b) => a.eventDate.localeCompare(b.eventDate));

    populateCategoryFilter(allEvents);
    applyFilters();
  } catch (error) {
    console.error("Events load error:", error);
    if (container) {
      container.innerHTML = `<p style="color:#b91c1c; text-align:center;">ইভেন্ট ডেটা লোড করতে সমস্যা হয়েছে। অনুগ্রহ করে পরে আবার চেষ্টা করুন।</p>`;
    }
  }
}

// ক্যাটাগরি ড্রপডাউন অটো-পপুলেট
function populateCategoryFilter(events) {
  const categorySelect =
    document.getElementById("categoryFilter") ||
    document.getElementById("eventCategory");
  if (!categorySelect) return;

  const categories = [...new Set(events.map((e) => e.category).filter(Boolean))];
  categorySelect.innerHTML = `<option value="all">All Categories</option>`;
  categories.forEach((cat) => {
    const opt = document.createElement("option");
    opt.value = cat;
    opt.textContent = cat;
    categorySelect.appendChild(opt);
  });
}

// সার্চ, ক্যাটাগরি ও স্ট্যাটাস (Upcoming/Past) ফিল্টার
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
  const status = statusSelect ? statusSelect.value : "all";
  const today = getTodayISO();

  const filtered = allEvents.filter((event) => {
    const matchesSearch =
      !query ||
      (event.title || "").toLowerCase().includes(query) ||
      (event.description || "").toLowerCase().includes(query) ||
      (event.location || "").toLowerCase().includes(query);

    const matchesCategory =
      category === "all" || (event.category || "") === category;

    const isUpcoming = event.eventDate >= today;
    const matchesStatus =
      status === "all" ||
      (status === "upcoming" && isUpcoming) ||
      (status === "past" && !isUpcoming);

    return matchesSearch && matchesCategory && matchesStatus;
  });

  renderEvents(filtered);
}

// কার্ড রেন্ডার করা
function renderEvents(events) {
  const container =
    document.getElementById("eventsContainer") ||
    document.getElementById("events-list");
  if (!container) return;

  if (events.length === 0) {
    container.innerHTML = `<p style="text-align:center; padding:1.5rem;">কোনো ইভেন্ট পাওয়া যায়নি।</p>`;
    return;
  }

  const today = getTodayISO();

  container.innerHTML = events
    .map((event) => {
      const isUpcoming = event.eventDate >= today;
      const badgeText = isUpcoming ? "Upcoming" : "Past";
      const badgeClass = isUpcoming ? "badge-upcoming" : "badge-past";

      return `
        <article class="event-card">
          <div class="event-meta">
            <span class="event-date">${event.eventDate}</span>
            <span class="event-badge ${badgeClass}">${badgeText}</span>
            ${event.category ? `<span class="event-category">${event.category}</span>` : ""}
          </div>
          <h3 class="event-title">${event.title}</h3>
          ${event.location ? `<p class="event-location">📍 ${event.location}</p>` : ""}
          ${event.description ? `<p class="event-desc">${event.description}</p>` : ""}
          ${
            event.link
              ? `<a href="${event.link}" target="_blank" rel="noopener noreferrer" class="event-btn">বিস্তারিত দেখুন</a>`
              : ""
          }
        </article>
      `;
    })
    .join("");
}

// ইভেন্ট লিসেনার সেটআপ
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
