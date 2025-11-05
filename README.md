# Weather Cards Grid — Manual Entry

Run:
1. Open `d:\Assignment 1\index.html` in your browser (no server required).
2. Use the form to add weather cards. Cards persist via localStorage.

Features:
- Form for City (required), Country, Unit, Temperature, Feels like, Condition, Humidity, Wind and Wind Unit.
- Add card, remove per-card, clear all (with confirm).
- Local persistence across reloads.
- Responsive grid: 1 / 2 / 3 columns depending on width.
- Friendly time-ago and simple icons based on condition text.
- Basic validation and inline error messages.
- Accessible labels and focus styles.

Testing checklist:
- Add three valid cities and verify layout at different widths.
- Remove middle card and refresh to confirm persistence.
- Try invalid input (empty city, non-numeric numbers) to see errors.
- Clear all and confirm empty state appears.

Deliverables you should produce locally:
- Zip this folder `d:\Assignment 1`.
- Take one desktop and one mobile-width screenshot of the app.
- Record a 30–45s screen capture demonstrating add, remove, clear, and refresh persistence.

Notes:
- No network calls, no APIs, no external libraries.
- If you want icons other than the included emoji, replace condIcon mapping in `app.js`.
