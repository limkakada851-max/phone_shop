const products = [
    {
        id: 1,
        name: "iPhone 17 Pro Max X/A តម្លៃគូ",
        price: 1389,
        image: "https://i.pinimg.com/1200x/d6/2f/83/d62f83562cef967616abcd0abf27a65c.jpg"
    },

    {
        id: 2,
        name: "iPhone 17 Pro Max X/A តម្លៃគូ",
        price: 1349,
        image: "https://i.pinimg.com/736x/4b/d2/a3/4bd2a3999a8e58d713d8357ccfff75a8.jpg"
    },

    {
        id: 3,
        name: "iPhone 17 Pro X/A តម្លៃគូ",
        price: 1279,
        image: "https://i.pinimg.com/1200x/d8/35/c3/d835c3944ca58d05e142b396f18a146c.jpg"
    },

    {
        id: 4,
        name: "iPhone Air X/A តម្លៃគូ (In Stock)",
        price: 949,
        image: "https://i.pinimg.com/1200x/18/42/d6/1842d6a7f34d82b27cd75f483983ac60.jpg"
    },

    {
        id: 5,
        name: "iPhone 17 X/A តម្លៃគូ",
        price: 919,
        image: "https://i.pinimg.com/736x/5e/fa/b6/5efab697bccfddab13ec2d4d262b02ec.jpg"
    },

    {
        id: 6,
        name: "iPad Air 13 M4",
        price: 899,
        image: "https://i.pinimg.com/736x/bd/f3/9e/bdf39e3f94f7095cbe8dc8cf4e08e32f.jpg"
    },

    {
        id: 7,
        name: "iPad Air 11 M4 (In Stock)",
        price: 719,
        image: "https://i.pinimg.com/1200x/4d/b0/dd/4db0dd7db0f1a7127900ad990a043450.jpg"
    },

    {
        id: 8,
        name: "iPhone 17e X/A តម្លៃគូ",
        price: 699,
        image: "https://i.pinimg.com/1200x/bb/2f/93/bb2f93ce5353d834084b3331cffb6d82.jpg"
    }
];

const productsContainer = document.getElementById("productsContainer");

function displayProducts(productList) {

    productsContainer.innerHTML = "";

    productList.forEach(product => {

        const card = document.createElement("div");

        card.classList.add("product-card");

        card.innerHTML = `
            <div class="product-image-container">
                <img
                    class="product-image"
                    src="${product.image}"
                    alt="${product.name}"
                    loading="lazy"
                >
            </div>

            <div class="product-name">
                ${product.name}
            </div>

            <div class="product-price">
                $${product.price.toLocaleString()}
            </div>

            <button
                class="select-btn"
                data-id="${product.id}"
            >
                Select options
            </button>
        `;

        productsContainer.appendChild(card);
    });

    addButtonEvents();
}

function addButtonEvents() {

    const buttons = document.querySelectorAll(".select-btn");

    buttons.forEach(button => {

        button.addEventListener("click", function () {

            const productId = Number(this.dataset.id);

            const product = products.find(
                item => item.id === productId
            );

            if (product) {

                alert(
                    `You selected:\n\n${product.name}\nPrice: $${product.price}`
                );

            }

        });

    });
}

const viewAllBtn = document.getElementById("viewAllBtn");

viewAllBtn.addEventListener("click", function () {

    alert("Showing all Apple products...");

});

displayProducts(products);