const express = require("express");
const { readTable, writeTable, nextId } = require("../db");
const { requireAuth, requireAdmin } = require("../middleware/auth");

const router = express.Router();

// GET /api/products?category=Men&search=hoodie
router.get("/", (req, res) => {
  let products = readTable("products");
  const { category, search } = req.query;

  if (category && category !== "All") {
    products = products.filter((p) => p.category.toLowerCase() === category.toLowerCase());
  }
  if (search) {
    const q = search.toLowerCase();
    products = products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        (p.tags || []).some((t) => t.toLowerCase().includes(q))
    );
  }
  res.json({ products });
});

router.get("/:id", (req, res) => {
  const products = readTable("products");
  const product = products.find((p) => p.id === Number(req.params.id));
  if (!product) return res.status(404).json({ error: "Product not found." });
  res.json({ product });
});

// Admin: create product
router.post("/", requireAuth, requireAdmin, (req, res) => {
  const { name, description, price, mrp, category, sizes, colors, image, images, stock, tags } = req.body;
  if (!name || !price || !category) {
    return res.status(400).json({ error: "Name, price and category are required." });
  }
  const products = readTable("products");
  const imageList = images && images.length ? images : image ? [image] : [];
  const product = {
    id: nextId(products),
    name,
    description: description || "",
    price: Number(price),
    mrp: mrp ? Number(mrp) : Number(price),
    category,
    sizes: sizes || [],
    colors: colors || [],
    images: imageList,
    image: imageList[0] || "",
    stock: stock != null ? Number(stock) : 0,
    tags: tags || [],
    createdAt: new Date().toISOString(),
  };
  products.push(product);
  writeTable("products", products);
  res.status(201).json({ product });
});

// Admin: update product
router.put("/:id", requireAuth, requireAdmin, (req, res) => {
  const products = readTable("products");
  const idx = products.findIndex((p) => p.id === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ error: "Product not found." });

  const updates = { ...req.body };
  if (updates.images && updates.images.length) {
    updates.image = updates.images[0];
  }
  products[idx] = { ...products[idx], ...updates, id: products[idx].id };
  writeTable("products", products);
  res.json({ product: products[idx] });
});

// Admin: delete product
router.delete("/:id", requireAuth, requireAdmin, (req, res) => {
  let products = readTable("products");
  const exists = products.some((p) => p.id === Number(req.params.id));
  if (!exists) return res.status(404).json({ error: "Product not found." });

  products = products.filter((p) => p.id !== Number(req.params.id));
  writeTable("products", products);
  res.json({ success: true });
});

module.exports = router;
