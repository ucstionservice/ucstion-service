import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
    description: { type: String, default: "" },
    address: { type: String, default: "" },
    budget: { type: String, default: "" },
    status: {
      type: String,
      enum: ["open", "confirmed", "completed", "reviewed", "cancelled"],
      default: "open",
    },
    selectedMerchant: { type: mongoose.Schema.Types.ObjectId, ref: "Merchant", default: null },
    finalAmount: Number,
  },
  { timestamps: true }
);

export default mongoose.models.Order || mongoose.model("Order", orderSchema);
