# Techfest 2026-27 landing page (concept)

A static landing page concept for Techfest, IIT Bombay (techfest.org). No 3D assets and no build step.

## Run
Open `index.html` in a browser, or run `python3 -m http.server` and visit http://localhost:8000.

## Idea
The hero is a 2D canvas LED dot-matrix wall that spells "30" for the 30th edition, a nod to the 2018 Guinness record for most LEDs lit at once. Hover lights nearby dots, click sends a pulse.

Sections: countdown to 16 Dec 2026, count-up stats, filterable competitions, zonal-to-finale path, 1998 to 2026 timeline, contact.

## Notes
- Content comes from public listings and news about the 2026-27 edition; verify against techfest.org before publishing.
- Respects `prefers-reduced-motion`, keyboard focus is visible, layout works down to mobile.
- Stack: HTML, CSS, vanilla JS. Fonts: Bricolage Grotesque and Hanken Grotesk (Google Fonts).
