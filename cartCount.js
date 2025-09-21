// File: frontend/public/js/cartCount.js

document.addEventListener('DOMContentLoaded', () => {
  updateCartCount();
});

function updateCartCount() {
  const cartCountElement = document.getElementById('cartCount');
  if (!cartCountElement) return;

  // Get cart from local storage
  const cart = JSON.parse(localStorage.getItem('cart')) || [];
  
  // Calculate total quantity of all items in cart
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  if (totalItems > 0) {
      cartCountElement.textContent = totalItems;
      cartCountElement.style.display = 'block';
  } else {
      cartCountElement.style.display = 'none';
  }
}
