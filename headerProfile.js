document.addEventListener('DOMContentLoaded', () => {
    // This script should be included in every page with a header
    setupHeader();
});

// function setupHeader() {
//     const user = JSON.parse(localStorage.getItem('user'));
//     const userProfileElement = document.getElementById('userProfile');
//     const mobileUserProfileElement = document.getElementById('mobileUserProfile');
//     const defaultImageUrl = 'https://static.vecteezy.com/system/resources/previews/009/292/244/original/default-avatar-icon-of-social-media-user-vector.jpg';

//     if (user) {
//         const profileImageUrl = user.profile_image_url || defaultImageUrl;
        
//         // HTML for Tailwind CSS based pages
//         const desktopProfileHTML_Tailwind = `
//             <button id="profileDropdownBtn" class="flex items-center focus:outline-none">
//                 <img src="${profileImageUrl}" alt="Profile" class="w-10 h-10 rounded-full object-cover border-2 border-amber-400">
//             </button>
//             <div id="profileDropdownMenu" class="hidden absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 text-slate-700">
//                 <div class="px-4 py-2 text-sm">Signed in as <br><strong class="font-bold">${user.name}</strong></div>
//                 <div class="border-t border-slate-200"></div>
//                 <a href="/profile.html#orders" class="block px-4 py-2 text-sm hover:bg-slate-100">My Orders</a>
//                 <a href="/profile.html#profile" class="block px-4 py-2 text-sm hover:bg-slate-100">My Profile</a>
//                 <button id="desktopSignOutBtn" class="w-full text-left block px-4 py-2 text-sm hover:bg-slate-100">Sign Out</button>
//             </div>
//         `;

//         // HTML for Bootstrap based pages
//         const desktopProfileHTML_Bootstrap = `
//              <button id="profileDropdownBtn" style="background: none; border: none; padding: 0;">
//                 <img src="${profileImageUrl}" alt="Profile" style="width: 40px; height: 40px; border-radius: 50%; object-fit: cover; border: 2px solid #ffc107;">
//             </button>
//             <div id="profileDropdownMenu">
//                 <div style="padding: 0.5rem 1rem; font-size: 0.875rem;">Signed in as <br><strong style="font-weight: bold;">${user.name}</strong></div>
//                 <div style="border-top: 1px solid #e5e7eb;"></div>
//                 <a href="/profile.html#orders">My Orders</a>
//                 <a href="/profile.html#profile">My Profile</a>
//                 <button id="desktopSignOutBtn">Sign Out</button>
//             </div>
//         `;
        
//         const mobileProfileHTML = `
//             <div class="flex items-center space-x-3 p-2 border-t border-slate-600">
//                 <img src="${profileImageUrl}" alt="Profile" class="w-10 h-10 rounded-full object-cover">
//                 <div>
//                     <p class="font-bold text-white">${user.name}</p>
//                     <a href="/profile.html" class="text-sm text-amber-400">View Profile</a>
//                 </div>
//             </div>
//         `;

//         const isBootstrapPage = document.querySelector('.navbar-dark.bg-dark');

//         if (userProfileElement) {
//              userProfileElement.innerHTML = isBootstrapPage ? desktopProfileHTML_Bootstrap : desktopProfileHTML_Tailwind;
//         }
//         if (mobileUserProfileElement) mobileUserProfileElement.innerHTML = mobileProfileHTML;

//         // --- **ERROR FIX**: Corrected dropdown event handling ---
//         const dropdownBtn = document.getElementById('profileDropdownBtn');
//         const dropdownMenu = document.getElementById('profileDropdownMenu');
//         if (dropdownBtn && dropdownMenu) {
//             dropdownBtn.addEventListener('click', (event) => {
//                 event.stopPropagation(); // Prevent click from bubbling to the document
//                 const isHidden = isBootstrapPage ? !dropdownMenu.classList.contains('show') : dropdownMenu.classList.contains('hidden');
//                 if (isHidden) {
//                     if (isBootstrapPage) dropdownMenu.classList.add('show');
//                     else dropdownMenu.classList.remove('hidden');
//                 } else {
//                     if (isBootstrapPage) dropdownMenu.classList.remove('show');
//                     else dropdownMenu.classList.add('hidden');
//                 }
//             });
//         }
        
//         // Close dropdown when clicking anywhere else on the page
//         document.addEventListener('click', (event) => {
//             if (dropdownMenu && dropdownBtn && !dropdownBtn.contains(event.target) && !dropdownMenu.contains(event.target)) {
//                 if (isBootstrapPage) dropdownMenu.classList.remove('show');
//                 else dropdownMenu.classList.add('hidden');
//             }
//         });
        
//         const desktopSignOut = document.getElementById('desktopSignOutBtn');
//         if(desktopSignOut) desktopSignOut.addEventListener('click', signOut);

//     } else {
//         const loginHTML_Tailwind = `<a href="/login.html" class="bg-amber-500 hover:bg-amber-600 text-white font-bold py-2 px-4 rounded-full transition-colors">Login</a>`;
//         const loginHTML_Bootstrap = `<a href="/login.html" class="btn btn-warning rounded-pill px-4 fw-semibold text-dark">Login</a>`;
//         const isBootstrapPage = document.querySelector('.navbar-dark.bg-dark');

//         if (userProfileElement) userProfileElement.innerHTML = isBootstrapPage ? loginHTML_Bootstrap : loginHTML_Tailwind;
//         if (mobileUserProfileElement) mobileUserProfileElement.innerHTML = loginHTML_Tailwind;
//     }

//     updateCartCount();
// }

// function updateCartCount() {
//     const cartCountElement = document.getElementById('cartCount');
//     if (!cartCountElement) return;
//     const cart = JSON.parse(localStorage.getItem('cart')) || [];
//     const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
//     if (totalItems > 0) {
//         cartCountElement.textContent = totalItems;
//         cartCountElement.style.display = 'block';
//     } else {
//         cartCountElement.style.display = 'none';
//     }
// }

// function signOut() {
//     localStorage.removeItem('user');
//     localStorage.removeItem('cart');
//     window.location.href = '/login.html';
// }

