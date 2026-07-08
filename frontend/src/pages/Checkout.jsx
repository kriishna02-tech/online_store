import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { api } from "../api/client";

export default function Checkout() {
  const { items, subtotal, clearCart } = useCart();
  const { token, user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    address: "",
    phone: "",
    paymentMethod: "COD",
  });
  const [error, setError] = useState("");
  const [placing, setPlacing] = useState(false);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handlePlaceOrder(e) {
    e.preventDefault();
    setError("");
    if (!form.address.trim() || !form.phone.trim()) {
      setError("Please fill in your delivery address and phone number.");
      return;
    }
    setPlacing(true);
    try {
      const payload = {
        items: items.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
          size: i.size,
          color: i.color,
        })),
        address: form.address,
        phone: form.phone,
        paymentMethod: form.paymentMethod,
      };
      const { order } = await api.createOrder(payload, token);
      clearCart();
      navigate(`/order-success/${order.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setPlacing(false);
    }
  }

  if (items.length === 0) {
    return <p className="text-center py-24 text-ink/40">Your cart is empty.</p>;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-8 py-10 grid md:grid-cols-2 gap-12">
      <form onSubmit={handlePlaceOrder}>
        <h1 className="font-display text-2xl mb-6">Delivery details</h1>
        <div className="space-y-4">
          <div>
            <label className="text-xs uppercase tracking-wider text-ink/50">Full name</label>
            <input
              value={user?.name || ""}
              disabled
              className="w-full border border-ink/20 px-3 py-2 mt-1 bg-stone/20 text-ink/60"
            />
          </div>
          <div>
            <label className="text-xs uppercase tracking-wider text-ink/50">Delivery address</label>
            <textarea
              value={form.address}
              onChange={(e) => update("address", e.target.value)}
              rows={3}
              className="w-full border border-ink/20 px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-olive/30"
              placeholder="House no, street, city, state, PIN code"
            />
          </div>
          <div>
            <label className="text-xs uppercase tracking-wider text-ink/50">Phone number</label>
            <input
              value={form.phone}
              onChange={(e) => update("phone", e.target.value)}
              className="w-full border border-ink/20 px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-olive/30"
              placeholder="10-digit mobile number"
            />
          </div>
          <div>
            <label className="text-xs uppercase tracking-wider text-ink/50">Payment method</label>
            <div className="flex gap-3 mt-2">
              {["COD", "UPI"].map((m) => (
                <button
                  type="button"
                  key={m}
                  onClick={() => update("paymentMethod", m)}
                  className={`px-4 py-2 border text-sm ${
                    form.paymentMethod === m
                      ? "bg-ink text-paper border-ink"
                      : "border-ink/20 text-ink/60"
                  }`}
                >
                  {m === "COD" ? "Cash on delivery" : "UPI (pay on delivery link)"}
                </button>
              ))}
            </div>
          </div>
        </div>

        {error && <p className="text-wine text-sm mt-4">{error}</p>}

        <button
          type="submit"
          disabled={placing}
          className="w-full bg-ink text-paper py-3 text-sm uppercase tracking-wider mt-8 hover:bg-olive transition-colors disabled:opacity-50"
        >
          {placing ? "Placing order..." : `Place order · ₹${subtotal}`}
        </button>
      </form>

      <div>
        <h2 className="font-display text-xl mb-6">Order summary</h2>
        <div className="divide-y divide-ink/10 border-y border-ink/10">
          {items.map((item) => (
            <div key={`${item.productId}-${item.size}-${item.color}`} className="flex gap-4 py-4">
              <img src={item.image} alt={item.name} className="w-16 h-20 object-cover bg-stone/30" />
              <div className="flex-1">
                <p className="text-sm font-medium">{item.name}</p>
                <p className="text-xs text-ink/50">
                  {item.size && `Size ${item.size}`} {item.color && `· ${item.color}`} · Qty {item.quantity}
                </p>
              </div>
              <p className="text-sm font-semibold">₹{item.price * item.quantity}</p>
            </div>
          ))}
        </div>
        <div className="flex justify-between mt-4 text-sm">
          <span className="text-ink/50">Subtotal</span>
          <span className="font-semibold">₹{subtotal}</span>
        </div>
        <div className="flex justify-between mt-1 text-sm">
          <span className="text-ink/50">Shipping</span>
          <span className="font-semibold">Free</span>
        </div>
      </div>
    </div>
  );
}
