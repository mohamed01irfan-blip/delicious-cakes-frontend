const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

/* =========================
   PRODUCTS (ONLINE IMAGES ONLY)
========================= */
let products = [
  {
    _id: "1",
    name: "Black Forest Cake",
    price: 500,
    category: "chocolate",
    image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587"
  },
  {
    _id: "2",
    name: "Red Velvet Cake",
    price: 600,
    category: "premium",
    image: "https://images.unsplash.com/photo-1614707267537-b85aaf00c4b7"
  }
];

/* =========================
   ORDERS STORAGE (TEMP DB)
========================= */
let orders = [];

/* =========================
   PRODUCT ROUTES
========================= */

// Get all cakes (Frontend & Admin)
app.get("/api/products", (req, res) => {
  res.json(products);
});

// Admin add new cake (ONLINE IMAGE REQUIRED)
app.post("/api/products", (req, res) => {
  const { name, price, category, image } = req.body;

  if (!name || !price || !image) {
    return res.status(400).json({ 
      message: "Name, Price and ONLINE Image URL are required" 
    });
  }

  // 🚫 Block offline image paths
  if (!image.startsWith("http")) {
    return res.status(400).json({
      message: "Only online image URLs (https://...) are allowed"
    });
  }

  const newProduct = {
    _id: Date.now().toString(),
    name,
    price,
    category: category || "general",
    image // only online image saved
  };

  products.push(newProduct);
  res.json({ message: "Cake added successfully", product: newProduct });
});

// Delete cake (Admin)
app.delete("/api/products/:id", (req, res) => {
  products = products.filter(p => p._id !== req.params.id);
  res.json({ message: "Cake deleted successfully" });
});

/* =========================
   ORDER ROUTES (FIXED FOR ADMIN PANEL)
========================= */

// Place Order (Customer)  ✅ matches your script.js
app.post("/api/orders", (req, res) => {
  const { name, phone, email, location, cakeType, cakeKg, advanceAmount } = req.body;

  if (!name || !phone || !cakeType) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  const newOrder = {
    _id: Date.now().toString(),
    name,
    phone,
    email,
    location,
    cakeType,
    cakeKg,
    advanceAmount,
    orderStatus: "Pending",
    createdAt: new Date()
  };

  orders.push(newOrder);
  res.json({ message: "Order placed successfully", order: newOrder });
});

// 🔥 Get all orders (Admin Dashboard)
app.get("/api/orders", (req, res) => {
  res.json(orders);
});

// Update Order Status (Admin)
app.put("/api/orders/:id", (req, res) => {
  const { orderStatus } = req.body;

  const order = orders.find(o => o._id === req.params.id);

  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }

  order.orderStatus = orderStatus || order.orderStatus;
  res.json({ message: "Order updated successfully", order });
});

// Delete Order (Admin)
app.delete("/api/orders/:id", (req, res) => {
  orders = orders.filter(o => o._id !== req.params.id);
  res.json({ message: "Order deleted successfully" });
});

/* =========================
   TEST ROUTE
========================= */
app.get("/", (req, res) => {
  res.send("Backend is running successfully 🚀 (Online Images Enabled)");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});