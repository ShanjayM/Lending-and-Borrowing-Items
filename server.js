const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcrypt');
const config = require('./config');

const app = express();
const PORT = config.server.port;

// Admin user ID (we'll use ID 1 for admin)
const ADMIN_USER_ID = 1;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files from root directory (HTML, CSS, JS files)
app.use((req, res, next) => {
    if (req.path.startsWith('/api/')) {
        return next();
    }
    if (req.path.startsWith('/uploads/')) {
        return next();
    }
    next();
});

app.use(express.static(__dirname, {
    extensions: ['html', 'css', 'js'],
    index: 'index.html'
}));

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = path.join(__dirname, 'uploads');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Only image files are allowed'));
        }
    }
});

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// MySQL Connection Pool
const db = mysql.createPool({
    host: config.database.host,
    user: config.database.user,
    password: config.database.password,
    database: config.database.database,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Test database connection
db.getConnection((err, connection) => {
    if (err) {
        console.error('Database connection error:', err);
        console.error('Please make sure:');
        console.error('1. MySQL server is running');
        console.error('2. Database "item_sharing_db" exists');
        console.error('3. Database credentials in config.js are correct');
        process.exit(1);
    }
    console.log('Connected to MySQL database');
    connection.release();
});

// Helper function to create admin user if doesn't exist
async function ensureAdminExists() {
    try {
        const [admins] = await db.promise().query(
            'SELECT id FROM users WHERE id = ?',
            [ADMIN_USER_ID]
        );

        if (admins.length === 0) {
            const hashedPassword = await bcrypt.hash('admin1234', 10);
            await db.promise().query(
                'INSERT INTO users (id, name, email, password, phone, status) VALUES (?, ?, ?, ?, ?, ?)',
                [ADMIN_USER_ID, 'System Admin', 'admin@system.com', hashedPassword, '0000000000', 'approved']
            );
            console.log('✅ Admin user created with ID:', ADMIN_USER_ID);
        } else {
            console.log('✅ Admin user already exists');
        }
    } catch (error) {
        console.log('⚠️  Admin user check:', error.message);
    }
}

ensureAdminExists();

// Helper function to send notification to both user and admin
async function sendNotificationToUserAndAdmin(userId, type, message, relatedId = null) {
    try {
        await db.promise().query(
            'INSERT INTO notifications (user_id, type, message, related_id) VALUES (?, ?, ?, ?)',
            [userId, type, message, relatedId]
        );
        console.log(`✅ Notification sent to user ${userId}: ${message}`);

        if (userId !== ADMIN_USER_ID) {
            await db.promise().query(
                'INSERT INTO notifications (user_id, type, message, related_id) VALUES (?, ?, ?, ?)',
                [ADMIN_USER_ID, type, `[ADMIN COPY] ${message}`, relatedId]
            );
            console.log(`✅ Notification sent to admin: ${message}`);
        }
    } catch (error) {
        console.error('❌ Error sending notification:', error);
    }
}

// User Signup
app.post('/api/users/signup', async (req, res) => {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password || !phone) {
        return res.status(400).json({ message: 'All fields are required' });
    }

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();

    if (!trimmedName || !trimmedEmail || !trimmedPhone || !password) {
        return res.status(400).json({ message: 'All fields must be filled' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
        return res.status(400).json({ message: 'Please provide a valid email address' });
    }

    const phoneRegex = /^[\d\s\-\+\(\)]+$/;
    if (!phoneRegex.test(trimmedPhone) || trimmedPhone.replace(/\D/g, '').length < 10) {
        return res.status(400).json({ message: 'Please provide a valid phone number' });
    }

    if (password.length < 6) {
        return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }

    try {
        const [existingUsers] = await db.promise().query(
            'SELECT * FROM users WHERE email = ?',
            [trimmedEmail]
        );

        if (existingUsers.length > 0) {
            return res.status(400).json({ message: 'User already exists with this email' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        
        const [result] = await db.promise().query(
            'INSERT INTO users (name, email, password, phone, status) VALUES (?, ?, ?, ?, ?)',
            [trimmedName, trimmedEmail, hashedPassword, trimmedPhone, 'pending']
        );

        console.log(`New user created: ${trimmedName} (ID: ${result.insertId})`);

        const adminMessage = `New user registration: ${trimmedName} (${trimmedEmail}) is waiting for approval.`;
        await db.promise().query(
            'INSERT INTO notifications (user_id, type, message, related_id) VALUES (?, ?, ?, ?)',
            [ADMIN_USER_ID, 'new_user', adminMessage, result.insertId]
        );

        res.json({ 
            message: 'Registration successful! Please wait for admin approval.',
            userId: result.insertId,
            name: trimmedName,
            email: trimmedEmail,
            status: 'pending',
            success: true
        });
    } catch (error) {
        console.error('Signup error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// User Login
app.post('/api/users/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required' });
    }

    try {
        const [users] = await db.promise().query(
            'SELECT * FROM users WHERE email = ?',
            [email]
        );

        if (users.length === 0) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const user = users[0];
        const isValidPassword = await bcrypt.compare(password, user.password);

        if (!isValidPassword) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        if (user.status === 'pending') {
            return res.status(403).json({ message: 'Your account is pending approval' });
        }

        if (user.status === 'rejected') {
            return res.status(403).json({ message: 'Your account has been rejected' });
        }

        res.json({
            message: 'Login successful',
            userId: user.id,
            name: user.name,
            email: user.email,
            success: true,
            status: user.status
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get user profile
app.get('/api/users/profile/:userId', async (req, res) => {
    const { userId } = req.params;
    try {
        const [users] = await db.promise().query(
            'SELECT id, name, email, phone, status, created_at FROM users WHERE id = ?',
            [userId]
        );

        if (users.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json({ user: users[0] });
    } catch (error) {
        console.error('Get user profile error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get all items
app.get('/api/items', async (req, res) => {
    try {
        const [items] = await db.promise().query(
            `SELECT i.*, u.name as owner_name 
             FROM items i 
             JOIN users u ON i.owner_id = u.id 
             ORDER BY i.created_at DESC`
        );

        const itemsWithUrls = items.map(item => ({
            ...item,
            image_url: item.image_path ? `/uploads/${path.basename(item.image_path)}` : null,
            lender_name: item.lender_name || item.owner_name || '',
            lender_phone: item.lender_phone || '',
            latitude: item.latitude || null,
            longitude: item.longitude || null
        }));

        res.json({ items: itemsWithUrls });
    } catch (error) {
        console.error('Get items error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Add new item
app.post('/api/items', upload.single('itemImage'), async (req, res) => {
    const { productName, address, description, category, pricePerDay, userId, lenderName, lenderPhone, latitude, longitude } = req.body;

    if (!productName || !address || !description || !category || !userId || !lenderName || !lenderPhone) {
        return res.status(400).json({ message: 'All required fields must be provided' });
    }

    if (!req.file) {
        return res.status(400).json({ message: 'Item image is required' });
    }

    if (!latitude || !longitude) {
        return res.status(400).json({ message: 'Please select the item location on the map' });
    }

    try {
        const imagePath = req.file.path;
        const price = pricePerDay ? parseFloat(pricePerDay) : 0;
        const lat = parseFloat(latitude);
        const lng = parseFloat(longitude);

        const [result] = await db.promise().query(
            `INSERT INTO items (product_name, address, description, category, image_path, price_per_day, owner_id, lender_name, lender_phone, latitude, longitude) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [productName, address, description, category, imagePath, price, userId, lenderName, lenderPhone, lat, lng]
        );

        const message = `New item added: ${productName} by ${lenderName} in ${category} category.`;
        await sendNotificationToUserAndAdmin(userId, 'item_added', message, result.insertId);

        res.json({
            message: 'Item added successfully',
            itemId: result.insertId
        });
    } catch (error) {
        console.error('Add item error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Request item
app.post('/api/items/request', async (req, res) => {
    const { itemId, userId } = req.body;

    if (!itemId || !userId) {
        return res.status(400).json({ message: 'Item ID and User ID are required' });
    }

    try {
        const [items] = await db.promise().query(
            'SELECT id, owner_id, product_name FROM items WHERE id = ?',
            [itemId]
        );

        if (items.length === 0) {
            return res.status(404).json({ message: 'Item not found' });
        }

        const item = items[0];

        if (item.owner_id === parseInt(userId)) {
            return res.status(400).json({ message: 'You cannot request your own item' });
        }

        const [existingRequests] = await db.promise().query(
            'SELECT * FROM requests WHERE item_id = ? AND requester_id = ? AND status = "pending"',
            [itemId, userId]
        );

        if (existingRequests.length > 0) {
            return res.status(400).json({ message: 'You have already requested this item' });
        }

        const [requester] = await db.promise().query(
            'SELECT name, email, phone FROM users WHERE id = ?',
            [userId]
        );

        if (requester.length === 0) {
            return res.status(404).json({ message: 'Requester not found' });
        }

        await db.promise().query(
            'INSERT INTO requests (item_id, requester_id, owner_id, status) VALUES (?, ?, ?, ?)',
            [itemId, userId, item.owner_id, 'pending']
        );

        const lenderMessage = `${requester[0].name} (${requester[0].email}, ${requester[0].phone}) has requested to borrow your item: ${item.product_name}`;
        await sendNotificationToUserAndAdmin(item.owner_id, 'lending_request', lenderMessage, itemId);

        const borrowerMessage = `Your request for "${item.product_name}" has been sent to the lender. Waiting for approval.`;
        await sendNotificationToUserAndAdmin(userId, 'borrow_request_sent', borrowerMessage, itemId);

        res.json({ 
            message: 'Request sent successfully!',
            lenderId: item.owner_id
        });
    } catch (error) {
        console.error('Request item error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Admin Login
app.post('/api/admin/login', async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: 'Username and password are required' });
    }

    if (username === 'admin' && password === '1234') {
        res.json({
            message: 'Admin login successful',
            success: true,
            username: 'admin',
            userId: ADMIN_USER_ID
        });
    } else {
        res.status(401).json({ message: 'Invalid username or password' });
    }
});

// Get pending users
app.get('/api/admin/pending-users', async (req, res) => {
    try {
        const [users] = await db.promise().query(
            'SELECT id, name, email, phone, status, created_at FROM users WHERE status = ? ORDER BY created_at DESC',
            ['pending']
        );
        res.json({ users });
    } catch (error) {
        console.error('Get pending users error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Approve user
app.post('/api/admin/approve-user', async (req, res) => {
    const { userId } = req.body;
    if (!userId) {
        return res.status(400).json({ message: 'User ID is required' });
    }

    try {
        await db.promise().query(
            'UPDATE users SET status = ? WHERE id = ?',
            ['approved', userId]
        );

        const message = `Your account has been approved! You can now login and start lending/borrowing items.`;
        await sendNotificationToUserAndAdmin(userId, 'account_approved', message);

        res.json({ message: 'User approved successfully' });
    } catch (error) {
        console.error('Approve user error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Reject user
app.post('/api/admin/reject-user', async (req, res) => {
    const { userId } = req.body;
    if (!userId) {
        return res.status(400).json({ message: 'User ID is required' });
    }

    try {
        await db.promise().query(
            'UPDATE users SET status = ? WHERE id = ?',
            ['rejected', userId]
        );

        const message = `Your account registration has been rejected. Please contact admin.`;
        await sendNotificationToUserAndAdmin(userId, 'account_rejected', message);

        res.json({ message: 'User rejected successfully' });
    } catch (error) {
        console.error('Reject user error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get notifications
app.get('/api/notifications/:userId', async (req, res) => {
    const { userId } = req.params;
    try {
        const [notifications] = await db.promise().query(
            'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50',
            [userId]
        );
        res.json({ notifications });
    } catch (error) {
        console.error('Get notifications error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Mark notification as read
app.post('/api/notifications/:notificationId/read', async (req, res) => {
    const { notificationId } = req.params;
    try {
        await db.promise().query(
            'UPDATE notifications SET is_read = TRUE WHERE id = ?',
            [notificationId]
        );
        res.json({ message: 'Notification marked as read' });
    } catch (error) {
        console.error('Mark notification read error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// HTML Routes
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.get('/index.html', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.get('/user-login.html', (req, res) => res.sendFile(path.join(__dirname, 'user-login.html')));
app.get('/user-signup.html', (req, res) => res.sendFile(path.join(__dirname, 'user-signup.html')));
app.get('/user-dashboard.html', (req, res) => res.sendFile(path.join(__dirname, 'user-dashboard.html')));
app.get('/browse-items.html', (req, res) => res.sendFile(path.join(__dirname, 'browse-items.html')));
app.get('/lend-items.html', (req, res) => res.sendFile(path.join(__dirname, 'lend-items.html')));
app.get('/admin-panel.html', (req, res) => res.sendFile(path.join(__dirname, 'admin-panel.html')));
app.get('/admin-login.html', (req, res) => res.sendFile(path.join(__dirname, 'admin-login.html')));
app.get('/lender-page.html', (req, res) => res.sendFile(path.join(__dirname, 'lender-page.html')));
app.get('/borrower-page.html', (req, res) => res.sendFile(path.join(__dirname, 'borrower-page.html')));
app.get('/notifications-page.html', (req, res) => res.sendFile(path.join(__dirname, 'notifications-page.html')));
app.get('/user-profile.html', (req, res) => res.sendFile(path.join(__dirname, 'user-profile.html')));

// Error handling
app.use((err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({ message: 'File size too large. Maximum 5MB allowed.' });
        }
        return res.status(400).json({ message: err.message });
    }
    console.error('Error:', err);
    res.status(500).json({ message: 'Internal server error' });
});

app.use('/api/*', (req, res) => {
    res.status(404).json({ message: 'API route not found' });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Open http://localhost:3000 in your browser`);
});