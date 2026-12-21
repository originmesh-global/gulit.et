/* APPLICATION STATE & LOCALSTORAGE PERSISTENCE */
let state = {
  searchQuery: '',
  category: 'All',
  minPrice: 0,
  maxPrice: 600000,
  condition: 'All',
  minRating: 0,
  sortBy: 'featured',
  wishlistOnly: false,
  dealsOnly: false,
  deliveryRegion: 'All Ethiopia',
  deliveryCity: 'All Cities',
  cart: [],
  wishlist: []
};

let activeModalProductId = null;
let modalQty = 1;

function loadSavedState() {
  try {
    const savedCart = localStorage.getItem('gulit_cart_v2');
    const savedWishlist = localStorage.getItem('gulit_wishlist_v2');
    const savedCity = localStorage.getItem('gulit_city_v2');
    const savedRegion = localStorage.getItem('gulit_region_v1');
    if (savedCart) state.cart = JSON.parse(savedCart);
    if (savedWishlist) state.wishlist = JSON.parse(savedWishlist);
    if (savedRegion && (savedRegion === 'All Ethiopia' || ETHIOPIA_REGIONS[savedRegion])) {
      state.deliveryRegion = savedRegion;
      state.deliveryCity = savedCity && savedCity !== savedRegion && savedCity !== 'All Ethiopia' ? savedCity : 'All Cities';
    } else if (savedCity && savedCity !== 'All Ethiopia') {
      // Migrate the previous single-city preference to the new region/city structure.
      state.deliveryRegion = getRegionForCity(savedCity) || 'All Ethiopia';
      state.deliveryCity = state.deliveryRegion === 'All Ethiopia' ? 'All Cities' : savedCity;
    }
  } catch (err) {
    console.warn('Could not load saved state:', err);
  }
}

function persistState() {
  try {
    localStorage.setItem('gulit_cart_v2', JSON.stringify(state.cart));
    localStorage.setItem('gulit_wishlist_v2', JSON.stringify(state.wishlist));
    localStorage.setItem('gulit_city_v2', state.deliveryCity === 'All Cities' ? state.deliveryRegion : state.deliveryCity);
    localStorage.setItem('gulit_region_v1', state.deliveryRegion);
  } catch (err) {
    console.warn('Could not save state:', err);
  }
}

/* UTILITY HELPERS */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatETB(amount) {
  return Number(amount).toLocaleString('en-US') + ' ETB';
}

function getDiscountPercent(price, originalPrice) {
  if (!originalPrice || originalPrice <= price) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

function renderStars(rating) {
  const full = Math.round(rating);
  return '★'.repeat(full) + '☆'.repeat(5 - full);
}

function getFallbackImageUrl(product) {
  // Local SVG placeholder (no internet needed). Quotes are escaped so it is safe inside onerror="...".
  const color = String(product.fallbackColor || '0E7C4A').replace(/[^0-9A-Fa-f]/g, '').slice(0, 6) || '0E7C4A';
  const label = String(product.title || 'Gulit').split('(')[0].trim().slice(0, 34)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="450" viewBox="0 0 600 450">' +
    '<rect width="600" height="450" fill="#' + color + '"/>' +
    '<g fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" opacity=".9">' +
    '<path d="M225 190h150l14 120H211z"/><path d="M255 190v-20a45 45 0 0 1 90 0v20"/></g>' +
    '<text x="300" y="370" text-anchor="middle" font-family="Arial,sans-serif" font-size="30" font-weight="700" fill="#fff">' + label + '</text></svg>';
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg).replace(/'/g, '%27');
}

function showToast(message, type = 'default') {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${escapeHtml(message)}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(24px)';
    toast.style.transition = 'all 0.25s ease';
    setTimeout(() => toast.remove(), 260);
  }, 2800);
}

function animateBadge(elementId) {
  const el = document.getElementById(elementId);
  if (!el) return;
  el.classList.remove('badge-pop');
  void el.offsetWidth;
  el.classList.add('badge-pop');
}

/* RENDER CATEGORIES STRIP */
function renderCategories() {
  const strip = document.getElementById('categoriesStrip');
  strip.innerHTML = CATEGORIES.map(cat => `
    <button
      type="button"
      class="cat-card ${state.category === cat.id ? 'active' : ''}"
      data-category="${escapeHtml(cat.id)}"
      data-color="${cat.color}"
      role="tab"
      aria-selected="${state.category === cat.id}"
    >
      <div class="cat-icon-wrap">${cat.icon}</div>
      <span class="cat-label">${escapeHtml(cat.label)}</span>
    </button>
  `).join('');

  strip.querySelectorAll('.cat-card').forEach(btn => {
    btn.addEventListener('click', () => {
      state.category = btn.dataset.category;
      state.wishlistOnly = false;
      syncUIControls();
      renderCategories();
      renderProducts();
    });
  });
}

/* FILTERING, SORTING & RENDERING PRODUCT GRID */
const CITY_REGION_LOOKUP = Object.fromEntries(
  Object.entries(ETHIOPIA_REGIONS).flatMap(([region, cities]) => cities.map(city => [city.toLowerCase(), region]))
);
function getRegionForCity(city) {
  return CITY_REGION_LOOKUP[String(city || '').trim().toLowerCase()] || null;
}
function getCityOptionsForRegion(region) {
  const listed = Array.isArray(ETHIOPIA_REGIONS[region]) ? ETHIOPIA_REGIONS[region] : [];
  const productCities = getAllProducts().map(product => String(product.location || '').trim()).filter(Boolean);
  const inferred = productCities.filter(city => getRegionForCity(city) === region);
  // Normalize duplicates such as Shashemane / Shashamane while preserving a readable label.
  const unique = new Map();
  [...listed, ...inferred].forEach(city => {
    const key = city.toLocaleLowerCase().replace(/\s+/g, ' ').trim();
    if (key && !unique.has(key)) unique.set(key, city);
  });
  return [...unique.values()].sort((a, b) => a.localeCompare(b));
}

function syncLocationControls() {
  const regionSelect = document.getElementById('regionFilter');
  const citySelect = document.getElementById('cityFilter');
  if (!regionSelect || !citySelect) return;
  const regionNames = Object.keys(ETHIOPIA_REGIONS);
  regionSelect.innerHTML = '<option value="All Ethiopia">All Ethiopia</option>' + regionNames.map(region => `<option value="${escapeHtml(region)}">${escapeHtml(region)}</option>`).join('');
  regionSelect.value = state.deliveryRegion;
  const cities = state.deliveryRegion === 'All Ethiopia' ? [] : getCityOptionsForRegion(state.deliveryRegion);
  citySelect.innerHTML = '<option value="All Cities">All Cities</option>' + cities.map(city => `<option value="${escapeHtml(city)}">${escapeHtml(city)}</option>`).join('');
  citySelect.disabled = state.deliveryRegion === 'All Ethiopia' || cities.length === 0;
  if (state.deliveryCity !== 'All Cities' && cities.includes(state.deliveryCity)) citySelect.value = state.deliveryCity;
  else { state.deliveryCity = 'All Cities'; citySelect.value = 'All Cities'; }
  const hint = document.getElementById('locationFilterHint');
  if (hint) hint.textContent = state.deliveryRegion === 'All Ethiopia' ? 'Showing listings from every region and city.' : `Choose a city in ${state.deliveryRegion}, or keep All Cities.`;
  const headerLabel = document.getElementById('citySelector');
  if (headerLabel) headerLabel.innerHTML = `${escapeHtml(state.deliveryCity !== 'All Cities' ? state.deliveryCity : state.deliveryRegion)} <span aria-hidden="true">⌄</span>`;
}

let headerLocationView = 'regions';
let headerLocationRegion = null;

function closeHeaderLocationMenu() {
  const menu = document.getElementById('headerLocationMenu');
  const trigger = document.getElementById('citySelector');
  if (!menu || !trigger) return;
  menu.hidden = true;
  trigger.setAttribute('aria-expanded', 'false');
  headerLocationView = 'regions';
  headerLocationRegion = null;
}

function renderHeaderLocationMenu() {
  const menu = document.getElementById('headerLocationMenu');
  const options = document.getElementById('headerLocationOptions');
  const title = document.getElementById('locationMenuTitle');
  const back = document.getElementById('locationBackBtn');
  if (!menu || !options || !title || !back) return;
  const makeOption = (label, meta, action, selected=false) => `<button type="button" class="header-location-option${selected ? ' is-selected' : ''}" data-location-action="${action}" role="option" aria-selected="${selected}"><span class="header-location-option-copy"><strong>${escapeHtml(label)}</strong>${meta ? `<small>${escapeHtml(meta)}</small>` : ''}</span><span class="header-location-option-arrow" aria-hidden="true">›</span></button>`;
  if (headerLocationView === 'cities' && headerLocationRegion) {
    title.textContent = headerLocationRegion;
    back.hidden = false;
    options.innerHTML = makeOption(`All ${headerLocationRegion}`, 'Show listings across this region', 'all-region', state.deliveryRegion === headerLocationRegion && state.deliveryCity === 'All Cities') + getCityOptionsForRegion(headerLocationRegion).map(city => makeOption(city, 'View listings in this city', `city:${city}`, state.deliveryRegion === headerLocationRegion && state.deliveryCity === city)).join('');
  } else {
    title.textContent = 'Choose a region';
    back.hidden = true;
    options.innerHTML = makeOption('All Ethiopia', 'Show listings from every region', 'all-ethiopia', state.deliveryRegion === 'All Ethiopia') + Object.keys(ETHIOPIA_REGIONS).map(region => makeOption(region, `${getCityOptionsForRegion(region).length} cities & towns`, `region:${region}`, state.deliveryRegion === region)).join('');
  }
}

function openHeaderLocationMenu() {
  const menu = document.getElementById('headerLocationMenu');
  const trigger = document.getElementById('citySelector');
  if (!menu || !trigger) return;
  headerLocationView = 'regions';
  headerLocationRegion = null;
  renderHeaderLocationMenu();
  menu.hidden = false;
  trigger.setAttribute('aria-expanded', 'true');
}

function applyHeaderLocation(region, city='All Cities') {
  state.deliveryRegion = region;
  state.deliveryCity = city;
  syncLocationControls();
  persistState();
  updateActiveFilterCount();
  renderProducts();
  closeHeaderLocationMenu();
}

function getFilteredProducts() {
  const allProducts = getAllProducts();
  const q = state.searchQuery.trim().toLowerCase();

  let filtered = allProducts.filter(p => {
    const matchesSearch =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.location.toLowerCase().includes(q) ||
      p.seller.toLowerCase().includes(q);

    const matchesCategory = state.category === 'All' || p.category === state.category;
    const matchesPrice = p.price >= state.minPrice && p.price <= state.maxPrice;
    const matchesCondition = state.condition === 'All' || p.condition === state.condition;
    const matchesRating = p.rating >= state.minRating;
    const matchesWishlist = !state.wishlistOnly || state.wishlist.includes(p.id);
    const matchesDeals = !state.dealsOnly || getDiscountPercent(p.price, p.originalPrice) > 0;
    const productRegion = getRegionForCity(p.location);
    const matchesRegion = state.deliveryRegion === 'All Ethiopia' || productRegion === state.deliveryRegion;
    const matchesCity = state.deliveryCity === 'All Cities' || p.location === state.deliveryCity;
    const matchesLocation = matchesRegion && matchesCity;

    return (
      matchesSearch &&
      matchesCategory &&
      matchesPrice &&
      matchesCondition &&
      matchesRating &&
      matchesWishlist &&
      matchesDeals &&
      matchesLocation
    );
  });

  if (state.sortBy === 'newest') {
    filtered.sort((a, b) => b.id - a.id);
  } else if (state.sortBy === 'price-asc') {
    filtered.sort((a, b) => a.price - b.price);
  } else if (state.sortBy === 'price-desc') {
    filtered.sort((a, b) => b.price - a.price);
  } else if (state.sortBy === 'rating-desc') {
    filtered.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
  }

  return filtered;
}

function updateActiveFilterCount() {
  const count = (state.minPrice > 0 ? 1 : 0) + (state.maxPrice < 600000 ? 1 : 0) + (state.condition !== 'All' ? 1 : 0) + (state.deliveryRegion !== 'All Ethiopia' ? 1 : 0) + (state.minRating > 0 ? 1 : 0);
  const badge = document.getElementById('activeFilterCount');
  if (badge) { badge.textContent = String(count); badge.hidden = count === 0; }
}

function renderProducts() {
  const grid = document.getElementById('productsGrid');
  const countEl = document.getElementById('resultsCount');
  const allProducts = getAllProducts();
  const items = getFilteredProducts();

  let activeTags = '';
  if (state.wishlistOnly) activeTags += ' <span style="color:var(--rose); font-weight:700;">(Saved Wishlist)</span>';
  if (state.dealsOnly) activeTags += ' <span style="color:#EA580C; font-weight:700;">(Hot Deals)</span>';

  countEl.innerHTML = `Showing <strong>${items.length}</strong> of <strong>${allProducts.length}</strong> products${activeTags}`;

  if (items.length === 0) {
    grid.innerHTML = `
      <div class="empty-state">
        <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" stroke-width="1.8" style="margin:0 auto;">
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
        <h3>No matching products found</h3>
        <p>Try widening your price range, clearing your search term, or switching categories.</p>
        <button type="button" class="btn-hero-primary" onclick="resetAllFilters()">Reset All Filters</button>
      </div>
    `;
    return;
  }

  grid.innerHTML = items.map(product => {
    const discount = getDiscountPercent(product.price, product.originalPrice);
    const isSaved = state.wishlist.includes(product.id);
    const condClass = product.condition === 'Brand New' ? 'new' : 'like-new';
    const fallbackUrl = getFallbackImageUrl(product);
    const safeTitle = escapeHtml(product.title);
    const safeDesc = escapeHtml(product.description);
    const safeSeller = escapeHtml(product.seller);
    const safeLocation = escapeHtml(product.location);

    return `
      <article class="product-card">
        <div class="product-media" onclick="openQuickView(${product.id})">
          <img
            src="${escapeHtml(product.image || fallbackUrl)}"
            alt="${safeTitle}"
            loading="lazy"
            onerror="this.onerror=null; this.src='${fallbackUrl}';"
          />
          <div class="card-badges-left">
            ${product.isMerchantPost ? `<span class="discount-badge" style="background:#10B981;">NEW LISTING</span>` : ''}
            ${discount > 0 ? `<span class="discount-badge">-${discount}%</span>` : ''}
            <span class="condition-badge ${condClass}">${escapeHtml(product.condition)}</span>
          </div>
          <button
            type="button"
            class="card-wishlist-btn ${isSaved ? 'saved' : ''}"
            aria-label="Toggle wishlist for ${safeTitle}"
            onclick="event.stopPropagation(); toggleWishlist(${product.id})"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="${isSaved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.2">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
          </button>
          <button
            type="button"
            class="quick-view-trigger"
            onclick="event.stopPropagation(); openQuickView(${product.id})"
          >
            Quick View
          </button>
        </div>

        <div class="product-body">
          <div class="product-meta-top">
            <span class="product-cat-tag">${escapeHtml(product.category)}</span>
            <span class="seller-verified" title="${safeSeller}">
              ✓ ${safeLocation} • ${safeSeller}
            </span>
          </div>

          <h3 class="product-title" onclick="openQuickView(${product.id})">${safeTitle}</h3>
          <p class="product-desc">${safeDesc}</p>

          <div class="product-rating">
            <span class="stars" aria-label="${product.rating} out of 5 stars">${renderStars(product.rating)}</span>
            <span class="rating-val">${product.rating.toFixed(1)}</span>
            <span class="review-count">(${product.reviews})</span>
          </div>

          <div class="product-footer">
            <div class="price-row">
              <span class="price-current">${formatETB(product.price)}</span>
              ${product.originalPrice > product.price ? `<span class="price-original">${formatETB(product.originalPrice)}</span>` : ''}
            </div>
            <button
              type="button"
              class="add-to-cart-btn"
              onclick="addToCart(${product.id}, this, 1)"
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
                <circle cx="9" cy="21" r="1"></circle>
                <circle cx="20" cy="21" r="1"></circle>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
              </svg>
              Add to Cart
            </button>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

/* CART & WISHLIST ACTIONS (WITH QUANTITY SUPPORT) */
function addToCart(productId, btnElement = null, quantity = 1) {
  const product = getAllProducts().find(p => p.id === productId);
  if (!product) return;

  const qtyToAdd = Math.max(1, Math.min(20, Number(quantity) || 1));
  const existing = state.cart.find(item => item.id === productId);
  if (existing) {
    existing.qty = Math.min(20, existing.qty + qtyToAdd);
  } else {
    state.cart.push({ id: productId, qty: qtyToAdd });
  }

  persistState();
  updateHeaderCounters(true, false);
  renderCartDrawer();
  showToast(`Added ${qtyToAdd} × "${product.title}" to cart!`, 'success');

  if (btnElement) {
    const originalHTML = btnElement.innerHTML;
    btnElement.classList.add('added');
    btnElement.innerHTML = '✓ Added to Cart';
    setTimeout(() => {
      btnElement.classList.remove('added');
      btnElement.innerHTML = originalHTML;
    }, 900);
  }
}

function updateCartQty(productId, delta) {
  const item = state.cart.find(i => i.id === productId);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    state.cart = state.cart.filter(i => i.id !== productId);
  } else if (item.qty > 20) {
    item.qty = 20;
    showToast('Maximum 20 units per item.');
  }

  persistState();
  updateHeaderCounters();
  renderCartDrawer();
}

function removeFromCart(productId) {
  const product = getAllProducts().find(p => p.id === productId);
  state.cart = state.cart.filter(i => i.id !== productId);
  persistState();
  updateHeaderCounters();
  renderCartDrawer();
  if (product) showToast(`Removed "${product.title}" from cart.`);
}

function toggleWishlist(productId) {
  const product = getAllProducts().find(p => p.id === productId);
  if (!product) return;

  const idx = state.wishlist.indexOf(productId);
  if (idx > -1) {
    state.wishlist.splice(idx, 1);
    showToast('Removed from Saved Wishlist.', 'wishlist');
  } else {
    state.wishlist.push(productId);
    showToast(`Saved "${product.title}" to Wishlist!`, 'wishlist');
  }

  persistState();
  updateHeaderCounters(false, true);
  renderProducts();

  if (activeModalProductId === productId) {
    updateModalWishlistBtn(productId);
  }
}

function updateHeaderCounters(popCart = false, popWish = false) {
  const totalCartItems = state.cart.reduce((sum, item) => sum + item.qty, 0);
  document.getElementById('cartCounter').textContent = totalCartItems;
  document.getElementById('drawerItemCount').textContent = totalCartItems;
  document.getElementById('wishlistCounter').textContent = state.wishlist.length;

  if (popCart) animateBadge('cartCounter');
  if (popWish) animateBadge('wishlistCounter');
}

/* SLIDE-OUT CART DRAWER */
function openCartDrawer() {
  renderCartDrawer();
  document.getElementById('cartBackdrop').classList.add('open');
  document.getElementById('cartDrawer').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeCartDrawer() {
  document.getElementById('cartBackdrop').classList.remove('open');
  document.getElementById('cartDrawer').classList.remove('open');
  document.body.style.overflow = '';
}

function renderCartDrawer() {
  const container = document.getElementById('cartItemsContainer');
  const footer = document.getElementById('cartFooter');
  const allProducts = getAllProducts();

  if (state.cart.length === 0) {
    container.innerHTML = `
      <div class="cart-empty-msg">
        <img src="og_and_logo_assets/logo/gulit-icon.png" alt="Gulit.et" style="height:110px; width:auto; display:block; margin:0 auto 10px;" />
        <h3>Your cart is empty</h3>
        <p style="font-size:0.86rem;">Add items to see the total price of what you plan to buy.</p>
      </div>
    `;
    footer.style.display = 'none';
    return;
  }

  footer.style.display = 'flex';
  let total = 0;
  let totalQty = 0;

  container.innerHTML = state.cart.map(entry => {
    const product = allProducts.find(p => p.id === entry.id);
    if (!product) return '';
    const lineTotal = product.price * entry.qty;
    total += lineTotal;
    totalQty += entry.qty;
    const fallbackUrl = getFallbackImageUrl(product);
    const telHref = 'tel:' + product.phone.replace(/\s/g, '');

    return `
      <div class="cart-item">
        <img
          class="cart-item-img"
          src="${escapeHtml(product.image || fallbackUrl)}"
          alt="${escapeHtml(product.title)}"
          onerror="this.onerror=null; this.src='${fallbackUrl}';"
        />
        <div class="cart-item-info">
          <div class="cart-item-title">${escapeHtml(product.title)}</div>
          <div class="cart-item-seller">${escapeHtml(product.seller)} • ${escapeHtml(product.location)}</div>
          <a class="seller-call" href="${escapeHtml(telHref)}">Call seller: ${escapeHtml(product.phone)}</a>
          <div class="cart-item-price">${formatETB(product.price)}${entry.qty > 1 ? ` × ${entry.qty} = <strong>${formatETB(lineTotal)}</strong>` : ''}</div>
          <div class="qty-controls">
            <button type="button" class="qty-btn" aria-label="Decrease quantity" onclick="updateCartQty(${product.id}, -1)">−</button>
            <span class="qty-val">${entry.qty}</span>
            <button type="button" class="qty-btn" aria-label="Increase quantity" onclick="updateCartQty(${product.id}, 1)">+</button>
          </div>
        </div>
        <button type="button" class="remove-item-btn" aria-label="Remove item" onclick="removeFromCart(${product.id})">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
            <path d="M10 11v6"></path>
            <path d="M14 11v6"></path>
          </svg>
        </button>
      </div>
    `;
  }).join('');

  document.getElementById('cartQtyLabel').textContent = totalQty + (totalQty === 1 ? ' item' : ' items');
  document.getElementById('cartTotal').textContent = formatETB(total);
}

/* PRODUCT QUICK-VIEW MODAL (WITH QUANTITY SELECTOR & GALLERY THUMBNAILS) */
function openQuickView(productId) {
  const product = getAllProducts().find(p => p.id === productId);
  if (!product) return;

  activeModalProductId = productId;
  modalQty = 1;
  document.getElementById('modalQtyVal').textContent = '1';

  const discount = getDiscountPercent(product.price, product.originalPrice);
  const fallbackUrl = getFallbackImageUrl(product);

  const modalImg = document.getElementById('modalImg');
  modalImg.src = product.image || fallbackUrl;
  modalImg.alt = product.title;
  modalImg.onerror = function () {
    this.onerror = null;
    this.src = fallbackUrl;
  };

  const modalMedia = modalImg.parentElement;
  const oldStrip = modalMedia.querySelector('.modal-thumbs-strip');
  if (oldStrip) oldStrip.remove();

  const gallery = Array.isArray(product.images) && product.images.length > 0 ? product.images : [];
  if (gallery.length > 1) {
    const strip = document.createElement('div');
    strip.className = 'modal-thumbs-strip';
    strip.style.cssText = 'display:flex; gap:6px; flex-wrap:wrap; margin-top:8px; justify-content:center; padding:8px;';
    strip.innerHTML = gallery.map((src, i) => `
      <img
        src="${escapeHtml(src)}"
        alt="${escapeHtml(product.title)} photo ${i + 1}"
        style="width:46px; height:46px; object-fit:cover; border-radius:6px; cursor:pointer; border:2px solid ${i === 0 ? '#0E7C4A' : 'transparent'};"
      />
    `).join('');

    strip.querySelectorAll('img').forEach(thumb => {
      thumb.addEventListener('click', () => {
        modalImg.src = thumb.src;
        strip.querySelectorAll('img').forEach(t => (t.style.borderColor = 'transparent'));
        thumb.style.borderColor = '#0E7C4A';
      });
    });

    modalMedia.appendChild(strip);
  }

  document.getElementById('modalCategory').textContent = product.category;
  const condEl = document.getElementById('modalCondition');
  condEl.textContent = product.condition;
  condEl.className = 'condition-badge ' + (product.condition === 'Brand New' ? 'new' : 'like-new');

  const discEl = document.getElementById('modalDiscount');
  discEl.textContent = discount > 0 ? `Save ${discount}%` : '';
  discEl.style.display = discount > 0 ? 'inline-block' : 'none';

  document.getElementById('modalTitle').textContent = product.title;
  document.getElementById('modalRating').innerHTML = `
    <span class="stars">${renderStars(product.rating)}</span>
    <span class="rating-val">${product.rating.toFixed(1)}</span>
    <span class="review-count">(${product.reviews} reviews)</span>
  `;
  document.getElementById('modalPrice').textContent = formatETB(product.price);
  const origEl = document.getElementById('modalOriginalPrice');
  origEl.textContent = product.originalPrice > product.price ? formatETB(product.originalPrice) : '';

  document.getElementById('modalDesc').textContent = product.description;
  document.getElementById('modalSeller').textContent = `${product.seller} (${product.location})`;

  const phoneEl = document.getElementById('modalPhone');
  phoneEl.textContent = product.phone;
  phoneEl.href = 'tel:' + product.phone.replace(/\s/g, '');

  const addBtn = document.getElementById('modalAddToCartBtn');
  addBtn.onclick = () => addToCart(product.id, addBtn, modalQty);

  updateModalWishlistBtn(product.id);

  document.getElementById('quickViewModal').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function updateModalWishlistBtn(productId) {
  const btn = document.getElementById('modalWishlistBtn');
  const isSaved = state.wishlist.includes(productId);
  btn.classList.toggle('active', isSaved);
  btn.onclick = () => toggleWishlist(productId);
}

function closeQuickView() {
  document.getElementById('quickViewModal').classList.remove('open');
  activeModalProductId = null;
  document.body.style.overflow = '';
}

/* LIVE FLASH DEALS COUNTDOWN TIMER */
function startFlashCountdown() {
  if (!document.getElementById('timerHours')) return;
  let remainingSeconds = 5 * 3600 + 42 * 60 + 19;

  function tick() {
    const hrs = Math.floor(remainingSeconds / 3600);
    const mins = Math.floor((remainingSeconds % 3600) / 60);
    const secs = remainingSeconds % 60;

    document.getElementById('timerHours').textContent = String(hrs).padStart(2, '0');
    document.getElementById('timerMinutes').textContent = String(mins).padStart(2, '0');
    document.getElementById('timerSeconds').textContent = String(secs).padStart(2, '0');

    remainingSeconds = remainingSeconds > 0 ? remainingSeconds - 1 : 6 * 3600;
  }

  tick();
  setInterval(tick, 1000);
}

/* FILTER CONTROLS SYNC & EVENT BINDINGS */
function syncUIControls() {
  document.getElementById('headerCategorySelect').value = state.category;
  document.getElementById('searchInput').value = state.searchQuery;
  document.getElementById('priceRange').value = state.maxPrice;
  const minPriceInput = document.getElementById('minPriceInput');
  if (minPriceInput) minPriceInput.value = state.minPrice;
  syncLocationControls();
  document.getElementById('priceRangeLabel').textContent = 'Up to ' + formatETB(state.maxPrice);
  document.getElementById('conditionFilter').value = state.condition;
  document.getElementById('ratingFilter').value = String(state.minRating);
  document.getElementById('sortSelect').value = state.sortBy;

  document.getElementById('wishlistOnlyToggle').classList.toggle('active', state.wishlistOnly);
  document.getElementById('headerWishlistBtn').classList.toggle('active', state.wishlistOnly);
  document.getElementById('dealsOnlyToggle').classList.toggle('active', state.dealsOnly);
}

function resetAllFilters() {
  state.searchQuery = '';
  state.category = 'All';
  state.minPrice = 0;
  state.maxPrice = 600000;
  state.condition = 'All';
  state.minRating = 0;
  state.sortBy = 'featured';
  state.wishlistOnly = false;
  state.dealsOnly = false;
  state.deliveryRegion = 'All Ethiopia';
  state.deliveryCity = 'All Cities';
  persistState();
  syncUIControls();
  updateActiveFilterCount();
  renderCategories();
  renderProducts();
  showToast('Filters reset to default.');
}

function initEventListeners() {
  const filterModal = document.getElementById('advancedFilterModal');
  const openFiltersBtn = document.getElementById('openFiltersBtn');
  const closeFiltersBtn = document.getElementById('closeFiltersBtn');
  const closeFilters = () => { filterModal.classList.remove('is-open'); filterModal.setAttribute('aria-hidden', 'true'); document.body.classList.remove('filter-modal-open'); };
  const openFilters = () => { filterModal.classList.add('is-open'); filterModal.setAttribute('aria-hidden', 'false'); document.body.classList.add('filter-modal-open'); closeFiltersBtn.focus(); };
  openFiltersBtn.addEventListener('click', openFilters);
  closeFiltersBtn.addEventListener('click', closeFilters);
  filterModal.addEventListener('click', e => { if (e.target === filterModal) closeFilters(); });
  document.getElementById('applyFiltersBtn').addEventListener('click', closeFilters);
  document.getElementById('minPriceInput').addEventListener('change', e => {
    state.minPrice = Math.min(600000, Math.max(0, Number(e.target.value) || 0));
    e.target.value = state.minPrice;
    if (state.minPrice > state.maxPrice) { state.maxPrice = state.minPrice; document.getElementById('priceRange').value = Math.min(state.maxPrice, 600000); }
    renderProducts(); updateActiveFilterCount();
  });
  document.getElementById('regionFilter').addEventListener('change', e => {
    state.deliveryRegion = e.target.value;
    state.deliveryCity = 'All Cities';
    syncLocationControls(); persistState(); renderProducts(); updateActiveFilterCount();
  });
  document.getElementById('cityFilter').addEventListener('change', e => {
    state.deliveryCity = e.target.value;
    syncLocationControls(); persistState(); renderProducts(); updateActiveFilterCount();
  });
  const citySelector = document.getElementById('citySelector');
  const locationMenu = document.getElementById('headerLocationMenu');
  const locationOptions = document.getElementById('headerLocationOptions');
  citySelector.addEventListener('click', () => {
    if (locationMenu.hidden) openHeaderLocationMenu();
    else closeHeaderLocationMenu();
  });
  document.getElementById('locationMenuClose').addEventListener('click', closeHeaderLocationMenu);
  document.getElementById('locationBackBtn').addEventListener('click', () => {
    headerLocationView = 'regions';
    headerLocationRegion = null;
    renderHeaderLocationMenu();
  });
  // Handle selection on the whole menu (not only the options list). This keeps
  // the second-level city view reliable on desktop and inside the mobile drawer.
  locationMenu.addEventListener('click', e => {
    const option = e.target.closest('[data-location-action]');
    if (!option) return;
    e.preventDefault();
    e.stopPropagation();
    const action = option.dataset.locationAction || '';
    if (action === 'all-ethiopia') {
      applyHeaderLocation('All Ethiopia', 'All Cities');
    } else if (action === 'all-region') {
      applyHeaderLocation(headerLocationRegion, 'All Cities');
    } else if (action.startsWith('region:')) {
      const selectedRegion = action.slice(7);
      if (!ETHIOPIA_REGIONS[selectedRegion]) return;
      headerLocationRegion = selectedRegion;
      headerLocationView = 'cities';
      renderHeaderLocationMenu();
      // Keep the menu open and visibly move to the city list.
      locationMenu.hidden = false;
      document.getElementById('citySelector')?.setAttribute('aria-expanded', 'true');
    } else if (action.startsWith('city:')) {
      const selectedCity = action.slice(5);
      if (headerLocationRegion && getCityOptionsForRegion(headerLocationRegion).includes(selectedCity)) {
        applyHeaderLocation(headerLocationRegion, selectedCity);
      }
    }
  });
  document.addEventListener('click', e => {
    if (!e.target.closest('.location-picker')) closeHeaderLocationMenu();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeHeaderLocationMenu();
  });

  const searchInput = document.getElementById('searchInput');
  searchInput.addEventListener('input', e => {
    state.searchQuery = e.target.value;
    renderProducts();
  });

  document.getElementById('searchForm').addEventListener('submit', e => {
    e.preventDefault();
    state.searchQuery = searchInput.value;
    renderProducts();
    document.getElementById('productsSection').scrollIntoView({ behavior: 'smooth' });
  });

  document.getElementById('headerCategorySelect').addEventListener('change', e => {
    state.category = e.target.value;
    renderCategories();
    renderProducts();
  });

  document.getElementById('priceRange').addEventListener('input', e => {
    state.maxPrice = Number(e.target.value);
    document.getElementById('priceRangeLabel').textContent = 'Up to ' + formatETB(state.maxPrice);
    renderProducts(); updateActiveFilterCount();
  });

  document.getElementById('conditionFilter').addEventListener('change', e => {
    state.condition = e.target.value;
    renderProducts(); updateActiveFilterCount();
  });

  document.getElementById('ratingFilter').addEventListener('change', e => {
    state.minRating = Number(e.target.value);
    renderProducts(); updateActiveFilterCount();
  });

  document.getElementById('sortSelect').addEventListener('change', e => {
    state.sortBy = e.target.value;
    renderProducts(); updateActiveFilterCount();
  });

  document.getElementById('resetFiltersBtn').addEventListener('click', resetAllFilters);

  // Deals Only Toggle
  document.getElementById('dealsOnlyToggle').addEventListener('click', () => {
    state.dealsOnly = !state.dealsOnly;
    syncUIControls();
    renderProducts();
  });

  // Wishlist Filter Toggles
  const toggleWishlistView = () => {
    state.wishlistOnly = !state.wishlistOnly;
    syncUIControls();
    renderProducts();
    if (state.wishlistOnly) {
      document.getElementById('productsSection').scrollIntoView({ behavior: 'smooth' });
    }
  };
  document.getElementById('wishlistOnlyToggle').addEventListener('click', toggleWishlistView);
  document.getElementById('headerWishlistBtn').addEventListener('click', toggleWishlistView);

  // Quick View Quantity Buttons
  document.getElementById('modalQtyMinus').addEventListener('click', () => {
    if (modalQty > 1) {
      modalQty--;
      document.getElementById('modalQtyVal').textContent = String(modalQty);
    }
  });
  document.getElementById('modalQtyPlus').addEventListener('click', () => {
    if (modalQty < 20) {
      modalQty++;
      document.getElementById('modalQtyVal').textContent = String(modalQty);
    }
  });

  // Merchant Sell Modal Buttons
  document.getElementById('openSellModalBtn').addEventListener('click', openSellModal);
  const heroSellBtn = document.getElementById('heroSellBtn');
  if (heroSellBtn) heroSellBtn.addEventListener('click', openSellModal);
  document.getElementById('closeSellModalBtn').addEventListener('click', closeSellModal);
  document.getElementById('sellItemModal').addEventListener('click', e => {
    if (e.target.id === 'sellItemModal') closeSellModal();
  });

  // Footer Clean Event Listeners
  document.querySelectorAll('#footerCategoryLinks a').forEach(link => {
    link.addEventListener('click', () => {
      state.category = link.dataset.cat;
      state.wishlistOnly = false;
      syncUIControls();
      renderCategories();
      renderProducts();
    });
  });


  const footerSellLink = document.getElementById('footerSellLink');
  if (footerSellLink) footerSellLink.addEventListener('click', (event) => { event.preventDefault(); openSellModal(); });

  const footerNewsletterForm = document.getElementById('footerNewsletterForm');
  if (footerNewsletterForm) footerNewsletterForm.addEventListener('submit', (event) => {
    event.preventDefault();
    showToast('Newsletter sign-up is a preview and is not connected yet.', 'success');
    footerNewsletterForm.reset();
  });


  // Cart Drawer Open / Close
  document.getElementById('openCartBtn').addEventListener('click', openCartDrawer);
  document.getElementById('closeCartBtn').addEventListener('click', closeCartDrawer);
  document.getElementById('cartBackdrop').addEventListener('click', closeCartDrawer);

  // Modal Close Events
  document.getElementById('closeModalBtn').addEventListener('click', closeQuickView);
  document.getElementById('quickViewModal').addEventListener('click', e => {
    if (e.target.id === 'quickViewModal') closeQuickView();
  });

  // Keyboard Escape support
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      closeQuickView();
      closeCartDrawer();
      closeSellModal();
      const filterModal = document.getElementById('advancedFilterModal');
      if (filterModal && filterModal.classList.contains('is-open')) { filterModal.classList.remove('is-open'); filterModal.setAttribute('aria-hidden', 'true'); document.body.classList.remove('filter-modal-open'); }
    }
  });
}

/* BOOTSTRAP APPLICATION ON LOAD */
window.addEventListener('DOMContentLoaded', () => {
  loadSavedState();
  updateNavbarAuthState();
  syncUIControls();
  renderCategories();
  renderProducts();
  updateHeaderCounters();
  initEventListeners();
  startFlashCountdown();

  // Auto-open sell modal if redirected back after login/signup (?action=sell)
  const params = new URLSearchParams(window.location.search);
  if (params.get('action') === 'sell') {
    openSellModal();
  }
});

/* Seller coverage: regions and cities counted from ETHIOPIA_REGIONS */
(function updateCoverageCounts() {
  try {
    const regionNames = Object.keys(ETHIOPIA_REGIONS);
    const cityCount = new Set(Object.values(ETHIOPIA_REGIONS).flat()).size;
    const r = document.getElementById('heroRegionCount');
    const c = document.getElementById('heroCityCount');
    if (r) r.textContent = regionNames.length;
    if (c) c.textContent = cityCount;
  } catch (e) { /* keep the default text */ }
})();
