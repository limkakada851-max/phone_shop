```javascript
// ================= PRODUCTS =================

const INITIAL_PRODUCTS = [
    {
        id: 'p1',
        name: 'iPhone 15 Pro Max',
        brand: 'iPhone',
        price: 1199,
        oldPrice: 1299,
        stock: 10,
        image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=400'
    },

    {
        id: 'p2',
        name: 'Samsung Galaxy S24 Ultra',
        brand: 'SAMSUNG',
        price: 1249,
        oldPrice: 1349,
        stock: 8,
        image: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=400'
    },

    {
        id: 'p3',
        name: 'iPad Pro 11 M4',
        brand: 'iPad',
        price: 999,
        oldPrice: 1099,
        stock: 5,
        image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400'
    },

    {
        id: 'p4',
        name: 'Apple Watch Series 9',
        brand: 'Apple Watch',
        price: 399,
        oldPrice: 429,
        stock: 12,
        image: 'https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?w=400'
    },

    {
        id: 'p5',
        name: 'OPPO Find N3 Flip',
        brand: 'oppo',
        price: 899,
        oldPrice: 999,
        stock: 4,
        image: 'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=400'
    },

    {
        id: 'p6',
        name: 'Realme GT 5 Pro',
        brand: 'realme',
        price: 650,
        oldPrice: 700,
        stock: 0,
        image: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=400'
    },

    {
        id: 'p7',
        name: 'Xiaomi 14 Ultra',
        brand: 'MI',
        price: 1099,
        oldPrice: 1199,
        stock: 6,
        image: 'https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=400'
    },

    {
        id: 'p8',
        name: 'Huawei Mate 60 Pro',
        brand: 'HUAWEI',
        price: 980,
        oldPrice: 1050,
        stock: 3,
        image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400'
    }
];


// ================= VARIABLES =================

let products = [...INITIAL_PRODUCTS];

let cart = [];


// ================= DOM =================

const productGrid = document.getElementById('productGrid');

const searchInput = document.getElementById('searchInput');

const brandFilter = document.getElementById('brandFilter');

const stockFilter = document.getElementById('stockFilter');

const productTotal = document.getElementById('productTotal');

const cartCount = document.getElementById('cartCount');

const cartModal = document.getElementById('cartModal');

const cartItems = document.getElementById('cartItems');

const cartTotal = document.getElementById('cartTotal');


// ================= DISPLAY PRODUCTS =================

function displayProducts(productList) {

    productGrid.innerHTML = '';

    productTotal.textContent =
        `${productList.length} Products`;


    if (productList.length === 0) {

        productGrid.innerHTML = `
            <div style="
                grid-column: 1 / -1;
                text-align: center;
                padding: 60px;
                color: #64748b;
            ">
                <h3>No products found</h3>
                <p>Try another search or filter.</p>
            </div>
        `;

        return;
    }


    productList.forEach(product => {

        const card = document.createElement('div');

        card.className = 'product-card';


        card.innerHTML = `

            <div class="product-image">

                <img
                    src="${product.image}"
                    alt="${product.name}"
                >

                <span class="brand">
                    ${product.brand}
                </span>

                ${
                    product.stock === 0
                    ? `<span class="out-stock">
                        OUT OF STOCK
                       </span>`
                    : ''
                }

            </div>


            <div class="product-info">

                <h3 class="product-name">
                    ${product.name}
                </h3>


                <div class="price-box">

                    <span class="price">
                        $${product.price}
                    </span>

                    <span class="old-price">
                        $${product.oldPrice}
                    </span>

                </div>


                <p class="stock ${product.stock === 0 ? 'zero' : ''}">

                    ${
                        product.stock > 0
                        ? `${product.stock} items in stock`
                        : 'Out of stock'
                    }

                </p>


                <button
                    class="add-cart"
                    onclick="addToCart('${product.id}')"
                    ${product.stock === 0 ? 'disabled' : ''}
                >
                    ${
                        product.stock === 0
                        ? 'Out of Stock'
                        : 'Add to Cart'
                    }
                </button>

            </div>
        `;


        productGrid.appendChild(card);

    });

}


// ================= BRAND FILTER =================

function loadBrands() {

    const brands = [
        ...new Set(
            products.map(product => product.brand)
        )
    ];


    brands.forEach(brand => {

        const option = document.createElement('option');

        option.value = brand;

        option.textContent = brand;

        brandFilter.appendChild(option);

    });

}


// ================= FILTER PRODUCTS =================

function filterProducts() {

    const search =
        searchInput.value.toLowerCase().trim();

    const brand =
        brandFilter.value;

    const stock =
        stockFilter.value;


    const filtered = products.filter(product => {

        const matchesSearch =
            product.name
                .toLowerCase()
                .includes(search);


        const matchesBrand =
            brand === 'all' ||
            product.brand === brand;


        const matchesStock =
            stock === 'all' ||

            (stock === 'available' &&
                product.stock > 0) ||

            (stock === 'out' &&
                product.stock === 0);


        return (
            matchesSearch &&
            matchesBrand &&
            matchesStock
        );

    });


    displayProducts(filtered);

}


// ================= ADD TO CART =================

function addToCart(productId) {

    const product =
        products.find(p => p.id === productId);


    if (!product || product.stock === 0) {
        return;
    }


    const existing =
        cart.find(item => item.id === productId);


    if (existing) {

        existing.quantity++;

    } else {

        cart.push({
            ...product,
            quantity: 1
        });

    }


    updateCart();

    alert(`${product.name} added to cart!`);

}


// ================= UPDATE CART =================

function updateCart() {

    const totalQuantity =
        cart.reduce(
            (total, item) =>
                total + item.quantity,
            0
        );


    cartCount.textContent =
        totalQuantity;


    cartItems.innerHTML = '';


    if (cart.length === 0) {

        cartItems.innerHTML = `
            <p style="
                text-align:center;
                padding:40px;
                color:#64748b;
            ">
                Your cart is empty.
            </p>
        `;

        cartTotal.textContent = '0';

        return;
    }


    let totalPrice = 0;


    cart.forEach(item => {

        totalPrice +=
            item.price * item.quantity;


        const div =
            document.createElement('div');


        div.className = 'cart-item';


        div.innerHTML = `

            <img
                src="${item.image}"
                alt="${item.name}"
            >

            <div class="cart-item-info">

                <h4>
                    ${item.name}
                </h4>

                <p>
                    $${item.price} × ${item.quantity}
                </p>

            </div>


            <button
                class="remove-btn"
                onclick="removeFromCart('${item.id}')"
            >
                Remove
            </button>

        `;


        cartItems.appendChild(div);

    });


    cartTotal.textContent =
        totalPrice.toFixed(2);

}


// ================= REMOVE CART =================

function removeFromCart(productId) {

    cart =
        cart.filter(
            item => item.id !== productId
        );


    updateCart();

}


// ================= OPEN CART =================

function openCart() {

    cartModal.classList.add('active');

    updateCart();

}


// ================= CLOSE CART =================

function closeCart() {

    cartModal.classList.remove('active');

}


// ================= CLOSE MODAL =================

cartModal.addEventListener('click', function(event) {

    if (event.target === cartModal) {
        closeCart();
    }

});


// ================= INITIALIZE =================

loadBrands();

displayProducts(products);

updateCart();
```
