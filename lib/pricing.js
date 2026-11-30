import { byId } from "./products";
import { CONFIG } from "./config";
// Used by the browser for display AND by the server as the source of truth.
export function totals(items) {
  const subtotal = items.reduce((s, i) => s + (byId(i.id)?.prices[i.weight] ?? 0) * i.qty, 0);
  const shipping = subtotal === 0 ? 0 : subtotal >= CONFIG.shipping.freeAbove ? 0 : CONFIG.shipping.flat;
  return { subtotal, shipping, total: subtotal + shipping };
}
