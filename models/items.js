const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Item = sequelize.define('Item', {
    item_name: { type: DataTypes.STRING, allowNull: false },
    category: { type: DataTypes.STRING },
    price: { type: DataTypes.INTEGER, defaultValue: 0 },
    stock_qty: { type: DataTypes.INTEGER, defaultValue: 0 },
    min_stock: { type: DataTypes.INTEGER, defaultValue: 0 },
    storage_location: { type: DataTypes.STRING },
    is_active: { type: DataTypes.INTEGER, defaultValue: 1 }, // Menggunakan INTEGER (1) sesuai database
    created_by: { type: DataTypes.STRING },
    // Tambahkan definisi kolom ini agar Sequelize mengenali kolom yang sudah ada
    create_at: { 
        type: DataTypes.DATE,
        field: 'create_at' 
    },
    updated_at: { 
        type: DataTypes.DATE,
        field: 'updated_at' 
    },
    updated_by: { 
    type: DataTypes.STRING,
    allowNull: true 
    }
}, { 
    tableName: 'items', 
    timestamps: true,          // AKTIFKAN agar otomatis mencatat waktu
    createdAt: 'create_at',    // Petakan ke kolom create_at
    updatedAt: 'updated_at'    // Petakan ke kolom updated_at
});

module.exports = Item;