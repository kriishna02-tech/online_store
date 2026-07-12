const express = require("express");
const { readTable } = require("../db");
const { requireAuth, requireAdmin } = require("../middleware/auth");

const router = express.Router();

const LOW_STOCK_THRESHOLD = 5;

router.get("/stats", requireAuth, requireAdmin, (req, res) => {
  const orders = readTable("orders");
  const products = readTable("products");

  const revenue = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + o.total, 0);

  const ordersByStatus = orders.reduce((acc, o) => {
    acc[o.status] = (acc[o.status] || 0) + 1;
    return acc;
  }, {});

  const lowStock = products
    .filter((p) => p.stock <= LOW_STOCK_THRESHOLD)
    .sort((a, b) => a.stock - b.stock)
    .map((p) => ({ id: p.id, name: p.name, stock: p.stock, image: p.image }));

  const recentOrders = [...orders]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  res.json({
    totalOrders: orders.length,
    totalRevenue: revenue,
    ordersByStatus,
    lowStock,
    totalProducts: products.length,
    recentOrders,
  });
});

module.exports = router;
