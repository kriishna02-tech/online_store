const express = require("express");
const { readTable, writeTable } = require("../db");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

// GET /api/wishlist - full product objects the user has saved
router.get("/", requireAuth, (req, res) => {
  const wishlist = readTable("wishlist").filter((w) => w.userId === req.user.id);
  const products = readTable("products");
  const items = wishlist
    .map((w) => products.find((p) => p.id === w.productId))
    .filter(Boolean);
  res.json({ products: items });
});

// POST /api/wishlist/:productId - add
router.post("/:productId", requireAuth, (req, res) => {
  const productId = Number(req.params.productId);
  const products = readTable("products");
  if (!products.find((p) => p.id === productId)) {
    return res.status(404).json({ error: "Product not found." });
  }

  const wishlist = readTable("wishlist");
  const exists = wishlist.find((w) => w.userId === req.user.id && w.productId === productId);
  if (!exists) {
    wishlist.push({ userId: req.user.id, productId, createdAt: new Date().toISOString() });
    writeTable("wishlist", wishlist);
  }
  res.status(201).json({ success: true });
});

// DELETE /api/wishlist/:productId - remove
router.delete("/:productId", requireAuth, (req, res) => {
  const productId = Number(req.params.productId);
  let wishlist = readTable("wishlist");
  wishlist = wishlist.filter((w) => !(w.userId === req.user.id && w.productId === productId));
  writeTable("wishlist", wishlist);
  res.json({ success: true });
});

module.exports = router;
