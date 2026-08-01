import bcrypt from "bcryptjs";
import connectDB from "../../../lib/db";
import Merchant from "../../../models/Merchant";
import { signToken, setAuthCookie } from "../../../lib/auth";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  await connectDB();

  const { phone, companyName, password, categories } = req.body;
  if (!phone || !password) {
    return res.status(400).json({ error: "请填写手机号和密码" });
  }

  const exists = await Merchant.findOne({ phone });
  if (exists) return res.status(400).json({ error: "这个手机号已经注册过了" });

  const passwordHash = await bcrypt.hash(password, 10);
  const merchant = await Merchant.create({
    phone,
    companyName,
    passwordHash,
    categories: categories || [],
  });

  const token = signToken({ id: merchant._id.toString(), role: "merchant" });
  setAuthCookie(res, token);
  res.status(201).json({ id: merchant._id, phone: merchant.phone, companyName: merchant.companyName });
}
