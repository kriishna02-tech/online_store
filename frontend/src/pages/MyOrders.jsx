import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { api, imageUrl } from "../api/client";
import OrderTracker from "../components/OrderTracker";

const STATUS_STYLES = {
  placed: "bg-stone/50 text-ink/70",
  confirmed: "bg-brass/20 text-brass",
  shipped: "bg-olive/20 text-olive",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-wine/10 text-wine",
};

export default function MyOrders() {
  const { token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getMyOrders(token).then((d) => setOrders(d.orders)).finally(() => setLoading(false));
  }, [token]);

  if (loading) return <p className="text-center py-20 text-ink/40">Loading orders...</p>;

  if (orders.length === 0) {
    return <p className="text-center py-20 text-ink/40">You haven't placed any orders yet.</p>;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-8 py-10">
      <h1 className="font-display text-2xl mb-8">My orders</h1>
      <div className="space-y-6">
        {orders.map((order) => (
          <div key={order.id} className="border border-ink/10 p-5">
            <div className="flex justify-between items-start flex-wrap gap-2">
              <div>
                <p className="text-sm font-semibold">Order #{order.id}</p>
                <p className="text-xs text-ink/40">{new Date(order.createdAt).toLocaleString()}</p>
              </div>
              <span className={`text-xs uppercase tracking-wider px-3 py-1 rounded-full ${STATUS_STYLES[order.status]}`}>
                {order.status}
              </span>
            </div>
            <div className="mt-4">
              <OrderTracker status={order.status} />
            </div>
            <div className="divide-y divide-ink/10 mt-4">
              {order.items.map((item, i) => (
                <div key={i} className="flex gap-3 py-3">
                  <img src={imageUrl(item.image)} alt={item.name} className="w-14 h-16 object-cover bg-stone/30" />
                  <div className="flex-1">
                    <p className="text-sm">{item.name}</p>
                    <p className="text-xs text-ink/50">
                      {item.size && `Size ${item.size}`} {item.color && `· ${item.color}`} · Qty {item.quantity}
                    </p>
                  </div>
                  <p className="text-sm font-medium">₹{item.price * item.quantity}</p>
                </div>
              ))}
            </div>
            <div className="flex justify-between mt-3 text-sm">
              <span className="text-ink/50">Total</span>
              <span className="font-semibold">₹{order.total}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
