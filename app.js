const express = require('express');
const cookieParser = require('cookie-parser');
const jwt = require('jsonwebtoken');
const sequelize = require('./config/database'); // Untuk Sequelize
const mysql = require('mysql2'); // TAMBAHKAN INI agar 'db' bisa didefinisikan
const User = require('./models/user');
const itemController = require('./controllers/itemController');
const { verifyToken, isManager } = require('./middleware/auth');

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.set('view engine', 'ejs');

// --- DEFINISI 'db' AGAR TIDAK ERROR (Sesuaikan dengan kredensial database Anda) ---
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'inventory_db' // Ganti dengan nama database Anda
});

db.connect((err) => {
    if (err) console.error('Gagal koneksi MySQL (db):', err);
    else console.log('✅ Variabel "db" siap digunakan!');
});

// --- ROUTES LOGIN ---
app.get('/login', (req, res) => res.render('login'));
app.post('/login', async (req, res) => {
    const { username, password } = req.body;
    const user = await User.findOne({ where: { username, password }, raw: true });
    if (!user) return res.send("User/Password Salah! <a href='/login'>Kembali</a>");
    
    const token = jwt.sign({ username: user.username, role: user.role }, 'RAHASIA_NEGARA');
    res.cookie('token', token);
    res.redirect('/');
});
app.get('/logout', (req, res) => { res.clearCookie('token'); res.redirect('/login'); });

// --- ROUTES DASHBOARD ---
app.get('/', verifyToken, itemController.getAllItems);
app.post('/add-item', verifyToken, isManager, itemController.addItem);
app.post('/delete-item/:id', verifyToken, isManager, itemController.softDelete);
app.post('/update-stock/:id', verifyToken, itemController.updateStock);

// --- ROUTES ARSIP & DISCONTINUE (Menggunakan variabel db sesuai soal) ---

app.post('/discontinue-item/:id', verifyToken, isManager, (req, res) => {
    const query = "UPDATE items SET is_active = 0 WHERE id = ?";
    db.query(query, [req.params.id], (err) => {
        if (err) throw err;
        res.redirect('/');
    });
});

app.get('/archive', verifyToken, (req, res) => {
    const query = "SELECT * FROM items WHERE is_active = 0";
    db.query(query, (err, results) => {
        if (err) throw err;
        // Gunakan req.user (karena pakai JWT verifyToken)
        res.render('archive', { items: results, user: req.user });
    });
});

app.post('/activate-item/:id', verifyToken, isManager, (req, res) => {
    const query = "UPDATE items SET is_active = 1 WHERE id = ?";
    db.query(query, [req.params.id], (err) => {
        if (err) throw err;
        res.redirect('/archive');
    });
});

// --- SERVER & SYNC ---
sequelize.sync().then(() => {
    app.listen(3000, () => console.log("🚀 Server Ready: http://localhost:3000"));
});