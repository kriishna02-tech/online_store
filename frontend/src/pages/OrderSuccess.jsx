import { Link, useParams } from "react-router-dom";

export default function OrderSuccess() {
  const { id } = useParams();
  return (
    <div className="max-w-lg mx-auto px-4 py-24 text-center">
      <p className="font-mono text-xs uppercase tracking-widest text-olive mb-4">Order confirmed</p>
      <h1 className="font-display text-3xl mb-4">Thank you!</h1>
      <p className="text-ink/60">
        Your order <span className="font-semibold text-ink">#{id}</span> has been placed successfully.
        You'll be notified as it's confirmed, shipped, and delivered.
      </p>
      <div className="flex gap-4 justify-center mt-8">
        <Link to="/orders" className="text-olive hover:underline text-sm">
          View my orders
        </Link>
        <Link to="/shop" className="text-ink/50 hover:underline text-sm">
          Continue shopping
        </Link>
      </div>
    </div>
  );
}
