import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import ProductCard from "../components/ProductCard";
import Marquee from "../components/Marquee";

export default function Home() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    api.getProducts().then((d) => setProducts(d.products.slice(0, 8)));
  }, []);

  return (
    <div>
      <section className="max-w-7xl mx-auto px-4 md:px-8 pt-14 pb-10 grid md:grid-cols-2 gap-10 items-center">
        <div>
          <p className="font-mono text-xs tracking-widest uppercase text-olive mb-4">
            New drop — SS26 essentials
          </p>
          <h1 className="font-display text-4xl md:text-6xl leading-[1.05] text-ink">
            CLOTHES BUILT
            <br />
            FOR REPEAT
            <br />
            WEAR.
          </h1>
          <p className="mt-6 text-ink/60 max-w-md">
            No seasonal gimmicks. Just heavyweight cotton, honest fits, and pieces
            that hold up to daily rotation — for men, women, and everyone in between.
          </p>
          <Link
            to="/shop"
            className="inline-block mt-8 bg-ink text-paper px-7 py-3 text-sm uppercase tracking-wider hover:bg-olive transition-colors"
          >
            Shop the collection
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <img
            src="https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500"
            className="w-full h-72 object-cover"
            alt="Model wearing charcoal cotton tee"
          />
          <img
            src="https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=500"
            className="w-full h-72 object-cover mt-8"
            alt="Model wearing sand hoodie"
          />
        </div>
      </section>

      <Marquee items={["Free shipping over ₹1999", "COD available", "7-day easy returns", "New arrivals weekly"]} />

      <section className="max-w-7xl mx-auto px-4 md:px-8 py-16">
        <div className="flex items-end justify-between mb-8">
          <h2 className="font-display text-2xl text-ink">Bestsellers</h2>
          <Link to="/shop" className="text-sm text-olive hover:underline">
            View all →
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      <section className="bg-stone/30 py-16 mt-8">
        <div className="max-w-7xl mx-auto px-4 md:px-8 grid md:grid-cols-3 gap-8 text-center">
          <div>
            <p className="font-display text-xl text-ink mb-2">240 GSM+</p>
            <p className="text-sm text-ink/50">Heavyweight fabric that doesn't thin out after a few washes.</p>
          </div>
          <div>
            <p className="font-display text-xl text-ink mb-2">COD READY</p>
            <p className="text-sm text-ink/50">Order now, pay when it arrives at your door.</p>
          </div>
          <div>
            <p className="font-display text-xl text-ink mb-2">7-DAY RETURNS</p>
            <p className="text-sm text-ink/50">Didn't fit right? Send it back, no questions asked.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
