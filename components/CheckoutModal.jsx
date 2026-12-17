"use client";
import { useEffect, useMemo, useState } from "react";
import { useCart } from "./CartProvider";
import { CONFIG } from "@/lib/config";
import { money } from "@/lib/format";
import { qrSvg, buildUpiUri } from "@/lib/upi";
import { validateCustomer, validatePaymentRef } from "@/lib/validate";

const EMPTY = { name: "", phone: "", address: "", city: "", pincode: "" };

// Pre-filled WhatsApp message: order ID + delivery address.
function waLink({ orderId, total, cust }) {
  const text =
    `Hi ${CONFIG.brand}, I've paid for my order — sending the payment screenshot.\n\n` +
    `Order ID: ${orderId}\nAmount paid: ${money(total)}\n\n` +
    `Name: ${cust.name}\nPhone: ${cust.phone}\n` +
    `Delivery address: ${cust.address}, ${cust.city} — ${cust.pincode}`;
  return `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;
}

export default function CheckoutModal() {
  const c = useCart();
  const P = CONFIG.payment;
  const [step, setStep] = useState(1);
  const [f, setF] = useState(EMPTY);
  const [ref, setRef] = useState("");
  const [hp, setHp] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState("");          // "" | "ref" | "whatsapp"
  const [done, setDone] = useState(null);
  const [token, setToken] = useState("");

  useEffect(() => {
    if (!c.checkout) return;
    setStep(1); setErr(""); setBusy(""); setDone(null); setRef("");
    setToken("MG" + Math.random().toString(36).slice(2, 8).toUpperCase());
  }, [c.checkout]);

  const onPayStep = c.checkout && step === 2;
  const qr = useMemo(() => (onPayStep ? qrSvg({ amount: c.total, note: token }) : ""), [onPayStep, c.total, token]);
  const upiUri = useMemo(() => (onPayStep ? buildUpiUri({ amount: c.total, note: token }) : "#"), [onPayStep, c.total, token]);

  const set = k => e => setF({ ...f, [k]: e.target.value });
  const clean = () => ({ name: f.name.trim(), phone: f.phone.replace(/\s/g, ""), address: f.address.trim(), city: f.city.trim(), pincode: f.pincode.trim() });

  function next() {
    const problem = validateCustomer(clean());
    if (problem) return setErr(problem);
    setErr(""); setStep(2);
  }

  // method: "ref" (last 4 digits of UTR) or "whatsapp" (screenshot sent on WhatsApp)
  async function place(method) {
    if (method === "ref") {
      const problem = validatePaymentRef(ref);
      if (problem) return setErr(problem);
    }
    setBusy(method); setErr("");
    const total = c.total, cust = clean();
    // Open the tab synchronously inside the click so mobile popup blockers allow it.
    const win = method === "whatsapp" ? window.open("about:blank", "_blank") : null;
    try {
      const res = await fetch("/api/orders", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customer: cust, items: c.items, paymentMethod: method, paymentRef: ref.trim(), payNote: token, website: hp })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not place your order.");
      const link = method === "whatsapp" ? waLink({ orderId: data.orderId, total, cust }) : "";
      setDone({ ...data, method, link, cust });
      setStep(3); c.clear();
      if (win && link) win.location.href = link;
    } catch (e) {
      win?.close();
      setErr(e.message || "Network error — please try again.");
    } finally { setBusy(""); }
  }

  const title = step === 1 ? "Delivery details" : step === 2 ? "Pay & confirm" : "Order placed";
  return (
    <div className={"modal" + (c.checkout ? " on" : "")} role="dialog" aria-modal="true" aria-labelledby="mTitle" aria-hidden={!c.checkout}>
      <div className="modal-card">
        <div className="modal-head">
          <div className="modal-title-row">
            <h2 id="mTitle">{title}</h2>
            <button className="x" aria-label="Close checkout" onClick={() => c.setCheckout(false)}><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
          </div>
          <div className="steps" aria-hidden="true">{[1, 2, 3].map(n => <i key={n} className={"step" + (n <= step ? " on" : "")} />)}</div>
        </div>

        <div className="modal-body">
          {step === 1 && (<>
            <div className="field"><label htmlFor="f-name">Full name</label><input id="f-name" autoComplete="name" value={f.name} onChange={set("name")} placeholder="Aaqib Rather" /></div>
            <div className="field"><label htmlFor="f-phone">Phone number</label><input id="f-phone" type="tel" inputMode="numeric" autoComplete="tel" value={f.phone} onChange={set("phone")} placeholder="10-digit mobile" /></div>
            <div className="field"><label htmlFor="f-addr">Shipping address</label><textarea id="f-addr" autoComplete="street-address" value={f.address} onChange={set("address")} placeholder="House, street, locality, landmark" /></div>
            <div className="two">
              <div className="field"><label htmlFor="f-city">City / district</label><input id="f-city" autoComplete="address-level2" value={f.city} onChange={set("city")} placeholder="Srinagar" /></div>
              <div className="field"><label htmlFor="f-pin">Pincode</label><input id="f-pin" inputMode="numeric" maxLength={6} autoComplete="postal-code" value={f.pincode} onChange={set("pincode")} placeholder="190001" /></div>
            </div>
            <input tabIndex={-1} autoComplete="off" aria-hidden="true" value={hp} onChange={e => setHp(e.target.value)} style={{ position: "absolute", left: "-9999px" }} />
            <p className="err">{err}</p>
            <div className="row total"><span>Total</span><span>{money(c.total)}</span></div>
            <button className="btn btn-green btn-wide" onClick={next}>Continue to payment</button>
            <p className="ship-note">We only use your number to confirm the parcel and share tracking.</p>
          </>)}

          {step === 2 && (<>
            <div className="amount-due"><span>Amount to pay</span><b>{money(c.total)}</b></div>

            {/* Phones only: opens GPay / PhonePe / Paytm / BHIM with the amount pre-filled */}
            <a className="btn btn-brass btn-wide upi-open" href={upiUri}>Open UPI App to Pay {money(c.total)}</a>

            <div className="pay-grid">
              <div className="qr"><div dangerouslySetInnerHTML={{ __html: qr }} /><div className="qr-cap">{P.upiId}</div></div>
              <div className="bank">
                <div><span>Account name</span><span>{P.accountName}</span></div>
                <div><span>Account number</span><span>{P.accountNumber}</span></div>
                <div><span>IFSC</span><span>{P.ifsc}</span></div>
                <div><span>Bank</span><span>{P.bank}</span></div>
              </div>
            </div>
            <p className="ship-note">Pay from any UPI app. When it succeeds, confirm below — either enter the last 4 digits of the UTR, or send us the screenshot on WhatsApp.</p>

            <div className="field">
              <label htmlFor="f-ref">Last 4 digits of UTR / transaction ID</label>
              <input id="f-ref" inputMode="numeric" maxLength={4} autoComplete="off" value={ref} onChange={e => setRef(e.target.value.replace(/\D/g, ""))} placeholder="e.g. 7712" />
            </div>
            <p className="err">{err}</p>
            <button className="btn btn-green btn-wide" disabled={!!busy} onClick={() => place("ref")}>{busy === "ref" ? "Placing order…" : "Place order"}</button>

            {CONFIG.whatsapp && (<>
              <div className="or">or</div>
              <button className="btn btn-line btn-wide" disabled={!!busy} onClick={() => place("whatsapp")}>{busy === "whatsapp" ? "Placing order…" : "Send Screenshot on WhatsApp"}</button>
            </>)}
            <button className="btn btn-line btn-wide" disabled={!!busy} onClick={() => { setErr(""); setStep(1); }}>Back</button>
          </>)}

          {step === 3 && done && (
            <div className="done">
              <div className="seal"><svg viewBox="0 0 24 24"><path d="M4 12.5l5 5L20 6.5" /></svg></div>
              <h3>Thank you, {done.cust.name.split(" ")[0]}</h3>
              <div className="order-id">{done.orderId}</div>
              {done.method === "whatsapp" ? (
                <>
                  <p>Your order is saved. Send your payment screenshot on WhatsApp — the message already has your order ID and address. If WhatsApp didn&apos;t open, tap below.</p>
                  <a className="btn btn-green btn-wide" href={done.link} target="_blank" rel="noopener noreferrer">Send Screenshot on WhatsApp</a>
                </>
              ) : (
                <p>Your order is saved. We&apos;ll verify your payment and confirm on {done.cust.phone} shortly. Your kesar is packed the morning it ships.</p>
              )}
              <button className="btn btn-line btn-wide" onClick={() => c.setCheckout(false)}>Done</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
