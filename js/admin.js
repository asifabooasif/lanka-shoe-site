// ============================================================
// ADMIN — product CRUD now actually writes to Supabase.
// Access here is UI-only convenience; real protection must come
// from Supabase Row Level Security policies on products/orders/users
// restricted to rows where auth.uid() has role='admin' in `users`.
// See README.md in this project for the exact SQL.
// ============================================================
let coupons = JSON.parse(localStorage.getItem('coupons')) || [];
let orders = [];

async function guardAdminPage() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) { window.location.href = 'index.html'; return false; }
  await loadUserProfile(user);
  if (!window.isAdmin) { showToast('Admin access required.'); window.location.href = 'index.html'; return false; }
  return true;
}

document.addEventListener('DOMContentLoaded', async () => {
  if (document.body.dataset.page !== 'admin') return;
  const ok = await guardAdminPage();
  if (!ok) return;
  await loadProducts();
  await loadAllOrders();
  await loadUsersList();
  renderActivityLog();
  renderCoupons();
  updateAdminDashboard();

  document.querySelectorAll('.menu-item[data-admin-tab]').forEach(item => {
    item.addEventListener('click', function () {
      document.querySelectorAll('.menu-item').forEach(m => m.classList.remove('active'));
      this.classList.add('active');
      const tab = this.dataset.adminTab;
      document.querySelectorAll('.admin-tab-content').forEach(el => el.classList.remove('active'));
      document.querySelector(`.admin-tab-content[data-admin-content="${tab}"]`).classList.add('active');
      if (tab === 'analytics') renderAnalytics();
    });
  });
});

function updateAdminDashboard() {
  const totalOrders = document.getElementById('adminTotalOrders');
  if (!totalOrders) return;
  document.getElementById('adminTotalOrders').textContent = orders.length;
  document.getElementById('adminTotalProducts').textContent = window.products.length;
  document.getElementById('adminTotalRevenue').textContent = 'LKR ' + orders.reduce((s, o) => s + (o.total || 0), 0).toLocaleString();
  const uniqueCustomers = new Set(orders.map(o => o.customer_email)).size;
  document.getElementById('adminTotalUsers').textContent = uniqueCustomers;

  document.getElementById('adminRecentOrders').innerHTML = orders.slice(0, 5).map(o =>
    `<div class="flex justify-between border-b py-2 text-sm"><span>${o.id} — ${o.customer_email}</span><span>${o.status}</span></div>`
  ).join('') || '<p class="text-gray-500 text-sm">No orders yet.</p>';

  renderAdminProductTable();
  renderInventoryTable();
}

// ---------- PRODUCTS (real CRUD) ----------
function renderAdminProductTable() {
  const table = document.getElementById('adminProductTableBody');
  if (!table) return;
  table.innerHTML = window.products.map(p => `
        <tr class="border-b">
            <td class="py-2"><img src="${p.image}" class="w-10 h-10 object-cover rounded" /></td>
            <td>${p.name}</td><td>LKR ${p.price.toLocaleString()}</td><td>${p.stock}</td>
            <td><button onclick="editProduct('${p.id}')" class="text-gold mr-2">Edit</button><button onclick="deleteProduct('${p.id}')" class="text-red-500">Delete</button></td>
        </tr>`).join('');
}

window.toggleProductForm = function () {
  document.getElementById('productFormTitle').textContent = 'Add New Product';
  document.getElementById('editProductId').value = '';
  ['pName', 'pPrice', 'pStock', 'pBrand', 'pMaterial', 'pColor', 'pSize', 'pImage', 'pDescription', 'pVideo', 'pVendor', 'pDigitalLink'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
  document.getElementById('productFormContainer').classList.remove('hidden');
};
window.cancelProductForm = function () { document.getElementById('productFormContainer').classList.add('hidden'); };

window.editProduct = function (id) {
  const p = window.products.find(pr => pr.id === id);
  if (!p) return;
  document.getElementById('productFormTitle').textContent = 'Edit Product';
  document.getElementById('editProductId').value = p.id;
  document.getElementById('pName').value = p.name || '';
  document.getElementById('pCategory').value = p.category || 'men';
  document.getElementById('pPrice').value = p.price || '';
  document.getElementById('pStock').value = p.stock || '';
  document.getElementById('pBrand').value = p.brand || '';
  document.getElementById('pMaterial').value = p.material || '';
  document.getElementById('pColor').value = p.color || '';
  document.getElementById('pSize').value = p.size || '';
  document.getElementById('pBadge').value = p.badge || '';
  document.getElementById('pImage').value = p.image || '';
  document.getElementById('pDescription').value = p.description || '';
  document.getElementById('productFormContainer').classList.remove('hidden');
  document.getElementById('productFormContainer').scrollIntoView({ behavior: 'smooth' });
};

window.saveProduct = async function () {
  const id = document.getElementById('editProductId').value;
  const name = document.getElementById('pName').value.trim();
  const price = parseFloat(document.getElementById('pPrice').value);
  const stock = parseInt(document.getElementById('pStock').value) || 0;
  if (!name || !price) { showToast('Name and price are required.'); return; }

  const payload = {
    name,
    category: document.getElementById('pCategory').value,
    price, stock,
    brand: document.getElementById('pBrand').value.trim(),
    material: document.getElementById('pMaterial').value.trim(),
    color: document.getElementById('pColor').value.trim(),
    size: document.getElementById('pSize').value.trim(),
    badge: document.getElementById('pBadge').value,
    image: document.getElementById('pImage').value.trim() || 'https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=600&h=400&fit=crop',
    description: document.getElementById('pDescription').value.trim()
  };

  if (id) {
    const { error } = await supabase.from('products').update(payload).eq('id', id);
    if (error) { showToast('Error saving: ' + error.message); return; }
    showToast('Product updated.');
    logActivity('Updated product: ' + name);
  } else {
    payload.id = 'p' + Date.now() + Math.random().toString(36).substr(2, 4);
    const { error } = await supabase.from('products').insert([payload]);
    if (error) { showToast('Error saving: ' + error.message); return; }
    showToast('Product created.');
    logActivity('Created product: ' + name);
  }
  document.getElementById('productFormContainer').classList.add('hidden');
  await loadProducts();
  updateAdminDashboard();
};

window.deleteProduct = async function (id) {
  if (!confirm('Delete product?')) return;
  const { error } = await supabase.from('products').delete().eq('id', id);
  if (error) { showToast('Error deleting'); return; }
  window.products = window.products.filter(p => p.id !== id);
  renderAdminProductTable();
  updateAdminDashboard();
  logActivity('Deleted product: ' + id);
  showToast('Deleted');
};

// ---------- ORDERS ----------
async function loadAllOrders() {
  const { data, error } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
  if (error) { showToast('Error loading orders'); return; }
  orders = data || [];
  renderAdminOrders();
}
function renderAdminOrders() {
  const container = document.getElementById('orderAdminContainer');
  if (!container) return;
  if (!orders.length) { container.innerHTML = '<p class="text-gray-500">No orders yet.</p>'; return; }
  container.innerHTML = orders.map(o => `
        <div class="border p-3 my-2 rounded-lg flex flex-wrap justify-between items-center gap-2">
            <div><span class="font-semibold">${o.id}</span> — ${o.customer_email} — LKR ${(o.total || 0).toLocaleString()}
            <span class="text-gray-400 text-xs">(${o.payment_method === 'cod' ? 'COD' : 'Bank Transfer'})</span></div>
            <select onchange="updateOrderStatus('${o.id}', this.value)" class="border rounded px-2 py-1 text-sm">
                ${['Pending', 'Awaiting Payment', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'].map(s => `<option value="${s}" ${o.status === s ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
        </div>`).join('');
}
window.updateOrderStatus = async function (id, status) {
  const { error } = await supabase.from('orders').update({ status }).eq('id', id);
  if (error) { showToast('Error updating order'); return; }
  const o = orders.find(o => o.id === id);
  if (o) o.status = status;
  showToast('Order ' + id + ' → ' + status);
  logActivity('Order ' + id + ' status set to ' + status);
  updateAdminDashboard();
};

// ---------- ANALYTICS ----------
let charts = {};
const CHART_GOLD = '#c9a961', CHART_GOLD_DARK = '#a8863f', CHART_ELECTRIC = '#22d3ee', CHART_NAVY = '#1a1a2e';
const CHART_PALETTE = [CHART_GOLD, CHART_ELECTRIC, '#7c3aed', '#16a34a', '#dc2626', '#2563eb', '#a8863f'];

function ordersInRange(days) {
  if (days === 'all') return orders;
  const cutoff = Date.now() - Number(days) * 24 * 60 * 60 * 1000;
  return orders.filter(o => o.created_at && new Date(o.created_at).getTime() >= cutoff);
}

function destroyChart(id) { if (charts[id]) { charts[id].destroy(); delete charts[id]; } }

function renderAnalytics() {
  const canvasIds = ['chartRevenue', 'chartStatus', 'chartTopProducts', 'chartPayment'];
  if (canvasIds.some(id => !document.getElementById(id))) return;
  if (typeof Chart === 'undefined') return;

  const range = document.getElementById('analyticsRange')?.value || '14';
  const scoped = ordersInRange(range);
  document.getElementById('analyticsEmptyNote').classList.toggle('hidden', scoped.length > 0);

  const revenue = scoped.reduce((s, o) => s + (o.total || 0), 0);
  document.getElementById('anStatRevenue').textContent = 'LKR ' + revenue.toLocaleString();
  document.getElementById('anStatOrders').textContent = scoped.length;
  document.getElementById('anStatAOV').textContent = 'LKR ' + Math.round(scoped.length ? revenue / scoped.length : 0).toLocaleString();
  const delivered = scoped.filter(o => o.status === 'Delivered').length;
  document.getElementById('anStatFulfilled').textContent = scoped.length ? Math.round((delivered / scoped.length) * 100) + '%' : '0%';

  // ----- Revenue trend (daily, over the selected range) -----
  const days = range === 'all'
    ? Math.max(1, Math.ceil((Date.now() - Math.min(...scoped.map(o => o.created_at ? new Date(o.created_at).getTime() : Date.now()), Date.now())) / 86400000))
    : Number(range);
  const labels = [];
  const totals = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    const key = d.toISOString().slice(0, 10);
    labels.push(d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }));
    totals.push(scoped.filter(o => (o.created_at || '').slice(0, 10) === key).reduce((s, o) => s + (o.total || 0), 0));
  }
  destroyChart('chartRevenue');
  charts.chartRevenue = new Chart(document.getElementById('chartRevenue'), {
    type: 'line',
    data: { labels, datasets: [{ label: 'Revenue (LKR)', data: totals, borderColor: CHART_GOLD, backgroundColor: 'rgba(201,169,97,.15)', fill: true, tension: .35, pointRadius: 2 }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }
  });

  // ----- Orders by status -----
  const statuses = ['Pending', 'Awaiting Payment', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];
  const statusCounts = statuses.map(s => scoped.filter(o => o.status === s).length);
  destroyChart('chartStatus');
  charts.chartStatus = new Chart(document.getElementById('chartStatus'), {
    type: 'doughnut',
    data: { labels: statuses, datasets: [{ data: statusCounts, backgroundColor: CHART_PALETTE }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 11 } } } } }
  });

  // ----- Top products by revenue -----
  const revenueByProduct = {};
  scoped.forEach(o => (o.items || []).forEach(it => {
    revenueByProduct[it.name] = (revenueByProduct[it.name] || 0) + (it.price || 0) * (it.qty || 1);
  }));
  const topEntries = Object.entries(revenueByProduct).sort((a, b) => b[1] - a[1]).slice(0, 5);
  destroyChart('chartTopProducts');
  charts.chartTopProducts = new Chart(document.getElementById('chartTopProducts'), {
    type: 'bar',
    data: { labels: topEntries.map(e => e[0]), datasets: [{ label: 'Revenue (LKR)', data: topEntries.map(e => e[1]), backgroundColor: CHART_ELECTRIC, borderRadius: 6 }] },
    options: { responsive: true, maintainAspectRatio: false, indexAxis: 'y', plugins: { legend: { display: false } }, scales: { x: { beginAtZero: true } } }
  });

  // ----- Payment method split -----
  const bank = scoped.filter(o => o.payment_method !== 'cod').length;
  const cod = scoped.filter(o => o.payment_method === 'cod').length;
  destroyChart('chartPayment');
  charts.chartPayment = new Chart(document.getElementById('chartPayment'), {
    type: 'pie',
    data: { labels: ['Bank Transfer', 'Cash on Delivery'], datasets: [{ data: [bank, cod], backgroundColor: [CHART_GOLD, CHART_NAVY] }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }
  });
}
window.renderAnalytics = renderAnalytics;

// ---------- INVENTORY ----------
function renderInventoryTable() {
  const table = document.getElementById('inventoryTableBody');
  if (!table) return;
  table.innerHTML = window.products.map(p => {
    const s = getStockStatus(p.stock);
    return `<tr class="border-b"><td class="py-2">${p.name}</td><td>${p.stock}</td><td><span class="stock-badge ${s.cls}">${s.label}</span></td></tr>`;
  }).join('');
}

// ---------- USERS ----------
async function loadUsersList() {
  const table = document.getElementById('adminUserTableBody');
  if (!table) return;
  const { data, error } = await supabase.from('users').select('email, role, points');
  if (error) { table.innerHTML = '<tr><td colspan="4" class="text-red-500 py-2">Error loading users.</td></tr>'; return; }
  table.innerHTML = (data || []).map(u => {
    const userOrders = orders.filter(o => o.customer_email === u.email).length;
    return `<tr class="border-b"><td class="py-2">${u.email}</td><td>${u.role}</td><td>${userOrders}</td><td>${u.points || 0}</td></tr>`;
  }).join('');
}

// ---------- ACTIVITY LOG ----------
function renderActivityLog() {
  const container = document.getElementById('activityLogContainer');
  if (!container) return;
  if (!activityLog.length) { container.innerHTML = '<p class="text-gray-500">No activity yet.</p>'; return; }
  container.innerHTML = activityLog.map(a => `<div class="border-b pb-1"><span class="text-gray-400">${a.timestamp}</span> — ${a.action} <span class="text-gray-400">(${a.user})</span></div>`).join('');
}
window.clearActivityLog = function () { activityLog = []; saveActivityLog(); renderActivityLog(); showToast('Activity log cleared.'); };

// ---------- BULK IMPORT/EXPORT ----------
window.exportProducts = function () {
  const blob = new Blob([JSON.stringify(window.products, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'lanka-shoe-products.json';
  a.click();
};
window.importProducts = async function () {
  const file = document.getElementById('importFile').files[0];
  if (!file) { showToast('Choose a JSON file first.'); return; }
  const text = await file.text();
  let items;
  try { items = JSON.parse(text); } catch { showToast('Invalid JSON file.'); return; }
  if (!Array.isArray(items)) { showToast('JSON must be an array of products.'); return; }
  const { error } = await supabase.from('products').upsert(items);
  if (error) { showToast('Import failed: ' + error.message); return; }
  showToast(`Imported ${items.length} products.`);
  logActivity(`Bulk-imported ${items.length} products`);
  await loadProducts();
  updateAdminDashboard();
};

// ---------- COUPONS (kept local — wire to a `coupons` table later if needed) ----------
function saveCoupons() { localStorage.setItem('coupons', JSON.stringify(coupons)); }
window.addCoupon = function () {
  const code = document.getElementById('couponCode')?.value.trim();
  const discount = parseFloat(document.getElementById('couponDiscount')?.value);
  if (!code || !discount) { showToast('Coupon code and discount % are required.'); return; }
  coupons.push({
    code, discount,
    minOrder: parseFloat(document.getElementById('couponMinOrder')?.value) || 0,
    expiry: document.getElementById('couponExpiry')?.value || null,
    limit: parseInt(document.getElementById('couponLimit')?.value) || null
  });
  saveCoupons(); renderCoupons();
  showToast('Coupon added.');
};
function renderCoupons() {
  const container = document.getElementById('couponList');
  if (!container) return;
  container.innerHTML = coupons.map((c, i) => `<div class="flex justify-between border-b py-2 text-sm"><span>${c.code} — ${c.discount}% off (min LKR ${c.minOrder})</span><button onclick="removeCoupon(${i})" class="text-red-500">Remove</button></div>`).join('') || '<p class="text-gray-500 text-sm">No coupons yet.</p>';
}
window.removeCoupon = function (i) { coupons.splice(i, 1); saveCoupons(); renderCoupons(); };

// ---------- SETTINGS ----------
window.saveSettings = function () {
  const settings = {};
  document.querySelectorAll('.setting-group input, .setting-group textarea').forEach(el => { settings[el.id] = el.type === 'checkbox' ? el.checked : el.value; });
  localStorage.setItem('site_settings', JSON.stringify(settings));
  showToast('Settings saved locally. Wire these into the homepage/footer once you\'re happy with them.');
};
