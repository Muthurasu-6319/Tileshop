Tiles Shop - Full-Stack E-commerce Website 🛍️
Welcome to Tiles Shop, a complete full-stack e-commerce application built from the ground up. This project features a modern, animated user-facing storefront and a comprehensive admin panel for managing the entire store.

✨ Features
👤 User Features
Modern UI: Fully responsive and attractive user interface built with Tailwind CSS.

User Authentication: Secure user registration and login functionality.

Product Catalog: Browse, search, and filter products by category and price.

Shopping Cart: Add/remove items and update quantities. All cart data is saved in local storage.

Checkout Process: A smooth, multi-step checkout process to place orders.

User Profile: A dedicated dashboard for users to view their order history and cancel orders.

Contact Form: Functional contact form integrated with EmailJS to send inquiries directly to your email.

👑 Admin Features
Admin Panel: A secure and separate dashboard for store management.

Dashboard Overview: View key statistics at a glance, including total users, products, and orders, with a visual chart.

Product Management (CRUD): Easily add, view, update, and delete products from the store.

Order Management: View a list of all customer orders and their details.

User Management: View a list of all registered users.

🛠️ Tech Stack
Frontend
HTML5

Tailwind CSS: For modern and responsive styling.

Vanilla JavaScript: For all client-side logic and interactivity.

Font Awesome: For icons.

Chart.js: For displaying charts in the admin dashboard.

EmailJS: For handling the contact form submissions without a backend.

Backend
Node.js: JavaScript runtime environment.

Express.js: Web application framework for building the REST API.

mysql2: Driver to connect with MySQL-compatible databases.

bcrypt: For securely hashing user passwords.

cors: For enabling Cross-Origin Resource Sharing.

Database
TiDB Cloud: A MySQL-compatible, distributed SQL database. (Can also be used with any standard MySQL database).

🚀 Getting Started
Prerequisites
Node.js (v14 or higher)

An account on TiDB Cloud (or a local MySQL server)

An account on EmailJS for the contact form.

Backend Setup
Clone the repository:

Bash

git clone <your-repo-url>
cd Tile_Shop_Final
Install dependencies:

Bash

npm install
Configure Database:

Open the server.js file.

Update the dbConfig object with your TiDB Cloud (or MySQL) credentials: host, port, user, password, database.

If using TiDB Cloud, make sure you have downloaded the ca.pem file and placed it in the root project folder.

Run the server:

Bash

node server.js
The server will be running on http://localhost:3000.

Frontend Setup
The frontend is served directly by the Node.js server from the public folder.

Open your browser and navigate to http://localhost:3000/home.html.

Configure Contact Form:

Open the public/contact.html file.

Inside the <script> tag at the bottom, replace the placeholder values for EMAILJS_PUBLIC_KEY, EMAILJS_SERVICE_ID, and EMAILJS_TEMPLATE_ID with your actual keys from your EmailJS dashboard.