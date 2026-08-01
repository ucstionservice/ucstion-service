import mongoose from "mongoose";

const quoteSchema = new mongoose.Schema(
  {
    order: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true },
    merchant: { type: mongoose.Schema.Types.ObjectId, ref: "Merchant", required: true },
    price: { type: Number, required: true },
    message: { type: String, default: "" },
    status: { type: String, enum: ["pending", "accepted", "declined"], default: "pending" },
  },
  { timestamps: true }
);

export default mongoose.models.Quote || mongoose.model("Quote", quoteSchema);
