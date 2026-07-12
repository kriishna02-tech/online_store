import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { api } from "../api/client";
import { useAuth } from "./AuthContext";

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { token, user } = useAuth();
  const [ids, setIds] = useState(new Set());

  const load = useCallback(() => {
    if (!token) {
      setIds(new Set());
      return;
    }
    api
      .getWishlist(token)
      .then((d) => setIds(new Set(d.products.map((p) => p.id))))
      .catch(() => setIds(new Set()));
  }, [token]);

  useEffect(load, [load, user]);

  async function toggle(productId) {
    if (!token) return false; // caller should redirect to login
    const isSaved = ids.has(productId);
    // optimistic update
    setIds((prev) => {
      const next = new Set(prev);
      isSaved ? next.delete(productId) : next.add(productId);
      return next;
    });
    try {
      if (isSaved) await api.removeFromWishlist(productId, token);
      else await api.addToWishlist(productId, token);
    } catch {
      load(); // revert on failure by re-syncing
    }
    return true;
  }

  return (
    <WishlistContext.Provider value={{ ids, toggle, isSaved: (id) => ids.has(id) }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  return useContext(WishlistContext);
}
