"use client";
import { useCart } from "./CartProvider";
import { byId } from "@/lib/products";
import { artwork } from "@/lib/artwork";
import { money } from "@/lib/format";
import { CONFIG } from "@/lib/config";

export default function CartDrawer() {
  const c = useCart();
  const gap = CONFIG.shipping.freeAbove - c.subtotal;
  return (
    <>
      <div className={"scrim" + (c.drawer || c.checkout ? " on" : "")} onClick={() => { c.setDrawer(false); c.setCheckout(false); }} />
      <aside className={"drawer" + (c.drawer ? " on" : "")} role="dialog" aria-modal="true" aria-label="Your cart" aria-hidden={!c.drawer}>
        <div className="drawer-top">
          <h2>Your cart</h2>
          <button className="x" aria-label="Close cart" onClick={() => c.setDrawer(false)}><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
        </div>
        <div className="lines">
          {c.items.length === 0 ? (
            <div className="empty">
              <h3>Nothing packed yet</h3>
              <p>Pick a kesar from this season&apos;s harvest and it will show up here.</p>
              <a className="btn btn-line" href="#kesar" onClick={() => c.setDrawer(false)}>Browse kesar</a>
            </div>
          ) : c.items.map((l, i) => {
            const p = byId(l.id), unit = p.prices[l.weight];
            return (
              <div className="line" key={l.id + l.weight}>
                <div className="line-art" dangerouslySetInnerHTML={{ __html: artwork(p, "c" + i) }} />
                <div>
                  <h4>{p.name}</h4>
                  <div className="meta">{l.weight} · {money(unit)} each</div>
                  <div className="line-foot">
                    <div className="qty">
                      <button aria-label="Decrease quantity" onClick={() => c.setQty(i, l.qty - 1)}>−</button>
                      <span>{l.qty}</span>
                      <button aria-label="Increase quantity" onClick={() => c.setQty(i, l.qty + 1)}>+</button>
                    </div>
                    <span className="line-price">{money(unit * l.qty)}</span>
                  </div>
                  <button className="rm" onClick={() => c.setQty(i, 0)}>Remove</button>
                </div>
              </div>
            );
          })}
        </div>
        {c.items.length > 0 && (
          <div className="drawer-foot">
            <div className="row"><span>Subtotal</span><span>{money(c.subtotal)}</span></div>
            <div className="row"><span>Shipping</span><span>{c.shipping ? money(c.shipping) : "Free"}</span></div>
            <div className="row total"><span>Total</span><span>{money(c.total)}</span></div>
            <p className="ship-note">{gap > 0 ? `Add ${money(gap)} more for free delivery. ` : "Free delivery unlocked. "}Dispatched from Srinagar in 24–48 hours.</p>
            <button className="btn btn-green btn-wide" onClick={() => { c.setDrawer(false); c.setCheckout(true); }}>Proceed to checkout</button>
          </div>
        )}
      </aside>
      <div className={"toast" + (c.toast ? " on" : "")} role="status" aria-live="polite">{c.toast}</div>
    </>
  );
}
