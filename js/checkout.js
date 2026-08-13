// ============================================================
// CHECKOUT — Bank Transfer / Cash on Delivery only
// ============================================================
let selectedPaymentMethod = 'bank_transfer';

window.startCheckout = function () {
  if (!window.cart.length) { showToast('Cart is empty.'); return; }
  if (!window.currentUser) { showToast('Please login to checkout.'); openAuth('login'); return; }
  document.getElementById('checkoutModal').classList.add('open');
  goToCheckoutStep(1);
  renderCheckoutCart();
};
window.closeCheckout = function (e) { if (e && e.target !== e.currentTarget) return; document.getElementById('checkoutModal').classList.remove('open'); };

function renderCheckoutCart() {
  const container = document.getElementById('checkoutCartItems');
  let html = '', total = 0;
  window.cart.forEach(item => {
    const p = window.products.find(pr => pr.id === item.id);
    if (!p) return;
    const price = getProductPrice(p, item.size, item.color);
    const itemTotal = price * item.qty;
    total += itemTotal;
    html += `<div class="flex justify-between text-sm border-b py-2"><span>${p.name} × ${item.qty}</span><span>LKR ${itemTotal.toLocaleString()}</span></div>`;
  });
  container.innerHTML = html;
  document.getElementById('checkoutTotal').textContent = `Total: LKR ${total.toLocaleString()}`;
}

window.goToCheckoutStep = function (step) {
  document.querySelectorAll('.checkout-step').forEach(el => el.classList.remove('active'));
  document.getElementById('checkoutStep' + step).classList.add('active');
  document.querySelectorAll('.step-indicators .step').forEach(el => {
    const s = parseInt(el.dataset.step);
    el.classList.remove('active', 'done');
    if (s === step) el.classList.add('active'); else if (s < step) el.classList.add('done');
  });
  if (step === 1) renderCheckoutCart();
};

window.selectPaymentMethod = function (method) {
  selectedPaymentMethod = method;
  document.getElementById('payOptionBank').classList.toggle('selected', method === 'bank_transfer');
  document.getElementById('payOptionCOD').classList.toggle('selected', method === 'cod');
  document.getElementById('bankDetailsBox').style.display = method === 'bank_transfer' ? 'block' : 'none';
};

window.placeOrder = async function () {
  if (!window.cart.length) { showToast('Cart is empty.'); return; }
  if (!window.currentUser) { showToast('Please login to place an order.'); return; }
  const shipName = document.getElementById('shipName').value.trim();
  const shipAddress = document.getElementById('shipAddress').value.trim();
  const shipCity = document.getElementById('shipCity').value.trim();
  if (!shipName || !shipAddress || !shipCity) { showToast('Please complete your shipping address.'); goToCheckoutStep(2); return; }

  let total = 0;
  const items = window.cart.map(item => {
    const p = window.products.find(pr => pr.id === item.id);
    const price = getProductPrice(p, item.size, item.color);
    total += price * item.qty;
    return { productId: item.id, name: p.name, qty: item.qty, size: item.size || null, color: item.color || null, price };
  });

  const order = {
    id: generateOrderId(),
    user_id: window.currentUser.id,
    customer_email: window.currentUser.email,
    customer_name: shipName,
    total,
    status: selectedPaymentMethod === 'cod' ? 'Pending' : 'Awaiting Payment',
    payment_method: selectedPaymentMethod,
    items,
    address: { address: shipAddress, city: shipCity, phone: document.getElementById('shipPhone').value.trim() }
  };

  const { error } = await supabase.from('orders').insert([order]);
  if (error) { showToast('Error placing order: ' + error.message); return; }

  window.cart = [];
  saveCart();
  renderCart();
  document.getElementById('checkoutConfirmMsg').textContent = selectedPaymentMethod === 'bank_transfer'
    ? `Order ${order.id} placed. Please transfer LKR ${total.toLocaleString()} using your Order ID as reference — we'll confirm once received.`
    : `Order ${order.id} placed. Pay LKR ${total.toLocaleString()} in cash when it arrives.`;
  goToCheckoutStep(4);
  logActivity('Order placed: ' + order.id + ' by ' + window.currentUser.email);
};
