document.addEventListener('DOMContentLoaded', () => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.role !== 'admin') {
        alert('Access Denied.');
        window.location.href = '/login.html';
        return;
    }

    const sidebarLinks = document.querySelectorAll('#sidebarMenu .nav-link');
    const contentSections = document.querySelectorAll('.content-section');
    const logoutBtn = document.getElementById('logoutBtn');
    
    // Product related elements
    const addProductBtn = document.getElementById('addProductBtn');
    const productModal = new bootstrap.Modal(document.getElementById('productModal'));
    const productForm = document.getElementById('productForm');
    const modalTitle = document.getElementById('modalTitle');
    const saveProductBtn = document.getElementById('saveProductBtn');
    
    // Order related elements
    const orderItemsModal = new bootstrap.Modal(document.getElementById('orderItemsModal'));

    const showSection = (targetId) => {
        contentSections.forEach(section => section.style.display = 'none');
        sidebarLinks.forEach(l => l.classList.remove('active'));
        document.getElementById(targetId).style.display = 'block';
        document.querySelector(`.nav-link[data-target="${targetId}"]`).classList.add('active');
    };
    
    sidebarLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('data-target');
            showSection(targetId);
            if(targetId === 'ordersContent') fetchOrders();
            // PUTHU LOGIC: Users tab ah click panna, users ah fetch panrom
            if(targetId === 'usersContent') fetchUsers();
        });
    });

    // --- PRODUCTS MANAGEMENT ---
    async function fetchProducts() {
        const response = await fetch('http://localhost:3000/api/products');
        const products = await response.json();
        const tableBody = document.getElementById('productsTableBody');
        tableBody.innerHTML = products.map(p => `
            <tr>
                <td>${p.id}</td>
                <td><img src="${p.image || 'https://via.placeholder.com/60'}" alt="${p.name}" class="table-img"></td>
                <td>${p.name}</td>
                <td>${p.category}</td>
                <td>₹${p.price}</td>
                <td>
                    <button class="btn btn-sm btn-warning" onclick="editProduct(${p.id})">Edit</button>
                    <button class="btn btn-sm btn-danger" onclick="deleteProduct(${p.id})">Delete</button>
                </td>
            </tr>
        `).join('');
    }

    addProductBtn.addEventListener('click', () => {
        modalTitle.textContent = 'Add New Product';
        productForm.reset();
        document.getElementById('productId').value = '';
        productModal.show();
    });

    window.editProduct = async (id) => {
        const response = await fetch('http://localhost:3000/api/products');
        const product = (await response.json()).find(p => p.id === id);
        if (product) {
            modalTitle.textContent = 'Edit Product';
            document.getElementById('productId').value = product.id;
            document.getElementById('productName').value = product.name;
            document.getElementById('productDescription').value = product.description;
            document.getElementById('productPrice').value = product.price;
            document.getElementById('productCategory').value = product.category;
            document.getElementById('productImageUrl').value = product.image;
            productModal.show();
        }
    };

    saveProductBtn.addEventListener('click', async () => {
        const id = document.getElementById('productId').value;
        const productData = {
            name: document.getElementById('productName').value,
            description: document.getElementById('productDescription').value,
            price: document.getElementById('productPrice').value,
            category: document.getElementById('productCategory').value,
            image_url: document.getElementById('productImageUrl').value
        };
        const method = id ? 'PUT' : 'POST';
        const url = id ? `http://localhost:3000/api/admin/products/${id}` : 'http://localhost:3000/api/admin/products';
        
        const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(productData)
        });
        const result = await response.json();
        alert(result.message);
        if(response.ok) {
            productModal.hide();
            fetchProducts();
        }
    });

    window.deleteProduct = async (id) => {
        if (!confirm('Are you sure?')) return;
        const response = await fetch(`http://localhost:3000/api/admin/products/${id}`, { method: 'DELETE' });
        const result = await response.json();
        alert(result.message);
        if(response.ok) fetchProducts();
    };
    
    // --- ORDERS MANAGEMENT ---
    async function fetchOrders() {
        const response = await fetch('http://localhost:3000/api/admin/orders');
        const orders = await response.json();
        const tableBody = document.getElementById('ordersTableBody');
        tableBody.innerHTML = orders.map(o => `
            <tr>
                <td>${o.id}</td>
                <td>${o.customer_name}</td>
                <td>₹${o.total_amount}</td>
                <td>${o.order_date}</td>
                <td><span class="badge bg-${o.status === 'Paid' ? 'success' : 'danger'}">${o.status}</span></td>
                <td><button class="btn btn-sm btn-info" onclick="viewOrderItems(${o.id})">View Items</button></td>
            </tr>
        `).join('');
    }

    window.viewOrderItems = async (orderId) => {
        const response = await fetch(`http://localhost:3000/api/orders/${orderId}`);
        const items = await response.json();
        const list = document.getElementById('orderItemsList');
        list.innerHTML = items.map(item => `
            <li class="list-group-item d-flex justify-content-between">
                <span>${item.name} (x${item.quantity})</span>
                <span>₹${item.price}</span>
            </li>
        `).join('');
        document.getElementById('orderItemsModalTitle').textContent = `Items in Order #${orderId}`;
        orderItemsModal.show();
    };

    // --- PUTHU FUNCTION: Users ah fetch panradhuku ---
    async function fetchUsers() {
        const response = await fetch('http://localhost:3000/api/admin/users');
        const users = await response.json();
        const tableBody = document.getElementById('usersTableBody');
        tableBody.innerHTML = users.map(u => `
            <tr>
                <td>${u.id}</td>
                <td>${u.name}</td>
                <td>${u.email}</td>
                <td>${u.role}</td>
            </tr>
        `).join('');
    }

    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('user');
        window.location.href = '/login.html';
    });

    // Default ah products content ah kaatrom
    showSection('productsContent');
    fetchProducts();
});
