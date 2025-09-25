// தேவையான packages ah import panrom
const express = require('express');
const mysql = require('mysql2');
const bcrypt = require('bcrypt');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

// Express app ah create panrom
const app = express();
const port = process.env.PORT || 3000;

// Middleware setup
app.use(cors());
app.use(express.json());
// Serve static files from the 'public' directory
app.use(express.static(path.join(__dirname, 'public')));


// --- PUTHU TiDB Cloud Connection with SSL Certificate ---
const dbConfig = {
    host: 'gateway01.ap-southeast-1.prod.aws.tidbcloud.com',
    port: 4000,
    user: '4RdRyRGHpMek4m9.root',
    password: 'JZaaDLqIEZiCla7I',
    database: 'tileshop',
    ssl: {
        // NOTE: In a real production environment, you would securely manage this certificate.
        // For this project, we assume 'ca.pem' is in the root directory.
        // ca: fs.readFileSync(path.join(__dirname, 'ca.pem'))
    }
};

const db = mysql.createPool(dbConfig).promise();

// --- DB CONNECTION TEST ---
async function testDbConnection() {
    try {
        const connection = await db.getConnection();
        console.log('Successfully connected to the Database!');
        connection.release();
    } catch (error) {
        console.error('!!! Failed to connect to the Database !!!');
        console.error('Error:', error.sqlMessage || error.message);
    }
}

// --- Authentication & User Profile API Routes ---
app.post('/api/auth/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) return res.status(400).json({ success: false, message: 'Please enter all fields' });
        
        const [existingUser] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (existingUser.length > 0) return res.status(409).json({ success: false, message: 'This email is already registered' });
        
        const hashedPassword = await bcrypt.hash(password, 10);
        await db.query('INSERT INTO users (name, email, password, role, status) VALUES (?, ?, ?, ?, ?)', [name, email, hashedPassword, 'customer', 'active']);
        res.status(201).json({ success: true, message: 'Registration successful! Please log in.' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'An error occurred during registration.' });
    }
});

app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) return res.status(400).json({ success: false, message: 'Please enter email and password' });
        
        const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        const user = users[0];

        if (!user) return res.status(404).json({ success: false, message: 'User not found. Please register.' });
        
        if (user.status !== 'active') {
            return res.status(403).json({ success: false, message: 'Your account has been disabled. Please contact support.' });
        }

        const isPasswordMatch = await bcrypt.compare(password, user.password);
        if (isPasswordMatch) {
            // Send all user info needed for the profile on login
            const { password, ...userInfo } = user;
            res.status(200).json({ success: true, user: userInfo });
        } else {
            res.status(401).json({ success: false, message: 'Invalid email or password.' });
        }
    } catch (error) {
        res.status(500).json({ success: false, message: 'An error occurred during login.' });
    }
});

// **NEW**: API to get a single user's full details
app.get('/api/users/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const [users] = await db.query('SELECT id, name, email, phone_number, dob, profile_image_url FROM users WHERE id = ?', [id]);
        if (users.length === 0) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        res.status(200).json({ success: true, user: users[0] });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch user details.' });
    }
});

// **NEW**: API to update a user's profile
app.put('/api/users/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, phone_number, dob, password } = req.body;

        if (!name || !email) {
            return res.status(400).json({ success: false, message: 'Name and email are required.' });
        }

        // Check if the new email already exists for another user
        const [existingUser] = await db.query('SELECT id FROM users WHERE email = ? AND id != ?', [email, id]);
        if (existingUser.length > 0) {
            return res.status(409).json({ success: false, message: 'This email is already in use by another account.' });
        }
        
        // If password is provided, hash it. Otherwise, don't update it.
        if (password && password.length > 0) {
            const hashedPassword = await bcrypt.hash(password, 10);
            await db.query('UPDATE users SET name = ?, email = ?, phone_number = ?, dob = ?, password = ? WHERE id = ?',
                [name, email, phone_number, dob, hashedPassword, id]);
        } else {
            await db.query('UPDATE users SET name = ?, email = ?, phone_number = ?, dob = ? WHERE id = ?',
                [name, email, phone_number, dob, id]);
        }
        
        res.status(200).json({ success: true, message: 'Profile updated successfully!' });
    } catch (error) {
        console.error('Profile update error:', error);
        // Check for duplicate entry error specifically
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ success: false, message: 'This email is already in use.' });
        }
        res.status(500).json({ success: false, message: 'Failed to update profile.' });
    }
});


// --- Product and Category API Routes ---
app.get('/api/products', async (req, res) => {
    try {
        // 1. Get page and limit from query parameters
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 8; // Default limit to 8
        const offset = (page - 1) * limit;

        // 2. Fetch total count for pagination links
        const [[{ totalCount }]] = await db.query('SELECT COUNT(*) as totalCount FROM products');

        // 3. Fetch paginated products
        const [products] = await db.query('SELECT * FROM products ORDER BY id DESC LIMIT ? OFFSET ?', [limit, offset]);
        
        // 4. Return products along with pagination metadata
        res.status(200).json({
            products,
            totalCount,
            totalPages: Math.ceil(totalCount / limit),
            currentPage: page
        });
    } catch (error) {
        console.error('Error fetching paginated products:', error);
        res.status(500).json({ success: false, message: 'Error fetching products.' });
    }
});

app.get('/api/categories', async (req, res) => {
    try {
        const [categories] = await db.query('SELECT DISTINCT category FROM products ORDER BY category ASC');
        res.status(200).json(categories.map(c => c.category));
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error fetching categories.' });
    }
});


// --- Order API Routes ---
app.post('/api/orders', async (req, res) => {
    let connection;
    try {
        const { customerInfo, items, paymentMethod, total } = req.body;
        if (!customerInfo || !items || !paymentMethod || !total || items.length === 0) {
            return res.status(400).json({ success: false, message: 'Missing order details.' });
        }
        
        connection = await db.getConnection();
        await connection.beginTransaction();
        
        const [users] = await connection.query('SELECT id FROM users WHERE email = ?', [customerInfo.email]);
        const userId = users.length > 0 ? users[0].id : null;
        
        const [orderResult] = await connection.query(
            'INSERT INTO orders (user_id, customer_name, customer_email, customer_phone, customer_address, total_amount, payment_method, status, shipping_status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [userId, customerInfo.name, customerInfo.email, customerInfo.phone, customerInfo.address, total, paymentMethod, 'Paid', 'Not Shipped']
        );
        const orderId = orderResult.insertId;

        const itemPromises = items.map(item => {
            return connection.query(
                'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
                [orderId, item.id, item.quantity, item.price]
            );
        });
        await Promise.all(itemPromises);

        await connection.commit();
        
        const finalOrderDetails = { orderId, customerInfo, items, paymentMethod, total };
        res.status(201).json({ success: true, message: 'Order created successfully', orderDetails: finalOrderDetails });

    } catch (error) {
        if (connection) await connection.rollback();
        console.error('DATABASE TRANSACTION FAILED:', error); 
        res.status(500).json({ success: false, message: 'Failed to create order. Please check server logs.' });
    } finally {
        if (connection) connection.release();
    }
});

app.get('/api/user/orders/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        // **REMOVED 'status' field from select query as per requirement
        const [orders] = await db.query(`
            SELECT id, total_amount, shipping_status, DATE_FORMAT(order_date, '%Y-%m-%d') as order_date 
            FROM orders WHERE user_id = ? ORDER BY order_date DESC`, [userId]);
        res.status(200).json(orders);
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch user orders.' });
    }
});


// --- Admin-Specific API Routes ---
app.get('/api/admin/dashboard-stats', async (req, res) => {
    try {
        const [[{ userCount }]] = await db.query('SELECT COUNT(*) as userCount FROM users');
        const [[{ productCount }]] = await db.query('SELECT COUNT(*) as productCount FROM products');
        const [[{ orderCount }]] = await db.query('SELECT COUNT(*) as orderCount FROM orders');
        
        const [productsByCategory] = await db.query(`SELECT category, COUNT(*) as count FROM products GROUP BY category`);
        const [ordersByStatus] = await db.query(`SELECT status, COUNT(*) as count FROM orders GROUP BY status`);

        res.json({ userCount, productCount, orderCount, productsByCategory, ordersByStatus });
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch dashboard stats' });
    }
});

app.get('/api/admin/users', async (req, res) => {
    try {
        const [users] = await db.query('SELECT id, name, email, role, status FROM users ORDER BY id DESC');
        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch users.' });
    }
});

app.put('/api/admin/users/:id/status', async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        if (!['active', 'disabled'].includes(status)) {
            return res.status(400).json({ success: false, message: 'Invalid status provided.' });
        }
        await db.query('UPDATE users SET status = ? WHERE id = ?', [status, id]);
        res.status(200).json({ success: true, message: `User status updated to ${status}.` });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to update user status.' });
    }
});


app.get('/api/admin/orders', async (req, res) => {
    try {
        const [orders] = await db.query(`
            SELECT id, customer_name, total_amount, status, shipping_status, DATE_FORMAT(order_date, '%Y-%m-%d %H:%i') as order_date 
            FROM orders ORDER BY order_date DESC`);
        res.status(200).json(orders);
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch orders.' });
    }
});

app.get('/api/orders/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const [items] = await db.query(`
            SELECT oi.quantity, oi.price, p.name FROM order_items oi
            JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ?`, [id]);
        if (items.length === 0) return res.status(404).json({ success: false, message: 'No items found.' });
        res.status(200).json(items);
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch order items.' });
    }
});

app.put('/api/admin/orders/:id/status', async (req, res) => {
    try {
        const { id } = req.params;
        const { status, shipping_status } = req.body;
        if (!status || !shipping_status) {
            return res.status(400).json({ success: false, message: 'Both status and shipping_status are required.' });
        }
        await db.query('UPDATE orders SET status = ?, shipping_status = ? WHERE id = ?', [status, shipping_status, id]);
        res.status(200).json({ success: true, message: 'Order status updated successfully.' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to update order status.' });
    }
});

app.post('/api/admin/products', async (req, res) => {
    try {
        const { name, description, price, category, image_url } = req.body;
        await db.query('INSERT INTO products (name, description, price, category, image) VALUES (?, ?, ?, ?, ?)', [name, description, price, category, image_url]);
        res.status(201).json({ success: true, message: 'Product added successfully!'});
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to add product.' });
    }
});

app.put('/api/admin/products/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description, price, category, image_url } = req.body;
        await db.query('UPDATE products SET name = ?, description = ?, price = ?, category = ?, image = ? WHERE id = ?', [name, description, price, category, image_url, id]);
        res.status(200).json({ success: true, message: 'Product updated successfully!' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to update product.' });
    }
});

app.delete('/api/admin/products/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('DELETE FROM products WHERE id = ?', [id]);
        res.status(200).json({ success: true, message: 'Product deleted successfully!' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to delete product.' });
    }
});

// --- Fallback Route for HTML pages ---
// This handles routing for all non-API calls
app.get('*', (req, res) => {
    const filePath = path.join(__dirname, 'public', req.path);

    // If it's the root path, send home.html
    if (req.path === '/') {
        return res.sendFile(path.join(__dirname, 'public', 'home.html'));
    }

    // If a path is requested without an extension (e.g., /profile), try to serve the .html file
    if (!path.extname(req.path)) {
        const htmlFilePath = filePath + '.html';
        if (fs.existsSync(htmlFilePath)) {
            return res.sendFile(htmlFilePath);
        }
    }
    
    // For other static files, they are handled by express.static.
    // If a file is not found by any of the above, send a 404.
    // **FIX**: Avoids crashing if 404.html doesn't exist.
    res.status(404).send('<h2>404: Page Not Found</h2>');
});

// Server ah start panrom
app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
    testDbConnection();
});
