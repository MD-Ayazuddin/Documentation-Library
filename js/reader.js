// Reader page: finds the document by ?id=..., then shows it as PDF or Markdown.

const id = new URLSearchParams(location.search).get("id");
const titleEl = document.getElementById("doc-title");
const downloadEl = document.getElementById("download");
const pdfPages = document.getElementById("pdf-pages");
const mdContent = document.getElementById("md-content");

function showError(message) {
  titleEl.textContent = "Document not found";
  mdContent.textContent = message;
}

// PDF: draw every page on a canvas. "zoom" scales the page width.
let pdf = null;
let zoom = 1;

async function renderPdf() {
  pdfPages.innerHTML = "";
  const width = Math.min(window.innerWidth - 32, 900) * zoom;
  for (let n = 1; n <= pdf.numPages; n++) {
    const page = await pdf.getPage(n);
    const base = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({ scale: width / base.width });
    const canvas = document.createElement("canvas");
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    pdfPages.appendChild(canvas);
    await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
  }
}

async function openPdf(url) {
  pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
  pdf = await pdfjsLib.getDocument(url).promise;
  document.getElementById("zoom-controls").hidden = false;
  document.getElementById("zoom-in").onclick = () => { zoom = Math.min(zoom + 0.25, 3); renderPdf(); };
  document.getElementById("zoom-out").onclick = () => { zoom = Math.max(zoom - 0.25, 0.5); renderPdf(); };
  renderPdf();
}

// Markdown: fetch the text and turn it into HTML with marked.js.
async function openMarkdown(url) {
  const text = await (await fetch(url)).text();
  mdContent.innerHTML = marked.parse(text);
}

fetch("documents.json")
  .then(r => r.json())
  .then(docs => {
    const doc = docs.find(d => d.id === id);
    if (!doc) return showError("This document is not in documents.json.");
    document.title = doc.title;
    titleEl.textContent = doc.title;
    downloadEl.href = doc.file;
    if (doc.type === "pdf") return openPdf(doc.file);
    if (doc.type === "md") return openMarkdown(doc.file);
    showError("This file type opens as a download only.");
  })
  .catch(() => showError("Could not load the document. Check the file path in documents.json."));
