let selectedBrand = 'all';
let searchQuery = '';

document.addEventListener('DOMContentLoaded', () => {
  const productGrid = document.getElementById('productGrid');
  const searchInput = document.getElementById('searchInput');
  const brandTiles = document.querySelectorAll('.brand-tile');
  const cartBtn = document.querySelector('.header-icons button[aria-label="cart"]');

  // Load cart from localStorage
  let cart = JSON.parse(localStorage.getItem('angkormass_cart')) || [];

  // ---------- Cart badge ----------
  function updateCartBadge() {
    if (!cartBtn) return;
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    let badge = cartBtn.querySelector('.cart-badge');

    if (!badge) {
      badge = document.createElement('span');
      badge.className = 'cart-badge';
      cartBtn.style.position = 'relative';
      cartBtn.appendChild(badge);
    }

    badge.textContent = totalItems;
    badge.style.display = totalItems > 0 ? 'block' : 'none';
  }

  // ---------- Save cart ----------
  function saveCart() {
    localStorage.setItem('angkormass_cart', JSON.stringify(cart));
    updateCartBadge();
  }

  // ---------- Add item (brand + storage combo is the unique key) ----------
  function addToCart(item) {
    const existingIndex = cart.findIndex(
      c => c.id === item.id && c.storage === item.storage
    );

    if (existingIndex > -1) {
      cart[existingIndex].quantity += 1;
    } else {
      cart.push({ ...item, quantity: 1 });
    }

    saveCart();
    alert(`Added ${item.name} (${item.storage}) to your cart!`);
  }

  // ---------- Filtering the existing static cards (no re-render needed) ----------
  function applyFilters() {
    const cards = productGrid.querySelectorAll('.product-card');
    let visibleCount = 0;

    cards.forEach(card => {
      const brand = card.getAttribute('data-brand');
      const name = card.querySelector('.product-name').textContent.toLowerCase();

      const matchBrand = selectedBrand === 'all' || brand === selectedBrand;
      const matchSearch = name.includes(searchQuery.toLowerCase());
      const visible = matchBrand && matchSearch;

      card.style.display = visible ? '' : 'none';
      if (visible) visibleCount++;
    });

    let noResult = productGrid.querySelector('.no-result');
    if (visibleCount === 0) {
      if (!noResult) {
        noResult = document.createElement('div');
        noResult.className = 'no-result';
        noResult.textContent = 'No products found.';
        productGrid.appendChild(noResult);
      }
      noResult.style.display = '';
    } else if (noResult) {
      noResult.style.display = 'none';
    }
  }

  // ---------- Delegated click handling on the grid ----------
  if (productGrid) {
    productGrid.addEventListener('click', (e) => {
      // 1. Storage option selection
      if (e.target.classList.contains('opt-btn')) {
        const card = e.target.closest('.product-card');
        card.querySelectorAll('.opt-btn').forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');

        const price = e.target.getAttribute('data-price');
        const was = e.target.getAttribute('data-was');
        if (price) card.querySelector('.price-now').textContent = `$${Number(price).toLocaleString()}`;
        if (was) card.querySelector('.price-was').textContent = `$${Number(was).toLocaleString()}`;
      }

      // 2. Add to Cart — uses whichever option is currently active
      if (e.target.classList.contains('add-cart-btn')) {
        const card = e.target.closest('.product-card');
        const activeOpt = card.querySelector('.opt-btn.active');

        const item = {
          id: card.getAttribute('data-id'),
          name: card.querySelector('.product-name').textContent,
          brand: card.querySelector('.brand-title').textContent,
          price: activeOpt
            ? parseFloat(activeOpt.getAttribute('data-price'))
            : parseFloat(card.querySelector('.price-now').textContent.replace(/[^0-9.]/g, '')),
          storage: activeOpt ? activeOpt.getAttribute('data-storage') : 'Standard',
          image: card.querySelector('img').src
        };

        addToCart(item);
      }
    });
  }

  // ---------- Brand filter ----------
  brandTiles.forEach(tile => {
    tile.addEventListener('click', () => {
      brandTiles.forEach(t => t.classList.remove('active'));
      tile.classList.add('active');
      selectedBrand = tile.getAttribute('data-brand') || 'all';
      applyFilters();
    });
  });

  // ---------- Search filter ----------
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value.trim();
      applyFilters();
    });
  }

  // ---------- Init ----------
  updateCartBadge();
});