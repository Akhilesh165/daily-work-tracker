# WorkLog — Daily Work Tracker

A sleek, dark-themed daily work tracker that runs entirely in the browser — no backend, no dependencies, no build step. Just open `index.html` and start logging.

![WorkLog Screenshot](screenshot.png)

## Features

- **Log tasks** with category, priority, start/end time, and notes
- **Track hours** automatically calculated from time entries
- **Weekly bar chart** showing your activity over the past 7 days
- **Streak counter** to keep you motivated
- **Filter tasks** by status (All / In Progress / Done)
- **Edit tasks** via a clean modal
- **Export to CSV** for any date
- **Persistent storage** via `localStorage` — your data survives page refreshes
- Fully **responsive** — works on mobile too

## Getting Started

### Option 1 — Open directly

1. Clone or download this repository
2. Open `index.html` in any modern browser
3. Done — no install needed

```bash
git clone https://github.com/YOUR_USERNAME/daily-work-tracker.git
cd daily-work-tracker
open index.html   # macOS
# or double-click index.html on Windows/Linux
```

### Option 2 — GitHub Pages (host it free)

1. Push this repo to GitHub
2. Go to **Settings → Pages**
3. Set source to `main` branch, `/ (root)`
4. Your tracker will be live at `https://YOUR_USERNAME.github.io/daily-work-tracker`

### Option 3 — Local server (optional)

```bash
# Python 3
python -m http.server 8080

# Node.js (npx)
npx serve .
```

Then open `http://localhost:8080`.

## Project Structure

```
daily-work-tracker/
├── index.html   # App shell & markup
├── style.css    # All styles (dark theme, responsive)
├── app.js       # App logic, localStorage, rendering
└── README.md    # This file
```

## Tech Stack

- Vanilla HTML, CSS, JavaScript — zero dependencies
- Google Fonts: [Syne](https://fonts.google.com/specimen/Syne) + [Space Mono](https://fonts.google.com/specimen/Space+Mono)
- `localStorage` for persistence

## Data & Privacy

All data is stored **only in your browser's `localStorage`**. Nothing is sent to any server. Clearing your browser data will erase your tasks.

## Customization

- **Categories**: Edit the `<select>` options in `index.html` and add matching `.badge-yourcat` styles in `style.css`
- **Colors**: Change CSS variables at the top of `style.css` (e.g. swap `--accent: #c8ff00` for any color)
- **Fonts**: Replace the Google Fonts link in `index.html`

## License

MIT — free to use, modify, and distribute.