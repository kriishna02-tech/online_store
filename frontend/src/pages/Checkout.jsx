import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { api, imageUrl } from "../api/client";

export default function Checkout() {
  const { items, subtotal, clearCart } = useCart();
  const { token, user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    street: "",
    city: "",
    state: "",
    pincode: "",
    phone: "",
    paymentMethod: "COD",
  });
  const [error, setError] = useState("");
  const [placing, setPlacing] = useState(false);
  const [locating, setLocating] = useState(false);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function useMyLocation() {
    if (!navigator.geolocation) {
      setError("Location access isn't supported in this browser.");
      return;
    }
    setLocating(true);
    setError("");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const res = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
          );
          const data = await res.json();
          setForm((f) => ({
            ...f,
            city: data.city || data.locality || f.city,
            state: data.principalSubdivision || f.state,
            pincode: data.postcode || f.pincode,
          }));
        } catch {
          setError("Couldn't detect your location automatically. Please fill it in manually.");
        } finally {
          setLocating(false);
        }
      },
      () => {
        setError("Location permission denied. Please fill in your address manually.");
        setLocating(false);
      }
    );
  }

  async function handlePlaceOrder(e) {
    e.preventDefault();
    setError("");
    if (!form.street.trim() || !form.city.trim() || !form.pincode.trim()) {
      setError("Please fill in your street address, city and pincode.");
      return;
    }
    if (!form.phone.trim()) {
      setError("Please add a phone number for delivery updates.");
      return;
    }
    setPlacing(true);
    try {
      const fullAddress = `${form.street}, ${form.city}, ${form.state} - ${form.pincode}`;
      const payload = {
        items: items.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
          size: i.size,
          color: i.color,
        })),
        address: fullAddress,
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
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-display text-2xl">Delivery details</h1>
          <button
            type="button"
            onClick={useMyLocation}
            disabled={locating}
            className="text-xs text-olive hover:underline disabled:opacity-50"
          >
            {locating ? "Detecting..." : "📍 Use my current location"}
          </button>
        </div>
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
            <label className="text-xs uppercase tracking-wider text-ink/50">Street address</label>
            <textarea
              value={form.street}
              onChange={(e) => update("street", e.target.value)}
              rows={2}
              className="w-full border border-ink/20 px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-olive/30"
              placeholder="House no, street, area"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs uppercase tracking-wider text-ink/50">City</label>
              <input
                value={form.city}
                onChange={(e) => update("city", e.target.value)}
                className="w-full border border-ink/20 px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-olive/30"
              />
            </div>
            <div>
              <label className="text-xs uppercase tracking-wider text-ink/50">State</label>
              <input
                value={form.state}
                onChange={(e) => update("state", e.target.value)}
                className="w-full border border-ink/20 px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-olive/30"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs uppercase tracking-wider text-ink/50">Pincode</label>
              <input
                value={form.pincode}
                onChange={(e) => update("pincode", e.target.value)}
                className="w-full border border-ink/20 px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-olive/30"
              />
            </div>
            <div>
              <label className="text-xs uppercase tracking-wider text-ink/50">Phone number</label>
              <input
                value={form.phone}
                onChange={(e) => update("phone", e.target.value)}
                className="w-full border border-ink/20 px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-olive/30"
                placeholder="10-digit mobile"
              />
            </div>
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
              <img src={imageUrl(item.image)} alt={item.name} className="w-16 h-20 object-cover bg-stone/30" />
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
