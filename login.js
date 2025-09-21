document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');
    const alertContainer = document.getElementById('alert-container');

    // Intha function oru alert message ah kattum
    const showAlert = (message, type = 'danger') => {
        alertContainer.innerHTML = `
            <div class="alert alert-${type} alert-dismissible fade show" role="alert">
                ${message}
                <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
            </div>
        `;
    };

    // Login form submit aanalum intha function velai seiyum
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault(); // Default form submission ah thadukurom
        
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;

        try {
            // Backend kitta login details ah anupi check panrom
            // PROBLEM ITHU DHAAN: Mela irukura URL ah maathiruken
            const response = await fetch('http://localhost:3000/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password }),
            });

            const data = await response.json();

            if (response.ok && data.success) {
                // Login successful anathum
                // User details ah localStorage la save panrom (header la welcome message kaga)
                localStorage.setItem('user', JSON.stringify(data.user));

                if (data.user.role === 'admin') {
                    // 1. Admin ah iruntha dashboard ku pogum
                    window.location.href = '/admin-dashboard.html';
                } else {
                    // 3. User ah iruntha home page ku pogum
                    window.location.href = '/home.html';
                }
            } else {
                 // 2. User register pannalana
                if (response.status === 404) {
                   showAlert(data.message, 'warning');
                   // Signup tab ku thanaave maaridum
                   const signupTab = new bootstrap.Tab(document.getElementById('signup-tab'));
                   signupTab.show();
                } else {
                    showAlert(data.message || 'Login failed. Please try again.', 'danger');
                }
            }
        } catch (error) {
            console.error('Login error:', error);
            showAlert('An error occurred during login. Please try again.', 'danger');
        }
    });

    // Signup form submit aanalum intha function velai seiyum
    signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const name = document.getElementById('signupName').value;
        const email = document.getElementById('signupEmail').value;
        const password = document.getElementById('signupPassword').value;

        try {
            // Puthu user details ah backend kitta anuprom
            // PROBLEM ITHU DHAAN: Mela irukura URL ah maathiruken
            const response = await fetch('http://localhost:3000/api/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ name, email, password }),
            });

            const data = await response.json();

            if (response.ok && data.success) {
                showAlert('Registration successful! Please log in.', 'success');
                // Form ah clear pannitu, login tab ku maaridalam
                signupForm.reset();
                const loginTab = new bootstrap.Tab(document.getElementById('login-tab'));
                loginTab.show();
            } else {
                showAlert(data.message || 'Registration failed. Please try again.', 'danger');
            }
        } catch (error) {
            console.error('Signup error:', error);
            showAlert('An error occurred during registration. Please try again.', 'danger');
        }
    });
});

