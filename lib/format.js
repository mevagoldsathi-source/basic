import { CONFIG } from "./config";
export const money = n => CONFIG.currency + Number(n).toLocaleString(CONFIG.locale);
export const gramsOf = w => (w === "1kg" ? 1000 : parseInt(w, 10));
