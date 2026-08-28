tconst products = [
  {img:"https://picsum.photos/seed/homepod/400", price:"285", was:null, title:"Used HomePod Gen2 (Demo Set 99%)"},
  {img:"https://picsum.photos/seed/macbookneo/400", price:"719", was:"729", title:"MacBook Neo 13\" Chip A18 Pro (OFF: 10$)"},
  {img:"https://picsum.photos/seed/macbookairm5-15/400", price:"1,399", was:"1,469", title:"MacBook Air M5 15\" 512G+16G"},
  {img:"https://picsum.photos/seed/macbookairm5-13/400", price:"1,259", was:null, title:"MacBook Air M5 13\" 512G+16G"},
  {img:"https://picsum.photos/seed/ipad11/400", price:"429", was:null, title:"iPad 11th Chip A16 2025 (Update)"},
  {img:"https://picsum.photos/seed/iphone17/400", price:"1,389", was:"1,549", title:"iPhone 17 Pro Max (X/A Falcon: 2 Year)"},
  {img:"https://picsum.photos/seed/watchfit/400", price:"149", was:"179", title:"Huawei Watch Fit 4 Pro Fashion Active"},
  {img:"https://picsum.photos/seed/earbuds/400", price:"39", was:null, title:"Wireless EarBuds Pro Noise Cancelling"},
];

const grid = document.getElementById('productGrid');
grid.innerHTML = products.map(p => `
  <div class="product-card">
    <div class="img-wrap"><img src="${p.img}" alt="${p.title}" loading="lazy"></div>
    <div class="product-info">
      <div class="price-row">
        ${p.was ? `<span class="price-was">$${p.was}</span>` : ''}
        <span class="price-now">$ ${p.price}</span>
      </div>
      <div class="product-title">${p.title}</div>
      <button class="add-cart">Add to cart</button>
    </div>
  </div>
`).join('');

// mobile nav toggle
document.getElementById('navToggle').addEventListener('click', () => {
  document.getElementById('navInner').classList.toggle('open');
});

// price range live label
const range = document.getElementById('priceRange');
const maxLabel = document.getElementById('priceMax');
range.addEventListener('input', () => { maxLabel.textContent = range.value; });

// chip select
document.querySelectorAll('.chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
  });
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