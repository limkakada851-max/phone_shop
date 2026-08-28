/* ============================================================
   products.js — Product CRUD + rendering + search/filter/sort
   + the "View Details" modal with color/storage/quantity picker
   ============================================================ */

const PLACEHOLDER_IMG = 'https://placehold.co/400x400/f4f0e4/a9781e?text=No+Image';

/* ---------- CRUD ---------- */
function loadProducts() {
  return lsGet(LS_KEYS.PRODUCTS, []);
}
function saveProducts(products) {
  lsSet(LS_KEYS.PRODUCTS, products);
}
function getProductById(id) {
  return loadProducts().find(p => p.id === id) || null;
}
function addProduct(product) {
  const products = loadProducts();
  product.id = product.id || generateId('p');
  product.createdAt = Date.now();
  products.push(product);
  saveProducts(products);
  return product;
}
function updateProduct(id, updates) {
  const products = loadProducts();
  const idx = products.findIndex(p => p.id === id);
  if (idx === -1) return null;
  products[idx] = Object.assign({}, products[idx], updates);
  saveProducts(products);
  return products[idx];
}
function deleteProduct(id) {
  let products = loadProducts();
  products = products.filter(p => p.id !== id);
  saveProducts(products);
}
function decreaseStock(id, qty) {
  const products = loadProducts();
  const p = products.find(pr => pr.id === id);
  if (p) {
    p.stock = Math.max(0, (p.stock || 0) - qty);
    saveProducts(products);
  }
}
function restoreStock(id, qty) {
  const products = loadProducts();
  const p = products.find(pr => pr.id === id);
  if (p) {
    p.stock = (p.stock || 0) + qty;
    saveProducts(products);
  }
}

/* ---------- price helpers ---------- */
function getMinStorageOption(product) {
  if (!product.storageOptions || !product.storageOptions.length) {
    return { size: '-', price: product.price || 0, was: product.was || product.price || 0 };
  }
  return product.storageOptions.reduce((min, o) => (o.price < min.price ? o : min), product.storageOptions[0]);
}

/* ---------- search / filter / sort state ---------- */
const catalogState = {
  query: '',
  brand: 'all',
  category: 'all',
  maxPrice: null,
  storage: 'all',
  ram: 'all',
  color: 'all',
  sort: 'default'
};

function searchProducts(products, query) {
  if (!query) return products;
  const q = query.trim().toLowerCase();
  if (!q) return products;
  return products.filter(p =>
    (p.brand || '').toLowerCase().includes(q) ||
    (p.model || '').toLowerCase().includes(q) ||
    (p.category || '').toLowerCase().includes(q) ||
    (p.description || '').toLowerCase().includes(q)
  );
}

function filterProducts(products, filters) {
  return products.filter(p => {
    if (filters.brand && filters.brand !== 'all' && p.brand.toLowerCase() !== filters.brand.toLowerCase()) return false;
    if (filters.category && filters.category !== 'all' && p.category !== filters.category) return false;
    if (filters.ram && filters.ram !== 'all' && p.ram !== filters.ram) return false;
    if (filters.color && filters.color !== 'all' && !(p.colors || []).includes(filters.color)) return false;
    if (filters.storage && filters.storage !== 'all') {
      const hasStorage = (p.storageOptions || []).some(o => o.size === filters.storage);
      if (!hasStorage) return false;
    }
    if (filters.maxPrice) {
      const min = getMinStorageOption(p).price;
      if (min > filters.maxPrice) return false;
    }
    return true;
  });
}

function sortProducts(products, sortBy) {
  const arr = products.slice();
  switch (sortBy) {
    case 'price-asc':
      return arr.sort((a, b) => getMinStorageOption(a).price - getMinStorageOption(b).price);
    case 'price-desc':
      return arr.sort((a, b) => getMinStorageOption(b).price - getMinStorageOption(a).price);
    case 'name-asc':
      return arr.sort((a, b) => a.model.localeCompare(b.model));
    case 'name-desc':
      return arr.sort((a, b) => b.model.localeCompare(a.model));
    case 'newest':
      return arr.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    case 'popular':
      return arr.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    default:
      return arr;
  }
}

function getFilteredSortedProducts() {
  let list = loadProducts();
  list = searchProducts(list, catalogState.query);
  list = filterProducts(list, catalogState);
  list = sortProducts(list, catalogState.sort);
  return list;
}

/* ---------- rendering product cards ---------- */
function buildStockStatusHtml(product) {
  if (product.stock <= 0) return `<span class="stock-status out">Out of Stock</span>`;
  if (product.stock <= 3) return `<span class="stock-status low">Only ${product.stock} left</span>`;
  return `<span class="stock-status in">In Stock</span>`;
}

function buildProductCard(product) {
  const cheapest = getMinStorageOption(product);
  const outOfStock = product.stock <= 0;
  const wishlist = getWishlist();
  const inWishlist = wishlist.includes(product.id);
  const img = product.image || PLACEHOLDER_IMG;

  const optionButtons = (product.storageOptions || []).map((o, i) => `
    <button class="opt-btn ${i === 0 ? 'active' : ''}" data-storage="${escapeHtml(o.size)}"
      data-price="${o.price}" data-was="${o.was || o.price}" ${outOfStock ? 'disabled' : ''}>${escapeHtml(o.size)}</button>
  `).join('');

  return `
    <div class="product-card" data-id="${product.id}" data-brand="${(product.brand || '').toLowerCase()}">
      <button class="wishlist-toggle ${inWishlist ? 'active' : ''}" data-action="wishlist" data-id="${product.id}" title="Add to wishlist">
        ${inWishlist ? '♥' : '♡'}
      </button>
      <div class="img-wrap" data-action="view-details" data-id="${product.id}">
        ${product.isNew ? '<span class="badge-tag">New</span>' : ''}
        ${outOfStock ? '<span class="badge-stock-out">Sold Out</span>' : ''}
        <img src="${img}" alt="${escapeHtml(product.model)}" onerror="this.src='${PLACEHOLDER_IMG}'">
      </div>
      <div class="product-info">
        <span class="brand-title">${escapeHtml(product.brand)}</span>
        <h3 class="product-name" data-action="view-details" data-id="${product.id}">${escapeHtml(product.model)}</h3>
        ${product.rating ? `<div class="rating-row">${'★'.repeat(Math.round(product.rating))}${'☆'.repeat(5 - Math.round(product.rating))} (${product.rating})</div>` : ''}
        ${buildStockStatusHtml(product)}
        ${optionButtons ? `<div class="option-group">${optionButtons}</div>` : ''}
        <div class="price-row">
          <span class="price-now">${formatPrice(cheapest.price)}</span>
          ${cheapest.was && cheapest.was > cheapest.price ? `<span class="price-was">${formatPrice(cheapest.was)}</span>` : ''}
        </div>
        <button class="add-cart-btn" data-action="add-cart" data-id="${product.id}" ${outOfStock ? 'disabled' : ''}>
          ${outOfStock ? 'Out of Stock' : 'Add to Cart'}
        </button>
        <button class="buy-now-btn" data-action="buy-now" data-id="${product.id}" ${outOfStock ? 'disabled' : ''}>Buy Now</button>
        <button class="view-details-btn" data-action="view-details" data-id="${product.id}">View Details</button>
      </div>
    </div>
  `;
}

function displayProducts(products, containerId) {
  const grid = document.getElementById(containerId || 'productGrid');
  if (!grid) return;
  if (!products.length) {
    grid.innerHTML = `<div class="no-result">😕 No products found. Try a different search or filter.</div>`;
    return;
  }
  grid.innerHTML = products.map(buildProductCard).join('');
}

function refreshCatalog() {
  const grid = document.getElementById('productGrid');
  if (!grid) return;
  const list = getFilteredSortedProducts();
  displayProducts(list, 'productGrid');
  const countEl = document.getElementById('resultCount');
  if (countEl) countEl.textContent = list.length + ' product' + (list.length === 1 ? '' : 's');
}

function handleSearchInput(e) {
  catalogState.query = e.target.value;
  refreshCatalog();
}

/* ---------- delegated click handling for product cards on index.html ---------- */
document.addEventListener('click', function (e) {
  const target = e.target.closest('[data-action]');
  if (!target) {
    // brand tile clicks
    const brandTile = e.target.closest('.brand-tile');
    if (brandTile) {
      document.querySelectorAll('.brand-tile').forEach(t => t.classList.remove('active'));
      brandTile.classList.add('active');
      catalogState.brand = brandTile.dataset.brand;
      refreshCatalog();
    }
    // storage/color option buttons inside a card (not modal)
    const optBtn = e.target.closest('.product-card .opt-btn');
    if (optBtn) {
      optBtn.parentElement.querySelectorAll('.opt-btn').forEach(b => b.classList.remove('active'));
      optBtn.classList.add('active');
      const card = optBtn.closest('.product-card');
      const priceNow = card.querySelector('.price-now');
      const priceWas = card.querySelector('.price-was');
      if (priceNow) priceNow.textContent = formatPrice(optBtn.dataset.price);
      if (priceWas) {
        const was = Number(optBtn.dataset.was);
        const now = Number(optBtn.dataset.price);
        if (was > now) { priceWas.style.display = ''; priceWas.textContent = formatPrice(was); }
        else { priceWas.style.display = 'none'; }
      }
    }
    return;
  }

  const action = target.dataset.action;
  const id = target.dataset.id;
  if (action === 'view-details') openProductDetailsModal(id);
  if (action === 'wishlist') toggleWishlistItem(id, target);
  if (action === 'add-cart') {
    const card = target.closest('.product-card');
    const activeOpt = card.querySelector('.opt-btn.active');
    addToCartFromCard(id, card, activeOpt);
  }
  if (action === 'buy-now') {
    const card = target.closest('.product-card');
    const activeOpt = card.querySelector('.opt-btn.active');
    buyNowFromCard(id, card, activeOpt);
  }
});

function addToCartFromCard(id, card, activeOpt) {
  const product = getProductById(id);
  if (!product) return;
  const storage = activeOpt ? activeOpt.dataset.storage : '-';
  const price = activeOpt ? Number(activeOpt.dataset.price) : (product.price || 0);
  const color = (product.colors && product.colors[0]) || '-';
  addToCart({
    productId: product.id,
    brand: product.brand,
    model: product.model,
    image: product.image,
    color,
    storage,
    price,
    qty: 1
  });
}

function buyNowFromCard(id, card, activeOpt) {
  const product = getProductById(id);
  if (!product) return;
  const storage = activeOpt ? activeOpt.dataset.storage : '-';
  const price = activeOpt ? Number(activeOpt.dataset.price) : (product.price || 0);
  const color = (product.colors && product.colors[0]) || '-';
  startBuyNow({
    productId: product.id,
    brand: product.brand,
    model: product.model,
    image: product.image,
    color,
    storage,
    price,
    qty: 1
  });
}

/* ============================================================
   PRODUCT DETAILS MODAL
   ============================================================ */
function ensureProductModal() {
  let modal = document.getElementById('productDetailsModal');
  if (modal) return modal;
  modal = document.createElement('div');
  modal.id = 'productDetailsModal';
  modal.className = 'modal-overlay';
  modal.innerHTML = `<div class="modal-content wide" id="productDetailsContent"></div>`;
  document.body.appendChild(modal);
  modal.addEventListener('click', function (e) {
    if (e.target === modal) modal.classList.remove('open');
  });
  return modal;
}

let currentModalState = { productId: null, color: null, storage: null, qty: 1 };

function openProductDetailsModal(id) {
  const product = getProductById(id);
  if (!product) return;
  const modal = ensureProductModal();
  const content = document.getElementById('productDetailsContent');
  const cheapest = getMinStorageOption(product);

  currentModalState = { productId: id, color: (product.colors || [])[0] || null, storage: cheapest.size, qty: 1 };

  content.innerHTML = `
    <button class="close-modal" id="closePdModal">&times;</button>
    <div class="pd-grid">
      <div class="pd-img"><img src="${product.image || PLACEHOLDER_IMG}" alt="${escapeHtml(product.model)}" onerror="this.src='${PLACEHOLDER_IMG}'"></div>
      <div class="pd-info">
        <span class="brand-title">${escapeHtml(product.brand)}</span>
        <h2>${escapeHtml(product.model)}</h2>
        ${buildStockStatusHtml(product)}
        <div class="price-row" id="pdPriceRow">
          <span class="price-now">${formatPrice(cheapest.price)}</span>
          ${cheapest.was > cheapest.price ? `<span class="price-was">${formatPrice(cheapest.was)}</span>` : ''}
        </div>
        <p class="pd-desc">${escapeHtml(product.description || '')}</p>
        <div><strong>RAM:</strong> ${escapeHtml(product.ram || '-')}</div>

        ${product.colors && product.colors.length ? `
        <div style="margin-top:10px;"><strong>Color</strong>
          <div class="option-group" id="pdColorGroup">
            ${product.colors.map((c, i) => `<button class="color-btn ${i === 0 ? 'active' : ''}" data-color="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join('')}
          </div>
        </div>` : ''}

        ${product.storageOptions && product.storageOptions.length ? `
        <div style="margin-top:6px;"><strong>Storage</strong>
          <div class="option-group" id="pdStorageGroup">
            ${product.storageOptions.map((o, i) => `<button class="opt-btn ${i === 0 ? 'active' : ''}" data-storage="${escapeHtml(o.size)}" data-price="${o.price}" data-was="${o.was || o.price}">${escapeHtml(o.size)}</button>`).join('')}
          </div>
        </div>` : ''}

        <div class="qty-selector">
          <button id="pdQtyMinus" type="button">-</button>
          <span id="pdQtyVal">1</span>
          <button id="pdQtyPlus" type="button">+</button>
        </div>

        <button class="add-cart-btn" id="pdAddCart" ${product.stock <= 0 ? 'disabled' : ''}>${product.stock <= 0 ? 'Out of Stock' : 'Add to Cart'}</button>
        <button class="buy-now-btn" id="pdBuyNow" ${product.stock <= 0 ? 'disabled' : ''}>Buy Now</button>
      </div>
    </div>
  `;

  modal.classList.add('open');

  document.getElementById('closePdModal').addEventListener('click', () => modal.classList.remove('open'));

  const colorGroup = document.getElementById('pdColorGroup');
  if (colorGroup) {
    colorGroup.addEventListener('click', function (e) {
      const btn = e.target.closest('.color-btn');
      if (!btn) return;
      colorGroup.querySelectorAll('.color-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentModalState.color = btn.dataset.color;
    });
  }

  const storageGroup = document.getElementById('pdStorageGroup');
  if (storageGroup) {
    storageGroup.addEventListener('click', function (e) {
      const btn = e.target.closest('.opt-btn');
      if (!btn) return;
      storageGroup.querySelectorAll('.opt-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentModalState.storage = btn.dataset.storage;
      const priceRow = document.getElementById('pdPriceRow');
      const was = Number(btn.dataset.was), now = Number(btn.dataset.price);
      priceRow.innerHTML = `<span class="price-now">${formatPrice(now)}</span>${was > now ? `<span class="price-was">${formatPrice(was)}</span>` : ''}`;
    });
  }

  document.getElementById('pdQtyMinus').addEventListener('click', () => {
    if (currentModalState.qty > 1) {
      currentModalState.qty--;
      document.getElementById('pdQtyVal').textContent = currentModalState.qty;
    }
  });
  document.getElementById('pdQtyPlus').addEventListener('click', () => {
    if (currentModalState.qty < product.stock) {
      currentModalState.qty++;
      document.getElementById('pdQtyVal').textContent = currentModalState.qty;
    } else {
      showToast('Not enough stock available.', 'error');
    }
  });

  document.getElementById('pdAddCart').addEventListener('click', () => {
    const opt = storageGroup ? storageGroup.querySelector('.opt-btn.active') : null;
    addToCart({
      productId: product.id,
      brand: product.brand,
      model: product.model,
      image: product.image,
      color: currentModalState.color || '-',
      storage: currentModalState.storage || '-',
      price: opt ? Number(opt.dataset.price) : cheapest.price,
      qty: currentModalState.qty
    });
    modal.classList.remove('open');
  });

  document.getElementById('pdBuyNow').addEventListener('click', () => {
    const opt = storageGroup ? storageGroup.querySelector('.opt-btn.active') : null;
    startBuyNow({
      productId: product.id,
      brand: product.brand,
      model: product.model,
      image: product.image,
      color: currentModalState.color || '-',
      storage: currentModalState.storage || '-',
      price: opt ? Number(opt.dataset.price) : cheapest.price,
      qty: currentModalState.qty
    });
    modal.classList.remove('open');
  });
}

/* ============================================================
   FILTER BAR wiring (only present on index.html)
   ============================================================ */
function initFilterBar() {
  const brandSelect = document.getElementById('filterBrand');
  const categorySelect = document.getElementById('filterCategory');
  const priceSelect = document.getElementById('filterPrice');
  const storageSelect = document.getElementById('filterStorage');
  const ramSelect = document.getElementById('filterRam');
  const sortSelect = document.getElementById('sortBy');
  const clearBtn = document.getElementById('clearFiltersBtn');

  function bind(el, key, parse) {
    if (!el) return;
    el.addEventListener('change', () => {
      catalogState[key] = parse ? parse(el.value) : el.value;
      refreshCatalog();
    });
  }
  bind(brandSelect, 'brand');
  bind(categorySelect, 'category');
  bind(priceSelect, 'maxPrice', v => v === 'all' ? null : Number(v));
  bind(storageSelect, 'storage');
  bind(ramSelect, 'ram');
  bind(sortSelect, 'sort');

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      catalogState.query = ''; catalogState.brand = 'all'; catalogState.category = 'all';
      catalogState.maxPrice = null; catalogState.storage = 'all'; catalogState.ram = 'all';
      catalogState.color = 'all'; catalogState.sort = 'default';
      const searchInput = document.getElementById('searchInput');
      if (searchInput) searchInput.value = '';
      [brandSelect, categorySelect, priceSelect, storageSelect, ramSelect, sortSelect].forEach(el => { if (el) el.value = 'all'; });
      if (sortSelect) sortSelect.value = 'default';
      document.querySelectorAll('.brand-tile').forEach(t => t.classList.remove('active'));
      const allTile = document.querySelector('.brand-tile[data-brand="all"]');
      if (allTile) allTile.classList.add('active');
      refreshCatalog();
    });
  }

  refreshCatalog();
}

document.addEventListener('DOMContentLoaded', function () {
  if (document.getElementById('productGrid')) {
    initFilterBar();
  }
});