/* ============================================================
   cart.js — Shopping Cart & Checkout Engine
   ============================================================ */

function getCart() {
  return JSON.parse(localStorage.getItem('cart')) || [];
}

function saveCart(cart) {
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartBadge();
}

function updateCartBadge() {
  const cart = getCart();
  const totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);
  const badge = document.querySelector('.cart-badge');
  if (badge) {
    badge.textContent = totalQty;
    badge.style.display = totalQty > 0 ? 'inline-block' : 'none';
  }
}

function addToCart(productId) {
  const products = typeof getProducts === 'function' ? getProducts() : [];
  const product = products.find(p => p.id === productId);
  if (!product) return;

  let cart = getCart();
  const existingIndex = cart.findIndex(item => item.id === productId);

  if (existingIndex > -1) {
    cart[existingIndex].quantity += 1;
  } else {
    cart.push({ id: product.id, name: product.name, price: product.price, image: product.image, quantity: 1 });
  }

  saveCart(cart);
  if (typeof showToast === 'function') showToast(`Added "${product.name}" to cart!`, 'success');
  openCartDrawer();
}

function openCartDrawer() {
  let drawer = document.getElementById('cartSidebar');
  let overlay = document.getElementById('cartOverlay');

  // បង្កើត HTML Modal ប្រសិនបើមិនទាន់មានក្នុង index.html
  if (!drawer) {
    document.body.insertAdjacentHTML('beforeend', `
      <div class="cart-overlay" id="cartOverlay" onclick="closeCartDrawer()"></div>
      <div class="cart-sidebar" id="cartSidebar">
        <div class="cart-header">
          <h3>Shopping Cart</h3>
          <button class="close-cart" onclick="closeCartDrawer()">&times;</button>
        </div>
        <div class="cart-body" id="cartItemsContainer"></div>
        <div class="cart-footer">
          <div class="cart-total-row grand">
            <span>Total:</span>
            <span id="cartGrandTotal">$0.00</span>
          </div>
          <button class="checkout-btn" onclick="handleCheckout()">Proceed to Checkout</button>
        </div>
      </div>
    `);
    drawer = document.getElementById('cartSidebar');
    overlay = document.getElementById('cartOverlay');
  }

  renderCartItems();
  drawer.classList.add('open');
  overlay.classList.add('open');
}

function closeCartDrawer() {
  document.getElementById('cartSidebar')?.classList.remove('open');
  document.getElementById('cartOverlay')?.classList.remove('open');
}

function renderCartItems() {
  const cart = getCart();
  const container = document.getElementById('cartItemsContainer');
  const totalEl = document.getElementById('cartGrandTotal');
  if (!container) return;

  if (cart.length === 0) {
    container.innerHTML = `<div class="empty-state"><span class="emoji">🛒</span><p>Your cart is empty.</p></div>`;
    if (totalEl) totalEl.textContent = '$0.00';
    return;
  }

  let grandTotal = 0;
  container.innerHTML = cart.map(item => {
    const itemTotal = item.price * item.quantity;
    grandTotal += itemTotal;
    return `
      <div class="cart-item">
        <img src="${item.image}" alt="${escapeHtml(item.name)}">
        <div class="cart-item-details">
          <div class="cart-item-title">${escapeHtml(item.name)}</div>
          <div class="cart-item-price">${typeof formatPrice === 'function' ? formatPrice(item.price) : '$' + item.price}</div>
          <div class="cart-item-actions">
            <button onclick="changeQty('${item.id}', -1)">-</button>
            <span>${item.quantity}</span>
            <button onclick="changeQty('${item.id}', 1)">+</button>
            <button class="remove-item-btn" onclick="removeFromCart('${item.id}')">Remove</button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  if (totalEl) totalEl.textContent = typeof formatPrice === 'function' ? formatPrice(grandTotal) : '$' + grandTotal.toFixed(2);
}

function changeQty(productId, delta) {
  let cart = getCart();
  const item = cart.find(i => i.id === productId);
  if (item) {
    item.quantity += delta;
    if (item.quantity <= 0) {
      cart = cart.filter(i => i.id !== productId);
    }
    saveCart(cart);
    renderCartItems();
  }
}

function removeFromCart(productId) {
  let cart = getCart().filter(i => i.id !== productId);
  saveCart(cart);
  renderCartItems();
}

function handleCheckout() {
  const cart = getCart();
  if (cart.length === 0) return;

  const newOrder = {
    id: 'ORD-' + Math.floor(100000 + Math.random() * 900000),
    items: cart,
    totalAmount: cart.reduce((sum, i) => sum + (i.price * i.quantity), 0),
    status: 'Pending',
    createdAt: new Date().toISOString()
  };

  const orders = JSON.parse(localStorage.getItem('orders')) || [];
  orders.push(newOrder);
  localStorage.setItem('orders', JSON.stringify(orders));

  // Reset Cart
  localStorage.removeItem('cart');
  updateCartBadge();
  closeCartDrawer();

  if (typeof showToast === 'function') {
    showToast(`Order #${newOrder.id} placed successfully!`, 'success');
  } else {
    alert(`Order #${newOrder.id} placed successfully!`);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  updateCartBadge();
  const cartBtn = document.querySelector('.cart-btn');
  if (cartBtn) cartBtn.addEventListener('click', openCartDrawer);
});