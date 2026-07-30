/* =========================================================
   STORAGE.JS
   Every piece of data in this project lives in the browser's
   Local Storage under the "bbqShackReplica_" namespace. This
   file defines the schema, generic read/write helpers, and the
   one-time seed data so the site works the first time it loads
   with no server and no database.
   ========================================================= */

const DB_KEYS = {
  users: "bbqShackReplica_users",
  admins: "bbqShackReplica_admins",
  menu: "bbqShackReplica_menu",
  orders: "bbqShackReplica_orders",
  messages: "bbqShackReplica_messages",
  currentUser: "bbqShackReplica_currentUser",
  currentAdmin: "bbqShackReplica_currentAdmin",
  cartPrefix: "bbqShackReplica_cart_",   // + userId
  theme: "bbqShackReplica_theme",
  seeded: "bbqShackReplica_seeded",
};

/** Read + JSON.parse a key, returning fallback if missing/invalid. */
function dbGet(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch (e) {
    console.warn("dbGet failed for", key, e);
    return fallback;
  }
}

/** JSON.stringify + write a key. */
function dbSet(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function dbRemove(key) {
  localStorage.removeItem(key);
}

/** Simple unique id generator (timestamp + random suffix). */
function uid(prefix = "id") {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function formatCurrency(n) {
  return `$${Number(n).toFixed(2)}`;
}

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) +
    " · " + d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
}

/* =========================================================
   SEED DATA — runs once, only if Local Storage is empty.
   ========================================================= */
function seedDatabase() {
  if (dbGet(DB_KEYS.seeded, false)) return;

  const menu = [
    // ---- Meats ----
    { id: uid("menu"), name: "Smoked Brisket", category: "meat", price: 12.50, description: "14-hour oak-smoked brisket, sliced thick, bark intact.", image: "Smoked Brisket-index.jpg" },
    { id: uid("menu"), name: "St. Louis Ribs", category: "meat", price: 13.00, description: "Dry-rubbed pork ribs, slow smoked and fall-off-bone tender.", image: "St. Louis Ribs-index.jpg" },
    { id: uid("menu"), name: "Pulled Pork", category: "meat", price: 10.50, description: "Hickory-smoked pork shoulder, hand-pulled.", image: "Pulled Pork.jpg" },
    { id: uid("menu"), name: "Smoked Chicken", category: "meat", price: 9.50, description: "Half chicken brined and smoked over applewood.", image: "Smoked Chicken.jpg" },
    { id: uid("menu"), name: "Jalapeño Sausage", category: "meat", price: 8.00, description: "House-made sausage link with a spicy kick.", image: "Jalapeño Sausage.jpg" },
    // ---- Sides ----
    { id: uid("menu"), name: "Mac & Cheese", category: "side", price: 4.00, description: "Baked three-cheese macaroni with a toasted crust.", image: "Mac & Cheese.jpg" },
    { id: uid("menu"), name: "Creamy Coleslaw", category: "side", price: 3.00, description: "Crisp cabbage slaw in a tangy dressing.", image: "Creamy Coleslaw.jpg" },
    { id: uid("menu"), name: "Sweet Cornbread", category: "side", price: 3.00, description: "Skillet-baked cornbread with a touch of honey.", image: "Sweet Cornbread.jpg" },
    { id: uid("menu"), name: "Smoky Baked Beans", category: "side", price: 3.50, description: "Beans simmered with brisket trimmings.", image: "Smoky Baked Beans.jpg" },
    { id: uid("menu"), name: "Seasoned Fries", category: "side", price: 3.50, description: "Hand-cut fries tossed in smokehouse seasoning.", image: "Seasoned Fries.jpg" },
    // ---- Sauces ----
    { id: uid("menu"), name: "Original BBQ Sauce", category: "sauce", price: 0.00, description: "Classic tomato-molasses house sauce.", image: "Original BBQ Sauce.jpg" },
    { id: uid("menu"), name: "Spicy Chipotle Sauce", category: "sauce", price: 0.50, description: "Smoked chipotle peppers with a slow burn.", image: "Spicy Chipotle Sauce.jpg" },
    { id: uid("menu"), name: "Honey Mustard Sauce", category: "sauce", price: 0.50, description: "Sweet and tangy, goes great with chicken.", image: "Honey Mustard Sauce.jpg" },
    { id: uid("menu"), name: "Carolina Vinegar Tang", category: "sauce", price: 0.50, description: "Thin, sharp, and peppery vinegar sauce.", image: "Carolina Vinegar Tang.jpg" },
    // ---- Drinks ----
    { id: uid("menu"), name: "Sweet Tea", category: "drink", price: 2.50, description: "Southern-style iced tea, brewed daily.", image: "Sweet Tea.jpg" },
    { id: uid("menu"), name: "Fresh Lemonade", category: "drink", price: 2.75, description: "Hand-squeezed, lightly sweetened.", image: "Fresh Lemonade.jpg" },
    { id: uid("menu"), name: "Craft Root Beer", category: "drink", price: 2.75, description: "Small-batch root beer, bottled.", image: "Craft Root Beer.jpg" },
    { id: uid("menu"), name: "Bottled Water", category: "drink", price: 1.50, description: "Still water, 500ml.", image: "Bottled Water.jpg" },
  ];

  const admins = [
    { id: uid("admin"), username: "admin", password: "admin123" },
  ];

  dbSet(DB_KEYS.menu, menu);
  dbSet(DB_KEYS.admins, admins);
  dbSet(DB_KEYS.users, []);
  dbSet(DB_KEYS.orders, []);
  dbSet(DB_KEYS.messages, []);
  dbSet(DB_KEYS.seeded, true);
}

// Run the seed check on every page load — it only writes data once.
seedDatabase();

/* =========================================================
   THEME (shared by every page — header + settings page)
   ========================================================= */
function applyStoredTheme() {
  const theme = dbGet(DB_KEYS.theme, "dark");
  document.body.setAttribute("data-theme", theme);
  return theme;
}

function toggleTheme() {
  const current = dbGet(DB_KEYS.theme, "dark");
  const next = current === "dark" ? "light" : "dark";
  dbSet(DB_KEYS.theme, next);
  document.body.setAttribute("data-theme", next);
  return next;
}

applyStoredTheme();