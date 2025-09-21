document.addEventListener('DOMContentLoaded', async () => {
    const productGrid = document.getElementById('productGrid');
    const searchBox = document.getElementById('searchBox');
    const priceFilter = document.getElementById('priceFilter');
    const categoryFilter = document.getElementById('categoryFilter');
    let allProducts = []; // Products ah inga save pannikalam

    // Backend la irundhu products ah fetch panrom
    async function fetchAllProducts() {
        try {
            const response = await fetch('http://localhost:3000/api/products');
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            allProducts = await response.json();
            renderProducts(allProducts);
        } catch (error) {
            console.error('Failed to fetch products:', error);
            productGrid.innerHTML = '<p class="text-center col-12 text-danger">Could not load products. Please try again later.</p>';
        }
    }

    // Products ah page la render panra function
    function renderProducts(products) {
        if (products.length === 0) {
            productGrid.innerHTML = '<p class="text-center col-12">No products to display.</p>';
            return;
        }
        // MODIFIED: Database la irundhu vara 'image' and 'description' column ah use panrom
        productGrid.innerHTML = products.map(product => `
            <div class="col-lg-3 col-md-4 col-sm-6">
                <div class="card shadow-sm hover-up h-100">
                    <img src="${product.image || 'https://via.placeholder.com/300x200.png?text=No+Image'}" class="card-img-top product-img" alt="${product.name}">
                    <div class="card-body d-flex flex-column">
                        <h5 class="card-title">${product.name}</h5>
                        <p class="card-text text-muted small">${product.description || 'No description available.'}</p>
                        <p class="card-text fw-bold mt-auto">₹${product.price} / sq.ft</p>
                        <button class="btn btn-dark" onclick='addToCart(${JSON.stringify(product)})'>Add to Cart</button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    // Products ah filter panra function
    function filterProducts() {
        let filteredProducts = [...allProducts];
        const searchTerm = searchBox.value.toLowerCase();
        const category = categoryFilter.value;
        const price = priceFilter.value;

        if (searchTerm) {
            filteredProducts = filteredProducts.filter(p => p.name.toLowerCase().includes(searchTerm));
        }
        if (category !== 'all') {
            filteredProducts = filteredProducts.filter(p => p.category === category);
        }
        if (price !== 'all') {
            filteredProducts = filteredProducts.filter(p => {
                if (price === 'low') return p.price < 200;
                if (price === 'mid') return p.price >= 200 && p.price <= 300;
                if (price === 'high') return p.price > 300;
                return true;
            });
        }
        renderProducts(filteredProducts);
    }

    // Filters kaga event listeners
    searchBox.addEventListener('input', filterProducts);
    priceFilter.addEventListener('change', filterProducts);
    categoryFilter.addEventListener('change', filterProducts);

    // Initial load
    await fetchAllProducts();
});

// Product ah cart la add panra function
function addToCart(product) {
    if (!product) return;
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    const existingItem = cart.find(item => item.id === product.id);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    localStorage.setItem('cart', JSON.stringify(cart));
    alert(`${product.name} has been added to your cart!`);
    updateCartCount();
}

