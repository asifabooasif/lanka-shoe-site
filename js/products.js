// ============================================================
// PRODUCTS
// ============================================================
window.products = [];
let wishlist = JSON.parse(localStorage.getItem('preview_wishlist')) || [];
let currentFilter = 'all';
let searchQuery = '';

function showProductSkeletons() {
  const grid = document.getElementById('productGrid');
  if (!grid) return;
  grid.innerHTML = Array.from({ length: 8 }).map(() => `
    <div class="skeleton-card">
      <div class="skeleton-block" style="height:180px;"></div>
      <div class="skeleton-block mt-3" style="height:14px;width:70%;"></div>
      <div class="skeleton-block mt-2" style="height:12px;width:40%;"></div>
      <div class="skeleton-block mt-3" style="height:32px;width:100%;"></div>
    </div>`).join('');
}

async function loadProducts() {
  showProductSkeletons();
  const { data, error } = await supabase.from('products').select('*');
  if (error) { showToast('Error loading products'); return; }
  window.products = data || [];
  renderProducts();
  renderRecentlyViewed();
  renderWishlistPage();
  if (typeof onProductsLoaded === 'function') onProductsLoaded();
}

function isWished(id) { return wishlist.includes(id); }
function saveWishlist() { localStorage.setItem('preview_wishlist', JSON.stringify(wishlist)); }

window.handleSearch = function (query) {
  searchQuery = query.toLowerCase().trim();
  if (document.getElementById('productGrid')) renderProducts();
  else if (searchQuery) window.location.href = 'products.html?q=' + encodeURIComponent(searchQuery);
};

window.applyFilters = function () { renderProducts(); };

function renderProducts() {
  const grid = document.getElementById('productGrid');
  if (!grid) return;
  let filtered = [...window.products];
  if (currentFilter !== 'all') filtered = filtered.filter(p => p.category === currentFilter);
  if (searchQuery) filtered = filtered.filter(p => p.name.toLowerCase().includes(searchQuery) || (p.brand || '').toLowerCase().includes(searchQuery));
  const brand = document.getElementById('filterBrand')?.value;
  if (brand) filtered = filtered.filter(p => p.brand === brand);
  const material = document.getElementById('filterMaterial')?.value;
  if (material) filtered = filtered.filter(p => p.material === material);
  const min = parseFloat(document.getElementById('priceMin')?.value) || 0;
  const max = parseFloat(document.getElementById('priceMax')?.value) || Infinity;
  filtered = filtered.filter(p => p.price >= min && p.price <= max);
  const sort = document.getElementById('sortSelect')?.value;
  if (sort === 'price-asc') filtered.sort((a, b) => a.price - b.price);
  else if (sort === 'price-desc') filtered.sort((a, b) => b.price - a.price);
  else if (sort === 'name-asc') filtered.sort((a, b) => a.name.localeCompare(b.name));
  else if (sort === 'name-desc') filtered.sort((a, b) => b.name.localeCompare(a.name));

  if (!filtered.length) { grid.innerHTML = '<p class="col-span-full text-center text-gray-500">No products found.</p>'; return; }
  grid.innerHTML = filtered.map((p, i) => {
    const status = getStockStatus(p.stock);
    const badge = p.badge ? `<span class="product-badge ${getBadgeClass(p.badge)}">${p.badge}</span>` : '';
    const rating = ratingSummary(p.id);
    return `<div class="product-card p-4 relative card-in" style="animation-delay:${Math.min(i, 12) * 40}ms" onclick="openProductDetail('${p.id}')">
                ${badge}
                <img src="${p.image}" alt="${p.name}" class="w-full h-48 object-cover rounded" />
                <h3 class="font-semibold mt-3">${p.name}</h3>
                <p class="text-sm text-gray-500">${p.brand || ''}</p>
                ${rating.count ? `<div class="flex items-center gap-1 mt-1">${starsHtml(rating.avg, 'sm')}<span class="text-xs text-gray-400">(${rating.count})</span></div>` : ''}
                <div class="flex justify-between items-center mt-2">
                    <span class="font-bold text-gold">LKR ${p.price.toLocaleString()}</span>
                    <span class="stock-badge ${status.cls}">${status.label}</span>
                </div>
                <div class="flex gap-2 mt-3">
                    <button onclick="event.stopPropagation(); addToCart('${p.id}')" class="bg-gold text-white px-3 py-1 rounded-full text-sm hover:bg-gold-dark flex-1">Add to Cart</button>
                    <button onclick="event.stopPropagation(); toggleWishlist('${p.id}')" class="text-2xl">${isWished(p.id) ? '❤️' : '🤍'}</button>
                </div>
            </div>`;
  }).join('');
}

// ---------- REVIEWS & RATINGS (stored locally for now — mirror the
// `coupons` pattern below; move to a real `reviews` table + RLS
// policies later the same way products/orders were.) ----------
function allReviews() { return JSON.parse(localStorage.getItem('product_reviews')) || {}; }
function saveAllReviews(r) { localStorage.setItem('product_reviews', JSON.stringify(r)); }
function reviewsFor(id) { return allReviews()[id] || []; }
function ratingSummary(id) {
  const list = reviewsFor(id);
  if (!list.length) return { avg: 0, count: 0 };
  return { avg: list.reduce((s, r) => s + r.rating, 0) / list.length, count: list.length };
}
function starsHtml(avg, size) {
  const cls = size === 'sm' ? 'stars-row' : 'stars-row text-base';
  let out = `<span class="${cls}">`;
  for (let i = 1; i <= 5; i++) out += `<i class="fas fa-star${i <= Math.round(avg) ? '' : ' star-empty'}"></i>`;
  return out + '</span>';
}
window.selectedRating = 5;
window.setStarRating = function (n) {
  window.selectedRating = n;
  document.querySelectorAll('#starInput i').forEach((el, i) => el.classList.toggle('active', i < n));
};
window.submitReview = function (id) {
  const name = document.getElementById('reviewName').value.trim() || 'Anonymous';
  const comment = document.getElementById('reviewComment').value.trim();
  if (!comment) { showToast('Please write a short comment.'); return; }
  const all = allReviews();
  all[id] = all[id] || [];
  all[id].unshift({ name, rating: window.selectedRating, comment, date: new Date().toLocaleDateString() });
  saveAllReviews(all);
  showToast('Thanks for your review!');
  openProductDetail(id);
};
function renderReviewsSection(id) {
  const summary = ratingSummary(id);
  const list = reviewsFor(id);
  return `
    <div class="mt-8 border-t pt-6">
      <div class="flex items-center gap-3 mb-4">
        <h3 class="font-bold text-lg">Reviews</h3>
        ${summary.count ? `${starsHtml(summary.avg)} <span class="text-sm text-gray-500">${summary.avg.toFixed(1)} · ${summary.count} review${summary.count > 1 ? 's' : ''}</span>` : '<span class="text-sm text-gray-500">No reviews yet — be the first.</span>'}
      </div>
      <div class="grid md:grid-cols-2 gap-6">
        <div>
          <div id="reviewsList" class="max-h-64 overflow-y-auto pr-1">
            ${list.map(r => `<div class="review-item"><div class="flex justify-between"><span class="font-semibold text-sm">${r.name}</span><span class="text-xs text-gray-400">${r.date}</span></div>${starsHtml(r.rating, 'sm')}<p class="text-sm mt-1">${r.comment}</p></div>`).join('') || ''}
          </div>
        </div>
        <div class="setting-group">
          <label class="block text-sm font-medium mb-1">Your rating</label>
          <div id="starInput" class="star-input mb-3">${[1, 2, 3, 4, 5].map(n => `<i class="fas fa-star${n <= window.selectedRating ? ' active' : ''}" onclick="setStarRating(${n})"></i>`).join('')}</div>
          <label class="block text-sm font-medium">Name (optional)</label>
          <input type="text" id="reviewName" class="w-full border rounded px-3 py-2 mt-1 mb-3" placeholder="Your name" />
          <label class="block text-sm font-medium">Review</label>
          <textarea id="reviewComment" rows="3" class="w-full border rounded px-3 py-2 mt-1" placeholder="How did they fit? Worth ordering wholesale?"></textarea>
          <button onclick="submitReview('${id}')" class="mt-3 bg-gold text-white px-5 py-2 rounded-full font-semibold text-sm">Submit Review</button>
        </div>
      </div>
    </div>`;
}

window.openProductDetail = function (id) {
  const p = window.products.find(pr => pr.id === id);
  if (!p) return;
  if (!recentViews.includes(id)) { recentViews.unshift(id); recentViews = recentViews.slice(0, 10); saveRecent(); }
  const status = getStockStatus(p.stock);
  const rating = ratingSummary(id);
  window.selectedRating = 5;
  document.getElementById('productDetailContent').innerHTML = `
    <div class="grid md:grid-cols-2 gap-6">
      <img src="${p.image}" alt="${p.name}" class="w-full h-72 object-cover rounded-lg" />
      <div>
        <h2 class="text-2xl font-bold">${p.name}</h2>
        <p class="text-gray-500">${p.brand || ''} · ${p.material || ''} · Color: ${p.color || '-'}</p>
        ${rating.count ? `<div class="flex items-center gap-2 mt-1">${starsHtml(rating.avg)}<span class="text-sm text-gray-500">${rating.avg.toFixed(1)} (${rating.count})</span></div>` : ''}
        <div class="text-2xl font-bold text-gold mt-3">LKR ${p.price.toLocaleString()}</div>
        <span class="stock-badge ${status.cls} mt-2 inline-block">${status.label}</span>
        <p class="mt-4 text-sm text-gray-600">${p.description || 'No description provided.'}</p>
        <div class="flex gap-2 mt-6">
          <button onclick="addToCart('${p.id}'); closeProductDetail();" class="bg-gold text-white px-6 py-2 rounded-full font-semibold flex-1">Add to Cart</button>
          <button onclick="toggleWishlist('${p.id}')" class="text-3xl">${isWished(p.id) ? '❤️' : '🤍'}</button>
        </div>
      </div>
    </div>
    ${renderReviewsSection(id)}`;
  document.getElementById('productDetailOverlay').classList.add('open');
};
window.closeProductDetail = function (e) {
  if (e && e.target !== e.currentTarget) return;
  document.getElementById('productDetailOverlay').classList.remove('open');
};

window.toggleWishlist = function (id) {
  const idx = wishlist.indexOf(id);
  if (idx > -1) wishlist.splice(idx, 1); else wishlist.push(id);
  saveWishlist();
  renderProducts();
  if (typeof renderWishlistPage === 'function') renderWishlistPage();
};

function renderWishlistPage() {
  const container = document.getElementById('wishlistContainer');
  if (!container) return;
  if (!wishlist.length) { container.innerHTML = '<p class="text-gray-500">Your wishlist is empty.</p>'; return; }
  const items = wishlist.map(id => window.products.find(p => p.id === id)).filter(Boolean);
  container.innerHTML = items.map(p => `<div class="product-card p-4" onclick="openProductDetail('${p.id}')">
        <img src="${p.image}" class="w-full h-32 object-cover rounded" />
        <h3 class="font-semibold mt-2">${p.name}</h3><p class="text-gold font-bold">LKR ${p.price.toLocaleString()}</p>
        <button onclick="event.stopPropagation(); toggleWishlist('${p.id}'); renderWishlistPage();" class="text-red-500 text-sm mt-2">Remove</button>
    </div>`).join('');
}

document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  if (params.get('category')) currentFilter = params.get('category');
  if (params.get('q')) searchQuery = params.get('q').toLowerCase();
  loadProducts();
});
