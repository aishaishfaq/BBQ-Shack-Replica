/* =========================================================
   ILLUSTRATIONS.JS
   Flat, hand-authored SVG illustrations used in place of stock
   photography — keeps the palette consistent and avoids any
   copyright/licensing concern with third-party images.
   ========================================================= */

/** Large hero illustration: a smoker/grill scene. */
function heroIllustration() {
  return `
  <svg viewBox="0 0 420 380" fill="none" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="210" cy="330" rx="150" ry="18" fill="#100D0B"/>
    <rect x="90" y="130" width="200" height="130" rx="26" fill="#5C4033"/>
    <rect x="90" y="130" width="200" height="130" rx="26" stroke="#241C15" stroke-width="3"/>
    <rect x="95" y="150" width="190" height="8" fill="#3E2C20"/>
    <rect x="95" y="215" width="190" height="8" fill="#3E2C20"/>
    <circle cx="270" cy="195" r="12" fill="#1C1917" stroke="#F4A300" stroke-width="3"/>
    <rect x="105" y="230" width="60" height="16" rx="4" fill="#1C1917"/>
    <rect x="110" y="258" width="10" height="40" rx="3" fill="#241C15"/>
    <rect x="260" y="258" width="10" height="40" rx="3" fill="#241C15"/>
    <rect x="150" y="258" width="10" height="45" rx="3" fill="#241C15"/>
    <rect x="220" y="258" width="10" height="45" rx="3" fill="#241C15"/>
    <rect x="290" y="70" width="26" height="70" rx="6" fill="#D2691E"/>
    <rect x="290" y="70" width="26" height="70" rx="6" stroke="#241C15" stroke-width="3"/>
    <g opacity="0.85">
      <path d="M303 68c-10-12 8-18 0-32" stroke="#C9BCA9" stroke-width="6" stroke-linecap="round"/>
      <path d="M312 50c-12-10 6-20-4-34" stroke="#C9BCA9" stroke-width="6" stroke-linecap="round" opacity="0.6"/>
    </g>
    <ellipse cx="190" cy="264" rx="70" ry="10" fill="#F4A300" opacity="0.18"/>
    <path d="M182 245c3 6-4 8-4 14a8 8 0 0 0 16 0c0-3-1.4-4.8-2.6-6.6 1.2 4-0.8 6-2.8 6-2.8 0-3.2-2.8-2-5.4-2.5-2.2-5-4.6-4.6-8Z" fill="#F4A300"/>
  </svg>`;
}

/** Small food-category illustrations used as dish-art placeholders on menu/featured cards. */
function dishIllustration(category) {
  const key = (category || "").toLowerCase();
  const map = {
    meat: `
      <svg viewBox="0 0 200 150" xmlns="http://www.w3.org/2000/svg">
        <rect width="200" height="150" fill="#241C15"/>
        <ellipse cx="100" cy="80" rx="70" ry="42" fill="#B3452B"/>
        <ellipse cx="100" cy="80" rx="70" ry="42" fill="none" stroke="#7A2E1D" stroke-width="3"/>
        <path d="M50 60c20 10 80 10 100 0" stroke="#7A2E1D" stroke-width="3" fill="none" opacity="0.6"/>
        <path d="M45 90c25 14 85 14 110 0" stroke="#7A2E1D" stroke-width="3" fill="none" opacity="0.6"/>
        <circle cx="70" cy="70" r="3" fill="#F4A300"/>
        <circle cx="120" cy="95" r="3" fill="#F4A300"/>
        <circle cx="140" cy="65" r="2.4" fill="#F4A300"/>
      </svg>`,
    side: `
      <svg viewBox="0 0 200 150" xmlns="http://www.w3.org/2000/svg">
        <rect width="200" height="150" fill="#241C15"/>
        <path d="M40 95a60 24 0 0 0 120 0Z" fill="#F4A300"/>
        <ellipse cx="100" cy="95" rx="60" ry="24" fill="none" stroke="#5C4033" stroke-width="4"/>
        <ellipse cx="100" cy="88" rx="52" ry="17" fill="#F5EBDD" opacity="0.9"/>
        <circle cx="80" cy="86" r="3" fill="#D2691E"/>
        <circle cx="112" cy="90" r="3" fill="#D2691E"/>
        <circle cx="96" cy="82" r="2.4" fill="#6B8E23"/>
      </svg>`,
    sauce: `
      <svg viewBox="0 0 200 150" xmlns="http://www.w3.org/2000/svg">
        <rect width="200" height="150" fill="#241C15"/>
        <rect x="82" y="40" width="36" height="18" rx="4" fill="#5C4033"/>
        <path d="M78 58h44l6 12v40a10 10 0 0 1-10 10H82a10 10 0 0 1-10-10V70Z" fill="#B3452B"/>
        <rect x="70" y="80" width="60" height="10" fill="#F5EBDD" opacity="0.85"/>
      </svg>`,
    drink: `
      <svg viewBox="0 0 200 150" xmlns="http://www.w3.org/2000/svg">
        <rect width="200" height="150" fill="#241C15"/>
        <path d="M78 50h44l-8 66a8 8 0 0 1-8 7H94a8 8 0 0 1-8-7Z" fill="#F4A300"/>
        <rect x="74" y="42" width="52" height="12" rx="3" fill="#5C4033"/>
        <rect x="96" y="20" width="8" height="26" rx="3" fill="#F5EBDD"/>
      </svg>`,
  };
  return map[key] || map.meat;
}

/** Small ambient smoke divider used between sections. */
function smokeDividerSVG() {
  return `
  <svg class="smoke-divider" viewBox="0 0 1200 48" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M0 24c60-16 120 16 180 0s120-16 180 0 120 16 180 0 120-16 180 0 120 16 180 0 120-16 180 0 120 16 180 0"
      stroke="currentColor" stroke-width="1.4" fill="none" opacity="0.5"/>
  </svg>`;
}