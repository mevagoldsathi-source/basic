"use client";
import { useEffect, useMemo, useState } from "react";
import { useCart } from "./CartProvider";
import { CONFIG } from "@/lib/config";
import { money } from "@/lib/format";
import { qrSvg } from "@/lib/upi";
import { validateCustomer, validatePaymentRef } from "@/lib/validate";

const EMPTY = { name: "", phone: "", address: "", city: "", pincode: "" };

export default function CheckoutModal() {
  const c = useCart();
  const P = CONFIG.payment;
  const [step, setStep] = useState(1);
  const [f, setF] = useState(EMPTY);
  const [ref, setRef] = useState("");
  const [hp, setHp] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);
  const [token, setToken] = useState("");

  useEffect(() => {
    if (!c.checkout) return;
    setStep(1); setErr(""); setBusy(false); setDone(null);
    setToken("MG" + Math.random().toString(36).slice(2, 8).toUpperCase());
  }, [c.checkout]);

  const qr = useMemo(() => (c.checkout && step === 2 ? qrSvg({ amount: c.total, note: token }) : ""), [c.checkout, step, c.total, token]);
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const clean = () => ({ name: f.name.trim(), phone: f.phone.replace(/\s/g, ""), address: f.address.trim(), city: f.city.trim(), pincode: f.pincode.trim() });

  function next() {
    const problem = validateCustomer(clean());
    if (problem) return setErr(problem);
    setErr(""); setStep(2);
  }

  async function place() {
    const problem = validatePaymentRef(ref);
    if (problem) return setErr(problem);
    setBusy(true); setErr("");
    try {
      const res = await fetch("/api/orders", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customer: clean(), items: c.items, paymentRef: ref.trim(), payNote: token, website: hp })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not place your order.");
      setDone(data); setStep(3); c.clear();
    } catch (e) {
      setErr(e.message || "Network error — please try again.");
    } finally { setBusy(false); }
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
            <div className="pay-grid">
              <div className="qr"><div dangerouslySetInnerHTML={{ __html: qr }} /><div className="qr-cap">{P.upiId}</div></div>
              <div className="bank">
                <div><span>Account name</span><span>{P.accountName}</span></div>
                <div><span>Account number</span><span>{P.accountNumber}</span></div>
                <div><span>IFSC</span><span>{P.ifsc}</span></div>
                <div><span>Bank</span><span>{P.bank}</span></div>
              </div>
            </div>
            <p className="ship-note">Scan with any UPI app — the amount is already filled in. Then enter the transaction ID from your payment app so we can match your parcel.</p>
            <div className="field"><label htmlFor="f-ref">UPI / UTR transaction ID</label><input id="f-ref" value={ref} onChange={e => setRef(e.target.value)} placeholder="e.g. 412398457712" /></div>
            <p className="err">{err}</p>
            <div className="two">
              <button className="btn btn-line" onClick={() => { setErr(""); setStep(1); }}>Back</button>
              <button className="btn btn-green" disabled={busy} onClick={place}>{busy ? "Placing order…" : "Place order"}</button>
            </div>
          </>)}

          {step === 3 && done && (
            <div className="done">
              <div className="seal"><svg viewBox="0 0 24 24"><path d="M4 12.5l5 5L20 6.5" /></svg></div>
              <h3>Thank you, {f.name.trim().split(" ")[0]}</h3>
              <div className="order-id">{done.orderId}</div>
              <p>Your order is saved. We&apos;ll verify your payment and confirm on {f.phone.replace(/\s/g, "")} shortly. Your kesar is packed the morning it ships.</p>
              <button className="btn btn-line btn-wide" onClick={() => c.setCheckout(false)}>Done</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
