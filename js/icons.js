/* =========================================================
   ICONS.JS
   A small hand-authored set of line icons (24x24, stroke-based,
   currentColor) used throughout the site instead of emoji or
   external icon-font libraries. Call icon('name', 'extra-class')
   to get an <svg> string for innerHTML insertion.
   ========================================================= */

const ICONS = {
  flame: `<path d="M12 2c1 3-2 4-2 7a4 4 0 0 0 8 0c0-1.5-.7-2.4-1.3-3.3.6 2-.4 3-1.4 3-1.4 0-1.6-1.4-1-2.7C15 4.3 13.6 3 12 2Z"/><path d="M8.5 12.5A4.5 4.5 0 0 0 12 21a4.8 4.8 0 0 0 4.8-4.8c0-1-.3-1.8-.8-2.5"/>`,
  home: `<path d="M4 11.5 12 4l8 7.5"/><path d="M6 10v9.5a1 1 0 0 0 1 1h3.5V15h3v5.5H17a1 1 0 0 0 1-1V10"/>`,
  menu: `<path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/>`,
  search: `<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.3-4.3"/>`,
  cart: `<circle cx="9.5" cy="20" r="1.4"/><circle cx="17.5" cy="20" r="1.4"/><path d="M3 4h2.4l2 11.2a2 2 0 0 0 2 1.6h8.3a2 2 0 0 0 2-1.6L21 8H6.2"/>`,
  user: `<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c1.4-3.6 4.3-5.5 7.5-5.5s6.1 1.9 7.5 5.5"/>`,
  mail: `<rect x="3.5" y="5.5" width="17" height="13" rx="1.6"/><path d="M4.5 6.5 12 12.5l7.5-6"/>`,
  phone: `<path d="M6 3.5h3l1.3 4-2 1.6a12 12 0 0 0 6 6l1.6-2 4 1.3v3a1.7 1.7 0 0 1-1.9 1.7A16 16 0 0 1 4.3 5.4 1.7 1.7 0 0 1 6 3.5Z"/>`,
  pin: `<path d="M12 21s7-6.3 7-11.5A7 7 0 0 0 5 9.5C5 14.7 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.4"/>`,
  shield: `<path d="M12 3.5 5 6v5.5c0 5 3 8.4 7 9.5 4-1.1 7-4.5 7-9.5V6l-7-2.5Z"/><path d="m9 12 2 2 4-4.2"/>`,
  logout: `<path d="M9 4H6a1.5 1.5 0 0 0-1.5 1.5v13A1.5 1.5 0 0 0 6 20h3"/><path d="M14 15.5 18.5 11 14 6.5"/><path d="M18 11H8.5"/>`,
  grid: `<rect x="4" y="4" width="7" height="7" rx="1.2"/><rect x="13" y="4" width="7" height="7" rx="1.2"/><rect x="4" y="13" width="7" height="7" rx="1.2"/><rect x="13" y="13" width="7" height="7" rx="1.2"/>`,
  edit: `<path d="M5 19.5 5.7 16 16 5.7a2 2 0 0 1 2.8 0l1.5 1.5a2 2 0 0 1 0 2.8L10 20l-3.5.7Z"/><path d="m13.8 7.5 2.7 2.7"/>`,
  trash: `<path d="M5 7h14"/><path d="M9.5 7V5.2a1.2 1.2 0 0 1 1.2-1.2h2.6a1.2 1.2 0 0 1 1.2 1.2V7"/><path d="M7 7l1 12.3a1.5 1.5 0 0 0 1.5 1.4h5a1.5 1.5 0 0 0 1.5-1.4L17 7"/><path d="M10.3 11v6"/><path d="M13.7 11v6"/>`,
  plus: `<path d="M12 5v14"/><path d="M5 12h14"/>`,
  check: `<path d="m5 13 4.5 4.5L19.5 7"/>`,
  clock: `<circle cx="12" cy="12" r="8.3"/><path d="M12 7.5V12l3 2"/>`,
  gear: `<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.2M12 18.3v2.2M20.5 12h-2.2M5.7 12H3.5M17.8 6.2l-1.6 1.6M7.8 16.2l-1.6 1.6M17.8 17.8l-1.6-1.6M7.8 7.8 6.2 6.2"/>`,
  users: `<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19.5c1-3 3-4.6 5.5-4.6s4.5 1.6 5.5 4.6"/><circle cx="17" cy="9" r="2.4"/><path d="M15.5 14.4c2 .2 3.6 1.8 4.4 4.3"/>`,
  list: `<path d="M8 6.5h12"/><path d="M8 12h12"/><path d="M8 17.5h12"/><circle cx="4" cy="6.5" r="1.2"/><circle cx="4" cy="12" r="1.2"/><circle cx="4" cy="17.5" r="1.2"/>`,
  arrowRight: `<path d="M4.5 12h15"/><path d="m13 5.5 6.5 6.5-6.5 6.5"/>`,
  close: `<path d="m6 6 12 12"/><path d="m18 6-12 12"/>`,
  eye: `<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.6"/>`,
  ban: `<circle cx="12" cy="12" r="8.3"/><path d="m6.5 6.5 11 11"/>`,
  chart: `<path d="M4 20V10"/><path d="M11 20V4"/><path d="M18 20v-7"/><path d="M3 20h18"/>`,
  wallet: `<rect x="3.5" y="6.5" width="17" height="12" rx="1.6"/><path d="M3.5 10.5h17"/><circle cx="16.5" cy="14" r="1"/>`,
  filter: `<path d="M4 5.5h16"/><path d="M7.5 12h9"/><path d="M10.5 18.5h3"/>`,
  bell: `<path d="M6 10.5a6 6 0 0 1 12 0c0 3.5 1 4.5 1.5 5.5H4.5C5 15 6 14 6 10.5Z"/><path d="M10 19a2 2 0 0 0 4 0"/>`,
};

/** Return an <svg> string for the given icon name. */
function icon(name, cls = "") {
  const paths = ICONS[name] || "";
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" class="${cls}">${paths}</svg>`;
}