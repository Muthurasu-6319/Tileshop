// தேவையான packages ah import panrom
const express = require('express');
const mysql = require('mysql2');
const bcrypt = require('bcrypt');
const cors = require('cors');
const path = require('path');
const fs = require('fs'); // SSL certificate kaga FS module theva

// Express app ah create panrom
const app = express();
const port = process.env.PORT || 3000;

// Middleware setup
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// --- PUTHU TiDB Cloud Connection with SSL Certificate ---
const dbConfig = {
    host: 'gateway01.ap-southeast-1.prod.aws.tidbcloud.com',
    port: 4000,
    user: '4RdRyRGHpMek4m9.root',
    password: 'JZaaDLqIEZiCla7I',
    database: 'tileshop', 
    ssl: {
        // Inga 'ca.pem' file ah direct ah read panrom
       
    }
};

const db = mysql.createPool(dbConfig).promise();

// --- DB CONNECTION TEST ---
// Server start aagum podhe DB connection ah test panrom
async function testDbConnection() {
    try {
        const connection = await db.getConnection();
        console.log('Successfully connected to TiDB Cloud!');
        connection.release();
    } catch (error) {
        console.error('!!! Failed to connect to TiDB Cloud !!!');
        console.error('Error:', error.sqlMessage || error.message);
        console.error('Please check your credentials and ensure ca.pem file is in the same directory.');
    }
}


// --- User API Routes ---
app.post('/api/auth/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) return res.status(400).json({ success: false, message: 'Please enter all fields' });
        const [existingUser] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (existingUser.length > 0) return res.status(409).json({ success: false, message: 'This email is already registered' });
        
        const hashedPassword = await bcrypt.hash(password, 10);
        await db.query('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)', [name, email, hashedPassword, 'customer']);
        res.status(201).json({ success: true, message: 'Registration successful! Please log in.' });
    } catch (error) {
        console.error('Registration error:', error);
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
        
        const isPasswordMatch = await bcrypt.compare(password, user.password);
        if (isPasswordMatch) {
            const userInfo = { id: user.id, name: user.name, email: user.email, role: user.role };
            res.status(200).json({ success: true, user: userInfo });
        } else {
            res.status(401).json({ success: false, message: 'Invalid email or password.' });
        }
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ success: false, message: 'An error occurred during login.' });
    }
});

// ... (matha API routes ellam adhe maari irukum, endha maathamum illa)
// --- Product API Routes ---
app.get('/api/products', async (req, res) => {
    try {
        const [products] = await db.query('SELECT * FROM products ORDER BY id DESC');
        res.status(200).json(products);
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error fetching products.' });
    }
});

// --- ORDER API ROUTES ---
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
            'INSERT INTO orders (user_id, customer_name, customer_email, customer_phone, customer_address, total_amount, payment_method) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [userId, customerInfo.name, customerInfo.email, customerInfo.phone, customerInfo.address, total, paymentMethod]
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
        
        const finalOrderDetails = {
            orderId: orderId, customerInfo, items, paymentMethod, total
        };

        res.status(201).json({ success: true, message: 'Order created successfully', orderDetails: finalOrderDetails });

    } catch (error) {
        if (connection) await connection.rollback();
        console.error('DATABASE TRANSACTION FAILED:', error); 
        res.status(500).json({ success: false, message: 'Failed to create order. Please check server logs.' });
    } finally {
        if (connection) connection.release();
    }
});

app.get('/api/admin/orders', async (req, res) => {
    try {
        const [orders] = await db.query(`
            SELECT id, customer_name, total_amount, status, DATE_FORMAT(order_date, '%Y-%m-%d %H:%i') as order_date 
            FROM orders 
            ORDER BY order_date DESC
        `);
        res.status(200).json(orders);
    } catch (error) {
        console.error('Error fetching orders for admin:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch orders.' });
    }
});

app.get('/api/orders/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const [items] = await db.query(`
            SELECT oi.quantity, oi.price, p.name 
            FROM order_items oi
            JOIN products p ON oi.product_id = p.id
            WHERE oi.order_id = ?
        `, [id]);

        if (items.length === 0) {
            return res.status(404).json({ success: false, message: 'No items found for this order.' });
        }
        res.status(200).json(items);
    } catch (error) {
        console.error('Error fetching order items:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch order items.' });
    }
});

app.get('/api/user/orders/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const [orders] = await db.query(`
            SELECT id, total_amount, status, DATE_FORMAT(order_date, '%Y-%m-%d') as order_date 
            FROM orders 
            WHERE user_id = ?
            ORDER BY order_date DESC
        `, [userId]);
        res.status(200).json(orders);
    } catch (error) {
        console.error(`Error fetching orders for user ${userId}:`, error);
        res.status(500).json({ success: false, message: 'Failed to fetch user orders.' });
    }
});

app.put('/api/orders/:id/cancel', async (req, res) => {
    try {
        const { id } = req.params;
        await db.query("UPDATE orders SET status = 'Cancelled' WHERE id = ?", [id]);
        res.status(200).json({ success: true, message: 'Order has been cancelled.' });
    } catch (error) {
        console.error(`Error cancelling order ${id}:`, error);
        res.status(500).json({ success: false, message: 'Failed to cancel the order.' });
    }
});

// --- Admin Management API Routes ---
app.get('/api/admin/users', async (req, res) => {
    try {
        const [users] = await db.query('SELECT id, name, email, role FROM users ORDER BY id DESC');
        res.status(200).json(users);
    } catch (error) {
        console.error('Error fetching users for admin:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch users.' });
    }
});

app.get('/api/admin/stats', async (req, res) => {
    try {
        const [[{ userCount }]] = await db.query('SELECT COUNT(*) as userCount FROM users');
        const [[{ productCount }]] = await db.query('SELECT COUNT(*) as productCount FROM products');
        const [[{ orderCount }]] = await db.query('SELECT COUNT(*) as orderCount FROM orders');
        res.json({ userCount, productCount, orderCount });
    } catch (error) {
        console.error('Error fetching admin stats:', error);
        res.status(500).json({ message: 'Failed to fetch stats' });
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


// HTML pages kaga oru catch-all route
app.get('/:page', (req, res) => {
    const filePath = path.join(__dirname, 'public', `${req.params.page}.html`);
    if (fs.existsSync(filePath)) {
        res.sendFile(filePath);
    } else {
        // Home page ku redirect aagum, page illana
        res.redirect('/home.html');
    }
});

// Root URL kaga
app.get('/', (req, res) => {
    res.redirect('/home.html');
});

// Server ah start panrom
app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
    testDbConnection(); // Server start aana odane DB connection ah test panrom
});

