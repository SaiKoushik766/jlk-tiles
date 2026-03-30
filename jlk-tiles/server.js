const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const Database = require('better-sqlite3');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// Database setup
const db = new Database('jlk_tiles.db', { verbose: console.log });

// Initialize tables
db.exec(`
    CREATE TABLE IF NOT EXISTS contacts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        phone TEXT NOT NULL,
        email TEXT NOT NULL,
        subject TEXT NOT NULL,
        message TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS enquiries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        product TEXT NOT NULL,
        name TEXT NOT NULL,
        phone TEXT NOT NULL,
        email TEXT,
        quantity TEXT,
        message TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS service_requests (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        service_type TEXT NOT NULL,
        name TEXT NOT NULL,
        phone TEXT NOT NULL,
        email TEXT,
        preferred_date TEXT,
        description TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
`);

// API Routes
app.post('/api/contact', (req, res) => {
    const { name, phone, email, subject, message } = req.body;
    try {
        const stmt = db.prepare('INSERT INTO contacts (name, phone, email, subject, message) VALUES (?, ?, ?, ?, ?)');
        stmt.run(name, phone, email, subject, message);
        res.status(200).json({ success: true, message: 'Contact form submitted successfully!' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

app.post('/api/enquiry', (req, res) => {
    const { product, name, phone, email, quantity, message } = req.body;
    try {
        const stmt = db.prepare('INSERT INTO enquiries (product, name, phone, email, quantity, message) VALUES (?, ?, ?, ?, ?, ?)');
        stmt.run(product, name, phone, email, quantity, message);
        res.status(200).json({ success: true, message: 'Enquiry submitted successfully!' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

app.post('/api/service-request', (req, res) => {
    const { service_type, name, phone, email, preferred_date, description } = req.body;
    try {
        const stmt = db.prepare('INSERT INTO service_requests (service_type, name, phone, email, preferred_date, description) VALUES (?, ?, ?, ?, ?, ?)');
        stmt.run(service_type, name, phone, email, preferred_date, description);
        res.status(200).json({ success: true, message: 'Service request submitted successfully!' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Admin API Routes
const authenticate = (req, res, next) => {
    const token = req.query.token;
    if (token === 'jlktiles2025') {
        next();
    } else {
        res.status(401).json({ success: false, message: 'Unauthorized' });
    }
};

app.get('/api/admin/contacts', authenticate, (req, res) => {
    const contacts = db.prepare('SELECT * FROM contacts ORDER BY created_at DESC').all();
    res.json(contacts);
});

app.get('/api/admin/enquiries', authenticate, (req, res) => {
    const enquiries = db.prepare('SELECT * FROM enquiries ORDER BY created_at DESC').all();
    res.json(enquiries);
});

app.get('/api/admin/service-requests', authenticate, (req, res) => {
    const serviceRequests = db.prepare('SELECT * FROM service_requests ORDER BY created_at DESC').all();
    res.json(serviceRequests);
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
