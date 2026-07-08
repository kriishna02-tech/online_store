export default function Footer() {
  return (
    <footer className="bg-ink text-paper/70 mt-24">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 grid grid-cols-2 md:grid-cols-4 gap-8 text-sm">
        <div className="col-span-2">
          <p className="font-display text-paper text-lg mb-3">GREYSCALE</p>
          <p className="max-w-xs text-paper/50">
            Everyday clothing built with honest fabrics and a quiet, considered fit.
            Designed to outlast the season it was bought in.
          </p>
        </div>
        <div>
          <p className="uppercase tracking-wider text-xs text-paper/40 mb-3">Shop</p>
          <ul className="space-y-2">
            <li>Men</li>
            <li>Women</li>
            <li>Unisex</li>
          </ul>
        </div>
        <div>
          <p className="uppercase tracking-wider text-xs text-paper/40 mb-3">Support</p>
          <ul className="space-y-2">
            <li>Shipping &amp; returns</li>
            <li>Size guide</li>
            <li>Contact</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-paper/10 py-4 text-center text-xs text-paper/30">
        © {new Date().getFullYear()} Greyscale. Built as a student project.
      </div>
    </footer>
  );
}
