import * as SQLite from 'expo-sqlite';
import { Platform } from 'react-native';

const isMobile = Platform.OS === 'android' || Platform.OS === 'ios';
let db = null;

// Initialize the database connection for Mobile devices
if (isMobile) {
  try {
    db = SQLite.openDatabaseSync('MyShopDB.db');
  } catch (error) {
    console.error("SQLite is not supported in this environment:", error);
  }
}

/**
 * Creates all necessary tables and inserts default users.
 * This should be called at the start of the app (e.g., in App.js).
 */
export const setupDatabase = () => {
  if (!isMobile || !db) {
    console.log("Running on Web: SQLite setup skipped.");
    return;
  }

  try {
    // 1. Create Tables: Products, Sales, and Users
    db.execSync(`
      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT, 
        barcode TEXT UNIQUE, 
        name TEXT, 
        price REAL, 
        stock INTEGER
      );
      CREATE TABLE IF NOT EXISTS sales (
        id INTEGER PRIMARY KEY AUTOINCREMENT, 
        product_id INTEGER, 
        quantity INTEGER, 
        total_price REAL, 
        sale_date DATETIME DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE,
        password TEXT,
        role TEXT
      );
    `);

    // 2. Insert default users (admin and staff) if they don't exist
    db.runSync("INSERT OR IGNORE INTO users (username, password, role) VALUES ('admin', 'admin123', 'admin')");
    db.runSync("INSERT OR IGNORE INTO users (username, password, role) VALUES ('staff', 'staff123', 'staff')");

    console.log("Database initialized: Tables created and default users seeded.");
  } catch (error) {
    console.error("Database Setup Error:", error);
  }
};

// --- CRUD Functions ---

/**
 * Adds a new product to the local database.
 */
export const addProduct = (barcode, name, price, stock, callback) => {
  if (!db) return;
  try {
    const result = db.runSync(
      'INSERT INTO products (barcode, name, price, stock) VALUES (?, ?, ?, ?)',
      [barcode, name, price, stock]
    );
    if (callback) callback(result);
  } catch (error) {
    console.error("Insert Product Error:", error);
  }
};

/**
 * Fetches all products. Uses SQLite on mobile and LocalStorage on Web.
 */
export const getProducts = (callback) => {
  if (isMobile && db) {
    try {
      const allRows = db.getAllSync('SELECT * FROM products');
      callback(allRows);
    } catch (error) {
      console.error("Fetch Products Error:", error);
    }
  } else {
    const existingData = localStorage.getItem('products');
    callback(existingData ? JSON.parse(existingData) : []);
  }
};

/**
 * Records a sale and automatically updates the product stock.
 */
export const recordSale = (productId, quantity, totalPrice, callback) => {
  if (isMobile && db) {
    try {
      // Record the transaction
      db.runSync(
        'INSERT INTO sales (product_id, quantity, total_price) VALUES (?, ?, ?)',
        [productId, quantity, totalPrice]
      );
      // Deduct from stock
      db.runSync(
        'UPDATE products SET stock = stock - ? WHERE id = ?',
        [quantity, productId]
      );
      callback({ success: true });
    } catch (error) {
      console.error("Sale Recording Error:", error);
      callback({ success: false, error });
    }
  }
};

/**
 * Authenticates user from the local SQLite database.
 */
export const loginLocalUser = (username, password, callback) => {
  if (isMobile && db) {
    try {
      const user = db.getFirstSync(
        'SELECT * FROM users WHERE username = ? AND password = ?',
        [username, password]
      );
      callback(user);
    } catch (error) {
      console.error("Local Login Error:", error);
      callback(null);
    }
  }
};

/**
 * Fetches dashboard data: Today's revenue and count of low-stock items.
 */
export const getDashboardStats = (callback) => {
  if (isMobile && db) {
    try {
      const today = new Date().toISOString().split('T')[0];
      const salesQuery = db.getFirstSync(
        "SELECT SUM(total_price) as total FROM sales WHERE sale_date LIKE ?",
        [`${today}%`]
      );
      const stockQuery = db.getFirstSync(
        "SELECT COUNT(*) as count FROM products WHERE stock < 5"
      );
      callback({
        totalRevenue: salesQuery?.total || 0,
        lowStockCount: stockQuery?.count || 0
      });
    } catch (error) {
      console.error("Dashboard Stats Error:", error);
    }
  }
};

export default db;