/* =========================================================
   ADMIN.JS
   Everything the admin side needs: dashboard stats, Manage Menu
   (add/edit/delete), Manage Orders (update status/cancel/delete),
   Manage Users (view/ban/delete). All reads and writes go
   through the same Local Storage helpers used by the customer
   side, since there is only one database: the browser.
   ========================================================= */

/* ---------- Admin Dashboard ---------- */

function initAdminDashboard() {
  const statEl = document.getElementById("adminStatCards");
  if (!statEl) return;
  requireAdmin();

  syncOrderStatuses();
  const orders = getOrders();
  const users = getUsers();
  const revenue = orders.filter(o => o.status !== "Cancelled").reduce((s, o) => s + o.total, 0);
  const pending = orders.filter(o => o.status === "Pending").length;

  statEl.innerHTML = `
    <div class="stat-card"><div class="stat-label">Total Orders</div><div class="stat-value">${orders.length}</div></div>
    <div class="stat-card"><div class="stat-label">Registered Users</div><div class="stat-value">${users.length}</div></div>
    <div class="stat-card"><div class="stat-label">Estimated Revenue</div><div class="stat-value">${formatCurrency(revenue)}</div></div>
    <div class="stat-card"><div class="stat-label">Orders In Kitchen</div><div class="stat-value">${pending}</div></div>
  `;

  const recentEl = document.getElementById("adminRecentOrders");
  if (recentEl) {
    const recent = [...orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);
    recentEl.innerHTML = recent.length ? recent.map(o => {
      const owner = users.find(u => u.id === o.userId);
      return `<tr>
        <td>#${o.id.slice(-6).toUpperCase()}</td>
        <td>${owner ? owner.name : "Deleted user"}</td>
        <td>${formatCurrency(o.total)}</td>
        <td>${badgeHTML(o.status)}</td>
      </tr>`;
    }).join("") : `<tr class="empty-row"><td colspan="4">No orders yet.</td></tr>`;
  }
}

/* ---------- Manage Menu ---------- */

function initAdminMenuPage() {
  const tableBody = document.getElementById("adminMenuBody");
  if (!tableBody) return;
  requireAdmin();

  const form = document.getElementById("menuItemForm");
  const formTitle = document.getElementById("menuFormTitle");
  const cancelEditBtn = document.getElementById("cancelEditBtn");
  let editingId = null;

  function render() {
    const menu = getMenu();
    tableBody.innerHTML = menu.length ? menu.map(item => `
      <tr>
        <td>${item.name}</td>
        <td>${CATEGORY_LABELS[item.category] || item.category}</td>
        <td>${item.price > 0 ? formatCurrency(item.price) : "Free"}</td>
        <td class="table-actions">
          <button class="icon-btn" data-edit="${item.id}" aria-label="Edit">${icon("edit")}</button>
          <button class="icon-btn" data-delete="${item.id}" aria-label="Delete">${icon("trash")}</button>
        </td>
      </tr>`).join("") : `<tr class="empty-row"><td colspan="4">No menu items yet — add your first one.</td></tr>`;
  }

  function resetForm() {
    form.reset();
    editingId = null;
    formTitle.textContent = "Add Menu Item";
    cancelEditBtn.style.display = "none";
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("miName").value.trim();
    const category = document.getElementById("miCategory").value;
    const price = parseFloat(document.getElementById("miPrice").value);
    const description = document.getElementById("miDescription").value.trim();

    if (!name || !category || isNaN(price) || price < 0) return;

    const menu = getMenu();
    if (editingId) {
      const idx = menu.findIndex(m => m.id === editingId);
      if (idx !== -1) menu[idx] = { ...menu[idx], name, category, price, description };
    } else {
      menu.push({ id: uid("menu"), name, category, price, description, image: "" });
    }
    dbSet(DB_KEYS.menu, menu);
    resetForm();
    render();
  });

  cancelEditBtn.addEventListener("click", resetForm);

  tableBody.addEventListener("click", (e) => {
    const editBtn = e.target.closest("[data-edit]");
    const delBtn = e.target.closest("[data-delete]");
    if (editBtn) {
      const item = getMenuItem(editBtn.dataset.edit);
      if (!item) return;
      editingId = item.id;
      document.getElementById("miName").value = item.name;
      document.getElementById("miCategory").value = item.category;
      document.getElementById("miPrice").value = item.price;
      document.getElementById("miDescription").value = item.description;
      formTitle.textContent = `Edit "${item.name}"`;
      cancelEditBtn.style.display = "inline-flex";
      form.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    if (delBtn) {
      if (!confirm("Delete this menu item? This cannot be undone.")) return;
      const menu = getMenu().filter(m => m.id !== delBtn.dataset.delete);
      dbSet(DB_KEYS.menu, menu);
      render();
    }
  });

  render();
}

/* ---------- Manage Orders ---------- */

function initAdminOrdersPage() {
  const tableBody = document.getElementById("adminOrdersBody");
  if (!tableBody) return;
  requireAdmin();

  function render() {
    syncOrderStatuses();
    const orders = [...getOrders()].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const users = getUsers();

    tableBody.innerHTML = orders.length ? orders.map(o => {
      const owner = users.find(u => u.id === o.userId);
      const itemSummary = o.items.map(l => l.type === "plate" ? `${l.qty}× Plate (${l.meat})` : `${l.qty}× ${l.item.name}`).join(", ");
      const isFinal = o.status === "Completed" || o.status === "Cancelled";
      return `
        <tr>
          <td>#${o.id.slice(-6).toUpperCase()}</td>
          <td>${owner ? owner.name : "Deleted user"}</td>
          <td style="max-width:220px;font-size:0.82rem;color:var(--color-text-dim);">${itemSummary}</td>
          <td>${formatCurrency(o.total)}</td>
          <td>${badgeHTML(o.status)}</td>
          <td class="table-actions">
            <select class="status-select" data-status-for="${o.id}" ${isFinal ? "disabled" : ""} style="padding:6px 8px;border-radius:4px;background:var(--color-bg);color:var(--color-cream);border:1px solid var(--color-border);">
              <option value="Pending" ${o.status === "Pending" ? "selected" : ""}>Pending</option>
              <option value="Preparing" ${o.status === "Preparing" ? "selected" : ""}>Preparing</option>
              <option value="Completed" ${o.status === "Completed" ? "selected" : ""}>Completed</option>
            </select>
            <button class="icon-btn" data-cancel="${o.id}" aria-label="Cancel order" ${o.status === "Cancelled" ? "disabled" : ""}>${icon("close")}</button>
            <button class="icon-btn" data-delete-order="${o.id}" aria-label="Delete order">${icon("trash")}</button>
          </td>
        </tr>`;
    }).join("") : `<tr class="empty-row"><td colspan="6">No orders placed yet.</td></tr>`;
  }

  tableBody.addEventListener("change", (e) => {
    const select = e.target.closest("[data-status-for]");
    if (!select) return;
    const orders = getOrders();
    const order = orders.find(o => o.id === select.dataset.statusFor);
    if (!order) return;
    order.status = select.value;
    // Manually overriding status also nudges createdAt so the automatic
    // time-based simulation doesn't immediately overwrite the admin's choice.
    order.createdAt = new Date().toISOString();
    if (select.value === "Preparing") order.createdAt = new Date(Date.now() - STAGE_PREPARING_AFTER).toISOString();
    if (select.value === "Completed") order.createdAt = new Date(Date.now() - STAGE_COMPLETED_AFTER).toISOString();
    saveOrders(orders);
    render();
  });

  tableBody.addEventListener("click", (e) => {
    const cancelBtn = e.target.closest("[data-cancel]");
    const delBtn = e.target.closest("[data-delete-order]");
    if (cancelBtn) {
      const orders = getOrders();
      const order = orders.find(o => o.id === cancelBtn.dataset.cancel);
      if (order) { order.status = "Cancelled"; saveOrders(orders); render(); }
    }
    if (delBtn) {
      if (!confirm("Permanently delete this order?")) return;
      const orders = getOrders().filter(o => o.id !== delBtn.dataset.deleteOrder);
      saveOrders(orders);
      render();
    }
  });

  render();
  setInterval(render, 5000);
}

/* ---------- Manage Users ---------- */

function initAdminUsersPage() {
  const tableBody = document.getElementById("adminUsersBody");
  if (!tableBody) return;
  requireAdmin();

  function render() {
    const users = getUsers();
    const orders = getOrders();
    tableBody.innerHTML = users.length ? users.map(u => {
      const orderCount = orders.filter(o => o.userId === u.id).length;
      return `
        <tr>
          <td>${u.name}</td>
          <td>${u.email}</td>
          <td>${u.phone || "—"}</td>
          <td>${orderCount}</td>
          <td>${u.banned
            ? `<span class="badge badge-cancelled">${icon("ban")} Banned</span>`
            : `<span class="badge badge-completed">${icon("check")} Active</span>`}</td>
          <td class="table-actions">
            <button class="icon-btn" data-toggle-ban="${u.id}" aria-label="Toggle ban">${icon(u.banned ? "check" : "ban")}</button>
            <button class="icon-btn" data-delete-user="${u.id}" aria-label="Delete user">${icon("trash")}</button>
          </td>
        </tr>`;
    }).join("") : `<tr class="empty-row"><td colspan="6">No registered users yet.</td></tr>`;
  }

  tableBody.addEventListener("click", (e) => {
    const banBtn = e.target.closest("[data-toggle-ban]");
    const delBtn = e.target.closest("[data-delete-user]");
    if (banBtn) {
      const users = getUsers();
      const u = users.find(u => u.id === banBtn.dataset.toggleBan);
      if (u) { u.banned = !u.banned; dbSet(DB_KEYS.users, users); render(); }
    }
    if (delBtn) {
      if (!confirm("Delete this user account? Their order history will remain for records.")) return;
      const users = getUsers().filter(u => u.id !== delBtn.dataset.deleteUser);
      dbSet(DB_KEYS.users, users);
      render();
    }
  });

  render();
}

/* ---------- Contact messages (admin can optionally review) ---------- */
function getMessages() {
  return dbGet(DB_KEYS.messages, []);
}