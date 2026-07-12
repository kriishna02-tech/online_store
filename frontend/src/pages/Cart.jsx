import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { imageUrl } from "../api/client";

export default function Cart() {
  const { items, updateQuantity, removeItem, subtotal } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  function handleCheckout() {
    navigate(user ? "/checkout" : "/login?next=/checkout");
  }

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h1 className="font-display text-2xl mb-4">Your cart is empty</h1>
        <Link to="/shop" className="text-olive hover:underline">
          Continue shopping →
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-8 py-10">
      <h1 className="font-display text-2xl mb-8">Your cart</h1>
      <div className="divide-y divide-ink/10 border-y border-ink/10">
        {items.map((item) => (
          <div key={`${item.productId}-${item.size}-${item.color}`} className="flex gap-4 py-5">
            <img src={imageUrl(item.image)} alt={item.name} className="w-20 h-24 object-cover bg-stone/30" />
            <div className="flex-1">
              <p className="font-medium text-sm">{item.name}</p>
              <p className="text-xs text-ink/50 mt-1">
                {item.size && `Size: ${item.size}`} {item.color && `· ${item.color}`}
              </p>
              <div className="flex items-center border border-ink/20 w-fit mt-3">
                <button
                  className="px-3 py-1 text-sm"
                  onClick={() => updateQuantity(item, item.quantity - 1)}
                >
                  −
                </button>
                <span className="px-4 text-sm">{item.quantity}</span>
                <button
                  className="px-3 py-1 text-sm"
                  onClick={() => updateQuantity(item, item.quantity + 1)}
                >
                  +
                </button>
              </div>
            </div>
            <div className="text-right">
              <p className="font-semibold text-sm">₹{item.price * item.quantity}</p>
              <button
                onClick={() => removeItem(item)}
                className="text-xs text-ink/40 hover:text-wine mt-3"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-between items-center mt-8">
        <div>
          <p className="text-sm text-ink/50">Subtotal</p>
          <p className="font-display text-xl">₹{subtotal}</p>
        </div>
        <button
          onClick={handleCheckout}
          className="bg-ink text-paper px-8 py-3 text-sm uppercase tracking-wider hover:bg-olive transition-colors"
        >
          Checkout
        </button>
      </div>
    </div>
  );
}
