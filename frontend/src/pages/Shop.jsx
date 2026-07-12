import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../api/client";
import ProductCard from "../components/ProductCard";

const CATEGORIES = ["All", "Men", "Women", "Unisex"];
const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
];

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get("category") || "All";
  const search = searchParams.get("search") || "";

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [maxPrice, setMaxPrice] = useState(5000);
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [sort, setSort] = useState("newest");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    setLoading(true);
    api
      .getProducts({ category, search })
      .then((d) => setProducts(d.products))
      .finally(() => setLoading(false));
  }, [category, search]);

  const allSizes = useMemo(() => {
    const set = new Set();
    products.forEach((p) => (p.sizes || []).forEach((s) => set.add(s)));
    return Array.from(set);
  }, [products]);

  const filtered = useMemo(() => {
    let list = products.filter((p) => p.price <= maxPrice);
    if (selectedSizes.length > 0) {
      list = list.filter((p) => (p.sizes || []).some((s) => selectedSizes.includes(s)));
    }
    if (sort === "price_asc") list = [...list].sort((a, b) => a.price - b.price);
    else if (sort === "price_desc") list = [...list].sort((a, b) => b.price - a.price);
    else list = [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return list;
  }, [products, maxPrice, selectedSizes, sort]);

  function setCategory(c) {
    const next = new URLSearchParams(searchParams);
    if (c === "All") next.delete("category");
    else next.set("category", c);
    setSearchParams(next);
  }

  function toggleSize(s) {
    setSelectedSizes((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));
  }

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
      <div className="flex items-center justify-between flex-wrap gap-4 mb-6">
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

      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => setShowFilters((s) => !s)}
          className="text-xs uppercase tracking-wider border border-ink/20 px-4 py-2 hover:border-ink/50"
        >
          Filters {showFilters ? "▲" : "▼"}
        </button>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="border border-ink/20 text-xs uppercase tracking-wider px-3 py-2"
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      {showFilters && (
        <div className="border border-ink/10 p-5 mb-8 grid sm:grid-cols-2 gap-6">
          <div>
            <p className="text-xs uppercase tracking-wider text-ink/50 mb-2">
              Max price: ₹{maxPrice}
            </p>
            <input
              type="range"
              min={200}
              max={5000}
              step={100}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-ink"
            />
          </div>
          {allSizes.length > 0 && (
            <div>
              <p className="text-xs uppercase tracking-wider text-ink/50 mb-2">Size</p>
              <div className="flex gap-2 flex-wrap">
                {allSizes.map((s) => (
                  <button
                    key={s}
                    onClick={() => toggleSize(s)}
                    className={`px-3 py-1.5 border text-xs ${
                      selectedSizes.includes(s)
                        ? "bg-ink text-paper border-ink"
                        : "border-ink/20 text-ink/60"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {loading ? (
        <p className="text-ink/40 py-20 text-center">Loading products...</p>
      ) : filtered.length === 0 ? (
        <p className="text-ink/40 py-20 text-center">No products match your filters.</p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
          {filtered.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
