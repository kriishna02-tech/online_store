import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api, imageUrl } from "../api/client";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { isSaved, toggle } = useWishlist();

  const [product, setProduct] = useState(null);
  const [size, setSize] = useState(null);
  const [color, setColor] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState("");
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    api.getProduct(id).then((d) => {
      setProduct(d.product);
      setSize(d.product.sizes?.[0] || null);
      setColor(d.product.colors?.[0] || null);
      setActiveImage(0);
    });
  }, [id]);

  if (!product) return <p className="text-center py-20 text-ink/40">Loading...</p>;

  const gallery = product.images?.length ? product.images : [product.image].filter(Boolean);
  const saved = isSaved(product.id);

  async function handleWishlist() {
    const ok = await toggle(product.id);
    if (!ok) navigate("/login");
  }

  function handleAdd() {
    if (product.stock === 0) return;
    addItem(product, { size, color, quantity });
    setAdded(true);
    setError("");
    setTimeout(() => setAdded(false), 2000);
  }

  function handleBuyNow() {
    if (product.stock === 0) return;
    addItem(product, { size, color, quantity });
    navigate("/cart");
  }

  const discount = product.mrp > product.price
    ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
    : 0;

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-8 py-10 grid md:grid-cols-2 gap-12">
      <div>
        <div className="aspect-[3/4] bg-stone/30 overflow-hidden">
          <img src={imageUrl(gallery[activeImage])} alt={product.name} className="w-full h-full object-cover" />
        </div>
        {gallery.length > 1 && (
          <div className="flex gap-2 mt-3">
            {gallery.map((img, i) => (
              <button
                key={i}
                onClick={() => setActiveImage(i)}
                className={`w-16 h-20 overflow-hidden border-2 ${
                  activeImage === i ? "border-ink" : "border-transparent opacity-70"
                }`}
              >
                <img src={imageUrl(img)} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-ink/40">{product.category}</p>
            <h1 className="font-display text-2xl md:text-3xl mt-2 text-ink">{product.name}</h1>
          </div>
          <button
            onClick={handleWishlist}
            aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
            className="w-10 h-10 flex items-center justify-center border border-ink/15 rounded-full shrink-0 hover:scale-105 transition-transform"
          >
            <span className={saved ? "text-wine" : "text-ink/40"}>{saved ? "♥" : "♡"}</span>
          </button>
        </div>
        <div className="flex items-center gap-3 mt-3">
          <span className="text-xl font-semibold">₹{product.price}</span>
          {discount > 0 && (
            <>
              <span className="text-ink/40 line-through">₹{product.mrp}</span>
              <span className="text-wine text-sm font-medium">{discount}% off</span>
            </>
          )}
        </div>
        <p className="text-ink/60 mt-5 leading-relaxed">{product.description}</p>

        {product.sizes?.length > 0 && (
          <div className="mt-6">
            <p className="text-xs uppercase tracking-wider text-ink/50 mb-2">Size</p>
            <div className="flex gap-2 flex-wrap">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  onClick={() => setSize(s)}
                  className={`w-11 h-11 border text-sm ${
                    size === s ? "bg-ink text-paper border-ink" : "border-ink/20 hover:border-ink/50"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {product.colors?.length > 0 && (
          <div className="mt-6">
            <p className="text-xs uppercase tracking-wider text-ink/50 mb-2">Color</p>
            <div className="flex gap-2 flex-wrap">
              {product.colors.map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={`px-4 py-2 border text-sm ${
                    color === c ? "bg-ink text-paper border-ink" : "border-ink/20 hover:border-ink/50"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6">
          <p className="text-xs uppercase tracking-wider text-ink/50 mb-2">Quantity</p>
          <div className="flex items-center border border-ink/20 w-fit">
            <button className="px-3 py-2" onClick={() => setQuantity((q) => Math.max(1, q - 1))}>
              −
            </button>
            <span className="px-4">{quantity}</span>
            <button className="px-3 py-2" onClick={() => setQuantity((q) => q + 1)}>
              +
            </button>
          </div>
        </div>

        {product.stock === 0 ? (
          <p className="mt-8 text-wine font-medium">This item is currently sold out.</p>
        ) : (
          <div className="flex gap-3 mt-8">
            <button
              onClick={handleAdd}
              className="flex-1 border border-ink text-ink py-3 text-sm uppercase tracking-wider hover:bg-ink hover:text-paper transition-colors"
            >
              {added ? "Added ✓" : "Add to cart"}
            </button>
            <button
              onClick={handleBuyNow}
              className="flex-1 bg-ink text-paper py-3 text-sm uppercase tracking-wider hover:bg-olive transition-colors"
            >
              Buy now
            </button>
          </div>
        )}
        {error && <p className="text-wine text-sm mt-3">{error}</p>}
        <p className="text-xs text-ink/40 mt-4">{product.stock} in stock · Cash on delivery available</p>
      </div>
    </div>
  );
}
