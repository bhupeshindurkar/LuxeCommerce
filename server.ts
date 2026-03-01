import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import crypto from "crypto";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("ecommerce.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    price REAL NOT NULL,
    sale_price REAL,
    stock INTEGER DEFAULT 0,
    category_id INTEGER,
    image_url TEXT,
    is_featured INTEGER DEFAULT 0,
    FOREIGN KEY (category_id) REFERENCES categories (id)
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    customer_name TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    total_amount REAL NOT NULL,
    status TEXT DEFAULT 'pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id)
  );

  CREATE TABLE IF NOT EXISTS product_views (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    viewed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id),
    FOREIGN KEY (product_id) REFERENCES products (id)
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER,
    product_id INTEGER,
    quantity INTEGER,
    price REAL,
    FOREIGN KEY (order_id) REFERENCES orders (id),
    FOREIGN KEY (product_id) REFERENCES products (id)
  );

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    name TEXT,
    role TEXT DEFAULT 'user'
  );

  CREATE TABLE IF NOT EXISTS password_reset_tokens (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    token TEXT NOT NULL,
    expires_at DATETIME NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users (id)
  );

  CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products (id),
    FOREIGN KEY (user_id) REFERENCES users (id)
  );

  CREATE TABLE IF NOT EXISTS product_images (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL,
    image_url TEXT NOT NULL,
    is_primary INTEGER DEFAULT 0,
    FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS store_settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );
`);

// Seed default settings if empty
const settingsCount = db.prepare("SELECT COUNT(*) as count FROM store_settings").get() as { count: number };
if (settingsCount.count === 0) {
  const insertSetting = db.prepare("INSERT INTO store_settings (key, value) VALUES (?, ?)");
  insertSetting.run("store_name", "LuxeCommerce");
  insertSetting.run("store_email", "support@luxecommerce.com");
  insertSetting.run("currency", "USD");
  insertSetting.run("tax_rate", "0.1");
  insertSetting.run("shipping_fee", "15.00");
}

// Migration: Add role column if it doesn't exist
try {
  db.prepare("ALTER TABLE users ADD COLUMN role TEXT DEFAULT 'user'").run();
} catch (err) {}

// Migration: Add user_id to orders if it doesn't exist
try {
  db.prepare("ALTER TABLE orders ADD COLUMN user_id INTEGER").run();
} catch (err) {}

// Ensure admin user has admin role
db.prepare("UPDATE users SET role = 'admin' WHERE email = 'bhupeshindurkar6@gmail.com'").run();


// Seed initial categories if empty
const categoryCount = db.prepare("SELECT COUNT(*) as count FROM categories").get() as { count: number };
if (categoryCount.count === 0) {
  const insertCategory = db.prepare("INSERT INTO categories (name, slug) VALUES (?, ?)");
  insertCategory.run("Electronics", "electronics");
  insertCategory.run("Fashion", "fashion");
  insertCategory.run("Home & Living", "home-living");

  // Seed initial products
  const insertProduct = db.prepare(`
    INSERT INTO products (name, slug, description, price, stock, category_id, image_url, is_featured)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  
  insertProduct.run(
    "Midnight Chronograph", 
    "midnight-chronograph", 
    "A sleek, minimalist watch with a premium leather strap.", 
    199.99, 
    50, 
    1, 
    "https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&q=80&w=800", 
    1
  );
  insertProduct.run(
    "Urban Explorer Backpack", 
    "urban-explorer-backpack", 
    "Durable, water-resistant backpack for the modern commuter.", 
    89.99, 
    100, 
    2, 
    "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&q=80&w=800", 
    1
  );
  insertProduct.run(
    "Wireless Noise Cancelling Headphones", 
    "wireless-headphones", 
    "Premium audio experience with active noise cancellation.", 
    299.99, 
    30, 
    1, 
    "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=800", 
    1
  );
  insertProduct.run(
    "Minimalist Desk Lamp", 
    "minimalist-desk-lamp", 
    "Elegant lighting solution for your workspace.", 
    49.99, 
    75, 
    3, 
    "https://images.unsplash.com/photo-1534073828943-f801091bb18c?auto=format&fit=crop&q=80&w=800", 
    1
  );
}

// Seed default user
db.prepare("INSERT OR IGNORE INTO users (email, password, name, role) VALUES (?, ?, ?, ?)").run(
  "bhupeshindurkar6@gmail.com",
  "bhupesh123",
  "Bhupesh Indurkar",
  "admin"
);

// Update password if user exists but password changed
db.prepare("UPDATE users SET password = ? WHERE email = ?").run("bhupesh123", "bhupeshindurkar6@gmail.com");

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json({ limit: '10mb' }));

  // API Routes
  app.get("/api/products", (req, res) => {
    const products = db.prepare(`
      SELECT p.*, c.name as category_name,
      (SELECT json_group_array(image_url) FROM product_images WHERE product_id = p.id) as images
      FROM products p 
      LEFT JOIN categories c ON p.category_id = c.id
    `).all();
    res.json(products.map((p: any) => ({ ...p, images: JSON.parse(p.images) })));
  });

  app.get("/api/products/:slug", (req, res) => {
    const product = db.prepare(`
      SELECT p.*,
      (SELECT json_group_array(image_url) FROM product_images WHERE product_id = p.id) as images
      FROM products p 
      WHERE p.slug = ?
    `).get(req.params.slug) as any;
    if (!product) return res.status(404).json({ error: "Product not found" });
    res.json({ ...product, images: JSON.parse(product.images) });
  });

  app.post("/api/products", (req, res) => {
    const { name, slug, description, price, sale_price, stock, category_id, image_url, is_featured, images } = req.body;
    try {
      const transaction = db.transaction(() => {
        const info = db.prepare(`
          INSERT INTO products (name, slug, description, price, sale_price, stock, category_id, image_url, is_featured)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(name, slug, description, price, sale_price, stock, category_id, image_url, is_featured ? 1 : 0);
        
        const productId = info.lastInsertRowid;
        
        if (images && Array.isArray(images)) {
          const insertImage = db.prepare("INSERT INTO product_images (product_id, image_url) VALUES (?, ?)");
          for (const img of images) {
            insertImage.run(productId, img);
          }
        } else if (image_url) {
          db.prepare("INSERT INTO product_images (product_id, image_url, is_primary) VALUES (?, ?, 1)").run(productId, image_url);
        }
        
        return productId;
      });
      
      const id = transaction();
      res.json({ id });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  app.put("/api/products/:id", (req, res) => {
    const { name, slug, description, price, sale_price, stock, category_id, image_url, is_featured, images } = req.body;
    try {
      const transaction = db.transaction(() => {
        db.prepare(`
          UPDATE products 
          SET name = ?, slug = ?, description = ?, price = ?, sale_price = ?, stock = ?, category_id = ?, image_url = ?, is_featured = ?
          WHERE id = ?
        `).run(name, slug, description, price, sale_price, stock, category_id, image_url, is_featured ? 1 : 0, req.params.id);
        
        // Update images
        db.prepare("DELETE FROM product_images WHERE product_id = ?").run(req.params.id);
        if (images && Array.isArray(images)) {
          const insertImage = db.prepare("INSERT INTO product_images (product_id, image_url) VALUES (?, ?)");
          for (const img of images) {
            insertImage.run(req.params.id, img);
          }
        } else if (image_url) {
          db.prepare("INSERT INTO product_images (product_id, image_url, is_primary) VALUES (?, ?, 1)").run(req.params.id, image_url);
        }
      });
      
      transaction();
      res.json({ success: true });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  app.delete("/api/products/:id", (req, res) => {
    try {
      db.prepare("DELETE FROM products WHERE id = ?").run(req.params.id);
      res.json({ success: true });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  app.get("/api/categories", (req, res) => {
    const categories = db.prepare("SELECT * FROM categories").all();
    res.json(categories);
  });

  app.post("/api/categories", (req, res) => {
    const { name, slug } = req.body;
    try {
      const info = db.prepare("INSERT INTO categories (name, slug) VALUES (?, ?)").run(name, slug);
      res.json({ id: info.lastInsertRowid });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  app.put("/api/categories/:id", (req, res) => {
    const { name, slug } = req.body;
    try {
      db.prepare("UPDATE categories SET name = ?, slug = ? WHERE id = ?").run(name, slug, req.params.id);
      res.json({ success: true });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  app.delete("/api/categories/:id", (req, res) => {
    try {
      db.prepare("DELETE FROM categories WHERE id = ?").run(req.params.id);
      res.json({ success: true });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  app.get("/api/products/:id/reviews", (req, res) => {
    const reviews = db.prepare(`
      SELECT r.*, u.name as user_name 
      FROM reviews r 
      JOIN users u ON r.user_id = u.id 
      WHERE r.product_id = ? 
      ORDER BY r.created_at DESC
    `).all(req.params.id);
    res.json(reviews);
  });

  app.post("/api/reviews", (req, res) => {
    const { product_id, user_id, rating, comment } = req.body;
    try {
      const info = db.prepare(`
        INSERT INTO reviews (product_id, user_id, rating, comment) 
        VALUES (?, ?, ?, ?)
      `).run(product_id, user_id, rating, comment);
      res.json({ id: info.lastInsertRowid });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  app.get("/api/orders", (req, res) => {
    const orders = db.prepare("SELECT * FROM orders ORDER BY created_at DESC").all();
    res.json(orders);
  });

  app.post("/api/orders", (req, res) => {
    const { customer_name, customer_email, items, total_amount, user_id } = req.body;
    const insertOrder = db.prepare("INSERT INTO orders (customer_name, customer_email, total_amount, user_id) VALUES (?, ?, ?, ?)");
    const insertItem = db.prepare("INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)");

    const transaction = db.transaction(() => {
      const orderInfo = insertOrder.run(customer_name, customer_email, total_amount, user_id || null);
      const orderId = orderInfo.lastInsertRowid;
      for (const item of items) {
        insertItem.run(orderId, item.id, item.quantity, item.price);
      }
      return orderId;
    });

    try {
      const orderId = transaction();
      res.json({ id: orderId });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  app.get("/api/stats", (req, res) => {
    const totalSales = db.prepare("SELECT SUM(total_amount) as total FROM orders").get() as { total: number };
    const totalOrders = db.prepare("SELECT COUNT(*) as count FROM orders").get() as { count: number };
    const totalProducts = db.prepare("SELECT COUNT(*) as count FROM products").get() as { count: number };
    
    const salesByDay = db.prepare(`
      SELECT strftime('%Y-%m-%d', created_at) as date, SUM(total_amount) as amount
      FROM orders
      GROUP BY date
      ORDER BY date DESC
      LIMIT 7
    `).all();

    res.json({
      totalSales: totalSales.total || 0,
      totalOrders: totalOrders.count,
      totalProducts: totalProducts.count,
      salesByDay: salesByDay.reverse()
    });
  });

  app.get("/api/settings", (req, res) => {
    const settings = db.prepare("SELECT * FROM store_settings").all();
    const settingsObj = settings.reduce((acc: any, curr: any) => {
      acc[curr.key] = curr.value;
      return acc;
    }, {});
    res.json(settingsObj);
  });

  app.post("/api/products/:id/view", (req, res) => {
    const { user_id } = req.body;
    if (!user_id) return res.status(400).json({ error: "User ID required" });
    
    try {
      // Only keep last 10 views per user for performance
      db.prepare("INSERT INTO product_views (user_id, product_id) VALUES (?, ?)").run(user_id, req.params.id);
      res.json({ success: true });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  app.get("/api/users/:id/dashboard", (req, res) => {
    const userId = req.params.id;
    
    const orders = db.prepare(`
      SELECT o.*, 
             (SELECT json_group_array(json_object('name', p.name, 'quantity', oi.quantity, 'price', oi.price))
              FROM order_items oi 
              JOIN products p ON oi.product_id = p.id 
              WHERE oi.order_id = o.id) as items
      FROM orders o 
      WHERE o.user_id = ? 
      ORDER BY o.created_at DESC
    `).all(userId);

    const recentlyViewed = db.prepare(`
      SELECT p.*, MAX(pv.viewed_at) as last_viewed
      FROM product_views pv
      JOIN products p ON pv.product_id = p.id
      WHERE pv.user_id = ?
      GROUP BY p.id
      ORDER BY last_viewed DESC
      LIMIT 6
    `).all(userId);

    res.json({
      orders: orders.map((o: any) => ({ ...o, items: JSON.parse(o.items) })),
      recentlyViewed
    });
  });

  app.post("/api/settings", (req, res) => {
    const settings = req.body;
    const updateSetting = db.prepare("INSERT OR REPLACE INTO store_settings (key, value) VALUES (?, ?)");
    
    const transaction = db.transaction(() => {
      for (const [key, value] of Object.entries(settings)) {
        updateSetting.run(key, String(value));
      }
    });

    try {
      transaction();
      res.json({ success: true });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  // Auth Routes
  app.post("/api/auth/register", (req, res) => {
    const { email, password, name } = req.body;
    try {
      const info = db.prepare("INSERT INTO users (email, password, name) VALUES (?, ?, ?)").run(email, password, name);
      res.json({ id: info.lastInsertRowid });
    } catch (err: any) {
      res.status(400).json({ error: "Email already exists or invalid data" });
    }
  });

  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE email = ? AND password = ?").get(email, password) as any;
    
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    res.json({ 
      id: user.id, 
      email: user.email, 
      name: user.name,
      role: user.role,
      message: "Logged in successfully" 
    });
  });

  app.post("/api/auth/forgot-password", (req, res) => {
    const { email } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email) as any;
    
    if (!user) {
      // For security, don't reveal if user exists
      return res.json({ message: "If an account exists with this email, a reset link has been sent." });
    }

    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 3600000).toISOString(); // 1 hour

    db.prepare("INSERT INTO password_reset_tokens (user_id, token, expires_at) VALUES (?, ?, ?)").run(user.id, token, expiresAt);

    // In a real app, send email. Here we return the token for demo purposes.
    console.log(`Password reset token for ${email}: ${token}`);
    res.json({ 
      message: "If an account exists with this email, a reset link has been sent.",
      debug_token: token // ONLY FOR DEMO
    });
  });

  app.post("/api/auth/reset-password", (req, res) => {
    const { token, newPassword } = req.body;
    
    const resetRequest = db.prepare(`
      SELECT * FROM password_reset_tokens 
      WHERE token = ? AND expires_at > datetime('now')
    `).get(token) as any;

    if (!resetRequest) {
      return res.status(400).json({ error: "Invalid or expired token" });
    }

    db.prepare("UPDATE users SET password = ? WHERE id = ?").run(newPassword, resetRequest.user_id);
    db.prepare("DELETE FROM password_reset_tokens WHERE id = ?").run(resetRequest.id);

    res.json({ message: "Password updated successfully" });
  });

  app.post("/api/auth/change-password", (req, res) => {
    const { userId, currentPassword, newPassword } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE id = ?").get(userId) as any;

    if (!user || user.password !== currentPassword) {
      return res.status(401).json({ error: "Invalid current password" });
    }

    db.prepare("UPDATE users SET password = ? WHERE id = ?").run(newPassword, userId);
    res.json({ message: "Password updated successfully" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
