/* ============================================================
   orders.js — Checkout page logic, order creation/history,
   and admin order status management.
   ============================================================ */

const ORDER_STATUSES = ['Pending', 'Confirmed', 'Preparing', 'Delivered', 'Cancelled'];

function loadOrders() {
  return lsGet(LS_KEYS.ORDERS, []);
}
function saveOrders(orders) {
  lsSet(LS_KEYS.ORDERS, orders);
}
function getOrdersForUser(email) {
  return loadOrders().filter(o => o.userEmail === email).sort((a, b) => b.date - a.date);
}
function getOrderById(id) {
  return loadOrders().find(o => o.id === id) || null;
}

/* ============================================================
   CHECKOUT PAGE
   ============================================================ */
let checkoutItems = []; // items being purchased right now
let selectedPayment = 'Cash on Delivery';

function getCheckoutItems() {
  const params = new URLSearchParams(window.location.search);
  if (params.get('mode') === 'buynow') {
    const item = lsGet('buyNowItem', null);
    return item ? [item] : [];
  }
  return getCart();
}

function calcItemsTotal(items) {
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const discount = items.reduce((sum, i) => {
    const product = getProductById(i.productId);
    if (!product || !product.storageOptions) return sum;
    const opt = product.storageOptions.find(o => o.size === i.storage);
    if (opt && opt.was && opt.was > opt.price) return sum + (opt.was - opt.price) * i.qty;
    return sum;
  }, 0);
  const delivery = items.length ? DELIVERY_FEE : 0;
  const total = subtotal + delivery;
  return { subtotal, discount, delivery, total };
}

function initCheckoutPage() {
  if (!requireLogin('checkout.html')) return;

  checkoutItems = getCheckoutItems();
  const user = getCurrentUser();

  const summaryEl = document.getElementById('checkoutSummary');
  const totalsEl = document.getElementById('checkoutTotals');
  const nameInput = document.getElementById('custName');
  const form = document.getElementById('checkoutForm');

  if (!checkoutItems.length) {
    if (summaryEl) summaryEl.innerHTML = `<div class="empty-state"><span class="emoji">🧾</span>Nothing to check out. <a href="index.html">Go shopping</a></div>`;
    if (form) form.style.display = 'none';
    return;
  }

  if (nameInput) nameInput.value = user.name;

  function renderSummary() {
    summaryEl.innerHTML = checkoutItems.map(item => `
      <div class="cart-item">
        <img src="${item.image || PLACEHOLDER_IMG}" alt="${escapeHtml(item.model)}" onerror="this.src='${PLACEHOLDER_IMG}'">
        <div class="cart-item-details">
          <div class="cart-item-title">${escapeHtml(item.model)}</div>
          <div class="cart-item-opt">${escapeHtml(item.color)} · ${escapeHtml(item.storage)} · Qty ${item.qty}</div>
          <div class="cart-item-price">${formatPrice(item.price * item.qty)}</div>
        </div>
      </div>
    `).join('');

    const t = calcItemsTotal(checkoutItems);
    totalsEl.innerHTML = `
      <div class="cart-total-row"><span>Subtotal</span><span>${formatPrice(t.subtotal)}</span></div>
      <div class="cart-total-row"><span>Delivery</span><span>${formatPrice(t.delivery)}</span></div>
      ${t.discount > 0 ? `<div class="cart-total-row"><span>Discount</span><span>-${formatPrice(t.discount)}</span></div>` : ''}
      <div class="cart-total-row grand"><span>Total</span><span>${formatPrice(t.total)}</span></div>
    `;
  }
  renderSummary();

  // payment method selector
  document.querySelectorAll('.payment-option').forEach(opt => {
    opt.addEventListener('click', () => {
      document.querySelectorAll('.payment-option').forEach(o => o.classList.remove('active'));
      opt.classList.add('active');
      selectedPayment = opt.dataset.method;
    });
  });

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      placeOrderFromForm();
    });
  }
}

function placeOrderFromForm() {
  const name = document.getElementById('custName').value.trim();
  const phone = document.getElementById('custPhone').value.trim();
  const address = document.getElementById('custAddress').value.trim();
  const city = document.getElementById('custCity').value.trim();
  const errorEl = document.getElementById('checkoutError');

  if (!name || !phone || !address || !city) {
    if (errorEl) { errorEl.textContent = 'Please fill in all customer information fields.'; errorEl.style.display = 'block'; }
    return;
  }
  if (!checkoutItems.length) return;

  // verify stock is still sufficient
  for (const item of checkoutItems) {
    const product = getProductById(item.productId);
    if (!product || product.stock < item.qty) {
      if (errorEl) { errorEl.textContent = `Sorry, "${item.model}" no longer has enough stock.`; errorEl.style.display = 'block'; }
      return;
    }
  }

  const order = placeOrder({
    name, phone, address, city,
    items: checkoutItems,
    paymentMethod: selectedPayment
  });

  // clear the source of these items
  const params = new URLSearchParams(window.location.search);
  if (params.get('mode') === 'buynow') {
    localStorage.removeItem('buyNowItem');
  } else {
    clearCart();
  }

  showToast('Order placed successfully! Order #' + order.id, 'success');
  setTimeout(() => { window.location.href = 'orders.html?highlight=' + order.id; }, 700);
}

function placeOrder({ name, phone, address, city, items, paymentMethod }) {
  const user = getCurrentUser();
  const totals = calcItemsTotal(items);

  const order = {
    id: generateId('ORD').toUpperCase(),
    userEmail: user.email,
    customerName: name,
    phone,
    address,
    city,
    products: items.map(i => ({
      productId: i.productId, brand: i.brand, model: i.model, image: i.image,
      color: i.color, storage: i.storage, qty: i.qty, price: i.price
    })),
    subtotal: totals.subtotal,
    discount: totals.discount,
    delivery: totals.delivery,
    total: totals.total,
    paymentMethod,
    date: Date.now(),
    status: 'Pending'
  };

  const orders = loadOrders();
  orders.push(order);
  saveOrders(orders);

  // decrease stock for each purchased item
  items.forEach(i => decreaseStock(i.productId, i.qty));

  return order;
}

/* ============================================================
   ORDER HISTORY PAGE (normal user)
   ============================================================ */
function renderOrderHistory() {
  const list = document.getElementById('ordersList');
  if (!list) return;
  const user = getCurrentUser();
  const orders = getOrdersForUser(user.email);

  if (!orders.length) {
    list.innerHTML = `<div class="empty-state"><span class="emoji">📦</span>You haven't placed any orders yet. <a href="index.html">Start shopping</a></div>`;
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const highlight = params.get('highlight');

  list.innerHTML = orders.map(order => `
    <div class="order-card" data-order-id="${order.id}" style="${highlight === order.id ? 'border-color: var(--gold); box-shadow:0 0 0 2px rgba(201,150,47,.2);' : ''}">
      <div class="order-card-top">
        <span class="order-id">Order #${order.id}</span>
        <span class="order-status-pill status-${order.status}">${order.status}</span>
      </div>
      <div class="order-date">${new Date(order.date).toLocaleString()}</div>
      <div class="order-items-preview">${order.products.map(p => `${p.model} (${p.color}, ${p.storage}) × ${p.qty}`).join(', ')}</div>
      <div class="order-card-bottom">
        <span>${order.paymentMethod}</span>
        <span>${formatPrice(order.total)}</span>
      </div>
    </div>
  `).join('');

  list.querySelectorAll('.order-card').forEach(card => {
    card.addEventListener('click', () => openOrderDetailsModal(card.dataset.orderId));
  });
}

function openOrderDetailsModal(orderId) {
  const order = getOrderById(orderId);
  if (!order) return;
  let modal = document.getElementById('orderDetailsModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'orderDetailsModal';
    modal.className = 'modal-overlay';
    modal.innerHTML = `<div class="modal-content" id="orderDetailsContent"></div>`;
    document.body.appendChild(modal);
    modal.addEventListener('click', e => { if (e.target === modal) modal.classList.remove('open'); });
  }
  document.getElementById('orderDetailsContent').innerHTML = `
    <button class="close-modal" id="closeOrderModal">&times;</button>
    <h2>Order #${order.id}</h2>
    <span class="order-status-pill status-${order.status}">${order.status}</span>
    <p style="color:var(--muted); font-size:13px;">${new Date(order.date).toLocaleString()}</p>
    <div style="margin:12px 0;">
      ${order.products.map(p => `
        <div class="cart-item">
          <img src="${p.image || PLACEHOLDER_IMG}" onerror="this.src='${PLACEHOLDER_IMG}'">
          <div class="cart-item-details">
            <div class="cart-item-title">${escapeHtml(p.model)}</div>
            <div class="cart-item-opt">${escapeHtml(p.color)} · ${escapeHtml(p.storage)} · Qty ${p.qty}</div>
            <div class="cart-item-price">${formatPrice(p.price * p.qty)}</div>
          </div>
        </div>
      `).join('')}
    </div>
    <div class="cart-total-row"><span>Subtotal</span><span>${formatPrice(order.subtotal)}</span></div>
    <div class="cart-total-row"><span>Delivery</span><span>${formatPrice(order.delivery)}</span></div>
    ${order.discount > 0 ? `<div class="cart-total-row"><span>Discount</span><span>-${formatPrice(order.discount)}</span></div>` : ''}
    <div class="cart-total-row grand"><span>Total</span><span>${formatPrice(order.total)}</span></div>
    <hr>
    <div><strong>Deliver to:</strong> ${escapeHtml(order.customerName)}, ${escapeHtml(order.phone)}</div>
    <div>${escapeHtml(order.address)}, ${escapeHtml(order.city)}</div>
    <div style="margin-top:6px;"><strong>Payment:</strong> ${escapeHtml(order.paymentMethod)}</div>
  `;
  document.getElementById('closeOrderModal').addEventListener('click', () => modal.classList.remove('open'));
  modal.classList.add('open');
}

/* ============================================================
   ADMIN ORDER MANAGEMENT
   ============================================================ */
function updateOrderStatus(orderId, newStatus) {
  const orders = loadOrders();
  const order = orders.find(o => o.id === orderId);
  if (!order) return;

  const wasCancelled = order.status === 'Cancelled';
  const isNowCancelled = newStatus === 'Cancelled';

  // restore stock if the order is being cancelled (and wasn't already)
  if (isNowCancelled && !wasCancelled) {
    order.products.forEach(p => restoreStock(p.productId, p.qty));
  }
  // if un-cancelling (edge case), re-decrease stock
  if (!isNowCancelled && wasCancelled) {
    order.products.forEach(p => decreaseStock(p.productId, p.qty));
  }

  order.status = newStatus;
  saveOrders(orders);
  showToast(`Order ${orderId} marked as ${newStatus}.`, 'success');
}

document.addEventListener('DOMContentLoaded', function () {
  if (document.getElementById('ordersList')) {
    if (!requireLogin('orders.html')) return;
    renderOrderHistory();
  }
  if (document.getElementById('checkoutForm') || document.getElementById('checkoutSummary')) {
    initCheckoutPage();
  }
});