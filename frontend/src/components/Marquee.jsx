export default function Marquee({ items }) {
  const doubled = [...items, ...items];
  return (
    <div className="overflow-hidden bg-ink text-paper py-3 border-y border-ink">
      <div className="marquee-track">
        {doubled.map((item, i) => (
          <span key={i} className="font-mono text-sm tracking-widest uppercase px-6 whitespace-nowrap">
            {item} <span className="text-brass mx-2">/</span>
          </span>
        ))}
      </div>
    </div>
  );
}
