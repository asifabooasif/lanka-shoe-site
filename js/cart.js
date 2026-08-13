// ============================================================
// CART
// ============================================================
window.cart = JSON.parse(localStorage.getItem('preview_cart')) || [];
let promoApplied = false;

function saveCart() { localStorage.setItem('preview_cart', JSON.stringify(window.cart)); updateCartUI(); }

window.addToCart = function (id, qty = 1, size = null, color = null) {
  const key = id + (size || '') + (color || '');
  const existing = window.cart.find(item => (item.id + (item.size || '') + (item.color || '')) === key);
  if (existing) existing.qty += qty; else window.cart.push({ id, qty, size, color });
  saveCart();
  showToast('Added to cart!');
  renderCart();
};
window.removeFromCart = function (key) {
  window.cart = window.cart.filter(item => (item.id + (item.size || '') + (item.color || '')) !== key);
  saveCart(); renderCart();
};
window.updateCartQty = function (key, delta) {
  const item = window.cart.find(i => (i.id + (i.size || '') + (i.color || '')) === key);
  if (!item) return;
  item.qty = Math.max(1, item.qty + delta);
  saveCart(); renderCart();
};
window.openCart = function () { document.getElementById('cartOverlay').classList.add('open'); renderCart(); };
window.closeCart = function (e) { if (e && e.target !== e.currentTarget) return; document.getElementById('cartOverlay').classList.remove('open'); };

function renderCart() {
  const container = document.getElementById('cartItems');
  const totalEl = document.getElementById('cartTotal');
  if (!container) return;
  if (!window.cart.length) { container.innerHTML = '<p class="text-gray-500">Your cart is empty.</p>'; totalEl.textContent = 'Total: LKR 0'; updateCartUI(); return; }
  let html = '', total = 0;
  window.cart.forEach(item => {
    const p = (window.products || []).find(pr => pr.id === item.id);
    if (!p) return;
    const price = getProductPrice(p, item.size, item.color);
    const itemTotal = price * item.qty;
    total += itemTotal;
    const key = item.id + (item.size || '') + (item.color || '');
    const variantLabel = item.size && item.color ? ` (${item.size} / ${item.color})` : '';
    html += `<div class="flex items-center gap-4 border-b py-3">
                <div class="w-16 h-16 rounded"><img src="${p.image}" alt="${p.name}" class="w-full h-full object-cover rounded" /></div>
                <div class="flex-1"><div class="font-semibold">${p.name}${variantLabel}</div>
                <div class="flex items-center gap-2 mt-1">
                    <button onclick="updateCartQty('${key}', -1)">−</button>
                    <span class="w-6 text-center">${item.qty}</span>
                    <button onclick="updateCartQty('${key}', 1)">+</button>
                    <span class="ml-2 font-bold">LKR ${itemTotal.toLocaleString()}</span>
                </div></div>
                <button onclick="removeFromCart('${key}')" class="text-red-500">✕</button>
            </div>`;
  });
  container.innerHTML = html;
  let discount = promoApplied ? total * 0.1 : 0;
  totalEl.textContent = `Total: LKR ${(total - discount).toLocaleString()}`;
  if (discount > 0) totalEl.innerHTML += ` <span class="text-green-500 text-sm">(-10% off)</span>`;
  updateCartUI();
}

function updateCartUI() {
  const count = window.cart.reduce((sum, i) => sum + i.qty, 0);
  const badge = document.getElementById('cartBadge');
  const fabBadge = document.getElementById('fabCartBadge');
  if (badge) badge.textContent = count;
  if (fabBadge) fabBadge.textContent = count;
}

window.applyPromo = function () {
  const input = document.getElementById('promoInput');
  const msg = document.getElementById('promoMessage');
  const code = input.value.trim();
  if (code.toLowerCase() === 'lanka10') {
    promoApplied = true;
    msg.textContent = '✅ Promo applied! 10% off'; msg.className = 'text-sm mt-1 text-green-600';
  } else {
    promoApplied = false;
    msg.textContent = '❌ Invalid. Try "LANKA10"'; msg.className = 'text-sm mt-1 text-red-500';
  }
  renderCart();
};

document.addEventListener('DOMContentLoaded', () => setTimeout(updateCartUI, 0));
