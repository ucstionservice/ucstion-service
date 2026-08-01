import connectDB from "../../lib/db";
import { getUserFromReq } from "../../lib/auth";
import User from "../../models/User";
import Merchant from "../../models/Merchant";

export default async function handler(req, res) {
  const token = getUserFromReq(req);
  if (!token) return res.status(401).json({ error: "未登录" });

  await connectDB();

  if (token.role === "merchant") {
    const merchant = await Merchant.findById(token.id).select("-passwordHash");
    if (!merchant) return res.status(401).json({ error: "未登录" });
    return res.json({ id: merchant._id, role: "merchant", phone: merchant.phone, companyName: merchant.companyName, rating: merchant.rating, level: merchant.level });
  }

  const user = await User.findById(token.id).select("-passwordHash");
  if (!user) return res.status(401).json({ error: "未登录" });
  res.json({ id: user._id, role: "customer", phone: user.phone, name: user.name });
}
