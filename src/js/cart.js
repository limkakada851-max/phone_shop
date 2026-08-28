/* ============================================================
   cart.js — Shopping cart stored per-user (or per-guest) in
   localStorage. Renders into the slide-out .cart-sidebar that
   already exists in the site's CSS/HTML.
   ============================================================ */

const DELIVERY_FEE = 5;

function getCartKey() {
  const user = getCurrentUser();
  return LS_KEYS.CART_PREFIX + (user ? user.email : 'guest');
}
function getCart() {
  return lsGet(getCartKey(), []);
}
function saveCart(cart) {
  lsSet(getCartKey(), cart);
  renderNavbar();
  renderCartSidebar();
}
function getCartCount() {
  return getCart().reduce((sum, item) => sum + item.qty, 0);
}

/* ---------- add / update / remove ---------- */
function addToCart(item) {
  const product = getProductById(item.productId);
  if (!product) { showToast('Product not found.', 'error'); return; }
  if (product.stock <= 0) { showToast('This product is out of stock.', 'error'); return; }

  const cart = getCart();
  const existing = cart.find(c => c.productId === item.productId && c.color === item.color && c.storage === item.storage);

  const currentQtyInCart = existing ? existing.qty : 0;
  if (currentQtyInCart + item.qty > product.stock) {
    showToast(`Only ${product.stock} in stock — can't add more.`, 'error');
    return;
  }

  if (existing) {
    existing.qty += item.qty;
  } else {
    cart.push(item);
  }
  saveCart(cart);
  showToast(`${item.model} added to cart.`, 'success');
}

function removeFromCart(index) {
  const cart = getCart();
  cart.splice(index, 1);
  saveCart(cart);
  showToast('Item removed from cart.', 'info');
}

function updateCartQuantity(index, delta) {
  const cart = getCart();
  const item = cart[index];
  if (!item) return;
  const product = getProductById(item.productId);
  const maxStock = product ? product.stock : 999;

  const newQty = item.qty + delta;
  if (newQty < 1) { removeFromCart(index); return; }
  if (newQty > maxStock) { showToast(`Only ${maxStock} in stock.`, 'error'); return; }

  item.qty = newQty;
  saveCart(cart);
}

function clearCart() {
  saveCart([]);
}

/* ---------- totals ---------- */
function calculateCartTotal() {
  const cart = getCart();
  const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const discount = cart.reduce((sum, i) => {
    const product = getProductById(i.productId);
    if (!product || !product.storageOptions) return sum;
    const opt = product.storageOptions.find(o => o.size === i.storage);
    if (opt && opt.was && opt.was > opt.price) return sum + (opt.was - opt.price) * i.qty;
    return sum;
  }, 0);
  const delivery = cart.length ? DELIVERY_FEE : 0;
  const total = subtotal + delivery;
  return { subtotal, discount, delivery, total };
}

/* ============================================================
   CART SIDEBAR — builds the sidebar/overlay markup once, then
   just re-renders its inner content whenever the cart changes.
   ============================================================ */
function ensureCartSidebar() {
  if (document.getElementById('cartSidebar')) return;

  const overlay = document.createElement('div');
  overlay.className = 'cart-overlay';
  overlay.id = 'cartOverlay';

  const sidebar = document.createElement('div');
  sidebar.className = 'cart-sidebar';
  sidebar.id = 'cartSidebar';
  sidebar.innerHTML = `
    <div class="cart-header">
      <strong>🛒 Your Cart</strong>
      <button class="close-cart" id="closeCartBtn">&times;</button>
    </div>
    <div class="cart-body" id="cartBody"></div>
    <div class="cart-footer" id="cartFooter"></div>
  `;

  document.body.appendChild(overlay);
  document.body.appendChild(sidebar);

  overlay.addEventListener('click', closeCartSidebar);
  document.getElementById('closeCartBtn').addEventListener('click', closeCartSidebar);
}

function openCartSidebar() {
  ensureCartSidebar();
  renderCartSidebar();
  document.getElementById('cartOverlay').classList.add('open');
  document.getElementById('cartSidebar').classList.add('open');
}
function closeCartSidebar() {
  const overlay = document.getElementById('cartOverlay');
  const sidebar = document.getElementById('cartSidebar');
  if (overlay) overlay.classList.remove('open');
  if (sidebar) sidebar.classList.remove('open');
}

function renderCartSidebar() {
  const body = document.getElementById('cartBody');
  const footer = document.getElementById('cartFooter');
  if (!body || !footer) return;

  const cart = getCart();

  if (!cart.length) {
    body.innerHTML = `<div class="empty-state"><span class="emoji">🛒</span>Your cart is empty.</div>`;
    footer.innerHTML = '';
    return;
  }

  body.innerHTML = cart.map((item, index) => `
    <div class="cart-item">
      <img src="${item.image || PLACEHOLDER_IMG}" alt="${escapeHtml(item.model)}" onerror="this.src='${PLACEHOLDER_IMG}'">
      <div class="cart-item-details">
        <div class="cart-item-title">${escapeHtml(item.model)}</div>
        <div class="cart-item-opt">${escapeHtml(item.color)} · ${escapeHtml(item.storage)}</div>
        <div class="cart-item-price">${formatPrice(item.price)} × ${item.qty} = ${formatPrice(item.price * item.qty)}</div>
        <div class="cart-item-actions">
          <button class="qty-btn" data-cart-action="minus" data-index="${index}">-</button>
          <span>${item.qty}</span>
          <button class="qty-btn" data-cart-action="plus" data-index="${index}">+</button>
        </div>
        <button class="remove-item-btn" data-cart-action="remove" data-index="${index}">Remove</button>
      </div>
    </div>
  `).join('');

  const totals = calculateCartTotal();
  footer.innerHTML = `
    <div class="cart-total-row"><span>Subtotal</span><span>${formatPrice(totals.subtotal)}</span></div>
    <div class="cart-total-row"><span>Delivery</span><span>${formatPrice(totals.delivery)}</span></div>
    ${totals.discount > 0 ? `<div class="cart-total-row"><span>Discount</span><span>-${formatPrice(totals.discount)}</span></div>` : ''}
    <div class="cart-total-row grand"><span>Total</span><span>${formatPrice(totals.total)}</span></div>
    <button class="checkout-btn" id="goCheckoutBtn">Checkout</button>
    <button class="clear-cart-btn" id="clearCartBtn">Clear Cart</button>
  `;

  document.getElementById('goCheckoutBtn').addEventListener('click', () => {
    if (!requireLogin('checkout.html')) return;
    window.location.href = 'checkout.html';
  });
  document.getElementById('clearCartBtn').addEventListener('click', () => {
    if (confirm('Clear all items from your cart?')) clearCart();
  });
}

/* delegated click handling for +/- and remove inside the cart sidebar */
document.addEventListener('click', function (e) {
  const btn = e.target.closest('[data-cart-action]');
  if (!btn) return;
  const index = Number(btn.dataset.index);
  const action = btn.dataset.cartAction;
  if (action === 'plus') updateCartQuantity(index, 1);
  if (action === 'minus') updateCartQuantity(index, -1);
  if (action === 'remove') removeFromCart(index);
});

/* ---------- Buy Now: puts a single item into a "buy now" holding
   slot (separate from the cart) and sends the user to checkout ---------- */
function startBuyNow(item) {
  const product = getProductById(item.productId);
  if (!product || product.stock < item.qty) {
    showToast('Not enough stock for this quantity.', 'error');
    return;
  }
  // Save the intended purchase BEFORE the login redirect so it survives
  // the trip through login.html and is still there once the user is back.
  lsSet('buyNowItem', item);
  if (!requireLogin('checkout.html?mode=buynow')) return;
  window.location.href = 'checkout.html?mode=buynow';
}

document.addEventListener('DOMContentLoaded', function () {
  ensureCartSidebar();
  renderCartSidebar();
});