let products = [
    { id: 1, name: 'AK', price: 80, stock: 20, sale_price: 100 },
    { id: 2, name: 'M4', price: 90, stock: 15, sale_price: 120 },
    { id: 3, name: 'Noodle', price: 20, stock: 20, sale_price: 40 }
];

// Select DOM elements
let id = document.getElementById('id');
let name = document.getElementById('name');
let price = document.getElementById('price');
let stock = document.getElementById('stock');
let sale_price = document.getElementById('sale_price');

let loadProduct = document.getElementById('loadProduct');
const btn_save = document.getElementById('btn-save');
let searchInput = document.getElementById('search'); // ១. ចាប់យក Element Search Input

// ---------------- Add Product Event ----------------
btn_save.addEventListener('click', function () {
    let product = {
        id: id.value,
        name: name.value,
        price: price.value,
        stock: stock.value,
        sale_price: sale_price.value
    };

    products.push(product);
    loadData(); // រក្សាទុកហើយ Refresh តុទិន្នន័យ
    clear();
});

// ---------------- Function Load Data ----------------
// ២. បន្ថែម parameter `data = products` ដើម្បីឲ្យវាអាចទទួល Array ដែល Filter ហើយបាន
function loadData(data = products) {
    let output = '';
    
    // កែសម្រួលដោយបន្ថែម `index` ក្នុង forEach ដើម្បីឲ្យ Delete ស្គាល់ index
    data.forEach((value, index) => {
        output += `
            <tr>
                <td>${value.id}</td>
                <td>${value.name}</td>
                <td>$${value.price}</td>
                <td>${value.stock}</td>
                <td>$${value.sale_price}</td>
                <td>
                    <button class="btn btn-danger" onclick="deleteProduct(${index})">Delete</button>
                </td>
            </tr>
        `;
    });
    
    loadProduct.innerHTML = output;
}

// ហៅ function បង្ហាញទិន្នន័យដំបូង
loadData();

// ---------------- ៣. មុខងារ Search (Live Search Event) ----------------
searchInput.addEventListener('input', function () {
    let searchValue = searchInput.value.toLowerCase().trim();

    // ប្រើ method filter() ដើម្បីស្វែងរកតាម Name ឬ ID
    let filteredProducts = products.filter(product => {
        return product.name.toLowerCase().includes(searchValue) || 
               product.id.toString().includes(searchValue);
    });

    // បោះ Array ដែល Filter រួចទៅឲ្យ loadData() បង្ហាញលើ HTML
    loadData(filteredProducts);
});

// ---------------- Function Delete Product ----------------
function deleteProduct(index) {
    if (confirm("Are you sure to delete this record?")) {
        products.splice(index, 1);
        loadData(); // Render ទិន្នន័យឡើងវិញ
    }
}

// ---------------- Function Clear Input Form ----------------
function clear() {
    document.getElementById('id').value = "";
    document.getElementById('name').value = "";
    document.getElementById('price').value = "";
    document.getElementById('stock').value = "";
    document.getElementById('sale_price').value = "";
}