import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Order from "@/models/Order";
import { byId } from "@/lib/products";
import { totals } from "@/lib/pricing";
import { validateCustomer, validatePaymentRef } from "@/lib/validate";

export const runtime = "nodejs";
const STATUSES = ["pending_verification", "paid", "shipped", "delivered", "cancelled"];
const bad = (error, status = 400) => NextResponse.json({ error }, { status });
const str = v => String(v ?? "").trim().slice(0, 400);
const isAdmin = req => !!process.env.ADMIN_KEY && req.headers.get("x-admin-key") === process.env.ADMIN_KEY;

function newOrderId() {
  const d = new Date(), p = n => String(n).padStart(2, "0");
  return `MG-${String(d.getFullYear()).slice(2)}${p(d.getMonth() + 1)}${p(d.getDate())}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

// The server recomputes every price from the catalogue. It never trusts the browser's totals.
export async function POST(req) {
  let b;
  try { b = await req.json(); } catch { return bad("Invalid request."); }
  if (b.website) return NextResponse.json({ ok: true, orderId: "MG-OK" }); // honeypot: bots think it worked

  const customer = {
    name: str(b.customer?.name), phone: str(b.customer?.phone).replace(/\s/g, ""),
    address: str(b.customer?.address), city: str(b.customer?.city), pincode: str(b.customer?.pincode)
  };
  const viaWhatsApp = b.paymentMethod === "whatsapp";
  const reference = viaWhatsApp ? "WHATSAPP_SCREENSHOT" : str(b.paymentRef);
  const problem = validateCustomer(customer) || (viaWhatsApp ? "" : validatePaymentRef(reference));
  if (problem) return bad(problem);

  if (!Array.isArray(b.items) || !b.items.length || b.items.length > 20) return bad("Your cart is empty.");
  const items = [];
  for (const i of b.items) {
    const p = byId(i?.id), qty = Number(i?.qty);
    if (!p || p.status !== "live" || !p.prices[i.weight] || !Number.isInteger(qty) || qty < 1 || qty > 99)
      return bad("Some items in your cart are no longer available.");
    const unitPrice = p.prices[i.weight];
    items.push({ productId: p.id, product: p.name, weight: i.weight, qty, unitPrice, lineTotal: unitPrice * qty });
  }
  const t = totals(items.map(i => ({ id: i.productId, weight: i.weight, qty: i.qty })));

  try {
    await connectDB();
    for (let n = 0; n < 3; n++) {
      try {
        const doc = await Order.create({
          orderId: newOrderId(), customer, items, ...t,
          payment: { method: viaWhatsApp ? "UPI + WhatsApp screenshot" : "UPI", reference, note: str(b.payNote) }
        });
        await notify(doc);
        return NextResponse.json({ ok: true, orderId: doc.orderId, total: doc.total }, { status: 201 });
      } catch (e) { if (e?.code !== 11000) throw e; } // order-id collision → retry
    }
  } catch (e) { console.error("[orders] save failed", e); }
  return bad("We couldn't save your order. Please try again in a moment.", 500);
}

async function notify(o) {
  const url = process.env.NOTIFY_WEBHOOK_URL;
  if (!url) return;
  const text = `New Mevagold order ${o.orderId} · ₹${o.total}\n${o.customer.name} · ${o.customer.phone}\n` +
    o.items.map(i => `${i.product} ${i.weight} ×${i.qty}`).join("\n") + `\nUTR: ${o.payment.reference}`;
  try {
    await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, content: text }), signal: AbortSignal.timeout(4000) });
  } catch (e) { console.warn("[orders] notify failed", e.message); }
}

export async function GET(req) {
  if (!isAdmin(req)) return bad("Unauthorized", 401);
  await connectDB();
  const orders = await Order.find().sort({ createdAt: -1 }).limit(200).lean();
  return NextResponse.json({ orders });
}

export async function PATCH(req) {
  if (!isAdmin(req)) return bad("Unauthorized", 401);
  const { orderId, status } = await req.json();
  if (!STATUSES.includes(status)) return bad("Bad status");
  await connectDB();
  await Order.updateOne({ orderId }, { status });
  return NextResponse.json({ ok: true });
}
