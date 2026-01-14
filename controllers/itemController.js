const { Op } = require('sequelize');
const Item = require('../models/items');

// 1. Menampilkan Semua Barang + Fitur Pencarian
exports.getAllItems = async (req, res) => {
    try {
        const { search } = req.query; 
        let condition = { is_active: 1 };

        // Logika Pencarian berdasarkan Nama Barang
        if (search) {
            condition.item_name = { [Op.like]: `%${search}%` };
        }

        const items = await Item.findAll({ 
            where: condition,
            order: [['create_at', 'DESC']] // Barang terbaru muncul paling atas
        });

        // Pastikan searchQuery selalu dikirim agar EJS tidak error
        res.render('dashboard', { 
            items, 
            user: req.user, 
            searchQuery: search || '' 
        });
    } catch (error) {
        res.status(500).send("Gagal memuat data: " + error.message);
    }
};

// 2. Menambah Barang Baru (Hanya Manager)
exports.addItem = async (req, res) => {
    try {
        const { item_name, category, price, stock_qty, min_stock, storage_location } = req.body;
        
        await Item.create({
            item_name,
            category,
            price: price || 0,
            stock_qty: stock_qty || 0,
            min_stock: min_stock || 0,
            storage_location,
            is_active: 1,
            created_by: req.user.username // Diambil dari data login JWT
        });
        
        res.redirect('/'); 
    } catch (error) {
        res.status(500).send("Gagal menambah barang: " + error.message);
    }
};

// 3. Update Stok (Tombol + dan -)
exports.updateStock = async (req, res) => {
    try {
        const { id } = req.params;
        const { action } = req.body; 
        
        const item = await Item.findByPk(id);
        if (!item) return res.status(404).send("Barang tidak ditemukan");

        let newQty = item.stock_qty;
        if (action === 'add') {
            newQty += 1;
        } else if (action === 'sub' && newQty > 0) {
            newQty -= 1;
        }

        // --- BAGIAN PENTING ---
        // Kita tambahkan 'updated_by' agar mencatat siapa yang melakukan klik
        await Item.update({ 
            stock_qty: newQty,
            updated_by: req.user.username // Diambil dari data user yang sedang login
        }, { where: { id: id } });

        res.redirect('/');
    } catch (error) {
        res.status(500).send("Gagal update stok: " + error.message);
    }
};

// 4. Hapus Barang (Soft Delete)
exports.softDelete = async (req, res) => {
    try {
        const { id } = req.params;
        // Tidak menghapus baris, hanya mengubah status menjadi tidak aktif
        await Item.update(
            { is_active: 0 }, 
            { where: { id: id } }
        );
        res.redirect('/');
    } catch (error) {
        res.status(500).send("Gagal menghapus: " + error.message);
    }
};

exports.updateItem = async (req, res) => {
    try {
        const { id } = req.params;
        const { item_name, min_stock, storage_location, stock_qty } = req.body;

        await Item.update({
            item_name,
            min_stock,
            storage_location,
            stock_qty, // Manager bisa edit angka stok secara manual di sini
            updated_by: req.user.username
        }, { where: { id: id } });

        res.redirect('/');
    } catch (error) {
        res.status(500).send("Gagal update data: " + error.message);
    }
};