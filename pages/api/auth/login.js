import bcrypt from "bcryptjs";
import connectDB from "../../../lib/db";
import User from "../../../models/User";
import { signToken, setAuthCookie } from "../../../lib/auth";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  await connectDB();

  const { phone, password } = req.body;
  const user = await User.findOne({ phone });
  if (!user) return res.status(400).json({ error: "账号或密码不对" });

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(400).json({ error: "账号或密码不对" });

  const token = signToken({ id: user._id.toString(), role: "customer" });
  setAuthCookie(res, token);
  res.json({ id: user._id, phone: user.phone, name: user.name });
}
