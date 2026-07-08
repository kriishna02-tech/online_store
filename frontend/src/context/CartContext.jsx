import { createContext, useContext, useState, useEffect } from "react";

const CartContext = createContext(null);

function cartKey(item) {
  return `${item.productId}-${item.size || "na"}-${item.color || "na"}`;
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    const raw = localStorage.getItem("vx_cart");
    return raw ? JSON.parse(raw) : [];
  });

  useEffect(() => {
    localStorage.setItem("vx_cart", JSON.stringify(items));
  }, [items]);

  function addItem(product, { size, color, quantity = 1 }) {
    setItems((prev) => {
      const newItem = {
        productId: product.id,
        name: product.name,
        image: product.image,
        price: product.price,
        size,
        color,
        quantity,
      };
      const key = cartKey(newItem);
      const existing = prev.find((i) => cartKey(i) === key);
      if (existing) {
        return prev.map((i) => (cartKey(i) === key ? { ...i, quantity: i.quantity + quantity } : i));
      }
      return [...prev, newItem];
    });
  }

  function updateQuantity(item, quantity) {
    if (quantity <= 0) return removeItem(item);
    setItems((prev) => prev.map((i) => (cartKey(i) === cartKey(item) ? { ...i, quantity } : i)));
  }

  function removeItem(item) {
    setItems((prev) => prev.filter((i) => cartKey(i) !== cartKey(item)));
  }

  function clearCart() {
    setItems([]);
  }

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const count = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider value={{ items, addItem, updateQuantity, removeItem, clearCart, subtotal, count }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
