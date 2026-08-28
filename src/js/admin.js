/* ============================================================
   admin.js — Admin dashboard: stats, product CRUD table + modal
   form, order management table, read-only user list.
   ============================================================ */

let adminTab = 'dashboard';

function initAdminPage() {
  if (!requireAdmin()) return;

  const hash = window.location.hash.replace('#', '');
  if (['dashboard', 'products', 'orders', 'users'].includes(hash)) adminTab = hash;

  document.querySelectorAll('.admin-sidebar button').forEach(btn => {
    btn.addEventListener('click', () => {
      adminTab = btn.dataset.tab;
      window.location.hash = adminTab;
      renderAdminTab();
    });
  });

  renderAdminTab();
}

function renderAdminTab() {
  document.querySelectorAll('.admin-sidebar button').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === adminTab);
  });
  const main = document.getElementById('adminMain');
  if (!main) return;

  if (adminTab === 'dashboard') renderAdminDashboard(main);
  else if (adminTab === 'products') renderAdminProducts(main);
  else if (adminTab === 'orders') renderAdminOrders(main);
  else if (adminTab === 'users') renderAdminUsers(main);
}

/* ---------- Dashboard ---------- */
function renderAdminDashboard(main) {
  const products = loadProducts();
  const orders = loadOrders();
  const users = getUsers();
  const revenue = orders.filter(o => o.status !== 'Cancelled').reduce((s, o) => s + o.total, 0);
  const lowStock = products.filter(p => p.stock > 0 && p.stock <= 3).length;
  const outStock = products.filter(p => p.stock <= 0).length;

  main.innerHTML = `
    <div class="page-header"><h1>Dashboard</h1><p>Overview of your store performance</p></div>
    <div class="admin-stats">
      <div class="stat-card"><div class="num">${products.length}</div><div class="label">Total Products</div></div>
      <div class="stat-card"><div class="num">${orders.length}</div><div class="label">Total Orders</div></div>
      <div class="stat-card"><div class="num">${users.filter(u => u.role === 'user').length}</div><div class="label">Registered Users</div></div>
      <div class="stat-card"><div class="num">${formatPrice(revenue)}</div><div class="label">Total Revenue</div></div>
      <div class="stat-card"><div class="num">${lowStock}</div><div class="label">Low Stock Items</div></div>
      <div class="stat-card"><div class="num">${outStock}</div><div class="label">Out of Stock</div></div>
    </div>
    <div class="admin-table-wrap">
      <table class="admin-table">
        <thead><tr><th>Recent Order</th><th>Customer</th><th>Total</th><th>Status</th><th>Date</th></tr></thead>
        <tbody>
          ${orders.slice().sort((a,b)=>b.date-a.date).slice(0, 6).map(o => `
            <tr>
              <td>#${o.id}</td>
              <td>${escapeHtml(o.customerName)}</td>
              <td>${formatPrice(o.total)}</td>
              <td><span class="order-status-pill status-${o.status}">${o.status}</span></td>
              <td>${new Date(o.date).toLocaleDateString()}</td>
            </tr>
          `).join('') || '<tr><td colspan="5" style="text-align:center; color:var(--muted);">No orders yet</td></tr>'}
        </tbody>
      </table>
    </div>
  `;
}

/* ---------- Products tab ---------- */
function renderAdminProducts(main) {
  const products = loadProducts();
  main.innerHTML = `
    <div class="page-header"><h1>Products</h1><p>Manage your product catalog</p></div>
    <div class="admin-toolbar">
      <span>${products.length} products</span>
      <button class="admin-action-btn primary" id="addProductBtn">+ Add Product</button>
    </div>
    <div class="admin-table-wrap">
      <table class="admin-table">
        <thead><tr><th>Image</th><th>Brand</th><th>Model</th><th>Price</th><th>Stock</th><th>Category</th><th>Actions</th></tr></thead>
        <tbody>
          ${products.map(p => `
            <tr>
              <td><img src="${p.image || PLACEHOLDER_IMG}" onerror="this.src='${PLACEHOLDER_IMG}'"></td>
              <td>${escapeHtml(p.brand)}</td>
              <td>${escapeHtml(p.model)}</td>
              <td>${formatPrice(getMinStorageOption(p).price)}</td>
              <td>${p.stock}</td>
              <td>${escapeHtml(p.category || '-')}</td>
              <td>
                <button class="admin-action-btn edit" data-edit="${p.id}">Edit</button>
                <button class="admin-action-btn delete" data-delete="${p.id}">Delete</button>
              </td>
            </tr>
          `).join('') || '<tr><td colspan="7" style="text-align:center; color:var(--muted);">No products yet</td></tr>'}
        </tbody>
      </table>
    </div>
  `;

  document.getElementById('addProductBtn').addEventListener('click', () => openProductFormModal(null));
  main.querySelectorAll('[data-edit]').forEach(btn => {
    btn.addEventListener('click', () => openProductFormModal(btn.dataset.edit));
  });
  main.querySelectorAll('[data-delete]').forEach(btn => {
    btn.addEventListener('click', () => {
      const product = getProductById(btn.dataset.delete);
      if (confirm(`Delete "${product.model}"? This cannot be undone.`)) {
        deleteProduct(btn.dataset.delete);
        showToast('Product deleted.', 'success');
        renderAdminProducts(main);
      }
    });
  });
}

function openProductFormModal(productId) {
  const isEdit = !!productId;
  const product = isEdit ? getProductById(productId) : null;

  let modal = document.getElementById('productFormModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'productFormModal';
    modal.className = 'modal-overlay';
    modal.innerHTML = `<div class="modal-content wide" id="productFormContent"></div>`;
    document.body.appendChild(modal);
    modal.addEventListener('click', e => { if (e.target === modal) modal.classList.remove('open'); });
  }

  const storageOptions = product ? product.storageOptions : [{ size: '128GB', price: 0, was: 0 }];

  document.getElementById('productFormContent').innerHTML = `
    <button class="close-modal" id="closeProductForm">&times;</button>
    <h2>${isEdit ? 'Edit Product' : 'Add Product'}</h2>
    <form id="productForm">
      <div class="form-row">
        <div class="form-group"><label>Brand</label><input type="text" id="pfBrand" value="${product ? escapeHtml(product.brand) : ''}" required></div>
        <div class="form-group"><label>Model</label><input type="text" id="pfModel" value="${product ? escapeHtml(product.model) : ''}" required></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Category</label>
          <select id="pfCategory">
            ${['Smartphone','Tablet','Watch','Computer','Accessories'].map(c => `<option value="${c}" ${product && product.category === c ? 'selected' : ''}>${c}</option>`).join('')}
          </select>
        </div>
        <div class="form-group"><label>RAM</label><input type="text" id="pfRam" value="${product ? escapeHtml(product.ram || '') : ''}" placeholder="e.g. 8GB"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Stock Quantity</label><input type="number" id="pfStock" min="0" value="${product ? product.stock : 10}" required></div>
        <div class="form-group"><label>Colors (comma separated)</label><input type="text" id="pfColors" value="${product ? escapeHtml((product.colors||[]).join(', ')) : ''}" placeholder="Black, White, Gold"></div>
      </div>
      <div class="form-group"><label>Image URL</label><input type="text" id="pfImage" value="${product ? escapeHtml(product.image || '') : ''}" placeholder="https://..."></div>
      <div class="form-group">
        <img id="pfImagePreview" src="${product && product.image ? escapeHtml(product.image) : PLACEHOLDER_IMG}" style="width:80px;height:80px;object-fit:contain;background:#f8f8f8;border-radius:8px;" onerror="this.src='${PLACEHOLDER_IMG}'">
      </div>
      <div class="form-group"><label>Description</label><textarea id="pfDescription" rows="3">${product ? escapeHtml(product.description || '') : ''}</textarea></div>

      <div class="form-group">
        <label>Storage Options (size / price / original price)</label>
        <div id="pfStorageList"></div>
        <button type="button" class="admin-action-btn" id="pfAddStorageRow">+ Add Storage Option</button>
      </div>

      <div class="form-error" id="productFormError" style="display:none;"></div>
      <button type="submit" class="auth-submit-btn">${isEdit ? 'Save Changes' : 'Add Product'}</button>
    </form>
  `;

  const storageList = document.getElementById('pfStorageList');
  function addStorageRow(opt) {
    const row = document.createElement('div');
    row.className = 'form-row';
    row.style.marginBottom = '6px';
    row.innerHTML = `
      <input type="text" class="pf-storage-size" placeholder="256GB" value="${opt ? escapeHtml(opt.size) : ''}" style="flex:1;padding:8px;border:1px solid #ccc;border-radius:6px;">
      <input type="number" class="pf-storage-price" placeholder="Price" value="${opt ? opt.price : ''}" style="flex:1;padding:8px;border:1px solid #ccc;border-radius:6px;">
      <input type="number" class="pf-storage-was" placeholder="Was (optional)" value="${opt && opt.was ? opt.was : ''}" style="flex:1;padding:8px;border:1px solid #ccc;border-radius:6px;">
      <button type="button" class="admin-action-btn delete" style="flex:0;">✕</button>
    `;
    row.querySelector('button').addEventListener('click', () => row.remove());
    storageList.appendChild(row);
  }
  storageOptions.forEach(addStorageRow);
  document.getElementById('pfAddStorageRow').addEventListener('click', () => addStorageRow(null));

  document.getElementById('pfImage').addEventListener('input', function () {
    document.getElementById('pfImagePreview').src = this.value || PLACEHOLDER_IMG;
  });

  document.getElementById('closeProductForm').addEventListener('click', () => modal.classList.remove('open'));

  document.getElementById('productForm').addEventListener('submit', function (e) {
    e.preventDefault();
    const errorEl = document.getElementById('productFormError');

    const brand = document.getElementById('pfBrand').value.trim();
    const model = document.getElementById('pfModel').value.trim();
    const category = document.getElementById('pfCategory').value;
    const ram = document.getElementById('pfRam').value.trim();
    const stock = Number(document.getElementById('pfStock').value);
    const colors = document.getElementById('pfColors').value.split(',').map(c => c.trim()).filter(Boolean);
    const image = document.getElementById('pfImage').value.trim();
    const description = document.getElementById('pfDescription').value.trim();

    const rows = storageList.querySelectorAll('.form-row');
    const newStorageOptions = [];
    rows.forEach(row => {
      const size = row.querySelector('.pf-storage-size').value.trim();
      const price = Number(row.querySelector('.pf-storage-price').value);
      const was = Number(row.querySelector('.pf-storage-was').value) || price;
      if (size && !isNaN(price)) newStorageOptions.push({ size, price, was });
    });

    if (!brand || !model || !newStorageOptions.length) {
      errorEl.textContent = 'Please fill in brand, model, and at least one storage option with a price.';
      errorEl.style.display = 'block';
      return;
    }

    const payload = {
      brand, model, category, ram, stock, colors, image, description,
      storageOptions: newStorageOptions,
      isNew: true,
      rating: product ? product.rating : 4.5
    };

    if (isEdit) {
      updateProduct(productId, payload);
      showToast('Product updated.', 'success');
    } else {
      addProduct(payload);
      showToast('Product added.', 'success');
    }

    modal.classList.remove('open');
    renderAdminProducts(document.getElementById('adminMain'));
  });

  modal.classList.add('open');
}

/* ---------- Orders tab ---------- */
function renderAdminOrders(main) {
  const orders = loadOrders().slice().sort((a, b) => b.date - a.date);
  main.innerHTML = `
    <div class="page-header"><h1>Orders</h1><p>Manage and update customer orders</p></div>
    <div class="admin-table-wrap">
      <table class="admin-table">
        <thead><tr><th>Order ID</th><th>Customer</th><th>Products</th><th>Total</th><th>Payment</th><th>Date</th><th>Status</th></tr></thead>
        <tbody>
          ${orders.map(o => `
            <tr>
              <td>#${o.id}</td>
              <td>${escapeHtml(o.customerName)}<br><span style="color:var(--muted);font-size:11px;">${escapeHtml(o.userEmail)}</span></td>
              <td>${o.products.map(p => `${escapeHtml(p.model)} ×${p.qty}`).join('<br>')}</td>
              <td>${formatPrice(o.total)}</td>
              <td>${escapeHtml(o.paymentMethod)}</td>
              <td>${new Date(o.date).toLocaleDateString()}</td>
              <td>
                <select class="status-select" data-order="${o.id}">
                  ${ORDER_STATUSES.map(s => `<option value="${s}" ${o.status === s ? 'selected' : ''}>${s}</option>`).join('')}
                </select>
              </td>
            </tr>
          `).join('') || '<tr><td colspan="7" style="text-align:center; color:var(--muted);">No orders yet</td></tr>'}
        </tbody>
      </table>
    </div>
  `;

  main.querySelectorAll('.status-select').forEach(sel => {
    sel.addEventListener('change', function () {
      updateOrderStatus(this.dataset.order, this.value);
    });
  });
}

/* ---------- Users tab ---------- */
function renderAdminUsers(main) {
  const users = getUsers();
  main.innerHTML = `
    <div class="page-header"><h1>Users</h1><p>All registered accounts</p></div>
    <div class="admin-table-wrap">
      <table class="admin-table">
        <thead><tr><th>Name</th><th>Email</th><th>Role</th></tr></thead>
        <tbody>
          ${users.map(u => `
            <tr>
              <td>${escapeHtml(u.name)}</td>
              <td>${escapeHtml(u.email)}</td>
              <td>${u.role === 'admin' ? '<span class="nav-admin-badge">Admin</span>' : 'User'}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}

document.addEventListener('DOMContentLoaded', function () {
  if (document.getElementById('adminMain')) {
    initAdminPage();
  }
});