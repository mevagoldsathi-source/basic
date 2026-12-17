"use client";
import { useState } from "react";
import { inCategory } from "@/lib/products";
import { artwork } from "@/lib/artwork";
import { money, gramsOf } from "@/lib/format";
import { useCart } from "./CartProvider";

function Art({ p, seed }) {
  return <span dangerouslySetInnerHTML={{ __html: artwork(p, seed) }} />;
}

function Live({ p, i }) {
  const cart = useCart();
  const keys = Object.keys(p.prices);
  const [w, setW] = useState(keys[Math.min(1, keys.length - 1)]);
  const price = p.prices[w], g = gramsOf(w), mrp = p.mrp?.[w];
  // Saffron is sold by the gram; bulk goods by 100g.
  const unit = g <= 20 ? `${money(Math.round(price / g))} per gram` : `${money(Math.round((price / g) * 100))} per 100g`;
  return (
    <article className="card">
      <div className="card-art"><Art p={p} seed={`${p.id}${i}`} /><span className="card-tag">{p.tag}</span></div>
      <div className="card-body">
        <h3>{p.name}</h3>
        <p className="card-desc">{p.desc}</p>
        <div className="notes">{p.notes.map(n => <span key={n}>{n}</span>)}</div>
        <div className="weights" role="group" aria-label={`Choose weight for ${p.name}`}>
          {keys.map(k => <button key={k} className="wt" aria-pressed={k === w} onClick={() => setW(k)}>{k}</button>)}
        </div>
        <div className="buyline">
          <div className="price">
            {money(price)}
            {mrp > price && (<><s className="mrp">{money(mrp)}</s><span className="off">{Math.round((1 - price / mrp) * 100)}% off</span></>)}
            <small>{w} · {unit}</small>
          </div>
          <button className="btn btn-green" onClick={() => cart.add(p.id, w)}>Add to cart</button>
        </div>
      </div>
    </article>
  );
}

// "soon" (walnuts) and "out" (sold out) share the same dimmed, non-purchasable card.
function Unavailable({ p, i }) {
  const out = p.status === "out";
  return (
    <article className="card soon">
      <div className="card-art"><Art p={p} seed={`${p.id}${i}`} /><span className="card-tag">{p.tag}</span><span className="ribbon">{out ? "Out of stock" : "Coming soon"}</span></div>
      <div className="card-body">
        <h3>{p.name}</h3>
        <p className="card-desc">{p.desc}</p>
        <div className="buyline">
          <span className="soon-note">{out ? "Currently unavailable" : "Not yet available"}</span>
          <button className="btn btn-line" disabled>{out ? "Out of stock" : "Coming soon"}</button>
        </div>
      </div>
    </article>
  );
}

export default function Catalog({ category }) {
  return (
    <div className="catalog">
      {inCategory(category).map((p, i) => p.status === "live" ? <Live key={p.id} p={p} i={i} /> : <Unavailable key={p.id} p={p} i={i} />)}
    </div>
  );
}
