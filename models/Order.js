import mongoose from "mongoose";
const Item = new mongoose.Schema(
  { productId: String, product: String, weight: String, qty: Number, unitPrice: Number, lineTotal: Number },
  { _id: false }
);
const OrderSchema = new mongoose.Schema({
  orderId: { type: String, unique: true, index: true },
  customer: { name: String, phone: String, address: String, city: String, pincode: String },
  items: [Item],
  subtotal: Number, shipping: Number, total: Number,
  payment: { method: { type: String, default: "UPI" }, reference: String, note: String },
  status: {
    type: String,
    enum: ["pending_verification", "paid", "shipped", "delivered", "cancelled"],
    default: "pending_verification"
  }
}, { timestamps: true });
export default mongoose.models.Order || mongoose.model("Order", OrderSchema);
