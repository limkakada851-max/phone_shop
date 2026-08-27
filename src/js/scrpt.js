const products = [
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
});