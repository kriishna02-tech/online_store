import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

const CATEGORIES = ["All", "Men", "Women", "Unisex"];

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  function handleSearch(e) {
    e.preventDefault();
    navigate(query ? `/shop?search=${encodeURIComponent(query)}` : "/shop");
  }

  return (
    <header className="sticky top-0 z-40 bg-paper/95 backdrop-blur border-b border-ink/10">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          <Link to="/" className="font-display text-xl tracking-tight text-ink shrink-0">
            GREYSCALE
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            {CATEGORIES.map((c) => (
              <Link
                key={c}
                to={c === "All" ? "/shop" : `/shop?category=${c}`}
                className="text-ink/70 hover:text-ink transition-colors"
              >
                {c}
              </Link>
            ))}
          </nav>

          <form onSubmit={handleSearch} className="hidden sm:flex items-center flex-1 max-w-xs">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products"
              className="w-full bg-stone/40 border border-ink/10 rounded-full px-4 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-olive/40"
            />
          </form>

          <div className="flex items-center gap-4 text-sm font-medium shrink-0">
            <Link to="/cart" className="relative text-ink/80 hover:text-ink">
              Cart
              {count > 0 && (
                <span className="absolute -top-2 -right-3 bg-wine text-paper text-[10px] rounded-full h-4 w-4 flex items-center justify-center">
                  {count}
                </span>
              )}
            </Link>

            {user && user.role !== "admin" && (
              <Link to="/wishlist" className="text-ink/80 hover:text-ink hidden sm:inline">
                Wishlist
              </Link>
            )}

            {user ? (
              <div className="flex items-center gap-3">
                {user.role === "admin" ? (
                  <Link to="/admin" className="text-brass hover:underline">
                    Admin
                  </Link>
                ) : (
                  <>
                    <Link to="/orders" className="text-ink/80 hover:text-ink">
                      Orders
                    </Link>
                    <Link to="/account" className="text-ink/80 hover:text-ink hidden sm:inline">
                      Account
                    </Link>
                  </>
                )}
                <button onClick={logout} className="text-ink/50 hover:text-ink">
                  Log out
                </button>
              </div>
            ) : (
              <Link to="/login" className="text-ink/80 hover:text-ink">
                Log in
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
