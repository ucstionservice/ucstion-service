import mongoose from "mongoose";

const merchantSchema = new mongoose.Schema(
  {
    phone: { type: String, required: true, unique: true },
    companyName: { type: String, default: "" },
    passwordHash: { type: String, required: true },
    categories: [{ type: mongoose.Schema.Types.ObjectId, ref: "Category" }],
    rating: { average: { type: Number, default: 5 }, count: { type: Number, default: 0 } },
    level: { type: String, enum: ["bronze", "silver", "gold", "diamond"], default: "bronze" },
    completedOrders: { type: Number, default: 0 },
    complaintCount: { type: Number, default: 0 },
    status: { type: String, enum: ["active", "suspended"], default: "active" },
  },
  { timestamps: true }
);

export default mongoose.models.Merchant || mongoose.model("Merchant", merchantSchema);
