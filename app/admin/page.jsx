"use client";
import { useState } from "react";
import { money } from "@/lib/format";

const STATUSES = ["pending_verification", "paid", "shipped", "delivered", "cancelled"];

export default function Admin() {
  const [key, setKey] = useState("");
  const [orders, setOrders] = useState(null);
  const [err, setErr] = useState("");

  async function load() {
    setErr("");
    const r = await fetch("/api/orders", { headers: { "x-admin-key": key } });
    const d = await r.json().catch(() => ({}));
    r.ok ? setOrders(d.orders) : setErr(d.error || "Failed");
  }
  async function setStatus(orderId, status) {
    await fetch("/api/orders", { method: "PATCH", headers: { "x-admin-key": key, "Content-Type": "application/json" }, body: JSON.stringify({ orderId, status }) });
    load();
  }

  return (
    <div style={{ padding: 24, maxWidth: 1100, margin: "0 auto" }}>
      <h1 style={{ fontSize: 32, marginBottom: 16 }}>Orders</h1>
      <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
        <input type="password" placeholder="Admin key" value={key} onChange={e => setKey(e.target.value)}
          style={{ padding: 10, border: "1px solid var(--line-strong)", background: "var(--surface)", color: "var(--ink-strong)", flex: 1, maxWidth: 320 }} />
        <button className="btn btn-green" onClick={load}>Load orders</button>
      </div>
      {err && <p className="err">{err}</p>}
      {orders && !orders.length && <p>No orders yet.</p>}
      <div style={{ display: "grid", gap: 14 }}>
        {orders?.map(o => (
          <div key={o.orderId} style={{ border: "1px solid var(--line)", background: "var(--surface)", padding: 16, display: "grid", gap: 6 }}>
            <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
              <b>{o.orderId} · {money(o.total)}</b>
              <select value={o.status} onChange={e => setStatus(o.orderId, e.target.value)}>
                {STATUSES.map(s => <option key={s} value={s}>{s.replace("_", " ")}</option>)}
              </select>
            </div>
            <div>{o.customer.name} · {o.customer.phone}</div>
            <div style={{ opacity: .8 }}>{o.customer.address}, {o.customer.city} — {o.customer.pincode}</div>
            <div>{o.items.map(i => `${i.product} ${i.weight} ×${i.qty}`).join(" · ")}</div>
            <div style={{ opacity: .8 }}>UTR: <b>{o.payment.reference}</b> · note {o.payment.note} · {new Date(o.createdAt).toLocaleString("en-IN")}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
