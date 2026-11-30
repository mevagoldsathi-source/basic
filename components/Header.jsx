"use client";
import { useEffect, useState } from "react";
import { useCart } from "./CartProvider";

export default function Header() {
  const c = useCart();
  const [solid, setSolid] = useState(false);
  const [pop, setPop] = useState(false);

  useEffect(() => {
    const f = () => setSolid(window.scrollY > window.innerHeight * 0.82);
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);
  useEffect(() => {
    if (!c.count) return;
    setPop(true);
    const t = setTimeout(() => setPop(false), 300);
    return () => clearTimeout(t);
  }, [c.count]);

  return (
    <header className={"hdr" + (solid ? " solid" : "")}>
      <a className="logo" href="#top"><b>Mevagold</b><span>Kashmir</span></a>
      <nav className="nav-links" aria-label="Primary">
        <a href="#kesar">Kesar</a>
        <a href="#purity">Spot real kesar</a>
        <a href="#walnut">Walnuts <em className="soon-pill">soon</em></a>
        <a href="#orchard">Our story</a>
      </nav>
      <button className="cart-btn" aria-label="Open cart" onClick={() => c.setDrawer(true)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16l-1.4 10.5a2 2 0 0 1-2 1.7H7.4a2 2 0 0 1-2-1.7L4 6Z" /><path d="M9 6V4.8A3 3 0 0 1 12 2a3 3 0 0 1 3 2.8V6" /></svg>
        Cart <em className={"cart-count" + (pop ? " pop" : "")}>{c.count}</em>
      </button>
    </header>
  );
}
