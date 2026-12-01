# Documentation Library

## Run on your computer
Browsers block loading JSON from a file, so use a small server:

    python -m http.server 8000

Then open http://localhost:8000

## Add a document
1. Copy the file into the `docs/` folder.
2. Add one entry to `documents.json`:

       {
         "id": "nmap-basics",
         "title": "Nmap Basics",
         "category": "Networking",
         "type": "pdf",
         "file": "docs/nmap-basics.pdf",
         "description": "Short line shown on the card."
       }

   - `id` must be unique, with no spaces.
   - `type` is `pdf`, `md` or `zip`.
   - A new `category` name automatically creates a new shelf.
3. Commit and push to GitHub.

## Put it live on GitHub Pages
Repo Settings > Pages > Deploy from branch > main > / (root).
