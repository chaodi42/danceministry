// Mobile navigation toggle
const mobileToggle = document.querySelector(".mobile-toggle");
const navLinks = document.querySelector(".nav-links");

if (mobileToggle) {
  mobileToggle.addEventListener("click", () => {
    navLinks.classList.toggle("open");
  });

  // Close menu when clicking a link
  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
    });
  });
}

// Tabs for Videos / Photos
const tabButtons = document.querySelectorAll(".tab-btn");
const tabContents = document.querySelectorAll(".tab-content");

tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const target = btn.dataset.tab;

    tabButtons.forEach((b) => b.classList.remove("active"));
    tabContents.forEach((c) => c.classList.remove("active"));

    btn.classList.add("active");
    document.getElementById(target).classList.add("active");
  });
});

const ANNOUNCEMENT_CSV_URL =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vRuPHt4UtqoTk4hVkfu7zrJ7euGAq306X5n5wqqJOzaLC0MLr4Nd6Axn-oKD1ls1H4VD_1XgyZPYRsx/pub?gid=1303179966&single=true&output=csv";

// Simple CSV parser (handles quoted fields with commas/newlines)
function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else {
      if (ch === '"') inQuotes = true;
      else if (ch === ",") {
        row.push(field);
        field = "";
      } else if (ch === "\n") {
        row.push(field);
        rows.push(row);
        row = [];
        field = "";
      } else if (ch !== "\r") {
        field += ch;
      }
    }
  }
  if (field !== "" || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

async function loadAnnouncements() {
  const container = document.getElementById("announcement-list");
  if (!container) return;

  try {
    const res = await fetch(ANNOUNCEMENT_CSV_URL);
    if (!res.ok) throw new Error("Network error");
    const text = await res.text();
    const rows = parseCSV(text);

    const headers = rows.shift().map(h => h.trim());
    const items = rows
      .filter(r => r.some(cell => cell.trim() !== ""))
      .map(r => {
        const obj = {};
        headers.forEach((h, i) => (obj[h] = (r[i] || "").trim()));
        return obj;
      });

    // Sort newest first by Date
    items.sort((a, b) => new Date(b.Date) - new Date(a.Date));

    container.innerHTML = items
      .map(item => `
        <article class="announcement-item">
          <span class="date">${item.Date}</span>
          <div>
            <h3>${item.Title}</h3>
            <p>${item.Content}</p>
          </div>
        </article>
      `)
      .join("");
  } catch (err) {
    console.error("Failed to load announcements:", err);
    container.innerHTML = `<p class="muted">公告加载失败，请稍后再试。</p>`;
  }
}

document.addEventListener("DOMContentLoaded", loadAnnouncements);

// ===== Video password gates =====
document.querySelectorAll(".video-gate").forEach((gate) => {
  const password = gate.dataset.password;
  const input = gate.querySelector(".gate-input");
  const button = gate.querySelector(".gate-btn");
  const locked = gate.querySelector(".gate-locked");
  const list = gate.querySelector(".video-list");
  const error = gate.querySelector(".gate-error");

  function unlock() {
    if (input.value.trim() === password) {
      locked.hidden = true;
      list.hidden = false;
      error.hidden = true;
    } else {
      error.hidden = false;
    }
  }

  button.addEventListener("click", unlock);

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") unlock();
  });
});
