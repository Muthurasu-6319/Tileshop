document.addEventListener('DOMContentLoaded', () => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) {
        window.location.href = '/login.html';
        return;
    }

    // --- Element Selectors ---
    const profileNav = document.getElementById('profileNav');
    const profileContents = document.querySelectorAll('.profile-content');
    const userOrdersContainer = document.getElementById('userOrdersContainer');
    const profileForm = document.getElementById('profileForm');

    // --- Initial Setup ---
    setupProfileInfo(user);
    setupNavigation();
    fetchUserOrders(user);
    fetchAndFillProfileForm(user.id);

    // --- Event Listeners ---
    document.getElementById('signOutBtn').addEventListener('click', signOut);
    profileForm.addEventListener('submit', handleProfileUpdate);
    document.getElementById('closeModalBtn').addEventListener('click', closeOrderModal);
    document.getElementById('orderDetailsModal').addEventListener('click', (e) => {
        if (e.target.id === 'orderDetailsModal') closeOrderModal();
    });

    // --- Functions ---
    
    function setupProfileInfo(user) {
        document.getElementById('profileName').textContent = user.name;
        document.getElementById('avatarImage').src = user.profile_image_url || `https://ui-avatars.com/api/?name=${user.name.replace(/\s/g, '+')}&background=f59e0b&color=fff`;
    }

    function setupNavigation() {
        const navLinks = profileNav.querySelectorAll('.profile-nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                navLinks.forEach(l => l.classList.remove('active', 'text-slate-500'));
                link.classList.add('active');
                navLinks.forEach(l => { if(!l.classList.contains('active')) l.classList.add('text-slate-500') });

                const targetId = link.dataset.target;
                profileContents.forEach(content => {
                    content.classList.remove('active');
                    if (content.id === targetId) {
                        content.classList.add('active');
                    }
                });
                // Update URL hash for better navigation
                window.location.hash = link.getAttribute('href');
            });
        });
        // Initial tab based on hash
        const hash = window.location.hash.substring(1);
        const targetTab = document.querySelector(`.profile-nav-link[href="#${hash}"]`);
        if(targetTab) targetTab.click();

    }

    async function fetchUserOrders(user) {
        if (!user.id) return;
        userOrdersContainer.innerHTML = `<p class="text-slate-500">Loading your orders...</p>`;

        try {
            const response = await fetch(`http://localhost:3000/api/user/orders/${user.id}`);
            const orders = await response.json();

            if (orders.length === 0) {
                userOrdersContainer.innerHTML = `<p class="text-center text-slate-500 py-8">You haven't placed any orders yet.</p>`;
                return;
            }
            
            userOrdersContainer.innerHTML = orders.map(order => {
                // **MODIFIED**: Removed 'status' (Paid), only showing shipping status
                const statusClass = order.shipping_status === 'Shipped' ? 'bg-green-100 text-green-700' : (order.shipping_status === 'Cancelled' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700');
                return `
                    <div class="border border-slate-200 rounded-lg p-4 flex justify-between items-center">
                        <div>
                            <h4 class="font-bold text-lg text-slate-700">Order #${order.id}</h4>
                            <p class="text-sm text-slate-500">Date: ${order.order_date}</p>
                            <p class="text-sm text-slate-500">Total: ₹${order.total_amount}</p>
                        </div>
                        <div class="text-right">
                            <span class="text-sm font-semibold px-3 py-1 rounded-full ${statusClass}">${order.shipping_status}</span>
                            <button onclick="viewOrderDetails(${order.id})" class="mt-2 text-sm bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold py-1 px-3 rounded-full transition">View Details</button>
                        </div>
                    </div>`;
            }).join('');

        } catch (error) {
            userOrdersContainer.innerHTML = `<p class="text-center text-red-500 py-8">Could not load your orders.</p>`;
        }
    }
    
    async function fetchAndFillProfileForm(userId) {
        try {
            const response = await fetch(`http://localhost:3000/api/users/${userId}`);
            const data = await response.json();
            if (data.success) {
                const userDetails = data.user;
                document.getElementById('p_name').value = userDetails.name || '';
                document.getElementById('p_email').value = userDetails.email || '';
                document.getElementById('p_phone').value = userDetails.phone_number || '';
                // Format date for input field
                if (userDetails.dob) {
                    document.getElementById('p_dob').value = userDetails.dob.split('T')[0];
                }
            }
        } catch (error) {
            console.error('Failed to fetch user profile:', error);
        }
    }

    async function handleProfileUpdate(e) {
        e.preventDefault();
        const userId = user.id;
        const updatedData = {
            name: document.getElementById('p_name').value,
            email: document.getElementById('p_email').value,
            phone_number: document.getElementById('p_phone').value,
            dob: document.getElementById('p_dob').value,
            password: document.getElementById('p_password').value
        };

        try {
            const response = await fetch(`http://localhost:3000/api/users/${userId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updatedData)
            });
            const result = await response.json();
            showAlert(result.message, result.success ? 'success' : 'danger');

            if (result.success) {
                // Update localStorage with the new name and email to reflect on header and profile
                const updatedUserResponse = await fetch(`http://localhost:3000/api/users/${userId}`);
                const updatedUserData = await updatedUserResponse.json();
                if(updatedUserData.success) {
                   localStorage.setItem('user', JSON.stringify(updatedUserData.user));
                   setupProfileInfo(updatedUserData.user); // Refresh avatar and name in sidebar
                   setupHeader(); // Refresh the entire header dropdown
                }
                
                // Optionally clear password field
                document.getElementById('p_password').value = '';
            }
        } catch (error) {
            showAlert('An error occurred. Please try again.', 'danger');
        }
    }

    function showAlert(message, type = 'danger') {
        const container = document.getElementById('profile-alert-container');
        const alertTypeClass = type === 'success' ? 'bg-green-100 border-green-400 text-green-700' : 'bg-red-100 border-red-400 text-red-700';
        container.innerHTML = `<div class="${alertTypeClass} border px-4 py-3 rounded relative mb-4" role="alert"><span class="block sm:inline">${message}</span></div>`;
        setTimeout(() => { container.innerHTML = ''; }, 5000);
    }

    function signOut() {
        localStorage.removeItem('user');
        localStorage.removeItem('cart');
        window.location.href = '/login.html';
    }
});

// Make viewOrderDetails globally accessible so it can be called from HTML
async function viewOrderDetails(orderId) {
    const modal = document.getElementById('orderDetailsModal');
    const modalContent = document.getElementById('modalContent');
    const modalBody = document.getElementById('orderDetailsModalBody');
    const modalTitle = document.getElementById('orderDetailsModalTitle');

    modalTitle.textContent = `Details for Order #${orderId}`;
    modalBody.innerHTML = `<p>Loading items...</p>`;
    
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    setTimeout(() => {
        modalContent.classList.remove('scale-95', 'opacity-0');
        modalContent.classList.add('scale-100', 'opacity-100');
    }, 50);

    try {
        const response = await fetch(`http://localhost:3000/api/orders/${orderId}`);
        const items = await response.json();
        modalBody.innerHTML = `<ul class="space-y-3">${items.map(item => `
            <li class="flex justify-between items-center border-b pb-2">
                <div>
                    <p class="font-semibold text-slate-700">${item.name}</p>
                    <p class="text-sm text-slate-500">Quantity: ${item.quantity}</p>
                </div>
                <span class="font-semibold">₹${(item.price * item.quantity).toFixed(2)}</span>
            </li>`).join('')}</ul>`;
    } catch (error) {
         modalBody.innerHTML = `<p class="text-red-500">Could not load order details.</p>`;
    }
}

function closeOrderModal() {
    const modal = document.getElementById('orderDetailsModal');
    const modalContent = document.getElementById('modalContent');
    modalContent.classList.add('scale-95', 'opacity-0');
    setTimeout(() => {
         modal.classList.add('hidden');
         modal.classList.remove('flex');
    }, 300);
}

