/* ============================================================
   app.js — Core utilities shared across the whole site:
   localStorage helpers, seed data, toast notifications,
   navbar rendering, cart/wishlist badge counts.
   ============================================================ */

/* ---------- localStorage keys ---------- */
const LS_KEYS = {
  PRODUCTS: 'products',
  USERS: 'users',
  CURRENT_USER: 'currentUser',
  ORDERS: 'orders',
  CART_PREFIX: 'cart_',       // cart_<email>  (guests use cart_guest)
  WISHLIST_PREFIX: 'wishlist_' // wishlist_<email>
};

/* ---------- generic storage helpers ---------- */
function lsGet(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    console.error('lsGet error for', key, e);
    return fallback;
  }
}
function lsSet(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

/* ---------- id generator ---------- */
function generateId(prefix) {
  return prefix + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

/* ---------- currency ---------- */
function formatPrice(n) {
  n = Number(n) || 0;
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

/* ============================================================
   SEED DATA — only runs the first time the site loads so that
   existing localStorage data (added by the admin/user) is never
   overwritten on refresh.
   ============================================================ */
function seedProductsIfEmpty() {
  const existing = lsGet(LS_KEYS.PRODUCTS, null);
  if (existing && existing.length) return;

  const seed = [
    {
      id: 's26-ultra', brand: 'Samsung', model: 'Galaxy S26 Ultra', category: 'Smartphone',
      description: 'The flagship Samsung Galaxy S26 Ultra with a stunning display, top-tier camera system and the latest Snapdragon chipset.',
      ram: '12GB', stock: 14, rating: 4.8, isNew: true, createdAt: Date.now() - 1000,
      image: 'https://i.pinimg.com/736x/cc/2d/92/cc2d92241e3acc4d4a570e4b52746fb8.jpg',
      colors: ['Black', 'Titanium Gray', 'Blue'],
      storageOptions: [
        { size: '256GB', price: 1199, was: 1599 },
        { size: '512GB', price: 1399, was: 1599 },
        { size: '1TB', price: 1599, was: 1599 }
      ]
    },
    {
      id: 'i15-promax', brand: 'Apple', model: 'iPhone 15 Pro Max', category: 'Smartphone',
      description: 'iPhone 15 Pro Max features a titanium design, A17 Pro chip and the most advanced iPhone camera system yet.',
      ram: '8GB', stock: 9, rating: 4.9, isNew: true, createdAt: Date.now() - 2000,
      image: 'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/iphone-15-pro-finish-select-202309-6-7inch-naturaltitanium?wid=512&hei=512&fmt=p-jpg',
      colors: ['Natural Titanium', 'Blue Titanium', 'Black Titanium'],
      storageOptions: [
        { size: '256GB', price: 1299, was: 1399 },
        { size: '512GB', price: 1499, was: 1399 },
        { size: '1TB', price: 1699, was: 1399 }
      ]
    },
    {
      id: 'pura-80', brand: 'Huawei', model: 'Huawei Pura 80 Pro', category: 'Smartphone',
      description: 'Huawei Pura 80 Pro combines elegant design with a powerful imaging system for stunning low-light photography.',
      ram: '12GB', stock: 5, rating: 4.5, isNew: true, createdAt: Date.now() - 3000,
      image: 'https://i.pinimg.com/736x/56/05/ee/5605ee5743f1ae6c5c245cc3fe03f076.jpg',
      colors: ['Black', 'White'],
      storageOptions: [
        { size: '256GB', price: 999, was: 1299 },
        { size: '512GB', price: 1199, was: 1299 }
      ]
    },
    {
      id: 'oppo-x7', brand: 'Oppo', model: 'OPPO Find X7 Ultra', category: 'Smartphone',
      description: 'OPPO Find X7 Ultra brings a dual-periscope camera setup and Hasselblad color tuning to a sleek flagship body.',
      ram: '16GB', stock: 0, rating: 4.6, isNew: true, createdAt: Date.now() - 4000,
      image: 'https://i.pinimg.com/1200x/e1/20/8c/e1208cb36add77ca73853236f2f26a70.jpg',
      colors: ['Black'],
      storageOptions: [
        { size: '1TB', price: 950, was: 1200 }
      ]
    },
    {
      id: 'ipad-m4', brand: 'Apple', model: 'iPad Pro M4', category: 'Tablet',
      description: 'The iPad Pro with the blazing-fast M4 chip and a stunning Ultra Retina XDR display, thinner and lighter than ever.',
      ram: '8GB', stock: 20, rating: 4.7, isNew: true, createdAt: Date.now() - 5000,
      image: 'https://i.pinimg.com/1200x/5b/23/53/5b2353e578f90e60f16de47b77f655b5.jpg',
      colors: ['Space Gray', 'Silver'],
      storageOptions: [
        { size: '256GB', price: 650, was: 800 },
        { size: '1TB', price: 750, was: 800 }
      ]
    },
    {
      id: 'i17-promax', brand: 'Apple', model: 'iPhone 17 Pro Max', category: 'Smartphone',
      description: 'iPhone 17 Pro Max: the newest Apple flagship with a redesigned camera bump, faster A19 Pro chip and longer battery life.',
      ram: '8GB', stock: 3, rating: 4.9, isNew: true, createdAt: Date.now() - 6000,
      image: 'https://i.pinimg.com/736x/8e/f8/be/8ef8bee4bb6f355520f78899ab23cc83.jpg',
      colors: ['Natural Titanium', 'Black Titanium', 'Desert Titanium'],
      storageOptions: [
        { size: '256GB', price: 1499, was: 1799 },
        { size: '512GB', price: 1699, was: 1799 },
        { size: '1TB', price: 1899, was: 1799 }
      ]
    }
  ];
  lsSet(LS_KEYS.PRODUCTS, seed);
}

function seedUsersIfEmpty() {
  const existing = lsGet(LS_KEYS.USERS, null);
  if (existing && existing.length) return;
  const seed = [
    { id: generateId('u'), name: 'Shop Admin', email: 'admin@angkormass.com', password: 'admin123', role: 'admin' }
  ];
  lsSet(LS_KEYS.USERS, seed);
}

function seedOrdersIfEmpty() {
  const existing = lsGet(LS_KEYS.ORDERS, null);
  if (existing === null) lsSet(LS_KEYS.ORDERS, []);
}

/* ============================================================
   TOAST NOTIFICATIONS
   ============================================================ */
function ensureToastWrap() {
  let wrap = document.querySelector('.toast-wrap');
  if (!wrap) {
    wrap = document.createElement('div');
    wrap.className = 'toast-wrap';
    document.body.appendChild(wrap);
  }
  return wrap;
}
function showToast(message, type) {
  type = type || 'info';
  const wrap = ensureToastWrap();
  const toast = document.createElement('div');
  toast.className = 'toast ' + type;
  toast.textContent = message;
  wrap.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity .3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 2600);
}

/* ============================================================
   NAVBAR RENDERING — injects the right links depending on
   whether nobody / a normal user / an admin is logged in.
   ============================================================ */
function renderNavbar() {
  const nav = document.querySelector('nav .nav-inner');
  if (!nav) return;
  const user = getCurrentUser();
  const cartCount = getCartCount();
  const wishCount = getWishlistCount();

  let links = '';
  if (!user) {
    links = `
      <a href="index.html">Home</a>
      <a href="index.html#products">Products</a>
      <span class="nav-spacer"></span>
      <a href="login.html">Login</a>
      <a href="register.html">Register</a>
    `;
  } else if (user.role === 'admin') {
    links = `
      <a href="index.html">Home</a>
      <a href="admin.html">Dashboard</a>
      <a href="admin.html#products">Products</a>
      <a href="admin.html#orders">Orders</a>
      <a href="admin.html#users">Users</a>
      <span class="nav-spacer"></span>
      <span class="nav-user-name">👤 ${escapeHtml(user.name)}</span>
      <span class="nav-admin-badge">Admin</span>
      <a href="#" id="logoutLink">Logout</a>
    `;
  } else {
    links = `
      <a href="index.html">Home</a>
      <a href="index.html#products">Products</a>
      <a href="wishlist.html">Wishlist ${wishCount ? '(' + wishCount + ')' : ''}</a>
      <a href="orders.html">My Orders</a>
      <span class="nav-spacer"></span>
      <span class="nav-user-name">👤 ${escapeHtml(user.name)}</span>
      <a href="#" id="logoutLink">Logout</a>
    `;
  }
  nav.innerHTML = links;

  const logoutLink = document.getElementById('logoutLink');
  if (logoutLink) {
    logoutLink.addEventListener('click', function (e) {
      e.preventDefault();
      logoutUser();
    });
  }

  // cart badge in header
  const cartBtn = document.querySelector('.cart-btn');
  if (cartBtn) {
    let badge = cartBtn.querySelector('.cart-badge');
    if (cartCount > 0) {
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'cart-badge';
        cartBtn.appendChild(badge);
      }
      badge.textContent = cartCount;
    } else if (badge) {
      badge.remove();
    }
  }
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str == null ? '' : String(str);
  return div.innerHTML;
}

/* ============================================================
   INIT — runs on every page load
   ============================================================ */
document.addEventListener('DOMContentLoaded', function () {
  seedProductsIfEmpty();
  seedUsersIfEmpty();
  seedOrdersIfEmpty();
  checkAuth();       // from auth.js — keeps session alive on refresh
  renderNavbar();

  // wire the cart button in the header to open the cart sidebar (if present)
  const cartBtn = document.querySelector('.cart-btn');
  if (cartBtn && typeof openCartSidebar === 'function') {
    cartBtn.addEventListener('click', openCartSidebar);
  }

  // wire the global search box (present on index.html)
  const searchInput = document.getElementById('searchInput');
  if (searchInput && typeof handleSearchInput === 'function') {
    searchInput.addEventListener('input', handleSearchInput);
  }
});