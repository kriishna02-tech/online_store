const bcrypt = require("bcryptjs");
const { readTable, writeTable, nextId } = require("./db");

function seedProducts() {
  const existing = readTable("products");
  if (existing.length > 0) {
    console.log(`Products already seeded (${existing.length} items). Skipping.`);
    return;
  }

  const products = [
    {
      category: "Men",
      name: "Oversized Cotton Tee - Charcoal",
      description: "Heavyweight 240 GSM cotton tee with a relaxed drop-shoulder fit. Garment-dyed for a soft, lived-in feel.",
      price: 899,
      mrp: 1299,
      sizes: ["S", "M", "L", "XL", "XXL"],
      colors: ["Charcoal"],
      image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600",
      stock: 50,
      tags: ["tshirt", "bestseller"],
    },
    {
      category: "Men",
      name: "Washed Denim Jacket",
      description: "Classic trucker silhouette in stonewashed rigid denim with contrast stitching.",
      price: 2499,
      mrp: 3499,
      sizes: ["S", "M", "L", "XL"],
      colors: ["Blue"],
      image: "https://images.unsplash.com/photo-1551537482-f2075a1d41f2?w=600",
      stock: 30,
      tags: ["jacket", "new"],
    },
    {
      category: "Men",
      name: "Slim Fit Chinos - Olive",
      description: "Stretch-cotton chinos tailored for a clean, slim silhouette. Everyday versatile fit.",
      price: 1399,
      mrp: 1899,
      sizes: ["30", "32", "34", "36"],
      colors: ["Olive", "Beige"],
      image: "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=600",
      stock: 40,
      tags: ["pants"],
    },
    {
      category: "Women",
      name: "Ribbed Knit Crop Top",
      description: "Soft ribbed fabric with a flattering crop length. Pairs well with high-waist bottoms.",
      price: 799,
      mrp: 1099,
      sizes: ["XS", "S", "M", "L"],
      colors: ["Black", "White"],
      image: "https://images.unsplash.com/photo-1551048632-6a5d3a677e0b?w=600",
      stock: 45,
      tags: ["top", "bestseller"],
    },
    {
      category: "Women",
      name: "High-Rise Wide Leg Jeans",
      description: "Vintage-inspired high-rise jeans with a fluid wide leg and clean ankle break.",
      price: 1999,
      mrp: 2799,
      sizes: ["26", "28", "30", "32"],
      colors: ["Indigo"],
      image: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=600",
      stock: 35,
      tags: ["jeans", "new"],
    },
    {
      category: "Women",
      name: "Satin Slip Dress",
      description: "Bias-cut satin slip dress with adjustable straps, finished with a cowl neckline.",
      price: 1799,
      mrp: 2499,
      sizes: ["XS", "S", "M", "L"],
      colors: ["Champagne", "Black"],
      image: "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=600",
      stock: 25,
      tags: ["dress"],
    },
    {
      category: "Unisex",
      name: "Essential Hoodie - Sand",
      description: "Brushed fleece hoodie built for everyday layering. Kangaroo pocket, ribbed cuffs.",
      price: 1699,
      mrp: 2299,
      sizes: ["S", "M", "L", "XL", "XXL"],
      colors: ["Sand", "Black", "Grey"],
      image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600",
      stock: 60,
      tags: ["hoodie", "bestseller"],
    },
    {
      category: "Unisex",
      name: "Cargo Track Pants",
      description: "Utility-inspired track pants with multiple cargo pockets and an elasticated waist.",
      price: 1499,
      mrp: 1999,
      sizes: ["S", "M", "L", "XL"],
      colors: ["Black", "Olive"],
      image: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=600",
      stock: 38,
      tags: ["pants", "new"],
    },
  ].map((p) => ({ id: 0, images: [p.image], createdAt: new Date().toISOString(), ...p }));

  let rows = [];
  for (const p of products) {
    p.id = nextId(rows);
    rows.push(p);
  }
  writeTable("products", rows);
  console.log(`Seeded ${rows.length} products.`);
}

function seedAdmin() {
  const users = readTable("users");
  if (users.find((u) => u.role === "admin")) {
    console.log("Admin already exists. Skipping.");
    return;
  }
  const passwordHash = bcrypt.hashSync("Admin@123", 10);
  const admin = {
    id: nextId(users),
    name: "Store Admin",
    email: "admin@store.local",
    passwordHash,
    role: "admin",
    createdAt: new Date().toISOString(),
  };
  users.push(admin);
  writeTable("users", users);
  console.log("Seeded admin user -> email: admin@store.local  password: Admin@123");
}

seedProducts();
seedAdmin();
