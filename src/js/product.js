const products = [

    {
        name: "iPhone 17 Pro Max X/A ក្រៅគ្រឿង",
        price: "$1,389",
        image: "images/iphone17promax.jpg"
    },

    {
        name: "iPhone 17 Pro Max X/A ក្រៅគ្រឿង",
        price: "$1,349",
        image: "images/iphone17pro.jpg"
    },

    {
        name: "iPhone 17 Pro X/A ក្រៅគ្រឿង",
        price: "$1,279",
        image: "images/iphone17proxa.jpg"
    },

    {
        name: "iPhone Air X/A ក្រៅគ្រឿង (In Stock)",
        price: "$949",
        image: "images/iphoneair.jpg"
    },

    {
        name: "iPhone 17 X/A ក្រៅគ្រឿង",
        price: "$919",
        image: "images/iphone17xa.jpg"
    },

    {
        name: "iPad Air 13 M4",
        price: "$899",
        image: "images/ipad-air-13.jpg"
    },

    {
        name: "iPad Air 11 M4 (In Stock)",
        price: "$719",
        image: "images/ipad-air-11.jpg"
    },

    {
        name: "iPhone 17e X/A ក្រៅគ្រឿង",
        price: "$699",
        image: "images/iphone17e.jpg"
    }

];


// Product grid

const productGrid = document.getElementById("productGrid");


// Display products

function displayProducts() {

    productGrid.innerHTML = "";

    products.forEach((product, index) => {

        const productCard = document.createElement("div");

        productCard.className = "product-card";

        productCard.innerHTML = `

            <div class="product-image">

                <img
                    src="${product.image}"
                    alt="${product.name}"
                >

            </div>


            <div class="product-name">

                ${product.name}

            </div>


            <div class="product-price">

                ${product.price}

            </div>


            <button
                class="product-button"
                onclick="selectProduct(${index})"
            >

                Select options

            </button>

        `;

        productGrid.appendChild(productCard);

    });

}


// Button click

function selectProduct(index) {

    const product = products[index];

    alert(
        `You selected:\n\n${product.name}\nPrice: ${product.price}`
    );

}


// View all button

const viewAllBtn = document.getElementById("viewAllBtn");

viewAllBtn.addEventListener("click", function () {

    alert("View all products");

});


// Load products

displayProducts();