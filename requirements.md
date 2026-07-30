# Requirements

BBQ Shack Replica is a **frontend-only** project. It uses no package manager, no external libraries, and no backend, so there is no `requirements.txt` or `package.json` in the traditional sense. Instead, here is everything needed to run it:

## System Requirements
- A modern web browser with `localStorage` support (any recent version of Chrome, Firefox, Edge, or Safari)
- No Node.js, Python, database, or server software required
- No internet connection required after the files are downloaded (fully offline-capable)

## Dependencies
- **None.** All HTML, CSS, and JavaScript is hand-written with no external frameworks, libraries, or CDN imports.

## Recommended Tools (optional, for development only)
| Tool | Purpose |
|---|---|
| Visual Studio Code | Code editor |
| VS Code "Live Server" extension | Local preview with auto-reload |
| Git | Version control / cloning the repository |

## How to Run
1. Clone or download the repository.
2. Open `index.html` in any browser — either directly (double-click) or via Live Server for auto-reload during development.
3. That's it. No install step, no build step, no `npm install`.

## Browser Storage Note
This project relies entirely on `localStorage` for persistence. Ensure the browser being used does not have `localStorage` disabled (some private/incognito modes restrict it). Data will persist across page refreshes but is specific to the browser and device it was created on.
