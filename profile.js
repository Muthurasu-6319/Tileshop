document.addEventListener('DOMContentLoaded', () => {
    const profileDetails = document.getElementById('profileDetails');
    const signOutBtn = document.getElementById('signOutBtn');
    const userOrdersContainer = document.getElementById('userOrdersContainer');
    const orderDetailsModal = new bootstrap.Modal(document.getElementById('orderDetailsModal'));

    const user = JSON.parse(localStorage.getItem('user'));
  
    if (!user) {
        window.location.href = '/login.html';
        return;
    }
  
    if (profileDetails) {
        profileDetails.innerHTML = `
            <p><strong>Name:</strong> ${user.name}</p>
            <p><strong>Email:</strong> ${user.email}</p>
        `;
    }

    async function fetchUserOrders() {
        if (!user.id) return;
        try {
            // MODIFICATION: Full URL ah ingayum add panniruken
            const response = await fetch(`http://localhost:3000/api/user/orders/${user.id}`);
            const orders = await response.json();

            if (orders.length === 0) {
                userOrdersContainer.innerHTML = '<p>You have not placed any orders yet.</p>';
                return;
            }

            userOrdersContainer.innerHTML = `
                <div class="list-group">
                    ${orders.map(order => `
                        <div class="list-group-item">
                            <div class="d-flex w-100 justify-content-between">
                                <h5 class="mb-1">Order #${order.id}</h5>
                                <small>${order.order_date}</small>
                            </div>
                            <p class="mb-1">Total: ₹${order.total_amount} - <span class="fw-bold text-${order.status === 'Paid' ? 'success' : (order.status === 'Cancelled' ? 'danger' : 'secondary')}">${order.status}</span></p>
                            <button class="btn btn-sm btn-info" onclick="viewOrderDetails(${order.id})">View Details</button>
                            ${order.status === 'Paid' ? `<button class="btn btn-sm btn-danger ms-2" onclick="cancelOrder(${order.id})">Cancel</button>` : ''}
                        </div>
                    `).join('')}
                </div>
            `;
        } catch (error) {
            userOrdersContainer.innerHTML = '<p class="text-danger">Could not load orders.</p>';
        }
    }
    
    window.viewOrderDetails = async (orderId) => {
        // MODIFICATION: Full URL ah ingayum add panniruken
        const response = await fetch(`http://localhost:3000/api/orders/${orderId}`);
        const items = await response.json();
        const modalBody = document.getElementById('orderDetailsModalBody');
        
        modalBody.innerHTML = `<ul class="list-group">${items.map(item => `
            <li class="list-group-item d-flex justify-content-between">
                <span>${item.name} (x${item.quantity})</span>
                <span>₹${(item.price * item.quantity).toFixed(2)}</span>
            </li>`).join('')}</ul>`;
        
        document.getElementById('orderDetailsModalTitle').textContent = `Order #${orderId} Details`;
        orderDetailsModal.show();
    };

    window.cancelOrder = async (orderId) => {
        if (!confirm('Are you sure you want to cancel this order?')) return;
        
        // MODIFICATION: Full URL ah ingayum add panniruken
        const response = await fetch(`http://localhost:3000/api/orders/${orderId}/cancel`, { method: 'PUT' });
        const result = await response.json();
        alert(result.message);

        if(response.ok) {
            fetchUserOrders();
        }
    };

    if (signOutBtn) {
        signOutBtn.addEventListener('click', () => {
            localStorage.removeItem('user');
            window.location.href = '/login.html';
        });
    }
    
    fetchUserOrders();
});
