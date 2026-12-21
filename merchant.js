/* MERCHANT ACCOUNT GATE & LISTING PUBLISHER (WITH MULTI-IMAGE UPLOAD, MAX 10) */

const MAX_UPLOAD_IMAGES = 10;
let uploadedImagesData = []; // Stores compressed base64 data URLs

function getActiveMerchantSession() {
  const possibleKeys = ['gulit_user', 'gulit_session', 'currentUser', 'loggedInUser'];
  for (const key of possibleKeys) {
    try {
      const val = localStorage.getItem(key);
      if (val) {
        const parsed = JSON.parse(val);
        if (parsed && (parsed.email || parsed.name || parsed.phone)) {
          return parsed;
        }
      }
    } catch (e) {
      // ignore malformed JSON
    }
  }
  return null;
}

function updateNavbarAuthState() {
  const slot = document.getElementById('authHeaderSlot');
  if (!slot) return;

  const user = getActiveMerchantSession();
  if (user) {
    const displayName = escapeHtml(user.shopName || user.name || user.email || 'Merchant');
    slot.innerHTML = `
      <div style="display:flex; align-items:center; gap:6px;">
        <span class="icon-action-btn" style="background:#ECFDF5; color:#059669; border-color:#A7F3D0; cursor:default;" title="Signed in">
          ✓ ${displayName}
        </span>
        <button type="button" id="logoutBtn" class="icon-action-btn" title="Sign out" style="padding:8px 10px;">
          Logout
        </button>
      </div>
    `;
    document.getElementById('logoutBtn').addEventListener('click', () => {
      ['gulit_user', 'gulit_session', 'currentUser', 'loggedInUser'].forEach(k => localStorage.removeItem(k));
      updateNavbarAuthState();
      showToast('Signed out from your account.');
    });
  } else {
    slot.innerHTML = `
      <a href="login.html" class="icon-action-btn signin-link" title="Sign in or create an account">
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
          <circle cx="12" cy="7" r="4"></circle>
        </svg>
        <span class="action-label-text">Sign in</span>
      </a>
    `;
  }
}

function compressImageToDataUrl(file, maxWidth = 720, quality = 0.68) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.onload = e => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

function renderImagePreviews() {
  const grid = document.getElementById('sellImagePreviewGrid');
  const countLabel = document.getElementById('sellImageCount');
  if (!grid || !countLabel) return;

  countLabel.textContent = `${uploadedImagesData.length} / ${MAX_UPLOAD_IMAGES} photos selected`;

  grid.innerHTML = uploadedImagesData
    .map(
      (dataUrl, idx) => `
        <div style="position:relative; width:64px; height:64px; border-radius:8px; overflow:hidden; border:1px solid #E5E7EB;">
          <img src="${dataUrl}" alt="Preview ${idx + 1}" style="width:100%; height:100%; object-fit:cover;" />
          <button
            type="button"
            data-remove-idx="${idx}"
            aria-label="Remove photo ${idx + 1}"
            style="position:absolute; top:2px; right:2px; width:18px; height:18px; border-radius:50%; border:none; background:rgba(30,27,75,0.85); color:#fff; font-size:12px; line-height:1; cursor:pointer; display:flex; align-items:center; justify-content:center;"
          >&times;</button>
          ${idx === 0 ? `<span style="position:absolute; bottom:0; left:0; right:0; background:#0E7C4A; color:#fff; font-size:9px; text-align:center; font-weight:700;">MAIN</span>` : ''}
        </div>
      `
    )
    .join('');

  grid.querySelectorAll('[data-remove-idx]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.removeIdx);
      uploadedImagesData.splice(idx, 1);
      renderImagePreviews();
    });
  });
}

function getOwnMerchantListings(user) {
  if (!user || typeof getMerchantListings !== 'function') return [];
  const listings = getMerchantListings();
  const userEmail = (user.email || '').trim().toLowerCase();
  const userShop = (user.shopName || user.name || '').trim().toLowerCase();

  return listings.filter(item => {
    const ownerEmail = (item.ownerEmail || '').trim().toLowerCase();
    const seller = (item.seller || '').trim().toLowerCase();
    if (userEmail && ownerEmail) return ownerEmail === userEmail;
    return Boolean(userShop && seller === userShop);
  });
}

function renderMerchantOwnListings(user) {
  const container = document.getElementById('merchantOwnListings');
  if (!container) return;

  const mine = getOwnMerchantListings(user);
  if (!mine.length) {
    container.innerHTML = '<p style="font-size:0.84rem; color:#64748B;">No listings posted under this account yet.</p>';
    return;
  }

  container.innerHTML = mine
    .map(item => {
      const status = (item.approvalStatus || 'pending').toUpperCase();
      const statusColor = status === 'APPROVED' ? '#059669' : status === 'CANCELLED' ? '#DC2626' : '#D97706';
      return `
        <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; padding:10px; border:1px solid #E5E7EB; border-radius:10px; background:#FFFFFF;">
          <div style="min-width:0;">
            <div style="font-weight:700; font-size:0.9rem; color:#0B1720; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
              ${escapeHtml(item.title)}
            </div>
            <div style="font-size:0.78rem; color:#475569;">
              ${Number(item.price).toLocaleString('en-US')} ETB • <strong style="color:${statusColor};">${status}</strong>
            </div>
          </div>
          <div style="display:flex; gap:6px; flex-shrink:0;">
            <button type="button" onclick="editMerchantListing(${item.id})" style="padding:6px 10px; border-radius:8px; background:#EFF6FF; color:#1D4ED8; font-weight:700; font-size:0.78rem;">
              Edit
            </button>
            <button type="button" onclick="deleteMerchantListing(${item.id})" style="padding:6px 10px; border-radius:8px; background:#FEF2F2; color:#B91C1C; font-weight:700; font-size:0.78rem;">
              Delete
            </button>
          </div>
        </div>
      `;
    })
    .join('');
}

function canManageMerchantListing(target, user) {
  if (!target || !user) return false;
  const email = String(user.email || '').trim().toLowerCase();
  const ownerEmail = String(target.ownerEmail || '').trim().toLowerCase();
  if (email && ownerEmail) return email === ownerEmail;
  const shop = String(user.shopName || user.name || '').trim().toLowerCase();
  return Boolean(shop && shop === String(target.seller || '').trim().toLowerCase());
}

function editMerchantListing(productId) {
  const user = getActiveMerchantSession();
  const listings = getMerchantListings();
  const target = listings.find(p => Number(p.id) === Number(productId));
  if (!canManageMerchantListing(target, user)) {
    showToast('You can only edit listings posted by your account.');
    return;
  }

  const newTitle = prompt('New title:', target.title);
  if (newTitle === null) return;

  const newPrice = Number(prompt('New price (ETB):', target.price));
  if (!Number.isFinite(newPrice) || newPrice < 50) {
    showToast('Please enter a valid price (at least 50 ETB).');
    return;
  }

  const newDesc = prompt('New description:', target.description || '');
  if (newDesc === null) return;

  const updated = listings.map(p =>
    p.id === productId
      ? {
          ...p,
          title: newTitle.trim() || p.title,
          price: newPrice,
          description: newDesc.trim() || p.description,
          approvalStatus: 'pending',
          reviewedAt: null,
          reviewedBy: null,
          updatedAt: new Date().toISOString()
        }
      : p
  );

  localStorage.setItem('gulit_merchant_listings_v1', JSON.stringify(updated));
  renderProducts();
  renderMerchantOwnListings(getActiveMerchantSession());
  showToast('Listing updated and sent for admin re-approval.', 'success');
}

function deleteMerchantListing(productId) {
  const user = getActiveMerchantSession();
  const listings = getMerchantListings();
  const target = listings.find(p => Number(p.id) === Number(productId));
  if (!canManageMerchantListing(target, user)) {
    showToast('You can only delete listings posted by your account.');
    return;
  }
  if (!confirm(`Delete "${target.title}" from your listings? This cannot be undone.`)) return;
  const updated = listings.filter(p => Number(p.id) !== Number(productId));
  localStorage.setItem('gulit_merchant_listings_v1', JSON.stringify(updated));
  renderProducts();
  renderMerchantOwnListings(getActiveMerchantSession());
  showToast('Listing deleted.');
}

function openSellModal() {
  const modal = document.getElementById('sellItemModal');
  const body = document.getElementById('sellModalBody');
  const user = getActiveMerchantSession();
  uploadedImagesData = [];

  if (!user) {
    body.innerHTML = `
      <div style="text-align:center; padding:12px 8px;">
        <img src="og_and_logo_assets/logo/gulit-logo-horizontal.png" alt="Gulit.et" style="height:56px; width:auto; display:block; margin:0 auto 14px;" />
        <h2 id="sellModalTitle" class="modal-title" style="margin-bottom:8px;">Merchant Account Required</h2>
        <p class="modal-desc" style="margin-bottom:18px;">
          To post items for sale on <strong>Gulit Online Shopping</strong>, you need a registered seller account. This helps buyers find and contact verified merchants easily.
        </p>
        <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
          <a href="login.html?redirect=sell" class="btn-hero-primary" style="text-decoration:none;">
            Login to Account
          </a>
          <a href="signup.html?role=merchant" class="icon-action-btn" style="padding:12px 18px; font-weight:700; text-decoration:none; border:2px solid #0A4F31; color:#0A4F31;">
            Create Merchant Account
          </a>
        </div>
        <div style="margin-top:16px; padding-top:14px; border-top:1px dashed #E5E7EB;">
          <button type="button" id="quickDemoMerchantBtn" style="background:none; border:none; color:#059669; font-weight:700; cursor:pointer; text-decoration:underline; font-size:0.85rem;">
            Quick Demo: Continue as Sample Merchant (For School Presentation)
          </button>
        </div>
      </div>
    `;

    document.getElementById('quickDemoMerchantBtn').addEventListener('click', () => {
      localStorage.setItem('gulit_user', JSON.stringify({
        name: 'Abebe Bekele',
        shopName: 'Abebe Electronics & More',
        email: 'abebe@gulit.et',
        phone: '+251 911 234 567',
        region: 'Addis Ababa',
        city: 'Addis Ababa'
      }));
      updateNavbarAuthState();
      openSellModal();
      showToast('Demo Merchant session activated!', 'success');
    });
  } else {
    const defaultSeller = escapeHtml(user.shopName || user.name || '');
    const defaultPhone = escapeHtml(user.phone || '+251 911 ');
    const defaultRegion = user.region || 'Addis Ababa';
    const defaultCity = user.city || 'Addis Ababa';
    const regionNames = typeof ETHIOPIA_REGIONS !== 'undefined' ? Object.keys(ETHIOPIA_REGIONS) : ['Addis Ababa'];
    const initialCities = (typeof ETHIOPIA_REGIONS !== 'undefined' && ETHIOPIA_REGIONS[defaultRegion]) || ['Addis Ababa'];

    body.innerHTML = `
      <h2 id="sellModalTitle" class="modal-title">Post a Product on Gulit</h2>
      <p class="modal-desc" style="margin-bottom:12px;">
        Upload up to ${MAX_UPLOAD_IMAGES} photos of your item. New listings are sent to Admin for approval before going live.
      </p>
      <form id="postProductForm" style="display:flex; flex-direction:column; gap:10px;">
        <div>
          <label class="filter-label" for="sellTitle">Product Title *</label>
          <input type="text" id="sellTitle" class="search-input" style="width:100%; border:1px solid #D1D5DB; border-radius:8px; padding:10px;" placeholder="e.g., Samsung Galaxy A24 (128GB)" required />
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
          <div>
            <label class="filter-label" for="sellCategory">Category *</label>
            <select id="sellCategory" class="filter-select" style="width:100%;" required>
              <option value="Phones & Tablets">Phones &amp; Tablets</option>
              <option value="Electronics">Electronics</option>
              <option value="Home, Furniture & Appliances">Home, Furniture &amp; Appliances</option>
              <option value="Fashion">Fashion</option>
              <option value="Health & Beauty">Health &amp; Beauty</option>
              <option value="Sports & Outdoors">Sports &amp; Outdoors</option>
              <option value="Babies & Kids">Babies &amp; Kids</option>
            </select>
          </div>
          <div>
            <label class="filter-label" for="sellCondition">Condition *</label>
            <select id="sellCondition" class="filter-select" style="width:100%;" required>
              <option value="Brand New">Brand New</option>
              <option value="Used">Used</option>
            </select>
          </div>
        </div>

        <div style="display:grid; grid-template-columns:1fr; gap:10px;">
          <div>
            <label class="filter-label" for="sellPrice">Selling Price (ETB) *</label>
            <input type="number" id="sellPrice" min="50" class="search-input" style="width:100%; border:1px solid #D1D5DB; border-radius:8px; padding:10px;" placeholder="15000" required />
          </div>
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
          <div>
            <label class="filter-label" for="sellShopName">Shop / Seller Name *</label>
            <input type="text" id="sellShopName" value="${defaultSeller}" class="search-input" style="width:100%; border:1px solid #D1D5DB; border-radius:8px; padding:10px;" required />
          </div>
          <div>
            <label class="filter-label" for="sellPhone">Contact Phone *</label>
            <input type="tel" id="sellPhone" value="${defaultPhone}" class="search-input" style="width:100%; border:1px solid #D1D5DB; border-radius:8px; padding:10px;" required />
          </div>
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
          <div>
            <label class="filter-label" for="sellRegion">Region *</label>
            <select id="sellRegion" class="filter-select" style="width:100%;" required>
              ${regionNames.map(r => `<option value="${escapeHtml(r)}" ${r === defaultRegion ? 'selected' : ''}>${escapeHtml(r)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="filter-label" for="sellCity">City *</label>
            <select id="sellCity" class="filter-select" style="width:100%;" required>
              ${initialCities.map(c => `<option value="${escapeHtml(c)}" ${c === defaultCity ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
            </select>
          </div>
        </div>

        <!-- Multi-Image Upload Field (Up to 10 Photos) -->
        <div style="border:1.5px dashed #9CA3AF; border-radius:10px; padding:10px; background:#F9FAFB;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
            <label class="filter-label" for="sellImagesInput" style="margin:0;">Product Photos (Max 10)</label>
            <span id="sellImageCount" style="font-size:0.78rem; color:#4B5563; font-weight:600;">0 / ${MAX_UPLOAD_IMAGES} photos selected</span>
          </div>
          <input
            type="file"
            id="sellImagesInput"
            accept="image/*"
            multiple
            style="width:100%; font-size:0.85rem;"
          />
          <div id="sellImagePreviewGrid" style="display:flex; flex-wrap:wrap; gap:8px; margin-top:8px;"></div>
        </div>

        <div>
          <label class="filter-label" for="sellDesc">Short Description *</label>
          <textarea id="sellDesc" rows="2" style="width:100%; border:1px solid #D1D5DB; border-radius:8px; padding:10px; font-family:inherit;" placeholder="Key features, size, color, or warranty details..." required></textarea>
        </div>

        <button type="submit" class="add-to-cart-btn" style="margin-top:6px;">
          Submit Listing for Admin Approval
        </button>
      </form>

      <div style="margin-top:18px; padding-top:14px; border-top:1px solid #E5E7EB;">
        <h3 style="font-size:0.95rem; color:#0B1720; margin-bottom:8px;">My Listings (Edit / Delete)</h3>
        <div id="merchantOwnListings" style="display:flex; flex-direction:column; gap:8px;"></div>
      </div>
    `;

    renderMerchantOwnListings(user);

    const sellRegionEl = document.getElementById('sellRegion');
    const sellCityEl = document.getElementById('sellCity');
    if (sellRegionEl && sellCityEl && typeof ETHIOPIA_REGIONS !== 'undefined') {
      sellRegionEl.addEventListener('change', () => {
        const cities = ETHIOPIA_REGIONS[sellRegionEl.value] || [];
        sellCityEl.innerHTML = cities
          .map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`)
          .join('');
      });
    }

    // Handle photo selection & compression
    document.getElementById('sellImagesInput').addEventListener('change', async e => {
      const files = Array.from(e.target.files || []).filter(f => f.type.startsWith('image/'));
      const remainingSlots = MAX_UPLOAD_IMAGES - uploadedImagesData.length;

      if (remainingSlots <= 0) {
        showToast(`Maximum ${MAX_UPLOAD_IMAGES} photos allowed.`);
        e.target.value = '';
        return;
      }

      const filesToProcess = files.slice(0, remainingSlots);
      if (files.length > remainingSlots) {
        showToast(`Only the first ${remainingSlots} photo(s) were added (max ${MAX_UPLOAD_IMAGES}).`);
      }

      for (const file of filesToProcess) {
        try {
          const compressed = await compressImageToDataUrl(file);
          uploadedImagesData.push(compressed);
        } catch (err) {
          showToast(`Skipped "${file.name}" (could not read image).`);
        }
      }

      e.target.value = '';
      renderImagePreviews();
    });

    // Handle form submit
    document.getElementById('postProductForm').addEventListener('submit', e => {
      e.preventDefault();
      const price = Number(document.getElementById('sellPrice').value);

      const newProduct = {
        id: Date.now(),
        title: document.getElementById('sellTitle').value.trim(),
        category: document.getElementById('sellCategory').value,
        condition: document.getElementById('sellCondition').value,
        price,
        rating: 5.0,
        reviews: 1,
        seller: document.getElementById('sellShopName').value.trim() || 'Local Seller',
        ownerEmail: (user.email || '').trim(),
        region: document.getElementById('sellRegion').value,
        location: document.getElementById('sellCity').value,
        phone: document.getElementById('sellPhone').value.trim(),
        description: document.getElementById('sellDesc').value.trim(),
        image: uploadedImagesData[0] || '',
        images: [...uploadedImagesData],
        fallbackColor: '0E7C4A',
        isMerchantPost: true,
        approvalStatus: 'pending',
        createdAt: new Date().toISOString()
      };

      try {
        saveMerchantListing(newProduct);
      } catch (err) {
        showToast('Storage full! Try uploading fewer or smaller photos.', 'default');
        return;
      }

      uploadedImagesData = [];
      closeSellModal();
      renderProducts();
      showToast(`"${newProduct.title}" submitted for admin approval!`, 'success');
      document.getElementById('productsSection').scrollIntoView({ behavior: 'smooth' });
    });
  }

  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeSellModal() {
  document.getElementById('sellItemModal').classList.remove('open');
  document.body.style.overflow = '';
}