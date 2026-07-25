/* =========================================================
   AUTH.JS
   Handles customer registration/login/logout and admin login,
   all validated against records stored in Local Storage.
   No passwords ever leave the browser — there is no server to
   send them to. (For a real product these would be hashed;
   this project keeps them in plain text intentionally to stay
   within the "frontend + Local Storage only" scope.)
   ========================================================= */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* ---------- Customer accounts ---------- */

function getUsers() {
  return dbGet(DB_KEYS.users, []);
}

function findUserByEmail(email) {
  return getUsers().find(u => u.email.toLowerCase() === email.toLowerCase());
}

function registerUser({ name, email, phone, password }) {
  const users = getUsers();
  if (findUserByEmail(email)) {
    return { ok: false, error: "An account with this email already exists." };
  }
  const newUser = { id: uid("user"), name, email, phone, password, banned: false, createdAt: new Date().toISOString() };
  users.push(newUser);
  dbSet(DB_KEYS.users, users);
  return { ok: true, user: newUser };
}

function loginUser(email, password) {
  const user = findUserByEmail(email);
  if (!user) return { ok: false, error: "No account found with that email." };
  if (user.banned) return { ok: false, error: "This account has been suspended. Contact support." };
  if (user.password !== password) return { ok: false, error: "Incorrect password." };
  dbSet(DB_KEYS.currentUser, user.id);
  return { ok: true, user };
}

function getCurrentUser() {
  const id = dbGet(DB_KEYS.currentUser, null);
  if (!id) return null;
  return getUsers().find(u => u.id === id) || null;
}

function updateCurrentUser(patch) {
  const users = getUsers();
  const id = dbGet(DB_KEYS.currentUser, null);
  const idx = users.findIndex(u => u.id === id);
  if (idx === -1) return { ok: false, error: "Session expired. Please sign in again." };
  users[idx] = { ...users[idx], ...patch };
  dbSet(DB_KEYS.users, users);
  return { ok: true, user: users[idx] };
}

function logoutUser() {
  dbRemove(DB_KEYS.currentUser);
  window.location.href = "/login.html";
}

/** Redirect to login if nobody is signed in. Call at the top of every dashboard page. */
function requireAuth() {
  const user = getCurrentUser();
  if (!user) {
    window.location.href = "/login.html";
    return null;
  }
  return user;
}

/* ---------- Admin accounts ---------- */

function getAdmins() {
  return dbGet(DB_KEYS.admins, []);
}

function loginAdmin(username, password) {
  const admin = getAdmins().find(a => a.username.toLowerCase() === username.toLowerCase());
  if (!admin) return { ok: false, error: "Unknown admin username." };
  if (admin.password !== password) return { ok: false, error: "Incorrect password." };
  dbSet(DB_KEYS.currentAdmin, admin.username);
  return { ok: true, admin };
}

function getCurrentAdmin() {
  return dbGet(DB_KEYS.currentAdmin, null);
}

function logoutAdmin() {
  dbRemove(DB_KEYS.currentAdmin);
  window.location.href = "/admin/admin-login.html";
}

function requireAdmin() {
  const admin = getCurrentAdmin();
  if (!admin) {
    window.location.href = "/admin/admin-login.html";
    return null;
  }
  return admin;
}

/* =========================================================
   FORM VALIDATION HELPERS — shared by login/register/contact/
   profile/settings forms.
   ========================================================= */

function setFieldError(fieldEl, message) {
  fieldEl.classList.add("has-error");
  const err = fieldEl.querySelector(".field-error");
  if (err) err.textContent = message;
}

function clearFieldError(fieldEl) {
  fieldEl.classList.remove("has-error");
}

function showAlert(alertEl, message, type = "error") {
  alertEl.textContent = message;
  alertEl.className = `alert show alert-${type}`;
}

function hideAlert(alertEl) {
  alertEl.className = "alert";
}