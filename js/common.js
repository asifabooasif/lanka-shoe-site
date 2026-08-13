// ============================================================
// COMMON HELPERS
// ============================================================
let activityLog = JSON.parse(localStorage.getItem('activity_log')) || [];
let recentViews = JSON.parse(localStorage.getItem('recently_viewed')) || [];

function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._timeout);
  t._timeout = setTimeout(() => t.classList.remove('show'), 3000);
}

function saveActivityLog() { localStorage.setItem('activity_log', JSON.stringify(activityLog)); }
function logActivity(action) {
  const entry = { timestamp: new Date().toLocaleString(), action, user: (window.currentUser ? window.currentUser.email : 'Guest') };
  activityLog.unshift(entry);
  if (activityLog.length > 100) activityLog.pop();
  saveActivityLog();
}

function saveRecent() { localStorage.setItem('recently_viewed', JSON.stringify(recentViews)); }
window.clearRecentlyViewed = function () { recentViews = []; saveRecent(); renderRecentlyViewed(); };
function renderRecentlyViewed() {
  const container = document.getElementById('recentlyViewedContainer');
  if (!container) return;
  if (!recentViews.length) { container.innerHTML = '<p class="text-gray-500 col-span-full">No recent views.</p>'; return; }
  const items = recentViews.map(id => (window.products || []).find(p => p.id === id)).filter(Boolean);
  container.innerHTML = items.map(p => `<div class="product-card p-2" onclick="openProductDetail('${p.id}')"><img src="${p.image}" class="w-full h-32 object-cover rounded" /><div class="text-xs font-semibold mt-1">${p.name}</div><div class="text-gold font-bold text-xs">LKR ${p.price.toLocaleString()}</div></div>`).join('');
}

function getStockStatus(stock) {
  if (stock <= 0) return { label: 'Out of Stock', cls: 'stock-out' };
  if (stock < 10) return { label: 'Low Stock', cls: 'stock-low' };
  return { label: 'In Stock', cls: 'stock-in' };
}
function getBadgeClass(badge) {
  if (badge === 'new') return 'badge-new';
  if (badge === 'sale') return 'badge-sale';
  if (badge === 'bestseller') return 'badge-bestseller';
  if (badge === 'limited') return 'badge-limited';
  return '';
}
function getProductPrice(product, size, color) {
  if (size && color && product.variants) {
    const v = product.variants.find(v => v.size === size && v.color === color);
    if (v) return v.price;
  }
  return product.price;
}
function generateOrderId() { return 'ORD-' + String(Date.now()).slice(-6); }

window.toggleDarkMode = function () {
  document.body.classList.toggle('dark');
  document.querySelectorAll('.dark-toggle i').forEach(icon => {
    icon.className = document.body.classList.contains('dark') ? 'fas fa-sun' : 'fas fa-moon';
  });
  localStorage.setItem('dark_mode', document.body.classList.contains('dark'));
};
window.toggleMobileMenu = function () { document.getElementById('mobileMenu')?.classList.toggle('hidden'); };
window.acceptCookies = function () { document.getElementById('cookieBanner')?.classList.remove('show'); localStorage.setItem('cookies_accepted', 'true'); };
window.sendChatMessage = function () {
  const input = document.getElementById('chatInput');
  const msg = input.value.trim();
  if (!msg) return;
  const box = document.getElementById('chatMessages');
  box.innerHTML += `<div class="chat-message user">${msg}</div>`;
  input.value = '';
  setTimeout(() => {
    box.innerHTML += `<div class="chat-message bot">Thanks for reaching out! One of our team will reply shortly. For urgent wholesale queries, call +94 11 234 5678.</div>`;
    box.scrollTop = box.scrollHeight;
  }, 500);
  box.scrollTop = box.scrollHeight;
};

document.addEventListener('DOMContentLoaded', () => {
  if (localStorage.getItem('dark_mode') === 'true') {
    document.body.classList.add('dark');
    setTimeout(() => document.querySelectorAll('.dark-toggle i').forEach(i => i.className = 'fas fa-sun'), 0);
  }
  setTimeout(() => {
    if (!localStorage.getItem('cookies_accepted')) document.getElementById('cookieBanner')?.classList.add('show');
  }, 0);
});
