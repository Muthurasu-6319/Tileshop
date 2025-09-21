// File: frontend/public/js/cart.js

document.addEventListener('DOMContentLoaded', () => {
  displayCartItems();
});

function displayCartItems() {
  const cartItemsContainer = document.getElementById('cartItems');
  const cartSummaryContainer = document.getElementById('cartSummary');
  
  let cart = JSON.parse(localStorage.getItem('cart')) || [];

  if (!cartItemsContainer || !cartSummaryContainer) return;

  if (cart.length === 0) {
      cartItemsContainer.innerHTML = '<p class="text-center col-12">Your cart is empty. <a href="/shop.html">Start shopping!</a></p>';
      cartSummaryContainer.innerHTML = '';
      return;
  }

  // Display each cart item
  cartItemsContainer.innerHTML = cart.map(item => `
      <div class="col-12">
          <div class="card card-body d-flex flex-row align-items-center justify-content-between">
              <img src="${item.image || '/images/default-tile.jpg'}" alt="${item.name}" width="80">
              <h5 class="mb-0 ms-3 me-auto">${item.name}</h5>
              <p class="mb-0">₹${item.price}</p>
              <input type="number" class="form-control mx-3" style="width: 70px;" value="${item.quantity}" min="1" onchange="updateQuantity(${item.id}, this.value)">
              <button class="btn btn-danger btn-sm" onclick="removeFromCart(${item.id})">Remove</button>
          </div>
      </div>
  `).join('');

  // Calculate and display summary
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const shipping = 50; // Example shipping cost
  const total = subtotal + shipping;

  cartSummaryContainer.innerHTML = `
      <div class="card card-body text-end">
          <h4>Cart Summary</h4>
          <p>Subtotal: ₹${subtotal.toFixed(2)}</p>
          <p>Shipping: ₹${shipping.toFixed(2)}</p>
          <hr>
          <h5>Total: ₹${total.toFixed(2)}</h5>
          <a href="/checkout.html" class="btn btn-success mt-3">Proceed to Checkout</a>
      </div>
  `;
}

function removeFromCart(productId) {
  let cart = JSON.parse(localStorage.getItem('cart')) || [];
  cart = cart.filter(item => item.id !== productId);
  localStorage.setItem('cart', JSON.stringify(cart));
  
  // Refresh display and count
  displayCartItems();
  updateCartCount();
}

function updateQuantity(productId, quantity) {
  let cart = JSON.parse(localStorage.getItem('cart')) || [];
  const newQuantity = parseInt(quantity);

  if (newQuantity < 1) return;

  cart = cart.map(item => {
      if (item.id === productId) {
          item.quantity = newQuantity;
      }
      return item;
  });
  localStorage.setItem('cart', JSON.stringify(cart));
  
  // Refresh display and count
  displayCartItems();
  updateCartCount();
}
