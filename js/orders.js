/* =========================================================
   ORDERS.JS
   Orders are created from the cart and stored in
   bbqShackReplica_orders. Kitchen progress (Pending →
   Preparing → Completed) is simulated on the client: each
   order carries a createdAt timestamp, and its live status is
   derived from elapsed time using getOrderStatus(). A
   setInterval on pages that display orders re-checks this
   every few seconds so the status bar advances on its own,
   the way a real kitchen display would, without needing a
   server. The computed status is also written back to Local
   Storage so it is consistent everywhere (admin side included).
   ========================================================= */

const ORDER_STAGES = ["Pending", "Preparing", "Completed"];
// Time thresholds (ms) from order creation.
const STAGE_PREPARING_AFTER = 20 * 1000; // 20s
const STAGE_COMPLETED_AFTER = 50 * 1000; // 50s

function getOrders() {
  return dbGet(DB_KEYS.orders, []);
}

function saveOrders(orders) {
  dbSet(DB_KEYS.orders, orders);
}

/** Pure function: derive the current status of an order from elapsed time,
 *  unless it has been manually set to "Cancelled" by an admin. */
function getOrderStatus(order) {
  if (order.status === "Cancelled") return "Cancelled";
  const elapsed = Date.now() - new Date(order.createdAt).getTime();
  if (elapsed >= STAGE_COMPLETED_AFTER) return "Completed";
  if (elapsed >= STAGE_PREPARING_AFTER) return "Preparing";
  return "Pending";
}

/** Recompute + persist live status for every non-cancelled order.
 *  Called via setInterval wherever orders are displayed. */
function syncOrderStatuses() {
  const orders = getOrders();
  let changed = false;
  orders.forEach(o => {
    const live = getOrderStatus(o);
    if (o.status !== live) { o.status = live; changed = true; }
  });
  if (changed) saveOrders(orders);
  return orders;
}

function placeOrder(userId, cartLines) {
  const orders = getOrders();
  const order = {
    id: uid("order"),
    userId,
    items: cartLines,
    total: cartTotal(cartLines),
    status: "Pending",
    createdAt: new Date().toISOString(),
  };
  orders.push(order);
  saveOrders(orders);
  clearCart(userId);
  return order;
}

function badgeHTML(status) {
  const cls = status.toLowerCase();
  return `<span class="badge badge-${cls}">${icon("clock", "")}${status}</span>`;
}

function trackerHTML(status) {
  if (status === "Cancelled") {
    return `<div class="badge badge-cancelled" style="margin-top:8px;">${icon("close")} Order cancelled</div>`;
  }
  const currentIdx = ORDER_STAGES.indexOf(status);
  return `<div class="tracker">
    ${ORDER_STAGES.map((stage, i) => {
      const state = i < currentIdx ? "done" : i === currentIdx ? "current" : "";
      return `<div class="tracker-step ${state}">
        <div class="tracker-line"></div>
        <div class="tracker-dot"></div>
        <div class="tracker-label">${stage}</div>
      </div>`;
    }).join("")}
  </div>`;
}

/* ---------- User order history page (dashboard/orders.html) ---------- */

function initOrdersPage() {
  const listEl = document.getElementById("ordersList");
  if (!listEl) return;
  const user = requireAuth();
  if (!user) return;

  const params = new URLSearchParams(window.location.search);
  const justPlaced = params.get("placed");

  function render() {
    syncOrderStatuses();
    const orders = getOrders().filter(o => o.userId === user.id).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    if (orders.length === 0) {
      listEl.innerHTML = `<div class="panel" style="text-align:center;color:var(--color-text-dim);">
        You haven't placed an order yet. Head to the <a href="/dashboard/cart.html" style="color:var(--color-amber);">Cart</a> to build a plate.
      </div>`;
      return;
    }

    listEl.innerHTML = orders.map(o => {
      const itemSummary = o.items.map(l => {
        const label = l.type === "plate" ? `Smoke Plate (${l.meat})` : l.item.name;
        return `${l.qty}× ${label}`;
      }).join(", ");
      return `
        <div class="panel ${o.id === justPlaced ? "" : ""}">
          <div class="panel-head">
            <div>
              <h3>Order #${o.id.slice(-6).toUpperCase()}</h3>
              <p style="font-size:0.82rem;margin-top:4px;">${formatDate(o.createdAt)}</p>
            </div>
            ${badgeHTML(o.status)}
          </div>
          <p style="font-size:0.9rem;margin-bottom:14px;">${itemSummary}</p>
          ${trackerHTML(o.status)}
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:16px;">
            <span style="font-size:0.85rem;color:var(--color-text-dim);">Total</span>
            <strong style="font-family:var(--font-mono);color:var(--color-amber);">${formatCurrency(o.total)}</strong>
          </div>
        </div>`;
    }).join("");
  }

  render();
  setInterval(render, 4000); // live kitchen-status simulation
}

/* ---------- Dashboard overview "recent orders" widget ---------- */

function initDashboardOverview() {
  const el = document.getElementById("recentOrders");
  const statCards = document.getElementById("userStatCards");
  if (!el && !statCards) return;
  const user = requireAuth();
  if (!user) return;

  syncOrderStatuses();
  const orders = getOrders().filter(o => o.userId === user.id).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  if (statCards) {
    const totalSpent = orders.reduce((s, o) => s + o.total, 0);
    const active = orders.filter(o => o.status === "Pending" || o.status === "Preparing").length;
    statCards.innerHTML = `
      <div class="stat-card"><div class="stat-label">Total Orders</div><div class="stat-value">${orders.length}</div></div>
      <div class="stat-card"><div class="stat-label">Active Orders</div><div class="stat-value">${active}</div></div>
      <div class="stat-card"><div class="stat-label">Total Spent</div><div class="stat-value">${formatCurrency(totalSpent)}</div></div>
      <div class="stat-card"><div class="stat-label">Cart Items</div><div class="stat-value">${cartCount(getCart(user.id))}</div></div>
    `;
  }

  if (el) {
    const recent = orders.slice(0, 3);
    if (recent.length === 0) {
      el.innerHTML = `<p style="color:var(--color-text-dim);font-size:0.9rem;">No orders yet — your next smoke plate is one click away.</p>`;
    } else {
      el.innerHTML = recent.map(o => `
        <div class="cart-item-row">
          <div class="cart-item-info">
            <strong>Order #${o.id.slice(-6).toUpperCase()}</strong>
            <span>${formatDate(o.createdAt)}</span>
          </div>
          ${badgeHTML(o.status)}
        </div>`).join("");
    }
  }
}