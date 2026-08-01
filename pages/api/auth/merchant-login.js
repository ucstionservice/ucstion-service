import bcrypt from "bcryptjs";
import connectDB from "../../../lib/db";
import Merchant from "../../../models/Merchant";
import { signToken, setAuthCookie } from "../../../lib/auth";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  await connectDB();

  const { phone, password } = req.body;
  const merchant = await Merchant.findOne({ phone });
  if (!merchant) return res.status(400).json({ error: "账号或密码不对" });

  const ok = await bcrypt.compare(password, merchant.passwordHash);
  if (!ok) return res.status(400).json({ error: "账号或密码不对" });

  const token = signToken({ id: merchant._id.toString(), role: "merchant" });
  setAuthCookie(res, token);
  res.json({ id: merchant._id, phone: merchant.phone, companyName: merchant.companyName });
}
