import { CONFIG } from "./config";
import qrcode from "./vendor/qrcode.mjs";

export function buildUpiUri({ amount, note }) {
  const p = new URLSearchParams({
    pa: CONFIG.payment.upiId, pn: CONFIG.brand, am: Number(amount).toFixed(2), cu: "INR"
  });
  if (note) p.set("tn", note.slice(0, 50));
  return `upi://pay?${p}`;
}

// Real, scannable QR carrying the exact cart total — generated locally, no external API.
export function qrSvg(opts) {
  const qr = qrcode(0, "M");
  qr.addData(buildUpiUri(opts));
  qr.make();
  const n = qr.getModuleCount();
  let cells = "";
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++)
    if (qr.isDark(r, c)) cells += `<rect x="${c}" y="${r}" width="1" height="1"/>`;
  return `<svg viewBox="0 0 ${n} ${n}" role="img" aria-label="Scan with any UPI app to pay"><rect width="${n}" height="${n}" fill="#fff"/><g fill="#0B3C26">${cells}</g></svg>`;
}
