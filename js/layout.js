// ============================================================
// LAYOUT — builds header / footer / modals / widgets once,
// shared across every page. Each page just needs:
//   <body data-page="products">
//   <div id="layout-header"></div>
//   ...page content...
//   <div id="layout-footer"></div>
//   <div id="layout-overlays"></div>
// ============================================================

function renderHeader(activePage) {
  const link = (page, href, label) =>
    `<a href="${href}" class="hover:text-gold ${activePage === page ? 'nav-current' : ''}">${label}</a>`;

  return `
  <header class="bg-navy text-white sticky top-0 z-50 shadow-lg">
    <div class="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">
      <a href="index.html" class="flex items-center gap-2 text-xl font-bold">
        <span class="text-gold">Lanka</span><span>Shoe</span>
        <span class="text-xs text-gray-400 font-normal">(Pvt) Ltd</span>
      </a>
      <nav class="hidden md:flex items-center gap-4 text-sm">
        <div class="relative">
          <input type="text" id="searchInput" placeholder="Search..." class="bg-white/10 border border-white/20 rounded-full px-4 py-1.5 text-sm text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gold w-44 transition-all" oninput="handleSearch(this.value)" />
          <i class="fas fa-search absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs"></i>
        </div>
        ${link('home', 'index.html', 'Home')}
        ${link('products', 'products.html', 'Products')}
        ${link('wishlist', 'wishlist.html', 'Wishlist')}
        ${link('orders', 'orders.html', 'Orders')}
        ${link('blog', 'blog.html', 'Blog')}
        ${link('faq', 'faq.html', 'FAQ')}
        <a href="#" onclick="openTrack(); return false;" class="hover:text-gold">Track</a>
        <a href="admin.html" class="hover:text-gold hidden" id="adminLink">Admin</a>
        <button onclick="openNotifications()" class="relative hidden" id="notifBtn" title="Order updates">
          <i class="fas fa-bell text-xl"></i>
          <span id="notifBadge" class="absolute -top-1 -right-2 bg-electric text-navy text-xs rounded-full h-5 w-5 flex items-center justify-center hidden">0</span>
        </button>
        <button onclick="toggleDarkMode()" class="dark-toggle"><i class="fas fa-moon"></i></button>
        <button onclick="openCart()" class="relative">
          <i class="fas fa-shopping-cart text-xl"></i>
          <span id="cartBadge" class="absolute -top-1 -right-2 bg-gold text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">0</span>
        </button>
        <button id="loginBtn" onclick="openAuth('login')" class="hover:text-gold">Login</button>
        <button id="logoutBtn" onclick="logout()" class="hover:text-gold hidden">Logout</button>
      </nav>
      <button class="md:hidden text-2xl" onclick="toggleMobileMenu()">☰</button>
    </div>
    <div id="mobileMenu" class="md:hidden bg-navy/95 border-t border-gray-700 py-4 px-4 hidden">
      <div class="flex flex-col gap-3">
        <input type="text" id="searchInputMobile" placeholder="Search..." class="w-full bg-white/10 border border-white/20 rounded-full px-4 py-1.5 text-sm text-white placeholder-gray-400" oninput="handleSearch(this.value)" />
        ${link('home', 'index.html', 'Home')}
        ${link('products', 'products.html', 'Products')}
        ${link('wishlist', 'wishlist.html', 'Wishlist')}
        ${link('orders', 'orders.html', 'Orders')}
        ${link('blog', 'blog.html', 'Blog')}
        ${link('faq', 'faq.html', 'FAQ')}
        <a href="#" onclick="openTrack(); return false;" class="hover:text-gold">Track</a>
        <a href="admin.html" class="hover:text-gold hidden" id="adminLinkMobile">Admin</a>
        <button onclick="openNotifications()" class="text-left hover:text-gold hidden" id="notifBtnMobile"><i class="fas fa-bell mr-2"></i>Order Updates <span id="notifBadgeMobile" class="ml-1 hidden">•</span></button>
        <button onclick="toggleDarkMode()" class="text-left text-sm bg-white/10 px-3 py-1 rounded-full w-fit"><i class="fas fa-moon mr-2"></i>Dark</button>
        <button id="loginBtnMobile" onclick="openAuth('login')" class="text-left hover:text-gold">Login</button>
        <button id="logoutBtnMobile" onclick="logout()" class="text-left hover:text-gold hidden">Logout</button>
      </div>
    </div>
  </header>`;
}

function renderFooter() {
  return `
  <footer class="bg-navy text-gray-300 mt-16">
    <div class="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
      <div>
        <div class="text-xl font-bold text-white">Lanka <span class="text-gold">Shoe</span></div>
        <p class="text-sm mt-2">Premium wholesale footwear since 1998.</p>
        <p class="text-sm mt-2"><i class="fas fa-phone text-gold"></i> +94 11 234 5678</p>
        <p class="text-sm"><i class="fas fa-envelope text-gold"></i> info@lankashoe.com</p>
        <p class="text-sm"><i class="fas fa-map-marker-alt text-gold"></i> No. 123, Main Street, Colombo</p>
      </div>
      <div>
        <h4 class="text-white font-semibold mb-2">Quick Links</h4>
        <ul class="space-y-1 text-sm">
          <li><a href="products.html" class="hover:text-gold">Products</a></li>
          <li><a href="orders.html" class="hover:text-gold">Orders</a></li>
          <li><a href="wishlist.html" class="hover:text-gold">Wishlist</a></li>
          <li><a href="#" onclick="openTrack(); return false;" class="hover:text-gold">Track Order</a></li>
          <li><a href="blog.html" class="hover:text-gold">Blog</a></li>
          <li><a href="faq.html" class="hover:text-gold">FAQ</a></li>
        </ul>
      </div>
      <div>
        <h4 class="text-white font-semibold mb-2">Categories</h4>
        <ul class="space-y-1 text-sm">
          <li><a href="products.html?category=men" class="hover:text-gold">Men</a></li>
          <li><a href="products.html?category=women" class="hover:text-gold">Women</a></li>
          <li><a href="products.html?category=kids" class="hover:text-gold">Kids</a></li>
        </ul>
      </div>
      <div>
        <h4 class="text-white font-semibold mb-2">Secure Payments</h4>
        <p class="text-sm">Bank Transfer &amp; Cash on Delivery</p>
      </div>
    </div>
    <div class="border-t border-gray-700 text-center text-sm py-4">© 2026 Lanka Shoe (Pvt) Ltd. All rights reserved.</div>
  </footer>`;
}

function renderOverlays() {
  return `
  <div id="toast" class="toast"></div>

  <!-- CART -->
  <div id="cartOverlay" class="cart-overlay" onclick="closeCart(event)">
    <div class="cart-sidebar" onclick="event.stopPropagation()">
      <div class="flex justify-between items-center mb-4">
        <h2 class="text-xl font-bold"><i class="fas fa-shopping-cart text-gold"></i> Your Cart</h2>
        <button onclick="closeCart()" class="text-2xl">&times;</button>
      </div>
      <div id="cartItems"></div>
      <div id="cartTotal" class="border-t-2 border-gold pt-4 mt-4 text-xl font-bold">Total: LKR 0</div>
      <div class="mt-3 flex gap-2">
        <input type="text" id="promoInput" placeholder="Promo code" class="flex-1 border rounded-lg px-3 py-2 text-sm" />
        <button onclick="applyPromo()" class="bg-gold text-white px-4 py-2 rounded-lg font-semibold hover:bg-gold-dark transition">Apply</button>
      </div>
      <div id="promoMessage" class="text-sm mt-1 text-green-600"></div>
      <button onclick="startCheckout()" class="w-full bg-gold text-white py-3 rounded-full font-semibold mt-4 hover:bg-gold-dark transition">Proceed to Checkout</button>
    </div>
  </div>

  <!-- AUTH -->
  <div id="authModal" class="auth-modal" onclick="closeAuth(event)">
    <div class="modal-content" onclick="event.stopPropagation()">
      <div class="flex justify-between items-center mb-4">
        <h2 id="authTitle" class="text-xl font-bold">Login</h2>
        <button onclick="closeAuth()" class="text-2xl">&times;</button>
      </div>
      <form id="authForm" onsubmit="handleAuth(event)">
        <div class="mb-3"><label class="block text-sm font-medium">Email</label><input type="email" id="authEmail" class="w-full border rounded-lg px-3 py-2" required /></div>
        <div class="mb-3"><label class="block text-sm font-medium">Password</label><input type="password" id="authPassword" class="w-full border rounded-lg px-3 py-2" required minlength="6" /></div>
        <button type="submit" id="authSubmit" class="w-full bg-navy text-white py-2 rounded-full font-semibold">Login</button>
      </form>
      <div class="mt-4 flex flex-col gap-2">
        <button onclick="socialLogin('google')" class="w-full border border-gray-300 rounded-full py-2 flex items-center justify-center gap-2 hover:bg-gray-50 transition"><i class="fab fa-google text-red-500"></i> Login with Google</button>
        <button onclick="socialLogin('facebook')" class="w-full border border-gray-300 rounded-full py-2 flex items-center justify-center gap-2 hover:bg-gray-50 transition"><i class="fab fa-facebook text-blue-600"></i> Login with Facebook</button>
      </div>
      <p class="text-center text-sm mt-3">
        <span id="authToggleText">Don't have an account?</span>
        <button type="button" onclick="toggleAuthMode()" class="text-gold font-semibold">Create one</button>
      </p>
    </div>
  </div>

  <!-- PRODUCT DETAIL -->
  <div id="productDetailOverlay" class="product-detail-overlay" onclick="closeProductDetail(event)">
    <div class="product-detail-modal" onclick="event.stopPropagation()">
      <button class="close-btn" onclick="closeProductDetail()">&times;</button>
      <div id="productDetailContent"></div>
    </div>
  </div>

  <!-- CHECKOUT -->
  <div id="checkoutModal" class="auth-modal" onclick="closeCheckout(event)">
    <div class="modal-content" style="max-width:600px;" onclick="event.stopPropagation()">
      <div class="flex justify-between items-center mb-4">
        <h2 class="text-xl font-bold">Checkout</h2>
        <button onclick="closeCheckout()" class="text-2xl">&times;</button>
      </div>
      <div class="step-indicators" id="stepIndicators">
        <span class="step active" data-step="1">1</span><span class="step" data-step="2">2</span>
        <span class="step" data-step="3">3</span><span class="step" data-step="4">4</span>
      </div>
      <div id="checkoutStep1" class="checkout-step active">
        <h3 class="font-bold mb-2">Review Cart</h3>
        <div id="checkoutCartItems"></div>
        <div id="checkoutTotal" class="font-bold text-lg mt-3">Total: LKR 0</div>
        <button onclick="goToCheckoutStep(2)" class="mt-4 bg-gold text-white px-6 py-2 rounded-full font-semibold">Next: Shipping</button>
      </div>
      <div id="checkoutStep2" class="checkout-step">
        <h3 class="font-bold mb-2">Shipping Address</h3>
        <div class="mb-2"><label class="block text-sm">Full Name</label><input type="text" id="shipName" class="w-full border rounded px-3 py-2" placeholder="John Doe" /></div>
        <div class="mb-2"><label class="block text-sm">Phone</label><input type="text" id="shipPhone" class="w-full border rounded px-3 py-2" placeholder="07X XXX XXXX" /></div>
        <div class="mb-2"><label class="block text-sm">Address</label><input type="text" id="shipAddress" class="w-full border rounded px-3 py-2" placeholder="123 Main St" /></div>
        <div class="mb-2"><label class="block text-sm">City</label><input type="text" id="shipCity" class="w-full border rounded px-3 py-2" placeholder="Colombo" /></div>
        <div class="flex gap-4">
          <button onclick="goToCheckoutStep(1)" class="bg-gray-300 text-gray-700 px-6 py-2 rounded-full">Back</button>
          <button onclick="goToCheckoutStep(3)" class="bg-gold text-white px-6 py-2 rounded-full font-semibold">Next: Payment</button>
        </div>
      </div>
      <div id="checkoutStep3" class="checkout-step">
        <h3 class="font-bold mb-2">Payment Method</h3>
        <div class="grid gap-3">
          <div class="payment-option selected" id="payOptionBank" onclick="selectPaymentMethod('bank_transfer')">
            <div class="font-semibold"><i class="fas fa-university text-gold"></i> Bank Transfer</div>
            <p class="text-sm text-gray-500 mt-1">Pay directly into our account. We'll confirm your order once payment is received.</p>
          </div>
          <div class="payment-option" id="payOptionCOD" onclick="selectPaymentMethod('cod')">
            <div class="font-semibold"><i class="fas fa-money-bill-wave text-gold"></i> Cash on Delivery</div>
            <p class="text-sm text-gray-500 mt-1">Pay in cash when your order arrives.</p>
          </div>
        </div>
        <div id="bankDetailsBox" class="bg-gray-100 dark:bg-gray-700 rounded-lg p-4 mt-4 text-sm">
          <p class="font-semibold mb-1">Bank Transfer Details</p>
          <p>Bank: Commercial Bank of Ceylon</p>
          <p>Account Name: Lanka Shoe (Pvt) Ltd</p>
          <p>Account No: 800XXXXXXX</p>
          <p>Branch: Colombo Main</p>
          <p class="mt-2 text-gray-500">Please use your Order ID as the payment reference once it's generated.</p>
        </div>
        <div class="flex gap-4 mt-4">
          <button onclick="goToCheckoutStep(2)" class="bg-gray-300 text-gray-700 px-6 py-2 rounded-full">Back</button>
          <button onclick="placeOrder()" class="bg-gold text-white px-6 py-2 rounded-full font-semibold">Place Order</button>
        </div>
      </div>
      <div id="checkoutStep4" class="checkout-step text-center">
        <i class="fas fa-check-circle text-green-500 text-6xl"></i>
        <h3 class="text-2xl font-bold mt-2">Order Placed!</h3>
        <p class="text-gray-500" id="checkoutConfirmMsg">Thank you for your order.</p>
        <button onclick="closeCheckout(); showToast('Order confirmed!')" class="mt-4 bg-gold text-white px-6 py-2 rounded-full font-semibold">Done</button>
      </div>
    </div>
  </div>

  <!-- TRACK ORDER -->
  <div id="trackModal" class="auth-modal" onclick="closeTrack(event)">
    <div class="modal-content" style="max-width:500px;" onclick="event.stopPropagation()">
      <div class="flex justify-between items-center mb-4">
        <h2 class="text-xl font-bold"><i class="fas fa-truck"></i> Track Order</h2>
        <button onclick="closeTrack()" class="text-2xl">&times;</button>
      </div>
      <div class="mb-4">
        <label class="block text-sm font-medium">Enter Order ID</label>
        <input type="text" id="trackOrderId" class="w-full border rounded px-3 py-2" placeholder="ORD-001" />
        <button onclick="trackOrder()" class="mt-2 bg-gold text-white px-4 py-2 rounded-full font-semibold">Track</button>
      </div>
      <div id="trackResult"></div>
    </div>
  </div>

  <div id="abandonedPopup" class="abandoned-popup">
    <h3 class="text-xl font-bold text-gold">🛒 Don't leave yet!</h3>
    <p class="mt-2">You have items in your cart. Complete your order now and get <strong>10% off</strong> with code <strong>LANKA10</strong>.</p>
    <div class="mt-4 flex gap-3 justify-center">
      <button onclick="document.getElementById('abandonedPopup').classList.remove('open'); openCart();" class="btn">View Cart</button>
      <button onclick="document.getElementById('abandonedPopup').classList.remove('open');" class="bg-gray-300 text-gray-700 px-4 py-2 rounded-full">Continue</button>
    </div>
  </div>

  <div id="cookieBanner" class="cookie-banner">
    <span>We use cookies to enhance your experience. By continuing, you agree to our cookie policy.</span>
    <div><button onclick="acceptCookies()" class="btn">Accept</button>
    <button onclick="document.getElementById('cookieBanner').classList.remove('show')" class="text-gray-400 ml-2">Decline</button></div>
  </div>

  <div id="chatWidget" class="chat-widget">
    <div class="chat-header"><span>💬 Live Support</span><button onclick="document.getElementById('chatWidget').classList.remove('open')">&times;</button></div>
    <div class="chat-messages" id="chatMessages"><div class="chat-message bot">Hello! How can we help you today?</div></div>
    <div class="chat-input">
      <input type="text" id="chatInput" placeholder="Type a message..." onkeydown="if(event.key==='Enter') sendChatMessage()" />
      <button onclick="sendChatMessage()">Send</button>
    </div>
  </div>

  <div class="fab-container">
    <button class="fab-btn secondary" onclick="document.getElementById('chatWidget').classList.toggle('open')" title="Chat"><i class="fas fa-comment"></i></button>
    <button class="fab-btn secondary" onclick="openCart()" title="Cart"><i class="fas fa-shopping-cart"></i><span class="fab-badge" id="fabCartBadge">0</span></button>
    <button class="fab-btn secondary" onclick="window.location.href='wishlist.html'" title="Wishlist"><i class="fas fa-heart"></i></button>
    <button class="fab-btn" onclick="window.scrollTo({top:0,behavior:'smooth'})" title="Top"><i class="fas fa-arrow-up"></i></button>
  </div>
  <button id="scrollTopBtn" onclick="window.scrollTo({top:0,behavior:'smooth'})"><i class="fas fa-chevron-up"></i></button>
  `;
}

function initLayout() {
  const page = document.body.dataset.page || '';
  const headerEl = document.getElementById('layout-header');
  const footerEl = document.getElementById('layout-footer');
  const overlaysEl = document.getElementById('layout-overlays');
  if (headerEl) headerEl.innerHTML = renderHeader(page);
  if (footerEl) footerEl.innerHTML = renderFooter();
  if (overlaysEl) overlaysEl.innerHTML = renderOverlays();

  window.addEventListener('scroll', () => {
    document.getElementById('scrollTopBtn')?.classList.toggle('show', window.scrollY > 400);
  });
}

document.addEventListener('DOMContentLoaded', initLayout);
