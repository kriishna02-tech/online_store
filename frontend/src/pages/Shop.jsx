import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../api/client";
import ProductCard from "../components/ProductCard";

const CATEGORIES = ["All", "Men", "Women", "Unisex"];

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get("category") || "All";
  const search = searchParams.get("search") || "";

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .getProducts({ category, search })
      .then((d) => setProducts(d.products))
      .finally(() => setLoading(false));
  }, [category, search]);

  function setCategory(c) {
    const next = new URLSearchParams(searchParams);
    if (c === "All") next.delete("category");
    else next.set("category", c);
    setSearchParams(next);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
      <div className="flex items-center justify-between flex-wrap gap-4 mb-8">
        <h1 className="font-display text-2xl text-ink">
          {search ? `Results for "${search}"` : "Shop all"}
        </h1>
        <div className="flex gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`text-xs uppercase tracking-wider px-4 py-2 border ${
                category === c
                  ? "bg-ink text-paper border-ink"
                  : "border-ink/20 text-ink/60 hover:border-ink/50"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="text-ink/40 py-20 text-center">Loading products...</p>
      ) : products.length === 0 ? (
        <p className="text-ink/40 py-20 text-center">No products match your filters.</p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
