// ============================================================
// ORDERS (customer-facing)
// ============================================================
window.openTrack = function () { document.getElementById('trackModal').classList.add('open'); };
window.closeTrack = function (e) { if (e && e.target !== e.currentTarget) return; document.getElementById('trackModal').classList.remove('open'); };

window.trackOrder = async function () {
  const id = document.getElementById('trackOrderId').value.trim();
  const result = document.getElementById('trackResult');
  if (!id) { result.innerHTML = '<p class="text-red-500">Enter an order ID.</p>'; return; }
  const { data: order, error } = await supabase.from('orders').select('*').eq('id', id).single();
  if (error || !order) { result.innerHTML = '<p class="text-red-500">Order not found.</p>'; return; }
  result.innerHTML = `<div class="bg-gray-100 dark:bg-gray-700 p-4 rounded">
        <p><strong>Order ID:</strong> ${order.id}</p>
        <p><strong>Status:</strong> ${order.status}</p>
        <p><strong>Payment:</strong> ${order.payment_method === 'cod' ? 'Cash on Delivery' : 'Bank Transfer'}</p>
        <p><strong>Total:</strong> LKR ${(order.total || 0).toLocaleString()}</p>
        <p><strong>Items:</strong> ${(order.items || []).map(i => i.name).join(', ')}</p>
    </div>`;
};

// ---------- ORDER STATUS TRACK + NOTIFICATIONS ----------
const ORDER_FLOW = ['Pending', 'Awaiting Payment', 'Confirmed', 'Shipped', 'Delivered'];
function seenStatusMap() { return JSON.parse(localStorage.getItem('seen_order_statuses')) || {}; }
function saveSeenStatusMap(map) { localStorage.setItem('seen_order_statuses', JSON.stringify(map)); }

function orderStatusTrackHtml(status) {
  if (status === 'Cancelled') {
    return `<div class="order-status-track"><div class="seg cancelled"></div><div class="seg cancelled"></div><div class="seg cancelled"></div><div class="seg cancelled"></div></div>`;
  }
  const idx = Math.max(0, ORDER_FLOW.indexOf(status));
  return `<div class="order-status-track">${ORDER_FLOW.slice(1).map((_, i) => `<div class="seg ${i < idx ? 'done' : ''}"></div>`).join('')}</div>`;
}

function updateNotifBadge() {
  const seen = seenStatusMap();
  const unseenCount = (window.userOrdersCache || []).filter(o => seen[o.id] !== o.status).length;
  [['notifBtn', 'notifBadge'], ['notifBtnMobile', 'notifBadgeMobile']].forEach(([btnId, badgeId]) => {
    const btn = document.getElementById(btnId), badge = document.getElementById(badgeId);
    if (!btn || !badge) return;
    btn.classList.toggle('hidden', !window.currentUser);
    btn.classList.toggle('has-updates', unseenCount > 0);
    badge.classList.toggle('hidden', unseenCount === 0);
    if (badgeId === 'notifBadge') badge.textContent = unseenCount;
  });
}

window.openNotifications = function () {
  if (document.getElementById('ordersContainer')) {
    const seen = seenStatusMap();
    (window.userOrdersCache || []).forEach(o => seen[o.id] = o.status);
    saveSeenStatusMap(seen);
    updateNotifBadge();
    document.getElementById('ordersContainer').scrollIntoView({ behavior: 'smooth' });
  } else {
    window.location.href = 'orders.html';
  }
};

async function renderUserOrders() {
  const container = document.getElementById('ordersContainer');
  if (!window.currentUser) { updateNotifBadge(); if (container) container.innerHTML = '<p class="text-gray-500">Please login to view your orders.</p>'; return; }
  const { data, error } = await supabase.from('orders').select('*').eq('user_id', window.currentUser.id).order('created_at', { ascending: false });
  if (error) { if (container) container.innerHTML = '<p class="text-red-500">Error loading orders.</p>'; return; }
  window.userOrdersCache = data || [];
  updateNotifBadge();
  if (!container) return;
  if (!data || !data.length) { container.innerHTML = '<p class="text-gray-500">You have no orders yet.</p>'; return; }
  const seen = seenStatusMap();
  container.innerHTML = data.map(o => {
    const unseen = seen[o.id] !== o.status;
    const statusClass = 'status-' + o.status.replace(/\s+/g, '');
    return `
        <div class="border rounded-lg p-4 mb-4 shadow-sm ${unseen ? 'order-card-unseen' : ''}">
            <div class="flex justify-between items-center"><span class="font-bold">${o.id}</span><span class="order-status-pill ${statusClass}">${o.status}</span></div>
            <p class="mt-1">${new Date(o.created_at).toLocaleDateString()} – LKR ${(o.total || 0).toLocaleString()} · ${o.payment_method === 'cod' ? 'Cash on Delivery' : 'Bank Transfer'}</p>
            <p class="text-sm">${(o.items || []).map(i => i.name).join(', ')}</p>
            ${orderStatusTrackHtml(o.status)}
        </div>
    `;
  }).join('');
  data.forEach(o => seen[o.id] = o.status);
  saveSeenStatusMap(seen);
  updateNotifBadge();
};

// called from auth.js after login state changes, and once on page load
function onUserStateChanged() { renderUserOrders(); renderWishlistPage(); }
document.addEventListener('DOMContentLoaded', () => setTimeout(renderUserOrders, 300));
