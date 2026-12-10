// canJoin: true হলে বামে "Join Event" বাটন দেখাবে, false হলে দেখাবে না
const eventsData = [
  {
    id: 1,
    day: "25",
    month: "DEC",
    title: "Grand Alumni Reunion 2026",
    time: "10:00 AM - 05:00 PM",
    location: "DPI Main Auditorium, Dhaka",
    status: "upcoming",
    canJoin: true,
    details: [
      "Annual gathering for alumni across all batches to reconnect, network, and share memories.",
      "Includes welcome session, batch introductions, cultural program, and lunch."
    ]
  },
  {
    id: 2,
    day: "15",
    month: "JAN",
    title: "Career & Higher Study Seminar",
    time: "03:00 PM - 05:30 PM",
    location: "Mechanical Dept. Seminar Room",
    status: "upcoming",
    canJoin: true,
    details: [
      "Practical session on job preparation, internship pathways, and higher study opportunities.",
      "Open Q&A with senior alumni mentors."
    ]
  },
  {
    id: 3,
    day: "10",
    month: "FEB",
    title: "Annual Picnic & Cultural Night",
    time: "08:00 AM - 08:00 PM",
    location: "Gazipur Resort & Park",
    status: "upcoming",
    canJoin: false,
    details: [
      "Full-day outdoor picnic with morning breakfast, raffle draw, games, and evening cultural performance."
    ]
  },
  {
    id: 4,
    day: "18",
    month: "OCT",
    title: "Freshers Reception & Orientation",
    time: "11:00 AM - 02:00 PM",
    location: "DPI Campus Ground",
    status: "previous",
    canJoin: false,
    details: [
      "Welcoming newly admitted students with department orientation and alumni guidance."
    ]
  },
  {
    id: 5,
    day: "05",
    month: "AUG",
    title: "Industrial Automation Workshop",
    time: "02:00 PM - 05:00 PM",
    location: "CAD/CAM Lab, DPI",
    status: "previous",
    canJoin: false,
    details: [
      "Hands-on technical workshop covering PLC basics, sensors, and modern manufacturing practices."
    ]
  }
];

const homeSection = document.getElementById("home-events-section");
const allEventsPage = document.getElementById("all-events-page");
const homeEventsList = document.getElementById("home-events-list");
const allEventsList = document.getElementById("all-events-list");
const viewMoreBtn = document.getElementById("view-more-btn");
const backHomeBtn = document.getElementById("back-home-btn");
const tabBtns = document.querySelectorAll(".tab-btn");
const searchInput = document.getElementById("event-search-input");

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
let selectedJoinEvent = null;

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
        <h3 class="event-title">${escapeHtml(event.title)}</h3>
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

function renderHomeEvents() {
  const topTwoUpcoming = eventsData
    .filter((item) => item.status === "upcoming")
    .slice(0, 2);

  if (!topTwoUpcoming.length) {
    homeEventsList.innerHTML = `<div class="empty-state">Upcoming events will be published here.</div>`;
    return;
  }

  homeEventsList.innerHTML = topTwoUpcoming.map(createEventCard).join("");
}

function renderAllEvents() {
  const query = searchInput.value.trim().toLowerCase();

  const filtered = eventsData.filter((item) => {
    const matchesStatus = currentFilter === "all" || item.status === currentFilter;
    const matchesQuery =
      !query ||
      item.title.toLowerCase().includes(query) ||
      item.location.toLowerCase().includes(query) ||
      item.month.toLowerCase().includes(query) ||
      item.day.toLowerCase().includes(query);

    return matchesStatus && matchesQuery;
  });

  if (!filtered.length) {
    allEventsList.innerHTML = `<div class="empty-state">No matching events found.</div>`;
    return;
  }

  allEventsList.innerHTML = filtered.map(createEventCard).join("");
}

function openDetailsModal(eventId) {
  const event = eventsData.find((item) => item.id === eventId);
  if (!event) return;

  detailsTitle.textContent = event.title;
  const paragraphs = (event.details || [])
    .map((para) => `<p>${escapeHtml(para)}</p>`)
    .join("");

  detailsBody.innerHTML = `
    <div class="detail-meta-box">
      <div><strong>Date:</strong> ${escapeHtml(event.day)} ${escapeHtml(event.month)}</div>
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
  const event = eventsData.find((item) => item.id === eventId);
  if (!event || !event.canJoin) return;

  selectedJoinEvent = event;
  joinTitle.textContent = `Join: ${event.title}`;
  joinEventSubtitle.textContent = `${event.day} ${event.month} • ${event.time} • ${event.location}`;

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

homeEventsList.addEventListener("click", handleCardAction);
allEventsList.addEventListener("click", handleCardAction);

viewMoreBtn.addEventListener("click", () => {
  homeSection.classList.add("hidden");
  allEventsPage.classList.remove("hidden");
  renderAllEvents();
});

backHomeBtn.addEventListener("click", () => {
  allEventsPage.classList.add("hidden");
  homeSection.classList.remove("hidden");
});

tabBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    tabBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.getAttribute("data-filter");
    renderAllEvents();
  });
});

searchInput.addEventListener("input", renderAllEvents);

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

renderHomeEvents();
