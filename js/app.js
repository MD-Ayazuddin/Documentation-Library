// Home page: reads documents.json and draws one shelf (row of cards) per category.
// Optional field in documents.json: "cover": "covers/my-image.jpg" (replaces the colored cover).

// Two colors per category: [light, dark] used for the cover gradient.
const PALETTE = [["#14b8a6", "#0f3d4c"], ["#f59e0b", "#6b2410"], ["#60a5fa", "#1e2f7a"],
                 ["#f472b6", "#6e1240"], ["#a3e635", "#2f4a12"], ["#a78bfa", "#3f1d84"]];
const shelves = document.getElementById("shelves");
const search = document.getElementById("search");
const chipsBox = document.getElementById("chips");
let allDocs = [];
let activeCategory = "All";

// Make text safe to put inside HTML.
function esc(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// ZIP files download directly. PDF and Markdown open in the reader page.
function linkFor(doc) {
  return doc.type === "zip" ? `href="${esc(doc.file)}" download` : `href="reader.html?id=${encodeURIComponent(doc.id)}"`;
}

function cardHtml(d, colors) {
  const image = d.cover ? `,url('${esc(d.cover)}')` : "";
  const style = `--c1:${colors[0]};--c2:${colors[1]}` + (d.cover ? `;background-image:linear-gradient(transparent 40%,rgba(0,0,0,.6))${image}` : "");
  return `
    <a class="card" ${linkFor(d)}>
      <div class="cover" style="${style}">
        <span class="tag">${esc(d.type.toUpperCase())}</span>
        <h3>${esc(d.title)}</h3>
      </div>
      <p class="desc">${esc(d.description || "")}</p>
    </a>`;
}

function draw() {
  const q = search.value.trim().toLowerCase();
  const categories = [...new Set(allDocs.map(d => d.category))];
  const docs = allDocs.filter(d =>
    (activeCategory === "All" || d.category === activeCategory) &&
    (d.title + " " + d.category + " " + (d.description || "")).toLowerCase().includes(q));

  if (docs.length === 0) {
    shelves.innerHTML = '<p class="empty">No documents found. Try another word or category.</p>';
    return;
  }
  shelves.innerHTML = categories.map((category, i) => {
    const list = docs.filter(d => d.category === category);
    if (list.length === 0) return "";
    const colors = PALETTE[i % PALETTE.length];
    return `<section class="shelf">
      <div class="shelf-head">
        <h2>${esc(category)}</h2><span>${list.length} ${list.length === 1 ? "document" : "documents"}</span>
        <div class="arrows">
          <button type="button" data-dir="-1" aria-label="Scroll left">&lsaquo;</button>
          <button type="button" data-dir="1" aria-label="Scroll right">&rsaquo;</button>
        </div>
      </div>
      <div class="row">${list.map(d => cardHtml(d, colors)).join("")}</div>
    </section>`;
  }).join("");
}

function drawChips() {
  const names = ["All", ...new Set(allDocs.map(d => d.category))];
  chipsBox.innerHTML = names.map(n =>
    `<button type="button" class="chip" aria-pressed="${n === activeCategory}">${esc(n)}</button>`).join("");
}

chipsBox.addEventListener("click", e => {
  if (!e.target.classList.contains("chip")) return;
  activeCategory = e.target.textContent;
  drawChips();
  draw();
});

// Arrow buttons scroll the row next to them.
shelves.addEventListener("click", e => {
  const button = e.target.closest("[data-dir]");
  if (!button) return;
  const row = button.closest(".shelf").querySelector(".row");
  row.scrollBy({ left: Number(button.dataset.dir) * row.clientWidth * 0.8, behavior: "smooth" });
});

search.addEventListener("input", draw);

fetch("documents.json")
  .then(r => r.json())
  .then(docs => { allDocs = docs; drawChips(); draw(); })
  .catch(() => {
    shelves.innerHTML = '<p class="empty">Could not load documents.json. If you opened this file directly, run a local server (see README).</p>';
  });
