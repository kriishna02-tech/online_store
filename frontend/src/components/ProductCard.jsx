import { Link, useNavigate } from "react-router-dom";
import { imageUrl } from "../api/client";
import { useWishlist } from "../context/WishlistContext";

export default function ProductCard({ product }) {
  const navigate = useNavigate();
  const { isSaved, toggle } = useWishlist();
  const saved = isSaved(product.id);

  const discount = product.mrp > product.price
    ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
    : 0;

  async function handleWishlistClick(e) {
    e.preventDefault();
    e.stopPropagation();
    const ok = await toggle(product.id);
    if (!ok) navigate("/login");
  }

  return (
    <Link to={`/product/${product.id}`} className="group block">
      <div className="relative aspect-[3/4] overflow-hidden bg-stone/30">
        <button
          onClick={handleWishlistClick}
          aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute top-2 right-2 z-10 w-8 h-8 flex items-center justify-center bg-paper/90 rounded-full hover:scale-110 transition-transform"
        >
          <span className={saved ? "text-wine" : "text-ink/40"}>{saved ? "♥" : "♡"}</span>
        </button>
        <img
          src={imageUrl(product.image)}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {product.stock === 0 && (
          <span className="absolute top-2 left-2 bg-ink text-paper text-[10px] uppercase tracking-wider px-2 py-1">
            Sold out
          </span>
        )}
        {discount > 0 && product.stock > 0 && (
          <span className="absolute top-2 left-2 bg-wine text-paper text-[10px] uppercase tracking-wider px-2 py-1">
            {discount}% off
          </span>
        )}
      </div>
      <div className="pt-3">
        <p className="text-[11px] uppercase tracking-wider text-ink/50 font-mono">{product.category}</p>
        <h3 className="text-sm font-medium mt-0.5 text-ink group-hover:text-olive transition-colors">
          {product.name}
        </h3>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-sm font-semibold">₹{product.price}</span>
          {discount > 0 && <span className="text-xs text-ink/40 line-through">₹{product.mrp}</span>}
        </div>
      </div>
    </Link>
  );
}
