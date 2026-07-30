/* =========================================================
   MENU.JS
   Read access to the menu (stored under bbqShackReplica_menu)
   plus the rendering logic for the public Menu page and the
   "Featured" grid on the Home page. Admin CRUD for the menu
   lives in admin.js.
   ========================================================= */

const CATEGORY_LABELS = {
  meat: "Smoked Meats",
  side: "Sides",
  sauce: "Sauces",
  drink: "Drinks",
};

function getMenu() {
  return dbGet(DB_KEYS.menu, []);
}

function getMenuItem(id) {
  return getMenu().find(m => m.id === id) || null;
}

function getMenuByCategory(category) {
  return getMenu().filter(m => m.category === category);
}

/** Build one menu card's markup. `withAddButton` controls whether a
 *  standalone "Add to cart" button is shown (used for drinks/sides
 *  browsed directly, as opposed to items picked inside the combo builder). */
function menuCardHTML(item, withAddButton) {
  const addBtn = withAddButton
    ? `<button class="btn btn-primary btn-sm" data-add-item="${item.id}" style="margin-top:14px;width:100%;">
         ${icon("cart")} Add to Cart
       </button>`
    : "";
  return `
    <article class="card" data-category="${item.category}" data-name="${item.name.toLowerCase()}">
<div class="dish-art">${item.image ? `<img src="${item.image}" alt="${item.name}" class="dish-img">` : dishIllustration(item.category)}</div>      <div class="eyebrow">${CATEGORY_LABELS[item.category] || item.category}</div>
      <h3 class="dish-name">${item.name}</h3>
      <div class="dish-price">${item.price > 0 ? formatCurrency(item.price) : "Included"}</div>
      <p class="dish-desc">${item.description}</p>
      ${addBtn}
    </article>`;
}

/* ---------- Menu page (menu.html) ---------- */

function initMenuPage() {
  const grid = document.getElementById("menuGrid");
  if (!grid) return;

  const searchInput = document.getElementById("menuSearch");
  const chips = document.querySelectorAll(".chip[data-filter]");
  let activeFilter = "all";

  function render() {
    const query = (searchInput.value || "").toLowerCase().trim();
    const items = getMenu().filter(item => {
      const matchesCategory = activeFilter === "all" || item.category === activeFilter;
      const matchesQuery = !query || item.name.toLowerCase().includes(query) || item.description.toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });

    if (items.length === 0) {
      grid.innerHTML = `<div class="menu-empty">No dishes match your search. Try a different keyword or filter.</div>`;
      return;
    }
    grid.innerHTML = items.map(item => menuCardHTML(item, true)).join("");
  }

  chips.forEach(chip => {
    chip.addEventListener("click", () => {
      chips.forEach(c => c.classList.remove("active"));
      chip.classList.add("active");
      activeFilter = chip.dataset.filter;
      render();
    });
  });

  searchInput.addEventListener("input", render);

  grid.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-add-item]");
    if (!btn) return;
    const item = getMenuItem(btn.dataset.addItem);
    if (!item) return;
    const user = getCurrentUser();
    if (!user) {
      window.location.href = "/login.html";
      return;
    }
    addSingleItemToCart(user.id, item);
    btn.innerHTML = `${icon("check")} Added to Cart`;
    setTimeout(() => { btn.innerHTML = `${icon("cart")} Add to Cart`; }, 1400);
  });

  render();
}

/* ---------- Featured grid on Home page ---------- */

function initFeaturedGrid() {
  const grid = document.getElementById("featuredGrid");
  if (!grid) return;
  const menu = getMenu();
  const featured = [
    menu.find(m => m.name === "Smoked Brisket"),
    menu.find(m => m.name === "St. Louis Ribs"),
    menu.find(m => m.name === "Pulled Pork"),
  ].filter(Boolean);
  grid.innerHTML = featured.map(item => menuCardHTML(item, false)).join("");
}