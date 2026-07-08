import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../api/client";

const EMPTY_PRODUCT = {
  name: "",
  description: "",
  price: "",
  mrp: "",
  category: "Men",
  sizes: "S,M,L,XL",
  colors: "Black",
  image: "",
  stock: "",
};

const ORDER_STATUSES = ["placed", "confirmed", "shipped", "delivered", "cancelled"];

export default function Admin() {
  const { token } = useAuth();
  const [tab, setTab] = useState("orders");

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-8 py-10">
      <h1 className="font-display text-2xl mb-6">Admin dashboard</h1>
      <div className="flex gap-2 border-b border-ink/10 mb-8">
        {["orders", "products"].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm uppercase tracking-wider ${
              tab === t ? "border-b-2 border-ink text-ink" : "text-ink/40"
            }`}
          >
            {t}
          </button>
        ))}
      </div>
      {tab === "orders" ? <OrdersPanel token={token} /> : <ProductsPanel token={token} />}
    </div>
  );
}

function OrdersPanel({ token }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  function load() {
    api.getAllOrders(token).then((d) => setOrders(d.orders)).finally(() => setLoading(false));
  }

  useEffect(load, [token]);

  async function handleStatusChange(id, status) {
    await api.updateOrderStatus(id, status, token);
    load();
  }

  if (loading) return <p className="text-ink/40">Loading orders...</p>;
  if (orders.length === 0) return <p className="text-ink/40">No orders yet.</p>;

  return (
    <div className="space-y-4">
      {orders.map((order) => (
        <div key={order.id} className="border border-ink/10 p-4">
          <div className="flex justify-between flex-wrap gap-3">
            <div>
              <p className="text-sm font-semibold">
                Order #{order.id} · {order.customerName}
              </p>
              <p className="text-xs text-ink/40">
                {new Date(order.createdAt).toLocaleString()} · {order.phone}
              </p>
              <p className="text-xs text-ink/40 mt-1">{order.address}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-semibold text-sm">₹{order.total}</span>
              <select
                value={order.status}
                onChange={(e) => handleStatusChange(order.id, e.target.value)}
                className="border border-ink/20 text-sm px-2 py-1"
              >
                {ORDER_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="mt-3 text-xs text-ink/50">
            {order.items.map((i) => `${i.name} (${i.size || "-"}, x${i.quantity})`).join(" · ")}
          </div>
        </div>
      ))}
    </div>
  );
}

function ProductsPanel({ token }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  function load() {
    api.getProducts().then((d) => setProducts(d.products)).finally(() => setLoading(false));
  }

  useEffect(load, []);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function startEdit(p) {
    setEditingId(p.id);
    setForm({
      name: p.name,
      description: p.description,
      price: p.price,
      mrp: p.mrp,
      category: p.category,
      sizes: (p.sizes || []).join(","),
      colors: (p.colors || []).join(","),
      image: p.image,
      stock: p.stock,
    });
  }

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY_PRODUCT);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    const payload = {
      ...form,
      price: Number(form.price),
      mrp: Number(form.mrp || form.price),
      stock: Number(form.stock || 0),
      sizes: form.sizes.split(",").map((s) => s.trim()).filter(Boolean),
      colors: form.colors.split(",").map((s) => s.trim()).filter(Boolean),
    };
    try {
      if (editingId) {
        await api.updateProduct(editingId, payload, token);
      } else {
        await api.createProduct(payload, token);
      }
      resetForm();
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    if (!confirm("Delete this product?")) return;
    await api.deleteProduct(id, token);
    load();
  }

  return (
    <div className="grid md:grid-cols-3 gap-8">
      <form onSubmit={handleSubmit} className="md:col-span-1 space-y-3 border border-ink/10 p-4 h-fit">
        <h2 className="font-semibold text-sm">{editingId ? "Edit product" : "Add new product"}</h2>
        <input
          placeholder="Name"
          value={form.name}
          onChange={(e) => update("name", e.target.value)}
          className="w-full border border-ink/20 px-3 py-2 text-sm"
        />
        <textarea
          placeholder="Description"
          value={form.description}
          onChange={(e) => update("description", e.target.value)}
          rows={2}
          className="w-full border border-ink/20 px-3 py-2 text-sm"
        />
        <div className="flex gap-2">
          <input
            placeholder="Price"
            type="number"
            value={form.price}
            onChange={(e) => update("price", e.target.value)}
            className="w-full border border-ink/20 px-3 py-2 text-sm"
          />
          <input
            placeholder="MRP"
            type="number"
            value={form.mrp}
            onChange={(e) => update("mrp", e.target.value)}
            className="w-full border border-ink/20 px-3 py-2 text-sm"
          />
        </div>
        <select
          value={form.category}
          onChange={(e) => update("category", e.target.value)}
          className="w-full border border-ink/20 px-3 py-2 text-sm"
        >
          <option>Men</option>
          <option>Women</option>
          <option>Unisex</option>
        </select>
        <input
          placeholder="Sizes (comma separated)"
          value={form.sizes}
          onChange={(e) => update("sizes", e.target.value)}
          className="w-full border border-ink/20 px-3 py-2 text-sm"
        />
        <input
          placeholder="Colors (comma separated)"
          value={form.colors}
          onChange={(e) => update("colors", e.target.value)}
          className="w-full border border-ink/20 px-3 py-2 text-sm"
        />
        <input
          placeholder="Image URL"
          value={form.image}
          onChange={(e) => update("image", e.target.value)}
          className="w-full border border-ink/20 px-3 py-2 text-sm"
        />
        <input
          placeholder="Stock"
          type="number"
          value={form.stock}
          onChange={(e) => update("stock", e.target.value)}
          className="w-full border border-ink/20 px-3 py-2 text-sm"
        />
        {error && <p className="text-wine text-xs">{error}</p>}
        <div className="flex gap-2">
          <button type="submit" className="flex-1 bg-ink text-paper py-2 text-sm uppercase tracking-wider">
            {editingId ? "Save" : "Add"}
          </button>
          {editingId && (
            <button type="button" onClick={resetForm} className="text-sm text-ink/50">
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="md:col-span-2 space-y-3">
        {loading ? (
          <p className="text-ink/40">Loading products...</p>
        ) : (
          products.map((p) => (
            <div key={p.id} className="flex items-center gap-4 border border-ink/10 p-3">
              <img src={p.image} alt={p.name} className="w-14 h-16 object-cover bg-stone/30" />
              <div className="flex-1">
                <p className="text-sm font-medium">{p.name}</p>
                <p className="text-xs text-ink/50">
                  ₹{p.price} · {p.category} · Stock: {p.stock}
                </p>
              </div>
              <button onClick={() => startEdit(p)} className="text-xs text-olive hover:underline">
                Edit
              </button>
              <button onClick={() => handleDelete(p.id)} className="text-xs text-wine hover:underline">
                Delete
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
