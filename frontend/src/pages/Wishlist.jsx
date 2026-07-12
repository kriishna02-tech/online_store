import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../api/client";
import ProductCard from "../components/ProductCard";

export default function Wishlist() {
  const { token } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getWishlist(token).then((d) => setProducts(d.products)).finally(() => setLoading(false));
  }, [token]);

  if (loading) return <p className="text-center py-20 text-ink/40">Loading wishlist...</p>;

  if (products.length === 0) {
    return <p className="text-center py-20 text-ink/40">Your wishlist is empty. Tap the heart on any product to save it here.</p>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
      <h1 className="font-display text-2xl mb-8">My wishlist</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  );
}
