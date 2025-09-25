document.addEventListener('DOMContentLoaded', () => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user) {
        document.getElementById('fullName').value = user.name || '';
        document.getElementById('email').value = user.email || '';
    }

    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    if (cart.length === 0) {
        alert("Your cart is empty. Redirecting to shop.");
        window.location.href = '/shop.html';
    }
});

async function placeOrder() {
    const name = document.getElementById('fullName').value;
    const email = document.getElementById('email').value;
    const phone = document.getElementById('phone').value;
    const address = document.getElementById('address').value;
    const pincode = document.getElementById('pincode').value;

    if (!name || !email || !phone || !address || !pincode) {
        alert('Please fill in all customer details.');
        return;
    }

    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const paymentMethod = document.querySelector('input[name="payment"]:checked').id;
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0) + 50; // + shipping

    let upiId = null;
    if (paymentMethod === 'upi') {
        upiId = document.getElementById('upiId').value;
        if (!upiId) {
            alert('Please enter your UPI ID.');
            return;
        }
    }

    const orderDetails = {
        customerInfo: {
            name,
            email,
            phone,
            address: `${address}, Pincode: ${pincode}`
        },
        items: cart,
        paymentMethod,
        total,
        upiId // **NEW**: Add UPI ID to order details if provided
    };

    try {
        // MODIFICATION INGU THAAN: Full URL ah add panniruken
        const response = await fetch('http://localhost:3000/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(orderDetails)
        });

        const result = await response.json();

        if (response.ok && result.success) {
            alert('Order placed successfully!');
            sessionStorage.setItem('lastOrder', JSON.stringify(result.orderDetails));
            localStorage.removeItem('cart');
            window.location.href = '/order-summary.html';
        } else {
            alert(result.message || 'An error occurred. Please try again.');
        }
    } catch (error) {
        console.error('Order placement error:', error);
        alert('An error occurred. Please try again.');
    }
}
