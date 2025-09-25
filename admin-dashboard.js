document.addEventListener('DOMContentLoaded', () => {
    // Check if user is an admin
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.role !== 'admin') {
        alert('Access Denied. You are not authorized to view this page.');
        window.location.href = '/login.html';
        return;
    }

    // --- Global Variables & Elements ---
    const sidebarLinks = document.querySelectorAll('#sidebarMenu .nav-link');
    const contentSections = document.querySelectorAll('.content-section');
    const logoutBtn = document.getElementById('logoutBtn');
    
    // Modals
    const productModal = new bootstrap.Modal(document.getElementById('productModal'));
    const orderItemsModal = new bootstrap.Modal(document.getElementById('orderItemsModal'));
    
    // Charts (initialize as null)
    let ordersChart = null;
    let productsChart = null;

    // --- Color Mappings for Statuses ---
    const paymentStatusClasses = {
        'Paid': 'bg-success text-white',
        'Pending': 'bg-warning text-dark',
        'Failed': 'bg-danger text-white'
    };
    const shippingStatusClasses = {
        'Shipped': 'bg-success text-white',
        'Not Shipped': 'bg-warning text-dark',
        'Cancelled': 'bg-danger text-white'
    };


    // --- Navigation Logic ---
    const showSection = (targetId) => {
        contentSections.forEach(section => section.style.display = 'none');
        sidebarLinks.forEach(link => link.classList.remove('active'));
        
        const targetSection = document.getElementById(targetId);
        const activeLink = document.querySelector(`.nav-link[data-target="${targetId}"]`);
        
        if (targetSection) targetSection.style.display = 'block';
        if (activeLink) activeLink.classList.add('active');
        
        // Load data for the shown section
        switch(targetId) {
            case 'dashboardContent':
                fetchDashboardStats();
                break;
            case 'productsContent':
                fetchProducts();
                break;
            case 'ordersContent':
                fetchOrders();
                break;
            case 'usersContent':
                fetchUsers();
                break;
        }
    };
    
    sidebarLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('data-target');
            showSection(targetId);
        });
    });
    
    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('user');
        window.location.href = '/login.html';
    });


    // --- Requirement 1: Live Dashboard with Stats & Charts ---
    async function fetchDashboardStats() {
        try {
            const response = await fetch('http://localhost:3000/api/admin/dashboard-stats');
            if (!response.ok) {
                console.error("Failed to fetch stats, server responded with:", response.status);
                return;
            }
            const stats = await response.json();

            document.getElementById('totalUsers').textContent = stats.userCount || 0;
            document.getElementById('totalProducts').textContent = stats.productCount || 0;
            document.getElementById('totalOrders').textContent = stats.orderCount || 0;
            
            updateOrdersChart(stats.ordersByStatus || []);
            updateProductsChart(stats.productsByCategory || []);

        } catch (error) {
            console.error('Failed to fetch dashboard stats:', error);
        }
    }

    function updateOrdersChart(data) {
        const ctx = document.getElementById('ordersChart').getContext('2d');
        const labels = data.map(d => d.status);
        const counts = data.map(d => d.count);

        if (ordersChart) {
            ordersChart.data.labels = labels;
            ordersChart.data.datasets[0].data = counts;
            ordersChart.update();
        } else {
            ordersChart = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: labels,
                    datasets: [{
                        label: 'Number of Orders',
                        data: counts,
                        backgroundColor: ['#3b82f6', '#10b981', '#ef4444', '#f97316'],
                        borderRadius: 5,
                    }]
                },
                options: { responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }
            });
        }
    }

    function updateProductsChart(data) {
        const ctx = document.getElementById('productsChart').getContext('2d');
        const labels = data.map(d => d.category);
        const counts = data.map(d => d.count);

        if (productsChart) {
            productsChart.data.labels = labels;
            productsChart.data.datasets[0].data = counts;
            productsChart.update();
        } else {
            productsChart = new Chart(ctx, {
                type: 'doughnut',
                data: {
                    labels: labels,
                    datasets: [{
                        data: counts,
                        backgroundColor: ['#4f46e5', '#8b5cf6', '#db2777', '#16a34a', '#f59e0b', '#1e40af', '#be185d'],
                        hoverOffset: 4
                    }]
                },
                options: { responsive: true, plugins: { legend: { position: 'top' } } }
            });
        }
    }


    // --- Requirement 2: Enhanced Product Management ---
    async function fetchProducts() {
        try {
            const response = await fetch('http://localhost:3000/api/products');
            const products = await response.json();
            
            const productsByCategory = products.reduce((acc, product) => {
                const category = product.category || 'Uncategorized';
                if (!acc[category]) acc[category] = [];
                acc[category].push(product);
                return acc;
            }, {});

            const categoryTabs = document.getElementById('categoryTabs');
            const categoryTabContent = document.getElementById('categoryTabContent');
            
            categoryTabs.innerHTML = '';
            categoryTabContent.innerHTML = '';
            
            let isFirstTab = true;
            for (const category in productsByCategory) {
                const safeId = category.replace(/[^a-zA-Z0-9]/g, '');
                const activeClass = isFirstTab ? 'active' : '';
                
                categoryTabs.innerHTML += `<li class="nav-item"><a class="nav-link product-category-tab ${activeClass}" data-bs-toggle="tab" href="#${safeId}Tab">${category}</a></li>`;

                const productsHtml = productsByCategory[category].map(p => `
                    <tr>
                        <td>${p.id}</td>
                        <td><img src="${p.image || 'https://via.placeholder.com/50'}" alt="${p.name}" class="product-img"></td>
                        <td>${p.name}</td>
                        <td>₹${p.price}</td>
                        <td>
                            <button class="btn btn-sm btn-outline-primary" onclick="window.adminFuncs.editProduct(${p.id})"><i class="fas fa-edit"></i></button>
                            <button class="btn btn-sm btn-outline-danger" onclick="window.adminFuncs.deleteProduct(${p.id})"><i class="fas fa-trash"></i></button>
                        </td>
                    </tr>`).join('');

                categoryTabContent.innerHTML += `
                    <div class="tab-pane fade show ${activeClass}" id="${safeId}Tab">
                         <div class="table-responsive">
                            <table class="table table-hover">
                                <thead><tr><th>ID</th><th>Image</th><th>Name</th><th>Price</th><th>Actions</th></tr></thead>
                                <tbody>${productsHtml}</tbody>
                            </table>
                        </div>
                    </div>`;
                isFirstTab = false;
            }
        } catch (error) {
            console.error('Failed to fetch products:', error);
        }
    }

    async function setupProductModal(product = {}) {
        document.getElementById('productForm').reset();
        document.getElementById('modalTitle').textContent = product.id ? 'Edit Product' : 'Add New Product';
        document.getElementById('productId').value = product.id || '';
        document.getElementById('productName').value = product.name || '';
        document.getElementById('productDescription').value = product.description || '';
        document.getElementById('productPrice').value = product.price || '';
        document.getElementById('productCategory').value = product.category || '';
        document.getElementById('productImageUrl').value = product.image || '';

        try {
            const response = await fetch('http://localhost:3000/api/categories');
            const categories = await response.json();
            document.getElementById('categoryOptions').innerHTML = categories.map(cat => `<option value="${cat}"></option>`).join('');
        } catch (error) {
            console.error('Failed to fetch categories:', error);
        }
        productModal.show();
    }

    document.getElementById('addProductBtn').addEventListener('click', () => setupProductModal());

    document.getElementById('saveProductBtn').addEventListener('click', async () => {
        const id = document.getElementById('productId').value;
        const productData = {
            name: document.getElementById('productName').value,
            description: document.getElementById('productDescription').value,
            price: parseFloat(document.getElementById('productPrice').value),
            category: document.getElementById('productCategory').value.trim(),
            image_url: document.getElementById('productImageUrl').value
        };
        const method = id ? 'PUT' : 'POST';
        const url = id ? `/api/admin/products/${id}` : '/api/admin/products';
        
        try {
            const response = await fetch(`http://localhost:3000${url}`, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(productData)
            });
            if (response.ok) {
                productModal.hide();
                fetchProducts();
            } else {
                alert('Failed to save product.');
            }
        } catch(e) { console.error(e); }
    });

    // --- Requirement 3: Order Status Management ---
    async function fetchOrders() {
        try {
            const response = await fetch('http://localhost:3000/api/admin/orders');
            const orders = await response.json();
            const tableBody = document.getElementById('ordersTableBody');
            tableBody.innerHTML = orders.map(o => {
                const paymentOpts = ['Paid', 'Pending', 'Failed'].map(s => `<option value="${s}" ${o.status === s ? 'selected' : ''}>${s}</option>`).join('');
                const shippingOpts = ['Shipped', 'Not Shipped', 'Cancelled'].map(s => `<option value="${s}" ${o.shipping_status === s ? 'selected' : ''}>${s}</option>`).join('');
                
                const paymentClass = paymentStatusClasses[o.status] || 'bg-light';
                const shippingClass = shippingStatusClasses[o.shipping_status] || 'bg-light';

                return `
                    <tr>
                        <td><strong>#${o.id}</strong></td>
                        <td>${o.customer_name}</td>
                        <td>₹${o.total_amount}</td>
                        <td><select class="form-select form-select-sm ${paymentClass}" onchange="window.adminFuncs.updateOrderStatus(this, ${o.id}, this.value, '${o.shipping_status}', 'payment')">${paymentOpts}</select></td>
                        <td><select class="form-select form-select-sm ${shippingClass}" onchange="window.adminFuncs.updateOrderStatus(this, ${o.id}, '${o.status}', this.value, 'shipping')">${shippingOpts}</select></td>
                        <td>${o.order_date}</td>
                        <td><button class="btn btn-sm btn-outline-secondary" onclick="window.adminFuncs.viewOrderItems(${o.id})"><i class="fas fa-eye"></i></button></td>
                    </tr>`;
            }).join('');
        } catch (error) {
            console.error('Failed to fetch orders:', error);
        }
    }

    // --- Requirement 4: User Account Management (Enable/Disable) ---
    async function fetchUsers() {
        try {
            const response = await fetch('http://localhost:3000/api/admin/users');
            const users = await response.json();
            const tableBody = document.getElementById('usersTableBody');
            tableBody.innerHTML = users.map(u => `
                <tr>
                    <td>${u.id}</td>
                    <td>${u.name}</td>
                    <td>${u.email}</td>
                    <td><span class="badge bg-secondary">${u.role}</span></td>
                    <td><span class="badge bg-${u.status === 'active' ? 'success' : 'danger'}">${u.status}</span></td>
                    <td>
                        <div class="form-check form-switch">
                            <input class="form-check-input" type="checkbox" role="switch" id="userSwitch${u.id}" ${u.status === 'active' ? 'checked' : ''} onchange="window.adminFuncs.updateUserStatus(${u.id}, this.checked)">
                            <label class="form-check-label" for="userSwitch${u.id}">${u.status === 'active' ? 'Enabled' : 'Disabled'}</label>
                        </div>
                    </td>
                </tr>`).join('');
        } catch (error)
        {
            console.error('Failed to fetch users:', error);
        }
    }
    
    // --- Making functions globally accessible for inline event handlers ---
    window.adminFuncs = {
        editProduct: async (id) => {
            const response = await fetch('http://localhost:3000/api/products');
            const product = (await response.json()).find(p => p.id === id);
            if (product) setupProductModal(product);
        },
        deleteProduct: async (id) => {
            if (!confirm('Are you sure you want to delete this product?')) return;
            const response = await fetch(`http://localhost:3000/api/admin/products/${id}`, { method: 'DELETE' });
            if (response.ok) fetchProducts();
        },
        updateOrderStatus: async (selectElement, orderId, status, shippingStatus, type) => {
            try {
                const response = await fetch(`http://localhost:3000/api/admin/orders/${orderId}/status`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ status, shipping_status: shippingStatus })
                });
                if (response.ok) {
                    selectElement.className = 'form-select form-select-sm ';
                    const newClasses = (type === 'payment')
                        ? (paymentStatusClasses[status] || 'bg-light')
                        : (shippingStatusClasses[shippingStatus] || 'bg-light');
                    selectElement.className += newClasses;
                    
                    const row = selectElement.closest('tr');
                    if (type === 'payment') {
                        const shippingSelect = row.querySelector('select:nth-of-type(2)');
                        shippingSelect.setAttribute('onchange', `window.adminFuncs.updateOrderStatus(this, ${orderId}, '${status}', this.value, 'shipping')`);
                    } else {
                        const paymentSelect = row.querySelector('select:nth-of-type(1)');
                        paymentSelect.setAttribute('onchange', `window.adminFuncs.updateOrderStatus(this, ${orderId}, this.value, '${shippingStatus}', 'payment')`);
                    }
                } else {
                    alert('Failed to update order status.');
                    fetchOrders();
                }
            } catch (error) {
                console.error('Error updating order status:', error);
            }
        },
        viewOrderItems: async (orderId) => {
            const response = await fetch(`http://localhost:3000/api/orders/${orderId}`);
            const items = await response.json();
            document.getElementById('orderItemsList').innerHTML = items.map(item => `<li class="list-group-item d-flex justify-content-between"><span>${item.name} (x${item.quantity})</span><span>₹${item.price}</span></li>`).join('');
            document.getElementById('orderItemsModalTitle').textContent = `Items in Order #${orderId}`;
            orderItemsModal.show();
        },
        updateUserStatus: async (userId, isChecked) => {
            const newStatus = isChecked ? 'active' : 'disabled';
            try {
                const response = await fetch(`http://localhost:3000/api/admin/users/${userId}/status`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ status: newStatus })
                });
                if (response.ok) {
                    fetchUsers();
                } else {
                    alert('Failed to update user status.');
                }
            } catch (error) {
                console.error('Error updating user status:', error);
            }
        }
    };
    
    // --- Initial Load ---
    showSection('dashboardContent');
    setInterval(() => {
        if (document.getElementById('dashboardContent').style.display !== 'none') {
            fetchDashboardStats();
        }
    }, 30000);
});

