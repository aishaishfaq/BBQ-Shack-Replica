/* =========================================================
   CART.JS
   Each signed-in user has their own cart stored under
   bbqShackReplica_cart_<userId>. A cart line is either:
     - a "plate" built from the combo builder: { type:'plate', meat, sides:[..], sauce, price, qty }
     - a "single" menu item added directly:   { type:'single', item, price, qty }
   The base plate fee (fixed cost of a plate before toppings)
   is defined once here so pricing logic isn't duplicated.
   ========================================================= */

const BASE_PLATE_FEE = 3.00;

function cartKey(userId) {
  return `${DB_KEYS.cartPrefix}${userId}`;
}

function getCart(userId) {
  return dbGet(cartKey(userId), []);
}

function saveCart(userId, cart) {
  dbSet(cartKey(userId), cart);
}

function cartTotal(cart) {
  return cart.reduce((sum, line) => sum + line.price * line.qty, 0);
}

function cartCount(cart) {
  return cart.reduce((sum, line) => sum + line.qty, 0);
}

function addSingleItemToCart(userId, menuItem, qty = 1) {
  const cart = getCart(userId);
  const existing = cart.find(l => l.type === "single" && l.item.id === menuItem.id);
  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({ lineId: uid("line"), type: "single", item: menuItem, price: menuItem.price, qty });
  }
  saveCart(userId, cart);
  return cart;
}

function addPlateToCart(userId, plate) {
  const cart = getCart(userId);
  cart.push({ lineId: uid("line"), type: "plate", ...plate, qty: 1 });
  saveCart(userId, cart);
  return cart;
}

function updateLineQty(userId, lineId, delta) {
  const cart = getCart(userId);
  const line = cart.find(l => l.lineId === lineId);
  if (!line) return cart;
  line.qty = Math.max(1, line.qty + delta);
  saveCart(userId, cart);
  return cart;
}

function removeLine(userId, lineId) {
  const cart = getCart(userId).filter(l => l.lineId !== lineId);
  saveCart(userId, cart);
  return cart;
}

function clearCart(userId) {
  saveCart(userId, []);
}

/* =========================================================
   COMBO BUILDER — dashboard/cart.html
   ========================================================= */

function initComboBuilder() {
  const builderRoot = document.getElementById("comboBuilder");
  if (!builderRoot) return;

  const user = requireAuth();
  if (!user) return;

  const meats = getMenuByCategory("meat");
  const sides = getMenuByCategory("side");
  const sauces = getMenuByCategory("sauce");

  let selectedMeat = null;
  let selectedSides = [];
  let selectedSauce = null;

  const meatWrap = document.getElementById("meatOptions");
  const sideWrap = document.getElementById("sideOptions");
  const sauceWrap = document.getElementById("sauceOptions");
  const summaryEl = document.getElementById("builderSummary");
  const addPlateBtn = document.getElementById("addPlateBtn");

  function tileHTML(item, selected, disabled) {
    return `<div class="option-tile ${selected ? "selected" : ""} ${disabled ? "disabled" : ""}" data-id="${item.id}">
      <span>${item.name}</span>
      <span class="opt-price">${item.price > 0 ? "+" + formatCurrency(item.price) : "Free"}</span>
    </div>`;
  }

  function renderOptions() {
    meatWrap.innerHTML = meats.map(m => tileHTML(m, selectedMeat === m.id, false)).join("");
    sideWrap.innerHTML = sides.map(s => {
      const isSelected = selectedSides.includes(s.id);
      const disabled = !isSelected && selectedSides.length >= 2;
      return tileHTML(s, isSelected, disabled);
    }).join("");
    sauceWrap.innerHTML = sauces.map(s => tileHTML(s, selectedSauce === s.id, false)).join("");
    renderSummary();
  }

  function currentPrice() {
    let total = BASE_PLATE_FEE;
    if (selectedMeat) total += getMenuItem(selectedMeat).price;
    selectedSides.forEach(id => total += getMenuItem(id).price);
    if (selectedSauce) total += getMenuItem(selectedSauce).price;
    return total;
  }

  function renderSummary() {
    const meatName = selectedMeat ? getMenuItem(selectedMeat).name : "Not selected";
    const sideNames = selectedSides.length ? selectedSides.map(id => getMenuItem(id).name).join(", ") : "Not selected";
    const sauceName = selectedSauce ? getMenuItem(selectedSauce).name : "Not selected";
    const ready = selectedMeat && selectedSides.length === 2 && selectedSauce;

    summaryEl.innerHTML = `
      <div class="summary-line"><span>Base plate</span><span>${formatCurrency(BASE_PLATE_FEE)}</span></div>
      <div class="summary-line"><span>Meat</span><span>${meatName}</span></div>
      <div class="summary-line"><span>Sides (${selectedSides.length}/2)</span><span>${sideNames}</span></div>
      <div class="summary-line"><span>Sauce</span><span>${sauceName}</span></div>
      <div class="summary-line total"><span>Plate total</span><span>${formatCurrency(currentPrice())}</span></div>
    `;
    addPlateBtn.disabled = !ready;
    addPlateBtn.style.opacity = ready ? "1" : "0.5";
    addPlateBtn.style.cursor = ready ? "pointer" : "not-allowed";
  }

  meatWrap.addEventListener("click", (e) => {
    const tile = e.target.closest(".option-tile");
    if (!tile) return;
    selectedMeat = tile.dataset.id;
    renderOptions();
  });

  sideWrap.addEventListener("click", (e) => {
    const tile = e.target.closest(".option-tile");
    if (!tile || tile.classList.contains("disabled")) return;
    const id = tile.dataset.id;
    if (selectedSides.includes(id)) {
      selectedSides = selectedSides.filter(s => s !== id);
    } else if (selectedSides.length < 2) {
      selectedSides.push(id);
    }
    renderOptions();
  });

  sauceWrap.addEventListener("click", (e) => {
    const tile = e.target.closest(".option-tile");
    if (!tile) return;
    selectedSauce = tile.dataset.id;
    renderOptions();
  });

  addPlateBtn.addEventListener("click", () => {
    if (!(selectedMeat && selectedSides.length === 2 && selectedSauce)) return;
    const plate = {
      meat: getMenuItem(selectedMeat).name,
      sides: selectedSides.map(id => getMenuItem(id).name),
      sauce: getMenuItem(selectedSauce).name,
      price: currentPrice(),
    };
    addPlateToCart(user.id, plate);
    selectedMeat = null;
    selectedSides = [];
    selectedSauce = null;
    renderOptions();
    renderCartList();
    flashConfirmation();
  });

  function flashConfirmation() {
    const note = document.getElementById("builderNote");
    if (!note) return;
    note.classList.add("show");
    setTimeout(() => note.classList.remove("show"), 2200);
  }

  /* ---------- Cart list (right column, below summary) ---------- */
  function renderCartList() {
    const listEl = document.getElementById("cartList");
    const totalEl = document.getElementById("cartGrandTotal");
    const checkoutBtn = document.getElementById("checkoutBtn");
    if (!listEl) return;

    const cart = getCart(user.id);
    if (cart.length === 0) {
      listEl.innerHTML = `<p style="color:var(--color-text-dim);font-size:0.9rem;">Your cart is empty. Build a plate or add a drink from the menu.</p>`;
      totalEl.textContent = formatCurrency(0);
      checkoutBtn.disabled = true;
      checkoutBtn.style.opacity = "0.5";
      return;
    }

    listEl.innerHTML = cart.map(line => {
      const label = line.type === "plate"
        ? `Smoke Plate — ${line.meat}`
        : line.item.name;
      const sub = line.type === "plate"
        ? `${line.sides.join(" + ")} · ${line.sauce}`
        : CATEGORY_LABELS[line.item.category];
      return `
        <div class="cart-item-row" data-line="${line.lineId}">
          <div class="cart-item-info">
            <strong>${label}</strong>
            <span>${sub}</span>
          </div>
          <div class="qty-controls">
            <button data-qty-down="${line.lineId}" aria-label="Decrease quantity">−</button>
            <span>${line.qty}</span>
            <button data-qty-up="${line.lineId}" aria-label="Increase quantity">+</button>
          </div>
          <div style="font-family:var(--font-mono);color:var(--color-amber);min-width:64px;text-align:right;">
            ${formatCurrency(line.price * line.qty)}
          </div>
          <button class="icon-btn" data-remove="${line.lineId}" aria-label="Remove item">${icon("close")}</button>
        </div>`;
    }).join("");

    totalEl.textContent = formatCurrency(cartTotal(cart));
    checkoutBtn.disabled = false;
    checkoutBtn.style.opacity = "1";

    listEl.querySelectorAll("[data-qty-up]").forEach(b => b.addEventListener("click", () => {
      updateLineQty(user.id, b.dataset.qtyUp, 1); renderCartList();
    }));
    listEl.querySelectorAll("[data-qty-down]").forEach(b => b.addEventListener("click", () => {
      updateLineQty(user.id, b.dataset.qtyDown, -1); renderCartList();
    }));
    listEl.querySelectorAll("[data-remove]").forEach(b => b.addEventListener("click", () => {
      removeLine(user.id, b.dataset.remove); renderCartList();
    }));
  }

  document.getElementById("checkoutBtn")?.addEventListener("click", () => {
    const cart = getCart(user.id);
    if (cart.length === 0) return;
    const order = placeOrder(user.id, cart);
    window.location.href = `/dashboard/orders.html?placed=${order.id}`;
  });

  renderOptions();
  renderCartList();
}