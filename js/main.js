/* =========================================================
   MAIN.JS
   Shared UI behavior loaded on every page (nav toggle, theme
   button, active nav link, footer year, header auth state) plus
   the form handlers for pages that don't have their own module:
   Login, Register, Contact, Profile, Settings.
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  renderDataIcons();
  wireNavToggle();
  wireThemeButton();
  highlightActiveNav();
  setFooterYear();
  updateHeaderAuthState();

  initContactForm();
  initLoginForm();
  initRegisterForm();
  initAdminLoginForm();
  initProfileForm();
  initSettingsForm();

  // Page-specific modules (each checks for its own root element and
  // exits immediately if it isn't on the current page).
  if (typeof initFeaturedGrid === "function") initFeaturedGrid();
  if (typeof initMenuPage === "function") initMenuPage();
  if (typeof initComboBuilder === "function") initComboBuilder();
  if (typeof initOrdersPage === "function") initOrdersPage();
  if (typeof initDashboardOverview === "function") initDashboardOverview();
  if (typeof initAdminDashboard === "function") initAdminDashboard();
  if (typeof initAdminMenuPage === "function") initAdminMenuPage();
  if (typeof initAdminOrdersPage === "function") initAdminOrdersPage();
  if (typeof initAdminUsersPage === "function") initAdminUsersPage();
});

/* ---------- Fill any static [data-icon] placeholders with SVG markup ---------- */
function renderDataIcons() {
  document.querySelectorAll("[data-icon]").forEach(el => {
    el.innerHTML = icon(el.dataset.icon, el.dataset.iconClass || "");
  });
}

/* ---------- Nav toggle (mobile) ---------- */
function wireNavToggle() {
  const toggle = document.querySelector(".nav-toggle");
  const wrap = document.querySelector(".nav-wrap");
  if (!toggle || !wrap) return;
  toggle.addEventListener("click", () => wrap.classList.toggle("menu-open"));
}

/* ---------- Theme button (header icon + settings switch share this) ---------- */
function wireThemeButton() {
  document.querySelectorAll("[data-theme-toggle]").forEach(btn => {
    btn.addEventListener("click", () => {
      const next = toggleTheme();
      document.querySelectorAll("[data-theme-switch-input]").forEach(input => {
        input.checked = next === "light";
      });
    });
  });
}

/* ---------- Active nav link based on current path ---------- */
function highlightActiveNav() {
  const path = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a[data-nav]").forEach(a => {
    if (a.dataset.nav === path) a.classList.add("active");
  });
}

function setFooterYear() {
  document.querySelectorAll("[data-year]").forEach(el => el.textContent = new Date().getFullYear());
}

/* ---------- Header reflects signed-in state ---------- */
function updateHeaderAuthState() {
  const slot = document.getElementById("headerAuthSlot");
  if (!slot) return;
  const user = typeof getCurrentUser === "function" ? getCurrentUser() : null;
  if (user) {
    slot.innerHTML = `
      <a href="/dashboard/dashboard.html" class="icon-btn" aria-label="Dashboard">${icon("user")}</a>
      <button class="icon-btn" id="headerLogoutBtn" aria-label="Sign out">${icon("logout")}</button>
    `;
    document.getElementById("headerLogoutBtn").addEventListener("click", logoutUser);
  } else {
    slot.innerHTML = `<a href="/login.html" class="btn btn-ghost btn-sm">Sign In</a>`;
  }
}

/* =========================================================
   CONTACT FORM
   ========================================================= */
function initContactForm() {
  const form = document.getElementById("contactForm");
  if (!form) return;
  const alertEl = document.getElementById("contactAlert");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    hideAlert(alertEl);

    const nameField = document.getElementById("cName").closest(".field");
    const emailField = document.getElementById("cEmail").closest(".field");
    const msgField = document.getElementById("cMessage").closest(".field");
    [nameField, emailField, msgField].forEach(clearFieldError);

    const name = document.getElementById("cName").value.trim();
    const email = document.getElementById("cEmail").value.trim();
    const message = document.getElementById("cMessage").value.trim();
    let valid = true;

    if (!name) { setFieldError(nameField, "Please enter your name."); valid = false; }
    if (!EMAIL_RE.test(email)) { setFieldError(emailField, "Enter a valid email address."); valid = false; }
    if (message.length < 10) { setFieldError(msgField, "Message should be at least 10 characters."); valid = false; }
    if (!valid) return;

    const messages = dbGet(DB_KEYS.messages, []);
    messages.push({ id: uid("msg"), name, email, message, date: new Date().toISOString() });
    dbSet(DB_KEYS.messages, messages);

    form.reset();
    showAlert(alertEl, "Message sent — our team will get back to you shortly.", "success");
  });
}

/* =========================================================
   LOGIN FORM (customer)
   ========================================================= */
function initLoginForm() {
  const form = document.getElementById("loginForm");
  if (!form) return;
  const alertEl = document.getElementById("loginAlert");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    hideAlert(alertEl);
    const email = document.getElementById("lEmail").value.trim();
    const password = document.getElementById("lPassword").value;

    if (!EMAIL_RE.test(email) || !password) {
      showAlert(alertEl, "Enter a valid email and password.", "error");
      return;
    }
    const result = loginUser(email, password);
    if (!result.ok) {
      showAlert(alertEl, result.error, "error");
      return;
    }
    window.location.href = "/dashboard/dashboard.html";
  });
}

/* =========================================================
   REGISTER FORM (customer)
   ========================================================= */
function initRegisterForm() {
  const form = document.getElementById("registerForm");
  if (!form) return;
  const alertEl = document.getElementById("registerAlert");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    hideAlert(alertEl);

    const nameField = document.getElementById("rName").closest(".field");
    const emailField = document.getElementById("rEmail").closest(".field");
    const phoneField = document.getElementById("rPhone").closest(".field");
    const passField = document.getElementById("rPassword").closest(".field");
    const confirmField = document.getElementById("rConfirm").closest(".field");
    [nameField, emailField, phoneField, passField, confirmField].forEach(clearFieldError);

    const name = document.getElementById("rName").value.trim();
    const email = document.getElementById("rEmail").value.trim();
    const phone = document.getElementById("rPhone").value.trim();
    const password = document.getElementById("rPassword").value;
    const confirm = document.getElementById("rConfirm").value;
    let valid = true;

    if (name.length < 2) { setFieldError(nameField, "Please enter your full name."); valid = false; }
    if (!EMAIL_RE.test(email)) { setFieldError(emailField, "Enter a valid email address."); valid = false; }
    if (phone.length < 7) { setFieldError(phoneField, "Enter a valid phone number."); valid = false; }
    if (password.length < 6) { setFieldError(passField, "Password must be at least 6 characters."); valid = false; }
    if (confirm !== password) { setFieldError(confirmField, "Passwords do not match."); valid = false; }
    if (!valid) return;

    const result = registerUser({ name, email, phone, password });
    if (!result.ok) {
      showAlert(alertEl, result.error, "error");
      return;
    }
    dbSet(DB_KEYS.currentUser, result.user.id);
    window.location.href = "/dashboard/dashboard.html";
  });
}

/* =========================================================
   ADMIN LOGIN FORM
   ========================================================= */
function initAdminLoginForm() {
  const form = document.getElementById("adminLoginForm");
  if (!form) return;
  const alertEl = document.getElementById("adminLoginAlert");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    hideAlert(alertEl);
    const username = document.getElementById("aUsername").value.trim();
    const password = document.getElementById("aPassword").value;
    if (!username || !password) {
      showAlert(alertEl, "Enter both username and password.", "error");
      return;
    }
    const result = loginAdmin(username, password);
    if (!result.ok) {
      showAlert(alertEl, result.error, "error");
      return;
    }
    window.location.href = "/admin/admin-dashboard.html";
  });
}

/* =========================================================
   PROFILE FORM (dashboard/profile.html)
   ========================================================= */
function initProfileForm() {
  const form = document.getElementById("profileForm");
  if (!form) return;
  const user = requireAuth();
  if (!user) return;
  const alertEl = document.getElementById("profileAlert");

  document.getElementById("pName").value = user.name;
  document.getElementById("pEmail").value = user.email;
  document.getElementById("pPhone").value = user.phone || "";
  const initialsEl = document.getElementById("profileInitials");
  if (initialsEl) initialsEl.textContent = user.name.slice(0, 1).toUpperCase();
  document.querySelectorAll("[data-user-name]").forEach(el => el.textContent = user.name);
  document.querySelectorAll("[data-user-avatar]").forEach(el => el.textContent = user.name.slice(0, 1).toUpperCase());

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    hideAlert(alertEl);
    const nameField = document.getElementById("pName").closest(".field");
    const emailField = document.getElementById("pEmail").closest(".field");
    const phoneField = document.getElementById("pPhone").closest(".field");
    [nameField, emailField, phoneField].forEach(clearFieldError);

    const name = document.getElementById("pName").value.trim();
    const email = document.getElementById("pEmail").value.trim();
    const phone = document.getElementById("pPhone").value.trim();
    let valid = true;

    if (name.length < 2) { setFieldError(nameField, "Please enter your full name."); valid = false; }
    if (!EMAIL_RE.test(email)) { setFieldError(emailField, "Enter a valid email address."); valid = false; }
    if (phone.length < 7) { setFieldError(phoneField, "Enter a valid phone number."); valid = false; }
    const dupe = findUserByEmail(email);
    if (dupe && dupe.id !== user.id) { setFieldError(emailField, "Another account already uses this email."); valid = false; }
    if (!valid) return;

    updateCurrentUser({ name, email, phone });
    showAlert(alertEl, "Profile updated successfully.", "success");
  });
}

/* =========================================================
   SETTINGS PAGE (dashboard/settings.html)
   ========================================================= */
function initSettingsForm() {
  const passForm = document.getElementById("passwordForm");
  const themeInput = document.getElementById("themeSwitchInput");
  const deleteBtn = document.getElementById("deleteAccountBtn");

  if (themeInput) {
    themeInput.checked = dbGet(DB_KEYS.theme, "dark") === "light";
  }

  if (passForm) {
    const user = requireAuth();
    if (!user) return;
    const alertEl = document.getElementById("passwordAlert");

    passForm.addEventListener("submit", (e) => {
      e.preventDefault();
      hideAlert(alertEl);
      const current = document.getElementById("sCurrentPassword").value;
      const next = document.getElementById("sNewPassword").value;
      const confirm = document.getElementById("sConfirmPassword").value;

      if (current !== user.password) {
        showAlert(alertEl, "Current password is incorrect.", "error");
        return;
      }
      if (next.length < 6) {
        showAlert(alertEl, "New password must be at least 6 characters.", "error");
        return;
      }
      if (next !== confirm) {
        showAlert(alertEl, "New passwords do not match.", "error");
        return;
      }
      updateCurrentUser({ password: next });
      passForm.reset();
      showAlert(alertEl, "Password changed successfully.", "success");
    });
  }

  if (deleteBtn) {
    deleteBtn.addEventListener("click", () => {
      const user = getCurrentUser();
      if (!user) return;
      if (!confirm("Delete your account permanently? This cannot be undone.")) return;
      const users = getUsers().filter(u => u.id !== user.id);
      dbSet(DB_KEYS.users, users);
      dbRemove(cartKey(user.id));
      logoutUser();
    });
  }
}