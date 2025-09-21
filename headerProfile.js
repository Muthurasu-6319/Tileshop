// File: frontend/public/js/header-profile.js

document.addEventListener('DOMContentLoaded', () => {
    const userProfileElement = document.getElementById('userProfile');
    
    // Check for user data in local storage
    const user = JSON.parse(localStorage.getItem('user'));
  
    if (user && userProfileElement) {
        // If logged in, show user's name and a link to their profile
        userProfileElement.innerHTML = `
            <a href="/profile.html" class="nav-link fw-semibold text-warning">
                Welcome, ${user.name}
            </a>
        `;
    } else if (userProfileElement) {
        // If not logged in, show a login button
        userProfileElement.innerHTML = `
            <a href="/login.html" class="btn btn-warning rounded-pill px-4 fw-semibold">Login</a>
        `;
    }
  });
  