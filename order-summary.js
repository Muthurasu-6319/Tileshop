// File: frontend/public/js/order-summary.js

document.addEventListener('DOMContentLoaded', () => {
    // Retrieve the last order details from sessionStorage
    const lastOrder = JSON.parse(sessionStorage.getItem('lastOrder'));
  
    if (!lastOrder) {
        // If no order data, maybe redirect to home
        const container = document.querySelector('.container.text-center');
        container.innerHTML = '<h2>No order details found.</h2><a href="/shop.html" class="btn btn-primary">Go to Shop</a>';
        return;
    }
  
    // Display order details on the page
    document.getElementById('orderId').textContent = `TS-${Date.now()}`; // Generate a mock order ID
    document.getElementById('custName').textContent = lastOrder.customerInfo.name;
    document.getElementById('custEmail').textContent = lastOrder.customerInfo.email;
    document.getElementById('paymentMethod').textContent = lastOrder.paymentMethod.toUpperCase();
    
    const productsList = document.getElementById('orderProducts');
    productsList.innerHTML = lastOrder.items.map(item => `
        <li class="list-group-item d-flex justify-content-between align-items-center">
            ${item.name} (x${item.quantity})
            <span>₹${(item.price * item.quantity).toFixed(2)}</span>
        </li>
    `).join('');
  
    document.getElementById('orderTotal').textContent = lastOrder.total.toFixed(2);
  
    // Clear the stored order data after displaying it
    sessionStorage.removeItem('lastOrder');
  });
  