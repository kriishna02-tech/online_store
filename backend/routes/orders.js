const express = require("express");
const { readTable, writeTable, nextId } = require("../db");
const { requireAuth, requireAdmin } = require("../middleware/auth");

const router = express.Router();

const VALID_STATUSES = ["placed", "confirmed", "shipped", "delivered", "cancelled"];

// Customer: place an order
router.post("/", requireAuth, (req, res) => {
  const { items, address, phone, paymentMethod } = req.body;

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: "Order must include at least one item." });
  }
  if (!address || !phone) {
    return res.status(400).json({ error: "Delivery address and phone are required." });
  }

  const products = readTable("products");
  let total = 0;
  const orderItems = [];

  for (const item of items) {
    const product = products.find((p) => p.id === Number(item.productId));
    if (!product) return res.status(400).json({ error: `Product ${item.productId} not found.` });
    if (product.stock < item.quantity) {
      return res.status(400).json({ error: `Not enough stock for "${product.name}".` });
    }
    total += product.price * item.quantity;
    orderItems.push({
      productId: product.id,
      name: product.name,
      image: product.image,
      price: product.price,
      size: item.size || null,
      color: item.color || null,
      quantity: item.quantity,
    });
  }

  // decrement stock
  for (const item of orderItems) {
    const p = products.find((pp) => pp.id === item.productId);
    p.stock -= item.quantity;
  }
  writeTable("products", products);

  const orders = readTable("orders");
  const order = {
    id: nextId(orders),
    userId: req.user.id,
    customerName: req.user.name,
    items: orderItems,
    total,
    address,
    phone,
    paymentMethod: paymentMethod || "COD",
    status: "placed",
    createdAt: new Date().toISOString(),
  };
  orders.push(order);
  writeTable("orders", orders);

  res.status(201).json({ order });
});

// Customer: my orders
router.get("/my", requireAuth, (req, res) => {
  const orders = readTable("orders").filter((o) => o.userId === req.user.id);
  orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({ orders });
});

// Admin: all orders
router.get("/", requireAuth, requireAdmin, (req, res) => {
  const orders = readTable("orders");
  orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({ orders });
});

// Admin: update order status
router.put("/:id/status", requireAuth, requireAdmin, (req, res) => {
  const { status } = req.body;
  if (!VALID_STATUSES.includes(status)) {
    return res.status(400).json({ error: `Status must be one of: ${VALID_STATUSES.join(", ")}` });
  }
  const orders = readTable("orders");
  const idx = orders.findIndex((o) => o.id === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ error: "Order not found." });

  orders[idx].status = status;
  orders[idx].updatedAt = new Date().toISOString();
  writeTable("orders", orders);
  res.json({ order: orders[idx] });
});

module.exports = router;
